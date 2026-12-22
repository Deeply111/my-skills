// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// v2c（S15–S21 组）共用小件：镜头 Shot、黑色点击环、可变形录屏板 Plate、GitHub 标志、Codex 图标卡。
// 只依赖 kit，不改 kit。
import React, { CSSProperties } from 'react';
import { Freeze, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { S, clamp, mix, p, quintic, springAt } from '../kit/theme';
import { Box } from '../kit/ui';

export const FPS = 60;
/** 108 大播放窗几何（逻辑舞台） */
export const W0: Box = { x: 60, y: 33.222106, w: 1800, h: 1013.555787 };

/** 段内一个镜头（秒）。layout none，子组件自己的 useCurrentFrame 从 0 起。 */
export function Shot({ from, to, children }: { from: number; to: number; children: React.ReactNode }) {
  const a = Math.round(from * FPS), b = Math.round(to * FPS);
  return <Sequence from={a} durationInFrames={Math.max(1, b - a)} layout="none">{children}</Sequence>;
}

/** 黑/白点击扩散环（替代 kit 紫色环） */
export function Ring({ x, y, t, at, light = false }: { x: number; y: number; t: number; at: number; light?: boolean }) {
  const v = clamp((t - at) / 0.45);
  if (v <= 0 || v >= 1) return null;
  const r = 18 + 52 * v;
  return <div style={{
    position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r,
    border: `${6 * (1 - v) + 1}px solid ${light ? '#fff' : S.ink}`, opacity: 1 - v, zIndex: 790,
  }} />;
}

export type Cam = { t: number; dur?: number; x: number; y: number; z: number };
export function camAt(t: number, start: { x: number; y: number; z: number }, cams: Cam[]) {
  let cur = { ...start };
  for (const k of cams) {
    const v = quintic(t, k.t, k.t + (k.dur ?? 0.6));
    cur = { x: mix(cur.x, k.x, v), y: mix(cur.y, k.y, v), z: mix(cur.z, k.z, v) };
  }
  return cur;
}

/** 录屏板的坐标映射：源像素 → 屏幕（未加外层 transform 时）。 */
export function plateMap(srcW: number, srcH: number, cam: { x: number; y: number; z: number }) {
  const Ww = W0.w, Wh = W0.h;
  const s0 = Math.max(Ww / srcW, Wh / srcH);
  const mw = srcW * s0, mh = srcH * s0;
  const z = Math.max(1, cam.z);
  let tx = Ww / 2 - z * cam.x * mw, ty = Wh / 2 - z * cam.y * mh;
  tx = clamp(tx, Ww - z * mw, 0);
  ty = clamp(ty, Wh - z * mh, 0);
  const k = s0 * z;
  return { s0, z, tx, ty, k, mw, mh, at: (sx: number, sy: number) => ({ x: W0.x + tx + sx * k, y: W0.y + ty + sy * k }) };
}

export type MaskFrame = { x: number; y: number; w: number; h: number; color: string } | null;
export type SrcBox = { x: number; y: number; w: number; h: number };
export type PlateMark = SrcBox & { v: number; pad?: number; fill?: boolean };

/**
 * 可变形录屏板：内容按 108 大窗排版，外层可用 clip（屏幕坐标的可见矩形）和 transform 做“胶囊长成窗口 / 窗口收成卡片”。
 * cam 由调用方算好（camAt）。marks：黑色描边框，v=0..1 为出现进度。
 */
export function Plate({ src, srcW, srcH, cam, from = 0, rate = 1, freezeAt, clip, clipRadius, transform, origin, filter, opacity = 1,
  masks, maskBoxes = [], marks = [], children, tint, volume = 0, shadow = true }: {
  src: string; srcW: number; srcH: number; cam: { x: number; y: number; z: number }; from?: number; rate?: number; freezeAt?: number;
  clip?: Box; clipRadius?: number; transform?: string; origin?: string; filter?: string; opacity?: number;
  masks?: { frames: MaskFrame[] }; maskBoxes?: SrcBox[]; marks?: PlateMark[]; children?: React.ReactNode; tint?: { color: string; a: number };
  volume?: number; shadow?: boolean;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const m = plateMap(srcW, srcH, cam);
  const isImage = /\.(png|jpe?g|webp)$/i.test(src);
  const freezeFrame = freezeAt !== undefined ? Math.round(freezeAt * fps) : undefined;
  const frozen = freezeFrame !== undefined && frame >= freezeFrame;
  const effFrame = frozen ? freezeFrame! : frame;
  const srcFrame = Math.round(from * 60 + effFrame * rate);
  let mask: MaskFrame = null;
  if (masks) for (const d of [0, -1, 1, -2, 2, -3, 3, -4, 4]) { const mm = masks.frames[srcFrame + d]; if (mm) { mask = mm; break; } }

  const media = isImage
    ? <Img src={staticFile(src)} style={{ width: '100%', height: '100%', display: 'block' }} />
    : <Freeze frame={freezeFrame ?? 0} active={frozen}>
      <OffthreadVideo muted={volume === 0} volume={volume} src={staticFile(src)} startFrom={Math.round(from * fps)} playbackRate={rate}
        style={{ width: '100%', height: '100%', display: 'block' }} />
    </Freeze>;

  const c = clip ?? W0;
  const r = clipRadius ?? 24;
  const inset = `inset(${c.y}px ${1920 - (c.x + c.w)}px ${1080 - (c.y + c.h)}px ${c.x}px round ${r}px)`;
  return <div style={{ position: 'absolute', inset: 0, transform, transformOrigin: origin ?? '960px 540px', filter, opacity }}>
    {shadow && <div style={{ position: 'absolute', left: c.x, top: c.y, width: c.w, height: c.h, borderRadius: r, boxShadow: S.shadow, background: '#fff' }} />}
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, clipPath: inset }}>
      <div style={{ position: 'absolute', left: W0.x, top: W0.y, width: W0.w, height: W0.h, overflow: 'hidden', background: '#fff' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: m.mw, height: m.mh, transformOrigin: '0 0', transform: `translate(${m.tx}px, ${m.ty}px) scale(${m.z})` }}>
          {media}
          {mask && (() => {
            const hx = mask.h * srcH / srcW;
            const x = mask.x - hx * 0.32, w = mask.w + hx * 0.42, y = mask.y - mask.h * 0.15, h = mask.h * 1.3;
            return <div style={{ position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%`, background: mask.color, borderRadius: 4 }} />;
          })()}
          {maskBoxes.map((b, i) => <div key={i} style={{ position: 'absolute', left: b.x * m.s0, top: b.y * m.s0, width: b.w * m.s0, height: b.h * m.s0, background: '#fdfdfd', borderRadius: 4 }} />)}
          {(() => {
            // 局部蒙版聚焦（INT02 外观）：整体压暗约 60%，强调区域保持原亮度，边缘柔和圆角；不画框
            const on = marks.filter((b) => b.v > 0);
            const dim = Math.max(0, ...marks.map((b) => clamp(b.v)));
            if (!on.length || dim <= 0) return null;
            const id = `spot-${Math.round(on[0].x)}-${Math.round(on[0].y)}-${on.length}`;
            const fz = 8 / m.z;                                    // 与 v2-Spotlight 一致：pad 10、圆角 14、柔边 8（屏幕像素）
            return <svg width={m.mw} height={m.mh} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
              <defs>
                <filter id={`${id}-f`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={fz} /></filter>
                <mask id={id} maskUnits="userSpaceOnUse" x={-5000} y={-5000} width={m.mw + 10000} height={m.mh + 10000}>
                  <rect x={-5000} y={-5000} width={m.mw + 10000} height={m.mh + 10000} fill="white" />
                  <g filter={`url(#${id}-f)`}>
                    {on.map((b, i) => {
                      const pad = (b.pad ?? 10) / m.k;
                      const e = p(clamp(b.v), 0, 1);
                      const grow = mix(0.92, 1, e);
                      const w = (b.w + pad * 2) * m.s0, h = (b.h + pad * 2) * m.s0;
                      const cx = (b.x + b.w / 2) * m.s0, cy = (b.y + b.h / 2) * m.s0;
                      return <rect key={i} x={cx - w * grow / 2} y={cy - h * grow / 2} width={w * grow} height={h * grow} rx={14 / m.z} fill="black" opacity={clamp(b.v * 2)} />;
                    })}
                  </g>
                </mask>
              </defs>
              <rect x={-5000} y={-5000} width={m.mw + 10000} height={m.mh + 10000} fill="#000" mask={`url(#${id})`} opacity={0.6 * dim} />
            </svg>;
          })()}
        </div>
        {tint && tint.a > 0 && <div style={{ position: 'absolute', inset: 0, background: tint.color, opacity: tint.a }} />}
      </div>
    </div>
    {children}
  </div>;
}

/** 标注框出现进度：at 秒起 0.35 秒到位，until 后 0.25 秒退 */
export const markV = (t: number, at: number, until = 1e9) => (t < at ? 0 : clamp((t - at) / 0.35)) * (1 - clamp((t - until) / 0.25));

/** GitHub Octocat mark（官方 mark 路径） */
export function GitHubMark({ size, color = S.ink, style }: { size: number; color?: string; style?: CSSProperties }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" style={style}>
    <path fill={color} d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
  </svg>;
}

export function Check({ size, color, draw = 1, width = 3.4 }: { size: number; color: string; draw?: number; width?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block' }}>
    <path d="M4 12.5 L9.5 18 L20 6.5" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={26} strokeDashoffset={26 * (1 - clamp(draw))} />
  </svg>;
}

/** 过冲：主曲线先到 1+amount，再回落到 1（motion-craft §2） */
export const overshoot = (t: number, a: number, rise: number, settle: number, amount: number) =>
  p(t, a, a + rise) * (1 + amount) - amount * (() => { const v = clamp((t - a - rise) / settle); return v * v * (3 - 2 * v); })();

/** 文件图标（与 T17c / T09k 同款） */
export function FileIcon({ folder, size, color }: { folder: boolean; size: number; color: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block', flex: 'none' }}>
    {folder
      ? <path d="M2.5 6.2A1.7 1.7 0 0 1 4.2 4.5h4.6l2.1 2.2h8.9a1.7 1.7 0 0 1 1.7 1.7v9.4a1.7 1.7 0 0 1-1.7 1.7H4.2a1.7 1.7 0 0 1-1.7-1.7z" fill={color} />
      : <g fill="none" stroke={color} strokeWidth={1.9} strokeLinejoin="round"><path d="M6 2.8h8.2l4.3 4.3v14.1H6z" /><path d="M14 2.8v4.5h4.5" /></g>}
  </svg>;
}

export const spring1 = springAt;
