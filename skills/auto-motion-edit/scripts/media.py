"""素材搜集：按 分镜.json 里每段的素材需求，自动去免费可商用的图库检索、打分、出候选联系表，挑中后下载并登记出处。
写法和规矩见 references/media.md。

用法（在任意目录）:
  python scripts/media.py search <工程> [S03 ...] [--n 12] [--no-clip]   # 检索 → 素材候选/<段>_<槽>/sheet.jpg + candidates.json
  python scripts/media.py pick <工程> S03 bg 4 --why "为什么这张对得上这句"   # 下载第 4 号原图 → public/media/auto/，写回分镜、登记 素材来源.md
  python scripts/media.py check <工程>                                  # 每个需求都挑了、文件在、出处登记了、许可可商用
  python scripts/media.py pinterest <工程> --board <board_id> | --search "词"   # 只读你自己的 Pinterest 板/Pin，做风格参考，不进成片
  python scripts/media.py sources                                       # 列出能用的渠道和缺的密钥
  python scripts/media.py route <工程>                                  # 每个素材需求走哪条路（网络/代码/AI/用户），现在能不能做，不能做退到哪
  python scripts/media.py gen <工程> [S02 ...] [--n 3]                  # route=ai：用 Codex 内置生图出几版 → 素材候选/<段>_<槽>/sheet.jpg，再 pick
  python scripts/media.py provide <工程> S01 logo 文件 [--why ...]      # route=user：登记用户给的文件
  python scripts/media.py grade <工程> [S01 ...]                       # 挑好的网图/AI 图按 look.grade 统一调色（pick 时已自动做；改了 look 后重跑）
  python scripts/media.py family <工程>                                 # 整期素材并排 → 素材候选/_一家人.jpg，标出离群的
  python scripts/media.py shot <工程> [S03 ...] [--force]               # route=shot：打开网页截图（整屏/元素/区域）→ public/media/shot/，登记出处

分镜.json 每段 media 里写需求对象（字符串条目仍然允许，表示已有素材，不检查）:
  {"slot": "bg", "route": "web|code|ai|user", "routeWhy": "为什么走这条路",
   "kind": "video|photo|real", "use": "虚化背景|卡片|封面墙|证据卡",
   "line": "对应的口播原句片段（必须是本段口播里的原文）",
   "meaning": "这句要观众看到/感到什么（中文）",
   "queries": ["2–4 条英文检索词：画面里看得见的东西，不是口播直译"],
   "avoid": ["不要的元素，如 text, logo, watermark"],
   "orientation": "landscape|portrait|any", "pick": null}
  顶层写 "look"（整期素材风格表）：{"tone": "调子", "grade": "fredtalk|warm-film|neutral 或参数", "photo": "网图要什么样",
   "ai": "AI 图统一画风", "ui": "代码画界面/卡片/封面用的模板"}
  route=ai 另写 "prompt"（画什么，不含字）和可选 "bg"（底色）；route=code 写 "draw"（代码画什么）；
  route=user 写 "ask"（要用户给什么）和 "fallback"（用户没给时退到哪条路，或 none）。
  route=shot 写 "url"（公开网页：新闻、官网、帖子、论文、数据页）、"lang"（zh/en/none；en 还要 "enWhy" 和画面上的中文 "zh"；none 只用于截的是照片、没有要读的字）和可选 "shot"：
    {"selector": "CSS 选择器，截这个元素", "clip": {"x":0,"y":0,"w":1200,"h":800}（CSS 像素，页面坐标）,
     "full": false（整页长图）, "width": 1440（视口宽）, "height": 900, "scroll": 0, "wait": 2, "hide": ["要隐藏的浮层选择器"]}
    都不写就截首屏。判断规矩见 references/media.md。
"""
import argparse, html, json, os, re, sys, time
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import quote, urlencode

for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding='utf-8')
    except Exception: pass

import requests

SKILL = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))
FONT = SKILL / 'template/public/fonts/MiSans-Medium.otf'
UA = {'User-Agent': 'auto-motion-edit-media/1.0 (stock search for a personal video project)'}
KINDS = ('photo', 'video', 'real')
ROUTES = ('web', 'code', 'ai', 'user', 'shot')
REF_ONLY = {'pinterest'}  # 只能当参考，不能进成片
OK_LICENSES = ('cc0', 'pdm', 'by', 'by-sa', 'public domain', 'unsplash', 'pexels', 'pixabay', 'mixkit', 'ai-generated', 'user-provided', 'citation')  # citation：网页截图，原样引用；出处记在 素材来源.md，画面上不标


def env(k):
    v = os.environ.get(k)
    if v: return v
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, 'Environment') as h:
            return winreg.QueryValueEx(h, k)[0]
    except Exception:
        return None


def get(url, params=None, headers=None, tries=3, **kw):
    for i in range(tries):
        try:
            r = requests.get(url, params=params, headers={**UA, **(headers or {})}, timeout=25, **kw)
            if r.status_code in (429, 503) or 'too-busy' in r.text[:300]:
                time.sleep(min(2 + 3 * i, 10)); continue
            return r
        except requests.RequestException:
            time.sleep(2 + 3 * i)
    return None


def cand(source, id_, kind, title, thumb, full, page, author, license_, w=0, h=0, tags=()):
    return {'source': source, 'id': str(id_), 'kind': kind, 'title': (title or '').strip()[:200], 'thumb': thumb,
            'full': full, 'page': page, 'author': (author or '').strip()[:80], 'license': license_, 'w': w or 0, 'h': h or 0,
            'tags': [t for t in tags if t][:30]}


# ---------- 渠道 ----------
def s_openverse(q, n, kind):
    r = get('https://api.openverse.org/v1/images/', {'q': q, 'license_type': 'commercial,modification', 'page_size': n, 'mature': 'false'})
    if not r or r.status_code != 200: return []
    out = []
    for x in r.json().get('results', []):
        lic = (x.get('license') or '').lower()
        out.append(cand('openverse', x['id'], 'photo', x.get('title'), x.get('thumbnail') or x.get('url'), x.get('url'),
                        x.get('foreign_landing_url'), x.get('creator'), f"{lic} {x.get('license_version') or ''}".strip(),
                        x.get('width'), x.get('height'), [t.get('name') for t in x.get('tags') or []]))
    return out


def s_wikimedia(q, n, kind):
    p = {'action': 'query', 'format': 'json', 'generator': 'search', 'gsrsearch': f'filetype:bitmap {q}', 'gsrnamespace': 6,
         'gsrlimit': n, 'prop': 'imageinfo', 'iiprop': 'url|extmetadata|size', 'iiurlwidth': 480}
    r = get('https://commons.wikimedia.org/w/api.php', p, tries=6)  # 常报 too-busy，多等几次
    if not r or r.status_code != 200: return []
    out = []
    for pg in (r.json().get('query') or {}).get('pages', {}).values():
        ii = (pg.get('imageinfo') or [{}])[0]; m = ii.get('extmetadata') or {}
        val = lambda k: re.sub('<[^>]+>', '', html.unescape((m.get(k) or {}).get('value', '')))
        lic = val('LicenseShortName').lower()
        if not any(k in lic for k in ('cc0', 'cc by', 'public domain', 'pd')):
            continue  # 只要可商用可改的
        out.append(cand('wikimedia', pg['pageid'], 'photo', pg['title'].removeprefix('File:') + ' ' + val('ImageDescription')[:150],
                        ii.get('thumburl'), ii.get('url'), ii.get('descriptionurl'), val('Artist'), lic,
                        ii.get('width'), ii.get('height'), val('Categories').split('|')))
    return out


def s_unsplash(q, n, kind):
    key = env('UNSPLASH_ACCESS_KEY')
    if not key: return []  # 网站内部接口对脚本返回 403（反爬），不绕；只走官方接口
    r = get('https://api.unsplash.com/search/photos', {'query': q, 'per_page': n}, {'Authorization': f'Client-ID {key}'})
    if not r or r.status_code != 200: return []
    out = []
    for x in r.json().get('results', []):
        if x.get('premium') or x.get('plus'):
            continue  # Unsplash+ 不是免费许可
        u = x['urls']
        c = cand('unsplash', x['id'], 'photo', ' '.join(filter(None, [x.get('alt_description'), x.get('description')])),
                 u.get('small'), u['raw'] + '&w=3840&q=85&fm=jpg', x['links']['html'], (x.get('user') or {}).get('name'),
                 'unsplash', x.get('width'), x.get('height'), [t.get('title') for t in x.get('tags') or []])
        c['track'] = x['links'].get('download_location')
        out.append(c)
    return out


def s_pexels(q, n, kind):
    key = env('PEXELS_API_KEY')
    if not key: return []
    vid = kind == 'video'
    r = get(f'https://api.pexels.com/{"videos" if vid else "v1"}/search', {'query': q, 'per_page': n, 'orientation': 'landscape'}, {'Authorization': key})
    if not r or r.status_code != 200: return []
    out = []
    for x in r.json().get('videos' if vid else 'photos', []):
        if vid:
            files = sorted([f for f in x.get('video_files', []) if f.get('width')], key=lambda f: -f['width'])
            best = next((f for f in files if f['width'] <= 3840), files[0] if files else None)
            if not best: continue
            title = x.get('url', '').rstrip('/').split('/')[-1].replace('-', ' ')
            out.append(cand('pexels', x['id'], 'video', title, x.get('image'), best['link'], x.get('url'), (x.get('user') or {}).get('name'),
                            'pexels', x.get('width'), x.get('height')))
        else:
            out.append(cand('pexels', x['id'], 'photo', x.get('alt'), x['src']['medium'], x['src']['original'], x.get('url'),
                            x.get('photographer'), 'pexels', x.get('width'), x.get('height')))
    return out


def s_pixabay(q, n, kind):
    key = env('PIXABAY_API_KEY')
    if not key: return []
    vid = kind == 'video'
    r = get(f'https://pixabay.com/api/{"videos/" if vid else ""}', {'key': key, 'q': q, 'per_page': max(3, n), 'safesearch': 'true'})
    if not r or r.status_code != 200: return []
    out = []
    for x in r.json().get('hits', []):
        tags = [t.strip() for t in x.get('tags', '').split(',')]
        if vid:
            v = x['videos'].get('large') or x['videos'].get('medium')
            if not v or not v.get('url'): continue
            out.append(cand('pixabay', x['id'], 'video', ' '.join(tags), v.get('thumbnail'), v['url'], x.get('pageURL'), x.get('user'),
                            'pixabay', v.get('width'), v.get('height'), tags))
        else:
            out.append(cand('pixabay', x['id'], 'photo', ' '.join(tags), x.get('webformatURL'), x.get('largeImageURL'), x.get('pageURL'),
                            x.get('user'), 'pixabay', x.get('imageWidth'), x.get('imageHeight'), tags))
    return out


def s_mixkit(q, n, kind):
    slug = re.sub(r'[^a-z0-9]+', '-', q.lower()).strip('-')
    r = get(f'https://mixkit.co/free-stock-video/{slug}/')
    if not r or r.status_code != 200: return []
    out = []
    for blk in r.text.split('data-item-grid--video-player-item-id-value="')[1:]:
        vid = blk.split('"', 1)[0]
        if not vid.isdigit(): continue
        alt = re.search(r'alt="([^"]*)"', blk)
        desc = re.findall(r'class="[^"]*(?:title|description)[^"]*"[^>]*>\s*([^<]{3,}?)\s*<', blk)
        href = re.search(r'href="(/free-stock-video/[^"]+)"', blk)
        title = html.unescape(' '.join(filter(None, [alt and alt.group(1), *[x for x in desc if x.strip()][:1]])))
        out.append(cand('mixkit', vid, 'video', title, f'https://assets.mixkit.co/videos/{vid}/{vid}-thumb-360-0.jpg',
                        f'https://assets.mixkit.co/videos/{vid}/{vid}-720.mp4', 'https://mixkit.co' + (href.group(1) if href else ''),
                        'Mixkit', 'mixkit', 1280, 720))  # 免费直链只有 720p，当虚化背景够用
        if len(out) >= n: break
    return out


def widen(fn, q, kind, want=4):
    """图库多是关键词全匹配，长句常常 0 结果：依次退到前 3 个、前 2 个实词再搜。"""
    rows = fn(q, 10, kind)
    ws = words(q)
    for k in (3, 2):
        if len(rows) >= want or len(ws) <= k: break
        more = fn(' '.join(ws[:k]), 10, kind)
        rows += [c for c in more if c['id'] not in {r['id'] for r in rows}]
    return rows


SOURCES = {  # kind → 渠道（按顺序轮流取，保证多样）
    'photo': [s_unsplash, s_pexels, s_pixabay, s_openverse],
    'video': [s_mixkit, s_pexels, s_pixabay],
    'real': [s_wikimedia, s_openverse],
}
PRIOR = {'unsplash': .15, 'pexels': .15, 'pixabay': .08, 'mixkit': .15, 'openverse': .03, 'wikimedia': .1}

STOP = set('a an the of and or in on at to for with from by is are this that it its as into over under very'.split())


def words(s):
    return [w for w in re.findall(r'[a-z0-9]+', (s or '').lower()) if w not in STOP and len(w) > 1]


def stem(w):
    for suf in ('ing', 'es', 's', 'ed'):
        if len(w) > 4 and w.endswith(suf): return w[: -len(suf)]
    return w


def text_score(c, need):
    bag = {stem(w) for w in words(c['title'] + ' ' + ' '.join(c['tags']))}
    qs = [[stem(w) for w in words(q)] for q in need.get('queries', [])]
    best = max(((sum(w in bag for w in q) / len(q)) * (1 - .12 * i) for i, q in enumerate(qs) if q), default=0)  # 第一条检索词最重要
    allw = {w for q in qs for w in q}
    cover = sum(w in bag for w in allw) / max(1, len(allw))
    text = ' '.join(words(c['title'] + ' ' + ' '.join(c['tags'])))
    avoid = sum(' '.join(stem(w) for w in words(a)) in ' '.join(stem(w) for w in text.split()) for a in need.get('avoid', []))
    if any(k in text for k in ('green screen', 'chroma', 'tracking point', 'watermark')): avoid += 1  # 绿幕、追踪点默认不要
    s = .55 * best + .25 * cover + PRIOR.get(c['source'], 0) - .4 * min(avoid, 2)
    if any(k in c['license'] for k in ('cc0', 'pdm', 'public domain')): s += .04
    ori = need.get('orientation') or ('landscape' if need.get('use') == '虚化背景' else 'any')
    if c['w'] and c['h']:
        if ori == 'landscape' and c['w'] < c['h']: s -= .25
        if ori == 'portrait' and c['w'] > c['h']: s -= .25
        floor = 1000 if need.get('use') != '虚化背景' else (1280 if c['kind'] == 'video' else 1920)  # 虚化背景照片要够大，视频 720p 可以
        if max(c['w'], c['h']) < floor: s -= .15
    if not c['title'] and not c['tags']: s -= .1  # 没有描述，只能靠看图
    return round(s, 3)


_CLIP = None
CLIP_AVOID = ['a green screen chroma key', 'a plain black screen']  # 默认都不要


def has_clip():
    import importlib.util
    return importlib.util.find_spec('open_clip') is not None


def clip_scores(paths, texts, avoid=()):
    """CLIP（ViT-B-32 laion2b，约 580MB，缓存在 ~/.cache/huggingface）按画面和检索词打分。
    返回每张图的相似度：各检索词取加权最大（第一条最重），再减去 avoid 的相似度超出部分。"""
    global _CLIP
    import open_clip, torch, warnings
    from PIL import Image
    if _CLIP is None:
        with warnings.catch_warnings():
            warnings.simplefilter('ignore')
            model, _, pre = open_clip.create_model_and_transforms('ViT-B-32', pretrained='laion2b_s34b_b79k')
        model.eval(); _CLIP = (model, pre, open_clip.get_tokenizer('ViT-B-32'))
    model, pre, tok = _CLIP
    with torch.no_grad():
        t = model.encode_text(tok([f'a photo of {q}' for q in texts])); t /= t.norm(dim=-1, keepdim=True)
        w = torch.tensor([1 - .03 * i for i in range(len(texts))])
        neg = None
        if avoid:
            neg = model.encode_text(tok([f'a photo of {a}' for a in avoid])); neg /= neg.norm(dim=-1, keepdim=True)
        out = []
        for p in paths:
            try:
                im = model.encode_image(pre(Image.open(p).convert('RGB')).unsqueeze(0)); im /= im.norm(dim=-1, keepdim=True)
                v = float(((im @ t.T)[0] * w).max())
                if neg is not None: v -= max(0.0, float((im @ neg.T).max()) - .25)
                out.append(v)
            except Exception:
                out.append(None)
    return out


# ---------- 工程 ----------
def load(proj):
    return json.loads((proj / '分镜.json').read_text(encoding='utf-8'))


def route_of(m):
    return m.get('route') or 'web'  # 旧分镜没写 route 的按网络素材


def needs(proj, ids=(), route=None):
    for s in load(proj)['segments']:
        if ids and s['id'] not in ids: continue
        for m in s.get('media', []):
            if isinstance(m, dict) and (route is None or route_of(m) == route): yield s, m


def need_errors(s, m):
    e, tag = [], f'{s["id"]}/{m.get("slot", "?")}'
    if not m.get('slot') or not re.fullmatch(r'[A-Za-z0-9_-]+', m['slot']): e.append(f'{tag}: slot 要写英文短名')
    r = route_of(m)
    if r not in ROUTES: e.append(f'{tag}: route 只能是 {"/".join(ROUTES)}')
    if 'route' in m and len((m.get('routeWhy') or '').strip()) < 6: e.append(f'{tag}: routeWhy 写为什么走这条路（按 references/media.md 的判断顺序）')
    line = (m.get('line') or '').strip()
    if len(line) < 2 or line not in (s.get('narration') or ''): e.append(f'{tag}: line 要摘本段口播原文（素材对的是哪句话）')
    if len((m.get('meaning') or '').strip()) < 6: e.append(f'{tag}: meaning 写这句要观众看到/感到什么')
    if r in ('web', 'ai') and any(u in (m.get('use') or '') for u in UI_USES):
        e.append(f'{tag}: 界面、图表、信息图走 code（look.ui 那一套模板）；真实网页上的原话、数据、新闻走 shot 截原页')
    if r == 'web':
        if m.get('kind') not in KINDS: e.append(f'{tag}: kind 只能是 {"/".join(KINDS)}')
        qs = m.get('queries') or []
        if not qs or any(not re.search('[a-zA-Z]', q) for q in qs): e.append(f'{tag}: queries 要 1–4 条英文检索词')
    elif r == 'ai':
        if len((m.get('prompt') or '').strip()) < 10: e.append(f'{tag}: route=ai 要写 prompt（画什么、什么质感，不含字）')
        if m.get('kind') == 'real': e.append(f'{tag}: 真实来源（人、书、机构、证据）不能用 AI 画')
    elif r == 'code':
        if len((m.get('draw') or '').strip()) < 6: e.append(f'{tag}: route=code 要写 draw（代码画什么）')
    elif r == 'shot':
        if not re.match(r'https?://', m.get('url') or ''): e.append(f'{tag}: route=shot 要写 url（公开网页地址）')
        sh = m.get('shot') or {}
        if not isinstance(sh, dict) or set(sh) - SHOT_KEYS: e.append(f'{tag}: shot 只认 {"/".join(sorted(SHOT_KEYS))}')
        lang = m.get('lang')
        if lang not in ('zh', 'en', 'none'): e.append(f'{tag}: route=shot 要写 lang：zh（中文页）、en（英文原页）或 none（只截照片、画面上没有要读的字）；先找中文版或中文报道')
        elif lang == 'en':
            if len((m.get('enWhy') or '').strip()) < 6: e.append(f'{tag}: 英文页要写 enWhy：为什么必须用英文原页（论文原文、本人帖子、产品页、只作一闪而过的氛围），找过哪些中文来源')
            if len((m.get('zh') or '').strip()) < 4: e.append(f'{tag}: 英文页要写 zh：画面上配的中文译文或要点（SourceCard 的 zh），观众不读英文也能懂')
    elif r == 'user':
        if len((m.get('ask') or '').strip()) < 4: e.append(f'{tag}: route=user 要写 ask（要用户给什么）')
        if m.get('fallback') not in (*ROUTES, 'none'): e.append(f'{tag}: route=user 要写 fallback（web/code/ai/shot/none）')
    return e


def thumb_dl(c, path):
    if path.exists(): return True
    r = get(c['thumb'])
    if not r or r.status_code != 200 or len(r.content) < 500: return False
    path.write_bytes(r.content); return True


def sheet(items, head, out):
    from PIL import Image, ImageDraw, ImageFont
    cols, tw, th, pad = 4, 400, 225, 10
    rows = (len(items) + cols - 1) // cols
    W, H0 = cols * (tw + pad) + pad, 96
    img = Image.new('RGB', (W, H0 + rows * (th + 40 + pad) + pad), 'white')
    d = ImageDraw.Draw(img)
    f = lambda s: ImageFont.truetype(str(FONT), s)
    d.text((pad, 8), head[0][:60], fill='black', font=f(26)); d.text((pad, 46), head[1][:80], fill='#555', font=f(20))
    for i, (c, p) in enumerate(items):
        x, y = pad + (i % cols) * (tw + pad), H0 + (i // cols) * (th + 40 + pad)
        try:
            t = Image.open(p).convert('RGB'); t.thumbnail((tw, th)); img.paste(t, (x + (tw - t.width) // 2, y + (th - t.height) // 2))
        except Exception:
            d.rectangle([x, y, x + tw, y + th], outline='red')
        d.rectangle([x, y, x + 44, y + 34], fill='black'); d.text((x + 6, y + 2), str(i + 1), fill='white', font=f(24))
        sz = f'{c["w"]}×{c["h"]}' if c['w'] else ''
        sc = f'画{c["clip"]:.2f} 文{c["text"]:.2f}' if 'clip' in c else f'{c["score"]}'
        d.text((x, y + th + 4), f'{c["source"]}·{c["license"][:8]}·{sz}·{sc}', fill='#333', font=f(15))
        d.text((x, y + th + 22), c['title'][:48], fill='#777', font=f(13))
    img.save(out, quality=88)


def cmd_search(proj, ids, n, use_clip):
    total = 0
    for s, m in needs(proj, ids, 'web'):
        e = need_errors(s, m)
        if e:
            print('\n'.join(e)); continue
        tag = f'{s["id"]}_{m["slot"]}'
        d = proj / '素材候选' / tag; d.mkdir(parents=True, exist_ok=True)
        jobs = [(fn, q) for q in m['queries'] for fn in SOURCES[m['kind']]]
        with ThreadPoolExecutor(6) as ex:
            res = list(ex.map(lambda j: (j[0].__name__, j[1], widen(j[0], j[1], m['kind'])), jobs))
        seen, pool = set(), []
        for name, q, rows in res:
            for c in rows:
                k = (c['source'], c['id'])
                if k in seen or not c.get('thumb') or not c.get('full'): continue
                seen.add(k); c['query'] = q; c['score'] = text_score(c, m); pool.append(c)
        pool.sort(key=lambda c: -c['score'])
        clip = use_clip and has_clip()
        pre_n = 48 if clip else n * 2  # 有 CLIP 时多留一些给画面打分，描述写得差的好图也有机会
        nsrc = len({c['source'] for c in pool})
        pre_cap = max(3, pre_n // 2) if nsrc > 1 else pre_n
        first, per = [], {}
        for c in pool:
            if per.get(c['source'], 0) < pre_cap: first.append(c); per[c['source']] = per.get(c['source'], 0) + 1
            if len(first) >= pre_n: break
        with ThreadPoolExecutor(8) as ex:
            ok = list(ex.map(lambda c: thumb_dl(c, d / f'{c["source"]}_{c["id"]}.jpg'), first))
        first = [c for c, o in zip(first, ok) if o]
        from PIL import Image
        for c in first:  # Mixkit 页面不给尺寸，按缩略图判断竖版
            if c['source'] == 'mixkit':
                with Image.open(d / f'{c["source"]}_{c["id"]}.jpg') as im:
                    if im.height > im.width: c['w'], c['h'] = 720, 1280; c['score'] = text_score(c, m)
        if clip:
            sc = clip_scores([d / f'{c["source"]}_{c["id"]}.jpg' for c in first], m['queries'], [*m.get('avoid', []), *CLIP_AVOID])
            for c, v in zip(first, sc):
                c['text'] = c['score']
                if v is not None:
                    ori = m.get('orientation') or ('landscape' if m.get('use') == '虚化背景' else 'any')
                    wrong = c['w'] and c['h'] and ((ori == 'landscape' and c['w'] < c['h']) or (ori == 'portrait' and c['w'] > c['h']))
                    c['clip'] = round(v, 3); c['score'] = round(.3 * c['text'] + 4 * (v - .2) - (.4 if wrong else 0), 3)  # 画面为主，文字为辅；方向不对直接靠后
            first.sort(key=lambda c: -c['score'])
        elif use_clip:
            print('没装 open_clip，只按文字描述粗排')
        # 每个渠道最多占一半，保证能比较
        cap = max(3, n // 2) if len({c['source'] for c in first}) > 1 else n
        keep, per = [], {}
        for c in first:
            if per.get(c['source'], 0) < cap: keep.append(c); per[c['source']] = per.get(c['source'], 0) + 1
            if len(keep) >= n: break
        keep = keep[:n]
        for i, c in enumerate(keep): c['n'] = i + 1
        (d / 'candidates.json').write_text(json.dumps({'segment': s['id'], 'need': m, 'candidates': keep}, ensure_ascii=False, indent=1), encoding='utf-8')
        sheet([(c, d / f'{c["source"]}_{c["id"]}.jpg') for c in keep], (f'{s["id"]} {m["slot"]}「{m["line"]}」', m['meaning']), d / 'sheet.jpg')
        srcs = ', '.join(f'{k}×{v}' for k, v in sorted(per.items()))
        print(f'{tag}: {len(keep)} 个候选（{srcs}）→ {d / "sheet.jpg"}')
        best = max((c.get('clip', 0) for c in keep), default=0)
        if clip and best < .24:
            print(f'  ⚠ 最高画面分只有 {best:.2f}，网上可能没有贴题的：换检索词再搜；还不行按 references/media.md 改走 ai 或 code')
        total += 1
    if not total:
        print('没有可检索的需求：在 分镜.json 的 media 里写需求对象（见 references/media.md）')


def cutout(path, tol=26):
    """AI 图是纯色底：从四边把和底色接近、连到边上的像素变透明，边缘羽化 1.5px。主体里的同色高光不连边，不会被挖掉。"""
    import numpy as np
    from PIL import Image, ImageFilter
    from scipy import ndimage as nd
    im = Image.open(path).convert('RGB'); a = np.asarray(im).astype(int)
    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    bg = np.median(edge, axis=0)
    near = np.abs(a - bg).max(axis=2) < tol
    lab, _ = nd.label(near)
    ids = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    sizes = nd.sum(near, lab, index=np.arange(lab.max() + 1))
    ids |= {i for i in range(1, len(sizes)) if sizes[i] > near.size * 0.0008}  # 被主体围住的大块底色（帽穗和帽檐之间的空隙）也挖掉；小高光保留
    mask = ~np.isin(lab, list(ids))
    mask = nd.binary_opening(mask, iterations=2)
    alpha = Image.fromarray((mask * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.5))
    out = im.convert('RGBA'); out.putalpha(alpha)
    bbox = alpha.getbbox()
    if bbox: out = out.crop((max(0, bbox[0] - 8), max(0, bbox[1] - 8), min(im.width, bbox[2] + 8), min(im.height, bbox[3] + 8)))
    out.save(path)
    # 放到洋红底上存一张检查图，看边缘
    chk = Image.new('RGBA', out.size, (255, 0, 255, 255)); chk.alpha_composite(out)
    chk.convert('RGB').save(str(path).rsplit('.', 1)[0] + '_check.jpg', quality=85)
    return out.size


# ---------- 整期一家人：风格表、统一调色、并排检查 ----------
# 调色目标（stats 的单位，都在 0–1）：sat = 色度均值（最大通道 - 最小通道，不随明暗变），lum = 亮度均值，warm = R 均值 - B 均值。
# strength 是往目标拉多少（1 = 拉到目标，0.8 = 拉八成，留一点原图个性）。
# 虚化背景的明暗交给场景代码（blur + brightness），这里 bgLum=None 不动它的亮度，只统一色彩。
LOOK_PRESETS = {
    # FredTalk：干净、偏冷中性、低饱和，颜色留给代码画的紫色强调
    'fredtalk': {'sat': .12, 'lum': .5, 'warm': -.01, 'strength': .8, 'contrast': 1.03, 'bgLum': None, 'vignette': 0},
    'warm-film': {'sat': .16, 'lum': .5, 'warm': .05, 'strength': .6, 'contrast': 1.02, 'bgLum': None, 'vignette': .15},
    'neutral': {'sat': .15, 'lum': .5, 'warm': 0, 'strength': .5, 'contrast': 1.0, 'bgLum': None, 'vignette': 0},
}
UI_USES = ('界面', '截图', '信息图', '图表', 'UI', 'ui')


def grade_of(data):
    g = (data.get('look') or {}).get('grade') or 'fredtalk'
    if isinstance(g, str): g = LOOK_PRESETS.get(g) or LOOK_PRESETS['fredtalk']
    return {**LOOK_PRESETS['fredtalk'], **g}


def look_errors(data):
    """整期风格表：有网图或 AI 图就要写，素材才能是一家人。"""
    ms = [m for s in data.get('segments', []) for m in s.get('media', []) if isinstance(m, dict)]
    routes = {route_of(m) for m in ms}
    if not routes & {'web', 'ai'}: return []
    lk, e = data.get('look'), []
    if not isinstance(lk, dict): return ['分镜.json 顶层要写 look（整期素材风格表：tone、grade、photo/ai/ui，见 references/media.md「整期一家人」）']
    if len((lk.get('tone') or '').strip()) < 6: e.append('look.tone 写整期调子：色温、饱和、明暗、质感（不少于 6 个字）')
    g = lk.get('grade')
    if not g or (isinstance(g, str) and g not in LOOK_PRESETS) or not isinstance(g, (str, dict)):
        e.append(f'look.grade 写预设名（{"/".join(LOOK_PRESETS)}）或参数对象')
    if 'web' in routes and len((lk.get('photo') or '').strip()) < 6: e.append('look.photo 写网图要什么样：光线、景别、室内外、人物露不露脸')
    if 'ai' in routes and len((lk.get('ai') or '').strip()) < 6: e.append('look.ai 写整期 AI 图统一的画风和材质（每次生图都会带上）')
    if 'code' in routes and len((lk.get('ui') or '').strip()) < 6: e.append('look.ui 写代码画的界面、卡片、封面用哪一套模板')
    return e


def stats(path):
    """一张图（或视频中段 3 帧）的 亮度/饱和度/冷暖 均值；透明 PNG 只算不透明部分。"""
    import numpy as np
    from PIL import Image
    p = Path(path)
    if p.suffix.lower() == '.mp4':
        ims = [Image.open(f).convert('RGB') for f in video_frames(p)]
    else:
        ims = [Image.open(p)]
    acc = []
    for im in ims:
        im.thumbnail((480, 480))
        rgba = np.asarray(im.convert('RGBA')).astype(float) / 255
        keep = rgba[..., 3] > .5
        a = rgba[..., :3][keep] if keep.any() else rgba[..., :3].reshape(-1, 3)
        mx, mn = a.max(1), a.min(1)
        acc.append((float((.299 * a[:, 0] + .587 * a[:, 1] + .114 * a[:, 2]).mean()),
                    float((mx - mn).mean()),
                    float(a[:, 0].mean() - a[:, 2].mean())))
    return dict(zip(('lum', 'sat', 'warm'), (round(sum(x[i] for x in acc) / len(acc), 3) for i in range(3))))


def video_frames(p):
    import subprocess, tempfile
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)],
                               capture_output=True, text=True).stdout.strip() or 1)
    d = Path(tempfile.mkdtemp(prefix='gradefr_'))
    out = []
    for i, f in enumerate((.25, .5, .75)):
        o = d / f'{i}.jpg'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{dur * f:.2f}', '-i', str(p), '-frames:v', '1', '-vf', 'scale=480:-2', str(o)])
        if o.exists(): out.append(o)
    return out


def grade_params(st, g, bg):
    """按原图统计和目标，算出这张要怎么调：饱和倍数、冷暖偏移、亮度 gamma。"""
    k = g['strength']
    sat = max(.5, min(1.4, 1 + k * (g['sat'] / max(st['sat'], .02) - 1)))
    warm = max(-.06, min(.06, k * (g['warm'] - st['warm']) / 2))  # R 加一半、B 减一半
    tl = g.get('bgLum') if bg else g['lum']
    gamma = 1 if tl is None else max(.75, min(1.4, 1 + k * (st['lum'] - tl) * 2))  # >1 压暗
    return {'sat': round(sat, 3), 'warm': round(warm, 3), 'gamma': round(gamma, 3), 'contrast': g['contrast'], 'vignette': g['vignette'] if bg else 0}


def apply_np(a, p):
    import numpy as np
    y = (.299 * a[..., 0] + .587 * a[..., 1] + .114 * a[..., 2])[..., None]
    a = y + (a - y) * p['sat']
    a[..., 0] += p['warm']; a[..., 2] -= p['warm']
    a = np.clip(a, 0, 1) ** p['gamma']
    return np.clip((a - .5) * p['contrast'] + .5, 0, 1)


def fit_params(src, st, g, bg):
    """在缩略图上试一组饱和倍数和冷暖偏移，挑结果最接近目标的那组（gamma 和对比会顺带改变色度，不能只算一次）。"""
    import numpy as np
    from PIL import Image
    p = grade_params(st, g, bg)
    fr = video_frames(src)[1] if Path(src).suffix.lower() == '.mp4' else src
    im = Image.open(fr).convert('RGBA'); im.thumbnail((200, 200))
    rgba = np.asarray(im).astype(float) / 255; keep = rgba[..., 3] > .5
    rgb = rgba[..., :3][keep] if keep.any() else rgba[..., :3].reshape(-1, 3)
    k = g['strength']
    want = (st['sat'] + k * (g['sat'] - st['sat']), st['warm'] + k * (g['warm'] - st['warm']))
    best = None
    for sat in np.linspace(.4, 1.5, 23):
        for warm in np.linspace(-.1, .1, 21):
            q = {**p, 'sat': float(sat), 'warm': float(warm)}
            a = apply_np(rgb.copy(), q)
            err = abs((a.max(1) - a.min(1)).mean() - want[0]) + abs(a[:, 0].mean() - a[:, 2].mean() - want[1]) + .02 * abs(sat - 1)
            if best is None or err < best[0]: best = (err, q)
    q = best[1]; q['sat'] = round(q['sat'], 3); q['warm'] = round(q['warm'], 3)
    return q


def grade_image(src, dst, p):
    import numpy as np
    from PIL import Image
    im = Image.open(src); alpha = im.getchannel('A') if im.mode in ('RGBA', 'LA') else None
    a = apply_np(np.asarray(im.convert('RGB')).astype(float) / 255, p)
    if p['vignette']:
        h, w = a.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]
        r = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2) / np.sqrt(2)
        a *= (1 - p['vignette'] * np.clip((r - .35) / .65, 0, 1) ** 2)[..., None]
    out = Image.fromarray((a * 255 + .5).astype('uint8'))
    if alpha is not None: out.putalpha(alpha)
    out.save(dst, **({'quality': 92} if str(dst).lower().endswith('.jpg') else {}))


def grade_video(src, dst, p):
    """视频用同一套调色：把 apply_np 烘成 33³ 的 3D LUT 交给 ffmpeg lut3d，和图片结果一致。"""
    import subprocess, tempfile
    import numpy as np
    n = 33; v = np.linspace(0, 1, n)
    b, g_, r = np.meshgrid(v, v, v, indexing='ij')  # .cube 顺序：R 变得最快
    out = apply_np(np.stack([r, g_, b], -1).reshape(-1, 3), p)
    cube = Path(tempfile.mkdtemp(prefix='lut_')) / 'grade.cube'
    cube.write_text(f'LUT_3D_SIZE {n}\n' + '\n'.join(f'{x:.5f} {y:.5f} {z:.5f}' for x, y, z in out) + '\n')
    vf = f"lut3d=file='{cube.as_posix().replace(':', chr(92) + ':')}'"
    if p['vignette']: vf += f',vignette=angle={0.35 + p["vignette"]:.2f}'
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(src), '-vf', vf, '-an', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium',
                        '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(dst)], capture_output=True, text=True)
    if r.returncode: raise SystemExit(f'调色失败：{r.stderr[-300:]}')


def graded_ok(m):
    """这条需求要不要统一调色：点名的真东西（证据）和用户给的原样用；need 写 grade:false 也不调。"""
    return route_of(m) in ('web', 'ai') and m.get('kind') != 'real' and m.get('grade', True) is not False


def grade_one(proj, m, g):
    pk = m['pick']; f = proj / pk['file']
    raw = f.parent / 'raw' / f.name
    if not raw.exists():
        raw.parent.mkdir(exist_ok=True); import shutil; shutil.copyfile(f, raw)
    st = stats(raw)
    bg = m.get('use') == '虚化背景' or f.suffix == '.mp4'
    p = fit_params(raw, st, g, bg)
    (grade_video if f.suffix == '.mp4' else grade_image)(raw, f, p)
    pk['raw'] = raw.relative_to(proj).as_posix(); pk['grade'] = {'params': p, 'before': st, 'after': stats(f), 'target': {k: g.get(k) for k in ('sat', 'lum', 'warm', 'bgLum')}}
    return pk


def cmd_grade(proj, ids):
    """把挑好的网图和 AI 图按 look.grade 统一调色（原图留在 auto/raw/，可重复跑）。"""
    from planlock import update
    data = load(proj); g = grade_of(data); done = {}
    for s, m in needs(proj, ids):
        if not m.get('pick') or not graded_ok(m): continue
        pk = grade_one(proj, m, g); done[(s['id'], m['slot'])] = pk
        b, a = pk['grade']['before'], pk['grade']['after']
        print(f'{s["id"]}/{m["slot"]}: 亮 {b["lum"]:.2f}→{a["lum"]:.2f}  色度 {b["sat"]:.2f}→{a["sat"]:.2f}  冷暖 {b["warm"]:+.2f}→{a["warm"]:+.2f}')
    def apply(d):
        for s in d['segments']:
            for m in s.get('media', []):
                if isinstance(m, dict) and (s['id'], m.get('slot')) in done: m['pick'] = done[(s['id'], m['slot'])]
    if done: update(proj / '分镜.json', apply)
    else: print('没有要调色的素材（证据、用户给的、grade:false 的原样用）')


FAMILY = '素材候选/_一家人.jpg'


def family_rows(proj):
    rows = []
    for s, m in needs(proj):
        pk = m.get('pick')
        if not pk or not (proj / pk.get('file', '')).is_file(): continue
        rows.append((s, m, proj / pk['file'], stats(proj / pk['file'])))
    return rows


def cmd_family(proj):
    """所有挑好的素材并排放一张图，标亮度/饱和/冷暖；离整期中位数太远的标红。"""
    from PIL import Image, ImageDraw, ImageFont
    import statistics as sts
    rows = family_rows(proj)
    if not rows: raise SystemExit('还没有挑好的素材')
    pool = [r[3] for r in rows if graded_ok(r[1])] or [r[3] for r in rows]
    med = {k: sts.median(x[k] for x in pool) for k in ('sat', 'warm')}
    g = grade_of(load(proj)); lim = {'sat': .06, 'warm': .05}
    flags = []
    f = lambda z: ImageFont.truetype(str(FONT), z)
    cols, tw, th, pad = 4, 400, 225, 10
    W = cols * (tw + pad) + pad; H = 90 + ((len(rows) + cols - 1) // cols) * (th + 50 + pad)
    img = Image.new('RGB', (W, H), '#f2f2f2'); d = ImageDraw.Draw(img)
    d.text((pad, 10), '整期素材并排：看是不是一家人（色温、饱和、质感、光线）', fill='black', font=f(26))
    d.text((pad, 50), f'中位：色度 {med["sat"]:.2f}  冷暖 {med["warm"]:+.2f}；红字 = 离整期太远', fill='#555', font=f(18))
    for i, (s, m, p, st) in enumerate(rows):
        x, y = pad + (i % cols) * (tw + pad), 90 + (i // cols) * (th + 50 + pad)
        try:
            t = Image.open(video_frames(p)[1] if p.suffix == '.mp4' else p)
            if t.mode == 'RGBA':
                bgc = Image.new('RGBA', t.size, '#19191c' if '黑' in (m.get('bg') or '') or '0B0B0F' in (m.get('bg') or '') else 'white'); bgc.alpha_composite(t); t = bgc
            t = t.convert('RGB'); t.thumbnail((tw, th)); img.paste(t, (x + (tw - t.width) // 2, y + (th - t.height) // 2))
        except Exception:
            d.rectangle([x, y, x + tw, y + th], outline='red')
        # 离整期中位数太远、而且比中位数更偏离风格目标的，才算不合群
        bad = [k for k in lim if graded_ok(m) and abs(st[k] - med[k]) > lim[k] and abs(st[k] - g[k]) > abs(med[k] - g[k])]
        if bad: flags.append(f'{s["id"]}/{m["slot"]}: ' + '、'.join({'sat': f'色度 {st["sat"]:.2f}', 'warm': f'冷暖 {st["warm"]:+.2f}'}[k] for k in bad))
        tag = '原样' if not graded_ok(m) else ('已调色' if (m['pick'].get('grade')) else '未调色')
        d.text((x, y + th + 4), f'{s["id"]}/{m["slot"]} · {route_of(m)} · {tag}', fill='#222', font=f(16))
        d.text((x, y + th + 26), f'亮 {st["lum"]:.2f} 色度 {st["sat"]:.2f} 冷暖 {st["warm"]:+.2f}', fill='#c00' if bad else '#555', font=f(15))
    out = proj / FAMILY; out.parent.mkdir(exist_ok=True); img.save(out, quality=88)
    print(f'{len(rows)} 个素材 → {out}')
    for x in flags: print('  ⚠ ' + x + '：换一张，或调 look.grade 后重跑 media.py grade')
    ung = [f'{s["id"]}/{m["slot"]}' for s, m, _, _ in rows if graded_ok(m) and not m['pick'].get('grade')]
    if ung: print('  未调色：' + '、'.join(ung) + '（media.py grade）')
    return flags


def family_errors(proj, data):
    """给 gate / check 用：要调色的都调过；有两个以上素材时，并排图要在、要比所有素材新。"""
    err, files = [], []
    for s in data.get('segments', []):
        for m in s.get('media', []):
            pk = isinstance(m, dict) and m.get('pick')
            if not pk or not (proj / pk.get('file', '')).is_file(): continue
            files.append(proj / pk['file'])
            if graded_ok(m) and not pk.get('grade'): err.append(f'{s["id"]}/{m["slot"]}: 还没统一调色（media.py grade）')
    if len(files) >= 2:
        fam = proj / FAMILY
        if not fam.is_file() or fam.stat().st_mtime < max(p.stat().st_mtime for p in files):
            err.append('素材改过后没看整期并排图：跑 media.py family 并打开 素材候选/_一家人.jpg 看')
    return err


def cmd_pick(proj, sid, slot, n, why, cut=False):
    d = proj / '素材候选' / f'{sid}_{slot}'
    if not (d / 'candidates.json').is_file(): raise SystemExit(f'没有 {sid}/{slot} 的候选：先 media.py search <工程> {sid}')
    cj = json.loads((d / 'candidates.json').read_text(encoding='utf-8'))
    c = next((x for x in cj['candidates'] if x['n'] == n), None)
    if not c: raise SystemExit(f'没有第 {n} 号候选')
    if c['source'] in REF_ONLY: raise SystemExit(f'{c["source"]} 的图只能当参考，不能进成片')
    if len(why.strip()) < 8: raise SystemExit('--why 写清这张为什么对得上这句（不少于 8 个字）')
    ext = '.mp4' if c['kind'] == 'video' else ('.png' if c['source'] == 'ai' else '.jpg')
    out = proj / 'public/media/auto' / f'{sid}_{slot}{ext}'; out.parent.mkdir(parents=True, exist_ok=True)
    if c['source'] == 'ai':
        import shutil
        shutil.copyfile(c['full'], out)
    else:
        r = get(c['full'], stream=True)
        if not r or r.status_code != 200: raise SystemExit(f'下载失败：{c["full"]}')
        with open(out, 'wb') as f:
            for ch in r.iter_content(1 << 20): f.write(ch)
    if c.get('track') and env('UNSPLASH_ACCESS_KEY'):  # Unsplash 官方接口要求下载时上报
        get(c['track'], headers={'Authorization': f'Client-ID {env("UNSPLASH_ACCESS_KEY")}'})
    if ext in ('.jpg', '.png'):
        from PIL import Image
        im = Image.open(out)
        im = im.convert('RGBA' if ext == '.png' else 'RGB')
        if im.width > 3840: im.thumbnail((3840, 3840))
        im.save(out, **({} if ext == '.png' else {'quality': 90}))
    if cut:
        if ext != '.png': raise SystemExit('--cut 只用于 AI 生成的纯色底 PNG')
        w, h = cutout(out); print(f'  已抠底 → {w}×{h}，检查图 {out.with_name(out.stem + "_check.jpg").name}')
    raw = out.parent / 'raw' / out.name
    if raw.exists(): raw.unlink()  # 换了一张，旧原图作废
    mb = out.stat().st_size / 1e6
    pick = {'n': n, 'file': out.relative_to(proj).as_posix(), 'source': c['source'], 'id': c['id'], 'page': c['page'], 'author': c['author'],
            'license': c['license'], 'why': why.strip(), 'sheet': (d / 'sheet.jpg').relative_to(proj).as_posix(), 'cut': cut}
    data = load(proj); m = next(x for x in next(z for z in data['segments'] if z['id'] == sid)['media'] if isinstance(x, dict) and x.get('slot') == slot)
    if graded_ok(m):  # 挑中就按整期风格表统一调色，原图留在 auto/raw/
        m['pick'] = pick; pick = grade_one(proj, m, grade_of(data))
        b, a = pick['grade']['before'], pick['grade']['after']
        print(f'  已统一调色：亮 {b["lum"]:.2f}→{a["lum"]:.2f}  色度 {b["sat"]:.2f}→{a["sat"]:.2f}  冷暖 {b["warm"]:+.2f}→{a["warm"]:+.2f}')
    set_pick(proj, sid, slot, pick)
    log_source(proj, pick, sid, cj['need']['line'])
    print(f'{sid}/{slot} ← #{n} {c["source"]} {c["id"]}（{mb:.1f} MB）→ {pick["file"]}；已登记 素材来源.md')
    if 'by' in c['license'] and 'cc0' not in c['license']:
        print('  这张要求署名：发布时在简介里写上作者和许可（素材来源.md 里有）')


def log_source(proj, pick, sid, line):
    log = proj / '素材来源.md'
    if not log.exists():
        log.write_text('# 素材来源\n\n| 文件 | 段/句 | 渠道 | 作者 | 许可 | 原页面 |\n|---|---|---|---|---|---|\n', encoding='utf-8')
    rows = [l for l in log.read_text(encoding='utf-8').splitlines() if not l.startswith(f'| {pick["file"]} |')]
    rows.append(f'| {pick["file"]} | {sid}「{line}」 | {pick["source"]} | {pick.get("author") or "-"} | {pick["license"]} | {pick.get("page") or "-"} |')
    log.write_text('\n'.join(rows) + '\n', encoding='utf-8')


def set_pick(proj, sid, slot, pick):
    from planlock import update
    def apply(data):
        seg = next(s for s in data['segments'] if s['id'] == sid)
        m = next(x for x in seg['media'] if isinstance(x, dict) and x.get('slot') == slot)
        m['pick'] = pick
    update(proj / '分镜.json', apply)


# ---------- AI 生图（Codex 内置 image_gen，和 depth-explainer 同一套调用） ----------
AI_RULES = ('不要出现任何文字、字母、数字、水印、logo、界面；单一主体，构图干净，四周留足空白；'
            '画面质感：高级 3D 渲染或真实摄影质感，柔和棚拍光，细节清楚；横版 16:9。')


def codex_bin():
    import glob, shutil
    c = shutil.which('codex')
    if c: return c
    got = glob.glob(os.path.join(os.environ.get('LOCALAPPDATA', ''), 'OpenAI', 'Codex', 'bin', '*', 'codex.exe'))
    return max(got, key=os.path.getmtime) if got else None


def gen_one(prompt, out):
    import subprocess
    head = (f'请用你的内置图片生成工具（image_gen）生成一张图。生成后把图片文件复制到这个绝对路径：{out}。'
            '不要做别的事，不要修改任何其他文件。\n\n')
    cmd = [codex_bin(), 'exec', '--skip-git-repo-check', '-s', 'workspace-write', '-C', str(out.parent), '-']
    with open(str(out) + '.log', 'w', encoding='utf-8') as lf:
        try:
            subprocess.run(cmd, input=head + prompt, text=True, encoding='utf-8', errors='replace', stdout=lf, stderr=subprocess.STDOUT, timeout=1200)
        except subprocess.TimeoutExpired:
            return False
    return out.exists()


def cmd_gen(proj, ids, n):
    if not codex_bin(): raise SystemExit('本机没有 Codex CLI，AI 生图走不了：按 fallback 改走 web 或 code')
    for s, m in needs(proj, ids, 'ai'):
        e = need_errors(s, m)
        if e: print('\n'.join(e)); continue
        tag = f'{s["id"]}_{m["slot"]}'
        d = proj / '素材候选' / tag; d.mkdir(parents=True, exist_ok=True)
        bg = m.get('bg') or '纯白 #FFFFFF'
        style = (load(proj).get('look') or {}).get('ai')
        style = f'整期统一画风：{style}\n' if style else ''
        prompt = f'{m["prompt"]}\n\n背景：{bg}，干净无杂物。\n{style}{AI_RULES}\n（画面要表达：{m["meaning"]}）'
        (d / 'prompt.md').write_text(prompt, encoding='utf-8')
        outs = [d / f'ai_{i + 1}.png' for i in range(n)]
        print(f'{tag}: 生成 {n} 版（每版约 2–4 分钟，并行）…', flush=True)
        with ThreadPoolExecutor(n) as ex:
            ok = list(ex.map(lambda o: o.exists() or gen_one(prompt, o), outs))
        from PIL import Image
        keep = []
        for i, (o, good) in enumerate(zip(outs, ok)):
            if not good: continue
            with Image.open(o) as im: w, h = im.size
            c = cand('ai', i + 1, m.get('kind') or 'photo', m['prompt'][:120], str(o), str(o), '', 'AI（Codex image_gen）', 'ai-generated', w, h)
            c['score'] = 0; c['n'] = len(keep) + 1; keep.append(c)
        if not keep: print(f'{tag}: 一版都没出来，看 {d}/*.log'); continue
        (d / 'candidates.json').write_text(json.dumps({'segment': s['id'], 'need': m, 'candidates': keep}, ensure_ascii=False, indent=1), encoding='utf-8')
        sheet([(c, Path(c['full'])) for c in keep], (f'{s["id"]} {m["slot"]}「{m["line"]}」（AI）', m['meaning']), d / 'sheet.jpg')
        print(f'{tag}: {len(keep)} 版 → {d / "sheet.jpg"}')


def cmd_provide(proj, sid, slot, file, why):
    import shutil
    src = Path(file)
    if not src.is_file(): raise SystemExit(f'没有这个文件：{file}')
    data = load(proj)
    seg = next((s for s in data['segments'] if s['id'] == sid), None)
    m = seg and next((x for x in seg['media'] if isinstance(x, dict) and x.get('slot') == slot), None)
    if not m: raise SystemExit(f'{sid} 没有槽 {slot}')
    out = proj / 'public/media/user' / f'{sid}_{slot}{src.suffix.lower()}'; out.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src, out)
    pick = {'file': out.relative_to(proj).as_posix(), 'source': 'user', 'author': '用户提供', 'license': 'user-provided',
            'page': '', 'why': why or m.get('ask', ''), 'orig': str(src)}
    set_pick(proj, sid, slot, pick); log_source(proj, pick, sid, m['line'])
    print(f'{sid}/{slot} ← 用户提供 {src.name} → {pick["file"]}')


# ---------- 网页截图（route=shot）：新闻、官网、帖子、论文、数据页的原样画面 ----------
SHOT_KEYS = {'selector', 'clip', 'full', 'width', 'height', 'scroll', 'wait', 'hide', 'scale'}
# 出现这些就是被拦了：不绕过，换来源或让用户自己截
BLOCK_SIGNS = ('verify you are human', 'are you a robot', 'captcha', 'just a moment', 'access denied', 'attention required',
               'enable javascript and cookies', '请完成安全验证', '人机验证', '访问被拒绝', '请输入验证码')
LOGIN_SIGNS = ('登录后查看', '登录后可见', '请先登录', 'log in to continue', 'sign in to continue', 'subscribe to continue',
               'to continue reading', '订阅后阅读', 'create a free account to continue')
# 遮挡的 cookie/订阅浮层直接隐藏（不点"同意"，不接受任何条款）
AUTO_HIDE = """
[id*="cookie" i],[class*="cookie" i],[id*="consent" i],[class*="consent" i],[id*="gdpr" i],[class*="gdpr" i],
[class*="newsletter-popup" i],[class*="paywall-prompt" i],[aria-label*="cookie" i] { display: none !important; }
html, body { overflow: visible !important; }
"""


def shot_one(proj, s, m, force=False):
    from playwright.sync_api import sync_playwright
    from PIL import Image, ImageDraw
    tag = f'{s["id"]}_{m["slot"]}'
    sh = m.get('shot') or {}
    out = proj / 'public/media/shot' / f'{tag}.png'; out.parent.mkdir(parents=True, exist_ok=True)
    cdir = proj / '素材候选' / tag; cdir.mkdir(parents=True, exist_ok=True)
    if m.get('pick') and out.exists() and not force: return f'{tag}: 已截过（--force 重截）'
    W, H = int(sh.get('width', 1440)), int(sh.get('height', 900))
    with sync_playwright() as pw:
        br = None
        for ch in ('msedge', 'chrome', None):  # 先用系统装的 Edge/Chrome，不另下浏览器
            try: br = pw.chromium.launch(channel=ch) if ch else pw.chromium.launch(); break
            except Exception: continue
        if not br: raise SystemExit('没有可用的浏览器：装 Edge/Chrome，或 playwright install chromium（先问用户）')
        pg = br.new_page(viewport={'width': W, 'height': H}, device_scale_factor=int(sh.get('scale', 2)), locale='zh-CN')
        try:
            resp = pg.goto(m['url'], wait_until='domcontentloaded', timeout=45000)
            try: pg.wait_for_load_state('networkidle', timeout=15000)
            except Exception: pass
            pg.wait_for_timeout(int(float(sh.get('wait', 2)) * 1000))
            status = resp.status if resp else 0
            text = (pg.inner_text('body') or '')[:20000].lower()
            title = pg.title()
            if status >= 400 or any(k in text[:3000] for k in BLOCK_SIGNS):
                raise SystemExit(f'{tag}: 页面拦截（HTTP {status}）——不绕过。换一个公开来源，或请用户自己截了 media.py provide')
            if any(k in text for k in LOGIN_SIGNS) and not sh.get('selector') and not sh.get('clip'):
                print(f'  ⚠ {tag}: 页面像要登录/订阅才能看全，只截公开露出的部分；内容不全就换来源')
            pg.add_style_tag(content=AUTO_HIDE)
            for sel in sh.get('hide', []): pg.add_style_tag(content=f'{sel} {{ display: none !important; }}')
            if sh.get('scroll'): pg.evaluate(f'window.scrollTo(0, {int(sh["scroll"])})'); pg.wait_for_timeout(600)
            pg.screenshot(path=str(cdir / 'page.png'), full_page=False)  # 首屏全貌，给看取舍
            box = None
            if sh.get('selector'):
                el = pg.locator(sh['selector']).first
                try: el.wait_for(state='visible', timeout=10000)
                except Exception: raise SystemExit(f'{tag}: 选择器 {sh["selector"]} 在页面上找不到或看不见：打开 page.jpg 换一个')
                el.scroll_into_view_if_needed(); pg.wait_for_timeout(500)
                el.screenshot(path=str(out)); box = el.bounding_box()
            elif sh.get('clip'):
                c = sh['clip']; pg.screenshot(path=str(out), full_page=True, clip={'x': c['x'], 'y': c['y'], 'width': c['w'], 'height': c['h']})
                box = {'x': c['x'], 'y': c['y'] - pg.evaluate('window.scrollY'), 'width': c['w'], 'height': c['h']}
            else:
                pg.screenshot(path=str(out), full_page=bool(sh.get('full')))
        finally:
            br.close()
    # 给人看的：首屏全貌 + 红框标出截了哪块
    im = Image.open(cdir / 'page.png').convert('RGB')
    if box:
        d = ImageDraw.Draw(im); k = int(sh.get('scale', 2))
        d.rectangle([box['x'] * k, box['y'] * k, (box['x'] + box['width']) * k, (box['y'] + box['height']) * k], outline=(230, 30, 30), width=8)
    im.thumbnail((1600, 1600)); im.save(cdir / 'page.jpg', quality=85)
    o = Image.open(out)
    from urllib.parse import urlparse
    pick = {'file': out.relative_to(proj).as_posix(), 'source': 'shot', 'author': urlparse(m['url']).netloc, 'license': 'citation',
            'page': m['url'], 'title': title, 'captured': time.strftime('%Y-%m-%d'), 'size': [o.width, o.height],
            'why': m.get('why') or m.get('meaning', ''), 'sheet': (cdir / 'page.jpg').relative_to(proj).as_posix()}
    set_pick(proj, s['id'], m['slot'], pick); log_source(proj, pick, s['id'], m['line'])
    return f'{tag}: {o.width}×{o.height} ← {m["url"]}（{title[:40]}）→ {pick["file"]}；全貌 {pick["sheet"]}'


def cmd_shot(proj, ids, force):
    n = 0
    for s, m in needs(proj, ids, 'shot'):
        n += 1
        try: print(shot_one(proj, s, m, force))
        except SystemExit as e: print(f'  ✗ {e}')
        except Exception as e: print(f'  ✗ {s["id"]}/{m.get("slot")}: {type(e).__name__}: {str(e)[:200]}')
    if not n: print('没有 route=shot 的需求')


def ready(m):
    """这条路现在能不能走：(能否, 说明)。"""
    r = route_of(m)
    if r == 'code': return True, '代码画'
    if r == 'ai': return (True, 'Codex 生图可用') if codex_bin() else (False, '本机没有 Codex CLI')
    if r == 'user':
        return (True, '已提供') if m.get('pick') else (False, f'等用户提供：{m.get("ask")}')
    if r == 'shot':
        try:
            import playwright  # noqa: F401
            return True, '网页截图：' + (m.get('url') or '?')
        except ImportError: return False, '没装 playwright（pip install playwright && playwright install chromium）'
    kind = m.get('kind')
    keyed = [k for k, v in (('pexels', 'PEXELS_API_KEY'), ('unsplash', 'UNSPLASH_ACCESS_KEY'), ('pixabay', 'PIXABAY_API_KEY')) if env(v)]
    free = {'photo': ['openverse'], 'video': ['mixkit'], 'real': ['wikimedia', 'openverse']}.get(kind, [])
    chans = (keyed if kind != 'real' else []) + free
    return True, '渠道：' + '、'.join(chans)


def cmd_route(proj):
    rows, blocked = [], 0
    for s, m in needs(proj):
        ok, note = ready(m)
        done = '已取' if (m.get('pick') or route_of(m) == 'code') else '待取'
        fb = f' → 退到 {m.get("fallback")}' if not ok and m.get('fallback') else ''
        blocked += not ok
        rows.append(f'{s["id"]}/{m.get("slot")}: {route_of(m):4} {"✓" if ok else "✗"} {done}  {note}{fb}\n      「{m.get("line")}」 {m.get("routeWhy", "")}')
    print('\n'.join(rows) or '没有素材需求')
    if blocked: print(f'\n{blocked} 条现在走不了：有 fallback 的先按 fallback 做，同时告诉用户要补什么')


def media_errors(proj, s):
    """给 gate.py 用：本段每个素材需求都要写清、挑过、文件在、能商用。"""
    err = []
    for m in s.get('media', []):
        if not isinstance(m, dict): continue
        err += need_errors(s, m)
        p, tag, r = m.get('pick'), f'{s["id"]}/{m.get("slot")}', route_of(m)
        if r == 'code': continue
        if not p:
            err.append({'shot': f'{tag}: 还没截（media.py shot，再看 素材候选/{s["id"]}_{m.get("slot")}/page.jpg 和截图）',
                        'web': f'{tag}: 还没挑素材（media.py search 后看 sheet，再 media.py pick）',
                        'ai': f'{tag}: 还没生成/挑选（media.py gen 后看 sheet，再 media.py pick）',
                        'user': f'{tag}: 等用户提供：{m.get("ask")}（media.py provide；用户不给就改走 {m.get("fallback")}）'}[r]); continue
        if p.get('source') in REF_ONLY: err.append(f'{tag}: {p["source"]} 只能当参考')
        if not (proj / p.get('file', '')).is_file(): err.append(f'{tag}: 文件 {p.get("file")} 不在')
        if r != 'user' and not (proj / p.get('sheet', '')).is_file(): err.append(f'{tag}: 没有看过的候选表 {p.get("sheet")}')
        if len((p.get('why') or '').strip()) < 8: err.append(f'{tag}: pick.why 要写这张为什么对得上这句')
        if not any(k in (p.get('license') or '').lower() for k in OK_LICENSES): err.append(f'{tag}: 许可 {p.get("license")} 不在可商用清单里')
        if r == 'shot' and m.get('lang') == 'en' and (m.get('zh') or '').strip():
            code = ''.join(f.read_text(encoding='utf-8') for f in [proj / 'src/scenes' / f'{s["id"]}.tsx', *(proj / 'src/components').glob('*.tsx')] if f.is_file())
            if m['zh'].strip() not in code: err.append(f'{tag}: 英文截图的中文要点「{m["zh"].strip()}」没出现在代码里（SourceCard 传 zh）')
    return err


# ---------- 简报里的逐句素材地图（brief-template「素材地图」） ----------
MAP_TYPES = ('截图', '自媒体图', '照片', '实拍视频', '经典图', '用户素材', '代码生成', 'AI 图')
LOW_REAL = ('代码生成', 'AI 图')
EMPTY = ('', '-', '无', '—')


def map_rows(proj):
    """读 简报.md 里「## 素材地图」下的表：[{seg, n, line, things, see, type, slot, why}]；没有这一节返回 None。"""
    f = proj / '简报.md'
    if not f.is_file(): return None
    m = re.search(r'^##\s*素材地图\s*$(.*?)(?=^##\s|\Z)', f.read_text(encoding='utf-8'), re.M | re.S)
    if not m: return None
    rows = []
    for ln in m.group(1).splitlines():
        cells = [c.strip() for c in ln.strip().strip('|').split('|')]
        if len(cells) < 7 or not re.match(r'S\d+\s*[·.]\s*\d+', cells[0]): continue
        sid, n = re.split(r'\s*[·.]\s*', cells[0])[:2]
        rows.append({'seg': sid, 'n': int(n), 'line': cells[1], 'things': cells[2], 'see': cells[3], 'type': cells[4], 'slot': cells[5], 'why': cells[6]})
    return rows


def map_errors(proj, data):
    """给 gate --stage plan 用：每句都有一行；有具体的人/物/事/数字却只用代码或 AI 的写理由；槽和分镜对得上。"""
    rows = map_rows(proj)
    if rows is None: return ['简报.md 没有「## 素材地图」：按 references/brief-template.md 逐句写观众主要看到什么素材']
    err = []
    ep = proj / 'episode.json'
    if ep.is_file():
        want = {sid: b - a + 1 for sid, a, b in json.loads(ep.read_text(encoding='utf-8')).get('segments', [])}
        have = Counter(r['seg'] for r in rows)
        for sid, k in want.items():
            if have[sid] < k: err.append(f'素材地图：{sid} 有 {k} 句，表里只有 {have[sid]} 行（每句一行）')
    slots = {f'{s["id"]}/{m["slot"]}' for s in data.get('segments', []) for m in s.get('media', []) if isinstance(m, dict) and m.get('slot')}
    named = set()
    for r in rows:
        tag = f'素材地图 {r["seg"]}·{r["n"]}'
        types = [t for t in MAP_TYPES if t in r['type']]
        if not types: err.append(f'{tag}: 类型写 {"/".join(MAP_TYPES)} 之一'); continue
        if len(r['see']) < 2: err.append(f'{tag}: 写清观众主要看到的是什么素材')
        concrete = r['things'] not in EMPTY
        if concrete and all(t in LOW_REAL for t in types) and len(r['why']) < 6:
            err.append(f'{tag}: 这句有具体的「{r["things"]}」，却只用{"/".join(types)}：配截图/照片/实拍/经典图，或在理由栏写为什么不配')
        for sl in re.findall(r'S\d+/[A-Za-z0-9_-]+', r['slot']):
            named.add(sl)
            if sl not in slots: err.append(f'{tag}: 槽 {sl} 在 分镜.json 的 media 里没有')
        if any(t not in ('代码生成',) for t in types) and not re.search(r'S\d+/', r['slot']) and r['slot'] in EMPTY:
            err.append(f'{tag}: 用到{"/".join(t for t in types if t != "代码生成")}，槽栏要写对应的 分镜 media 槽（如 S01/bg）')
    for sl in sorted(slots - named): err.append(f'分镜 media 槽 {sl} 没出现在素材地图里')
    return err


def cmd_check(proj):
    data = load(proj); err = look_errors(data); n = 0
    for s in data['segments']:
        err += media_errors(proj, s); n += sum(isinstance(m, dict) for m in s.get('media', []))
    err += family_errors(proj, data)
    log = proj / '素材来源.md'
    if n and not log.exists(): err.append('没有 素材来源.md')
    print(json.dumps({'status': 'FAIL' if err else 'PASS', 'needs': n, 'errors': err}, ensure_ascii=False, indent=1))
    return 1 if err else 0


def cmd_pinterest(proj, board, query, n):
    """官方 API v5，只读你自己账号里的板/Pin（需要 PINTEREST_TOKEN：你在 developers.pinterest.com 建应用后自己生成，scope 要 boards:read、pins:read）。
    结果放 参考/pinterest/，只当风格和构图参考，pick 和 gate 都不会让它进成片。"""
    tok = env('PINTEREST_TOKEN')
    if not tok: raise SystemExit('没有 PINTEREST_TOKEN：Pinterest 不允许抓取，只能用你自己生成的官方 API 令牌读你自己的板（见 references/media.md）')
    H = {'Authorization': f'Bearer {tok}'}
    url = f'https://api.pinterest.com/v5/boards/{board}/pins' if board else 'https://api.pinterest.com/v5/search/pins'
    r = get(url, {'page_size': min(n, 50), **({'query': query} if query else {})}, H)
    if not r or r.status_code != 200: raise SystemExit(f'Pinterest API 返回 {r and r.status_code}：{r and r.text[:200]}')
    d = proj / '参考/pinterest' / (board or re.sub(r'\W+', '_', query)); d.mkdir(parents=True, exist_ok=True)
    items = []
    for x in r.json().get('items', [])[:n]:
        imgs = ((x.get('media') or {}).get('images') or {})
        best = imgs.get('600x') or imgs.get('400x300') or next(iter(imgs.values()), None)
        if not best: continue
        c = cand('pinterest', x['id'], 'photo', x.get('title') or x.get('description') or '', best['url'], best['url'],
                 x.get('link') or f'https://www.pinterest.com/pin/{x["id"]}/', '', 'reference-only')
        c['score'] = '参考'
        if thumb_dl(c, d / f'{x["id"]}.jpg'): items.append(c)
    for i, c in enumerate(items): c['n'] = i + 1
    (d / 'refs.json').write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding='utf-8')
    sheet([(c, d / f'{c["id"]}.jpg') for c in items], (f'Pinterest 参考：{board or query}', '只作风格/构图参考，不进成片'), d / 'sheet.jpg')
    print(f'{len(items)} 张参考 → {d / "sheet.jpg"}')


def cmd_sources():
    rows = [('unsplash', '照片', 'UNSPLASH_ACCESS_KEY'), ('pexels', '照片+视频', 'PEXELS_API_KEY'),
            ('pixabay', '照片+视频', 'PIXABAY_API_KEY'), ('openverse', '照片（CC 许可聚合）', '不用'), ('mixkit', '视频', '不用'),
            ('wikimedia', '真实来源（人、书、机构）', '不用'), ('pinterest', '只当参考', 'PINTEREST_TOKEN（你自己的板）')]
    for name, what, key in rows:
        k = re.match(r'[A-Z_]+', key)
        state = '' if not k else ('✓ 已配' if env(k.group(0)) else '— 未配')
        print(f'{name:10} {what:22} 密钥：{key} {state}')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)
    a = sub.add_parser('search'); a.add_argument('project', type=Path); a.add_argument('ids', nargs='*'); a.add_argument('--n', type=int, default=12); a.add_argument('--no-clip', dest='clip', action='store_false', help='不用 CLIP 画面打分')
    a = sub.add_parser('pick'); a.add_argument('project', type=Path); a.add_argument('sid'); a.add_argument('slot'); a.add_argument('n', type=int); a.add_argument('--why', required=True); a.add_argument('--cut', action='store_true', help='AI 图抠掉纯色底')
    a = sub.add_parser('check'); a.add_argument('project', type=Path)
    a = sub.add_parser('pinterest'); a.add_argument('project', type=Path); a.add_argument('--board'); a.add_argument('--search'); a.add_argument('--n', type=int, default=24)
    sub.add_parser('sources')
    a = sub.add_parser('route'); a.add_argument('project', type=Path)
    a = sub.add_parser('gen'); a.add_argument('project', type=Path); a.add_argument('ids', nargs='*'); a.add_argument('--n', type=int, default=3)
    a = sub.add_parser('provide'); a.add_argument('project', type=Path); a.add_argument('sid'); a.add_argument('slot'); a.add_argument('file'); a.add_argument('--why', default='')
    a = sub.add_parser('grade'); a.add_argument('project', type=Path); a.add_argument('ids', nargs='*')
    a = sub.add_parser('family'); a.add_argument('project', type=Path)
    a = sub.add_parser('shot'); a.add_argument('project', type=Path); a.add_argument('ids', nargs='*'); a.add_argument('--force', action='store_true', help='已截过也重截')
    a = ap.parse_args()
    if a.cmd == 'search': cmd_search(a.project.resolve(), a.ids, a.n, a.clip)
    elif a.cmd == 'pick': cmd_pick(a.project.resolve(), a.sid, a.slot, a.n, a.why, a.cut)
    elif a.cmd == 'check': sys.exit(cmd_check(a.project.resolve()))
    elif a.cmd == 'pinterest':
        if not (a.board or a.search): raise SystemExit('给 --board 或 --search')
        cmd_pinterest(a.project.resolve(), a.board, a.search, a.n)
    elif a.cmd == 'route': cmd_route(a.project.resolve())
    elif a.cmd == 'gen': cmd_gen(a.project.resolve(), a.ids, a.n)
    elif a.cmd == 'grade': cmd_grade(a.project.resolve(), a.ids)
    elif a.cmd == 'family': cmd_family(a.project.resolve())
    elif a.cmd == 'shot': cmd_shot(a.project.resolve(), a.ids, a.force)
    elif a.cmd == 'provide': cmd_provide(a.project.resolve(), a.sid, a.slot, a.file, a.why)
    else: cmd_sources()


if __name__ == '__main__':
    main()
