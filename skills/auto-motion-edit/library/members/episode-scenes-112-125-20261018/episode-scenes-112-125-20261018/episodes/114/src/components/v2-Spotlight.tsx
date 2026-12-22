// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// v2 共用：局部蒙版聚焦（Fred 2026-10-12：“不要用黑框，可以用类似局部蒙版”）。
// 外观沿 INT02 NewsSpotlightFocus（interaction-components-20261007/NewsFocus.tsx）：
//   整体压暗（黑色半透明，默认 0.6），强调区域保持原亮度，圆角 + 柔和边缘；可与相机推近同时使用。
// 坐标用调用方所在的坐标系（屏幕 1920×1080 或 PageView 内的源像素），pad/radius/feather 以同一坐标系的像素计；
// 放在可裁切的容器里（如 PageView 窗口）时，压暗只作用在该容器内。
import React from 'react';

export type SpotRect = { x: number; y: number; w: number; h: number };

export function Spotlight({ rects, amount, dim = 0.6, pad = 10, radius = 14, feather = 8, id }: {
  rects: SpotRect[];      // 要保持原亮度的区域（可多处）
  amount: number;         // 0–1：压暗程度的进度（调用方用 p()/q() 算好）
  dim?: number;           // 压暗不透明度（0.55–0.65）
  pad?: number; radius?: number; feather?: number;
  id?: string;            // 同一画面多处使用时给不同 id
}) {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const mid = id ?? `spot-${uid}`;
  if (amount <= 0.001 || rects.length === 0) return null;
  const big = 100000;
  return <svg width={1} height={1} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' }}>
    <defs>
      <filter id={`${mid}-f`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={feather} /></filter>
      <mask id={`${mid}-m`} maskUnits="userSpaceOnUse" x={-big} y={-big} width={big * 2} height={big * 2}>
        <rect x={-big} y={-big} width={big * 2} height={big * 2} fill="white" />
        <g filter={`url(#${mid}-f)`}>
          {rects.map((r, i) => <rect key={i} x={r.x - pad} y={r.y - pad} width={r.w + pad * 2} height={r.h + pad * 2} rx={radius} fill="black" />)}
        </g>
      </mask>
    </defs>
    <rect x={-big} y={-big} width={big * 2} height={big * 2} fill="#000" opacity={dim * Math.min(1, amount)} mask={`url(#${mid}-m)`} />
  </svg>;
}
