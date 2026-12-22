// Sphere3D：素材卡贴在一个球面上，整球缓缓自转、相机绕着它慢慢转；
// 前半球清晰，后半球的卡背透过空隙看得见、虚掉；中心可放标题。可选 diveAt：相机冲进球里，卡片从镜头四周掠过（做出场或转场）。
// 适合"方方面面""整个生态""全都在这里"。
// 底层 space3d（真透视 + 景深 + 雾化）。参考：library OP09 四个画面汇聚、T20d 作品错层汇聚中央让出主题。
import React from 'react';
import { S, clamp } from '../kit/theme';
import { useT } from '../kit/ui';
import { Space3D, Item3D, MediaCard, Vignette, lookAt, keys, V3 } from './space3d';

export type SphereItem = { src: string; video?: boolean };

export type Sphere3DProps = {
  items: SphereItem[];
  count?: number;          // 球面上放几张（素材不够时循环用）
  radius?: number;
  cardW?: number; cardH?: number;
  spin?: number;           // 自转一圈的秒数
  center?: React.ReactNode;
  inAt?: number;           // 入场：从中心炸开成球
  diveAt?: number;         // 冲进球里的时刻（不给就不冲）
  aperture?: number;
  dark?: boolean;
  t?: number;
};

export function Sphere3D({ items, count = 48, radius = 860, cardW = 330, cardH = 220, spin = 24, center, inAt = 0, diveAt,
  aperture = 1, dark = false, t: tProp }: Sphere3DProps) {
  const tNow = useT();
  const t = tProp ?? tNow;
  const grow = keys(t, [[inAt, 0.05], [inAt + 1.2, 1]]);
  const R = radius * grow;
  const dive = diveAt === undefined ? 0 : keys(t, [[diveAt, 0], [diveAt + 1.6, 1]]);
  const orbit = 0.35 * Math.sin((t / 12) * Math.PI);           // 相机左右绕
  const camD = 2900 - dive * 2900;
  const camPos: V3 = [camD * Math.sin(orbit), -380 * (1 - dive) + 60 * Math.sin(t * 0.6), camD * Math.cos(orbit) + 1];
  const cam = lookAt(camPos, [0, 0, -400 * dive], 1450);
  const spinA = (t / spin) * Math.PI * 2;
  const tilt = 0.25;
  const list: Item3D[] = [];
  const ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    // 斐波那契球面均匀分布，两极留空（|y|<0.86），卡片不挤在极点
    const y0 = (1 - (i + 0.5) / count * 2) * 0.86;
    const r0 = Math.sqrt(1 - y0 * y0);
    let u: V3 = [Math.cos(i * ga) * r0, y0, Math.sin(i * ga) * r0];
    // 自转 + 倾斜
    u = [Math.cos(spinA) * u[0] + Math.sin(spinA) * u[2], u[1], -Math.sin(spinA) * u[0] + Math.cos(spinA) * u[2]];
    u = [u[0], Math.cos(tilt) * u[1] - Math.sin(tilt) * u[2], Math.sin(tilt) * u[1] + Math.cos(tilt) * u[2]];
    const bob = 1 + 0.03 * Math.sin(t * 1.4 + i);
    const p: V3 = [u[0] * R * bob, u[1] * R * bob, u[2] * R * bob];
    const it = items[i % items.length];
    list.push({ key: `c${i}`, pos: p, rot: [-Math.asin(clamp(u[1], -1, 1)), Math.atan2(u[0], u[2]), 0], w: cardW, h: cardH, opacity: clamp(grow * 1.4),
      content: <MediaCard src={it.src} video={it.video} dark={dark} /> });
  }
  if (center) list.push({ key: 'center', pos: [0, 0, 0], rot: [cam.pitch, cam.yaw, 0], w: 1200, h: 300, noHaze: true, sharp: true, opacity: 1 - dive,
    content: <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{center}</div> });
  const focus = Math.max(300, Math.hypot(...camPos) - R * 0.85);   // 焦点在前半球表面
  return <Space3D cam={cam} items={list} focus={focus} aperture={aperture} bg={dark ? S.dark : '#fff'} hazeNear={2400} hazeFar={4600} hazeMax={0.7} near={150}>
    <Vignette dark={dark} />
  </Space3D>;
}
