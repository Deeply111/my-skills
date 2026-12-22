// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// v2c 组段间交接几何（S16→S17、S19→S20 共用）
import { textWidth } from '../kit/theme';

/** S16 末 / S17 首：身份大胶囊（锐字真言） */
export const ROLE = { size: 170, cy: 450 };
export const roleH = () => ROLE.size * 1.86;
export const roleW = (s: string) => Math.max(roleH() * 1.5, textWidth(s, ROLE.size) + ROLE.size * 1.5);

/** S19 末 / S20 首：三张等大的深色文件卡（屏幕坐标） */
export const TRIO_END = (() => {
  const w = 440, h = 440 * 500 / 760, gap = 60;
  const x0 = 960 - (w * 3 + gap * 2) / 2;
  // 按卡片序号（README / LICENSE / .gitignore）给位置：README 左、.gitignore 中（最后讲的留在中间）、LICENSE 右
  return [0, 2, 1].map((slot) => ({ x: x0 + slot * (w + gap), y: 470 - h / 2, w, h }));
})();
/** S20 末 / S21 首：一条黑线 */
export const LINE = { x: 210, y: 440, w: 1500, h: 10 };
export const TRIO_NAMES = ['README.md', 'LICENSE', '.gitignore'];
