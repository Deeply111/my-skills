// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 118 段间交接几何（两侧 import 同一个常量；跨组交接对象的绘制件在 ep118.tsx 导出）。
// 交接表见 qc/brief.md。坐标为 1920×1080 逻辑舞台。
import { fullscreenVideoWindowGeometry } from './fullscreen-video-window-geometry';
import type { Box } from '../kit/ui';

const g = fullscreenVideoWindowGeometry(1920, 1080);
/** 108 期大播放窗（1800×1013.56，居中）。S05 末 → S06 首、S08、S11 的官方视频都用这个外壳。 */
export const BIG: Box = { x: g.left, y: g.top, w: g.width, h: g.height };

/** S01 末 / S12 首：五张项目卡一排（ProjectTile） */
export const ROW_W = 320, ROW_GAP = 40, ROW_Y = 270;
export const rowTile = (i: number, y = ROW_Y, w = ROW_W, gap = ROW_GAP): Box =>
  ({ x: 960 - (5 * w + 4 * gap) / 2 + i * (w + gap), y, w, h: w * 1.18 });

/** S02 末 / S03 首：“某个软件”应用窗口卡（AppCard）与上锁的源代码卡（LockedSource） */
export const APP_CARD: Box = { x: 180, y: 220, w: 900, h: 615 };
export const SRC_CARD: Box = { x: 1180, y: 290, w: 560, h: 448 };

/** S03 末 / S04 首：Codex 输入框（ckit CodexBox） */
export const CODEX_BOX: Box = { x: 530, y: 540, w: 860, h: 176 };   // v3：真实比例（ckit CODEX_W×CODEX_H）

/** 每个项目段的大号说明胶囊中心（结论、强调） */
export const PILL_C = { cx: 960, cy: 470 };
