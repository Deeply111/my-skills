// PlanePick：一大片素材平铺在地面上，相机低角度从上面滑过（地面透视一直延伸到远处）；
// 到 pickAt 时其中一张从平面里立起来、转向镜头、升到半空，相机推过去，其他的虚掉、暗下去。
// 适合"从海量里挑出这一个""这么多案例里，看这个"。
// 底层 space3d（真透视 + 景深 + 雾化）。参考：library T20k 屏幕立起（平躺的画面翻起立正）、T20d 作品错层汇聚。
import React from 'react';
import { S, clamp, mix } from '../kit/theme';
import { useT } from '../kit/ui';
import { Space3D, Item3D, MediaCard, Vignette, floorShadow, lookAt, keys, V3 } from './space3d';

export type PlaneItem = { src: string; video?: boolean };

export type PlanePickProps = {
  items: PlaneItem[];      // 平面上的素材，不够铺满时循环使用
  pick: number;            // 立起哪一张（items 的序号）
  pickAt?: number;         // 开始立起的时刻
  pickLabel?: string;      // 立起后卡上的胶囊字
  cols?: number; rows?: number;
  cardW?: number; cardH?: number;
  aperture?: number;
  dark?: boolean;
  t?: number;
};

export function PlanePick({ items, pick, pickAt = 3.2, pickLabel, cols = 9, rows = 9, cardW = 520, cardH = 340,
  aperture = 1, dark = false, t: tProp }: PlanePickProps) {
  const tNow = useT();
  const t = tProp ?? tNow;
  const gx = cardW + 90, gz = cardH + 110;
  // 立起的那张放在网格中间偏前
  const pc = Math.floor(cols / 2), pr = rows - 3;
  const cellPos = (c: number, r: number): V3 => [(c - (cols - 1) / 2) * gx, 0, -(r) * gz];
  const P0 = cellPos(pc, pr);
  const lift = keys(t, [[pickAt, 0], [pickAt + 1.1, 1]]);
  const push = keys(t, [[pickAt + 0.5, 0], [pickAt + 1.8, 1]]);
  // 相机：先从左后方高处向右前滑过整片，立起后推到那张卡前
  const glide = clamp(t / (pickAt + 0.6));
  const camA: V3 = [mix(-1500, 700, glide), mix(-1350, -1050, glide), P0[2] + mix(1400, 1900, glide)];
  const tgtA: V3 = [mix(-300, 250, glide), 0, P0[2] - mix(1700, 1300, glide)];
  const up: V3 = [P0[0], -560, P0[2] + 80];                 // 立起后卡的中心
  const camB: V3 = [up[0] + 140 + 30 * Math.sin(t * 0.9), up[1] - 90, up[2] + 1150];
  const camPos: V3 = [mix(camA[0], camB[0], push), mix(camA[1], camB[1], push), mix(camA[2], camB[2], push)];
  const target: V3 = [mix(tgtA[0], up[0], push), mix(tgtA[1], up[1], push), mix(tgtA[2], up[2], push)];
  const cam = lookAt(camPos, target, 1450);
  const cur: V3 = [mix(P0[0], up[0], lift), mix(0, up[1], lift), mix(P0[2], up[2], lift)];   // 立起那张此刻的位置
  const dGlide = Math.hypot(camPos[0] - tgtA[0], camPos[1] - tgtA[1], camPos[2] - tgtA[2]);
  const dPick = Math.hypot(camPos[0] - cur[0], camPos[1] - cur[1], camPos[2] - cur[2]);
  const focus = mix(dGlide, dPick, clamp(lift * 2.5));

  const list: Item3D[] = [];
  let k = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const isPick = c === pc && r === pr;
    const it = isPick ? items[pick] : items[(k++) % items.length];
    const p = cellPos(c, r);
    // 平面上其余卡轻轻起伏，立起后压暗
    const wave = 14 * Math.sin(t * 1.6 - c * 0.5 - r * 0.7);
    if (isPick) {
      const pos: V3 = [mix(p[0], up[0], lift), mix(-2, up[1], lift), mix(p[2], up[2], lift)];
      const rot: V3 = [mix(Math.PI / 2, cam.pitch * 0.8, lift), mix(0, cam.yaw * 0.9, lift), 0];
      list.push({ key: 'pick', pos, rot, w: cardW, h: cardH, noHaze: true,
        content: <div style={{ position: 'absolute', inset: 0, transform: `scale(${mix(1, 1.18, lift)})` }}>
          <MediaCard src={it.src} video={it.video} dark={dark} label={lift > 0.6 ? pickLabel : undefined} />
          <div style={{ position: 'absolute', inset: -10, borderRadius: S.radius + 8, border: `6px solid ${S.accent}`, opacity: lift }} />
        </div> });
      list.push(floorShadow('pickShadow', pos[0], 4, pos[2], cardW * mix(0.9, 1.2, lift), mix(0, dark ? 0.6 : 0.28, lift)));
    } else {
      list.push({ key: `c${r}_${c}`, pos: [p[0], wave * (1 - lift), p[2]], rot: [Math.PI / 2, 0, 0], w: cardW, h: cardH,
        opacity: mix(1, 0.55, lift), content: <MediaCard src={it.src} video={it.video} dark={dark} /> });
    }
  }
  return <Space3D cam={cam} items={list} focus={focus} aperture={aperture} bg={dark ? S.dark : '#fff'} hazeNear={2000} hazeFar={6500} hazeMax={0.95}>
    <Vignette dark={dark} />
  </Space3D>;
}
