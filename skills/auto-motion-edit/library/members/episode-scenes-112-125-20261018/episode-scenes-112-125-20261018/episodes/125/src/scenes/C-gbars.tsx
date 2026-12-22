// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 125 期 G 值柱状图（C 组 S05 建立，D 组 S06 末尾复用同一画法）。
// 动作来源：T14 数字落定（数值从 0 滚到位、settle 无过冲落定）+ DESIGN 2.5“卡片逐张加入每步整组居中”（柱子按 at 依次长出，整组平滑重新居中）。
// 签名稳定，D 组 import：
//   <GBars t={t} box={...} bars={[{ label, value, color?, at, sub? }]} max={3.6} unitSuffix="G" />（可选 valueSize/labelSize/subSize/tickSize，默认见 GBAR_SIZE）
//   推荐 box 约 820–1000 × 720（S05 用 820×720，y=165）。
//   gbarsGeom(t, box, bars, max) → 每根柱当前的几何（cx、top、w、base、grow），用于在柱旁画差距标注。
import React from 'react';
import { S, clamp, p, settle, textWidth } from '../kit/theme';
import { Box, textBase } from '../kit/ui';

export type GBar = { label: string; value: number; color?: string; at: number; sub?: string };
export type GBarGeom = { cx: number; w: number; top: number; base: number; grow: number; shown: number; value: number };

/** 默认字阶（主会话 10-16：柱值 ≥96、主标签 ≥34、副标签 ≥26、刻度 ≥24；柱宽 160–200） */
export const GBAR_SIZE = { value: 110, label: 42, sub: 30, tick: 30, barMax: 200 };
const VAL_H = 140;  // 柱顶数值区
const LAB_H = 124;  // 底部标签区
const TICK_W = 84;  // 左侧刻度字列
const decimalsOf = (v: number) => { const s = String(v); const i = s.indexOf('.'); return i < 0 ? 0 : s.length - i - 1; };

/** 柱子当前几何（随时间：整组居中、柱高生长） */
export function gbarsGeom(t: number, box: Box, bars: GBar[], max = 3.6): GBarGeom[] {
  const n = Math.max(1, bars.length);
  const barW = Math.min(GBAR_SIZE.barMax, (box.w - TICK_W) / (n * 1.75));
  const pitch = barW * 1.75;
  const base = box.y + box.h - LAB_H, plotH = box.h - LAB_H - VAL_H;
  const wts = bars.map((b) => clamp(settle(t, b.at, 0.5)));
  const total = wts.reduce((a, w) => a + w, 0) * pitch;
  let cum = 0;
  return bars.map((b, i) => {
    const cx = box.x + TICK_W + (box.w - TICK_W) / 2 - total / 2 + (cum + wts[i] / 2) * pitch;
    cum += wts[i];
    const grow = p(t, b.at + 0.05, b.at + 0.85);
    return { cx, w: barW, base, top: base - (b.value / max) * plotH * grow, grow, shown: wts[i], value: b.value };
  });
}

export function GBars({ t, box, bars, max = 3.6, unitSuffix = 'G', grid = true, valueSize = GBAR_SIZE.value, labelSize = GBAR_SIZE.label, subSize = GBAR_SIZE.sub, tickSize = GBAR_SIZE.tick }: {
  t: number; box: Box; bars: GBar[]; max?: number; unitSuffix?: string; grid?: boolean;
  valueSize?: number; labelSize?: number; subSize?: number; tickSize?: number;
}) {
  const g = gbarsGeom(t, box, bars, max);
  const base = box.y + box.h - LAB_H, plotH = box.h - LAB_H - VAL_H;
  const anyIn = bars.some((b) => t >= b.at);
  const axisIn = anyIn ? p(t, Math.min(...bars.map((b) => b.at)), Math.min(...bars.map((b) => b.at)) + 0.4) : 0;
  return <div style={{ position: 'absolute', inset: 0, zIndex: 30, pointerEvents: 'none' }}>
    {/* 刻度线：1G、2G、3G（浅灰，退后层） */}
    {grid && Array.from({ length: Math.floor(max) }, (_, k) => k + 1).map((v) => {
      const y = base - (v / max) * plotH;
      return <React.Fragment key={v}>
        <div style={{ position: 'absolute', left: box.x + TICK_W, top: y - 1, width: (box.w - TICK_W) * axisIn, height: 2, background: '#e6e6eb' }} />
        <div style={{ position: 'absolute', left: box.x, top: y - tickSize * 0.6, width: TICK_W - 16, textAlign: 'right', ...textBase(tickSize, 600), color: S.faint, opacity: axisIn }}>{v}{unitSuffix}</div>
      </React.Fragment>;
    })}
    {/* 底线 */}
    <div style={{ position: 'absolute', left: box.x + TICK_W, top: base - 2, width: (box.w - TICK_W) * axisIn, height: 5, borderRadius: 2, background: S.dark }} />
    {bars.map((b, i) => {
      const k = g[i];
      if (t < b.at) return null;
      const d = decimalsOf(b.value);
      const shownV = (k.grow >= 1 ? b.value : b.value * k.grow).toFixed(d);
      const h = Math.max(0, k.base - k.top);
      const vs = Math.min(valueSize, (k.w * 2.1) / Math.max(1, textWidth(b.value.toFixed(d), 1) + textWidth(unitSuffix, 0.6)));
      const lab = clamp(k.shown * 3);
      return <React.Fragment key={i}>
        <div style={{ position: 'absolute', left: k.cx - k.w / 2, top: k.top, width: k.w, height: h, borderRadius: '22px 22px 0 0', background: b.color ?? S.dark,
          boxShadow: '0 18px 30px rgba(0,0,0,0.16)', opacity: lab }} />
        <div style={{ position: 'absolute', left: k.cx - 240, width: 480, top: k.top - vs * 1.22, textAlign: 'center', opacity: lab }}>
          <span style={{ ...textBase(vs, 900), color: S.ink, fontVariantNumeric: 'tabular-nums' }}>{shownV}</span>
          <span style={{ ...textBase(vs * 0.6, 900), color: S.ink, marginLeft: 6 }}>{unitSuffix}</span>
        </div>
        <div style={{ position: 'absolute', left: k.cx - 240, width: 480, top: base + 16, textAlign: 'center', opacity: lab }}>
          <div style={{ ...textBase(labelSize, 900), color: S.ink }}>{b.label}</div>
          {b.sub && <div style={{ ...textBase(subSize, 600), color: S.muted, marginTop: 6 }}>{b.sub}</div>}
        </div>
      </React.Fragment>;
    })}
  </div>;
}
