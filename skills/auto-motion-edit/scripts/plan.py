"""分镜.json 的生成和候选查看。格式见 references/plan.md。

用法（在任意目录）:
  python scripts/plan.py set <工程> Sxx 字段.json      # 把 JSON 里的字段合并进 Sxx（加锁，几组并行时用它写，不要直接改整个文件）
  python scripts/plan.py init <工程>              # 按 src/timing.json 的分段生成 分镜.json（已存在的段保留，只补新段、删掉不再存在的段）
  python scripts/plan.py candidates <工程> [S03 ...]   # 按每段 query 列出前 5 个候选和预览
"""
import hashlib, json, sys
from pathlib import Path
for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding='utf-8')  # Windows 管道默认 GBK，✓ 等字符会崩
    except Exception: pass

SKILL = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))


def revision():
    return hashlib.sha256((SKILL / 'library/INDEX.json').read_bytes()).hexdigest()


def blank(sid, narration):
    return {'id': sid, 'narration': narration, 'query': '', 'role': '', 'candidates': [], 'refs': [], 'text': [], 'media': [],
            'handoff': '', 'accept': {'plan': {'semanticFit': '', 'corePreserved': '', 'visualQuality': '', 'sig': ''},
                                      'build': {'semanticFit': '', 'corePreserved': '', 'visualQuality': '', 'frames': [], 'sig': ''}},
            'original': None}


def pages(proj):
    t = json.loads((proj / 'src/timing.json').read_text(encoding='utf-8'))
    return [(p['stableId'], ''.join(c.get('text', '') for c in p.get('cues', []))) for p in t['pages']]


def init(proj):
    path = proj / '分镜.json'
    old = json.loads(path.read_text(encoding='utf-8')) if path.exists() else {'segments': []}
    have = {s['id']: s for s in old['segments']}
    segs = []
    for sid, narration in pages(proj):
        s = have.get(sid) or blank(sid, narration)
        s['narration'] = narration
        segs.append(s)
    data = {'libraryRevision': revision(), 'segments': segs}
    from planlock import locked
    with locked(path):
        path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'{path}：{len(segs)} 段（新增 {sum(1 for s in segs if s["id"] not in have)}）')


def set_fields(proj, sid, src):
    from planlock import update
    fields = json.loads(Path(src).read_text(encoding='utf-8'))
    def apply(data):
        seg = next((s for s in data['segments'] if s['id'] == sid), None)
        if seg is None:
            raise SystemExit(f'没有 {sid}')
        for k, v in fields.items():
            if k in ('id', 'narration'):
                continue
            if k == 'accept':
                for st, d in v.items():
                    seg['accept'].setdefault(st, {}).update({kk: vv for kk, vv in d.items() if kk != 'sig'})
            else:
                seg[k] = v
    update(proj / '分镜.json', apply)
    print(f'{sid}：已写入 {", ".join(fields)}')


def candidates(proj, ids):
    from find import search, brief, show
    data = json.loads((proj / '分镜.json').read_text(encoding='utf-8'))
    for s in data['segments']:
        if ids and s['id'] not in ids:
            continue
        print(f'\n== {s["id"]}  口播：{s["narration"][:60]}')
        if not s['query']:
            print('   还没写 query（画面里看得见的对象和动作）')
            continue
        print(f'   query：{s["query"]}')
        rows = [brief(e, i + 1) for i, e in enumerate(search(s['query']))]
        show(rows) if rows else print('   没有命中，换个说法再查')


if __name__ == '__main__':
    if len(sys.argv) >= 2 and sys.argv[1] in ('-h', '--help'):
        print(__doc__); sys.exit(0)
    if len(sys.argv) < 3 or sys.argv[1] not in ('init', 'candidates', 'set') or (sys.argv[1] == 'set' and len(sys.argv) != 5):
        sys.exit(__doc__)
    proj = Path(sys.argv[2]).resolve()
    if sys.argv[1] == 'init':
        init(proj)
    elif sys.argv[1] == 'set':
        set_fields(proj, sys.argv[3], sys.argv[4])
    else:
        candidates(proj, sys.argv[3:])
