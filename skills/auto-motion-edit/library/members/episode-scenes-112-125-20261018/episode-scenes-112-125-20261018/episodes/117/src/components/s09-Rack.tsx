// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S09 云服务器机柜（本期写）：深色机柜 + 顶部铭牌 render-server + 6 层机箱（通风栅、指示灯、硬盘位）+ 底脚。
// render>0 时机箱面板退下，正面换成“两台 × 8 块”的渲染格：每格是 116 成片画面的一块，按进度从左往右亮出来，全部完成拼成整张画面。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp } from '../kit/theme';
import { Box, textBase } from '../kit/ui';
import { MONO } from './s08-bkit';

export const RACK_PLATE = 74, RACK_FEET = 26, RACK_PAD = 24;
/** 渲染格几何（相对机柜左上）：两台机器，每台 2 行 × 4 格 */
export const tileGeo = (rack: Box, j: number): Box => {
  const fw = rack.w - RACK_PAD * 2, gap = 10, tw = (fw - 3 * gap) / 4, th = tw * 9 / 16;
  const m = Math.floor(j / 8), r = Math.floor((j % 8) / 4), col = j % 4;
  const top = RACK_PLATE + 18 + m * (42 + 2 * th + gap + 26);
  return { x: rack.x + RACK_PAD + col * (tw + gap), y: rack.y + top + 42 + r * (th + gap), w: tw, h: th };
};
/** 第 j 格在整张 116 画面里的位置（4×4 拼图） */
export const tileCrop = (j: number) => ({ col: j % 4, row: Math.floor(j / 4) });

export function FrameTile({ j, w, h, style }: { j: number; w: number; h: number; style?: React.CSSProperties }) {
  const { col, row } = tileCrop(j);
  return <div style={{ position: 'absolute', width: w, height: h, overflow: 'hidden', ...style }}>
    <Img src={staticFile('media/ep116-frame.jpg')} style={{ position: 'absolute', left: -col * w, top: -row * h, width: w * 4, height: h * 4, maxWidth: 'none' }} />
  </div>;
}

export function Rack({ box, t, flash = 0, render = 0, tile }: { box: Box; t: number; flash?: number; render?: number; tile?: (j: number) => number }) {
  const unitH = (box.h - RACK_PLATE - RACK_FEET - RACK_PAD) / 6;
  return <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h }}>
    {/* 机柜外壳 */}
    <div style={{ position: 'absolute', inset: `0 0 ${RACK_FEET}px 0`, borderRadius: 22, background: 'linear-gradient(90deg, #2c2c31 0%, #1d1d21 18%, #19191c 82%, #2a2a2f 100%)', boxShadow: S.capsuleShadow, overflow: 'hidden' }}>
      {/* 铭牌 */}
      <div style={{ position: 'absolute', left: RACK_PAD, right: RACK_PAD, top: 16, height: RACK_PLATE - 26, borderRadius: 12, background: '#0f0f12', display: 'flex', alignItems: 'center', gap: 14, paddingLeft: 18 }}>
        <span style={{ width: 14, height: 14, borderRadius: 7, background: flash > 0.2 || Math.floor(t * 2) % 2 === 0 ? S.accentDark : '#4a4a50' }} />
        <span style={{ fontFamily: MONO, fontWeight: 600, fontSize: 30, color: '#d9d9de', whiteSpace: 'pre' }}>render-server</span>
      </div>
      {/* 6 层机箱 */}
      {render < 1 && Array.from({ length: 6 }, (_, k) => <div key={k} style={{ position: 'absolute', left: RACK_PAD, right: RACK_PAD, top: RACK_PLATE + k * unitH, height: unitH - 10, borderRadius: 10,
        background: 'linear-gradient(180deg, #3a3a40 0%, #2b2b30 55%, #232327 100%)', boxShadow: 'inset 0 1px 0 #4a4a52', opacity: 1 - render, display: 'flex', alignItems: 'center', padding: '0 18px', gap: 14 }}>
        {[0, 1, 2].map((d) => { const on = flash > 0.2 || Math.floor(t * 3.3 + k * 1.7 + d * 0.9) % 3 !== 0; return <span key={d} style={{ width: 13, height: 13, borderRadius: 7, background: on ? (d === 0 ? S.accentDark : '#e9e9ee') : '#4a4a50', boxShadow: on && d === 0 ? `0 0 10px ${S.accentDark}` : undefined }} />; })}
        <div style={{ flex: 1, height: unitH * 0.46, marginLeft: 10, display: 'flex', gap: 5 }}>
          {Array.from({ length: 16 }, (_, v) => <span key={v} style={{ flex: 1, borderRadius: 3, background: '#18181b' }} />)}
        </div>
        {[0, 1].map((b) => <div key={b} style={{ width: 54, height: unitH * 0.5, borderRadius: 6, background: '#1c1c20', border: '2px solid #44444a', position: 'relative' }}>
          <span style={{ position: 'absolute', right: 6, bottom: 5, width: 7, height: 7, borderRadius: 4, background: Math.floor(t * 5 + k + b * 2) % 4 === 0 ? S.accentDark : '#55555b' }} />
        </div>)}
      </div>)}
      {/* 渲染格：两台 × 8 块 */}
      {render > 0 && Array.from({ length: 16 }, (_, j) => {
        const g = tileGeo({ x: 0, y: 0, w: box.w, h: box.h }, j);
        const f = clamp(tile ? tile(j) : 0);
        return <React.Fragment key={j}>
          {j % 8 === 0 && <div style={{ position: 'absolute', left: RACK_PAD, top: g.y - 40, opacity: render, ...textBase(26, 600), color: '#a3a3ab' }}>{`机器 ${j / 8 + 1}`}</div>}
          <div style={{ position: 'absolute', left: g.x, top: g.y, width: g.w, height: g.h, borderRadius: 6, background: '#2b2b30', overflow: 'hidden', opacity: render, boxShadow: f >= 1 ? `0 0 0 3px ${S.accentDark}` : undefined }}>
            <FrameTile j={j} w={g.w} h={g.h} style={{ clipPath: `inset(0 ${100 * (1 - f)}% 0 0)` }} />
            {f > 0 && f < 1 && <div style={{ position: 'absolute', left: `${f * 100}%`, top: 0, bottom: 0, width: 3, background: '#fff' }} />}
          </div>
        </React.Fragment>;
      })}
    </div>
    {/* 底脚 */}
    {[0.12, 0.88].map((fx) => <div key={fx} style={{ position: 'absolute', left: box.w * fx - 30, bottom: 0, width: 60, height: RACK_FEET + 4, borderRadius: '0 0 10px 10px', background: '#111114' }} />)}
  </div>;
}
