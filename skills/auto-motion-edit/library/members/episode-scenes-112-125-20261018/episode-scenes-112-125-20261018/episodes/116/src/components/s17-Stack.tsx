// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// s17-Stack：T13a StackLayers 的本期适配版（S17 末 / S18 首共用）——带厚度的板（正面 + 透视顶面）从上方落下、压在下一层上（下层轻轻一沉），
// 点亮 = 黑面从左向右擦过（两层反色，不经过灰色中间态）。
// 改动：① 时间由外部传 t；② 结构改成“底座一块 + 上面并排三块”：底座 FredTalk Skill + 组件库，上面 Opus 5.5 / Codex / 其他 Agent——
//       口播的意思是同一个底座托起不同的 Agent，并排比竖叠更准确；③ 新增 lift（三块一起抬起 = “一起变好”）和 merge（S18：三块压进底座合成一块黑板）。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, wipe } from '../kit/theme';
import { Box, textBase } from '../kit/ui';

// —— 几何 ——
export const ST_W = 1320, ST_X = 960 - ST_W / 2;
export const ST_H = 190, ST_D = 60;
/** 底座正面（S17 的仪表卡压扁到这里；S18 从这里长成大胶囊） */
export const BASE_FRONT: Box = { x: ST_X, y: 520, w: ST_W, h: ST_H };   // 整组 y≈240–710，中心≈475
export const BASE_TOP_Y = BASE_FRONT.y - ST_D;
const BW = 410, BG = (ST_W - BW * 3) / 2;
const BLOCK_Y = BASE_TOP_Y + ST_D / 2 - ST_H;   // 上层块正面的顶边（块底压在底座顶面中线）
export const BLOCKS = [
  { name: 'Opus 5.5', logo: null as string | null },
  { name: 'Codex', logo: 'media/x6-logo-codex.png' },
  { name: '其他 Agent', logo: null as string | null },
];
export const BASE_TEXT = 'FredTalk Skill + 组件库';
export const blockFront = (i: number): Box => ({ x: ST_X + i * (BW + BG), y: BLOCK_Y, w: BW, h: ST_H });

const overshoot = (t: number, a: number, rise: number, settle: number, amount: number) =>
  p(t, a, a + rise) * (1 + amount) - amount * q(t, a + rise, a + rise + settle);
const bump = (t: number, a: number, dur: number) => {
  const v = clamp((t - a) / dur);
  return v > 0 && v < 1 ? Math.sin(Math.PI * v) : 0;
};

function Slab({ box, inset, lit, dark0 = false, children, shadow, topOpacity = 1 }: {
  box: Box; inset: number; lit: number; dark0?: boolean; children: (dark: boolean) => React.ReactNode; shadow?: string; topOpacity?: number;
}) {
  const { x, y, w, h } = box;
  const top = `M${x + inset} ${y - ST_D} L${x + w - inset} ${y - ST_D} L${x + w} ${y} L${x} ${y} Z`;
  const face = (dark: boolean) => <div style={{ position: 'absolute', inset: 0, background: dark ? S.dark : '#fff', borderRadius: '0 0 22px 22px', overflow: 'hidden' }}>{children(dark)}</div>;
  const sw = dark0 ? 1 : lit;
  return <>
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: topOpacity }}>
      <path d={top} fill="#f4f4f6" />
      {sw > 0 && <path d={top} fill="#3a3a40" style={{ clipPath: `inset(0 ${100 * (1 - sw)}% 0 0)` }} />}
    </svg>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: '0 0 22px 22px', boxShadow: shadow ?? (sw > 0.5 ? S.capsuleShadow : S.shadow) }}>
      {face(false)}
      {sw > 0 && <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${w * (1 - sw)}px 0 0)` }}>{face(true)}</div>}
    </div>
  </>;
}

/**
 * t：段内秒。baseText：底座字出现进度；land[i]：第 i 块落下时刻；lit[i]：第 i 块点亮时刻；liftAt：三块一起抬起；
 * merge：0→1 三块压进底座（S18）。底座默认是黑板（由仪表卡压扁而来）。
 */
export function Stack116({ t, baseText, land, lit, liftAt, merge = 0, baseVisible = 1 }: {
  t: number; baseText: number; land: number[]; lit: number[]; liftAt: number; merge?: number; baseVisible?: number;
}) {
  const lift = p(t, liftAt, liftAt + 0.45) - 0.35 * bump(t, liftAt + 0.3, 0.4) * 0;
  const dip = land.reduce((d, a) => d + 6 * bump(t, a + 0.3, 0.3), 0);
  const base: Box = { ...BASE_FRONT, y: BASE_FRONT.y + dip * (1 - merge) };
  const textOn = clamp(baseText) * (1 - clamp(merge * 3));
  return <>
    {baseVisible > 0 && <div style={{ position: 'absolute', inset: 0, opacity: baseVisible }}>
      <Slab box={base} inset={ST_W * 0.03} lit={1} dark0 topOpacity={1 - merge}>
        {(dark) => <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: textOn,
          clipPath: `inset(0 ${100 * (1 - textOn)}% 0 0)` }}>
          <span style={{ ...textBase(68, 900), color: dark ? '#fff' : S.ink }}>FredTalk <span style={{ color: S.accentDark }}>Skill</span> + 组件库</span>
        </div>}
      </Slab>
    </div>}
    {BLOCKS.map((b, i) => {
      const a = land[i];
      if (t < a) return null;
      const drop = overshoot(t, a, 0.42, 0.2, 0.05);
      const fr = blockFront(i);
      // merge：块往下压进底座，同时变扁、文字收掉
      const my = mix(0, BASE_FRONT.y - fr.y, merge);
      const box: Box = { ...fr, y: fr.y + mix(-220, 0, drop) - 18 * lift + my, h: fr.h * (1 - 0.6 * merge) };
      const l = wipe(t, lit[i], lit[i] + 0.45);
      return <div key={i} style={{ position: 'absolute', inset: 0, opacity: clamp((t - a) / 0.1) * (1 - clamp((merge - 0.7) / 0.3)) }}>
        <Slab box={box} inset={BW * 0.04} lit={l} shadow={lift > 0.1 && l > 0.5 ? `30px ${22 + 14 * lift}px ${25 + 10 * lift}px #0005` : undefined} topOpacity={1 - merge}>
          {(dark) => <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, opacity: 1 - clamp(merge * 3) }}>
            {b.logo && <Img src={staticFile(b.logo)} style={{ width: 76, height: 76, objectFit: 'contain' }} />}
            <span style={{ ...textBase(66, 900), color: dark ? '#fff' : S.ink }}>{b.name}</span>
          </div>}
        </Slab>
      </div>;
    })}
  </>;
}
