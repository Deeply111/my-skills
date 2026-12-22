"""台标：python brand.py <字体> <输出目录> [文字]，出 light.png / dark.png（右上角，紫字白描边 + 黄色小火花和下划弧，仿 FredTalk 台标的样式）。"""
import sys, pathlib
from playwright.sync_api import sync_playwright
import base64; font = 'data:font/ttf;base64,' + base64.b64encode(open(sys.argv[1],'rb').read()).decode(); out = sys.argv[2]; TEXT = sys.argv[3] if len(sys.argv) > 3 else '苏格拉丁'
def html(color):
    return f"""<html><head><style>@font-face{{font-family:T;src:url('{font}')}} body{{margin:0;background:transparent}}</style></head><body>
<div id=b style="position:relative;width:691px;height:170px;display:flex;align-items:center;justify-content:flex-end">
 <div style="position:relative;margin-right:8px">
  <svg width="80" height="80" viewBox="0 0 40 40" style="position:absolute;left:-62px;top:-14px"><path d="M22 3 L25 14 M8 10 L17 18 M3 26 L14 25" stroke="#f5c518" stroke-width="5" stroke-linecap="round"/></svg>
  <span style="font-family:T;font-size:128px;color:{color};line-height:1;display:block;-webkit-text-stroke:18px #fff;paint-order:stroke fill;transform:skewX(-8deg)">{TEXT}</span>
  <svg viewBox="0 0 200 16" preserveAspectRatio="none" style="position:absolute;left:2%;bottom:-16px;width:94%;height:24px"><path d="M2 12 Q100 2 198 6" stroke="#f5c518" stroke-width="7" fill="none" stroke-linecap="round"/></svg>
 </div></div></body></html>"""
with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge"); pg = b.new_page(viewport={"width": 691, "height": 170})
    for name, color in (("light", "#3b1fa8"), ("dark", "#3b1fa8")):
        pg.set_content(html(color)); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(800)
        pg.locator("#b").screenshot(path=f"{out}/{name}.png", omit_background=True)
    b.close()
print("ok")
