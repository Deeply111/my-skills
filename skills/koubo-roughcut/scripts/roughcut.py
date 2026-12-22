"""口播粗剪。子命令按顺序用：
  check  视频                查规格、HDR、有没有录到人声
  listen 视频                逐字识别，标出停顿 → 识别.txt / words.json
  plan   视频 [--script 稿]  自动列出头尾空白和长停顿，生成 cuts.json（口误、重说由助手补进去）
  look   视频                按基准肤色自动对齐，出对比图
  render 视频                剪、调色、轻磨皮、出片（人声原样）
  verify 视频                查漏句、同步、接口、过曝
  voice  视频 --sample|--apply  人声：先出对比，用户点头再用到整条
中间文件都在视频旁边的 <名字>_粗剪/，原片不动。"""
import argparse, difflib, json, re, shutil, subprocess as sp, sys, time
from multiprocessing import Pool
from pathlib import Path
import cv2, numpy as np, soundfile as sf
sys.path.insert(0, str(Path(__file__).parent)); import look as K
sys.stdout.reconfigure(encoding='utf-8')
HERE = Path(__file__).parent; POLISH = HERE.parents[1] / 'voice-polish' / 'voice_polish.py'
SR = 16000
norm = lambda s: re.sub(r'[^\w]|_', '', s).lower()

def ff(*a, **k):
    r = sp.run(['ffmpeg', '-hide_banner', '-nostats', '-v', 'error', '-y', *map(str, a)], capture_output=True, **k)
    if r.returncode: sys.exit('ffmpeg 失败：' + r.stderr.decode('utf-8', 'replace')[-1500:])
    return r.stdout

class J:
    def __init__(s, video):
        s.v = Path(video).resolve(); s.v.is_file() or sys.exit(f'找不到 {s.v}'); s.d = s.v.with_name(s.v.stem + '_粗剪'); s.d.mkdir(exist_ok=True)
        s.out = s.v.with_name(s.v.stem + ' 口播粗剪.mp4'); s.f = s.d / '工程.json'
        s.j = json.loads(s.f.read_text('utf-8')) if s.f.exists() else {}
    def save(s, **k): s.j.update(k); s.f.write_text(json.dumps(s.j, ensure_ascii=False, indent=1), 'utf-8')
    def wav(s):
        w = s.d / 'asr.wav'
        if not w.exists(): ff('-i', s.v, '-map', '0:a:0', '-ac', 1, '-ar', SR, w)
        return sf.read(w, dtype='float32')[0]

def level(y, n=800):
    k = len(y) // n; return 20 * np.log10(np.sqrt((y[:k * n].reshape(k, n) ** 2).mean(1)) + 1e-9)

def pauses(y, least=.35):
    """真正没声音的地方（按这条录音自己的底噪定线）。"""
    r = level(y, 160); r = np.convolve(10 ** (r / 10), np.ones(5) / 5, 'same'); r = 10 * np.log10(r + 1e-12)
    q = r < np.clip(np.percentile(r, 5) + 18, -52, -34); P = []; i = 0
    while i < len(q):
        k = i
        while k < len(q) and q[k] == q[i]: k += 1
        if q[i] and (k - i) / 100 >= least: P.append((round(i / 100, 2), round(k / 100, 2)))
        i = k
    return P

def archive(p):
    """旧成片挪进工作文件夹，不覆盖。"""
    if p.exists():
        d = p.with_name(p.name.split(' 口播粗剪')[0] + '_粗剪') / '旧版'; d.mkdir(exist_ok=True)
        t = d / f'{p.stem}_{time.strftime("%m%d_%H%M%S")}{p.suffix}'; shutil.move(p, t); print('旧成片挪到', t)

# ---------- check
def check(a):
    j = J(a.video)
    d = json.loads(sp.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', j.v], capture_output=True).stdout)
    V = next(s for s in d['streams'] if s['codec_type'] == 'video'); A = [s for s in d['streams'] if s['codec_type'] == 'audio']
    rot = next((abs(int(x['rotation'])) for x in V.get('side_data_list', []) if 'rotation' in x), 0)
    w, h = (V['height'], V['width']) if rot in (90, 270) else (V['width'], V['height'])
    p, q = map(int, V['avg_frame_rate'].split('/')); fps = min((24, 25, 30, 50, 60), key=lambda f: abs(f - p / q))
    tr = V.get('color_transfer', ''); hdr = 'hlg' if tr == 'arib-std-b67' else 'pq' if tr == 'smpte2084' else ''
    dur = float(d['format']['duration']); j.save(w=w, h=h, fps=fps, hdr=hdr, dur=dur)
    print(f'{w}×{h}，{fps} 帧，{dur:.1f} 秒，{"HDR（" + hdr + "）" if hdr else "普通画面"}')
    if hdr == 'pq': print('！PQ 格式的 HDR 还没支持，先告诉用户')
    if not A: sys.exit('！没有音轨，剪不了')
    y = j.wav(); r = level(y); lo, hi = np.percentile(r, (5, 95)); pk = 20 * np.log10(abs(y).max() + 1e-9)
    print(f'声音：安静处 {lo:.0f} dB，说话处 {hi:.0f} dB，峰值 {pk:.1f} dB')
    if hi < -45 or hi - lo < 10: sys.exit('！几乎没有人声（只有底噪）。停下来告诉用户：可能外接麦没信号，问有没有单独录音，没有就得重录')
    if pk > -.3: print('！声音可能爆了，听一下最响的地方')
    if hi - lo < 25: print('！底噪偏高')

# ---------- listen
def model():
    from faster_whisper import WhisperModel
    try:
        m = WhisperModel('medium', device='cuda', compute_type='int8_float16', local_files_only=True); list(m.transcribe(np.zeros(SR, 'f4'), language='zh')[0]); return m
    except Exception: return WhisperModel('medium', device='cpu', compute_type='int8', cpu_threads=8)

def hear(y, m=None):
    """按停顿分成 6–14 秒的小块分别识别：整条一起识别时，重说的话容易被自动吞掉。"""
    m = m or model(); P = [(p + q) / 2 for p, q in pauses(y, .4)]; end = len(y) / SR; B = [0.]
    while end - B[-1] > 14:
        c = [p for p in P if B[-1] + 6 < p < B[-1] + 14]; B.append(c[-1] if c else B[-1] + 14)
    W = []
    for s, e in zip(B, B[1:] + [end]):
        for x in m.transcribe(y[int(s * SR):int(e * SR)], language='zh', word_timestamps=True, condition_on_previous_text=False, beam_size=5, initial_prompt='以下是普通话口播原话，包含口误和重复。')[0]:
            if x.no_speech_prob > .8 and x.avg_logprob < -1: continue
            W += [(round(w.start + s, 2), round(w.end + s, 2), w.word.strip()) for w in x.words]
    W, fix = rehear(y, W, m)
    for p, q, u, v in fix: print(f'重听 {p:.1f}–{q:.1f}：「{u}」→「{v}」')
    return W

def rehear(y, W, m):
    """一个字占了很久、里面却有声音：多半是重说的话被吞了。把那一片按每个小停顿拆开，一块一块单独听。"""
    P = pauses(y, .12); talk = lambda s, e: (e - s) - sum(max(0, min(e, q) - max(s, p)) for p, q in P); R = []
    for i, w in enumerate(W):
        gap = talk(w[1], W[i + 1][0]) if i + 1 < len(W) else talk(w[1], len(y) / SR)
        if talk(w[0], w[1]) > .55 + .22 * max(0, len(norm(w[2])) - 1) or gap > .35:
            s, e = w[0] - 1.5, max(w[1], W[i + 1][0] if gap > .35 and i + 1 < len(W) else w[1]) + 1.5
            if R and s < R[-1][1]: R[-1][1] = e
            else: R.append([s, e])
    B = pauses(y, .25); out = []
    for s, e in R:
        s = max([q for p, q in B if q <= s + .1], default=0); e = min([p for p, q in B if p >= e - .1], default=len(y) / SR); X = [s] + [(p + q) / 2 for p, q in B if s < p and q < e] + [e]; N = []
        for p, q in zip(X, X[1:]):
            z = np.pad(y[int(p * SR):int(q * SR)], (4000, 8000))
            for x in m.transcribe(z, language='zh', word_timestamps=True, condition_on_previous_text=False, beam_size=5)[0]: N += [(round(max(p, min(q, u.start + p - .25)), 2), round(max(p, min(q, u.end + p - .25)), 2), u.word.strip()) for u in x.words]
        old = [w for w in W if s <= sum(w[:2]) / 2 <= e]; a, b = (norm(''.join(w[2] for w in t)) for t in (old, N))
        if len(b) >= len(a) + 2: out.append((s, e, ''.join(w[2] for w in old), ''.join(w[2] for w in N))); W = [w for w in W if not s <= sum(w[:2]) / 2 <= e] + N
    return sorted(W), out

def lines(W, P):
    """按真实停顿断行。"""
    out, cur = [], []
    for w in W:
        if cur and any(sum(cur[-1][:2]) < p + q < sum(w[:2]) for p, q in P): out.append(cur); cur = []
        cur.append(w)
    return out + ([cur] if cur else [])

def listen(a):
    j = J(a.video); y = j.wav()
    if a.range:
        s, e = a.range; W = [(round(p + s, 2), round(q + s, 2), t) for p, q, t in hear(y[int(s * SR):int(e * SR)])]
        print(' '.join(f'{t}{p:.2f}' for p, _, t in W)); print('停顿', [(round(p + s, 2), round(q + s, 2)) for p, q in pauses(y[int(s * SR):int(e * SR)], .15)]); return
    W = hear(y); P = pauses(y, .3); (j.d / 'words.json').write_text(json.dumps(W, ensure_ascii=False), 'utf-8'); T = []; last = 0
    for l in lines(W, P):
        g = next((q - p for p, q in P if last - .4 < p and q < l[0][1] + .1 and q > last), 0) if last else 0
        T.append(f'[{l[0][0]:7.2f}-{l[-1][1]:7.2f}] ' + (f'(停{g:.1f}) ' if g > 1.2 else '') + ''.join(w[2] for w in l)); last = l[-1][1]
    (j.d / '识别.txt').write_text('\n'.join(T), 'utf-8'); print('\n'.join(T))

# ---------- plan
def plan(a):
    j = J(a.video); y = j.wav(); P = pauses(y); end = len(y) / SR; f = j.d / 'cuts.json'
    old = [c for c in json.loads(f.read_text('utf-8'))['cuts'] if c.get('by') != '自动'] if f.exists() else []
    C = []
    for p, q in P:
        if p <= .05: C.append(dict(start=0, end=round(max(0, q - .2), 2), why='开头空白', by='自动'))
        elif q >= end - .1: C.append(dict(start=round(p + .45, 2), end=round(end, 2), why='结尾空白', by='自动'))
        elif q - p > a.pause: C.append(dict(start=round(p + .4, 2), end=round(q - .35, 2), why=f'停顿 {q - p:.1f} 秒，留 0.75 秒', by='自动'))
    C = [c for c in C if c['end'] - c['start'] > .05]
    f.write_text(json.dumps(dict(cuts=sorted(C + old, key=lambda c: c['start'])), ensure_ascii=False, indent=1), 'utf-8')
    if a.script: shutil.copy(a.script, j.d / '文案.txt')
    segs(j, y, True); F = json.loads((j.d / 'words.json').read_text('utf-8')); s = ''.join(norm(w[2]) for w in F); at = [w[0] for w in F for _ in norm(w[2])]
    print('\n可能重说的地方（逐条对照识别.txt 判断，不自动剪）：')
    i = 0
    while i < len(s) - 4:       # 同样的 4 个字以上 12 秒内又出现
        k = s.find(s[i:i + 4], i + 2)
        if k > 0 and at[k] - at[i] < 12:
            n = 4
            while k + n < len(s) and i + n < k and s[i + n] == s[k + n]: n += 1
            print(f'  {at[i]:.2f} 和 {at[k]:.2f}：「{s[i:i + n]}」'); i += n
        else: i += 1
    if (j.d / '文案.txt').exists(): print('\n和文案不一样的地方（以实际说的为准，只看有没有重说、说错）：'); diff((j.d / '文案.txt').read_text('utf-8-sig'), s, at)

def diff(want, got, at):
    w = norm(want)
    for t, i1, i2, k1, k2 in difflib.SequenceMatcher(None, w, got, autojunk=False).get_opcodes():
        if t != 'equal' and max(i2 - i1, k2 - k1) >= 2: print(f'  {at[min(k1, len(at) - 1)]:7.2f}s 应「{w[max(0, i1 - 4):i1]}[{w[i1:i2]}]」 实际「[{got[k1:k2]}]」')

def quiet(y, t, lo, hi):
    """剪点挪到附近最安静的地方，避免切到字。"""
    lo, hi = max(0, lo), min(len(y) / SR, hi); r = level(y[int(lo * SR):int(hi * SR)], 320)
    if len(r) < 2: return t
    x = lo + (np.arange(len(r)) + .5) * .02; return float(x[int(np.argmin(r + 12 * abs(x - t)))])

def segs(j, y, show=False):
    end = len(y) / SR; C = sorted(json.loads((j.d / 'cuts.json').read_text('utf-8'))['cuts'], key=lambda c: c['start']); S = []; t = 0.
    for c in C:
        s, e = c['start'], c['end']
        if s > 0: s = quiet(y, s, s - .1, s + .1)
        if e < end - .05: e = quiet(y, e, e - .1, e + .1)
        if show: print(f'  剪 {c["start"]:7.2f}–{c["end"]:7.2f}（{c["end"] - c["start"]:.2f} 秒）{c["why"]}')
        if s > t + .05: S.append((t, s))
        t = max(t, e)
    if end - t > .05: S.append((t, end))
    F = j.j['fps']; S = [(round(p * F), round(q * F)) for p, q in S]
    if show: print(f'剪完 {sum(q - p for p, q in S) / F:.2f} 秒（原 {end:.2f} 秒），{len(S)} 段')
    return S       # 单位：帧

# ---------- 画面
def tomap(j):
    f = 'scale=in_color_matrix=bt2020nc:in_range=tv,format=gbrp10le,lut3d=hdr.cube:interp=tetrahedral,format=bgr24' if j.j['hdr'] == 'hlg' else 'scale=in_color_matrix=bt709:in_range=tv,format=bgr24'
    return f

def frames(src, ts, vf, w, h, cwd): return [np.frombuffer(ff('-ss', f'{t:.3f}', '-i', src, '-frames:v', 1, '-vf', vf, '-f', 'rawvideo', '-', cwd=cwd), 'u1').reshape(h, w, 3) for t in ts]

def look(a):
    j = J(a.video); w, h = j.j['w'], j.j['h']; base = json.loads((HERE / 'baseline.json').read_text('utf-8')); F = j.j['fps']
    S = segs(j, j.wav()); N = np.concatenate([np.arange(p, q) for p, q in S]); ts = [N[int(len(N) * k)] / F for k in np.linspace(.03, .97, 10)]
    if j.j['hdr'] == 'hlg':
        a_, b_ = w // 4, h // 4; raw = [np.frombuffer(ff('-ss', f'{t:.3f}', '-i', j.v, '-frames:v', 1, '-vf', f'scale={a_}:{b_}:in_color_matrix=bt2020nc:in_range=tv,format=gbrp10le,format=rgb48le', '-f', 'rawvideo', '-'), '<u2').reshape(b_, a_, 3) / 65535. for t in ts[::3]]
        g = K.fit_hlg(raw, base['L50'] - 1.2); print(f'HDR 转换前曝光 ×{g:.2f}'); K.write_lut(j.d / 'hdr.cube', lambda x: K.hlg_to_sdr(x, g), 65)
    X = frames(j.v, ts, tomap(j), w, h, j.d); px = K.face_px([cv2.resize(x, (w // 3, h // 3), interpolation=cv2.INTER_AREA) for x in X])
    if len(px) < 2000: sys.exit('！没找到脸，肤色对不了，看一下画面')
    p, s = K.fit(px, base); fm = lambda s: ' '.join(f'{k} {v:.1f}' for k, v in s.items())
    if a.set: p.update({k: float(v) for k, v in (x.split('=') for x in a.set)}); s = K.stats(K.grade(px[None], p)[0])
    print('原片脸 ', fm(K.stats(px))); print('调后脸 ', fm(s)); print('基准   ', fm({k: base[k] for k in ('L50', 'L95', 'a', 'b')})); print('参数   ', {k: round(v, 3) for k, v in p.items()})
    if abs(s['L50'] - base['L50']) > 3 or abs(s['a'] - base['a']) > 3 or abs(s['b'] - base['b']) > 3: print('！这次光线和基准差得多，没完全对上，看对比图判断')
    j.save(look=p, smooth=base['smooth']); K.grade_lut(j.d / 'look.cube', p)
    R = [np.vstack([X[i], (K.grade(K.smooth(X[i], base['smooth']).astype('f4') / 255, p) * 255 + .5).astype('u1')]) for i in (1, 4, 8)]
    im = np.hstack(R); im = cv2.resize(im, None, fx=1500 / im.shape[1], fy=1500 / im.shape[1], interpolation=cv2.INTER_AREA)
    cv2.imencode('.jpg', im, [1, 93])[1].tofile(j.d / '肤色对比.jpg'); print('对比图（上原片，下调后）：', j.d / '肤色对比.jpg')

def piece(x):
    d, src, vf, w, h, F, amt, i, f0, n = x; cv2.setNumThreads(2); c = 0
    r = sp.Popen(['ffmpeg', '-v', 'error', '-ss', f'{max(0, f0 / F - .5):.6f}', '-copyts', '-i', str(src), '-an', '-vf', f'fps={F}:start_time=0,trim=start={(f0 - .5) / F:.6f},setpts=PTS-STARTPTS,{vf}', '-frames:v', str(n), '-f', 'rawvideo', '-'], stdout=sp.PIPE, cwd=d)
    e = sp.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{w}x{h}', '-r', str(F), '-i', '-', '-vf', 'lut3d=look.cube:interp=tetrahedral,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', '17', '-b:v', '0', '-g', str(F), '-bf', '0', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-video_track_timescale', '60000', f'p{i:03d}.mp4'], stdin=sp.PIPE, cwd=d)
    while len(b := r.stdout.read(w * h * 3)) == w * h * 3: e.stdin.write(K.smooth(np.frombuffer(b, 'u1').reshape(h, w, 3), amt).tobytes()); c += 1
    e.stdin.close(); return e.wait() == 0 and r.wait() == 0 and c == n, i, c, n

def render(a):
    j = J(a.video); t0 = time.time(); F = j.j['fps']; S = segs(j, j.wav(), True); X = []; vf = tomap(j)
    if 'look' not in j.j: sys.exit('先跑 look，看过对比图')
    for p, q in S:
        k = max(1, round((q - p) / (F * 8))); e = [round(p + (q - p) * i / k) for i in range(k + 1)]; X += list(zip(e, e[1:]))
    with Pool(6) as P: r = P.map(piece, [(j.d, j.v, vf, j.j['w'], j.j['h'], F, j.j['smooth'], i, p, q - p) for i, (p, q) in enumerate(X)], chunksize=1)
    bad = [x for x in r if not x[0]]
    if bad: sys.exit(f'！有片段帧数不对：{bad}')
    (j.d / 'list.txt').write_text(''.join(f"file 'p{i:03d}.mp4'\n" for i in range(len(X))), 'utf-8')
    g = ';'.join(f'[0:a:0]atrim={p / F}:{q / F},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st={(q - p) / F - .01:.4f}:d=0.01[a{i}]' for i, (p, q) in enumerate(S)) + ';' + ''.join(f'[a{i}]' for i in range(len(S))) + f'concat=n={len(S)}:v=0:a=1[a]'
    ff('-i', j.v, '-filter_complex', g, '-map', '[a]', '-ar', 48000, '-c:a', 'pcm_s16le', j.d / 'voice_原声.wav')
    archive(j.out); j.save(segs=S, voice='原声'); mux(j, j.d / 'voice_原声.wav')
    for i in range(len(X)): (j.d / f'p{i:03d}.mp4').unlink()
    print(f'用时 {time.time() - t0:.0f} 秒')

def mux(j, wav, video=None):
    src = ['-i', video] if video else ['-f', 'concat', '-i', j.d / 'list.txt']
    ff(*src, '-i', wav, '-map', '0:v:0', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', j.out); print('成片', j.out)

# ---------- verify
def verify(a):
    j = J(a.video); F = j.j['fps']; S = j.j['segs']; w, h = j.j['w'], j.j['h']; src = j.wav(); bad = []
    e = sp.run(['ffmpeg', '-v', 'error', '-i', j.out, '-f', 'null', '-'], capture_output=True).stderr; bad += ['解码有错'] if e.strip() else []
    n = int(sp.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=nb_frames', '-of', 'csv=p=0', j.out], capture_output=True, text=True).stdout.strip(' ,\n\r'))
    want = sum(q - p for p, q in S); print(f'帧数 {n} / 应 {want}，{n / F:.2f} 秒'); bad += ['帧数不对'] if n != want else []
    y = np.frombuffer(ff('-i', j.out, '-vn', '-ac', 1, '-ar', SR, '-f', 'f32le', '-'), 'f4')
    # 同步：每段中间，成片画面/声音各找它在原片的位置
    def g(f, t, k): b = np.frombuffer(ff('-ss', f'{max(0, t):.4f}', '-i', f, '-frames:v', k, '-vf', f'fps={F},scale=180:320,format=gray', '-f', 'rawvideo', '-'), 'u1').reshape(-1, 320, 180).astype('f4'); b = b - b.mean((1, 2), keepdims=True); return b / np.sqrt((b ** 2).sum((1, 2), keepdims=True))
    t = 0; W = []; pick = set(np.linspace(0, len(S) - 1, min(8, len(S))).round().astype(int))
    for i, (p, q) in enumerate(S):
        L = (q - p) / F
        if i in pick and L > 1.6:
            m = L / 2; c = (g(j.v, p / F + m - 6 / F, 13) * g(j.out, t + m, 1)).sum((1, 2)); v = (int(c.argmax()) - 6) / F * 1000
            k = int(min(2, L - .4) * SR); o = int((t + .2) * SR); s = int((p / F + .2) * SR); s0 = max(0, s - 1600); A = np.correlate(src[s0:s + k + 1600], y[o:o + k], 'valid'); u = (int(abs(A).argmax()) - (s - s0)) / SR * 1000
            W.append((round(v), round(u))); 
        t += L
    print('同步误差（画面 ms, 声音 ms）', W); bad += ['音画不同步'] if any(abs(v - u) > 1.6 / F * 1000 + 1 for v, u in W) else []
    # 接口：剪点两边都应该是安静的
    t = 0; loud = []
    for p, q in S[:-1]:
        t += (q - p) / F; r = max(level(y[int((t - .03) * SR):int((t + .03) * SR)], 160)); loud += [(round(t, 2), round(float(r)))] if r > -32 else []
    if loud: print('！剪点有声音，可能切到字：', loud)
    # 脸
    X = frames(j.out, [n / F * k for k in np.linspace(.03, .97, 12)], f'scale={w // 3}:{h // 3}:in_color_matrix=bt709,format=bgr24', w // 3, h // 3, j.d); E = [K.stats(K.face_px([x])) for x in X if len(K.face_px([x])) > 500]
    print('脸：亮度中位', [round(s['L50']) for s in E], '最亮', [round(s['L99']) for s in E]); bad += ['脸过曝'] if np.median([s['L99'] for s in E]) > 87 else []
    # 台词：应留下的字 对 成片重新识别的字
    F0 = json.loads((j.d / 'words.json').read_text('utf-8')); keep = ''.join(x[2] for x in F0 if any(p / F - .05 <= (x[0] + x[1]) / 2 <= q / F + .05 for p, q in S))
    N = hear(y); got = ''.join(norm(x[2]) for x in N); at = [x[0] for x in N for _ in norm(x[2])]
    print('应留下的 对 成片里听到的（多半是识别误差，逐条看）：'); diff(keep, got, at)
    if (j.d / '文案.txt').exists(): print('文案 对 成片：'); diff((j.d / '文案.txt').read_text('utf-8-sig'), got, at)
    (j.d / '成片台词.txt').write_text('\n'.join(''.join(w[2] for w in l) for l in lines(N, pauses(y, .3))), 'utf-8')
    print('结论：', '！' + '、'.join(bad) if bad else '同步、帧数、曝光都没问题' + ('；剪点见上' if loud else ''))

# ---------- voice
def lufs(f):
    r = sp.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])

def voice(a):
    j = J(a.video); o = j.d / 'voice_原声.wav'; opt = ['--voice', a.voice, '--strength', a.strength, *([] if a.denoise else ['--no-denoise']), '--overwrite', '--suffix', '_处理']
    def polish(f, l, tp):
        r = sp.run([sys.executable, '-X', 'utf8', POLISH, f, *opt, '--lufs', str(l), '--tp', str(tp)], capture_output=True, text=True, encoding='utf-8')
        if r.returncode: sys.exit(r.stdout + r.stderr)
        return f.with_name(f.stem + '_处理.wav')
    if a.sample:
        d = j.d / '人声试听'; d.mkdir(exist_ok=True); y, sr = sf.read(o); P = [p for p, q in pauses(j_mono(y, sr), .3) if 9 < p < 16]; T = (P[-1] + .2) if P else 13
        ff('-t', T, '-i', o, '-c:a', 'pcm_s16le', d / 'x.wav'); q = polish(d / 'x.wav', -18, -2); lb = lufs(q)
        ff('-i', d / 'x.wav', '-af', f'volume={lb - lufs(d / "x.wav"):.2f}dB,alimiter=limit=0.9:level=false', d / '1_原声.wav'); shutil.move(q, d / '2_处理后.wav'); (d / 'x.wav').unlink()
        print(f'{T:.1f} 秒，响度 {lufs(d / "1_原声.wav"):.1f} / {lufs(d / "2_处理后.wav"):.1f}（差 0.5 以内才能比）'); print(d)
    else:
        q = polish(o, -17, -4); v = j.d / 'v.mp4'; shutil.copy(j.out, v); shutil.move(q, j.d / 'voice_处理.wav')
        A, B = sf.info(o).frames, sf.info(j.d / 'voice_处理.wav').frames
        if abs(A - B) > 48: sys.exit(f'！处理后长度变了 {A} → {B}，没换')
        archive(j.out); mux(j, j.d / 'voice_处理.wav', v); v.unlink(); j.save(voice=' '.join(opt[:-3])); print('原声留在', o)

def j_mono(y, sr):
    y = y if y.ndim == 1 else y.mean(1); return y[::sr // SR].astype('f4')

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); sub = ap.add_subparsers(dest='cmd', required=True)
    for n in ('check', 'listen', 'plan', 'look', 'render', 'verify', 'voice'):
        s = sub.add_parser(n); s.add_argument('video')
        if n == 'listen': s.add_argument('--range', nargs=2, type=float, help='单独细听一小段（秒）')
        if n == 'plan': s.add_argument('--script'); s.add_argument('--pause', type=float, default=1.2)
        if n == 'look': s.add_argument('--set', nargs='*', help='手动定参数，如 e=0.95 kb=-0.1')
        if n == 'voice':
            g = s.add_mutually_exclusive_group(required=True); g.add_argument('--sample', action='store_true'); g.add_argument('--apply', action='store_true')
            s.add_argument('--voice', default='male'); s.add_argument('--strength', default='strong'); s.add_argument('--denoise', action='store_true')
    a = ap.parse_args(); globals()[a.cmd](a)
