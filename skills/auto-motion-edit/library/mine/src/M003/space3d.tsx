// space3d：持续三维空间组件的共用底层（真透视）。
// 每个物件有世界坐标和朝向；相机有位置、偏航、俯仰、焦距。每个物件单独用 CSS
//   perspective(f) translate3d(相机坐标) rotateX/rotateY(相机) rotateY/rotateX/rotateZ(物件)
// 做精确的针孔投影：卡片自身的平面也按透视压缩（侧过去的卡近边大远边小），地面、墙面是真正的平面。
// 同时按同一套数学算出深度，用来排前后、算景深虚化和远处雾化。世界坐标 y 向下为正（和屏幕一致），相机看向 -z。
import React from 'react';
import { Img, OffthreadVideo, staticFile } from 'remotion';
import { S, clamp } from '../kit/theme';

export type V3 = [number, number, number];
export type Cam = { pos: V3; yaw: number; pitch: number; f?: number };

const rotY = ([x, y, z]: V3, a: number): V3 => [Math.cos(a) * x + Math.sin(a) * z, y, -Math.sin(a) * x + Math.cos(a) * z];
const rotX = ([x, y, z]: V3, a: number): V3 => [x, Math.cos(a) * y - Math.sin(a) * z, Math.sin(a) * y + Math.cos(a) * z];

/** 相机放在 pos，对准 target。 */
export function lookAt(pos: V3, target: V3, f = 1400): Cam {
  const v: V3 = [target[0] - pos[0], target[1] - pos[1], target[2] - pos[2]];
  return { pos, yaw: Math.atan2(-v[0], -v[2]), pitch: Math.atan2(v[1], Math.hypot(v[0], v[2])), f };
}

/** 世界坐标 → 相机坐标（z 为负表示在相机前方）。 */
export function toCam(cam: Cam, p: V3): V3 {
  return rotX(rotY([p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]], -cam.yaw), -cam.pitch);
}

export type Item3D = {
  key: string;
  pos: V3;                    // 中心的世界坐标
  rot?: V3;                   // 物件自身旋转 [rx, ry, rz]（弧度）
  w: number; h: number;
  content: React.ReactNode;
  back?: React.ReactNode;     // 背面朝相机时显示的内容；不给就显示正面（镜像）
  sharp?: boolean;            // 不参与景深虚化（地面、网格）
  noHaze?: boolean;
  opacity?: number;
  layer?: number;             // 排序时加的偏移：地面用很大的数，永远画在最底下
};

export type Space3DProps = {
  cam: Cam;
  items: Item3D[];
  focus: number;              // 焦点距离（相机到焦平面）
  aperture?: number;          // 景深强度
  maxBlur?: number;
  hazeNear?: number; hazeFar?: number; hazeMax?: number;   // 远处融进背景
  bg?: string;
  near?: number;              // 比这更近的物件不画（快贴到镜头上）
  cx?: number; cy?: number;
  children?: React.ReactNode; // 叠在最上面的平面内容（暗角等）
};

export function Space3D({ cam, items, focus, aperture = 1, maxBlur = 12, hazeNear = 1800, hazeFar = 6000, hazeMax = 0.85,
  bg = '#fff', near = 120, cx = 960, cy = 540, children }: Space3DProps) {
  const f = cam.f ?? 1400;
  const out: { d: number; el: React.ReactNode }[] = [];
  for (const it of items) {
    const [xc, yc, zc] = toCam(cam, it.pos);
    const d = -zc;
    if (d < near) continue;
    const [rx, ry, rz] = it.rot ?? [0, 0, 0];
    // 法线朝向：物件正面 (0,0,1) 经物件旋转、相机旋转后，与"物件→相机"方向同向即正面朝相机
    const n = rotY(rotX([0, 0, 1], rx), ry);   // CSS 链从右往左：先 rz（法线不变）、再 rx、再 ry
    const nc = rotX(rotY(n, -cam.yaw), -cam.pitch);
    const facing = nc[0] * -xc + nc[1] * -yc + nc[2] * -zc > 0;
    const s = f / d;
    const blurScreen = it.sharp ? 0 : clamp(Math.abs(1 / d - 1 / focus) * 5.2e4 * aperture, 0, maxBlur);
    const haze = it.noHaze ? 0 : clamp((d - hazeNear) / (hazeFar - hazeNear), 0, 1) * hazeMax;
    out.push({ d: d + (it.layer ?? 0), el: <div key={it.key} style={{
      position: 'absolute', left: cx - it.w / 2, top: cy - it.h / 2, width: it.w, height: it.h, transformOrigin: '50% 50%',
      transform: `perspective(${f}px) translate3d(${xc}px,${yc}px,${zc + f}px) rotateX(${-cam.pitch}rad) rotateY(${-cam.yaw}rad) rotateY(${ry}rad) rotateX(${rx}rad) rotateZ(${rz}rad)`,
      filter: blurScreen > 0.25 ? `blur(${(blurScreen / s).toFixed(2)}px)` : undefined, opacity: it.opacity ?? 1,
    }}>
      {facing ? it.content : (it.back ?? <div style={{ position: 'absolute', inset: 0, transform: 'scaleX(-1)', opacity: 0.4 }}>{it.content}</div>)}
      {haze > 0.01 && <div style={{ position: 'absolute', inset: 0, background: bg, opacity: haze, borderRadius: S.radius }} />}
    </div> });
  }
  out.sort((a, b) => b.d - a.d);
  return <div style={{ position: 'absolute', inset: 0, background: bg, overflow: 'hidden' }}>
    {out.map((o) => o.el)}
    {children}
  </div>;
}

/** 素材卡：图片或视频，圆角白边阴影（kit 规格）。 */
export function MediaCard({ src, video, dark = false, label }: { src: string; video?: boolean; dark?: boolean; label?: string }) {
  const m = video
    ? <OffthreadVideo muted src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    : <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />;
  return <div style={{ position: 'absolute', inset: 0, borderRadius: S.radius, overflow: 'hidden', background: '#fff',
    boxShadow: dark ? '0 30px 60px rgba(0,0,0,.55)' : '0 30px 50px rgba(25,25,28,.16)', border: dark ? '2px solid #ffffff26' : '6px solid #fff' }}>
    {m}
    {label && <div style={{ position: 'absolute', left: 24, bottom: 22, padding: '10px 26px', borderRadius: 999, background: S.ink, color: '#fff',
      fontFamily: S.body, fontWeight: 600, fontSize: 38, whiteSpace: 'nowrap', boxShadow: S.capsuleShadow }}>{label}</div>}
  </div>;
}

/** 卡片背面：纯色卡。 */
export const CardBack = ({ dark = false }: { dark?: boolean }) =>
  <div style={{ position: 'absolute', inset: 0, borderRadius: S.radius, background: dark ? '#2a2a2e' : '#f1f1f3', boxShadow: '0 20px 40px rgba(0,0,0,.12)' }} />;

/** 地面网格：铺成 tile×tile 的方块，拼成一大片，远处自动雾化。返回若干 Item3D。 */
export function floorGrid({ y, x0, x1, z0, z1, tile = 800, step = 200, dark = false, key = 'g' }:
  { y: number; x0: number; x1: number; z0: number; z1: number; tile?: number; step?: number; dark?: boolean; key?: string }): Item3D[] {
  const line = dark ? 'rgba(255,255,255,.16)' : 'rgba(25,25,28,.13)';
  const out: Item3D[] = [];
  for (let x = x0; x < x1; x += tile) for (let z = z0; z < z1; z += tile) {
    out.push({ key: `${key}${x}_${z}`, pos: [x + tile / 2, y, z + tile / 2], rot: [Math.PI / 2, 0, 0], w: tile + 1, h: tile + 1, sharp: true, layer: 1e6,
      content: <div style={{ position: 'absolute', inset: 0,
        backgroundImage: `linear-gradient(${line} 2px, transparent 2px), linear-gradient(90deg, ${line} 2px, transparent 2px)`,
        backgroundSize: `${step}px ${step}px` }} /> });
  }
  return out;
}

/** 地面接触阴影：平躺在地面上的一团软影。 */
export const floorShadow = (key: string, x: number, y: number, z: number, w: number, strength = 0.22): Item3D => ({
  key, pos: [x, y, z], rot: [Math.PI / 2, 0, 0], w: w * 1.1, h: w * 0.5, sharp: true, layer: 5e5,
  content: <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: `radial-gradient(closest-side, rgba(25,25,28,${strength}), transparent)` }} />,
});

/** 暗角。 */
export const Vignette = ({ dark = false }: { dark?: boolean }) => <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none',
  background: dark ? 'radial-gradient(ellipse at 50% 50%, transparent 55%, #000000a0)' : 'radial-gradient(ellipse at 50% 50%, transparent 60%, #19191c18)' }} />;

/** 平滑插值：按一串 [时刻, 值] 关键帧取值，段间用缓入缓出。 */
export function keys(t: number, k: [number, number][]): number {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) {
      const u = (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]);
      const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * e;
    }
  }
  return k[k.length - 1][1];
}
