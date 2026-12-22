// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S12 / S13 好处胶囊的两种排法（与 C 组 S14 同一版式）：
//   row  = BENEFIT_PILLS 三颗一排（S13 末态 / S14 首帧）；
//   head = 当前那颗放大到上方居中当段标题（中心 960,190，×1.25），另外两颗缩到左上角（{x:90+k*290, y:40, 270×68}）并退灰。
// 画法沿 S14：BenefitPill 画在 BENEFIT_PILLS 原框里，外面一层平移 + 等比缩放。
import React from 'react';
import { mix } from '../kit/theme';
import { BENEFIT_PILLS } from './handoff';
import { BenefitPill } from './shared';

export type PillPose = { cx: number; cy: number; s: number; dim: number };
export const rowPose = (i: number): PillPose => ({ cx: BENEFIT_PILLS[i].x + BENEFIT_PILLS[i].w / 2, cy: BENEFIT_PILLS[i].y + BENEFIT_PILLS[i].h / 2, s: 1, dim: 0 });
export const headPose = (focus: number, i: number): PillPose => {
  if (i === focus) return { cx: 960, cy: 190, s: 1.25, dim: 0 };
  const k = [0, 1, 2].filter((j) => j !== focus).indexOf(i);
  const w = 270, h = 68;
  return { cx: 90 + k * 290 + w / 2, cy: 40 + h / 2, s: w / BENEFIT_PILLS[i].w, dim: 1 };
};
export const mixPose = (a: PillPose, b: PillPose, v: number): PillPose => ({ cx: mix(a.cx, b.cx, v), cy: mix(a.cy, b.cy, v), s: mix(a.s, b.s, v), dim: mix(a.dim, b.dim, v) });

export function PosedPill({ i, pose, done = 0, pop = 1, opacity = 1 }: { i: number; pose: PillPose; done?: number; pop?: number; opacity?: number }) {
  const b = BENEFIT_PILLS[i];
  return <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', opacity,
    transform: `translate(${pose.cx}px, ${pose.cy}px) scale(${pose.s * pop}) translate(${-(b.x + b.w / 2)}px, ${-(b.y + b.h / 2)}px)` }}>
    <BenefitPill box={b} i={i} done={done} dim={pose.dim} />
  </div>;
}

/** 对比卡（沿 S14 LANE_L / LANE_R）：白卡 + 左上黑胶囊标题 */
export const CARD_L = { x: 110, y: 290, w: 830, h: 590 };
export const CARD_R = { x: 980, y: 290, w: 830, h: 590 };
/** 卡内内容区 */
export const inner = (c: { x: number; y: number; w: number; h: number }) => ({ x: c.x + 40, y: c.y + 120, w: c.w - 80, h: c.h - 210 });
