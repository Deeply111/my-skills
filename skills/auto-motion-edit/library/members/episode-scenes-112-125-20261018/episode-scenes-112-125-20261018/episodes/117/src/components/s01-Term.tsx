// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// A 组（S01–S07）终端小工具：同一个 shared.tsx TermWindow 的行位置换算、整窗缩放（小黑框 ↔ 标准位）、
// 终端里的彩色/中文混排行（T17b TerminalRun 的“敲命令 → 输出一行行出来”写法）、光标、键帽（T09m Keycap 的按下动作）。
import React from 'react';
import { S, clamp, mix, p } from '../kit/theme';
import { Box, center, textBase } from '../kit/ui';
import { TERM_MAIN } from './handoff';

/** A 组终端字号（≥26 可读；S01–S07 同一个值，保证同一个终端） */
export const FS = 34;
export const LH = FS * 1.42;
export const termBar = (b: Box) => Math.max(44, Math.min(70, b.h * 0.085));
/** 第 i 行的顶边（屏幕坐标，未缩放时） */
export const rowY = (b: Box, i: number, fs = FS) => b.y + termBar(b) + fs * 0.7 + i * fs * 1.42;
export const textX = (b: Box, fs = FS) => b.x + fs;
export const MONO_W = 0.6; // Source Code Pro 字宽（em）
export const PROMPT_W = (fs = FS) => 'yeong@MacBook ~ % '.length * MONO_W * fs;

/** 混排字体：等宽英文 + MiSans 中文（终端里中文走系统回退，这里指定 MiSans 600） */
export const MIX = `${S.mono}, ${S.body}`;
export type Seg = { s: string; c?: string; w?: number };
/** TermWindow 的 TLine.text 声明为 string，但按 {l.text} 渲染；彩色行用节点传进去 */
export const rich = (n: React.ReactNode) => n as unknown as string;
/** 按字符数截取的彩色片段（打字机） */
export function Segs({ segs, n = 1e9 }: { segs: Seg[]; n?: number }) {
  let left = n;
  return <span style={{ fontFamily: MIX }}>{segs.map((g, i) => {
    const ch = Array.from(g.s);
    const k = Math.max(0, Math.min(ch.length, left));
    left -= ch.length;
    if (k <= 0) return null;
    return <span key={i} style={{ color: g.c }}>{ch.slice(0, k).join('')}</span>;
  })}</span>;
}
export const segLen = (segs: Seg[]) => segs.reduce((n, g) => n + Array.from(g.s).length, 0);
export const typedN = (len: number, t: number, a: number, b: number) => Math.floor(clamp((t - a) / (b - a)) * len);

/** 整窗变换：TERM_MAIN 画好的窗口，整体缩放 k 并把中心移到 (cx,cy)。字和窗一起缩，像同一个窗口被拖小。 */
export const TC = { x: TERM_MAIN.x + TERM_MAIN.w / 2, y: TERM_MAIN.y + TERM_MAIN.h / 2 };
export type Pose = { cx: number; cy: number; k: number };
export const MAIN_POSE: Pose = { cx: TC.x, cy: TC.y, k: 1 };
export const poseMix = (a: Pose, b: Pose, v: number): Pose => ({ cx: mix(a.cx, b.cx, v), cy: mix(a.cy, b.cy, v), k: mix(a.k, b.k, v) });
export function Posed({ pose, children, style }: { pose: Pose; children: React.ReactNode; style?: React.CSSProperties }) {
  return <div style={{ position: 'absolute', inset: 0, transformOrigin: `${TC.x}px ${TC.y}px`, transform: `translate(${pose.cx - TC.x}px, ${pose.cy - TC.y}px) scale(${pose.k})`, ...style }}>{children}</div>;
}
/** TERM_MAIN 里的点 → 姿态变换后的屏幕点 */
export const posePt = (pose: Pose, x: number, y: number) => ({ x: pose.cx + (x - TC.x) * pose.k, y: pose.cy + (y - TC.y) * pose.k });

/** 光标路径（tip 坐标），按 [{t,x,y}] 依次用 p() 走过去 */
export function cursorPath(t: number, pts: { t: number; x: number; y: number; dur?: number }[]) {
  let x = pts[0].x, y = pts[0].y;
  for (let i = 1; i < pts.length; i++) {
    const k = pts[i];
    const v = p(t, k.t - (k.dur ?? 0.42), k.t);
    x = mix(x, k.x, v); y = mix(y, k.y, v);
  }
  return { x, y };
}
/** kit Cursor 的箭头尖在 (6,4) 处；传 tip 坐标 */
export const tipToCursor = (x: number, y: number) => ({ x: x - 6, y: y - 4 });

// ---------- 键帽（T09m Keycap：白帽、按下沉、帽面翻黑；⌘ 用矢量画） ----------
const CMD = 'M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3';
const inkMix = (v: number) => { const ch = (a: number, b: number) => Math.round(mix(a, b, v)); return `rgb(${ch(255, 0x19)},${ch(255, 0x19)},${ch(255, 0x1c)})`; };
export function KeyCap({ box, label, sub, down = 0, dark = 0, style }: { box: Box; label: string; sub?: string; down?: number; dark?: number; style?: React.CSSProperties }) {
  const H = box.h, DEPTH = H * 0.08, r = H * 0.16;
  const glyph = dark > 0.5 ? '#fff' : S.ink, subC = dark > 0.5 ? '#a3a3ab' : S.muted;
  const gs = H * 0.42;
  return <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: H + DEPTH, ...style }}>
    <div style={{ position: 'absolute', left: 0, top: DEPTH, width: box.w, height: H, borderRadius: r, background: '#d2d2d7', boxShadow: `0 ${mix(22, 8, down) * H / 214}px ${mix(30, 12, down) * H / 214}px rgba(0,0,0,${mix(0.16, 0.1, down)})` }} />
    <div style={{ position: 'absolute', left: 0, top: down * DEPTH * 0.82, width: box.w, height: H, borderRadius: r, background: inkMix(dark) }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: sub ? H * 0.17 : 0, height: sub ? gs : H, ...center }}>
        {label === '⌘'
          ? <svg width={gs} height={gs} viewBox="0 0 24 24" fill="none" stroke={glyph} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round"><path d={CMD} /></svg>
          : <span style={{ ...textBase(label.length > 2 ? H * 0.26 : gs * 0.8, 900), lineHeight: 1, color: glyph }}>{label}</span>}
      </div>
      {sub && <div style={{ position: 'absolute', left: 0, right: 0, bottom: H * 0.12, textAlign: 'center', ...textBase(H * 0.15, 500), color: subC }}>{sub}</div>}
    </div>
  </div>;
}
/** 键帽按下/松开进度：at 按下（0.07s 到底），up 松开（0.2s） */
export const keyDown = (t: number, at: number, up = 1e9) => clamp((t - at) / 0.07) * (1 - p(t, up, up + 0.2));
