> 改写自 FredTalk fred-remotion-output/references/expansion-selected.md（MIT）。

# 新增精选组件（OP / EX / RC / HD）

一批 14 条精选：视频入场、讲解、录屏聚焦、内容交接、作品呈现。后来又有 7 条归档，**当前默认可用 8 条**。注意：OP 组只是"视频/录屏怎么入场"，**不算开头吸睛方案**，不要拿来当整期开场。

| 编号 | 动作 | 原长 | 主用途 | 状态 |
| --- | --- | --- | --- | --- |
| OP03 | 圆形入口展开成视频窗 | 4 秒 | 录屏与视频入场 | 可用 |
| OP09 | 四个画面汇聚成主片 | 4 秒 | 录屏与视频入场 | 可用 |
| OP10 | 鼠标连续擦出主视频 | 4 秒 | 录屏与视频入场 | 可用 |
| RC01 | 真实说明窗局部扩展阅读 | 8 秒 | 录屏聚焦 | 可用 |
| RC02 | 整页镜头推近，再回全貌 | 8 秒 | 录屏聚焦 | 可用 |
| RC04 | 真实段落提起，再归位 | 8 秒 | 录屏聚焦 | 可用 |
| HD02 | 旧片留位，新片接管 | 7 秒 | 内容交接 | 可用 |
| HD03 | 作品墙里抽出一片播放 | 7 秒 | 图片与作品 | 可用 |
| OP02 | 双侧门片揭开新视频 | 4 秒 | 录屏与视频入场 | 归档 |
| OP05 | 问题窗口翻面揭示结果 | 4 秒 | 录屏与视频入场 | 归档 |
| EX05 | 错误顺序重排成正确的动作关系 | 8 秒 | 讲解 | 归档 |
| EX08 | 两组任务展开，完成后合成下一步检查 | 9 秒 | 讲解 | 归档 |
| RC03 | 真实动作与结论连续换焦 | 8 秒 | 录屏聚焦 | 归档 |
| RC05 | 真实长文档纵向跟读 | 8 秒 | 录屏聚焦 | 归档 |

源码：`library/public/expansion-selected-20261007/expansion-selected-20261007/src/`，按组分文件：`OpeningScenes.tsx`（OP02/03/05/09）、`NovelScenes.tsx`（OP10、EX05）、`ExplainScenes.tsx`（EX08）、`RecordingScenes.tsx`（RC01–05）、`HandoffScenes.tsx`（HD02/03），共享件 `shared.tsx`、`FullscreenVideoWindow.tsx`。参数接口见同目录 `README.md`。查单条 `python scripts/find.py --label RC01`，预览 `library/previews/RC01.jpg`；也可 `python scripts/find.py --query "..." --use recording-focus` 在录屏聚焦类里找。

## 适配要点

- 不是所有字段都能随便换：HD 组默认的媒体和排布是固定的；OP09 的副媒体、EX08 的结论也不是换个 `src`/`words` 就全变。按 README 写的接口改，接口外的要在本段代码里自己重写。
- **录屏聚焦的"同源帧暂停"**：原实现在推近阅读时，背景和局部裁片读同一帧录屏并暂停，镜头动作继续；回到全貌后录屏再继续播。可以关掉暂停（原接口 `clock=null`），但那样局部取景框（ROI）会随录屏滚走，必须重新核对放大后的字还读不读得清。
- 主视频播放窗用共享的 `FullscreenVideoWindow`。1920 逻辑舞台只放大一次——我们本身就是 1920×1080，不要再套一层缩放。
- 原片 60fps、字体是 MiSans + 得意黑。我们按 [style.md](../style.md)：标题和大数字换成锐字真言 `S.display`，正文 MiSans `S.body`；时刻按秒换算并改成 `cue('Sxx', n)`。
- 典型用法：读准确源码 → 按新媒体、短句、ROI 改 → 保持真实媒体时钟和这条的核心动作 → 渲出关键帧和一小段动态自己看。旧示例被认可，不等于新内容适配后也合格。
