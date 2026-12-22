"""把 FredTalk 组件库（会员包 + 公开组件）的源码、检索数据和预览缩略图打包进 skill/library/。

用法: python scripts/pack_library.py <FredTalk_src> <skill 目录> [--no-previews]
- 源码：只拷代码和说明（.tsx .ts .mjs .cjs、README.md、LICENSE、components.json、compositions.json）。
- 检索数据：用 FredTalk 官方的 match_metadata 算出每项的用途、概念、场景类型、检索文本，写进 INDEX.json，
  scripts/find.py 用同一套排序检索。
- 预览：本地有预览视频的组件，抽 4 帧拼成一条缩略图 previews/<编号>.jpg。
源码均为 MIT，LICENSE 随包保留。
"""
import json, re, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

SRC, SKILL = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
PREVIEWS = '--no-previews' not in sys.argv
LIB = SKILL / 'library'
CODE = {'.tsx', '.ts', '.mjs', '.cjs'}
DOCS = {'README.md', 'LICENSE', 'components.json', 'compositions.json'}
ROOTS = {'.artifacts/member-components': 'members', 'components/projects': 'public'}

sys.path.insert(0, str(SRC / 'skills/fred-remotion-output/scripts'))
from common import load_references  # noqa: E402
from library_matching import match_metadata  # noqa: E402


def mapped(p: str) -> str | None:
    p = p.replace('\\', '/')
    for a, b in ROOTS.items():
        if p.startswith(a + '/'):
            return f'{b}/{p[len(a) + 1:]}'
    return None


keep_previews = {}
if (LIB / 'previews').is_dir() and not PREVIEWS:
    keep_previews = {f.name: f.read_bytes() for f in (LIB / 'previews').glob('*.jpg')}
# 自建组件（library/mine/，scripts/mine.py 登记）不是从 FredTalk 来的：先挪出去，打包完放回并重新并入索引
mine_tmp = SKILL / '_mine_keep'
if (LIB / 'mine').is_dir():
    shutil.rmtree(mine_tmp, ignore_errors=True)
    shutil.move(str(LIB / 'mine'), mine_tmp)
if LIB.exists():
    shutil.rmtree(LIB)
n = size = 0
for a, b in ROOTS.items():
    for f in (SRC / a).rglob('*'):
        if not f.is_file() or 'node_modules' in f.parts:
            continue
        if f.suffix in CODE or f.name in DOCS:
            d = LIB / b / f.relative_to(SRC / a)
            d.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(f, d)
            n += 1
            size += f.stat().st_size
(LIB / 'previews').mkdir(parents=True, exist_ok=True)
shutil.copyfile(SRC / 'LICENSE', LIB / 'LICENSE')  # root LICENSE：部分会员包的 README 写“源码见根 LICENSE”
for name, data in keep_previews.items():
    (LIB / 'previews' / name).write_bytes(data)

items = {it.get('referenceId') or it['id']: it for it in json.loads((SRC / 'library/catalog.json').read_text(encoding='utf-8'))['items']}
routes = json.loads((SRC / 'library/routes.json').read_text(encoding='utf-8'))
media = json.loads((SRC / 'library/media-manifest.json').read_text(encoding='utf-8'))['files']
_, catalog = load_references(SRC)


def media_file(url):
    if not url:
        return None
    if url.startswith('https://'):
        m = re.search(r'([0-9a-f]{64})', url)
        sha = m and m.group(1)
    else:
        sha = media.get(routes.get(url), {}).get('sha256')
    f = SRC / '.artifacts/objects' / sha if sha else None
    return f if f and f.is_file() else None


def strip(job):
    video, dur, out = job
    if out.exists():
        return True
    dur = dur or 4
    ts = [dur * k for k in (0.15, 0.4, 0.65, 0.9)]
    tmp = [out.with_suffix(f'.{i}.jpg') for i in range(4)]
    try:
        for t, p in zip(ts, tmp):
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', str(video), '-frames:v', '1',
                            '-vf', 'scale=320:-2', str(p)], check=True, timeout=60)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', *sum([['-i', str(p)] for p in tmp], []),
                        '-filter_complex', 'hstack=inputs=4', '-q:v', '5', str(out)], check=True, timeout=60)
        return True
    except Exception:
        return False
    finally:
        for p in tmp:
            p.unlink(missing_ok=True)


rows, jobs = [], []
for e in catalog['components'] + catalog['clips']:
    it = items[e['id']]
    impl = it.get('implementation') or {}
    md = match_metadata(SRC, e)
    files = []
    for s in it.get('sources') or []:
        q = mapped(s.get('installPath') or '')
        if q and (LIB / q).is_file():
            files.append(q)
    entry = mapped(impl.get('entryPoint') or '')
    if entry and (LIB / entry).is_file():
        files.insert(0, entry)
    proj = [mapped(p) for p in impl.get('projects') or []]
    files = [f for f in files if not any(k in f for k in ('/kit/', '/registry.ts', '/index.tsx', '/Root.tsx'))] or files
    cid = impl.get('compositionId') or ''
    if not files and proj and proj[0] and cid and not cid.endswith('FULL'):
        for f in sorted((LIB / proj[0]).rglob('*.tsx')):
            t = f.read_text(encoding='utf-8', errors='ignore')
            if f'"{cid}"' in t or f"'{cid}'" in t or f'function {cid}' in t or f'const {cid} ' in t:
                files.append(f.relative_to(LIB).as_posix())
                if len(files) >= 2:
                    break
    label = it.get('label')
    preview = None
    for p in it.get('previews') or []:
        v = media_file(p.get('videoUrl'))
        if v:
            out = LIB / 'previews' / f'{label}.jpg'
            jobs.append((v, (p.get('end') or 0) - (p.get('start') or 0), out))
            preview = f'previews/{label}.jpg'
            break
    if not preview and (LIB / 'previews' / f'{label}.jpg').is_file():
        preview = f'previews/{label}.jpg'
    reuse = it.get('reusability') or {}
    rows.append({
        'label': label, 'id': e['id'], 'title': it.get('title'), 'action': md.get('action') or it.get('description'),
        'category': md.get('category'), 'scenario': md.get('scenarioTitle') or it.get('category') or '其他',
        'useIds': md.get('useIds', []), 'conceptIds': md.get('conceptIds', []), 'sceneTypes': md.get('sceneTypes', []),
        'tags': md.get('tags', []), 'inputObjects': md.get('inputObjects', []), 'searchText': md.get('searchText', ''),
        'sourceId': md.get('sourceId') or it.get('collectionId'), 'collectionId': it.get('collectionId'),
        'access': it.get('access') or 'public', 'seconds': md.get('nativeDurationSeconds'),
        'reuse': reuse.get('label'), 'limitations': reuse.get('limitations', []), 'adaptation': md.get('adaptation'),
        'archived': bool(e.get('libraryDisposition')), 'replacedBy': it.get('supersededBy') or '',
        'project': proj[0] if proj else None, 'files': list(dict.fromkeys(files)), 'preview': preview,
    })

# 归档但没写 replacedBy 的旧版：同编号加 2 / -v2 的在用版本就是替换它的新版
active_labels = {r['label'] for r in rows if not r['archived']}
for r in rows:
    if r['archived'] and not r['replacedBy']:
        for cand in (r['label'] + '2', r['label'] + '-v2', r['label'] + 'v2'):
            if cand in active_labels:
                r['replacedBy'] = cand
                break

ok = 0
if PREVIEWS and jobs:
    with ThreadPoolExecutor(8) as ex:
        ok = sum(ex.map(strip, jobs))
    for r in rows:
        if r['preview'] and not (LIB / r['preview']).is_file():
            r['preview'] = None
(LIB / 'INDEX.json').write_text(json.dumps(rows, ensure_ascii=False, indent=1), encoding='utf-8')

groups: dict[str, list] = {}
for r in rows:
    groups.setdefault(r['scenario'], []).append(r)
active = [r for r in rows if not r['archived']]
out = ['# FredTalk 组件索引', '',
       f'共 {len(rows)} 项，在用 {len(active)} 项（会员 {sum(r["access"] == "members" for r in active)}），'
       f'旧版或归档 {len(rows) - len(active)} 项（标「旧」，默认不选）。路径相对 `library/`。',
       '选组件用 `python scripts/find.py --query "画面里的对象和动作"`，它按官方同一套规则排序并给出预览缩略图；本表只供浏览。', '']
for g in sorted(groups, key=lambda k: -len(groups[k])):
    out += [f'## {g}（{len(groups[g])}）', '', '| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |', '|---|---|---|---|---|---|']
    for r in sorted(groups[g], key=lambda r: (r['archived'], str(r['label']))):
        act = (r['action'] or r['title'] or '').replace('|', '/').replace('\n', ' ')
        if r['archived']:
            act = '（旧' + (f'，已由 {r["replacedBy"]} 替换' if r['replacedBy'] else '') + '）' + act
        src = '<br>'.join(f'`{f}`' for f in r['files'][:2]) or (f'`{r["project"]}/`' if r['project'] else '')
        sec = f'{r["seconds"]:.1f}' if isinstance(r['seconds'], (int, float)) else ''
        pv = f'[看]({r["preview"]})' if r['preview'] else ''
        out.append(f'| {r["label"]} | {act} | {sec} | {"会员" if r["access"] == "members" else ""} | {pv} | {src} |')
    out.append('')
(LIB / 'INDEX.md').write_text('\n'.join(out), encoding='utf-8')
if mine_tmp.is_dir():
    shutil.move(str(mine_tmp), LIB / 'mine')
    subprocess.run([sys.executable, str(SKILL / 'scripts/mine.py'), 'sync'], check=True)  # SKILL 在这里是目标 skill 目录
print(f'{n} files, {size / 1048576:.1f} MB; {len(rows)} items ({len(active)} active); '
      f'{sum(1 for r in rows if r["files"])} with source files; previews {sum(1 for r in rows if r["preview"])} ({ok} made)')
