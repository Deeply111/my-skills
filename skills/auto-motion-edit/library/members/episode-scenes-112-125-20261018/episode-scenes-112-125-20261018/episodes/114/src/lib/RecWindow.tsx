// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 录屏/截图在 108 大播放窗里播放：窗内推近（相机）、平台风险词遮挡框、可选口播标注框。
// 外壳 = FullscreenVideoWindow（本期副本，content 插槽）；本文件只负责窗内内容层。
import React from 'react';
import { Freeze, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { FullscreenVideoWindow } from '../components/FullscreenVideoWindow';
import { fullscreenVideoWindowGeometry } from '../components/fullscreen-video-window-geometry';
import { S, clamp, mix, quintic, springAt, p } from '../kit/theme';

export type MaskFrame = { x: number; y: number; w: number; h: number; color: string } | null;
export type MaskData = { frames: MaskFrame[] };
/** 相机关键帧：从上一状态在 [t, t+dur] 内移到 (x,y,z)。x,y 为源画面归一化焦点，z 为放大倍数。 */
export type Cam = { t: number; dur?: number; x: number; y: number; z: number };
/** 标注框：源像素坐标，at 秒出现。 */
export type Mark = { at: number; until?: number; x: number; y: number; w: number; h: number };

export type RecWindowProps = {
  src: string;                 // public 下路径
  srcW: number; srcH: number;  // 源像素尺寸（遮挡框和标注按它换算）
  from?: number;               // 源入点（秒）
  rate?: number;               // 播放速度
  freezeAt?: number;           // 本镜头第几秒起停在当前源帧（真实播放之后的停留）
  cams?: Cam[];
  start?: { x: number; y: number; z: number };
  masks?: MaskData;            // 逐源帧遮挡框（60fps）
  marks?: Mark[];
  fit?: 'cover' | 'width';     // width：长图按宽铺满，靠相机滚动
};

const W0 = fullscreenVideoWindowGeometry(1920, 1080);

export function camAt(t: number, start: { x: number; y: number; z: number }, cams: Cam[]) {
  let cur = { ...start };
  for (const k of cams) {
    const v = quintic(t, k.t, k.t + (k.dur ?? 1.2));
    cur = { x: mix(cur.x, k.x, v), y: mix(cur.y, k.y, v), z: mix(cur.z, k.z, v) };
  }
  return cur;
}

export function RecWindow({ src, srcW, srcH, from = 0, rate = 1, freezeAt, cams = [], start, masks, marks = [], fit = 'cover' }: RecWindowProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const Ww = W0.width, Wh = W0.height;
  const s0 = fit === 'width' ? Ww / srcW : Math.max(Ww / srcW, Wh / srcH);
  const mw = srcW * s0, mh = srcH * s0;
  const c = camAt(t, start ?? { x: 0.5, y: 0.5, z: 1 }, cams);
  const z = Math.max(1, c.z);
  let tx = Ww / 2 - z * c.x * mw, ty = Wh / 2 - z * c.y * mh;
  tx = z * mw >= Ww ? clamp(tx, Ww - z * mw, 0) : (Ww - z * mw) / 2;
  ty = z * mh >= Wh ? clamp(ty, Wh - z * mh, 0) : (Wh - z * mh) / 2;

  const isImage = /\.(png|jpe?g|webp)$/i.test(src);
  const freezeFrame = freezeAt !== undefined ? Math.round(freezeAt * fps) : undefined;
  const frozen = freezeFrame !== undefined && frame >= freezeFrame;
  const effFrame = frozen ? freezeFrame! : frame;
  const srcFrame = Math.round(from * 60 + effFrame * rate * (60 / fps));

  let mask: MaskFrame = null;
  if (masks) {
    for (const d of [0, -1, 1, -2, 2, -3, 3, -4, 4]) {   // 前后 4 帧内有框就沿用，盖住进出场的过渡帧
      const m = masks.frames[srcFrame + d];
      if (m) { mask = m; break; }
    }
  }

  const media = isImage
    ? <Img src={staticFile(src)} style={{ width: '100%', height: '100%', display: 'block' }} />
    : <Freeze frame={freezeFrame ?? 0} active={frozen}>
        <OffthreadVideo muted src={staticFile(src)} startFrom={Math.round(from * fps)} playbackRate={rate}
          style={{ width: '100%', height: '100%', display: 'block' }} />
      </Freeze>;

  const content = <div style={{ position: 'absolute', left: 0, top: 0, width: mw, height: mh, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${z})` }}>
    {media}
    {mask && (() => {
      // 检测框向左多扩 0.32 个框高（盖住标签前的橙色 ! 图标），上下各扩 0.15
      const hx = mask.h * srcH / srcW;
      const x = mask.x - hx * 0.32, w = mask.w + hx * 0.42, y = mask.y - mask.h * 0.15, h = mask.h * 1.3;
      return <div style={{ position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%`, background: mask.color, borderRadius: 4 }} />;
    })()}
    {marks.map((m, i) => {
      const v = springAt(t, m.at, 0.6);
      const out = m.until !== undefined ? p(t, m.until, m.until + 0.3) : 0;
      if (t < m.at || out >= 1) return null;
      const pad = 10 / s0;
      return <div key={i} style={{
        position: 'absolute', left: (m.x - pad) * s0, top: (m.y - pad) * s0, width: (m.w + pad * 2) * s0, height: (m.h + pad * 2) * s0,
        border: `${5 / z}px solid ${S.accent}`, borderRadius: 14 / Math.sqrt(z), opacity: clamp((t - m.at) / 0.12) * (1 - out),
        transform: `scale(${mix(1.25, 1, clamp(v))})`, transformOrigin: 'center', boxShadow: '0 6px 18px rgba(133,84,232,0.25)',
      }} />;
    })}
  </div>;
  return <FullscreenVideoWindow src={staticFile(src)} content={content} />;
}
