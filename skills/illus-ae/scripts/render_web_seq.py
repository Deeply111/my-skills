# 把一个带 window.seek(frame) 的网页逐帧截成 PNG 序列，给 AE 当素材（手机界面、网页、聊天记录……）
# python render_web_seq.py page.html out_dir --frames 100 --size 1080x2240 [--prefix scr_]
# 网页要求：定义 window.seek = f => {...}，按帧号把画面摆到那一帧的状态（不要靠真实时间动画）。
import argparse, pathlib
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser()
ap.add_argument("html"); ap.add_argument("out"); ap.add_argument("--frames", type=int, default=100)
ap.add_argument("--size", default="1080x2240"); ap.add_argument("--prefix", default="scr_")
a = ap.parse_args()
w, h = map(int, a.size.split("x")); out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    try: b = p.chromium.launch(channel="msedge")      # Windows: Playwright's own Chromium is often not installed
    except Exception: b = p.chromium.launch()
    pg = b.new_page(viewport={"width": w, "height": h})
    pg.goto(pathlib.Path(a.html).resolve().as_uri()); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(300)
    for f in range(a.frames):
        pg.evaluate(f"seek({f})"); pg.screenshot(path=str(out / f"{a.prefix}{f:04d}.png"))
    b.close()
print("done", a.frames, "frames ->", out)
