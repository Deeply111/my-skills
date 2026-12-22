"""抖音创作者中心：填表、核对、提交。用法见 SKILL.md。
  open             打开发布专用 Chrome，报告登录状态
  wait-login       等用户扫码登录（最多 25 分钟，放后台）
  check  job.json  只在本地检查素材和字数，不碰网页
  fill   job.json  上传并填表，读回核对，截图，停在"发布"前
         --resume  中途断了，视频还在页面上时用：不重传，从当前页面接着填
  submit job.json --yes   用户确认后才用：重新核对，点发布，去作品列表查实
  verify job.json  再查一次作品列表里的状态
"""
import datetime as dt, hashlib, json, os, re, subprocess, sys, time, urllib.request
from pathlib import Path

PORT = 9333
CDP = f"http://127.0.0.1:{PORT}"
HOME = Path.home() / ".douyin-publish"          # 登录信息和发布记录，只在本机
HISTORY = HOME / "history.json"
UPLOAD = "https://creator.douyin.com/creator-micro/content/upload"
MANAGE = "https://creator.douyin.com/creator-micro/content/manage"
DECL = ["内容由AI生成", "内容为个人观点或见解", "内容为转载信息", "内容含营销推广信息", "虚构演绎，仅供娱乐", "无需添加自主声明"]
FIXED_TAGS = ["AI新星计划"]                      # 用户要求每条都带；任务单里漏写会自动补上
VIS = ["公开", "好友可见", "仅自己可见"]
DLG = "[role=dialog]:visible, .semi-modal-content:visible"


def die(msg, code=1):
    print("停下：" + msg); sys.exit(code)


# ---------- 本地检查 ----------
def load(path):
    path = Path(path).resolve(); j = json.loads(path.read_text(encoding="utf-8-sig")); base = path.parent
    for k in ("video", "cover_portrait", "cover_landscape"):
        if j.get(k):
            p = Path(j[k]); j[k] = str((p if p.is_absolute() else base / p).resolve())
    j.setdefault("tags", []); j["tags"] = [t.lstrip("#").strip() for t in j["tags"]]
    j["tags"] += [t for t in FIXED_TAGS if t not in j["tags"]]
    j.setdefault("desc", ""); j.setdefault("chapters", []); j.setdefault("visibility", "仅自己可见")
    j["_dir"] = base
    return j


def probe(f):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=width,height", "-of", "json", f],
                       capture_output=True, text=True, encoding="utf-8")
    d = json.loads(r.stdout or "{}"); s = next((x for x in d.get("streams", []) if x.get("width")), {})
    return s.get("width", 0), s.get("height", 0), float(d.get("format", {}).get("duration", 0) or 0)


def sched_error(j):
    if not j.get("schedule"): return None
    try: w = dt.datetime.strptime(j["schedule"], "%Y-%m-%d %H:%M")
    except ValueError: return "schedule 要写成 YYYY-MM-DD HH:MM"
    gap = w - dt.datetime.now()
    if gap < dt.timedelta(hours=2, minutes=3): return "定时至少要在 2 小时以后"
    if gap > dt.timedelta(days=14): return "定时最多 14 天以内"


def local_check(j):
    bad, note = [], []
    if not Path(j.get("video", "")).is_file(): die(f"找不到视频 {j.get('video')}")
    w, h, dur = probe(j["video"])
    print(f"视频 {w}x{h} {dur:.1f} 秒 {Path(j['video']).stat().st_size/1048576:.0f} MB")
    if not j.get("title"): bad.append("没有标题")
    if len(j.get("title", "")) > 30: bad.append(f"标题 {len(j['title'])} 字，上限 30")
    if len(j["desc"]) + sum(len(t) + 4 for t in j["tags"]) > 1000: bad.append("简介加话题超过 1000 字")
    for k, want, name in (("cover_portrait", 3 / 4, "竖封面 3:4"), ("cover_landscape", 4 / 3, "横封面 4:3")):
        if not j.get(k): note.append(f"没有{name}"); continue
        if not Path(j[k]).is_file(): bad.append(f"找不到{name} {j[k]}"); continue
        cw, ch, _ = probe(j[k])
        if not ch or abs(cw / ch - want) > 0.02: bad.append(f"{name} 比例不对：{cw}x{ch}")
    if j.get("cover_landscape") and not j.get("cover_portrait"): bad.append("只给了横封面，还需要竖封面")
    last = -1
    for i, c in enumerate(j["chapters"]):
        if len(c["name"]) > 12: bad.append(f"章节名超过 12 字：{c['name']}")
        if len(c.get("desc", "")) > 100: bad.append(f"章节简介超过 100 字：{c['name']}")
        if not last < c["t"] < dur: bad.append(f"章节时间不对：{c['name']} {c['t']}")
        if i == 0 and c["t"] != 0: bad.append("第一章要从 0 开始")
        last = c["t"]
    if j.get("declaration") and j["declaration"] not in DECL: bad.append("声明只能是：" + "、".join(DECL))
    if j["visibility"] not in VIS: bad.append("可见范围只能是：" + "、".join(VIS))
    e = sched_error(j)
    if e: bad.append(e)
    for n in note: print("注意：" + n)
    if bad: die("；".join(bad))
    print("本地检查通过")


def fingerprint(f):
    h = hashlib.sha256()
    with open(f, "rb") as fp:
        for b in iter(lambda: fp.read(1 << 22), b""): h.update(b)
    return h.hexdigest()


def history(): return json.loads(HISTORY.read_text(encoding="utf-8")) if HISTORY.exists() else {}


# ---------- 浏览器 ----------
def port_up():
    try: urllib.request.urlopen(CDP + "/json/version", timeout=2); return True
    except Exception: return False


def launch():
    if port_up(): return
    exe = next((p for p in (os.environ.get("DOUYIN_CHROME", ""), r"C:\Program Files\Google\Chrome\Application\chrome.exe",
                            r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe") if p and Path(p).is_file()), None)
    if not exe: die("没找到 Chrome，用环境变量 DOUYIN_CHROME 指定路径")
    prof = HOME / "chrome-profile"; prof.mkdir(parents=True, exist_ok=True)
    subprocess.Popen([exe, f"--remote-debugging-port={PORT}", "--remote-debugging-address=127.0.0.1", f"--user-data-dir={prof}",
                      "--no-first-run", "--no-default-browser-check", "--window-size=1440,1000", UPLOAD],
                     creationflags=getattr(subprocess, "DETACHED_PROCESS", 0), close_fds=True)
    for _ in range(30):
        if port_up(): time.sleep(2); return
        time.sleep(0.5)
    die("Chrome 没有启动成功")


def page(pw):
    b = pw.chromium.connect_over_cdp(CDP, timeout=10000); ctx = b.contexts[0]
    pg = next((p for p in ctx.pages if "creator.douyin.com" in p.url), None) or ctx.new_page()
    pg.set_default_timeout(6000)
    return pg


def body(pg): return pg.inner_text("body")


def logged_in(pg):
    if "creator.douyin.com" not in pg.url: pg.goto(UPLOAD, wait_until="domcontentloaded")
    for _ in range(12):
        t = body(pg)
        if "扫码登录" in t or "验证码登录" in t: return False
        if "内容管理" in t: return True
        pg.wait_for_timeout(1000)
    return False


def shot(pg, path):
    """整张表单截下来，截完恢复窗口大小。"""
    pg.mouse.move(5, 500)
    s = pg.context.new_cdp_session(pg)
    s.send("Emulation.setDeviceMetricsOverride", {"width": 1424, "height": 1750, "deviceScaleFactor": 1, "mobile": False})
    pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(1200)
    pg.screenshot(path=str(path)); s.send("Emulation.clearDeviceMetricsOverride"); s.detach()


def close_tips(pg):
    for name in ("我知道了", "知道了", "完成"):
        x = pg.locator("button:visible").filter(has_text=re.compile(f"^{name}$"))
        if x.count() and not pg.get_by_text("设置横封面", exact=True).count():
            try: x.first.click(timeout=1500)
            except Exception: pass


# ---------- 填表 ----------
def upload(pg, video):
    pg.goto(UPLOAD, wait_until="domcontentloaded")
    pg.wait_for_selector("input[type=file]", state="attached", timeout=20000); pg.wait_for_timeout(1500)
    # 大文件不能走 Playwright 的传输，直接把本机路径交给浏览器
    s = pg.context.new_cdp_session(pg); root = s.send("DOM.getDocument", {"depth": 0})["root"]["nodeId"]
    n = s.send("DOM.querySelector", {"nodeId": root, "selector": "input[type=file]"})["nodeId"]
    s.send("DOM.setFileInputFiles", {"nodeId": n, "files": [video]})
    pg.wait_for_url("**/content/post/video**", timeout=30000); pg.wait_for_timeout(1500)


def wait_upload(pg, limit=1800):
    """4K 大文件会在 0% 解析约一分钟，属正常。"""
    t0 = time.time(); last = ""
    while time.time() - t0 < limit:
        t = body(pg)
        if "上传失败" in t: die("抖音提示上传失败，看一下发布专用 Chrome 的画面")
        if "取消上传" not in t and "重新上传" in t: print(f"上传完成，用时 {time.time()-t0:.0f} 秒"); return
        m = re.search(r"\n(\d+%)", t); s = (m.group(1) if m else "") + " " + " ".join(re.findall(r"(?:当前速度|剩余时间)：\S+", t))
        if s != last and time.time() - t0 > 3: print("上传", s, flush=True); last = s
        pg.wait_for_timeout(4000)
    die("上传超时")


def fill_text(pg, j):
    pg.get_by_placeholder("填写作品标题").fill(j["title"])
    ed = pg.locator("div.zone-container[contenteditable=true]").first; ed.click()
    pg.keyboard.press("Control+A"); pg.keyboard.press("Delete")
    if j["desc"]: pg.keyboard.insert_text(j["desc"]); pg.keyboard.press("Enter")
    for t in j["tags"]:                          # 逐个键入，等下拉出来再按空格，才会变成可点击的话题
        pg.keyboard.type("#" + t, delay=60); pg.wait_for_timeout(1500)
        pg.keyboard.press("Space"); pg.wait_for_timeout(300)


def fill_covers(pg, j):
    if not j.get("cover_portrait"): return
    tab = pg.get_by_text("设置横封面", exact=True).first
    if not tab.is_visible():
        if "--resume" in sys.argv and not pg.get_by_text("选择封面", exact=True).count(): return
        try: pg.get_by_text(re.compile("^(选择|编辑)封面$")).nth(1).click(force=True)
        except Exception: pass                   # 编辑器加载时页面很忙，点击常报超时但其实点上了；以弹窗出现为准
    tab.wait_for(timeout=25000); pg.wait_for_timeout(1500)
    inp = "div.semi-upload:has-text('点击上传文件') input.semi-upload-hidden-input"
    pg.locator(inp).first.set_input_files(j["cover_portrait"]); pg.wait_for_timeout(5000)
    if j.get("cover_landscape"):                 # 不传的话抖音会从竖版裁，标题会被切掉
        pg.get_by_text("设置横封面", exact=True).first.click(); pg.wait_for_timeout(3000)
        pg.locator(inp).first.set_input_files(j["cover_landscape"]); pg.wait_for_timeout(5000)
    pg.locator("button:visible").filter(has_text=re.compile("^完成$")).last.click()
    pg.get_by_text("封面检测", exact=True).first.wait_for(state="hidden", timeout=20000); pg.wait_for_timeout(1500)


def fill_declaration(pg, j):
    if not j.get("declaration"): return
    if j["declaration"] in body(pg).split("自主声明", 1)[-1].split("扩展信息")[0]: return
    pg.get_by_text("请选择自主声明", exact=True).first.click(); pg.wait_for_timeout(1000)
    m = pg.locator(DLG).last
    m.locator("label.semi-radio", has_text=j["declaration"]).click()       # 点文字点不中，要点外层 label
    m.get_by_role("button", name="确定").click(); pg.wait_for_timeout(1000)


def chapter_entry(pg):
    """视频太短时抖音不给章节入口（实测 30 秒的没有，2 分 54 秒的有）。"""
    return pg.get_by_text("为进度条增加章节信息").count() > 0


def fill_chapters(pg, j):
    if not j["chapters"]: return
    if not chapter_entry(pg): print("注意：抖音没给这条视频章节入口（多半是视频太短），章节跳过"); return
    if f"已添加{len(j['chapters'])}条章节" in body(pg): return
    pg.get_by_text("为进度条增加章节信息").first.click()
    m = pg.locator("[role=dialog]:visible").last; m.get_by_text("章节要点", exact=True).wait_for(timeout=10000); pg.wait_for_timeout(2000)
    for c in j["chapters"]:
        m.locator("video").first.evaluate(
            "(v,t)=>new Promise(r=>{v.pause();v.onseeked=()=>r();v.currentTime=t;setTimeout(r,2500)})", c["t"])
        pg.wait_for_timeout(500)
        m.get_by_text("手动添加", exact=True).click(); pg.wait_for_timeout(400)
        m.get_by_placeholder("输入章节名").fill(c["name"]); m.get_by_placeholder("输入章节简介").fill(c.get("desc", ""))
        m.get_by_text("确定", exact=True).first.click(); pg.wait_for_timeout(700)
    got = re.findall(r"(\d\d):(\d\d)\n+(.+)", m.inner_text().split("章节要点")[-1])
    want = [(c["name"], c["t"]) for c in j["chapters"]]
    if len(got) != len(want) or any(g[2].strip() != n or abs(int(g[0]) * 60 + int(g[1]) - t) > 1 for g, (n, t) in zip(got, want)):
        die(f"章节没有填对：{got}")
    print("章节", " / ".join(f"{a}:{b} {n}" for a, b, n in got))
    m.get_by_role("button", name="保存").click(); pg.wait_for_timeout(2000)


def fill_settings(pg, j):
    pg.locator("label", has_text=j["visibility"]).first.click(); pg.wait_for_timeout(500)
    if j.get("schedule"):
        pg.locator("label", has_text="定时发布").first.click(); pg.wait_for_timeout(1000)
        i = pg.locator("input[placeholder*='日期']:visible").first; i.click(); pg.wait_for_timeout(400)
        pg.keyboard.press("Control+A"); pg.keyboard.type(j["schedule"], delay=40); pg.wait_for_timeout(400)
        pg.keyboard.press("Enter"); pg.wait_for_timeout(400)
        pg.get_by_text("发布设置", exact=True).click(); pg.wait_for_timeout(800)
    else:
        pg.locator("label", has_text="立即发布").first.click(); pg.wait_for_timeout(400)


def readback(pg, j):
    """把页面上的实际内容读回来，和任务单逐项比。"""
    if "/content/post/video" not in pg.url: die("现在不在发布页，表单可能已经关掉，需要重新 fill")
    t = body(pg)
    chk = pg.evaluate("()=>[...document.querySelectorAll('label')].filter(l=>l.querySelector('input:checked')&&l.getBoundingClientRect().width).map(l=>l.innerText.trim())")
    ed = pg.locator("div.zone-container[contenteditable=true]").first
    clean = lambda s: re.sub(r"[\s\u200b\u00a0]+", "", s)
    topics = [x.strip() for x in ed.locator("[data-mention='#']").all_inner_texts()]
    r = {"视频": Path(j["video"]).name + " 已传完" if "取消上传" not in t and "重新上传" in t else None,
         "标题": pg.get_by_placeholder("填写作品标题").input_value() == j["title"],
         "简介": clean(j["desc"]) in clean(ed.inner_text()),
         "话题": topics == ["#" + x for x in j["tags"]],
         "可见范围": j["visibility"] in chk,
         "发布时间": ("定时发布" in chk and pg.locator("input[placeholder*='日期']:visible").first.input_value() == j["schedule"])
                 if j.get("schedule") else "立即发布" in chk}
    if j.get("cover_portrait"):
        r["封面"] = pg.get_by_text("选择封面", exact=True).count() == 0
    if j.get("declaration"): r["声明"] = j["declaration"] in t.split("自主声明", 1)[-1].split("扩展信息")[0]
    if j["chapters"] and chapter_entry(pg): r["章节"] = f"已添加{len(j['chapters'])}条章节" in t
    if j.get("account"): r["账号"] = j["account"] in t
    for k, v in r.items(): print(("  对  " if v else "  不对 ") + k)
    q = re.search(r"快速检测\s+(\S+)", t)
    if q: print("抖音检测：" + q.group(1))
    return [k for k, v in r.items() if not v]


# ---------- 提交后查实 ----------
def look_up(pg, item_id, tries=4):
    found = {}
    def dig(o):
        if isinstance(o, dict):
            if str(o.get("aweme_id") or o.get("item_id") or o.get("id")) == item_id and "status" in o: return o
            for v in o.values():
                x = dig(v)
                if x: return x
        elif isinstance(o, list):
            for v in o:
                x = dig(v)
                if x: return x
    def on(resp):
        if "work_list" in resp.url and not found:
            try:
                x = dig(resp.json())
                if x: found.update(x)
            except Exception: pass
    pg.on("response", on)
    for _ in range(tries):                       # 刚提交时列表会晚几秒
        pg.goto(MANAGE, wait_until="domcontentloaded"); pg.wait_for_timeout(5000)
        if found: break
    pg.remove_listener("response", on)
    return found


def report(j, item_id, x):
    if not x: print(f"作品编号 {item_id}，但列表里还没找到，过一会儿跑 verify"); return False
    st = x.get("status", {}); when = (x.get("timer") or {}).get("public_time") or x.get("create_time")
    when = dt.datetime.fromtimestamp(when).strftime("%Y-%m-%d %H:%M") if when else "?"
    vis = {0: "公开", 1: "仅自己可见", 2: "好友可见"}.get(st.get("private_status"), str(st.get("private_status")))
    state = "未过审/被限制" if st.get("is_prohibited") else "已过审" if st.get("reviewed") else "审核中"
    ok = x.get("item_title") == j["title"] and vis == j["visibility"] and (not j.get("schedule") or when == j["schedule"])
    print(f"作品列表：{x.get('item_title')}｜{when}｜{vis}｜{state}｜{'一致' if ok else '和任务单不一致，要查'}")
    return ok


def main():
    if len(sys.argv) < 2: print(__doc__); return
    cmd, args = sys.argv[1], sys.argv[2:]
    from playwright.sync_api import sync_playwright
    if cmd in ("open", "wait-login"):
        launch()
        with sync_playwright() as pw:
            pg = page(pw); ok = logged_in(pg); end = time.time() + 1500
            while cmd == "wait-login" and not ok and time.time() < end:
                time.sleep(3); t = body(pg); ok = "扫码登录" not in t and "内容管理" in t
            print("已登录" if ok else "未登录：请用户在发布专用 Chrome 里扫码"); sys.exit(0 if ok else 2)
    if not args: die("缺少 job.json")
    j = load(args[0]); done = history(); res = j["_dir"] / "发布结果.json"
    if cmd == "check": local_check(j); return
    if cmd == "fill":
        local_check(j); fp = fingerprint(j["video"])
        if fp in done and "--again" not in args: die(f"这个视频已经发过：{done[fp]}。确实要再发，加 --again")
        launch()
        with sync_playwright() as pw:
            pg = page(pw)
            if not logged_in(pg): die("未登录，先让用户扫码", 2)
            if "--resume" not in args: upload(pg, j["video"])
            elif "/content/post/video" not in pg.url: die("当前不在发布页，不能接着填，去掉 --resume 重来")
            if not pg.get_by_text("设置横封面", exact=True).first.is_visible():
                close_tips(pg); fill_text(pg, j); print("标题、简介、话题已填", flush=True)
            wait_upload(pg); close_tips(pg)
            for name, f in (("封面", fill_covers), ("声明", fill_declaration), ("章节", fill_chapters), ("可见范围和时间", fill_settings)):
                close_tips(pg); f(pg, j); print(name + " 已处理", flush=True)
            for _ in range(20):                  # 等抖音自己的快速检测出结果
                if "检测中" not in body(pg): break
                pg.wait_for_timeout(3000)
            bad = readback(pg, j); out = j["_dir"] / "发布前截图.png"; shot(pg, out); print("截图", out)
            if bad: die("这些没填对：" + "、".join(bad))
            print("已填好，停在发布前，没有发布")
    elif cmd == "submit":
        if "--yes" not in args: die("submit 要加 --yes，只在用户看过截图并明确同意后使用")
        e = sched_error(j)
        if e: die(e)
        fp = fingerprint(j["video"])
        if fp in done and "--again" not in args: die(f"这个视频已经发过：{done[fp]}")
        with sync_playwright() as pw:
            pg = page(pw); bad = readback(pg, j)
            if bad: die("和任务单不一致，没有提交：" + "、".join(bad))
            got = {}
            def on(r):
                if "aweme/create" in r.url and r.request.method == "POST":
                    try: got.update(r.json())
                    except Exception: pass
            pg.on("response", on)
            pg.get_by_role("button", name="发布", exact=True).click(); asked = False; t0 = time.time()
            while not got.get("item_id") and time.time() - t0 < (300 if asked else 40):
                pg.wait_for_timeout(1500); d = pg.locator(DLG); tx = d.last.inner_text() if d.count() else ""
                if "验证码" in tx and not asked: asked = True; print("抖音要短信验证码：请用户在发布专用 Chrome 里自己填，最多等 5 分钟", flush=True)
                elif tx and not asked and "status_code" not in got: print("弹窗：" + tx[:150].replace("\n", " "), flush=True)
                if got.get("status_code"): break
            if not got.get("item_id"):
                shot(pg, j["_dir"] / "提交异常.png")
                die(f"没拿到作品编号，结果不确定。先去作品列表看有没有，别重复提交。返回：{str(got)[:300]}")
            iid = str(got["item_id"]); info = {"item_id": iid, "title": j["title"], "visibility": j["visibility"],
                    "schedule": j.get("schedule") or "立即", "submitted": dt.datetime.now().strftime("%Y-%m-%d %H:%M:%S")}
            HOME.mkdir(exist_ok=True); done[fp] = info
            HISTORY.write_text(json.dumps(done, ensure_ascii=False, indent=1), encoding="utf-8")
            res.write_text(json.dumps(info, ensure_ascii=False, indent=1), encoding="utf-8")
            print("已提交，作品编号", iid); pg.wait_for_timeout(3000)
            x = look_up(pg, iid); pg.screenshot(path=str(j["_dir"] / "作品列表.png")); report(j, iid, x)
    elif cmd == "verify":
        if not res.exists(): die("没有 发布结果.json，这个任务还没提交过")
        iid = json.loads(res.read_text(encoding="utf-8"))["item_id"]; launch()
        with sync_playwright() as pw:
            pg = page(pw)
            if not logged_in(pg): die("未登录", 2)
            ok = report(j, iid, look_up(pg, iid)); sys.exit(0 if ok else 1)
    else: print(__doc__)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
