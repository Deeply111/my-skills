#!/usr/bin/env python3
# 统一渲染入口。分块 4K60、拼接时间基、音频只编码一次等做法参考 FredTalk 官方 skill
# fred-remotion-output（templates/episode-skeleton/render/*.py|sh、references/render-and-delivery.md，MIT License）。
"""在工程根目录（有 src/index.tsx、src/timing.json 的目录）运行：

  python <skill>/scripts/render.py preview [--comp FULL] [--bgm 音乐文件] [--out out/预览.mp4] [--seconds 0-10]
      1080p30（工程自己的 fps），Remotion 一次出画面+声音；渲完跑检查。
  python <skill>/scripts/render.py final [--comp FULL] [--bgm 音乐文件] [--out out/成片_4K60.mp4] [--seconds 0-10]
      正式 3840×2160 / 60fps：
        1. 冻结：把 src/ 复制到 out/_render/<时间>/stage/src，在副本里把 timing.json 按整数倍换算到 60fps
           （段界时刻、字幕秒数都不变，和认可过的 30fps 预览一致）；工程本身不改；
           成功后删临时目录；失败或被打断就留着，工程没改时同样的命令再跑会跳过已核对的块；
        2. 副本里查“按帧硬编码”的写法：<Sequence from={59}> 这类数字字面量（30fps 写的）自动 ×2，其它可疑写法列出来；
        3. 分块（每块 ≤420 帧）渲静音画面 --scale=2，逐块核对 3840×2160、60/1、帧数；
        4. 只拷视频流拼接，时间基统一 1/60000；
        5. 混音（口播+音效，Remotion 原样）按段界分截渲成 WAV，按采样数对齐接回；
        6. 没有 --bgm：视频 copy + WAV 编一次 AAC 封装；有 --bgm：交给 bgm.py（音乐只做一次混音、AAC 只编一次）；
        7. ffprobe 核对分辨率、帧率、帧数、时长、音轨；跑 motion_audit 和 readability_audit，打印结论。
  通用：--frames a-b（按输出 fps 的帧号，含右端）或 --seconds a-b 只渲一段；--concurrency N；--keep-temp 保留临时目录。
  退出码：渲染/核对失败 2；检查有阻止级发现 1（成片照样留着，逐条看、改或 --allow 后重跑检查）；全部通过 0。
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
AUDIO_CHUNK_S = 60               # 整条音轨一次导出在长片上会失败，按段界切成约一分钟一截
CHUNK = 420                      # 官方骨架：4K60 每块 ≤420 帧，卡死时损失小
FINAL_FPS, FINAL_SCALE = 60, 2
TIMESCALE = 60000                # 60fps 链路的拼接时间基（官方 render-and-delivery）
ENV = {**os.environ, "PYTHONIOENCODING": "utf-8"}


def sh(cmd: list, **kw) -> subprocess.CompletedProcess:
    return subprocess.run([str(c) for c in cmd], check=True, **kw)


def local_browser() -> list:
    """优先用本机 Chrome/Edge，避免 Remotion 自动下载 Chrome Headless Shell（下载要先征得用户同意）。"""
    import os
    for p in (os.environ.get("REMOTION_BROWSER"), r"C:/Program Files/Google/Chrome/Application/chrome.exe",
              r"C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
              r"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", r"C:/Program Files/Microsoft/Edge/Application/msedge.exe",
              "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"):
        if p and Path(p).exists():
            return [f"--browser-executable={p}"]
    return []


def npx() -> str:
    exe = shutil.which("npx.cmd") or shutil.which("npx")
    if not exe:
        sys.exit("找不到 npx（需要 Node.js）")
    return exe


def probe(path: Path) -> dict:
    out = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-show_entries",
                          "stream=codec_type,codec_name,width,height,r_frame_rate,avg_frame_rate,nb_read_packets,"
                          "duration,sample_rate,channels,time_base:format=duration", "-of", "json", str(path)],
                         capture_output=True, text=True, encoding="utf-8", errors="replace", check=True).stdout
    return json.loads(out)


def vstream(info: dict) -> dict:
    return next(s for s in info["streams"] if s["codec_type"] == "video")


def astream(info: dict) -> dict | None:
    return next((s for s in info["streams"] if s["codec_type"] == "audio"), None)


# ---------------- 工程与时间 ----------------

def load_project(root: Path) -> tuple[dict, dict]:
    if not (root / "src/index.tsx").exists() or not (root / "src/timing.json").exists():
        sys.exit(f"{root} 不像工程根目录（缺 src/index.tsx 或 src/timing.json）；请在工程根目录运行")
    timing = json.loads((root / "src/timing.json").read_text(encoding="utf-8"))
    ep = json.loads((root / "episode.json").read_text(encoding="utf-8")) if (root / "episode.json").exists() else {}
    return timing, ep


def comp_frames(comp: str, timing: dict, full_ids: set[str]) -> int:
    if comp in full_ids:
        return timing["totalFrames"]
    page = next((p for p in timing["pages"] if p["stableId"] == comp), None)
    if not page:
        sys.exit(f"timing.json 里没有 composition {comp!r}（整片 id：{sorted(full_ids)}；段：{[p['stableId'] for p in timing['pages']]}）")
    return page["frames"]


def frame_range(args, total: int, fps: int) -> tuple[int, int]:
    if args.frames and args.seconds:
        sys.exit("--frames 和 --seconds 只能用一个")
    a, b = 0, total - 1
    if args.frames:
        x, _, y = args.frames.partition("-")
        a, b = int(x), int(y)
    elif args.seconds:
        x, _, y = args.seconds.partition("-")
        a, b = round(float(x) * fps), round(float(y) * fps) - 1
    if not 0 <= a <= b < total:
        sys.exit(f"帧范围 {a}-{b} 超出 composition（共 {total} 帧，{fps}fps）")
    return a, b


def scale_timing(timing: dict, k: int) -> dict:
    t = json.loads(json.dumps(timing))
    t["fps"] = timing["fps"] * k
    t["totalFrames"] = timing["totalFrames"] * k
    for p in t["pages"]:
        p["globalStartFrame"] *= k
        p["frames"] *= k
    if t.get("audio", {}).get("insertFrames"):
        t["audio"]["insertFrames"] *= k
    return t


FRAME_ATTR = re.compile(r"\b(from|durationInFrames|startFrom|endAt|trimBefore|trimAfter)=\{\s*(\d+)\s*\}")   # Remotion 里都按合成帧计
SUSPECT = [
    (re.compile(r"useCurrentFrame\(\)\s*[-+*<>]"), "useCurrentFrame() 直接参与加减乘或比较（应先 / fps 换成秒）"),
    (re.compile(r"\binterpolate\(\s*frame\s*,\s*\[\s*\d"), "interpolate(frame, [数字…]) 按帧插值"),
    (re.compile(r"\bframe\s*[<>]=?\s*\d"), "frame 和数字比较"),
    (re.compile(r"<Freeze\s+frame=\{\s*\d"), "<Freeze frame={数字}>"),
]


def fix_frame_literals(src: Path, k: int) -> tuple[list[str], list[str]]:
    """副本里把 30fps 写死的 from/durationInFrames 数字 ×k；其它可疑写法只列出。"""
    fixed, warn = [], []
    for f in sorted(src.rglob("*.tsx")) + sorted(src.rglob("*.ts")):
        text = f.read_text(encoding="utf-8")
        lines = text.split("\n")
        changed = False
        for i, line in enumerate(lines):
            code = line.split("//")[0]
            if FRAME_ATTR.search(code):
                new = FRAME_ATTR.sub(lambda m: f"{m[1]}={{{int(m[2]) * k}}}", code)
                fixed.append(f"{f.relative_to(src)}:{i + 1}  {code.strip()[:90]}")
                lines[i] = new + line[len(code):]
                changed = True
            for pat, why in SUSPECT:
                if pat.search(code):
                    warn.append(f"{f.relative_to(src)}:{i + 1}  {why}：{code.strip()[:90]}")
        if changed:
            f.write_text("\n".join(lines), encoding="utf-8")
    return fixed, warn


# ---------------- 渲染 ----------------

def remotion(root: Path, entry: Path, comp: str, out: Path, extra: list[str], tmp: Path) -> None:
    tmp.mkdir(parents=True, exist_ok=True)
    env = {**ENV, "TEMP": str(tmp), "TMP": str(tmp)}   # 打包缓存写进本次独占目录，结束整个删（官方 120 期教训）
    pub = [] if entry.is_dir() else [f"--public-dir={root / 'public'}"]   # entry 是打包好的目录时素材已在里面
    sh([npx(), "remotion", "render", entry, comp, out, *pub, "--log=error", *local_browser(), *extra], cwd=root, env=env)


def bundle(root: Path, entry: Path, dest: Path, tmp: Path) -> Path:
    """打包一次，画面各块和声音共用。先写临时名再改名，断在半截的不会被当成好的。"""
    if not (dest / "index.html").is_file():
        part = dest.with_name(dest.name + ".part")
        for d in (part, dest):
            shutil.rmtree(d, ignore_errors=True)
        tmp.mkdir(parents=True, exist_ok=True)
        sh([npx(), "remotion", "bundle", entry, f"--out-dir={part}", f"--public-dir={root / 'public'}", "--log=error"],
           cwd=root, env={**ENV, "TEMP": str(tmp), "TMP": str(tmp)})
        os.replace(part, dest)
    return dest


def audio_ranges(timing: dict, whole: bool, a: int, b: int, fps: int) -> list[tuple[int, int]]:
    """整片只在段界切（切在一段中间，接口会有轻微错位）；单段不切。timing 和 a、b 同一 fps。"""
    starts = [p["globalStartFrame"] for p in timing["pages"] if a < p["globalStartFrame"] <= b] if whole else []
    cuts, last, limit = [a], a, AUDIO_CHUNK_S * fps
    for i, s in enumerate(starts):
        nxt = starts[i + 1] if i + 1 < len(starts) else b + 1
        if nxt - last > limit:   # 再并下一段就超了，在这里切
            cuts.append(s)
            last = s
    return [(s, (cuts[i + 1] if i + 1 < len(cuts) else b + 1) - 1) for i, s in enumerate(cuts)]


def render_mix(root: Path, entry: Path, comp: str, wav: Path, timing: dict, whole: bool, a: int, b: int, fps: int, work: Path) -> None:
    """口播+音效的混音 → wav（48k 立体声 PCM，长度 = 帧数，逐采样对齐）。"""
    parts, d = [], work / "audio"
    d.mkdir(parents=True, exist_ok=True)
    for s, e in audio_ranges(timing, whole, a, b, fps):
        n = round((e - s + 1) * 48000 / fps)
        raw, part = d / f"{s:06d}-{e:06d}.raw.wav", d / f"{s:06d}-{e:06d}.wav"
        remotion(root, entry, comp, raw, [f"--frames={s}-{e}", "--codec=wav"], work / "tmp")
        sh(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", f"aresample=48000,apad=whole_len={n},atrim=end_sample={n}",
            "-ac", "2", "-c:a", "pcm_s16le", part])
        raw.unlink()
        parts.append(part)
        print(f"  声音 {s}-{e} OK")
    lst = d / "concat.txt"
    lst.write_text("".join(f"file '{p.as_posix()}'\n" for p in parts), encoding="utf-8")
    sh(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", wav])


def fingerprint(root: Path, *extra) -> str:
    """代码、素材和渲染范围的指纹：都没变才接着上次的渲。"""
    h = hashlib.sha256(repr(extra).encode())
    for d in ("src", "public"):
        for f in sorted((root / d).rglob("*")):
            if f.is_file():
                st = f.stat()
                h.update(f"{f.relative_to(root).as_posix()}|{st.st_size}|{st.st_mtime_ns}\n".encode())
    return h.hexdigest()[:12]


def render_preview(args, root: Path, timing: dict, ep: dict) -> int:
    fps = timing["fps"]
    full_id = ep.get("fullComposition") or "FULL"
    comp = args.comp or full_id
    total = comp_frames(comp, timing, {full_id})
    a, b = frame_range(args, total, fps)
    out = (root / (args.out or "out/预览.mp4")).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp = root / "out/_render" / time.strftime("prev-%m%d-%H%M%S")
    extra = [f"--frames={a}-{b}", "--muted", "--codec=h264", "--crf=18", "--pixel-format=yuv420p"]
    if args.concurrency:
        extra.append(f"--concurrency={args.concurrency}")
    t0 = time.time()
    try:
        entry = bundle(root, Path("src/index.tsx"), tmp / "bundle", tmp / "tmp")
        silent, pcm = tmp / "video.mp4", tmp / "mix.wav"
        remotion(root, entry, comp, silent, extra, tmp / "tmp")
        render_mix(root, entry, comp, pcm, timing, comp == full_id, a, b, fps, tmp)
        out.unlink(missing_ok=True)
        if args.bgm:  # 预览也带上用户给的音乐，好让用户听到最终的样子（混法同 final，人声不动）
            sh([sys.executable, HERE / "bgm.py", "--video", silent, "--voice-audio", pcm, "--bgm", args.bgm, "--out", out,
                *(["--music-db", str(args.music_db)] if args.music_db is not None else [])], env=ENV)
        else:
            sh(["ffmpeg", "-v", "error", "-y", "-i", silent, "-i", pcm, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                "-c:a", "aac", "-b:a", "320k", "-t", f"{(b - a + 1) / fps:.6f}", "-movflags", "+faststart", out])
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
        try:
            (root / "out/_render").rmdir()
        except OSError:
            pass
    print(f"预览渲染 {time.time() - t0:.0f}s → {out}")
    ok = verify(out, width=1920, height=1080, fps=fps, frames=b - a + 1)
    code = audits(out, timing if (a == 0 and comp == full_id and b == total - 1) else None,
                  root, args.allow)
    return 2 if not ok else code


def check_approved(args, root: Path) -> None:
    """整片 4K60 要等用户看过预览、确认了才出（用户 2026-12-21 定）。只试一段不拦。"""
    if args.comp or args.seconds or args.frames:
        return
    if len((args.approved or "").strip()) < 2:
        sys.exit("整片 4K60 要等用户确认预览：先把 out/预览.mp4 交给用户，用户确认后加 --approved \"用户原话\" 再跑")
    prev = root / "out/预览.mp4"
    if not prev.is_file():
        sys.exit("没有 out/预览.mp4：先 render.py preview 交给用户确认")
    newest = max((f.stat().st_mtime for d in ("src", "public") for f in (root / d).rglob("*") if f.is_file()), default=0)
    if newest > prev.stat().st_mtime:
        sys.exit("预览之后工程又改过：重出预览、再请用户确认")
    (root / "out").mkdir(exist_ok=True)
    with open(root / "out/确认记录.txt", "a", encoding="utf-8") as f:
        f.write(f"{time.strftime('%Y-%m-%d %H:%M')}  用户确认预览：{args.approved.strip()}\n")


def render_final(args, root: Path, timing: dict, ep: dict) -> int:
    check_approved(args, root)
    base_fps = timing["fps"]
    if FINAL_FPS % base_fps:
        sys.exit(f"timing.json 是 {base_fps}fps，不能整数倍换到 {FINAL_FPS}fps")
    k = FINAL_FPS // base_fps
    full_id = ep.get("fullComposition") or "FULL"
    comp = args.comp or full_id
    total = comp_frames(comp, timing, {full_id}) * k
    a, b = frame_range(args, total, FINAL_FPS)
    n = b - a + 1
    out = (root / (args.out or "out/成片_4K60.mp4")).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)
    work = root / "out/_render" / f"final-{fingerprint(root, comp, a, b)}"
    done = False
    if work.exists():
        print(f"接着上次没渲完的：{work}")
    stage = work / "stage"
    t_start = time.time()
    try:
        # 1. 冻结代码 + 60fps timing（只在副本里）
        shutil.rmtree(stage, ignore_errors=True)
        shutil.copytree(root / "src", stage / "src")
        t60 = scale_timing(timing, k)
        (stage / "src/timing.json").write_text(json.dumps(t60, ensure_ascii=False, indent=1), encoding="utf-8")
        fixed, warn = fix_frame_literals(stage / "src", k) if k > 1 else ([], [])
        for x in fixed:
            print(f"  按帧写死，副本里已 ×{k}：{x}")
        for x in warn:
            print(f"  注意：可疑的按帧写法（未改，请人工确认 60fps 下时间对不对）：{x}")
        entry = bundle(root, stage / "src/index.tsx", work / "bundle", work / "tmp")
        print(f"{comp}：{n} 帧 @60fps（{n / FINAL_FPS:.2f}s），分 {-(-n // CHUNK)} 块渲 3840×2160")

        # 2. 分块渲画面（静音）
        chunks_dir = work / "chunks"
        chunks_dir.mkdir(parents=True, exist_ok=True)
        parts = []
        t0 = time.time()
        for s in range(a, b + 1, CHUNK):
            e = min(b, s + CHUNK - 1)
            part = chunks_dir / f"{s:06d}-{e:06d}.mp4"
            if part.is_file():   # 核对过才会有这个名字
                parts.append(part)
                print(f"  块 {s}-{e} 上次已渲好，跳过")
                continue
            draft = part.with_suffix(".draft.mp4")
            extra = [f"--frames={s}-{e}", "--muted", f"--scale={FINAL_SCALE}", "--codec=h264", "--crf=16",
                     "--pixel-format=yuv420p", "--color-space=bt709", "--timeout=120000"]
            if args.concurrency:
                extra.append(f"--concurrency={args.concurrency}")
            tc = time.time()
            for attempt in (1, 2):   # 官方骨架：块卡死/失败自动重试一次
                try:
                    remotion(root, entry, comp, draft, extra, work / "tmp")
                    break
                except subprocess.CalledProcessError:
                    if attempt == 2:
                        raise
                    print(f"  块 {s}-{e} 失败，重试一次")
            v = vstream(probe(draft))
            got = (v["width"], v["height"], v["r_frame_rate"], int(v["nb_read_packets"]))
            if got != (3840, 2160, "60/1", e - s + 1):
                sys.exit(f"块 {s}-{e} 核对不符：{got}")
            os.replace(draft, part)
            parts.append(part)
            print(f"  块 {s}-{e} OK（{time.time() - tc:.0f}s）")
        t_video = time.time() - t0

        # 3. 拼接：只拷视频流，时间基统一 1/60000
        fixed_parts = []
        for p in parts:
            tb = vstream(probe(p)).get("time_base")
            if tb != f"1/{TIMESCALE}":
                q = p.with_suffix(".tb.mp4")
                sh(["ffmpeg", "-v", "error", "-y", "-i", p, "-map", "0:v", "-c", "copy",
                    "-video_track_timescale", TIMESCALE, q])
                p = q
            fixed_parts.append(p)
        lst = work / "concat.txt"
        lst.write_text("".join(f"file '{p.as_posix()}'\n" for p in fixed_parts), encoding="utf-8")
        video = work / "video.mp4"
        sh(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-map", "0:v", "-c", "copy",
            "-video_track_timescale", TIMESCALE, video])

        # 4. 混音（Remotion 原样：口播 + 音效），PCM，不压限、不归一
        t0 = time.time()
        wav = work / "mix.wav"
        render_mix(root, entry, comp, wav, t60, comp == full_id, a, b, FINAL_FPS, work)
        t_audio = time.time() - t0

        # 5. 封装（AAC 只编这一次）或交给 bgm.py
        if out.exists():
            out.unlink()
        if args.bgm:
            sh([sys.executable, HERE / "bgm.py", "--video", video, "--voice-audio", wav, "--bgm", args.bgm,
                "--out", out, *(["--music-db", str(args.music_db)] if args.music_db is not None else [])], env=ENV)
        else:
            sh(["ffmpeg", "-v", "error", "-y", "-i", video, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                "-c:a", "aac", "-b:a", "320k", "-t", f"{n / FINAL_FPS:.6f}", "-movflags", "+faststart", out])
        wall = time.time() - t_start
        print(f"\n成片 {out}\n  耗时：画面 {t_video:.0f}s + 混音 {t_audio:.0f}s，合计 {wall:.0f}s；"
              f"每 1 秒成片约 {t_video / (n / FINAL_FPS):.1f}s 画面渲染")
        ok = verify(out, width=3840, height=2160, fps=FINAL_FPS, frames=n)
        done = True
    finally:
        if not done:
            print(f"  没渲完，已渲好的留在 {work}；工程没改的话，同样的命令再跑会接着渲")
        elif args.keep_temp:
            print(f"  临时目录保留：{work}")
        else:
            shutil.rmtree(work, ignore_errors=True)
            try:
                (root / "out/_render").rmdir()
            except OSError:
                pass
    whole = a == 0 and b == total - 1 and comp == full_id
    code = audits(out, t60 if whole else None, root, args.allow)
    return 2 if not ok else code


# ---------------- 核对与检查 ----------------

def verify(path: Path, *, width: int, height: int, fps: int, frames: int) -> bool:
    info = probe(path)
    v, au = vstream(info), astream(info)
    want_dur = frames / fps
    vdur = float(v.get("duration") or info["format"]["duration"])
    checks = [
        ("分辨率", f"{v['width']}×{v['height']}", (v["width"], v["height"]) == (width, height)),
        ("帧率", v["r_frame_rate"], v["r_frame_rate"] == f"{fps}/1"),
        ("帧数", f"{v['nb_read_packets']}（应 {frames}）", int(v["nb_read_packets"]) == frames),
        ("视频时长", f"{vdur:.3f}s（应 {want_dur:.3f}s）", abs(vdur - want_dur) <= 1.5 / fps),
        ("音轨", "无" if not au else f"{au['codec_name']} {au['sample_rate']}Hz {au['channels']}ch {float(au['duration']):.3f}s",
         bool(au) and abs(float(au["duration"]) - want_dur) <= 0.1),
    ]
    print("ffprobe 核对：")
    for name, val, ok in checks:
        print(f"  {'OK ' if ok else '不符'} {name}：{val}")
    if au:   # 只报告，不改（真峰值 > -1 dBTP 时提醒；人声不处理）
        err = subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-i", str(path), "-vn", "-af", "ebur128=peak=true",
                              "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
        i = re.findall(r"I:\s+(-?[\d.]+) LUFS", err)
        tp = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", err)
        if i and tp:
            flag = "" if float(tp[-1]) <= -1 else "（注意：超过 -1 dBTP：口播/音效本身峰值高，按规矩不压人声，检查音效音量）"
            print(f"  响度 {i[-1]} LUFS，真峰值 {tp[-1]} dBTP{flag}")
    return all(ok for _, _, ok in checks)


def audits(video: Path, timing: dict | None, root: Path, allow: list[str]) -> int:
    tfile = None
    if timing:
        tfile = root / "out" / f".{video.stem}.timing.json"
        tfile.write_text(json.dumps(timing, ensure_ascii=False), encoding="utf-8")
    code = 0
    try:
        for script, title in (("motion_audit.py", "动态检查 motion_audit"), ("readability_audit.py", "可读性检查 readability_audit")):
            cmd = [sys.executable, HERE / script, video, *(["--timing", tfile] if tfile else [])]
            for x in allow:
                cmd += ["--allow", x]
            print(f"\n== {title} ==")
            r = subprocess.run([str(c) for c in cmd], env=ENV)
            if r.returncode == 2:
                print(f"  {script} 运行失败（见上）")
                code = max(code, 1)
            elif r.returncode == 1:
                print("  → 有阻止级发现：逐条看画面，要么改，要么确认有意后用 --allow 段号:起-止 豁免并写理由")
                code = max(code, 1)
            else:
                print("  → 通过")
    finally:
        if tfile:
            tfile.unlink(missing_ok=True)
    return code


def main() -> int:
    sys.stdout.reconfigure(line_buffering=True)   # 和子进程输出按顺序显示
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("mode", choices=["preview", "final"])
    p.add_argument("--comp", help="composition id（默认 episode.json 的 fullComposition，没有就 FULL）")
    p.add_argument("--out", help="输出路径（相对工程根目录）")
    p.add_argument("--frames", help="只渲 a-b 帧（按输出 fps，含右端）")
    p.add_argument("--seconds", help="只渲 a-b 秒")
    p.add_argument("--bgm", help="背景音乐文件（不给就不加；preview 和 final 都能加）")
    p.add_argument("--music-db", type=float, help="--bgm 时：音乐增益 dB（默认见 bgm.py）")
    p.add_argument("--concurrency", type=int, help="Remotion 并发（默认 Remotion 自己定）")
    p.add_argument("--allow", action="append", default=[], help="传给两个检查的豁免：段号 或 段号:起-止")
    p.add_argument("--keep-temp", action="store_true")
    p.add_argument("--approved", help="final 整片：用户确认预览的原话（没有就不出 4K60）")
    args = p.parse_args()
    root = Path.cwd().resolve()
    timing, ep = load_project(root)
    return render_preview(args, root, timing, ep) if args.mode == "preview" else render_final(args, root, timing, ep)


if __name__ == "__main__":
    sys.exit(main())
