# 主持人的手

纸面上要用“他的手”做动作（点、指、按）时，从这里取。新建一期时，整个文件夹会跟着模板一起拷进去，路径是 `assets/hands/…`。

| 文件 | 是什么 |
|---|---|
| `hand_src.jpg` | 原图：他本人的手照（2026-12） |
| `hand_point_gen.png` | Codex 生成：伸出食指去点，正上方俯拍，白底 |
| `hand_press_gen.png` | Codex 生成：手掌朝下、五指并拢，正上方俯拍，白底 |
| `hand_point.png` | 抠好的透明底：指尖朝上，手腕在下 |
| `hand_press.png` | 抠好的透明底：指尖朝上，手腕在下 |
| `prompts/` | 生成这两张用的提示词 |

## 用法

- 俯视镜头（2D）里最自然：手从画面下方伸进来，手腕的截断边留在画外。
- 低角度镜头（2.5D）里，平面的手看起来像平躺着，“按下去”的力度出不来。这时换个东西来演（样片里换成了“安稳”纸盒），或者另外生成一张侧面角度的手。
- 平铺在纸上时要翻正（`rotationX: 180`），这时 y 往正方向走是朝画面上方，要从下方伸进来就用负值。

## 要新的姿势

1. 照 `prompts/` 写一份新提示词：只改姿势和角度，保留“同一只手、修长秀气、白底”。
2. 用 hand-drawn-cover 的 `gen_cover.py` 跑 Codex：`--person assets/hands/hand_src.jpg --ratio 3:4 --prompt 新提示词.md --out …_gen.png`。
3. 抠图：`python scripts/matte.py …_gen.png …png`。抠完放到深色底上看一眼手指边缘。
