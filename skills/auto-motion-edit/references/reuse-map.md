> 改写自 FredTalk fred-remotion-output/references/component-reuse-map.md（MIT）。

# 组件复用能力地图

写代码前用：判断手上这个参考能**直接传参数**、**拿基础件组合**，还是要**复制场景再改**。这里讲的是源码可改造程度，和"用途分类"（[visual-usage.md](visual-usage.md)、`library/INDEX.md` 的分组）是两回事，可以同时用。

库是"可组合基元 + 少数完整参数组件 + 部分可换媒体的场景 + 准确场景快照"的混合体，不是一套统一的设计系统。下面是已经存在的接口。

## 几类复用能力

| 类别 | 真实例子 | 调用时能改什么 | 仍要自己处理 |
| --- | --- | --- | --- |
| 可组合基元 | SoftSurface、TranscriptSelection、BranchFocus、ObjectHandoff、FrostedFocus | 内容、位置、选中项、动作时间、聚焦程度 | 本期构图、字体、容量、字幕避让、整体节奏 |
| 主视频固定外壳 | FullscreenVideoWindow | 真实媒体、入点/速度/声音、局部舞台分辨率、必要的裁切位置 | 固定比例/圆角/阴影照原样；本期关注区域、字幕、进退和接缝 |
| 完整参数组件 | PromptSend | 文案、建议项、字号、宽高、镜头焦点、秒数 cue、主题 | 中文长句和新场景下的可读性与进出场 |
| 生图驱动快切 | NewsKeywordMatchCut（NMC01，见 [library/news-match-cut.md](library/news-match-cut.md)） | 图片、字形框、锚点、统一尺度、压暗、帧时序、音效 cue | 换词要重新准备图并量测 |
| 部分参数化场景 | Clip038；BatchA 里的 Clip014、Clip015、Clip025 等 | 横竖媒体路径或 media 数组 | 原轨迹、固定时间、媒体播放、入口参数传递 |
| 准确场景快照 | HighlighterSweep；第 99 期的 Decisions、Routing | 原样参考；部分只开放时间或背景 | 本期文案、数量、尺寸、cue、相邻交接通常都要改源码 |

这是能力分类，**不是四档画面质量**。准确快照可以是很好的参考；参数很多的组件也一样要看实际画面。

## 1. 可组合基元：能支撑新画面，但不替代设计

源码：`library/public/b5a943538d6e/src/library/ContentMotion.tsx`（同一文件在 `library/public/d6bbd6cb3df7/` 和 `legacy-fix` 的 107-01 源里也有副本）。

- `SoftSurface`：`box` 指定位置和尺寸，`fill/radius/shadow/style` 控制表面，内容由 `children` 给。
- `TranscriptSelection`：接收完整 `lines`、字符范围 `selection` 和字号/颜色，适合在原文里标出准确的一段。
- `WaveformTrack`：接收真实的归一化波形、总时长、播放位置和选区；不会替你生成声音证据。
- `BranchFocus`：接收起点、目标区域、选中项和展开/聚焦时间；节点内容和位置由调用方给。
- `ExpandReturn`、`SlotReplace`、`ObjectHandoff`：区域展开再归位、按 cue 替换内容、对象移动中交接内容。
- `FocusStage`、`FrostedFocus`、`ContentClip`、`ViewportMask`：前后景聚焦、内容裁切、遮罩。

"有分支组件"不等于"本句的分支关系已经设计好"。先定对象、因果、要读的东西和出口，再挑需要的基元。这些基元在官方也没被证明和原参考的完整动态一致；字体、时钟、几何、字幕避让都是调用方的事。

## 2. 完整参数组件：先用现成接口

正例：PromptSend，`library/public/f14691016c16/src/components/snap-prompt-send.tsx`。

- 内容参数：`text/placeholder/chips`，文字都可以换成本期的。
- 几何参数：`width/fieldHeight/fontSize/chipFontSize/radius`；内部 `layoutFor` 会按文字测量和建议项换行重新算面板。
- 时间参数：输入、揭示、镜头切入切出、鼠标接近与点击等都是秒数 cue，按当前 composition 的实际 fps 换算。在我们工程里用 `cue('Sxx', n)` 算出秒数再传进去。
- 字体、主题、强调色、镜头焦点、速度都有接口，不必照描述重写整套输入动画。字体和颜色按 style.md 传（`S.body`、`S.accent` 等）。

默认值来自它的参考画面。换成本期内容后要查：长句、中文字体、建议项为空、数量不同、字幕区域。接口存在不等于新片质量相同。

## 3. 部分参数化：换素材和换动作是两件事

Clip038（`library/public/0c034717ed02/groups/r/faithful/src/Clip038.tsx`）接收 `landscape/portrait`，但容器运动读的是原始逐帧轨迹——它没有因此变成任意时长的媒体接力组件。

BatchA（`library/public/04f37e579e19/src/BatchA.tsx` 等）多段有 `media` 接口；具体镜头的数量、入点、文字和动作限制要按源码核对。

- 原入口 `index.tsx` 里的 `scaleScene` 不透传 props：只给旧 Composition 传 `inputProps` 不会替换内容。我们不直接 import `library/` 里的文件（关卡会拦）：用 `scripts/borrow.py` 把原代码搬进工程 `src/borrowed/` 再改，或把需要的部分复制进本段场景文件重写。
- 共享 `Media` 按后缀识别视频，时长来自素材表，缺省按 5 秒循环且静音。真实录屏要写清有效范围、是否循环、要不要音轨，不能沿用演示假设。
- 改分辨率：保留逻辑画布再等比缩放；改 fps 或口播时长：要重新映射轨迹和事件，不能只改 Composition 配置。

更多这批的具体边界见 [library/remakes-reuse.md](library/remakes-reuse.md)。不要把这一批的接口推定为整库统一接口。

## 4. 场景快照：保留动作关系，再改本期内容

- HighlighterSweep（`library/public/f14691016c16/src/components/talk-highlighter-sweep.tsx`）：固定报告文字、960×540 舞台、30fps 时钟；它的 `hostSrc` 参数并没有用来替换正文。
- 第 99 期 Decisions / Routing（`find.py --label 99-20`、`99-21` 查源码；这两条已归档，查要加 `--all`）：只开放帧数和部分背景，原期的文案、判断数量、位置和切换时刻都是那一期的实例。

这类源适合保留原动作顺序、视觉重心和进出关系后再改。复制到本段场景文件里改，**不要在 `library/` 原文件上直接动**。

## 固定尺寸缩放 ≠ 内容重排

| 情况 | 实际改变 | 本期要查 |
| --- | --- | --- |
| 逻辑舞台等比缩放 | 整体尺寸变，内部比例通常不变 | 画幅合不合适；字幕和台标是否在最终画布层（我们的 `SceneShell`/`Frame` 自动加，不随舞台缩放） |
| 内容重排 | 文案变长、数量变化后重新算宽高、行数、位置 | 阅读顺序、字阶、留白、动作路径是否仍成立 |
| 时钟适配 | 按录音改建立、强调、停稳、退出的时刻 | 过程完整吗、停留够读吗、接缝接住真实末态了吗 |

设计坐标缩放（例如 Shotcraft 的 DesignStage）解决不了"字变多"；只有像 PromptSend `layoutFor` 那样针对自身内容的重排才行。两者不要混为一谈。

## 适配时常要处理的四件事

官方为此写过一个小工具文件，我们没有搬，按下面的意思在场景代码里自己处理：

| 要做的事 | 注意 |
| --- | --- |
| 同一职责共用一套字阶 | 先加载准确字体（`Fonts`）；同一逻辑画布；父层缩放会改变实际字号 |
| 全文里原位高亮某一句 | 用实际字体测量每个字的位置（`textWidth`），高亮条和字在同一个父层里移动 |
| 跨层对准同一个点 | 两层必须在同一父层下；透视/旋转时不能只做平面换算 |
| 素材时间跨段连续 | 记住素材身份和上一段结束时的素材时间，下一段从那里接着播；滚动/镜头状态也要接上 |

## 还没有统一的公共约定

公共代码散落在各来源内部：Snap 组件有自己的主题和动作参数（默认暖白配蓝色，**不是**我们的配色）；Shotcraft、ContentMotion、第 99 期各有自己的时间函数和样式数值，秒数、归一化进度、固定帧、实测轨迹并存——调用前先弄清它用哪种时钟。

我们工程里统一的是 `src/kit`（`S`、`settle`、`p`、`wipe` 等，见 style.md）和 `cue()`。从库里复制来的代码，颜色、字体、曲线一律换成 kit 里的，不把别家的 token 带进来。

## 高频表达的起点

| 高频表达 | 现成起点 | 主要要改的 |
| --- | --- | --- |
| 输入、发送、结果接管 | PromptSend | 本期文案、秒数 cue、输入和结果的交接状态 |
| 对象展开、筛选、分工 | BranchFocus、第 99 期 Decisions / Routing | 节点与关系、选中项、数量、cue、阅读和收束 |
| 媒体轮换、横竖让位、聚焦 | Clip038、ObjectHandoff、FrostedFocus | 媒体身份、有效范围、逻辑画布、进出状态、停留时长 |
| 完整原文阅读、重点推进 | TranscriptSelection、HighlighterSweep | 原文/字符范围、长行布局、聚焦 cue、阅读停留和下一个焦点 |
| 全屏/大窗口播放录屏 | FullscreenVideoWindow（`library/members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/112/src/early/FullscreenVideoWindow.tsx`） | 素材、入点、关注区域、进退场 |
