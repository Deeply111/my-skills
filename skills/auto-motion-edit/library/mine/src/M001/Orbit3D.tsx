// Orbit3D：素材在 3D 空间里绕中心循环舞动，带透视和景深。
// 参考：library/public/30b3c05aa839/src/BatchA.tsx VideoRibbon（perspective + rotateY 随位置转角、离焦缩小）、
//       BatchB.tsx 选项滚轮（按离焦点的距离加 blur、降透明度）。在它们的基础上改成真正的三维环：
//       每张卡有世界坐标 (x,y,z)，按针孔相机投影到屏幕，近大远小、按深度排前后、离焦平面越远越虚、远处融进背景，
//       地面上有接触阴影；中心可以放一个对象（字、胶囊），卡片会从它前面和后面绕过去。
// 一圈 = loop 秒；所有舞动频率都是整圈的整数倍，所以首尾无缝循环。
import React from 'react';
import { Img, OffthreadVideo, staticFile } from 'remotion';
import { S, clamp, mix } from '../kit/theme';
import { useT } from '../kit/ui';

export type OrbitItem = { src: string; aspect?: number; video?: boolean };

export type Orbit3DProps = {
  items: OrbitItem[];
  center?: React.ReactNode;     // 放在环中心（z=0）的对象，参与前后遮挡
  loop?: number;                // 转一圈的秒数
  radius?: number;              // 环半径（世界单位≈像素）
  cardW?: number;               // 卡片宽
  tilt?: number;                // 相机俯视角（度）
  dance?: number;               // 舞动幅度 0–1.5
  aperture?: number;            // 景深强度：越大越虚
  focus?: number;               // 焦平面：-1 最后、0 中心、1 最前；可以传随时间变化的值做移焦
  maxBlur?: number;
  dark?: boolean;               // 深底时远处融进深色
  inAt?: number;                // 入场开始（秒）；入场时从中心散开飞出
  inDur?: number;
  cx?: number; cy?: number;     // 环中心在屏幕上的位置
  t?: number;                   // 不传就用 useT()
};

const TAU = Math.PI * 2;
const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

export function Orbit3D({
  items, center, loop = 12, radius = 900, cardW = 470, tilt = 22, dance = 1, aperture = 1, focus = 0,
  maxBlur = 11, dark = false, inAt = 0, inDur = 1.2, cx = 960, cy = 455, t: tProp,
}: Orbit3DProps) {
  const tNow = useT();
  const t = tProp ?? tNow;
  const n = items.length;
  const w = TAU / loop;                       // 角速度
  const enter = ease((t - inAt) / inDur);
  const camD = 2300, f = 1650;                // 相机到环心距离、焦距
  const pitch = (tilt + 3 * Math.sin(w * t)) * Math.PI / 180;   // 相机随整圈轻轻上下点
  const yaw = 0.06 * Math.sin(w * t * 2);                       // 轻微左右摆，视差更明显
  const floorY = 420;                                           // 地面高度（世界 y 向下为正）
  const bg = dark ? S.dark : '#ffffff';

  // 世界坐标 → 相机坐标 → 屏幕
  const project = (x: number, y: number, z: number) => {
    const xr = x * Math.cos(yaw) - z * Math.sin(yaw);
    const zr = x * Math.sin(yaw) + z * Math.cos(yaw);
    const y2 = y * Math.cos(pitch) + zr * Math.sin(pitch);   // 俯视：前排落到下方，后排升到上方
    const z2 = -y * Math.sin(pitch) + zr * Math.cos(pitch);
    const d = camD - z2;                     // 到相机的深度（z 朝向相机为正）
    const s = f / d;
    return { sx: cx + xr * s, sy: cy + y2 * s, s, d };
  };

  const focusD = camD - focus * radius;      // 焦平面深度
  const blurOf = (d: number) => clamp(Math.abs(1 / d - 1 / focusD) * 3.6e4 * aperture, 0, maxBlur);
  const hazeOf = (d: number) => clamp((d - camD) / (radius * 1.1), 0, 1);  // 0 = 环心及更近，1 = 最远

  const cards = items.map((it, i) => {
    const ph = (TAU * i) / n;
    const th = ph + w * t;
    const lane = i % 2 === 0 ? -1 : 1;                                  // 上下两层错开，像在跳舞
    const r = radius * mix(0.18, 1, enter) * (1 + 0.07 * dance * Math.sin(2 * th + ph));
    const y = lane * 110 * dance * mix(0.3, 1, enter) + 70 * dance * Math.sin(3 * w * t + ph * 2);
    const x = r * Math.sin(th), z = r * Math.cos(th);
    const P = project(x, y, z);
    const sh = project(x, floorY, z);
    const aspect = it.aspect ?? 16 / 10;
    const ch = cardW / aspect;
    const ry = -Math.sin(th) * 38;                                     // 卡面随环转向，侧面可见透视
    const rz = 4 * dance * Math.sin(2 * w * t + ph * 3);                // 轻摆
    const rx = 8 * dance * Math.cos(w * t * 2 + ph);                    // 前后点头
    return { it, i, P, sh, ch, ry, rz, rx, y };
  });

  const nodes: { d: number; el: React.ReactNode }[] = [];

  // 地面接触阴影：卡片离地越高越淡越散
  for (const c of cards) {
    const lift = clamp((floorY - c.y) / 520);
    nodes.push({ d: c.sh.d + 5000, el: <div key={`s${c.i}`} style={{
      position: 'absolute', left: c.sh.sx - (cardW * 0.42 * c.sh.s), top: c.sh.sy - 14 * c.sh.s,
      width: cardW * 0.84 * c.sh.s, height: 28 * c.sh.s, borderRadius: '50%',
      background: dark ? '#000' : '#19191c', opacity: enter * mix(0.22, 0.06, lift) * mix(1, 0.4, hazeOf(c.sh.d)),
      filter: `blur(${mix(6, 18, lift) * c.sh.s}px)`,
    }} /> });
  }

  for (const c of cards) {
    const { P } = c;
    const blur = blurOf(P.d);
    const haze = hazeOf(P.d);
    const w0 = cardW, h0 = c.ch;
    const media = c.it.video
      ? <OffthreadVideo muted src={staticFile(c.it.src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      : <Img src={staticFile(c.it.src)} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />;
    nodes.push({ d: P.d, el: <div key={`c${c.i}`} style={{
      position: 'absolute', left: P.sx - w0 / 2, top: P.sy - h0 / 2, width: w0, height: h0,
      transform: `scale(${P.s}) perspective(1400px) rotateY(${c.ry}deg) rotateX(${c.rx}deg) rotateZ(${c.rz}deg)`,
      transformOrigin: '50% 50%', opacity: enter,
      filter: `blur(${blur / Math.max(P.s, 0.3)}px)`,   // blur 在 scale 前生效，换算回屏幕像素
    }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: S.radius, overflow: 'hidden', background: '#fff',
        boxShadow: dark ? '0 30px 60px rgba(0,0,0,.55)' : '0 30px 50px rgba(25,25,28,.18)', border: dark ? '2px solid #ffffff22' : '6px solid #fff' }}>
        {media}
        {/* 远处融进背景（空气感），近处不动 */}
        <div style={{ position: 'absolute', inset: 0, background: bg, opacity: haze * (dark ? 0.62 : 0.5) }} />
      </div>
    </div> });
  }

  if (center) {
    const C = project(0, 0, 0);
    nodes.push({ d: C.d, el: <div key="center" style={{
      position: 'absolute', left: C.sx, top: C.sy, transform: `translate(-50%,-50%) scale(${C.s / (f / camD)})`,
      filter: `blur(${blurOf(C.d)}px)`,
    }}>{center}</div> });
  }

  nodes.sort((a, b) => b.d - a.d);   // 远的先画
  return <div style={{ position: 'absolute', inset: 0, background: bg, overflow: 'hidden' }}>
    {/* 地面：一圈很淡的光晕，给阴影一个"落脚处" */}
    <div style={{ position: 'absolute', left: cx - 1300, top: project(0, floorY, 0).sy - 260, width: 2600, height: 520, borderRadius: '50%',
      background: dark ? 'radial-gradient(closest-side, #ffffff10, transparent)' : 'radial-gradient(closest-side, #19191c0d, transparent)' }} />
    {nodes.map((n) => n.el)}
    {/* 暗角，把视线收向中间 */}
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none',
      background: dark ? 'radial-gradient(ellipse at 50% 48%, transparent 55%, #00000088)' : 'radial-gradient(ellipse at 50% 48%, transparent 62%, #19191c14)' }} />
  </div>;
}
