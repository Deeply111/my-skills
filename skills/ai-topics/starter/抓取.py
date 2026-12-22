"""选题系统抓取脚本（只用标准库）。
  python 抓取.py 抓取               抓一轮，写 数据/日期/候选.json 和 候选.md
  python 抓取.py 查重 "关键词" ...   看国内抖音、小红书近 180 天讲过没有（每词约 0.02 美元）
  python 抓取.py 推文 推文ID ...     取推文或 X 长文全文
  python 抓取.py 字幕 视频ID         取 YouTube 字幕全文，存到 数据/字幕/视频ID.txt（约 0.016 美元）
  python 抓取.py 找 "英文词" ...      按主题搜近期海外内容：X、Reddit、HN（每词约 0.004 美元）
  python 抓取.py 评论 链接 ...        看热评：观众在问什么、挑什么毛病。支持 X、Reddit、YouTube（每条约 0.01 美元）
  python 抓取.py 推送 选题单/日期.md  用 PushPlus 推到微信（需环境变量 PUSHPLUS_TOKEN）
密钥读环境变量 TIKHUB_API_KEY。"""
import datetime as dt, html, json, os, re, statistics as st, sys, threading, time
import urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from email.utils import parsedate_to_datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
CFG = json.loads((HERE / "信息源.json").read_text(encoding="utf-8"))
NOW = time.time()
API = "https://api.tikhub.io/api/v1/"
COST = {"twitter/web/fetch_user_post_tweet": .001, "twitter/web/fetch_search_timeline": .003, "twitter/web/fetch_tweet_detail": .001,
        "reddit/app/fetch_dynamic_search": .001, "douyin/billboard/fetch_hot_total_low_fan_list": .001,
        "douyin/billboard/fetch_hot_total_high_search_list": .001, "youtube/web_v2/get_video_captions": .008, "youtube/web_v2/get_video_captions_result": 0}
lock = threading.Lock(); used = {"次": 0, "美元": 0.0}; errors = []


def env(name):
    """先读进程变量，再读 Windows 用户变量：刚设置好、应用还没重启时也能用。"""
    if os.environ.get(name): return os.environ[name].strip()
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as k: return winreg.QueryValueEx(k, name)[0].strip()
    except (ImportError, OSError): return ""


def http(url, data=None, headers=None, timeout=30):
    h = {"User-Agent": "Mozilla/5.0", **(headers or {})}
    return urllib.request.urlopen(urllib.request.Request(url, data=data, headers=h), timeout=timeout).read()


def tik(path, args, post=False):
    """调用 TikHub；失败最多重试两次，仍失败就记下来，不让整轮中断。"""
    h = {"Authorization": "Bearer " + env("TIKHUB_API_KEY"), "User-Agent": "curl/8", "Content-Type": "application/json"}
    for turn in range(3):
        with lock:
            if used["次"] >= CFG["单次调用上限"]:
                errors.append("到达单次调用上限，跳过 " + path); return {}
            used["次"] += 1
        try:
            raw = http(API + path, json.dumps(args).encode(), h, 40) if post else http(API + path + "?" + urllib.parse.urlencode(args), None, h, 40)
            with lock: used["美元"] += COST.get(path, .01)
            return json.loads(raw).get("data") or {}
        except Exception as e:
            err = f"{path} {list(args.values())[0]}: {str(e)[:80]}"; time.sleep(1.5 * (turn + 1))
    errors.append(err); return {}


def free(url, what):
    try: return http(url, headers={"Accept-Language": "en-US"}).decode("utf-8", "ignore")
    except Exception as e: errors.append(f"{what}: {str(e)[:80]}"); return ""


def age(ts): return (NOW - ts) / 86400
def when(ts): return dt.datetime.fromtimestamp(ts).strftime("%Y-%m-%d %H:%M")      # 本机时间，即北京时间
def flat(s, n): return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s or ""))).strip()[:n]


def item(id, 区, 源, 作者, 标题, 链接, ts, 指标, 热度, 倍数=None, 正文=""):
    return dict(id=id, 区=区, 源=源, 作者=作者, 标题=标题, 链接=链接, 发布=when(ts),
                天龄=round(age(ts), 1), 指标=指标, 热度=热度, 倍数=倍数, 正文=正文)


def tweet(t, 倍数=None, who=None):
    a = t.get("author") or {}; who = who or a.get("screen_name") or t.get("screen_name") or ""
    links = [u.get("expanded_url") for u in (t.get("entities") or {}).get("urls", []) if u.get("expanded_url")] if isinstance(t.get("entities"), dict) else []
    q = t.get("quoted") or {}
    body = flat(t.get("text"), 1500) + (" 〔外链〕" + " ".join(links) if links else "") + (" 〔引用〕" + flat(q.get("text"), 300) if q else "")
    bm = int(t.get("bookmarks") or 0)
    return item("x:" + str(t["tweet_id"]), "海外", "X", "@" + who, flat(t.get("text"), 90), f"https://x.com/{who}/status/{t['tweet_id']}",
                parsedate_to_datetime(t["created_at"]).timestamp(), f"收藏{bm} 赞{t.get('favorites')} 看{t.get('views')}", bm, 倍数, body)


def x_user(name, c=None):
    c = c or CFG["x账号"]
    T = [t for t in tik("twitter/web/fetch_user_post_tweet", {"screen_name": name}).get("timeline") or []
         if t.get("created_at") and not t.get("retweeted_tweet") and not (t.get("text") or "").startswith("RT @")]
    out = []
    for t in T:
        rest = [int(o.get("bookmarks") or 0) for o in T if o is not t]      # 基线不含这条自己
        bm = int(t.get("bookmarks") or 0); m = round(bm / max(st.median(rest), 1), 1) if len(rest) >= 5 else None
        if age(parsedate_to_datetime(t["created_at"]).timestamp()) <= c["天数"] and (bm >= c["最低收藏"] or (m or 0) >= c["或倍数"] and bm >= c["倍数时最低收藏"]):
            out.append(tweet(t, m, name))
    return out


def x_search(q, c=None):
    c = c or CFG["x搜索"]; since = (dt.date.today() - dt.timedelta(days=c["天数"])).isoformat()
    T = tik("twitter/web/fetch_search_timeline", {"keyword": f"{q} since:{since}", "search_type": "Top"}).get("timeline") or []
    return [i for i in (tweet(t) for t in T if t.get("created_at") and t.get("tweet_id")) if i["热度"] >= c["最低收藏"] and i["天龄"] <= c["天数"] + 1]


def youtube(kv, c=None):
    name, cid = kv; c = c or CFG["youtube规则"]; R = []
    for e in free("https://www.youtube.com/feeds/videos.xml?channel_id=" + cid, "YouTube " + name).split("<entry>")[1:]:
        g = lambda p: (re.search(p, e, re.S) or [None, ""])[1]
        R.append((g("<yt:videoId>(.*?)<"), g("<title>(.*?)<"), int(g(r'views="(\d+)"') or 0), dt.datetime.fromisoformat(g("<published>(.*?)<")).timestamp(), g("<media:description>(.*?)</media:description>")))
    out = []
    for r in R:
        rest = [o[2] for o in R if o is not r]; m = round(r[2] / max(st.median(rest), 1), 1) if len(rest) >= 5 else None
        if age(r[3]) <= c["天数"] and r[2] >= c["最低播放"] and (m or 0) >= c["最低倍数"]:
            out.append(item("yt:" + r[0], "海外", "YouTube", name, flat(r[1], 120), "https://www.youtube.com/watch?v=" + r[0], r[3], f"播放{r[2]}", r[2], m, flat(r[4], 500)))
    return out


def reddit(q, span="week", least=None):
    out = []
    for c in tik("reddit/app/fetch_dynamic_search", {"query": q, "search_type": "post", "sort": "TOP", "time_range": span, "need_format": "true"}).get("children") or []:
        p = c.get("post") or {}
        if (p.get("score") or 0) >= (least or CFG["reddit"]["最低分"]) and not p.get("isNsfw"):
            ts = dt.datetime.strptime(p["createdAt"], "%Y-%m-%dT%H:%M:%S.%f%z").timestamp()
            out.append(item("rd:" + p["id"], "海外", "Reddit", p["permalink"].split("/")[2], flat(p["postTitle"], 160), "https://www.reddit.com" + p["permalink"], ts,
                            f"分{p['score']} 评{p.get('commentCount')}", p["score"], None, flat((p.get("content") or {}).get("markdown"), 700)))
    return out


def hn(q):
    c = CFG["hn"]; u = f"https://hn.algolia.com/api/v1/search?tags=story&hitsPerPage=15&query={urllib.parse.quote(q)}&numericFilters=created_at_i>{int(NOW - c['天数'] * 86400)},points>{c['最低分']}"
    return [item("hn:" + h["objectID"], "海外", "HN", h.get("author", ""), h["title"], h.get("url") or "https://news.ycombinator.com/item?id=" + h["objectID"], h["created_at_i"],
                 f"分{h['points']} 评{h['num_comments']}", h["points"], None, "讨论：https://news.ycombinator.com/item?id=" + h["objectID"]) for h in json.loads(free(u, "HN " + q) or '{"hits":[]}')["hits"]]


def github(qs):
    out = []
    for n, q in enumerate(qs):
        if n: time.sleep(3)
        out += github_one(q)
    return out


def github_one(q):
    c = CFG["github"]; since = (dt.date.today() - dt.timedelta(days=c["天数"])).isoformat()
    u = f"https://api.github.com/search/repositories?q={urllib.parse.quote(f'{q} created:>{since} stars:>={c['最低星']}')}&sort=stars&per_page=8"
    return [item("gh:" + r["full_name"], "海外", "GitHub", r["owner"]["login"], r["full_name"], r["html_url"], dt.datetime.fromisoformat(r["created_at"].replace("Z", "+00:00")).timestamp(),
                 f"星{r['stargazers_count']}", r["stargazers_count"], None, flat(r["description"], 300)) for r in json.loads(free(u, "GitHub " + q) or "{}").get("items", [])]


def rss(kv, days=None, n=12):
    name, url = kv; out = []
    for e in re.split(r"<(?:item|entry)[ >]", free(url, "RSS " + name))[1:40]:
        g = lambda p: re.sub(r"^<!\[CDATA\[|\]\]>$", "", (re.search(p, e, re.S) or [None, ""])[1].strip())
        d = g(r"<(?:pubDate|published|updated)>(.*?)<"); link = g(r"<link>(.*?)</link>") or g(r'<link[^>]*href="(.*?)"'); link = html.unescape(link)
        try: ts = parsedate_to_datetime(d).timestamp() if "," in d else dt.datetime.fromisoformat(d.replace("Z", "+00:00")).timestamp()
        except Exception: continue
        if age(ts) <= (days or CFG["博客天数"]):
            out.append(item("web:" + link, "海外", "博客", name, flat(g(r"<title[^>]*>(.*?)</title>"), 140), link, ts, "官方/作者原文", 0, None, flat(g(r"<(?:description|summary)[^>]*>(.*?)</(?:description|summary)>"), 400)))
    return out[:n]


def blog(kv, state):
    """列表页没有可靠日期：第一次见到的链接才算新，首轮只取页面最前面 6 条。"""
    name, url = kv; base = "https://" + urllib.parse.urlparse(url).netloc; path = urllib.parse.urlparse(url).path.rstrip("/")
    L = list(dict.fromkeys(re.findall(re.escape(path) + r"/[a-z0-9][a-z0-9-]{8,}", free(url, "博客 " + name))))
    today = dt.date.today().isoformat(); seen = state.setdefault("博客", {}).setdefault(name, {}); first = not seen
    for n, l in enumerate(L): seen.setdefault(l, today if not first or n < 6 else "")
    recent = (dt.date.today() - dt.timedelta(days=2)).isoformat()          # 首次见到后的三天内都保留，重跑不会丢
    out = [item("web:" + base + l, "海外", "博客", name, l.rsplit("/", 1)[1].replace("-", " "), base + l, NOW, f"{seen[l]} 首次见到", 0)
           for l in L if seen[l] >= recent][:10]
    for i in out: i.update(发布="日期未知，需打开原文核对", 天龄=None)      # 不能拿抓取时间冒充发布时间
    return out


AI = re.compile(r"\b(AI|A\.I\.|AIs|AGI|artificial intelligence|superintelligence|LLMs?|chatbots?|ChatGPT|OpenAI|Claude|Anthropic|Gemini|GPT\S*)(?!\w)", re.I)
def extra(a):
    """按方向补的来源：每个方向用自己的门槛，结果带方向标签；综合类来源只留沾 AI 的。"""
    way, f, v = a; g = CFG["方向补充"][way]
    if f is x_user: L = x_user(v, {**CFG["x账号"], **g.get("x规则", {})})
    elif f is x_search: L = x_search(v, {**CFG["x搜索"], **g.get("x搜索规则", {})})
    elif f is reddit: L = reddit(v, least=g.get("reddit最低分"))
    elif f is youtube: L = youtube(v, {**CFG["youtube规则"], **g.get("youtube规则", {})})
    elif f is rss: L = rss(v, g.get("博客天数"), 40)          # 综合媒体先多取，筛掉不沾 AI 的再截断
    else: L = f(v)
    if g.get("只留沾AI的"): L = [i for i in L if AI.search(i["标题"] + ("" if i["源"] == "YouTube" else " " + i["正文"]))]
    if f is rss: L = L[:g.get("每家最多", 12)]
    for i in L:
        i["方向"] = way
        if f is rss and g.get("指标名"): i["指标"] = g["指标名"]
    return L


def douyin(q):
    c = CFG["国内"]; out = []
    for o in (tik("douyin/billboard/fetch_hot_total_low_fan_list", {"page": 1, "page_size": 50, "date_window": 168, "keyword": q}, True).get("data") or {}).get("objs") or []:
        t = o["item_title"]; f = o["fans_cnt"]; k = o["like_cnt"]; m = round(k / max(f, 100), 1)
        if f <= c["最高粉丝"] and k >= c["最低点赞"] and m >= c["最低倍数"] and age(o["publish_time"]) <= c["天数"] and not any(w.lower() in t.lower() for w in c["屏蔽"]):
            out.append(item("dy:" + str(o["item_id"]), "国内", "抖音", o["nick_name"], flat(t, 160), f"https://www.douyin.com/video/{o['item_id']}", o["publish_time"], f"赞{k} 粉{f}", k, m))
    return out


def xhs(q, days=None, sort="general"):
    c = CFG["国内"]; out = []
    d = tik("xiaohongshu/app_v2/search_notes", {"keyword": q, "page": 1, "sort_type": sort, "time_filter": "一周内" if days is None else "不限"})
    for i in (d.get("data") or {}).get("items") or []:
        n = i.get("note") or {}; ts = int(n.get("timestamp") or int((n.get("id") or "0")[:8], 16) or 0); col = int(n.get("collected_count") or 0)
        if ts and age(ts) <= (days or c["天数"]) and (days or col >= c["小红书最低收藏"]):
            out.append(item("xhs:" + n["id"], "国内", "小红书", (n.get("user") or {}).get("nickname", ""), flat(n.get("title") or n.get("desc"), 80), "https://www.xiaohongshu.com/explore/" + n["id"], ts, f"藏{col} 赞{n.get('liked_count')}", col, None, flat(n.get("desc"), 200)))
    return out


def load(p, d): return json.loads(p.read_text(encoding="utf-8")) if p.exists() else d
def save(p, o): p.parent.mkdir(parents=True, exist_ok=True); p.write_text(json.dumps(o, ensure_ascii=False, indent=1), encoding="utf-8")


def fetch():
    sp = HERE / "数据/状态.json"; state = load(sp, {"见过": {}}); today = dt.date.today().isoformat(); c = CFG
    jobs = [(x_user, n) for g in ("官方", "一线开发者", "实操和观点") for n in c["x账号"][g]] + [(x_search, q) for q in c["x搜索"]["词"]] \
        + [(youtube, kv) for kv in c["youtube频道"].items()] + [(reddit, q) for q in c["reddit"]["查询"]] + [(hn, q) for q in c["hn"]["词"]] \
        + [(github, c["github"]["查询"])] + [(rss, kv) for kv in c["rss"].items()] + [(lambda kv: blog(kv, state), kv) for kv in c["网页博客"].items()] \
        + [(douyin, q) for q in c["国内"]["抖音低粉榜词"]] + [(xhs, q) for q in c["国内"]["小红书词"]]
    for way, g in c.get("方向补充", {}).items():
        jobs += [(extra, (way, f, v)) for f, V in ((x_user, g.get("x账号", [])), (x_search, g.get("x搜索", [])), (youtube, g.get("youtube频道", {}).items()), (rss, g.get("rss", {}).items()), (reddit, g.get("reddit", []))) for v in V]
    def run(j):
        try: return j[0](j[1])
        except Exception as e: errors.append(f"{getattr(j[0], '__name__', '')} {j[1]}: {type(e).__name__} {str(e)[:80]}"); return []
    with ThreadPoolExecutor(10) as ex: got = [i for L in ex.map(run, jobs) for i in L]
    D = {}
    for i in got:
        old = D.get(i["id"], {}); way = i.get("方向") or old.get("方向")
        if not old or i["倍数"] is not None: D[i["id"]] = i
        if way: D[i["id"]]["方向"] = way
    slugs = {}                                   # 同一篇文章挂在两个官方域名下时只留一条
    for i in [i for i in D.values() if i["源"] == "博客"]:
        k = i["链接"].rstrip("/").rsplit("/", 1)[-1]
        if k in slugs: D.pop(i["id"])
        slugs[k] = 1
    for i in D.values(): i["新"] = state["见过"].setdefault(i["id"], today) == today
    order = ["X", "博客", "YouTube", "Reddit", "HN", "GitHub", "抖音", "小红书"]
    items = sorted(D.values(), key=lambda i: (order.index(i["源"]), not i["新"], -i["热度"]))
    out = HERE / "数据" / today; save(out / "候选.json", items); save(sp, state)
    md = [f"# {today} 候选（抓取于 {when(NOW)}，热度截至此时；{len(items)} 条，TikHub {used['次']} 次，约 {used['美元']:.3f} 美元）"] + (["", "抓取出错：" + "；".join(errors)] if errors else [])
    for s in order:
        L = [i for i in items if i["源"] == s]; md += ["", f"## {s}（{len(L)}）", ""]
        for i in L:
            md.append(f"- {'🆕' if i['新'] else ''}{'【' + i['方向'] + '】' if i.get('方向') else ''}[{i['id']}] {i['指标']}{' ×' + str(i['倍数']) if i['倍数'] else ''} | 发布 {i['发布']} | {i['作者']} | {i['标题']}" + (f"\n  {i['正文'][:420]}" if i["正文"] and i["正文"][:60] != i["标题"][:60] or len(i["正文"]) > 95 else ""))
    (out / "候选.md").write_text("\n".join(md), encoding="utf-8")
    print(md[0]); print({s: sum(i["源"] == s for i in items) for s in order}); print("出错：", errors or "无")


def check(words):
    def one(a):
        k, w = a
        if k == "dy":
            b = tik("douyin/search/fetch_video_search_v2", {"keyword": w, "cursor": 0, "sort_type": "1", "publish_time": "180", "filter_duration": "0", "content_type": "1", "search_id": "", "backtrace": ""}, True).get("business_data") or []
            A = [(x.get("data") or {}).get("aweme_info") for x in b]
            return [f"  抖音 赞{a['statistics']['digg_count']} 藏{a['statistics']['collect_count']} 发布{when(a['create_time'])[:10]} {a['author']['nickname']} | {flat(a['desc'], 60)}\n    https://www.douyin.com/video/{a['aweme_id']}" for a in A if a][:6]
        return [f"  小红书 {i['指标']} 发布{i['发布'][:10]} {i['作者']} | {i['标题'][:50]}\n    {i['链接']}" for i in sorted(xhs(w, 180), key=lambda i: -i["热度"])[:6]]
    J = [(k, w) for w in words for k in ("dy", "xhs")]
    with ThreadPoolExecutor(6) as ex:
        for (k, w), L in zip(J, ex.map(one, J)):
            if k == "dy": print("##", w)
            print("\n".join(L) or f"  {k} 没搜到")


def captions(vid):
    """先查有哪些语言，优先英文，再取正文；长视频是异步任务，要等结果。"""
    path = "youtube/web_v2/get_video_captions"
    L = [c["language_code"] for c in tik(path, {"video_id": vid}).get("captions") or []]
    if not L: print("这个视频没有字幕", errors or ""); return
    code = next((c for c in L if c == "en"), None) or next((c for c in L if c.split(".")[-1].startswith("en")), L[0])
    d = tik(path, {"video_id": vid, "language_code": code, "format": "srt"})
    for _ in range(20):
        if d.get("content") or not d.get("job_id"): break
        time.sleep(4); d = tik(path + "_result", {"job_id": d["job_id"], "format": "srt"}) or d
    if not d.get("content"): print("没取到字幕正文：", str(d)[:300], errors or ""); return
    out, start, buf = [], None, []
    for b in re.split(r"\n\s*\n", d["content"].replace("\r", "")):
        m = re.search(r"(\d+):(\d+):(\d+)[,.]\d+ -->.*\n([\s\S]*)", b)
        if not m: continue
        t = int(m[1]) * 3600 + int(m[2]) * 60 + int(m[3])
        if start is None: start = t
        elif t - start >= 30: out.append((start, " ".join(buf))); start, buf = t, []
        buf.append(flat(m[4], 2000))
    if buf: out.append((start, " ".join(buf)))
    f = HERE / "数据/字幕" / f"{vid}.txt"; f.parent.mkdir(parents=True, exist_ok=True)
    text = "\n".join(f"[{t // 60}:{t % 60:02d}] {x}" for t, x in out); f.write_text(text, encoding="utf-8")
    print(f"语言 {code}，{len(text)} 字符，已存 {f}"); print(text[:3000])


def find(words):
    """按主题搜，时间放宽、门槛降低，结果不写进当天候选。"""
    CFG["x搜索"].update({"天数": 45, "最低收藏": 150}); CFG["reddit"]["最低分"] = 40; CFG["hn"].update({"天数": 90, "最低分": 40})
    J = [(f, w) for w in words for f in (lambda w: x_search(w + " min_faves:150 lang:en"), lambda w: reddit(w, "month"), hn)]
    def run(j):
        try: return j[0](j[1])
        except Exception as e: errors.append(f"{j[1]}: {type(e).__name__} {str(e)[:80]}"); return []
    def near(i, w):                              # 接口会混进只沾一个词的热帖：至少命中两个搜索词才留
        k = {x.rstrip("s") for x in re.findall(r"[a-z0-9]+", w.lower())}; t = (i["标题"] + " " + i["正文"]).lower()
        return sum(bool(re.search(rf"\b{x}", t) if len(x) > 2 else re.search(rf"\b{x}\b", t)) for x in k) >= min(2, len(k))
    with ThreadPoolExecutor(6) as ex: R = [(i, j[1]) for j, L in zip(J, ex.map(run, J)) for i in L]
    D = {i["id"]: i for i, w in R if near(i, w)}; print(f"搜到 {len({i['id'] for i, _ in R})} 条，滤掉跑题的后剩 {len(D)} 条")
    for s in ("X", "Reddit", "HN"):
        L = sorted((i for i in D.values() if i["源"] == s), key=lambda i: -i["热度"])[:15]; print(f"## {s}（{len(L)}）")
        for i in L: print(f"- [{i['id']}] {i['指标']} | 发布 {i['发布']} | {i['作者']} | {i['标题']}\n  {i['链接']}\n  {i['正文'][:300]}")



def comments(urls):
    """取热评，按赞排序；X 上去掉作者自己的回复，另外两家分不出来。"""
    for u in urls:
        got = []; x = re.search(r"(?:x|twitter)\.com/[^/]+/status/(\d+)", u); rd = re.search(r"/comments/([a-z0-9]+)", u); yt = re.search(r"(?:v=|youtu\.be/|shorts/)([\w-]{11})", u)
        if x:
            d = tik("twitter/web/fetch_post_comments", {"tweet_id": x[1]}); me = (d.get("author") or {}).get("screen_name")
            got = [(t.get("likes"), t.get("text")) for t in d.get("thread") or [] if (t.get("author") or {}).get("screen_name") != me]
        elif rd:
            d = tik("reddit/app/fetch_post_comments", {"post_id": "t3_" + rd[1], "sort_type": "TOP"})
            for t in (((d.get("postInfoById") or {}).get("commentForest") or {}).get("trees") or []):
                n = t.get("node") or {}; got.append((n.get("score"), (n.get("content") or {}).get("markdown")))
        elif yt:
            got = [(c.get("like_count"), c.get("content")) for c in tik("youtube/web_v2/get_video_comments", {"video_id": yt[1]}).get("comments") or []]
        else: print("##", u, "\n  只支持 X、Reddit、YouTube 的链接"); continue
        def num(s):                              # YouTube 会写成 1.2K、1.2万
            m = re.match(r"([\d.]+)\s*([KkMm万]?)", str(s or 0).replace(",", "")); return int(float(m[1]) * {"k": 1e3, "m": 1e6, "万": 1e4}.get(m[2].lower(), 1)) if m else 0
        L = sorted(((num(a), flat(b, 300)) for a, b in got if b), key=lambda i: -i[0])
        print(f"## {u}（取到 {len(L)} 条）"); print("\n".join(f"- 赞{a} {b}" for a, b in L[:25]) or "  没取到评论")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    cmd, args = (sys.argv[1] if len(sys.argv) > 1 else ""), sys.argv[2:]
    if cmd == "抓取": fetch()
    elif cmd == "查重": check(args)
    elif cmd == "推文":
        for a in args: print(json.dumps(tik("twitter/web/fetch_tweet_detail", {"tweet_id": a}), ensure_ascii=False)[:12000])
    elif cmd == "推送":
        key = env("PUSHPLUS_TOKEN")
        if not key: sys.exit("还没设置环境变量 PUSHPLUS_TOKEN，没有推送。")
        f = Path(args[0]); text = f.read_text(encoding="utf-8")
        if len(text) > 19000: sys.exit(f"选题单 {len(text)} 字，超过 PushPlus 单条 2 万字上限，没有推送。")
        body = json.dumps({"token": key, "title": f"今日选题 {f.stem}", "content": text, "template": "markdown", "channel": "wechat"}).encode()
        r = json.loads(http("https://www.pushplus.plus/send", body, {"Content-Type": "application/json"}))
        why = {903: "token 不对", 905: "账号还没实名认证", 900: "今天请求过多，被限制了"}.get(r.get("code"), "")
        if r.get("code") != 200: sys.exit(f"推送失败：{r.get('code')} {r.get('msg')} {why}")
        print("PushPlus 已收下（异步发送，以手机收到为准），流水号", r.get("data"))
    elif cmd == "字幕": captions(args[0])
    elif cmd == "找": find(args)
    elif cmd == "评论": comments(args)
    else: print(__doc__)
    if cmd in ("查重", "推文", "字幕", "找", "评论"): print(f"（{used['次']} 次，约 {used['美元']:.3f} 美元）", errors or "")
