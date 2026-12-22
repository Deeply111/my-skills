// DepthPush：素材一张张沿纵深排开、左右错落，地面有透视网格；相机向前推，逐张停到面前，经过的卡从镜头边擦过去、虚掉。
// 适合"层层深入""一步步往下走""一个接一个的例子"。停住时相机仍缓缓前移，画面不死。
// 底层 space3d（真透视 + 景深 + 雾化 + 地面网格）。参考：library N004 的"滑到主片停住"、N002 斜退进队列的纵深。
import React from 'react';
import { S } from '../kit/theme';
import { useT } from '../kit/ui';
import { Space3D, Item3D, MediaCard, Vignette, floorGrid, floorShadow, lookAt, keys, V3 } from './space3d';

export type PushItem = { src: string; label?: string; video?: boolean };

export type DepthPushProps = {
  items: PushItem[];
  at?: number[];       // 每张到面前的时刻；不给就从 0.8 秒起每 step 秒一张
  step?: number;
  move?: number;       // 推进一段用的秒数
  gap?: number;        // 纵深间距
  side?: number;       // 左右错开的幅度
  cardW?: number; cardH?: number;
  aperture?: number;
  grid?: boolean;
  dark?: boolean;
  t?: number;
};

export function DepthPush({ items, at, step = 1.9, move = 1.0, gap = 1150, side = 560, cardW = 800, cardH = 500,
  aperture = 1, grid = true, dark = false, t: tProp }: DepthPushProps) {
  const tNow = useT();
  const t = tProp ?? tNow;
  const n = items.length;
  const times = at ?? items.map((_, i) => 0.8 + i * step);
  // 推进位置（连续值，第 i 张到面前 = i）：到位后在停留期里再缓缓前移 0.08，画面不死
  const k: [number, number][] = [[0, -0.9]];
  times.forEach((ti, i) => k.push([ti, i], [i + 1 < n ? times[i + 1] - move : ti + step, i + 0.08]));
  const a = keys(t, k);
  const pos = (i: number): V3 => [(i % 2 === 0 ? -1 : 1) * side * (i === 0 ? 0.4 : 1), -40 + 60 * Math.sin(i * 1.7), -i * gap];
  const floorY = cardH / 2 + 260;
  // 相机：位置在当前卡前方 1650，横向跟到卡的 55%，稍高一点俯看
  const ai = Math.max(0, Math.min(n - 1, a));
  const lo = Math.floor(ai), hi = Math.min(n - 1, lo + 1), fr = ai - lo;
  const px = pos(lo)[0] * (1 - fr) + pos(hi)[0] * fr;
  const z = -a * gap + 1650;
  const camPos: V3 = [px * 0.55 + 40 * Math.sin(t * 0.8), -170 + 20 * Math.sin(t * 1.1), z];
  const cam = lookAt(camPos, [px * 0.8, -20, z - 1650], 1450);
  const list: Item3D[] = [];
  if (grid) list.push(...floorGrid({ y: floorY, x0: -3200, x1: 3200, z0: -(n + 2) * gap, z1: z + 400, tile: 800, step: 200, dark }));
  items.forEach((it, i) => {
    const p = pos(i);
    const ry = (p[0] > 0 ? -1 : 1) * 0.22;        // 朝路中间微微转过来
    list.push({ key: `c${i}`, pos: p, rot: [0, ry, 0], w: cardW, h: cardH, content: <MediaCard src={it.src} video={it.video} dark={dark} label={it.label} /> });
    list.push(floorShadow(`s${i}`, p[0], floorY - 2, p[2], cardW, dark ? 0.5 : 0.2));
  });
  // 焦点跟着"下一张要到面前的卡"：推进途中焦点从当前卡拉到下一张（移焦）
  const nextIdx = Math.max(0, Math.min(n - 1, Math.ceil(a - 0.1)));
  const focus = Math.max(500, 1650 + (nextIdx - a) * gap);
  return <Space3D cam={cam} items={list} focus={focus} aperture={aperture} bg={dark ? S.dark : '#fff'} hazeNear={3200} hazeFar={10000} hazeMax={0.8} near={200}>
    <Vignette dark={dark} />
  </Space3D>;
}
