"""肤色和轻磨皮。颜色是整条片子共用的一张 LUT，所以不会忽明忽暗；磨皮只动皮肤色，不动五官。"""
import cv2, numpy as np

def ss(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def lab_of(bgr): return cv2.cvtColor(np.clip(bgr, 0, 1).astype('f4'), cv2.COLOR_BGR2LAB)

def skin(lab):
    L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    return ss(a, 5, 10) * ss(b, 4, 10) * ss(L, 28, 45) * (1 - ss(a, 24, 32))

def grade(bgr, p):
    """bgr 0..1 → 0..1。p: e 亮度倍数，ka/kb 皮肤红、黄的增减。"""
    lab = lab_of(bgr * np.array([1.035, .995, .985], 'f4')); L = lab[..., 0] / 100 * p['e']
    lab[..., 0] = L * 100; s = skin(lab)
    L = L + .16 * L * np.clip(1 - L, 0, 1) ** 1.15 * ss(L, .12, .45)                       # 提中间调，暗部不动
    k = .80; L = np.where(L > k, k + (1 - k) * .92 * (1 - np.exp(-(L - k) / (1 - k) / .92)), L)  # 高光软着陆
    lab[..., 0] = L * 100
    lab[..., 1] = lab[..., 1] * (1 + p['ka'] * s) - .2
    lab[..., 2] = lab[..., 2] * (1 + p['kb'] * s) - 1.2
    return np.clip(cv2.cvtColor(lab.astype('f4'), cv2.COLOR_LAB2BGR), 0, 1)

def smooth(u8, amt):
    """保边磨皮：小图上算差值，只在皮肤处加回原图。"""
    h, w = u8.shape[:2]
    q = cv2.resize(u8, (w // 2, h // 2), interpolation=cv2.INTER_AREA)
    t = cv2.resize(q, (w // 8, h // 8), interpolation=cv2.INTER_AREA)
    m = cv2.GaussianBlur(skin(lab_of(t.astype('f4') / 255)).astype('f4'), (0, 0), 1)
    m = cv2.resize(m, (w // 2, h // 2), interpolation=cv2.INTER_LINEAR) * amt
    d = cv2.subtract(cv2.bilateralFilter(q, 9, 22, 7), q, dtype=cv2.CV_32F)
    d = cv2.add(cv2.multiply(d, cv2.merge([m, m, m])), (128.,) * 4, dtype=cv2.CV_8U)          # 差值存成 8 位，放大和相加都快
    return cv2.addWeighted(u8, 1, cv2.resize(d, (w, h), interpolation=cv2.INTER_LINEAR), 1, -128)

def hlg_to_sdr(rgb, gain=1.):
    """iPhone HDR（HLG / BT.2020）→ 普通画面。rgb 0..1。203 尼特当作普通画面的白，往上软压，不硬切。
    gain 在压之前调曝光：脸亮的时候先降下来再压，脸上的明暗层次才留得住。"""
    a, b, c = .17883277, .28466892, .55991073
    x = np.where(rgb <= .5, rgb ** 2 / 3, (np.exp((rgb - c) / a) + b) / 12)
    Y = (x @ np.array([.2627, .6780, .0593]))[..., None]
    x = x * np.maximum(Y, 1e-6) ** .2 * 1000 / 203 * gain
    x = np.clip(x @ np.array([[1.6605, -.5876, -.0728], [-.1246, 1.1329, -.0083], [-.0182, -.1006, 1.1187]]).T, 0, None)
    m = np.maximum(x.max(-1, keepdims=True), 1e-6); k = .55
    x = x * np.where(m > k, k + (1 - k) * (1 - np.exp(-(m - k) / (1 - k))), m) / m
    return np.clip(x, 0, 1) ** (1 / 2.4)

def write_lut(path, fn, n=49):
    """fn 收发 RGB 0..1。"""
    g = np.linspace(0, 1, n); b, gg, r = np.meshgrid(g, g, g, indexing='ij')
    o = fn(np.stack([r, gg, b], -1).reshape(-1, 3))
    with open(path, 'w') as f:
        f.write(f'LUT_3D_SIZE {n}\n'); f.writelines('%.6f %.6f %.6f\n' % tuple(v) for v in o)

def grade_lut(path, p): write_lut(path, lambda x: grade(x[None, :, ::-1].astype('f4'), p)[0][:, ::-1])

def face_px(frames):
    """各帧里最大一块皮肤的像素（bgr 0..1），用来量脸。"""
    P = []
    for u in frames:
        x = u.astype('f4') / 255; l = lab_of(x)
        m = ((l[..., 1] > 10) & (l[..., 0] > 40) & (l[..., 2] > 4) & (l[..., 1] < 32)).astype('u1')
        n, lb, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), 'u1')))
        if n > 1:
            i = 1 + int(st[1:, 4].argmax())
            if st[i, 4] > .01 * m.size: P.append(x[lb == i])
    return np.concatenate(P) if P else np.zeros((0, 3), 'f4')

def stats(px):
    l = lab_of(px[None])[0]; l = l[l[:, 0] > 48]; L = l[:, 0]
    g = l[(L > np.percentile(L, 40)) & (L < np.percentile(L, 90))]
    return dict(L50=float(np.median(L)), L95=float(np.percentile(L, 95)), L99=float(np.percentile(L, 99)), a=float(np.median(g[:, 1])), b=float(np.median(g[:, 2])))

def fit(px, base):
    """自动对齐基准肤色；调幅有上限，超过就说明光线差太多，要人看。"""
    px = px[::max(1, len(px) // 60000)]; p = dict(e=1., ka=0., kb=0.)
    for _ in range(14):
        s = stats(grade(px[None], p)[0])
        dL = min(base['L50'] - s['L50'], base['L95_max'] - s['L95'])   # 亮度对齐，但先保证不过曝
        p['e'] = float(np.clip(p['e'] * (1 + .8 * dL / 70), .75, 1.35))
        p['ka'] = float(np.clip(p['ka'] + .7 * (base['a'] - s['a']) / 18, -.35, .35))
        p['kb'] = float(np.clip(p['kb'] + .7 * (base['b'] - s['b']) / 18, -.45, .35))
    return p, stats(grade(px[None], p)[0])

def fit_hlg(raw, target):
    """找曝光倍数，让转换后脸的亮度中位到 target。raw：几帧 HLG 的 RGB 0..1（小图）。"""
    g, best = 1., 1.
    for _ in range(9):
        X = [(hlg_to_sdr(x, g)[..., ::-1] * 255).astype('u1') for x in raw]; px = face_px(X)
        if len(px) < 500: g *= .75; continue
        best = g; g = float(np.clip(g * np.exp((target - stats(px)['L50']) / 28), .15, 2.5))
    return best
