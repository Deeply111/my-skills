// FredTalk 2.5 distribution: fred-recording-8-20261018
// 组件登记：id 为 Remotion composition ID；seconds 为默认时长；scene 用 12 个日常场景名；change 是“观众要看懂的变化”。
// component_kit.py new / add 会在 COMPONENTS 末尾追加条目，不要手改格式。
import { JumpCutMarks, jumpCutMarksDefaults } from './components/T09q-JumpCutMarks';
import { SpeedRamp, speedRampDefaults } from './components/T09r-SpeedRamp';
import { ClickTrail, clickTrailDefaults } from './components/T09s-ClickTrail';
import { DragIntoChat, dragIntoChatDefaults } from './components/T09t-DragIntoChat';
import { PickerSwitch, pickerSwitchDefaults } from './components/T09v-PickerSwitch';
import { ParallelRuns, parallelRunsDefaults } from './components/T09w-ParallelRuns';
import { MentionChip, mentionChipDefaults } from './components/T09z-MentionChip';
import { MinimapJump, minimapJumpDefaults } from './components/T08l-MinimapJump';
// @imports

export type Entry = { id: string; title: string; scene: string; change: string; seconds: number; component: unknown; defaults: object };
export const COMPONENTS: Entry[] = [
  { id: 'T09q-JumpCutMarks', title: "长录屏跳读：时间条标出几处，播放头逐处跳过去", scene: '真实操作录屏', change: "一段很长的真实录屏 → 下沿时间条上落出 3–4 个关键时刻标记，播放头按口播逐个跳过去，每处窗内推近读清再跳下一处", seconds: 7.0, component: JumpCutMarks, defaults: jumpCutMarksDefaults },
  { id: 'T09r-SpeedRamp', title: "录屏变速：原速 → 快进 → 回原速看结果", scene: '真实操作录屏', change: "真实录屏原速播放 → 角落速度读数从 1× 拉到 8×（画面真的快进、进度条飞走）→ 到结果前回 1×，结果处推近", seconds: 6.0, component: SpeedRamp, defaults: speedRampDefaults },
  { id: 'T09s-ClickTrail', title: "点击足迹：每次点击留下序号，最后连成一条路径回看", scene: '真实操作录屏', change: "在真实界面上的几次点击 → 每次点下的位置留下黑色序号点，全部做完后镜头拉回全貌，序号点按顺序连成一条路径，“就点了这几下”", seconds: 6.0, component: ClickTrail, defaults: clickTrailDefaults },
  { id: 'T09t-DragIntoChat', title: "拖文件进对话框：从文件夹拖进去，落成附件", scene: '真实操作录屏', change: "Finder 窗口里的文件 → 光标按住拖出（文件缩略图跟手、带半透明重影），对话框出现落点高亮，松手后变成框内附件条，计数 +1", seconds: 5.0, component: DragIntoChat, defaults: dragIntoChatDefaults },
  { id: 'T09v-PickerSwitch', title: "下拉切换：选择器展开，选中一项，标签改写", scene: '真实操作录屏', change: "输入框/面板上的选择器（模型、模式）→ 展开成选项列表，光标落到目标项，列表收起，原位标签逐字改写成新选项", seconds: 4.0, component: PickerSwitch, defaults: pickerSwitchDefaults },
  { id: 'T09w-ParallelRuns', title: "一个变多个：同一窗口复制成几份同时跑", scene: '真实操作录屏', change: "一个正在跑任务的窗口 → 分裂成 3–4 个同尺寸小窗，各自进度独立推进、先后完成打勾 → 全部完成后收回一个窗口", seconds: 6.0, component: ParallelRuns, defaults: parallelRunsDefaults },
  { id: 'T09z-MentionChip', title: "@ 引用：输入 @，联想列表弹出，选中后变成框内标签", scene: '输入与对话', change: "输入框里打出 @ → 联想列表弹出（技能/文件），选中一项后它缩成框内的一枚标签，后面继续打字", seconds: 4.0, component: MentionChip, defaults: mentionChipDefaults },
  { id: 'T08l-MinimapJump', title: "长页小地图：侧边缩略条标位置，一跳到下一处", scene: '截图/网页/文档聚焦', change: "一张很长的页面 → 右侧出现整页缩略条和当前视窗框，口播讲到哪一处，视窗框在缩略条上跳过去、主画面同步跳到并停读", seconds: 6.0, component: MinimapJump, defaults: minimapJumpDefaults },
  // @entries
];
