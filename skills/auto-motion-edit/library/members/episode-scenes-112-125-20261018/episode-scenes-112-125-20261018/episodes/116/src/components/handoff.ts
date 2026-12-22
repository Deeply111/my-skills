// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 116 段间交接的共享几何：上一段末态 = 下一段首态。两段都 import 同一个常量，不各自手填坐标。
// 跨组接缝（S08→S09、S13→S14）在开写前定死；改了要通知两侧作者，并复查接缝前后 0.5 秒。
// 坐标都是 1920×1080 逻辑舞台。组内接缝的常量由该组作者自己在下面追加（注明哪两段用）。
import type { Box } from '../kit/ui';

/** 章节胶囊：四件事每件开头都是同一颗黑胶囊（居中），内容“第一件 · 优化整体 Skill”等。S07 末四颗并排的胶囊之一放大到这里。 */
export const CHAPTER_PILL: Box = { x: 960 - 1100 / 2, y: 430 - 150 / 2, w: 1100, h: 150 };

/** 四件事的短名（S07 议程、各章节胶囊、S18 打勾清单共用同一套文字） */
export const FOUR = ['优化整体 Skill', '更新大量新组件', '视频本身的效果', 'Codex 也变好'] as const;

/** 跨组 A→B：S08 末 / S09 首——文件树里抬起来的那一行（白卡 + 软阴影，等宽字 “scripts/references.py”，左侧文件图标） */
export const FILE_ROW: Box = { x: 560, y: 300, w: 800, h: 84 };
export const FILE_ROW_TEXT = 'scripts/references.py';

/** 跨组 B→C：S13 末 / S14 首——五个类别标签一排（白底黑字胶囊、软阴影，未选中）。S14 起依次把当前类别变成黑底白字。 */
export const TAB_LABELS = ['对比', '图表', '录屏和交互', '进场和章节', '强调'] as const;
export const TAB_Y = 150;   // 避开右上角标区（x>1540, y<130）
export const TAB_H = 76;
export const TAB_W = [200, 200, 300, 300, 200] as const;
export const TAB_GAP = 28;
export const TABS: Box[] = (() => {
  const total = TAB_W.reduce((a, b) => a + b, 0) + TAB_GAP * (TAB_W.length - 1);
  let x = 960 - total / 2;
  return TAB_W.map((w) => { const b = { x, y: TAB_Y, w, h: TAB_H }; x += w + TAB_GAP; return b; });
})();
/** 类别标签下面的展示区（S14、S15 共用；关键内容不超过 y=900） */
export const SHELF: Box = { x: 120, y: 262, w: 1680, h: 628 };

// —— A 组（S01–S08）组内接缝 ——
/** S01：“Opus 5.5”大黑胶囊（中心 960,470）。S18 想呼应同一颗胶囊时也可以用这个尺寸。 */
export const OPUS_PILL: Box = { x: 960 - 1000 / 2, y: 470 - 220 / 2, w: 1000, h: 220 };   // Fred 10-13：整组垂直中心靠近 470
/** S01 末 / S02 首：大胶囊压扁成的水平黑线（宽不变、高 8、中心 y 不变）；S02 从这条线向下展开成仓库卡 */
export const H_S01_S02_LINE: Box = { x: OPUS_PILL.x, y: OPUS_PILL.y + OPUS_PILL.h / 2 - 4, w: OPUS_PILL.w, h: 8 };
/** S02 末 / S03 首：主页录屏窗（108 大播放窗）整体退后到 0.86，以画面中心缩放；录屏停在源 4.0s 那一帧 */
export const H_S02_S03_SCALE = 0.86;
export const HOME_FREEZE_SRC = 4.0;
/** S03 末 / S04 首：时间胶囊（中心 960,470）。S03 末它放大铺满成黑幕；S04 首黑幕中央按这个胶囊形状开窗 */
export const TIME_CAPSULE: Box = { x: 960 - 1080 / 2, y: 470 - 210 / 2, w: 1080, h: 210 };
/** S04 末 / S05 首：全屏分镜收成的居中圆角卡 = 模型选择器外壳 */
export const H_S04_S05_CARD: Box = { x: 960 - 720 / 2, y: 470 - 405 / 2, w: 720, h: 405 };
/** S05 末 / S06 首：选中的“Opus 5.5”黑行（S05 里的最终位置）。S05 末它放大铺满成黑幕，S06 首黑幕按这个形状开窗 */
export const H_S05_S06_ROW: Box = { x: 624, y: 444, w: 672, h: 108 };
/** S06 末 / S07 首：S07 时间轴第一个节点上方的缩略图卡 */
export const S07_CARDS: Box[] = [0, 1, 2].map((i) => ({ x: 960 + (i - 1) * 570 - 260, y: 226, w: 520, h: 292 }));   // 返修：放大 + 整组（卡、轴 y=610、标签）垂直居中
export const H_S06_S07_CARD: Box = S07_CARDS[0];
/** S07 末 / S08 首：四颗议程胶囊并排（编号 1–4，文字 FOUR） */
export const AGENDA_PILLS: Box[] = [0, 1, 2, 3].map((i) => ({ x: 960 - (4 * 408 + 3 * 24) / 2 + i * (408 + 24), y: 470 - 116 / 2, w: 408, h: 116 }));

// ================= B 组组内接缝（S09–S13，作者追加） =================

/** S09 末 / S10 首：五个检索词黑胶囊 + 下面各自第一名的缩略图卡（同尺寸、顶对齐、等间距）。
 *  卡 = 白卡（软阴影）里上面一张 16:9 缩略图、下面一行“编号 名字”。 */
export const HIT_W = 336;
export const HIT_GAP = 20;
export const HIT_THUMB_H = 189;           // 336×189 = 16:9
export const HIT_CARD_H = HIT_THUMB_H + 64;
export const HIT_PILL_H = 70;
export const HIT_PILL_TOP = 300;          // 胶囊顶边（S09 末态，组整体约以 y≈457 居中）
export const HIT_CARD_TOP = HIT_PILL_TOP + HIT_PILL_H + 18;
export const HIT_X = (i: number) => 960 - (5 * HIT_W + 4 * HIT_GAP) / 2 + i * (HIT_W + HIT_GAP);
export const HIT_CARDS: Box[] = [0, 1, 2, 3, 4].map((i) => ({ x: HIT_X(i), y: HIT_CARD_TOP, w: HIT_W, h: HIT_CARD_H }));

/** S10 末 / S11 首：“现在”的五行名次（白卡行，同尺寸）+ 左侧黑胶囊“现在”+ 下方成片小条（五格）。 */
export const RANK_HDR_W = 180;
export const RANK_ROW_W = 1260;
export const RANK_ROW_H = 122;
export const RANK_ROW_GAP = 12;
export const RANK_X0 = 960 - (RANK_HDR_W + 30 + RANK_ROW_W) / 2;   // 胶囊左边
export const RANK_ROW_X = RANK_X0 + RANK_HDR_W + 30;
export const RANK_TOP_CENTER = 470 - (5 * RANK_ROW_H + 4 * RANK_ROW_GAP) / 2;  // 只有名次表时（中心 y≈470）
export const RANK_TOP_END = 130;                                     // 下面加了成片条之后（S10 末态）
export const rankRow = (i: number, top: number): Box => ({ x: RANK_ROW_X, y: top + i * (RANK_ROW_H + RANK_ROW_GAP), w: RANK_ROW_W, h: RANK_ROW_H });
export const STRIP_W = 160, STRIP_H = 90, STRIP_GAP = 24, STRIP_Y = 806;
export const stripCell = (i: number): Box => ({ x: RANK_ROW_X + (RANK_ROW_W - (5 * STRIP_W + 4 * STRIP_GAP)) / 2 + i * (STRIP_W + STRIP_GAP), y: STRIP_Y, w: STRIP_W, h: STRIP_H });

/** S11 末 / S12 首：被盖了“注意”章的大字页（白卡）+ 压在页底的 T01h 黑胶囊。S12 开头整组压成一条线（y = 页中心）。 */
export const LAZY_PAGE: Box = { x: 960 - 520, y: 150, w: 1040, h: 585 };
export const LAZY_LINE_Y = LAZY_PAGE.y + LAZY_PAGE.h / 2;

/** S12 末 / S13 首：压平的波形卡收成 CHAPTER_PILL，文字“第二件 · 更新大量新组件”（锐字真言，白字）。 */
export const CHAPTER_TEXT_SIZE = 76;

/** S13 末 / S14 首：TABS 标签的文字样式（S13 末态实际画法：白底胶囊 S.shadow，MiSans Heavy 900、36px、#19191c，居中）。 */
export const TAB_FONT_SIZE = 36;
/** S08 末 / S09 首 FILE_ROW 白卡的画法见 src/components/s08-FileRow.tsx（FileRowCard：圆角 24、S.shadow、文件图标 44、Source Code Pro 600 44px 墨色）。S09 首帧直接用它即可严格对上。 */

// —— C 组（S14–S18）组内接缝（几何常量放在各自小件里，两侧 import 同一份；这里登记出处，避免循环引用不在此重导出）——
// S14→S15：“图表”选中 + 四个图表窗。格位 GRID4（s14-Shelf.tsx），窗口与组件时钟 CHART_WINS（s14-Charts.tsx；S15 用 from - segSec('S14') 接上时钟）。
// S15→S16：CHAPTER_PILL + ChapterPill（s15-Chapter.tsx，锐字真言 CHAPTER_TEXT_SIZE 白字）“第三件 · 视频本身的效果”（S15_CHAPTER）。
// S16→S17：同一 ChapterPill，“第四件 · Codex 也变好”（S16_CHAPTER）。
// S17→S18：叠层末态。底座 BASE_FRONT、上层块 blockFront(i)、画法 Stack116（s17-Stack.tsx）；S18 用同一组件、时间全部置于过去，再 merge。
/** INSERT 末 / S08 首：109 过渡动画最后一帧（public/media/insert-last.png）里的大黑卡，按像素量出（x 102–1808, y 90–986，近直角）。S08 开头 0.5s 内收成 CHAPTER_PILL。 */
export const INSERT_LAST_CARD: Box = { x: 102, y: 90, w: 1707, h: 897 };
