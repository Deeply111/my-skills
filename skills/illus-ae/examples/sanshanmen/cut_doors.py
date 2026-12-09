# 抠图：白底素材 -> 透明 PNG；门再拆成「门框+门洞内部」和「门板」
import json, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
D = "D:/claude项目/口播/三扇门/三工具对比/illus/"
UP = 2  # upscale so the sprites stay sharp when zoomed

def cutout(path):
    im = Image.open(D + path).convert("RGB")
    im = im.resize((im.width * UP, im.height * UP), Image.LANCZOS)
    a = np.asarray(im).astype(int)
    white = (a.min(axis=2) > 232) & (a.max(axis=2) - a.min(axis=2) < 18)
    lab, _ = nd.label(white)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    alpha = (~bg).astype(np.uint8) * 255
    al = Image.fromarray(alpha).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    rgba = im.copy(); rgba.putalpha(al)
    return rgba, ~bg

def pieces(mask, grow=25, minpx=4000):
    lab, n = nd.label(nd.binary_dilation(mask, iterations=grow))
    out = []
    for s in nd.find_objects(lab):
        ys, xs = s
        if (ys.stop - ys.start) * (xs.stop - xs.start) < minpx: continue
        out.append((xs.start, ys.start, xs.stop, ys.stop))
    return sorted(out)

info = {}
# ---- doors ----
rgba, fg = cutout("doors.png")
arr = np.asarray(rgba).copy()
for i, (x0, y0, x1, y1) in enumerate(pieces(fg)):
    pad = 4; x0, y0, x1, y1 = max(x0 - pad, 0), max(y0 - pad, 0), x1 + pad, y1 + pad
    door = arr[y0:y1, x0:x1].copy()
    rgb = door[..., :3].astype(int)
    # panel = low blue channel (red/gold/black paint), frame = light wood (high blue)
    pm = (rgb[..., 2] < 95) & (door[..., 3] > 0)
    pm = nd.binary_opening(pm, iterations=3)
    lab, _ = nd.label(pm); big = np.argmax(np.bincount(lab.ravel())[1:]) + 1
    ys, xs = np.where(lab == big)
    px0, px1, py0, py1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    panel = door[py0:py1, px0:px1].copy()
    Image.fromarray(panel).save(D + f"cut_panel{i}.png")
    # frame with a dark warm interior where the panel was (vertical gradient + inner shadow)
    fr = door.copy(); h, w = py1 - py0, px1 - px0
    yy = np.linspace(0, 1, h)[:, None]; xx = np.linspace(-1, 1, w)[None, :]
    base = np.array([58, 38, 26]); top = np.array([30, 20, 15])
    col = (top * (1 - yy[..., None]) + base * yy[..., None]) * (1 - 0.35 * np.abs(xx)[..., None] ** 2)
    fr[py0:py1, px0:px1, :3] = col.astype(np.uint8); fr[py0:py1, px0:px1, 3] = 255
    Image.fromarray(fr).save(D + f"cut_frame{i}.png")
    info[f"door{i}"] = {"box": [x0, y0, x1, y1], "panel": [int(px0), int(py0), int(px1), int(py1)], "size": [x1 - x0, y1 - y0]}
# ---- props ----
rgba, fg = cutout("props.png")
arr = np.asarray(rgba)
names = ["pile_s", "pile_m", "pile_l", "coin", "cursor"]
ps = pieces(fg, grow=40)
print("props pieces", len(ps))
for nm, (x0, y0, x1, y1) in zip(names, ps):
    Image.fromarray(arr[max(y0 - 4, 0):y1 + 4, max(x0 - 4, 0):x1 + 4]).save(D + f"cut_{nm}.png")
    info[nm] = [x0, y0, x1, y1]
# ---- background: find the screen rectangle ----
bg = np.asarray(Image.open(D + "bg.png").convert("RGB")).astype(int)
scr = (np.abs(bg - np.array([236, 230, 218])).sum(axis=2) < 30)
lab, _ = nd.label(scr); big = np.argmax(np.bincount(lab.ravel())[1:]) + 1
ys, xs = np.where(lab == big)
info["screen"] = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
info["bg_size"] = [1672, 941]
json.dump(info, open(D + "cut_info.json", "w"), indent=1)
print(json.dumps(info))
