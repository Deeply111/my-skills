// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// F 组共用件（只在 S08/S09 用）。
// 来源：rowX = 118 S07 卡片逐张加入、每步整组居中；KickCards = 108 大播放组件外壳（Clip）三张同尺寸并排 + 下方大字（Fred 10-16：不用小黑胶囊标签，改大号文字）——
//       S08 末 / S09 首共用同一组件同一状态（交接对象连画法一起共享）；
// CarSide = 本期场景级示意（侧视车剪影 + 喷嘴点位 + 气流），干净实心黑面、无描边，角落标“示意”。
import React from 'react';
import { S, clamp, mix, p, settle } from '../kit/theme';
import { Box, textBase } from '../kit/ui';
import { Clip, wd } from '../components/episode-kit/chap';
import { segSec } from '../lib/shell';

/** 逐个加入、每步整组居中的一排：返回每项左边 x（ks = 各项出现进度 0–1） */
export function rowX(ws: number[], ks: number[], gap: number, cx = 960) {
  const total = ws.reduce((s, w, i) => s + ks[i] * w + (i > 0 ? ks[i] * gap : 0), 0);
  let x = cx - total / 2;
  return ws.map((w, i) => { const left = x + (i > 0 ? ks[i] * gap : 0); x = left + ks[i] * w; return left; });
}

// ---------- S08 末 / S09 首共用：能跳 / 能翻 / 能在空中停几秒 三张画面卡 + 大字 ----------
export const KC_W = 560, KC_H = 315, KC_GAP = 40, KC_Y = 232;   // 卡 + 大字整组约 232–709，中心 ≈ 470
export const KICK_CARDS = [
  { word: '能跳', src: 'media/clips/kn-flight2.mp4', from: 58.5, view: { fx: 960, fy: 420, s: KC_W / 1400 }, source: '发布会直播' },
  { word: '能翻', src: 'media/clips/musk-flight.mp4', from: 7.9, view: { fx: 790, fy: 450, s: KC_W / 1500 }, source: '马斯克 X' },
  { word: '能在空中停几秒', src: 'media/clips/kn-flight2.mp4', from: 45.85, view: { fx: 880, fy: 640, s: KC_W / 1150 }, source: '发布会直播' },
];
/** S08 里三张卡各自出现的场景秒 */
export const KICK_ATS = () => [wd('S08', 16, '能跳') - 0.1, wd('S08', 16, '能翻') - 0.1, wd('S08', 16, '能在空中') - 0.1];
/** 三张卡最终位置（整组居中） */
export const kickBox = (i: number): Box => ({ x: 960 - (3 * KC_W + 2 * KC_GAP) / 2 + i * (KC_W + KC_GAP), y: KC_Y, w: KC_W, h: KC_H });
/**
 * mode='s08'：按 KICK_ATS 逐张加入（每步整组居中）；mode='s09'：首帧即三张全在（= S08 末帧），merge 0→1 时三张收进 into 窗口（中间卡长成窗口、两侧滑入淡出）。
 */
export function KickCards({ t, mode, merge = 0, into, until }: { t: number; mode: 's08' | 's09'; merge?: number; into?: Box; until: number }) {
  const ats = KICK_ATS();
  const seg8 = segSec('S08');
  const ks = mode === 's08' ? ats.map((a) => settle(t, a, 0.5)) : [1, 1, 1];
  const xs = rowX([KC_W, KC_W, KC_W], ks.map((k) => clamp(k)), KC_GAP);
  return <>{KICK_CARDS.map((c, i) => {
    const k = clamp(ks[i]);
    if (mode === 's08' && t < ats[i]) return null;
    const base: Box = { x: xs[i], y: KC_Y, w: KC_W, h: KC_H };
    const tgt = into ?? base;
    const m = merge;
    const box: Box = i === 1 ? { x: mix(base.x, tgt.x, m), y: mix(base.y, tgt.y, m), w: mix(base.w, tgt.w, m), h: mix(base.h, tgt.h, m) }
      : { x: mix(base.x, tgt.x + tgt.w / 2 - KC_W / 2, m), y: mix(base.y, tgt.y + tgt.h / 2 - KC_H / 2, m), w: KC_W, h: KC_H };
    const op = (mode === 's08' ? clamp(k * 3) : 1) * (i === 1 ? 1 : 1 - clamp(m * 1.6));
    const at = mode === 's08' ? ats[i] : 0;
    const from = mode === 's08' ? c.from : c.from + seg8 - ats[i];
    const lab = 1 - clamp(m * 2.5);
    const wordSize = 76;
    return <div key={i} style={{ position: 'absolute', inset: 0, opacity: op, transform: `translateY(${(1 - k) * 60}px)`, zIndex: i === 1 ? 22 : 20 }}>
      <Clip src={c.src} at={at} until={until} from={from} box={box} radius={26} view={{ ...c.view, s: c.view.s * box.w / KC_W }} />
      <div style={{ position: 'absolute', left: box.x, width: box.w, top: KC_Y + KC_H + 34, textAlign: 'center', opacity: lab }}>
        <div style={{ ...textBase(i === 2 ? 66 : wordSize, 900), color: S.ink, lineHeight: 1.16, height: wordSize * 1.16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {i === 2 ? <span>能在空中<span style={{ color: S.accent }}>停几秒</span></span> : c.word}
        </div>
        <div style={{ ...textBase(26, 600), color: S.faint, marginTop: 10 }}>{c.source}</div>
      </div>
    </div>;
  })}</>;
}

// ---------- 侧视车剪影（示意） ----------
// viewBox 0 0 1000 300；车身底边 y=215，轮底 y=277。
export const CAR_W = 1000, CAR_BODY_BOTTOM = 215, CAR_WHEEL_BOTTOM = 277, CAR_ROOF = 60;
const BODY = 'M 40 200 L 40 178 Q 48 152 120 142 L 330 120 Q 420 72 520 62 Q 640 58 725 92 L 905 122 Q 958 130 962 162 L 962 203 Q 962 215 948 215 L 832 215 A 77 77 0 0 0 678 215 L 332 215 A 77 77 0 0 0 178 215 L 56 215 Q 40 215 40 200 Z';
const GLASS = 'M 360 122 Q 430 84 520 76 Q 610 73 680 98 L 640 122 Z';
/** 喷嘴点位：前 6 个朝下（车底），后 4 个朝侧面（车头两个、车尾两个）——示意，不代表真实布局 */
export const NOZ_DOWN = [110, 365, 455, 545, 635, 900].map((x) => ({ x, y: 215 }));
export const NOZ_SIDE = [{ x: 46, y: 172, dir: -1 }, { x: 52, y: 198, dir: -1 }, { x: 958, y: 150, dir: 1 }, { x: 958, y: 185, dir: 1 }];
export const NOZ_ALL = [...NOZ_DOWN.map((n) => ({ ...n, dir: 0 })), ...NOZ_SIDE];

export function CarSide({ x, y, scale, lit, down = 0, side = 0, t }: {
  x: number; y: number; scale: number; lit: number[]; down?: number; side?: number; t: number;
}) {
  const flick = (i: number) => 0.85 + 0.15 * Math.sin(t * 31 + i * 1.7);
  return <svg width={CAR_W * scale} height={300 * scale} viewBox="0 0 1000 300" style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }}>
    <defs>
      <linearGradient id="plumeD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9b9c2" stopOpacity="0.95" /><stop offset="1" stopColor="#d9d9e0" stopOpacity="0" /></linearGradient>
      <linearGradient id="plumeL" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#b9b9c2" stopOpacity="0.95" /><stop offset="1" stopColor="#d9d9e0" stopOpacity="0" /></linearGradient>
      <linearGradient id="plumeR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#b9b9c2" stopOpacity="0.95" /><stop offset="1" stopColor="#d9d9e0" stopOpacity="0" /></linearGradient>
    </defs>
    {/* 气流（在车身下层） */}
    {down > 0 && NOZ_DOWN.map((n, i) => { const L = 190 * down * flick(i); return <path key={'d' + i} d={`M ${n.x - 11} ${n.y} L ${n.x + 11} ${n.y} L ${n.x + 30} ${n.y + L} L ${n.x - 30} ${n.y + L} Z`} fill="url(#plumeD)" />; })}
    {side > 0 && NOZ_SIDE.map((n, i) => { const L = 170 * side * flick(i + 7); const x2 = n.x + n.dir * L; return <path key={'s' + i} d={`M ${n.x} ${n.y - 9} L ${n.x} ${n.y + 9} L ${x2} ${n.y + 22} L ${x2} ${n.y - 22} Z`} fill={n.dir < 0 ? 'url(#plumeL)' : 'url(#plumeR)'} />; })}
    <path d={BODY} fill={S.dark} />
    <path d={GLASS} fill="#3a3a40" />
    {[255, 755].map((cx) => <g key={cx}><circle cx={cx} cy={215} r={62} fill="#2a2a2f" /><circle cx={cx} cy={215} r={30} fill="#8a8a92" /><circle cx={cx} cy={215} r={10} fill="#2a2a2f" /></g>)}
    {NOZ_ALL.map((n, i) => {
      const k = clamp(lit[i] ?? 0);
      return <g key={'n' + i}>
        <circle cx={n.x} cy={n.y} r={mix(9, 15, k)} fill={k > 0.01 ? '#fff' : '#55555c'} />
        {k > 0.01 && <circle cx={n.x} cy={n.y} r={9 * k} fill={S.accent} />}
        {k > 0.01 && k < 1 && <circle cx={n.x} cy={n.y} r={15 + 30 * k} fill="none" stroke={S.accent} strokeWidth={4} opacity={1 - k} />}
      </g>;
    })}
  </svg>;
}

/** 角落“示意”小标（白底时用） */
export const SchemaTag = ({ x, y, opacity = 1 }: { x: number; y: number; opacity?: number }) => opacity <= 0 ? null :
  <div style={{ position: 'absolute', left: x, top: y, height: 44, paddingInline: 18, borderRadius: 22, background: '#f1f1f4', display: 'flex', alignItems: 'center', opacity, zIndex: 40 }}>
    <span style={{ ...textBase(26, 600), color: S.muted }}>示意</span>
  </div>;

/** 粗箭头（力的方向），从 (x, y0) 指到 (x, y1) */
export function ForceArrow({ x, y0, y1, color, w = 26, opacity = 1 }: { x: number; y0: number; y1: number; color: string; w?: number; opacity?: number }) {
  const dir = Math.sign(y1 - y0) || 1, L = Math.abs(y1 - y0);
  if (L < 2 || opacity <= 0) return null;
  const head = Math.min(56, L * 0.6);
  const yh = y1 - dir * head;
  const top = Math.min(y0, y1) - 40, h = L + 80;
  return <svg width={w * 4} height={h} style={{ position: 'absolute', left: x - w * 2, top, overflow: 'visible', opacity, zIndex: 45 }}>
    <path d={`M ${w * 2 - w / 2} ${y0 - top} L ${w * 2 + w / 2} ${y0 - top} L ${w * 2 + w / 2} ${yh - top} L ${w * 2 + w * 1.5} ${yh - top} L ${w * 2} ${y1 - top} L ${w * 2 - w * 1.5} ${yh - top} L ${w * 2 - w / 2} ${yh - top} Z`} fill={color} />
  </svg>;
}
