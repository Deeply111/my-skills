"""抠图：把纯色底上的一样东西（手、实物）抠成透明 PNG，裁到边、长边不超过 900。

  python matte.py <输入图> <输出.png>

用 rembg 的 isnet-general-use 模型。抠完放到深色底上看一眼边缘。
"""
import sys
from PIL import Image
from rembg import remove, new_session

src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
out = remove(im, session=new_session("isnet-general-use"), post_process_mask=True)
a = out.getchannel("A").point(lambda v: 0 if v < 12 else v)
out.putalpha(a)
out = out.crop(a.getbbox())
out.thumbnail((900, 900), Image.LANCZOS)
out.save(dst)
print(dst, out.size)
