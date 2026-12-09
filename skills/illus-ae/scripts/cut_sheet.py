# 白底素材拼图 -> 每个物件一张透明 PNG + info json
# python cut_sheet.py sheet.png --names phone,hand,calendar --out cut/ [--prefix s1_] [--grow 40]
#        [--clear-holes briefcase] [--screen phone] [--check]
# 物件按从左到右的顺序对应 --names。数量对不上时会打印检测到的块数：粘连就调小 --grow，碎成多块就调大。
import argparse, json, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

ap = argparse.ArgumentParser()
ap.add_argument("sheet"); ap.add_argument("--names", required=True); ap.add_argument("--out", required=True)
ap.add_argument("--prefix", default=""); ap.add_argument("--grow", type=int, default=40)
ap.add_argument("--up", type=int, default=2, help="upscale so sprites stay sharp when zoomed")
ap.add_argument("--minpx", type=int, default=20000)
ap.add_argument("--clear-holes", default="", help="pieces whose enclosed white areas (handle holes, coin holes) become transparent")
ap.add_argument("--screen", default="", help="pieces with a flat grey screen to detect (phones, monitors)")
ap.add_argument("--check", action="store_true", help="write <out>/_check.png on magenta to eyeball the cut")
a = ap.parse_args()
names = a.names.split(","); os.makedirs(a.out, exist_ok=True)

im = Image.open(a.sheet).convert("RGB")
im = im.resize((im.width * a.up, im.height * a.up), Image.LANCZOS)
arr = np.asarray(im).astype(int)
white = (arr.min(axis=2) > 232) & (arr.max(axis=2) - arr.min(axis=2) < 18)
lab, _ = nd.label(white)
border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(border))
alpha = Image.fromarray((~bg).astype(np.uint8) * 255).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
rgba = im.copy(); rgba.putalpha(alpha); rgba = np.asarray(rgba)

plab, _ = nd.label(nd.binary_dilation(~bg, iterations=a.grow))
boxes = []
for li, s in enumerate(nd.find_objects(plab), 1):
    ys, xs = s
    if (ys.stop - ys.start) * (xs.stop - xs.start) >= a.minpx: boxes.append((xs.start, ys.start, xs.stop, ys.stop, li))
boxes.sort()
print(f"detected {len(boxes)} pieces for {len(names)} names")
if len(boxes) != len(names):
    print("MISMATCH: pieces", [b[:4] for b in boxes], "-> adjust --grow (merged: smaller, split: larger)")

def largest(mask):
    l, n = nd.label(mask)
    if n == 0: return None
    big = np.argmax(np.bincount(l.ravel())[1:]) + 1
    ys, xs = np.where(l == big)
    return [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]

info_path = os.path.join(a.out, "cut_info.json")
info = json.load(open(info_path, encoding="utf-8")) if os.path.exists(info_path) else {}
holes, screens, saved = a.clear_holes.split(","), a.screen.split(","), []
for nm, (x0, y0, x1, y1, li) in zip(names, boxes):
    x0, y0 = max(x0 - 4, 0), max(y0 - 4, 0); x1, y1 = x1 + 4, y1 + 4
    p = rgba[y0:y1, x0:x1].copy()
    p[..., 3][plab[y0:y1, x0:x1] != li] = 0     # boxes of neighbours can overlap: keep only this piece's own pixels
    if nm in holes:
        p[..., 3][p[..., :3].min(axis=2) > 228] = 0
    op = p[..., 3] > 128; ys, xs = np.where(op)
    d = {"size": [int(x1 - x0), int(y1 - y0)], "sheet_box": [int(x0), int(y0), int(x1), int(y1)],
         # extreme opaque points: anchor a pointing finger on "top", a pushing palm on "right", etc.
         "tip_top": [int(xs[ys <= ys.min() + 6].mean()), int(ys.min())],
         "tip_bottom": [int(xs[ys >= ys.max() - 6].mean()), int(ys.max())],
         "tip_left": [int(xs.min()), int(ys[xs <= xs.min() + 6].mean())],
         "tip_right": [int(xs.max()), int(ys[xs >= xs.max() - 6].mean())]}
    if nm in screens:
        rgb = p[..., :3].astype(int)
        g = (np.abs(rgb - 200).max(axis=2) < 25) & (rgb.max(axis=2) - rgb.min(axis=2) < 10)
        d["screen"] = largest(nd.binary_opening(g, iterations=4))
    fn = os.path.join(a.out, f"{a.prefix}{nm}.png"); Image.fromarray(p).save(fn)
    info[a.prefix + nm] = d; saved.append(fn)
json.dump(info, open(info_path, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print("saved", len(saved), "->", info_path)
if a.check:
    ims = [Image.open(f) for f in saved]
    sc = 300 / max(i.height for i in ims)
    ims = [i.resize((max(1, int(i.width * sc)), max(1, int(i.height * sc)))) for i in ims]
    c = Image.new("RGBA", (sum(i.width + 10 for i in ims), 300), (255, 0, 255, 255)); x = 0
    for i in ims: c.alpha_composite(i, (x, 0)); x += i.width + 10
    c.save(os.path.join(a.out, f"_check_{a.prefix or os.path.splitext(os.path.basename(a.sheet))[0]}.png")); print("check image written")
