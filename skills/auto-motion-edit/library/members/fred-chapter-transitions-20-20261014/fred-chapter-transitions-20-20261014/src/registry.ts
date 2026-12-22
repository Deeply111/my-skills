// 组件登记：id 为 Remotion composition ID；seconds 为默认时长；scene 用 12 个日常场景名；change 是“观众要看懂的变化”。
// component_kit.py new / add 会在 COMPONENTS 末尾追加条目，不要手改格式。
import { FlipClock, flipClockDefaults } from './components/T12k-FlipClock';
import { IrisBadge, irisBadgeDefaults } from './components/T12l-IrisBadge';
import { CubeTurn, cubeTurnDefaults } from './components/T12m-CubeTurn';
import { DeckPull, deckPullDefaults } from './components/T12n-DeckPull';
import { ZoomThrough, zoomThroughDefaults } from './components/T12o-ZoomThrough';
import { Blinds, blindsDefaults } from './components/T12p-Blinds';
import { Decode, decodeDefaults } from './components/T12q-Decode';
import { PillCarousel, pillCarouselDefaults } from './components/T12r-PillCarousel';
import { MergeHalves, mergeHalvesDefaults } from './components/T12s-MergeHalves';
import { SplitScreen, splitScreenDefaults } from './components/T12t-SplitScreen';
import { WindowStack, windowStackDefaults } from './components/T20h-WindowStack';
import { PullBack, pullBackDefaults } from './components/T20i-PullBack';
import { KineticWords, kineticWordsDefaults } from './components/T20j-KineticWords';
import { ScreenRise, screenRiseDefaults } from './components/T20k-ScreenRise';
import { Coverflow, coverflowDefaults } from './components/T20l-Coverflow';
import { PillToWindow, pillToWindowDefaults } from './components/T20m-PillToWindow';
import { AvatarAsk, avatarAskDefaults } from './components/T20n-AvatarAsk';
import { StatSlam, statSlamDefaults } from './components/T20o-StatSlam';
import { TileFlip, tileFlipDefaults } from './components/T20p-TileFlip';
import { TextMask, textMaskDefaults } from './components/T20q-TextMask';
// @imports

export type Entry = { id: string; title: string; scene: string; change: string; seconds: number; component: unknown; defaults: object };
export const COMPONENTS: Entry[] = [
  { id: 'T12k-FlipClock', title: "翻页序号：黑卡数字翻到下一章", scene: '章节与节奏', change: "上一章序号 → 翻页翻到本章序号，章节名接出", seconds: 3, component: FlipClock, defaults: flipClockDefaults },
  { id: 'T12l-IrisBadge', title: "黑圆扩散：黑圆接管画面，序号落定后领出章节名", scene: '章节与节奏', change: "画面被黑圆接管 → 序号落定 → 序号让位领出章节名", seconds: 3, component: IrisBadge, defaults: irisBadgeDefaults },
  { id: 'T12m-CubeTurn', title: "方块翻转：上一章翻面成本章", scene: '章节与节奏', change: "上一章名 → 长条方块向上翻一面 → 本章名", seconds: 3, component: CubeTurn, defaults: cubeTurnDefaults },
  { id: 'T12n-DeckPull', title: "卡叠抽走：顶卡飞走露出本章", scene: '章节与节奏', change: "一叠章节卡 → 顶上一张抽走 → 下一张就是本章", seconds: 3, component: DeckPull, defaults: deckPullDefaults },
  { id: 'T12o-ZoomThrough', title: "穿过序号：镜头钻进数字进入本章", scene: '章节与节奏', change: "巨大序号 → 镜头穿过数字的空心 → 本章标题", seconds: 3, component: ZoomThrough, defaults: zoomThroughDefaults },
  { id: 'T12p-Blinds', title: "百叶黑条：横条依次拼满再拉开", scene: '章节与节奏', change: "黑条依次拼满画面 → 序号和标题在黑底落定 → 黑条依次让开", seconds: 3, component: Blinds, defaults: blindsDefaults },
  { id: 'T12q-Decode', title: "解码定格：乱跳的字逐个锁定成章节名", scene: '章节与节奏', change: "一串乱跳的字 → 从左到右逐字锁定 → 本章名", seconds: 3, component: Decode, defaults: decodeDefaults },
  { id: 'T12r-PillCarousel', title: "胶囊轮播：章节横向滑到正中放大", scene: '章节与节奏', change: "一排章节胶囊 → 横向滑动，本章停在正中放大", seconds: 3, component: PillCarousel, defaults: pillCarouselDefaults },
  { id: 'T12s-MergeHalves', title: "左右合拢：序号和标题从两侧撞成一枚胶囊", scene: '章节与节奏', change: "序号从左、标题从右 → 在中间合成一枚胶囊", seconds: 3, component: MergeHalves, defaults: mergeHalvesDefaults },
  { id: 'T12t-SplitScreen', title: "黑白分屏：左黑序号右白标题", scene: '章节与节奏', change: "画面劈成黑白两半 → 左边序号滚入，右边标题擦出", seconds: 3, component: SplitScreen, defaults: splitScreenDefaults },
  { id: 'T20h-WindowStack', title: "窗口连弹：一串真实窗口叠起，主角留下", scene: '开场与收尾', change: "一串真实界面连续弹出 → 其它被扫开，只留主角和标题", seconds: 4, component: WindowStack, defaults: windowStackDefaults },
  { id: 'T20i-PullBack', title: "细节拉远：从一个吸睛局部拉到全貌", scene: '开场与收尾', change: "一个看不懂的局部 → 拉远成完整界面 → 标题落定", seconds: 4, component: PullBack, defaults: pullBackDefaults },
  { id: 'T20j-KineticWords', title: "黑底快切：三个词连续砸出，合成一句", scene: '开场与收尾', change: "三个关键词逐个砸出 → 收成一句主题胶囊", seconds: 3.6, component: KineticWords, defaults: kineticWordsDefaults },
  { id: 'T20k-ScreenRise', title: "屏幕立起：平躺的画面翻起立正", scene: '开场与收尾', change: "平躺看不清的画面 → 翻起立正、看清正在发生什么 → 标题", seconds: 4, component: ScreenRise, defaults: screenRiseDefaults },
  { id: 'T20l-Coverflow', title: "卡片快扫：作品卡横扫后停在主卡", scene: '开场与收尾', change: "一排作品快速扫过 → 停在主卡、放大成主角", seconds: 4, component: Coverflow, defaults: coverflowDefaults },
  { id: 'T20m-PillToWindow', title: "胶囊变窗：钩子胶囊撑开成播放窗口", scene: '开场与收尾', change: "一枚标题胶囊 → 胶囊撑开成大窗口，里面就是画面", seconds: 4, component: PillToWindow, defaults: pillToWindowDefaults },
  { id: 'T20n-AvatarAsk', title: "头像发问：Fred 冒出来抛出问题", scene: '开场与收尾', change: "Fred 头像冒出 → 气泡问出问题 → 答案胶囊给出本期主题", seconds: 4, component: AvatarAsk, defaults: avatarAskDefaults },
  { id: 'T20o-StatSlam', title: "数字狂跳：一个大数字跳到目标再让位", scene: '开场与收尾', change: "数字从 0 狂跳到目标 → 缩到一边，主题落定", seconds: 3.6, component: StatSlam, defaults: statSlamDefaults },
  { id: 'T20p-TileFlip', title: "方块翻出：黑色方阵逐块翻成一张画面", scene: '开场与收尾', change: "一片黑方块 → 逐块翻面拼出一张真实画面 → 标题", seconds: 4, component: TileFlip, defaults: tileFlipDefaults },
  { id: 'T20q-TextMask', title: "大字透画：标题字里透出画面再展开", scene: '开场与收尾', change: "巨大标题字里透着画面 → 字撑开成满屏画面", seconds: 4, component: TextMask, defaults: textMaskDefaults },
  // @entries
];
