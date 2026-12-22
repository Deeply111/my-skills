// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 114 v2 · S01–S07 共用小件（v2a 前缀，只给 S01–S07 用）。全部按 kit 值：黑白为主，不画紫框。
import React, { CSSProperties } from 'react';
import { Img, staticFile } from 'remotion';
import { S, accentOn, clamp, mix, p, q } from '../kit/theme';
import { Box, abs, textBase } from '../kit/ui';

/** 主曲线先到 1+amount，再用 smoothstep 回落到 1（motion-craft §2） */
export const overshoot = (t: number, a: number, rise: number, settle: number, amount: number) =>
  p(t, a, a + rise) * (1 + amount) - amount * q(t, a + rise, a + rise + settle);

/** 锐字真言估宽：大写 0.68、其他拉丁 0.6、中文 1 */
export const dUnits = (s: string) => Array.from(s).reduce((w, ch) => w + (/[A-Z]/.test(ch) ? 0.68 : /[\u0000-ÿ]/.test(ch) ? 0.6 : 1), 0);

/** 锐字真言只用于中文；拉丁与符号换 MiSans Heavy（同字号同基线）。hl 染深底紫（黑胶囊上）。 */
export function DisplayText({ text, size, color = '#fff', hl, hlColor }: { text: string; size: number; color?: string; hl?: string; hlColor?: string }) {
  const i = hl ? text.indexOf(hl) : -1;
  const segs = i < 0 ? [{ s: text, c: color }] : [{ s: text.slice(0, i), c: color }, { s: hl!, c: hlColor ?? accentOn(true) }, { s: text.slice(i + hl!.length), c: color }];
  return <span style={{ ...textBase(size, 400, S.display), lineHeight: 1 }}>
    {segs.map((g, k) => (g.s.match(/[\u0000-ÿ]+|[^\u0000-ÿ]+/g) ?? []).map((r, j) => /^[\u0000-ÿ]+$/.test(r)
      ? <span key={`${k}-${j}`} style={{ fontFamily: S.body, fontWeight: 900, color: g.c }}>{r}</span>
      : <span key={`${k}-${j}`} style={{ color: g.c }}>{r}</span>))}
  </span>;
}

/** GitHub 官方 mark（octicon mark-github），单色 */
export function GitHubMark({ size, color = S.ink, style }: { size: number; color?: string; style?: CSSProperties }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" style={style}>
    <path fill={color} d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
  </svg>;
}

/** 主视频窗几何（108 v9 大播放窗）：1800×1013.56 @ (60, 33.22) */
export const WIN: Box = { x: 60, y: 33.222106, w: 1800, h: 1013.555787 };
export const BAR = 58;   // 浏览器标题栏高

/** 浅色浏览器窗：kit MacWindow light 的同一套值（栏 #f4f4f6、三点、白体、软阴影），地址栏写网址。 */
export function Browser({ box, url, radius = 24, barOpacity = 1, children, style }: {
  box: Box; url?: string; radius?: number; barOpacity?: number; children?: React.ReactNode; style?: CSSProperties;
}) {
  const dot = 15;
  return <div style={{ ...abs(box), borderRadius: radius, overflow: 'hidden', background: '#fff', boxShadow: S.shadow, ...style }}>
    <div style={{ position: 'absolute', left: 0, top: BAR, right: 0, bottom: 0, overflow: 'hidden' }}>{children}</div>
    <div style={{ position: 'absolute', left: 0, top: 0, right: 0, height: BAR, background: '#f4f4f6', opacity: barOpacity, display: 'flex', alignItems: 'center', gap: dot, paddingLeft: 30 }}>
      {['#c9c9ce', '#d6d6da', '#e2e2e5'].map((c) => <span key={c} style={{ width: dot, height: dot, borderRadius: dot, background: c }} />)}
      {url && <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', height: 36, padding: '0 28px', borderRadius: 18, background: '#fff', display: 'flex', alignItems: 'center', ...textBase(22, 500), color: S.muted }}>{url}</div>}
    </div>
  </div>;
}

/** 长截图平面上的镜头：fx, fy 为源图像素焦点，z 为在“铺满宽度”基础上的放大倍数；自动夹在页面边界内。 */
export type PageCam = { fx: number; fy: number; z: number };
export function pageTransform(cam: PageCam, vw: number, vh: number, srcW: number, srcH: number) {
  const s = (vw / srcW) * Math.max(1, cam.z);
  let tx = vw / 2 - cam.fx * s, ty = vh / 2 - cam.fy * s;
  tx = clamp(tx, vw - srcW * s, 0);
  ty = clamp(ty, vh - srcH * s, 0);
  return { s, tx, ty };
}
/** 源图像素框 → 视口坐标 */
export const toView = (b: Box, tr: { s: number; tx: number; ty: number }): Box => ({ x: tr.tx + b.x * tr.s, y: tr.ty + b.y * tr.s, w: b.w * tr.s, h: b.h * tr.s });

export function PagePlane({ src, srcW, srcH, cam, vw, vh, children }: {
  src: string; srcW: number; srcH: number; cam: PageCam; vw: number; vh: number; children?: (tr: { s: number; tx: number; ty: number }) => React.ReactNode;
}) {
  const tr = pageTransform(cam, vw, vh, srcW, srcH);
  return <div style={{ position: 'absolute', left: 0, top: 0, width: vw, height: vh, overflow: 'hidden', background: '#fff' }}>
    <Img src={staticFile(src)} style={{ position: 'absolute', left: 0, top: 0, width: srcW, height: srcH, transformOrigin: '0 0', transform: `translate(${tr.tx}px, ${tr.ty}px) scale(${tr.s})` }} />
    {children?.(tr)}
  </div>;
}

/** 黑色描边框（画上时从 1.12 收到 1，不挡内容：框在目标外 pad） */
export function InkFrame({ box, t, at, until, pad = 12, width = 5, color = S.ink }: { box: Box; t: number; at: number; until?: number; pad?: number; width?: number; color?: string }) {
  const e = p(t, at, at + 0.35);
  const out = until !== undefined ? q(t, until, until + 0.25) : 0;
  if (e <= 0 || out >= 1) return null;
  return <div style={{
    position: 'absolute', left: box.x - pad, top: box.y - pad, width: box.w + pad * 2, height: box.h + pad * 2, boxSizing: 'border-box',
    border: `${width}px solid ${color}`, borderRadius: 12, opacity: clamp(e * 3) * (1 - out), transform: `scale(${mix(1.12, 1, e)})`, transformOrigin: 'center',
    boxShadow: '0 6px 16px rgba(0,0,0,0.12)',
  }} />;
}

/** 黑色标签胶囊（MiSans Heavy），用横向擦出出现 */
export function TagPill({ x, y, text, size = 40, t, at, until, anchor = 'left', light = false }: { x: number; y: number; text: string; size?: number; t: number; at: number; until?: number; anchor?: 'left' | 'right' | 'center'; light?: boolean }) {
  const e = p(t, at, at + 0.4);
  const out = until !== undefined ? q(t, until, until + 0.25) : 0;
  if (e <= 0 || out >= 1) return null;
  const h = Math.round(size * 1.8);
  const w = Array.from(text).reduce((a, ch) => a + (/[\u0000-ÿ]/.test(ch) ? 0.6 : 1), 0) * size + size * 1.3;
  const left = anchor === 'left' ? x : anchor === 'right' ? x - w : x - w / 2;
  const clip = anchor === 'left' ? `inset(0 ${100 * (1 - e)}% 0 0 round ${h / 2}px)` : anchor === 'right' ? `inset(0 0 0 ${100 * (1 - e)}% round ${h / 2}px)` : `inset(0 ${50 * (1 - e)}% 0 ${50 * (1 - e)}% round ${h / 2}px)`;
  return <div style={{ position: 'absolute', left, top: y - h / 2, width: w, height: h, borderRadius: h / 2, background: light ? '#fff' : S.dark, boxShadow: S.capsuleShadow, clipPath: clip, opacity: 1 - out, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
    <span style={{ ...textBase(size, 900), color: light ? S.ink : '#fff' }}>{text}</span>
  </div>;
}

/** 放大镜（搜索框里的功能图标，单色线条） */
export function SearchIcon({ size, color = S.ink }: { size: number; color?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round">
    <circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" />
  </svg>;
}

/** S06 末 / S07 首的搜索框：白底、四角同一圆角、软阴影；左放大镜，右文字。宽度由调用方按内容给。 */
export const SEARCH_R = 30;
export function SearchShell({ box, children, iconOpacity = 1, style }: { box: Box; children?: React.ReactNode; iconOpacity?: number; style?: CSSProperties }) {
  const h = box.h;
  return <div style={{ ...abs(box), borderRadius: SEARCH_R * (h / 150), background: '#fff', boxShadow: S.shadow, overflow: 'hidden', ...style }}>
    <div style={{ position: 'absolute', left: h * 0.36, top: h * 0.29, opacity: iconOpacity }}><SearchIcon size={h * 0.42} /></div>
    {children}
  </div>;
}
