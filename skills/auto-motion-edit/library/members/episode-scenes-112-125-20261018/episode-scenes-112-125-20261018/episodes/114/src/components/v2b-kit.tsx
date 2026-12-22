// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// v2b（S08–S14）共用：页面镜头（截图/录屏在一个框里推近、框本身可变形）、黑色点击环、黑色标注框、交接常量。
// 只用 kit 的曲线与表面值；黑白描边代替紫框（Fred：不再出现紫色框）。
import React from 'react';
import { Freeze, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { S, clamp, mix, p, quintic, springAt } from '../kit/theme';
import type { Box } from '../kit/ui';
import { Spotlight } from './v2-Spotlight';

/** 108 大播放窗（FullscreenVideoWindow 预设）的 1080 逻辑几何 */
export const WIN: Box = { x: 60, y: 33.222106, w: 1800, h: 1013.555787 };

/** 页面镜头：box=屏幕上的框；(fx,fy)=源像素里位于框中心的点；s=每个源像素在屏幕上的像素数 */
export type View = { box: Box; fx: number; fy: number; s: number; r?: number };
export type ViewKey = { t: number; dur?: number; to: Partial<View>; ease?: 'quintic' | 'p' };

/** 按关键帧插值镜头（同一进度驱动框和相机） */
export function viewAt(t: number, start: View, keys: ViewKey[]): View {
  let cur: View = { r: S.radius, ...start, box: { ...start.box } };
  for (const k of keys) {
    const d = k.dur ?? 0.6;
    const v = k.ease === 'p' ? p(t, k.t, k.t + d) : quintic(t, k.t, k.t + d);
    if (v <= 0) break;
    const from = cur;
    const to: View = { ...from, ...k.to, box: k.to.box ?? from.box };
    cur = {
      box: { x: mix(from.box.x, to.box.x, v), y: mix(from.box.y, to.box.y, v), w: mix(from.box.w, to.box.w, v), h: mix(from.box.h, to.box.h, v) },
      fx: mix(from.fx, to.fx, v), fy: mix(from.fy, to.fy, v), s: mix(from.s, to.s, v), r: mix(from.r ?? S.radius, to.r ?? S.radius, v),
    };
  }
  return cur;
}

/** 源像素 → 屏幕坐标 */
export const toScreen = (v: View, x: number, y: number) => ({ x: v.box.x + v.box.w / 2 + (x - v.fx) * v.s, y: v.box.y + v.box.h / 2 + (y - v.fy) * v.s });

/** 截图/录屏放在框里。children 用源像素坐标（随相机走），stroke 宽度用 1/s 换算。 */
export function PageView({ src, srcW, srcH, view, from = 0, rate = 1, freezeAt, bg = '#fff', shadow = S.shadow, style, children, imgStyle }: {
  src: string; srcW: number; srcH: number; view: View; from?: number; rate?: number; freezeAt?: number; bg?: string; shadow?: string;
  style?: React.CSSProperties; imgStyle?: React.CSSProperties; children?: React.ReactNode;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { box, fx, fy, s } = view;
  const isImage = /\.(png|jpe?g|webp)$/i.test(src);
  const freezeFrame = freezeAt !== undefined ? Math.round(freezeAt * fps) : undefined;
  const media = isImage
    ? <Img src={staticFile(src)} style={{ width: srcW, height: srcH, display: 'block', maxWidth: 'none', ...imgStyle }} />
    : <Freeze frame={freezeFrame ?? 0} active={freezeFrame !== undefined && frame >= freezeFrame}>
        <OffthreadVideo muted src={staticFile(src)} startFrom={Math.round(from * fps)} playbackRate={rate}
          style={{ width: srcW, height: srcH, display: 'block', ...imgStyle }} />
      </Freeze>;
  return <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: view.r ?? S.radius, overflow: 'hidden', background: bg, boxShadow: shadow, ...style }}>
    <div style={{ position: 'absolute', left: box.w / 2 - fx * s, top: box.h / 2 - fy * s, width: srcW, height: srcH, transformOrigin: '0 0', transform: `scale(${s})` }}>
      {media}
      {children}
    </div>
  </div>;
}

/** 强调（源像素，放在 PageView 里）：Fred 2026-10-12 改为局部蒙版聚焦——窗口内其余压暗 0.6，目标保持原亮度、圆角柔边。
 *  名字沿用 MarkBox，调用处不变；color/width 参数已不用。 */
export function MarkBox({ t, at, until, x, y, w, h, s, pad = 10 }: {
  t: number; at: number; until?: number; x: number; y: number; w: number; h: number; s: number; pad?: number; color?: string; width?: number;
}) {
  const e = p(t, at, at + 0.35) * (until !== undefined ? 1 - p(t, until, until + 0.3) : 1);
  return <Spotlight rects={[{ x, y, w, h }]} amount={e} pad={pad / s} radius={14 / s} feather={7 / s} />;
}

/** 点击环：白色 + 软投影（浅底上也看得见；不再用黑色/紫色环） */
export function ClickRingK({ x, y, t, at, dark = false }: { x: number; y: number; t: number; at: number; dark?: boolean }) {
  const v = clamp((t - at) / 0.45);
  if (v <= 0 || v >= 1) return null;
  const r = 18 + 52 * v;
  return <div style={{
    position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r,
    border: `${6 * (1 - v) + 1}px solid #fff`, opacity: 1 - v, zIndex: 790,
    boxShadow: dark ? undefined : '0 2px 10px rgba(0,0,0,0.35), inset 0 0 6px rgba(0,0,0,0.25)',
  }} />;
}

/** 光标路径：按 [{t,x,y}] 用 p() 依次移动 */
export function cursorAt(t: number, pts: { t: number; x: number; y: number; dur?: number }[]) {
  let x = pts[0].x, y = pts[0].y;
  for (let i = 1; i < pts.length; i++) {
    const k = pts[i];
    const v = p(t, k.t - (k.dur ?? 0.45), k.t);
    x = mix(x, k.x, v); y = mix(y, k.y, v);
  }
  return { x, y };
}

/** 先冲过一点再回落（motion-craft §2） */
export const overshoot = (t: number, a: number, rise: number, settle: number, amount: number) =>
  p(t, a, a + rise) * (1 + amount) - amount * ((v: number) => v * v * (3 - 2 * v))(clamp((t - a - rise) / settle));

/** GitHub mark（官方 16×16 路径） */
export const GH_MARK = 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z';

/** 平台风险遮挡（masks json，源归一化坐标；与 RecWindow 同样外扩） */
export type MaskFrame = { x: number; y: number; w: number; h: number; color: string } | null;
export function maskAt(frames: MaskFrame[], n: number): MaskFrame {
  for (const d of [0, -1, 1, -2, 2, -3, 3, -4, 4]) { const m = frames[n + d]; if (m) return m; }
  return null;
}
export function MaskRect({ m, srcW, srcH }: { m: MaskFrame; srcW: number; srcH: number }) {
  if (!m) return null;
  const hx = m.h * srcH / srcW;
  const x = m.x - hx * 0.32, w = m.w + hx * 0.42, y = m.y - m.h * 0.15, h = m.h * 1.3;
  return <div style={{ position: 'absolute', left: x * srcW, top: y * srcH, width: w * srcW, height: h * srcH, background: m.color, borderRadius: 4 }} />;
}

// —— 段间交接常量（S08–S14 内部接缝）——
/** S08 末：推荐句黑框的屏幕位置；S09 首：同一个框长成 GitHub 搜索框 */
export const H_S08_S09: Box = { x: 338, y: 490, w: 1244, h: 100 };
/** S12 末 / S13 首：贯穿全屏的黑线 = 浏览器窗口上边 */
export const H_S12_S13: Box = { x: WIN.x, y: WIN.y, w: WIN.w, h: 12 };
