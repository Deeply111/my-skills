// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 115 期段间交接几何（1920×1080 逻辑舞台）。上一段末态 = 下一段首态，两侧 import 同一个常量；改了要通知两侧并复查接缝前后 0.5 秒。
import type { Box } from '../kit/ui';

// ---- S01 末 / S02 首：4 叠物料（每叠 = 主图 + 详情图 + 视频卡斜放成一叠），下面挂国家胶囊 ----
export const COUNTRIES = ['美国站', '德国站', '法国站', '日本站'] as const;
/** 四叠物料对应的语言（与 COUNTRIES 同序）；fr/jp 的卖点图、细节图为 ChatGPT 按英文原图本地化（只换文字），白底主图与场景图无文字、沿用英文版 */
export const LANGS = ['us', 'de', 'fr', 'jp'] as const;
export const STACK_W = 300, STACK_H = 300;
export const STACKS: Box[] = [0, 1, 2, 3].map((i) => ({ x: 960 - (4 * STACK_W + 3 * 90) / 2 + i * (STACK_W + 90), y: 300, w: STACK_W, h: STACK_H }));
export const STACK_TAG_Y = 700;   // 国家胶囊中心 y

// ---- 画布卡位（S02 建立，S05/S06/S11 沿用；同一张图全片同一身份） ----
export const CARD = 300, CARD_GAP = 30;
/** 两行 4 张 + 右侧竖版视频卡的整体布局；shift=0 两行居中，shift=1 让出右侧给视频卡 */
export const VIDEO_CARD = { w: 372, h: 661 };
export const rowBox = (row: 0 | 1, i: number, shift = 0): Box => {
  const rowW = 4 * CARD + 3 * CARD_GAP;
  const groupW = rowW + 60 + VIDEO_CARD.w;
  const left = 960 - rowW / 2 + shift * ((rowW - groupW) / 2);
  return { x: left + i * (CARD + CARD_GAP), y: row === 0 ? 205 : 205 + CARD + 61, w: CARD, h: CARD };
};
export const videoCardBox = (): Box => {
  const rowW = 4 * CARD + 3 * CARD_GAP, groupW = rowW + 60 + VIDEO_CARD.w;
  return { x: 960 - groupW / 2 + rowW + 60, y: 205, w: VIDEO_CARD.w, h: VIDEO_CARD.h };
};
export const EN = ['us-white', 'us-sell', 'us-detail', 'us-scene'] as const;
export const DE = ['de-white', 'de-sell', 'de-detail', 'de-scene'] as const;
export const FK = ['fk-main', 'fk-sell', 'fk-detail', 'fk-scene'] as const;
export const img = (k: string) => `media/${k}.jpg`;

// ---- S02 末 / S03 首：3 分钟计时圆盘 + 一行大字“给我 3 分钟，从头带你做一遍”（v4 品牌意见：不露品牌名，名片已删） ----
export const TIMER = { cx: 960, cy: 380, r: 165 };
export const TIMER_TEXT = { cx: 960, cy: 655, size: 66 };

// ---- S03 末 / S04 首：聊天气泡（链接卡 + “照着这个，帮我做一套美国站的”），中心对准录屏首页输入框 ----
export const BUBBLE: Box = { x: 530, y: 560, w: 860, h: 150 };

// ---- S07 末 / VID / S08 首：竖版播放窗（居中） ----
export const PLAYER: Box = { x: 960 - 540 / 2, y: 36, w: 540, h: 960 };

// ---- S06 末 / S07 首：淘宝中文长图卡（688×2064）放在右侧竖卡位里，居中 ----
export const TB_CARD: Box = (() => { const v = videoCardBox(); const w = v.h * 688 / 2064; return { x: v.x + (v.w - w) / 2, y: v.y, w, h: v.h }; })();
