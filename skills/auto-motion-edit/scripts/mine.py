"""自建组件：把自己做的组件登记进组件库，和 FredTalk 的组件一起检索、看预览、用 borrow.py 搬进工程。

用法:
  python scripts/mine.py add <源码.tsx> [更多源码] --label M001 --title "标题" --action "动作描述" \\
      --use images --scene-type image-comparison --concept media,cards --tags "3D,景深" --objects "素材卡,中心标题" \\
      --seconds 12 --video 演示.mp4 [--usage "怎么调用"] [--force]
  python scripts/mine.py sync      # 把 library/mine/components.json 并进 INDEX.json / INDEX.md（pack_library.py 重打包后自动跑）
  python scripts/mine.py list

放在哪:
  library/mine/components.json   登记表（真源头；INDEX.json 里的自建项都从这里来）
  library/mine/src/<编号>/        源码；import 本工程 kit 的写成 ../kit/theme、../kit/ui（add 时自动改写）
  library/mine/src/kit/           模板 kit 的一份拷贝，只为让源码在库里能解析；borrow.py 搬进工程时改指向工程自己的 kit
  library/mine/previews/<编号>.jpg 预览条（从演示视频均匀抽 4 帧），sync 时拷到 library/previews/
pack_library.py 重打包会清空 library/，但会先把 library/mine/ 保存下来、打包完放回并 sync，自建组件不会丢。

用途 --use 取 explain / handoff / images / recording-focus / video-entry / data；
场景 --scene-type 取 summary / image-comparison / relationship / prompt-reading / device-demo / metric-change / search-process / custom；
概念 --concept 取 text / media / handoff / cards / focus / process / comparison / document / data / input / summary / orientation / people。
"""
import argparse, json, re, shutil, subprocess, sys
from pathlib import Path

SKILL = Path(__file__).resolve().parents[1]
LIB = SKILL / 'library'
MINE = LIB / 'mine'
REG = MINE / 'components.json'
for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding='utf-8')
    except Exception: pass

USES = {'explain', 'handoff', 'images', 'recording-focus', 'video-entry', 'data'}
SCENES = {'summary', 'image-comparison', 'relationship', 'prompt-reading', 'device-demo', 'metric-change', 'search-process', 'custom'}


def load_reg():
    return json.loads(REG.read_text(encoding='utf-8')) if REG.is_file() else []


def csv(s):
    return [x.strip() for x in (s or '').replace('，', ',').split(',') if x.strip()]


def strip_preview(video: Path, out: Path):
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(video)],
                               capture_output=True, text=True, check=True).stdout.strip())
    from PIL import Image
    tmp = out.parent / f'_{out.stem}'
    tmp.mkdir(parents=True, exist_ok=True)
    tiles = []
    for k in range(4):
        f = tmp / f'{k}.jpg'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{dur * (k + 0.5) / 4:.3f}', '-i', str(video), '-frames:v', '1',
                        '-vf', 'scale=320:180:force_original_aspect_ratio=decrease,pad=320:180:(ow-iw)/2:(oh-ih)/2:white', str(f)], check=True)
        tiles.append(Image.open(f).convert('RGB'))
    strip = Image.new('RGB', (1280, 180), 'white')
    for k, im in enumerate(tiles):
        strip.paste(im, (k * 320, 0))
    strip.save(out, quality=88)
    shutil.rmtree(tmp)


def rewrite_kit(text: str) -> str:
    # 任何指向 kit/theme、kit/ui 的相对 import 都改成 ../kit/…（源码放在 mine/src/<编号>/ 下）
    return re.sub(r"""(['"])(?:\.{1,2}/)+(?:[\w-]+/)*kit/(theme|ui)\1""", r"\1../kit/\2\1", text)


def add(a):
    if not re.fullmatch(r'M\d{3}', a.label):
        sys.exit('编号用 M + 三位数字，如 M001（和 FredTalk 的编号区分开）')
    reg = load_reg()
    if any(r['label'] == a.label for r in reg) and not a.force:
        sys.exit(f'{a.label} 已登记；要覆盖加 --force（python scripts/mine.py list 看已有编号）')
    if bad := [u for u in csv(a.use) if u not in USES]: sys.exit(f'--use 不认识：{bad}，可选 {sorted(USES)}')
    if bad := [u for u in csv(a.scene_type) if u not in SCENES]: sys.exit(f'--scene-type 不认识：{bad}，可选 {sorted(SCENES)}')
    kit = MINE / 'src' / 'kit'
    if not kit.is_dir():
        shutil.copytree(SKILL / 'template/src/kit', kit)
    dest = MINE / 'src' / a.label
    if dest.exists(): shutil.rmtree(dest)
    dest.mkdir(parents=True)
    files = []
    for s in a.sources:
        s = Path(s)
        text = rewrite_kit(s.read_text(encoding='utf-8'))
        for m in re.finditer(r"""from\s+['"](\.{1,2}/[^'"]+)['"]""", text):
            names = {Path(x).stem for x in a.sources}
            if not m.group(1).startswith('../kit/') and Path(m.group(1)).stem not in names:
                print(f'注意：{s.name} import 了 {m.group(1)}，没一起登记；需要的话把那个文件也列在源码里')
        (dest / s.name).write_text(text, encoding='utf-8', newline='\n')
        files.append(f'mine/src/{a.label}/{s.name}')
    pv = None
    if a.video:
        out = MINE / 'previews' / f'{a.label}.jpg'
        out.parent.mkdir(parents=True, exist_ok=True)
        strip_preview(Path(a.video), out)
        pv = f'previews/{a.label}.jpg'
    tags, objs = csv(a.tags), csv(a.objects)
    row = {
        'label': a.label, 'id': f'mine-{a.label.lower()}', 'title': a.title, 'action': a.action,
        'category': a.category, 'scenario': '自建组件', 'useIds': csv(a.use), 'conceptIds': csv(a.concept),
        'sceneTypes': csv(a.scene_type), 'tags': ['自建'] + tags, 'inputObjects': objs,
        'searchText': ' '.join([a.label, a.title, a.action, *tags, *objs, a.usage or '']),
        'sourceId': 'mine', 'collectionId': 'mine', 'access': 'mine', 'seconds': a.seconds,
        'reuse': '自建组件 · 参数化，直接调用', 'limitations': [], 'adaptation': a.usage or '用 borrow.py 搬进工程，传参调用。',
        'archived': False, 'replacedBy': '', 'project': f'mine/src/{a.label}', 'files': files, 'preview': pv,
    }
    reg = [r for r in reg if r['label'] != a.label] + [row]
    REG.write_text(json.dumps(reg, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'登记 {a.label}：{len(files)} 个源码文件' + ('，预览条已生成' if pv else '，没有预览条（加 --video 演示.mp4）'))
    sync()


def sync():
    reg = load_reg()
    idx = LIB / 'INDEX.json'
    rows = [r for r in json.loads(idx.read_text(encoding='utf-8')) if r.get('access') != 'mine']
    (LIB / 'previews').mkdir(exist_ok=True)
    for r in reg:
        if r.get('preview') and (MINE / r['preview']).is_file():
            shutil.copyfile(MINE / r['preview'], LIB / r['preview'])
    idx.write_text(json.dumps(rows + reg, ensure_ascii=False, indent=1), encoding='utf-8')
    md = LIB / 'INDEX.md'
    text = md.read_text(encoding='utf-8').split('\n## 自建组件')[0].rstrip('\n')
    if reg:
        text += '\n\n## 自建组件（%d）\n\n| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |\n|---|---|---|---|---|---|\n' % len(reg)
        text += '\n'.join(f'| {r["label"]} | {r["action"]} | {r["seconds"] or ""} |  | ' + (f'[看]({r["preview"]})' if r.get('preview') else '')
                          + ' | ' + '<br>'.join(f'`{f}`' for f in r['files'][:2]) + ' |' for r in reg) + '\n'
    md.write_text(text, encoding='utf-8')
    print(f'自建组件 {len(reg)} 项已并入 INDEX.json / INDEX.md')


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest='cmd', required=True)
    a = sub.add_parser('add')
    a.add_argument('sources', nargs='+'); a.add_argument('--label', required=True); a.add_argument('--title', required=True)
    a.add_argument('--action', required=True); a.add_argument('--use', required=True); a.add_argument('--scene-type', default='custom')
    a.add_argument('--concept', default=''); a.add_argument('--tags', default=''); a.add_argument('--objects', default='')
    a.add_argument('--category', default='自建组件'); a.add_argument('--seconds', type=float); a.add_argument('--video')
    a.add_argument('--usage'); a.add_argument('--force', action='store_true')
    sub.add_parser('sync'); sub.add_parser('list')
    x = p.parse_args()
    if x.cmd == 'add': add(x)
    elif x.cmd == 'sync': sync()
    else:
        for r in load_reg(): print(f'{r["label"]}  {r["title"]}  （{r["seconds"] or "?"} 秒）  {", ".join(r["files"])}')


if __name__ == '__main__':
    main()
