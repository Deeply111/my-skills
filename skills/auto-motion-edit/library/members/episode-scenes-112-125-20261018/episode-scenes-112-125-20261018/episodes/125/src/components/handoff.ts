// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 125 期段间交接几何（主会话定，各组只 import，不改）。
// 规则：上一段末帧 = 下一段首帧。跨组接缝只用下面三种状态。
import { INSERT_LAST_CARD } from './episode-kit/g4';

export type Box = { x: number; y: number; w: number; h: number };

/** S01 末态：开头的全屏飞行画面收成这张黑色圆角大卡（纯黑 #000、圆角 36、无字）；
 *  S02 首帧从同一张黑卡起 ChapterFlip（ch=1）。几何与固定过渡末帧黑卡一致。 */
export const OPEN_CARD: Box = INSERT_LAST_CARD;
export const OPEN_CARD_RADIUS = 36;

/** 章内/章间“白底 + 章节头”接缝：上一段最后 0.4 秒把内容整体沉出（episode-kit/ep 的 sinkStyle + chap 的 sinkK），
 *  末帧只剩纯白底 + 左上 HeaderStay(ch)；下一段首帧同样只有白底 + HeaderStay(ch)，再开始本段动作或章节过渡。 */
export const SEAM_WHITE_HEADER = {
  S03_S04: 1, // 第一章内：S03 末 / S04 首 = 白底 + 章节头 1
  S05_S06: 2, // S05 末 = 白底 + 章节头 2；S06 首用 ChapterCube(prev 2 → now 3)
  S06_S07: 3, // S06 末 = 白底 + 章节头 3；S07 首用 ChapterZoom(prev 3 → now 4)
  S07_S08: 4, // S07 末 = 白底 + 章节头 4；S08 首用 ChapterMerge(prev 4 → now 5)
} as const;

/** S04 → INSERT：硬切进固定过渡（109 画面自带开场）。S04 末帧不要求特殊状态，但最后 0.3 秒内容别还在半路。
 *  INSERT → S05：S05 首帧必须和 media/insert-last.png 一模一样，ChapterFlip(ch=2, fromBox=INSERT_LAST_CARD)，
 *  insert-last.png 画在最上层（zIndex 72）0.04–0.36 秒原地淡出（照 121 期 A-S02.tsx）。 */
/** 125 期过渡已换成 Fred 新做的 Roadster B-roll（public/insert109/source.mp4，8.0s）。
 *  它的末帧 = media/insert-last-roadster.png（白底 + 深色海报卡）+ 浅底角标 <Brand />。海报卡（深色区域）约在下面这个框内。 */
export const INSERT_CARD: Box = { x: 76, y: 72, w: 1771, h: 943 };
export const INSERT_LAST_IMAGE = 'media/insert-last-roadster.png';
