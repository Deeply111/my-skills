#!/usr/bin/env python3
"""暗调木质封面：把标题排到不含字的底图上（真字体，不让生图模型写字）。

  python typeset.py --bg 底图.png --out 封面_v1_3x4.png --title 提示词要怎么写 --top 2027年 --sub 把AI当成能干的新同事 --layout left
  --layout left / right：竖排大标题在左 / 右；top：横排在上方
"""
import argparse, os, re, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

MAIN, SOFT = (236, 228, 212), (186, 174, 154)          # 暖白、旧纸灰
FONTS = [r"C:/Windows/Fonts/NotoSerifSC-VF.ttf", "/System/Library/Fonts/Supplemental/Songti.ttc",
         "/usr/share/fonts/opentype/noto/NotoSerifCJK-Black.ttc"]


def font(path, size, weight):
    f = ImageFont.truetype(path, round(size))
    try:
        f.set_variation_by_axes([weight])
    except OSError:                                     # 不是可变字体，就用它本身的字重
        pass
    return f


def cells(t):
    """英文、数字连写成一格，其余一字一格。"""
    return re.findall(r"[A-Za-z0-9.+-]+|\S", t)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--bg", required=True); p.add_argument("--out", required=True)
    p.add_argument("--title", required=True); p.add_argument("--top", default=""); p.add_argument("--sub", default="")
    p.add_argument("--layout", choices=["left", "right", "top"], default="left")
    p.add_argument("--font", help="粗宋体文件；默认找本机的思源宋体")
    p.add_argument("--size", type=float, help="大标题字号（像素），默认按画面算")
    p.add_argument("--lift", type=float, default=0.80, help="提亮：1 不变，越小越亮")
    a = p.parse_args()
    if os.path.exists(a.out):
        sys.exit(f"{a.out} 已存在，换个版本号（不覆盖）")
    fp = a.font or next((f for f in FONTS if os.path.exists(f)), None)
    if not fp:
        sys.exit("没找到粗宋体，用 --font 指定（如 Noto Serif SC Black）")
    im = Image.open(a.bg).convert("RGB").point([round(255 * (i / 255) ** a.lift) for i in range(256)] * 3)
    W, H = im.size; u = min(W, H) / 1086                # 以 3:4 竖版的宽 1086 为 1
    L = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    t = cells(a.title)
    if a.layout == "top":
        x0, x1, y = 72 * u, W - 72 * u, 84 * u
        size = a.size or min(132 * u, (x1 - x0) / len(t) * .98)
        if a.top:
            d.text((x0, y), a.top, font=font(fp, 66 * u, 600), fill=SOFT); y += 88 * u
        f = font(fp, size, 900); w = [d.textlength(k, font=f) for k in t]
        gap = min(size * .12, (x1 - x0 - sum(w)) / max(1, len(t) - 1)); x = x0
        for k, q in zip(t, w):
            d.text((x, y), k, font=f, fill=MAIN); x += q + gap
        if a.sub:
            d.text((x0, y + size * 1.36), a.sub, font=font(fp, 42 * u, 600), fill=SOFT)
    else:
        y = 82 * u; side = 1 if a.layout == "left" else -1
        cx = 145 * u if side > 0 else W - 161 * u
        if a.top:
            d.text((cx, y), a.top, font=font(fp, 62 * u, 600), fill=SOFT, anchor="ma"); y += 98 * u
        size = a.size or min(144 * u, (H * .88 - y) / len(t) / 1.03); step = size * 1.03
        f, g = font(fp, size, 900), font(fp, 38 * u, 600)
        for i, k in enumerate(t):
            d.text((cx, y + step * (i + .5)), k, font=f, fill=MAIN, anchor="mm")
        for i, k in enumerate(cells(a.sub)):
            d.text((cx + side * (size / 2 + 51 * u), y + 6 * u + 50 * u * (i + .5)), k, font=g, fill=SOFT, anchor="mm")
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    sh.putalpha(L.getchannel("A").filter(ImageFilter.GaussianBlur(14 * u)).point(lambda v: int(v * .6)))
    Image.alpha_composite(Image.alpha_composite(im.convert("RGBA"), sh), L).convert("RGB").save(a.out)
    print("已排好", a.out)


if __name__ == "__main__":
    main()
