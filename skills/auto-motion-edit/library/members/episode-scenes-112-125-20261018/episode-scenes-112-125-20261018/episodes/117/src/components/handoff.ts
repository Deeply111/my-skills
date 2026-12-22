// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 117 段间交接的共享几何：上一段末态 = 下一段首态，两段 import 同一个常量（1920×1080 逻辑舞台）。
// 跨组接缝（A→B：S07→S08，B→C：S13→S14）由主会话定，改动先报告。组内接缝由各组作者追加常量并注明两段。
import type { Box } from '../kit/ui';

/** 全片主终端窗口的“标准位”（S01–S03、S06、S07 等终端停稳时的大窗位置；画法用 shared.tsx 的 TermWindow） */
export const TERM_MAIN: Box = { x: 260, y: 150, w: 1400, h: 720 };

/** INSERT 末帧（109 过渡最后一帧：白底大黑卡）→ S04 首帧接管的黑卡；已按 public/media/insert-last.png 实测（黑卡外框约 105–1808 × 90–985） */
export const INSERT_LAST_CARD: Box = { x: 105, y: 90, w: 1703, h: 895 };

/** 三件事卡（S07 建立 → S08 / S09 依次展开）。A 组 S07 末态：三张卡一排，第 1 张已打勾，第 2 张正要被选中；B 组 S08 首帧完全相同。画法：shared.tsx UseCard */
export const USE_CARDS: Box[] = [0, 1, 2].map((i) => ({ x: 180 + i * 540, y: 300, w: 480, h: 330 }));
export const USE_CARD_TEXT = ['装工具', '跑项目', '连远程电脑'] as const;

/** 三个好处胶囊（S12 建立 → S13 / S14 依次点亮）。B 组 S13 末态：三颗胶囊一排在顶部，第 1、2 颗打勾，第 3 颗未选中；C 组 S14 首帧完全相同。画法：shared.tsx BenefitPill */
export const BENEFIT_PILLS: Box[] = [0, 1, 2].map((i) => ({ x: 270 + i * 470, y: 120, w: 440, h: 110 }));
export const BENEFIT_TEXT = ['轻，而且快', '只有命令行', '节约 Token'] as const;

// —— C 组组内接缝（S14–S19，C 组作者追加）——
/** S14 末：右侧 Codex 监控卡（Token 表爆表）在此位置变黑并铺满成黑幕；S15 首：BrollSlot 从同一位置开窗 */
export const H_S14_S15: Box = { x: 1150, y: 290, w: 660, h: 590 };
/** S15 末：人物动画收成终端卡（卡里是 116 真实渲染输出）；S16 首：同一张卡（s16-Steps 的 RenderCard） */
export const H_S15_S16: Box = { x: 160, y: 200, w: 1100, h: 620 };

// —— A 组组内接缝（S04→S05、S05→S06）——
/** S04 末 / S05 首：问题黑胶囊“终端到底是什么？”的形状；S04 末尾它铺满成黑幕，S05 BrollSlot 从这个形状开窗 */
export const H_S04_PILL: Box = { x: 260, y: 322, w: 1400, h: 296 };
/** S05 末 / S06 首：人物动画全屏收成的卡（卡里换成 Mac 桌面）；S06 再把它扩到全屏 */
export const H_S05_MAC: Box = { x: 320, y: 150, w: 1280, h: 720 };
