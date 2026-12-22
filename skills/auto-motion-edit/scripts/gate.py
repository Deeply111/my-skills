"""组件关卡。改写自 FredTalk fred-remotion-output/scripts/library_gate.py（MIT），规矩见 references/plan.md、references/gate.md。

用法（在任意目录）:
  python scripts/gate.py <工程> --stage plan               # 写代码前
  python scripts/gate.py <工程> --stage build              # 出整片前（含 tsc）
  python scripts/gate.py <工程> --stage plan --stamp S03 S04   # 自己看过、写好 accept 三项后盖章（all = 全部）
退出码 0 且打印 PASS 才能往下走。关卡只证明按流程选了组件、看过了，不证明画面好。
"""
import argparse, hashlib, json, re, subprocess, sys
from collections import Counter
from pathlib import Path

SKILL = Path(__file__).resolve().parents[1]
LIB = SKILL / 'library'
sys.path.insert(0, str(Path(__file__).resolve().parent))
from find import search  # noqa: E402
from media import need_errors, media_errors, look_errors, family_errors, map_errors  # noqa: E402
for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding='utf-8')  # Windows 管道默认 GBK，✓ 等字符会崩
    except Exception: pass

CHECKS = ('semanticFit', 'corePreserved', 'visualQuality')
REF_FIELDS = ('reason', 'preserve', 'change', 'useScope')


def sha(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def txt(v, n=1):
    return isinstance(v, str) and len(v.strip()) >= n


def local_deps(proj, f, seen=None):
    """段文件 import 的本工程共享件（src/components、src/scenes 下的 .ts/.tsx，递归；不含 kit、lib）。"""
    seen = set() if seen is None else seen
    src = proj / 'src'
    for m in re.finditer(r"from\s+['\"](\.{1,2}/[^'\"]+)['\"]", f.read_text(encoding='utf-8', errors='ignore')):
        base = (f.parent / m.group(1)).resolve()
        for cand in (base.with_suffix('.tsx'), base.with_suffix('.ts'), base / 'index.ts', base / 'index.tsx', base):
            if cand.is_file():
                rel = cand.relative_to(src.resolve()).as_posix() if cand.is_relative_to(src.resolve()) else ''
                if rel and not rel.startswith(('kit/', 'lib/')) and cand not in seen:
                    seen.add(cand); local_deps(proj, cand, seen)
                break
    return sorted(seen)


def signature(proj, seg, stage):
    s = json.loads(json.dumps(seg))
    s['accept'] = {'build': {k: v for k, v in seg['accept'].get('build', {}).items() if k != 'sig'}} if stage == 'build' else {}
    if stage == 'plan':  # 写代码时补的 source/implementation 不算改了分镜
        for r in s.get('refs', []):
            r.pop('source', None); r.pop('implementation', None)
        for m in s.get('media', []):  # 挑素材（pick）在写代码前后都可能做，不算改了分镜
            if isinstance(m, dict): m.pop('pick', None)
    extra = {}
    if stage == 'build':
        f = proj / 'src/scenes' / f'{seg["id"]}.tsx'
        extra['scene'] = sha(f.read_bytes()) if f.is_file() else None
        if f.is_file():  # 共享件改了，用到它的段也要重看
            extra['deps'] = {d.name: sha(d.read_bytes()) for d in local_deps(proj, f)}
        extra['frames'] = [sha((proj / p).read_bytes()) if (proj / p).is_file() else None for p in seg['accept']['build'].get('frames', [])]
    return sha(json.dumps({'stage': stage, 'seg': s, 'extra': extra}, ensure_ascii=False, sort_keys=True).encode())


def index():
    return {r['label']: r for r in json.loads((LIB / 'INDEX.json').read_text(encoding='utf-8'))}


def check_plan(proj, data, idx):
    err = []
    if data.get('libraryRevision') != sha((LIB / 'INDEX.json').read_bytes()):
        err.append('组件库更新过：重跑 plan.py init 刷新 libraryRevision，并按新候选复核')
    segs = data.get('segments', [])
    if not segs:
        return ['分镜.json 没有段']
    for s in segs:
        sid = s.get('id', '?')
        q = (s.get('query') or '').strip()
        if len(q) < 4:
            err.append(f'{sid}: query 要写画面里看得见的对象和动作'); continue
        if q in (s.get('narration') or '') or q == (s.get('narration') or '').strip():
            err.append(f'{sid}: query 不能照抄口播，要写画面里的对象和动作')
        cands = {c.get('label'): c for c in s.get('candidates', [])}
        for e in search(q, limit=3):
            c = cands.get(e['label'])
            if not c:
                err.append(f'{sid}: 当前前 3 个候选里的 {e["label"]} 没有记录决定（看 plan.py candidates）')
            elif c.get('decision') not in ('selected', 'rejected') or not txt(c.get('reason'), 8):
                err.append(f'{sid}: 候选 {e["label"]} 要写 selected/rejected 和不少于 8 个字的具体理由')
        for m in s.get('media', []):
            if isinstance(m, dict): err += need_errors(s, m)
        orig = s.get('original')
        if orig:
            if not (txt(orig.get('quote'), 4) and txt(orig.get('gap'), 4)):
                err.append(f'{sid}: original 要有用户允许原创的原话 quote 和缺口 gap')
        refs = s.get('refs', [])
        if not refs and not orig:
            err.append(f'{sid}: 至少借一个组件的动作（refs）')
        for r in refs:
            lab = r.get('label')
            row = idx.get(lab)
            if not row:
                err.append(f'{sid}: 组件 {lab} 不在库里'); continue
            if row['archived']:
                err.append(f'{sid}: {lab} 是旧版/已归档' + (f'，改用 {row["replacedBy"]}' if row['replacedBy'] else ''))
            if cands.get(lab, {}).get('decision') != 'selected':
                err.append(f'{sid}: {lab} 要先在 candidates 里记为 selected')
            for k in REF_FIELDS:
                if not txt(r.get(k), 2):
                    err.append(f'{sid}/{lab}: {k} 没写')
            ins = r.get('inspected') or {}
            pv = ins.get('preview') or ''
            ok_path = pv and ((LIB / pv.removeprefix('library/')).is_file())
            want = row['preview']
            if want and pv.removeprefix('library/') != want:
                err.append(f'{sid}/{lab}: 这个组件有预览 library/{want}，要先看它再写 observations')
            elif not ok_path:
                err.append(f'{sid}/{lab}: inspected.preview 要指向看过的预览图（没有预览时指向读过的源码文件）')
            if not txt(ins.get('observations'), 10):
                err.append(f'{sid}/{lab}: observations 要写看到的具体对象和动作')
        a = s.get('accept', {}).get('plan', {})
        if any(not txt(a.get(k), 8) for k in CHECKS):
            err.append(f'{sid}: accept.plan 三项（{"、".join(CHECKS)}）要按实际看过的写具体')
        elif a.get('sig') != signature(proj, s, 'plan'):
            err.append(f'{sid}: accept.plan 没盖章或已过期（本段改过）：重看后 --stamp {sid}')
    err += look_errors(data)
    err += map_errors(proj, data)
    # 整期分配
    mains = [(s['id'], s['refs'][0]) for s in segs if s.get('refs')]
    for (a_id, a), (b_id, b) in zip(mains, mains[1:]):
        if a['label'] == b['label'] and not (txt(a.get('echo'), 4) or txt(b.get('echo'), 4)):
            err.append(f'{a_id}/{b_id}: 相邻两段主动作都是 {a["label"]}，换一个或在 echo 写明有意呼应')
    uses = Counter(r['label'] for s in segs for r in s.get('refs', []))
    for lab, n in uses.items():
        if n > 3:
            silent = [s['id'] for s in segs for r in s.get('refs', []) if r['label'] == lab and not txt(r.get('echo'), 4)]
            if silent:
                err.append(f'{lab} 全片用了 {n} 次，{"、".join(silent)} 要在 echo 写明为什么重复')
    return err


def check_build(proj, data, idx):
    err = []
    reg = (proj / 'src/scenes/index.ts').read_text(encoding='utf-8') if (proj / 'src/scenes/index.ts').is_file() else ''
    for s in data['segments']:
        sid = s['id']
        f = proj / 'src/scenes' / f'{sid}.tsx'
        if not f.is_file():
            err.append(f'{sid}: 缺 src/scenes/{sid}.tsx'); continue
        code = f.read_text(encoding='utf-8')
        if not re.search(rf"import\s+{sid}\s+from\s+['\"]\./{sid}['\"]", reg):
            err.append(f'{sid}: 没在 src/scenes/index.ts 登记')
        lines = code.lstrip().splitlines()
        head = []
        for ln in lines:
            if not ln.strip().startswith(('//', '/*', '*')):
                break
            head.append(ln)
        first = '\n'.join(head)
        if not head:
            err.append(f'{sid}: 文件开头要用注释写借的组件')
        if 'globalStartFrame' in code or re.search(r'<Sequence[^>]*from=\{0\}', code):
            err.append(f'{sid}: 段内时钟要用 useT()/段内秒，不要用全片帧号（globalStartFrame）或 <Sequence from={{0}}> 重置')
        if 'cue(' not in code:
            err.append(f'{sid}: 时刻要用 cue() 对齐口播')
        if re.search(r"from\s+['\"][^'\"]*(library|members|public)/", code):
            err.append(f'{sid}: 不要直接 import 组件库里的文件，把动作写法搬进本段')
        for r in s.get('refs', []):
            lab = r.get('label')
            if lab and lab not in first:
                err.append(f'{sid}: 开头注释要写上 {lab}')
            src = r.get('source') or {}
            sf = LIB / (src.get('file') or '').removeprefix('library/')
            if not src.get('file') or not sf.is_file():
                err.append(f'{sid}/{lab}: source.file 要指向库里这个组件的源码')
            else:
                row = idx.get(lab) or {}
                if row.get('files') and src['file'].removeprefix('library/') not in row['files'] and row.get('project') and not src['file'].removeprefix('library/').startswith(row['project']):
                    err.append(f'{sid}/{lab}: source.file 不属于这个组件')
                if not txt(src.get('symbol')) or src['symbol'] not in sf.read_text(encoding='utf-8', errors='ignore'):
                    err.append(f'{sid}/{lab}: source.symbol 在源码里找不到')
            sym = (r.get('implementation') or {}).get('symbol') or ''
            if not sym:
                err.append(f'{sid}/{lab}: implementation.symbol 要写本段实现这个动作的函数名')
            else:
                pat = rf'(function\s+{re.escape(sym)}\b|const\s+{re.escape(sym)}\s*[:=])'
                defined = re.search(pat, code) or (re.search(rf'import\s*\{{[^}}]*\b{re.escape(sym)}\b', code) and any(re.search(pat, d.read_text(encoding='utf-8', errors='ignore')) for d in local_deps(proj, f)))
                used = re.search(rf'(<{re.escape(sym)}[\s/>]|\b{re.escape(sym)}\()', code)
                if not defined or not used:
                    err.append(f'{sid}/{lab}: {sym} 要在本段文件（或它 import 的本工程共享件）里定义，并在本段被调用')
        err += media_errors(proj, s)
        allcode = code + ''.join(d.read_text(encoding='utf-8', errors='ignore') for d in local_deps(proj, f))
        for m in s.get('media', []):
            pk = isinstance(m, dict) and m.get('pick')
            if pk and pk.get('file', '').removeprefix('public/') not in allcode:
                err.append(f'{sid}/{m["slot"]}: 挑好的素材 {pk["file"]} 没在本段代码里用（staticFile 写 {pk["file"].removeprefix("public/")}）')
        a = s.get('accept', {}).get('build', {})
        frames = a.get('frames', [])
        if len(frames) < 2:
            err.append(f'{sid}: accept.build.frames 至少列 2 张看过的本段渲染帧')
        for p in frames:
            fp = proj / p
            if not fp.is_file():
                err.append(f'{sid}: 帧 {p} 不存在')
            elif fp.stat().st_mtime < max([f.stat().st_mtime] + [d.stat().st_mtime for d in local_deps(proj, f)]):
                err.append(f'{sid}: 帧 {p} 比段文件或它用到的共享件旧，改完要重渲重看')
        if any(not txt(a.get(k), 8) for k in CHECKS):
            err.append(f'{sid}: accept.build 三项要按渲出来的画面写具体')
        elif a.get('sig') != signature(proj, s, 'build'):
            err.append(f'{sid}: accept.build 没盖章或已过期：重看后 --stage build --stamp {sid}')
    err += family_errors(proj, data)
    r = subprocess.run('npx tsc --noEmit -p .', cwd=proj, shell=True, capture_output=True, text=True, encoding='utf-8', errors='ignore')
    if r.returncode:
        err.append('tsc 没通过：\n' + (r.stdout + r.stderr)[-2000:])
    return err


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('project', type=Path); p.add_argument('--stage', choices=('plan', 'build'), required=True)
    p.add_argument('--stamp', nargs='+')
    p.add_argument('--only', nargs='+', help='只查这几段（分组并行时用；整期分配检查要不带 --only 再跑一次）')
    a = p.parse_args()
    proj = a.project.resolve()
    path = proj / '分镜.json'
    if a.stamp:
        from planlock import update
        def stamp(data):
            for s in data['segments']:
                if 'all' in a.stamp or s['id'] in a.stamp:
                    acc = s['accept'][a.stage]
                    if any(not txt(acc.get(k), 8) for k in CHECKS) or (a.stage == 'build' and not acc.get('frames')):
                        print(f'{s["id"]}: 三项没写好{"或没列 frames" if a.stage == "build" else ""}，不盖章'); continue
                    acc['sig'] = signature(proj, s, a.stage); print(f'已盖章 {s["id"]}（{a.stage}）')
        update(path, stamp)
        if not a.only and 'all' not in a.stamp:
            a.only = a.stamp  # 盖章时只报这几段；整期检查另跑不带 --stamp/--only 的
    data = json.loads(path.read_text(encoding='utf-8'))
    if a.only:
        data['segments'] = [s for s in data['segments'] if s['id'] in a.only]
    idx = index()
    err = check_plan(proj, data, idx)
    if a.stage == 'build':
        err += check_build(proj, data, idx)
    print(json.dumps({'status': 'FAIL' if err else 'PASS', 'stage': a.stage, 'errors': err}, ensure_ascii=False, indent=1))
    sys.exit(1 if err else 0)


if __name__ == '__main__':
    main()
