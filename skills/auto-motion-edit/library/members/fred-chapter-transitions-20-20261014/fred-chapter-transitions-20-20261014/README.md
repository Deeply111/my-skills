# FredTalk 2.1 章节动画与内容过渡

20 个参数化组件：T12k–T12t 章节过渡；T20i/T20j 可用于开场与交接；其余8条主要用于内容过渡，不默认推荐开场。

运行 npm ci / npm run typecheck / npm run compositions，按 components.json 选择组件。文字、序号、媒体和 cues 从 Props 传入。共享 _shared.ts、kit、字体、品牌层和动作音效一并保留。

个人图片、录屏和每期原片不随源码包分发。需要媒体的默认场景请按 user-media-inputs.json 自备媒体，或替换媒体 Props。新内容检查容量、可读性、动作时序和前后交接。

字体许可在 public/fonts；动作音效沿用 Fred 既有剪映素材集合，不标记为自制。源码使用根 LICENSE，字体与媒体适用各自许可。
