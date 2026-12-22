import re
"""按"画面里的对象和动作"检索 FredTalk 组件库，排序规则和官方 scene.py / references.py 相同。

用法:
  python scripts/find.py --query "两张卡左右分开 旧的变灰" [--use data] [--scene-type comparison] [--limit 5]
  python scripts/find.py --label T05b            # 单个组件的详情：源码、预览、限制、适配说明
  python scripts/find.py --query "..." --json    # 机器可读
  python scripts/find.py --browse --use handoff --sheet 翻看.jpg [--page 2]   # 按类翻看一整类组件的预览条（找灵感，不按关键词）
  --all 包含旧版/归档组件；--access public 只看公开组件；--collection 只看某一批。
  --browse 按 --use / --scene-type / --collection 列出这一类全部组件（时长长的、场景级的在前）；加 --sheet 把预览条拼成图，一页 12 个。
--use 可选：explain（讲解）recording-focus（录屏聚焦）images（图片作品）video-entry（录屏视频入场）handoff（交接转场）data（数据图表）。
"""
import argparse, json, sys
from pathlib import Path

SKILL = Path(__file__).resolve().parents[1]
LIB = SKILL / 'library'
sys.path.insert(0, str(Path(__file__).resolve().parent))
import fredtalk_matching as fm  # noqa: E402
for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding='utf-8')  # Windows 管道默认 GBK，✓ 等字符会崩
    except Exception: pass

fm.match_metadata = lambda root, e: e['_md']  # 元数据已预先算好


def load(include_archived=False, access='all', collection=None):
    rows = json.loads((LIB / 'INDEX.json').read_text(encoding='utf-8'))
    out = []
    for r in rows:
        if r['archived'] and not include_archived:
            continue
        if access == 'public' and r['access'] == 'members':
            continue
        if collection and collection not in (r.get('collectionId') or '', r.get('sourceId') or ''):
            continue
        e = dict(r)
        e['_md'] = {'label': r['label'], 'useIds': r['useIds'], 'conceptIds': r['conceptIds'], 'sceneTypes': r['sceneTypes'],
                    'searchText': r['searchText'], 'sourceId': r['sourceId'], 'category': r['category']}
        out.append(e)
    return out


def search(query, use=None, scene_type=None, limit=5, include_archived=False, access='all', collection=None):
    ranked = fm.rank_references(SKILL, load(include_archived, access, collection), query, scene_type)
    if use:
        ranked = [e for e in ranked if use in e['useIds']]
    return ranked[:limit]


def brief(e, rank=None):
    m = e.get('matching', {})
    return {'rank': rank, 'label': e['label'], 'title': e['title'], 'action': e['action'], 'score': m.get('score'),
            'reasons': m.get('reasons', []), 'seconds': e['seconds'], 'access': e['access'],
            'preview': f'library/{e["preview"]}' if e['preview'] else None,
            'source': [f'library/{f}' for f in e['files'][:3]] or ([f'library/{e["project"]}/'] if e['project'] else [])}


def show(rows):
    for r in rows:
        print(f'{r["rank"]}. {r["label"]}  {r["title"]}  （{r["score"]} 分，{r["seconds"] or "?"} 秒{"，会员" if r["access"] == "members" else ""}）')
        print(f'   动作：{r["action"]}')
        if r['reasons']:
            print(f'   命中：{"；".join(r["reasons"])}')
        print(f'   预览：{r["preview"] or "无（读源码判断）"}')
        print(f'   源码：{"；".join(r["source"]) or "无"}')


def browse(a):
    rows = [e for e in load(a.all, a.access, a.collection)
            if (not a.use or a.use in e['useIds']) and (not a.scene_type or a.scene_type in e['sceneTypes'])]
    rows.sort(key=lambda e: -(e['seconds'] or 0))
    per = 12
    page = rows[(a.page - 1) * per: a.page * per]
    print(f'这一类共 {len(rows)} 个（按原件时长从长到短），第 {a.page} 页 / 共 {(len(rows) + per - 1) // per} 页')
    for i, e in enumerate(page, (a.page - 1) * per + 1):
        print(f'{i}. {e["label"]}  {e["title"]}  （{e["seconds"] or "?"} 秒）\n   动作：{e["action"]}')
    if a.sheet and page:
        from PIL import Image, ImageDraw, ImageFont
        W, H, T = 1280, 180, 40
        img = Image.new('RGB', (W, len(page) * (H + T)), 'white')
        d = ImageDraw.Draw(img)
        font = None
        for f in ('C:/Windows/Fonts/msyh.ttc', '/System/Library/Fonts/PingFang.ttc', '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'):
            try: font = ImageFont.truetype(f, 24); break
            except Exception: pass
        for k, e in enumerate(page):
            y = k * (H + T)
            d.text((10, y + 6), f'{e["label"]}  {e["title"]}  {e["seconds"] or "?"}s', fill='black', font=font)
            if e['preview'] and (LIB / e['preview']).is_file():
                img.paste(Image.open(LIB / e['preview']).convert('RGB').resize((W, H)), (0, y + T))
        img.save(a.sheet, quality=85)
        print(f'预览条拼图 → {a.sheet}（用 Read 看图）')


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--query'); p.add_argument('--label'); p.add_argument('--use'); p.add_argument('--scene-type')
    p.add_argument('--limit', type=int, default=5); p.add_argument('--all', action='store_true')
    p.add_argument('--access', choices=['all', 'public'], default='all'); p.add_argument('--collection', help='只看某一批，如 fred-wave3-40-20261012（见 references/library/collections.md）'); p.add_argument('--json', action='store_true')
    p.add_argument('--browse', action='store_true'); p.add_argument('--sheet'); p.add_argument('--page', type=int, default=1)
    a = p.parse_args()
    if a.browse:
        return browse(a)
    if a.label:
        rows = [r for r in json.loads((LIB / 'INDEX.json').read_text(encoding='utf-8')) if r['label'] == a.label]
        if not rows:
            p.exit(1, f'没有编号 {a.label}\n')
        r = {k: v for k, v in rows[0].items() if k != 'searchText'}
        if r['archived']:
            print(f'注意：{a.label} 是旧版/已归档' + (f'，改用 {r["replacedBy"]}' if r['replacedBy'] else '，见 references/library/ 对应篇的替换表'))
        if not r['files'] and r['project']:
            allf = sorted(f.relative_to(LIB).as_posix() for f in (LIB / r['project']).rglob('*.tsx'))
            stem = re.sub(r'-?v\d+$', '', r['label'])  # L81-R006-v2 → L81-R006
            hit = [f for f in allf if f'/{stem}/' in f or f'/{r["label"]}/' in f or Path(f).stem.startswith(stem)]
            r['projectFiles'] = hit or allf[:40]
            r['projectFilesNote'] = ('路径里带这个编号的文件' if hit else '没有按编号找到专属目录；以下是整包前 40 个 tsx，不一定属于这个组件，先 grep 编号或动作关键词确认')
        print(json.dumps(r, ensure_ascii=False, indent=1))
        return
    if not a.query:
        p.error('需要 --query 或 --label')
    rows = [brief(e, i + 1) for i, e in enumerate(search(a.query, a.use, a.scene_type, a.limit, a.all, a.access, a.collection))]
    if a.json:
        print(json.dumps(rows, ensure_ascii=False, indent=1))
    elif not rows:
        print('没有命中。换个说法：拆成"对象 + 动作"，或加 --use 指定用途。')
    else:
        show(rows)


if __name__ == '__main__':
    main()
