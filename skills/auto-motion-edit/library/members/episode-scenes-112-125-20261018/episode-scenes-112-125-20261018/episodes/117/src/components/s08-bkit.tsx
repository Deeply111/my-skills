// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// B 组（S08–S13）共用小件：终端行渲染（与 shared.tsx TermWindow 同字号/行高/颜色，支持远程提示符和中文回退）、
// 打勾徽章、文件图标（T17c FileTree 的图标）、荧光刷、浅色浏览器窗 + 截图镜头（v2b PageView）、光标点击。
// 只依赖 kit / shared / v2b-kit，不改它们。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, textWidth } from '../kit/theme';
import { Box, Cursor, MacWindow, abs, center, textBase } from '../kit/ui';
import { PROMPT } from './shared';
import { ClickRingK, PageView, View } from './v2b-kit';

/** 等宽字 + 中文回退到 MiSans（Source Code Pro 没有中文字形） */
export const MONO = `"${S.mono}", "${S.body}"`;
export const monoStyle = (size: number, color: string): React.CSSProperties => ({
  fontFamily: MONO, fontWeight: 600, fontSize: size, lineHeight: 1.16, fontSynthesis: 'none', whiteSpace: 'pre', color,
});
export function MonoText({ text, size, color = S.ink, style }: { text: string; size: number; color?: string; style?: React.CSSProperties }) {
  return <span style={{ ...monoStyle(size, color), ...style }}>{text}</span>;
}

// ---------- 终端行（放进 TermWindow 的 children；TermWindow 本身 lines=[]） ----------
export type RLine = { text: string; kind?: 'cmd' | 'out' | 'ok' | 'err' | 'dim'; prompt?: string; opacity?: number; brush?: number };
const TCOLOR: Record<string, string> = { cmd: '#fff', out: '#c9c9cf', ok: '#ffffff', err: '#a3a3ab', dim: '#7c7c84' };
export const termBar = (box: Box) => Math.max(44, Math.min(70, box.h * 0.085));
/** 终端第 r 行的屏幕 y（行顶） */
export const termRowY = (box: Box, r: number, fs = 30) => box.y + termBar(box) + fs * 0.7 + r * fs * 1.42;
export function TermLines({ lines, t, fs = 30, caret = true, scroll = 0 }: { lines: RLine[]; t: number; fs?: number; caret?: boolean; scroll?: number }) {
  const lh = fs * 1.42;
  const blink = Math.floor(t * 2) % 2 === 0;
  return <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', padding: `${fs * 0.7}px ${fs}px` }}>
    <div style={{ transform: `translateY(${-scroll}px)` }}>
      {lines.map((l, i) => {
        const last = i === lines.length - 1;
        const isCmd = l.kind === 'cmd' || l.kind === undefined && l.prompt !== undefined;
        return <div key={i} style={{ ...monoStyle(fs, TCOLOR[l.kind ?? 'out']), lineHeight: `${lh}px`, opacity: l.opacity ?? 1, position: 'relative' }}>
          {l.brush !== undefined && l.brush > 0 && <span style={{ position: 'absolute', left: -8, top: lh * 0.12, height: lh * 0.76, width: `calc(${l.brush * 100}% + 16px)`, maxWidth: textWidth(l.text, fs) * 1.04 + 16, borderRadius: 6, background: 'rgba(214,190,255,0.30)' }} />}
          <span style={{ position: 'relative' }}>
            {isCmd && <span style={{ color: S.accentDark }}>{l.prompt ?? PROMPT} </span>}{l.text}
            {last && caret && <span style={{ display: 'inline-block', width: fs * 0.58, height: fs * 1.05, marginLeft: 4, verticalAlign: 'middle', background: blink ? '#fff' : 'transparent' }} />}
          </span>
        </div>;
      })}
    </div>
  </div>;
}
/** 命令行：从 a 到 b 逐字打出；之前不出现（返回 null） */
export const typedLine = (text: string, t: number, a: number, b: number): string | null => {
  if (t < a) return null;
  const chars = Array.from(text);
  return chars.slice(0, Math.ceil(clamp((t - a) / Math.max(0.01, b - a)) * chars.length)).join('');
};

// ---------- 打勾徽章 ----------
export function TickBadge({ x, y, size = 64, s = 1, dark = false }: { x: number; y: number; size?: number; s?: number; dark?: boolean }) {
  if (s <= 0) return null;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size / 2, background: dark ? S.accentDark : S.accent, ...center, transform: `scale(${s})`, boxShadow: '0 8px 16px rgba(0,0,0,0.18)', zIndex: 30 }}>
    <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke={dark ? S.dark : '#fff'} strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>;
}

// ---------- 文件图标（沿 T17c FileTree） ----------
export function FileIcon({ folder, size, color = S.ink }: { folder: boolean; size: number; color?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block', flex: 'none' }}>
    {folder
      ? <path d="M2.5 6.2A1.7 1.7 0 0 1 4.2 4.5h4.6l2.1 2.2h8.9a1.7 1.7 0 0 1 1.7 1.7v9.4a1.7 1.7 0 0 1-1.7 1.7H4.2a1.7 1.7 0 0 1-1.7-1.7z" fill={color} />
      : <g fill="none" stroke={color} strokeWidth={1.9} strokeLinejoin="round"><path d="M6 2.8h8.2l4.3 4.3v14.1H6z" /><path d="M14 2.8v4.5h4.5" /></g>}
  </svg>;
}

// ---------- 浅色浏览器窗 + 截图镜头 ----------
export const BROWSER_BAR = 52;
/** 浅色窗口里放一张截图；view 的 box 用窗口内容区（屏幕坐标）。children 用源像素坐标。 */
export function ShotWindow({ box, src, srcW, srcH, view, title, children, style, bar = BROWSER_BAR }: {
  box: Box; src: string; srcW: number; srcH: number; view: Omit<View, 'box'>; title?: string; children?: React.ReactNode; style?: React.CSSProperties; bar?: number;
}) {
  const inner: Box = { x: 0, y: 0, w: box.w, h: box.h - bar };
  return <MacWindow box={box} light bar={bar} radius={22} title={title} style={style}>
    <PageView src={src} srcW={srcW} srcH={srcH} view={{ ...view, box: inner, r: 0 }} shadow="none">{children}</PageView>
  </MacWindow>;
}
/** ShotWindow 里源像素点 → 屏幕坐标 */
export const shotToScreen = (box: Box, view: { fx: number; fy: number; s: number }, x: number, y: number, bar = BROWSER_BAR) =>
  ({ x: box.x + box.w / 2 + (x - view.fx) * view.s, y: box.y + bar + (box.h - bar) / 2 + (y - view.fy) * view.s });

// ---------- 光标：kit Cursor，箭头尖在 (x,y) ----------
export function Pointer({ x, y, press = 0, badge }: { x: number; y: number; press?: number; badge?: string }) {
  return <>
    <Cursor x={x - 6} y={y - 4} press={press} />
    {badge && <Img src={staticFile(badge)} style={{ position: 'absolute', left: x + 38, top: y + 48, width: 46, height: 46, borderRadius: 12, background: '#fff', padding: 4, boxShadow: S.shadow, zIndex: 801 }} />}
  </>;
}
export { ClickRingK };
/** 点击按压量（点下瞬间 0→1→0，0.16s） */
export const pressAt = (t: number, at: number) => { const v = clamp((t - at + 0.04) / 0.16); return v > 0 && v < 1 ? Math.sin(Math.PI * v) : 0; };

// ---------- 小黑胶囊（正文字） ----------
export function TagPill({ box, text, size = 36, hl, style }: { box: Box; text: string; size?: number; hl?: string; style?: React.CSSProperties }) {
  const i = hl ? text.indexOf(hl) : -1;
  return <div style={{ ...abs(box), borderRadius: box.h / 2, background: S.dark, boxShadow: S.capsuleShadow, ...center, ...style }}>
    <span style={{ ...textBase(size, 900), color: '#fff' }}>
      {i < 0 ? text : <>{text.slice(0, i)}<span style={{ color: S.accentDark }}>{hl}</span>{text.slice(i + hl!.length)}</>}
    </span>
  </div>;
}
export const pillW = (text: string, size: number) => textWidth(text, size) + size * 1.6;

/** 锐字真言大字（拉丁片段换 MiSans Heavy，沿 T13a DisplayText） */
export function DisplayText({ text, size, color = '#fff', hl }: { text: string; size: number; color?: string; hl?: string }) {
  const i = hl ? text.indexOf(hl) : -1;
  const segs = i < 0 ? [{ s: text, c: color }] : [{ s: text.slice(0, i), c: color }, { s: hl!, c: S.accentDark }, { s: text.slice(i + hl!.length), c: color }];
  return <span style={{ ...textBase(size, 400, S.display), lineHeight: 1 }}>
    {segs.map((g, k) => (g.s.match(/[\u0000-ÿ]+|[^\u0000-ÿ]+/g) ?? []).map((r, j) => /^[\u0000-ÿ]+$/.test(r)
      ? <span key={`${k}-${j}`} style={{ fontFamily: S.body, fontWeight: 900, color: g.c }}>{r}</span>
      : <span key={`${k}-${j}`} style={{ color: g.c }}>{r}</span>))}
  </span>;
}

/** 两个 Box 之间按缩放把一组内容（按 from 排版）变换到 to（等比，居中） */
export const fitTransform = (from: Box, to: Box) => {
  const k = Math.min(to.w / from.w, to.h / from.h);
  const x = to.x + (to.w - from.w * k) / 2 - from.x * k, y = to.y + (to.h - from.h * k) / 2 - from.y * k;
  return `translate(${x}px, ${y}px) scale(${k})`;
};
export const lerpTransform = (from: Box, to: Box, v: number) => {
  const k = mix(1, Math.min(to.w / from.w, to.h / from.h), v);
  const cx = mix(from.x + from.w / 2, to.x + to.w / 2, v), cy = mix(from.y + from.h / 2, to.y + to.h / 2, v);
  return `translate(${cx - (from.x + from.w / 2) * k}px, ${cy - (from.y + from.h / 2) * k}px) scale(${k})`;
};
export const pop = (t: number, a: number, d = 0.35) => p(t, a, a + d);
