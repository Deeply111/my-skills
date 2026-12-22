> 改写自 FredTalk fred-remotion-output/references/fred-recording-components-20261018.md（MIT）。

# 录屏与界面操作组件 8 条（参数化）

补录屏类场景新做的一批，逐条和 CAM01–05、INT03、T09l 这些已有录屏组件逐帧对标后通过。源码在 `library/members/fred-recording-8-20261018/fred-recording-8-20261018/source/src/components/`；预览 `library/previews/<编号>.jpg`；单条详情 `python scripts/find.py --label T09t`，按用途找可加 `--use recording-focus`。

| 编号 | 用途与动作 | 主要可编辑内容 |
| --- | --- | --- |
| T09q-JumpCutMarks | 长录屏跳读：下沿时间条落出 3–4 个关键时刻，播放头逐处跳过去，每处窗内推近读清 | 录屏、各标记时刻与说明、推近区域、cues |
| T09r-SpeedRamp | 录屏变速：原速 → 角落读数拉到 8× 真快进 → 结果前回 1× 并推近 | 录屏、变速区间与倍率、结果推近区域 |
| T09s-ClickTrail | 点击足迹：每次点击留下黑色序号点，最后拉回全貌连成路径 | 截图、点击坐标、结论短句 |
| T09t-DragIntoChat | 拖文件进对话框：Finder 里的文件被拖出、跟手，落成框内附件条 | 文件列表与缩略图、对话框截图、附件数 |
| T09v-PickerSwitch | 下拉切换：选择器展开，光标选中，原位标签逐字改写 | 选择器截图、选项列表、目标项 |
| T09w-ParallelRuns | 一个变多个：任务窗口分裂成 3–4 个小窗各自推进、先后完成，再收回一个 | 窗口内容、各窗进度节奏 |
| T09z-MentionChip | @ 引用：输入 @ 弹出联想列表，选中后缩成框内标签，继续打字 | 输入框文字、联想项（技能/文件）、选中项 |
| T08l-MinimapJump | 长页小地图：右侧整页缩略条和视窗框，讲到哪一处就跳过去停读 | 长图、各处位置与说明 |

## 改写要点

- 读组件源码，在本期场景文件里重写，用模板 `src/kit`（kit v2：`cues`、进出场 `Handoff`）；时刻用 `cue('Sxx', n)`。
- 换截图或录屏后，坐标类参数（点击位置、推近区域、长图各处位置）要按新素材重新标。
- 新内容先出静帧，检查主体面积、字号 ≥36px 可读、不溢出画面、不压右上角台标和底部字幕条。
- 原作工程是 60fps，认可的预览是 1080p30；时长按秒算，不按帧数照搬。我们的模板是 30fps。

同批做到一半的 T09u、T09y、T10e、T10f、T16c 没有完成，本库未收。
