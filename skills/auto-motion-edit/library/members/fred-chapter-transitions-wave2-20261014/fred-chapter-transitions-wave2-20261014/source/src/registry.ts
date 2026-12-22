// FredTalk 2.5 distribution: fred-chapter-transitions-wave2-20261014
// 组件登记：id 为 Remotion composition ID；seconds 为默认时长；scene 用 12 个日常场景名；change 是“观众要看懂的变化”。
// component_kit.py new / add 会在 COMPONENTS 末尾追加条目，不要手改格式。
import { FillUp, fillUpDefaults } from './components/T12u-FillUp';
import { KeyPress, keyPressDefaults } from './components/T12v-KeyPress';
import { RingProgress, ringProgressDefaults } from './components/T12w-RingProgress';
import { PageTurn, pageTurnDefaults } from './components/T12x-PageTurn';
import { Elevator, elevatorDefaults } from './components/T12z-Elevator';
import { AgendaTick, agendaTickDefaults } from './components/T23a-AgendaTick';
import { NewTab, newTabDefaults } from './components/T23b-NewTab';
import { Notify, notifyDefaults } from './components/T23c-Notify';
import { HorizonLine, horizonLineDefaults } from './components/T23d-HorizonLine';
// @imports

export type Entry = { id: string; title: string; scene: string; change: string; seconds: number; component: unknown; defaults: object };
export const COMPONENTS: Entry[] = [
  { id: 'T12u-FillUp', title: "灌满序号：空心大序号从下往上灌满", scene: '章节与节奏', change: "空心的本章序号 → 从下往上灌满变实心 → 章节名接出", seconds: 3, component: FillUp, defaults: fillUpDefaults },
  { id: 'T12v-KeyPress', title: "按下数字键：一颗键帽按下进入本章", scene: '章节与节奏', change: "一颗写着序号的键帽 → 被按下 → 章节名从键下推出", seconds: 3, component: KeyPress, defaults: keyPressDefaults },
  { id: 'T12w-RingProgress', title: "进度环：圆环走到本章所占的一格", scene: '章节与节奏', change: "进度环停在上一章 → 走到本章这一格 → 环收成徽章领出章节名", seconds: 3, component: RingProgress, defaults: ringProgressDefaults },
  { id: 'T12x-PageTurn', title: "翻书页：上一章整页翻过去", scene: '章节与节奏', change: "上一章那一页 → 像书页一样翻过去 → 背后就是本章", seconds: 3, component: PageTurn, defaults: pageTurnDefaults },
  { id: 'T12z-Elevator', title: "电梯到站：楼层跳到本章，门打开", scene: '章节与节奏', change: "电梯门关着、楼层从上一章跳到本章 → 门向两边打开 → 章节名", seconds: 3, component: Elevator, defaults: elevatorDefaults },
  { id: 'T23a-AgendaTick', title: "目录打勾：上一章勾掉，高亮下移到本章", scene: '章节与节奏', change: "一份章节目录 → 上一章打勾、高亮移到本章 → 推近到本章名", seconds: 3, component: AgendaTick, defaults: agendaTickDefaults },
  { id: 'T23b-NewTab', title: "新开标签页：标签栏里开出本章", scene: '章节与节奏', change: "标签栏 → 新开一个本章标签 → 标签页撑开成本章标题", seconds: 3, component: NewTab, defaults: newTabDefaults },
  { id: 'T23c-Notify', title: "通知弹出：本章像一条通知滑进来再展开", scene: '章节与节奏', change: "一条通知从顶部落下 → 展开成整屏本章标题", seconds: 3, component: Notify, defaults: notifyDefaults },
  { id: 'T23d-HorizonLine', title: "地平线：一条线划开画面，序号升起", scene: '章节与节奏', change: "一条横线划过画面 → 序号从线上升起、章节名从线下落出", seconds: 3, component: HorizonLine, defaults: horizonLineDefaults },
  // @entries
];
