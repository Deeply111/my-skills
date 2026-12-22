// Helix3D：素材沿一条上升的螺旋排开，相机绕着螺旋一边转一边升，逐张停到"当前这张"前面。
// 适合时间线、一步步往上走的过程、历史沿革。当前卡清晰，其余按远近虚化；螺旋上有一串小点连起来，看得出是同一条线。
// 底层 space3d（真透视 + 景深 + 雾化）。参考：library N004 胶片带的"停到主片"节奏、X023 按离焦点距离虚化。
import React from 'react';
import { S, clamp } from '../kit/theme';
import { useT } from '../kit/ui';
import { Space3D, Item3D, MediaCard, Vignette, lookAt, keys, V3 } from './space3d';

export type HelixItem = { src: string; label?: string; video?: boolean };

export type Helix3DProps = {
  items: HelixItem[];
  at?: number[];        // 每张成为"当前"的时刻（秒）；不给就从 0.6 秒起每 step 秒一张
  step?: number;
  move?: number;        // 从一张移到下一张用的秒数
  radius?: number;      // 螺旋半径
  rise?: number;        // 相邻两张的高度差
  turn?: number;        // 相邻两张绕轴转过的角度（弧度）
  cardW?: number; cardH?: number;
  aperture?: number;
  dark?: boolean;
  t?: number;
};

export function Helix3D({ items, at, step = 1.8, move = 0.9, radius = 950, rise = 360, turn = 0.5, cardW = 620, cardH = 400,
  aperture = 1, dark = false, t: tProp }: Helix3DProps) {
  const tNow = useT();
  const t = tProp ?? tNow;
  const n = items.length;
  const times = at ?? items.map((_, i) => 0.6 + i * step);
  // 当前位置（连续值）：在 times[i] 之前 move 秒开始移，times[i] 到位
  const k: [number, number][] = [[0, 0]];
  times.forEach((ti, i) => { if (i > 0) k.push([ti - move, i - 1], [ti, i]); });
  const a = keys(t, k) + 0.04 * Math.sin(t * 1.3);           // 停住时也有一点呼吸
  const posOf = (i: number): V3 => [radius * Math.sin(i * turn), -i * rise, radius * Math.cos(i * turn)];
  const phi = a * turn - 0.06 + 0.05 * Math.sin(t * 0.7);    // 相机正对当前卡外侧：当前卡最近最大，前一张落到左下、后面的沿螺旋往右上退
  const dist = 1180;
  const ca = posOf(a);
  const camPos: V3 = [(radius + dist) * Math.sin(phi), ca[1] + 90, (radius + dist) * Math.cos(phi)];
  const nx = posOf(a + 0.9);
  const target: V3 = [ca[0] * 0.72 + nx[0] * 0.28, ca[1] * 0.72 + nx[1] * 0.28, ca[2] * 0.72 + nx[2] * 0.28];   // 对准当前卡和下一张之间，当前卡落在画面偏左
  const cam = lookAt(camPos, target, 1500);
  const focus = Math.hypot(camPos[0] - ca[0], camPos[1] - ca[1], camPos[2] - ca[2]);

  const list: Item3D[] = [];
  // 螺旋上的小点：从第一张下方一点到最后一张上方一点
  for (let u = -0.6; u <= n - 0.4; u += 0.12) {
    const p = posOf(u);
    const lit = u <= a + 0.02;
    list.push({ key: `d${u.toFixed(2)}`, pos: [p[0], p[1] + cardH / 2 + 60, p[2]], rot: [0, u * turn, 0], w: 18, h: 18,
      content: <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: lit ? S.accent : (dark ? '#ffffff40' : '#19191c30') }} /> });
  }
  items.forEach((it, i) => {
    const near = clamp(1 - Math.abs(i - a));
    list.push({ key: `c${i}`, pos: posOf(i), rot: [0, i * turn, 0], w: cardW, h: cardH,
      content: <div style={{ position: 'absolute', inset: 0, transform: `scale(${1 + 0.06 * near})` }}><MediaCard src={it.src} video={it.video} dark={dark} label={it.label} /></div> });
  });
  return <Space3D cam={cam} items={list} focus={focus} aperture={aperture} bg={dark ? S.dark : '#fff'} hazeNear={2200} hazeFar={5200}>
    <Vignette dark={dark} />
  </Space3D>;
}
