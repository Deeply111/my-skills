"""Contact sheet of preview stills: python sheet.py <frames_dir> <out.jpg> [--cols 4]
收 t*.png 和 tools/cmp.mjs 出的 r_*.jpg。"""
import glob, os, sys
from PIL import Image, ImageDraw

d, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[sys.argv.index("--cols") + 1]) if "--cols" in sys.argv else 4
fs = sorted(glob.glob(os.path.join(d, "t*.png")) + glob.glob(os.path.join(d, "r_*.jpg")))  # t*.png：remotion still；r_*.jpg：tools/cmp.mjs
W, H = 480, 270
s = Image.new("RGB", (cols * W, ((len(fs) + cols - 1) // cols) * (H + 18)), "white")
dr = ImageDraw.Draw(s)
for i, f in enumerate(fs):
    x, y = (i % cols) * W, (i // cols) * (H + 18)
    s.paste(Image.open(f).convert("RGB").resize((W, H)), (x, y))
    dr.text((x + 4, y + H + 2), os.path.splitext(os.path.basename(f))[0], fill="black")
s.save(out, quality=88)
print(out, len(fs), "frames")
