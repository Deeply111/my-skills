import sys, os
REF = os.environ.get('REF', '../分析/seg')  # 参考片按段抽好的帧：<REF>/<段>_NN.jpg
from PIL import Image
sid, n = sys.argv[1], int(sys.argv[2])
W, H = 480, 270
im = Image.new('RGB', (4 * W, ((n + 1) // 2) * H), 'white')
for k in range(n):
    a = Image.open(f'{REF}/{sid}_{k:02d}.jpg').resize((W, H)); b = Image.open(f'out/cmp/{sid}/r_{k:02d}.jpg').resize((W, H))
    x, y = (k % 2) * 2 * W, (k // 2) * H
    im.paste(a, (x, y)); im.paste(b, (x + W, y))
im.save(f'out/cmp/{sid}.jpg', quality=80); print('out/cmp/%s.jpg' % sid)
