"""把库里组件的源码直接搬进本期工程，在原代码上改（用户 2026-12-21 允许：直接拿原组件代码改，保留它调好的动作拍子）。

用法:
  python scripts/borrow.py <工程> T09d2 [T20v ...] [--own-kit] [--force]

做什么:
  - 按 INDEX.json 找到组件源码，连同它用相对路径 import 的本地文件（同批的 components、episode 里的共用件）一起拷到
    <工程>/src/borrowed/<编号>/，保持原来的相对目录；
  - import 到 kit/（theme、ui）和 lib/shell 的，改指向本工程的 src/kit、src/lib/shell（本工程的 kit 是同一位作者的同一套，
    名字基本一致）。个别批次的 kit 有本工程没有的东西、tsc 报缺名字时，加 --own-kit 把那一批自己的 kit 一起拷进来用；
  - 每个文件开头加一行出处（MIT，FredTalk）；
  - 列出源码里用到的 staticFile 素材路径，提醒换成本期素材。

之后：在 src/borrowed/<编号>/ 的代码上改内容、文字、时刻（cue）、素材和配色字体（按 design.md），保留原来的动作拍子；
本段 Sxx.tsx import 它、调用它。`分镜.json` refs 的 implementation 写实际调用的函数名。
"""
import argparse, json, re, shutil, sys
from pathlib import Path

SKILL = Path(__file__).resolve().parents[1]
LIB = SKILL / 'library'
for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding='utf-8')
    except Exception: pass

IMP = re.compile(r"""(from\s+|import\s*\(\s*|import\s+)(['"])(\.{1,2}/[^'"]+)\2""")
EXTS = ('', '.tsx', '.ts', '/index.tsx', '/index.ts')


def resolve(base: Path, spec: str):
    for e in EXTS:
        f = (base / (spec + e)).resolve()
        if f.is_file(): return f
    return None


def src_root(f: Path) -> Path:
    """组件文件所在的 src 目录（collections 是 <批>/src，episode 是 episodes/<期>/src）。"""
    for p in f.parents:
        if p.name == 'src': return p
    return f.parent


def kind_of(f: Path, root: Path):
    rel = f.relative_to(root).as_posix()
    if rel.startswith('kit/'): return 'kit'
    if rel.startswith('lib/shell'): return 'shell'
    return 'local'


def borrow(proj: Path, label: str, own_kit: bool, force: bool, items):
    e = next((i for i in items if i['label'] == label), None)
    if not e: sys.exit(f'{label}: INDEX.json 里没有这个编号（python scripts/find.py --label {label}）')
    if not e.get('files'): sys.exit(f'{label}: 索引里没有源码文件，读 library/{e.get("project")} 手动搬')
    main = (LIB / e['files'][0]).resolve()
    root = src_root(main)
    dest = proj / 'src/borrowed' / label
    if dest.exists():
        if not force: sys.exit(f'{label}: {dest} 已存在（改过的代码不覆盖；确实要重搬加 --force）')
        shutil.rmtree(dest)
    todo, seen, assets, missing = [main] + [(LIB / x).resolve() for x in e['files'][1:]], set(), set(), []
    while todo:
        f = todo.pop()
        if f in seen or not f.is_file(): continue
        seen.add(f)
        text = f.read_text(encoding='utf-8')
        assets.update(re.findall(r"staticFile\(\s*['\"`]([^'\"`]+)", text))
        out = dest / f.relative_to(root)
        out.parent.mkdir(parents=True, exist_ok=True)

        def fix(m):
            spec = m.group(3)
            t = resolve(f.parent, spec)
            if t is None:
                missing.append(f'{f.relative_to(root).as_posix()} → {spec}'); return m.group(0)
            try: k = kind_of(t, root)
            except ValueError: k = 'local'
            if k in ('kit', 'shell') and not (own_kit and k == 'kit'):
                target = proj / 'src' / t.relative_to(root).with_suffix('')
                rel = Path(*(['..'] * (len(out.parent.relative_to(proj / 'src').parts)))) / target.relative_to(proj / 'src')
                return f"{m.group(1)}{m.group(2)}{rel.as_posix()}{m.group(2)}"
            todo.append(t)
            return m.group(0)

        text = IMP.sub(fix, text)
        head = f'// 搬自 library/{f.relative_to(LIB).as_posix()}（FredTalk，MIT）。在原代码上按本期改内容、时刻、素材，保留动作拍子。\n'
        out.write_text(head + text, encoding='utf-8', newline='\n')
    files = sorted(p.relative_to(proj).as_posix() for p in dest.rglob('*') if p.is_file())
    print(f'{label}「{e["title"]}」→ {dest.relative_to(proj).as_posix()}/（{len(files)} 个文件）')
    for p in files: print('   ', p)
    if assets: print('  原组件用到的素材（换成本期的）：', '、'.join(sorted(assets)))
    if missing: print('  没找到的 import（手动处理）：', '；'.join(missing))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('proj'); ap.add_argument('labels', nargs='+')
    ap.add_argument('--own-kit', action='store_true', help='连同那一批自己的 kit 一起拷（本工程 kit 缺名字时用）')
    ap.add_argument('--force', action='store_true', help='已搬过的重新搬（会覆盖改过的代码）')
    a = ap.parse_args()
    proj = Path(a.proj).resolve()
    if not (proj / 'src/kit').is_dir(): sys.exit(f'{proj} 不像工程目录（没有 src/kit）')
    items = json.load(open(LIB / 'INDEX.json', encoding='utf-8'))
    for lb in a.labels: borrow(proj, lb, a.own_kit, a.force, items)
    print('下一步：npx tsc --noEmit -p . 看哪里要改；在 src/borrowed/ 的代码上改，本段 Sxx.tsx import 并调用它。')


if __name__ == '__main__':
    main()
