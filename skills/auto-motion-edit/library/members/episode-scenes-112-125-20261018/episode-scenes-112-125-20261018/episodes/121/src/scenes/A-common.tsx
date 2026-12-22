// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// A 组（S01–S03）组内小件。只在 A 组用；需要提成共享件时报主会话。
// 来源：Seg = 108 大播放组件外壳（ClipWindow）+ T09n 跳切，框/取景每帧可变；GradSticker = 产品君式快报贴纸（本期 Fred 指定的唯一渐变）；
// Wave = 声波条（毛刷高亮式逐条刷出）；StepChain = 三步胶囊逐个点亮（T20j 步骤点亮）；Tag = 小标签。
import React, { CSSProperties } from 'react';
import { Freeze, Sequence, useVideoConfig } from 'remotion';
import { S, clamp, mix, p, q, settle, textWidth } from '../kit/theme';
import { Box, abs, center, textBase } from '../kit/ui';
import { ClipWindow } from '../components/g4';

export type V = { fx: number; fy: number; s: number };
/** 按框的“铺满”倍数再推近 z 倍取景（源像素 fx, fy 为中心） */
export const zv = (box: Box, fx: number, fy: number, z = 1): V => ({ fx, fy, s: Math.max(box.w / 1920, box.h / 1080) * z });
export const FULL: Box = { x: 0, y: 0, w: 1920, h: 1080 };

/** 一段片段：场景秒 at→until 播 src 的 from 秒起；box / view 每帧可变；freeze=只显示 from 那一帧 */
export function Seg({ src, at, until, from, rate = 1, box, view, freeze = false, radius = 24, shadow, style, children }: {
  src: string; at: number; until: number; from: number; rate?: number; box: Box; view?: V; freeze?: boolean; radius?: number; shadow?: string;
  style?: CSSProperties; children?: React.ReactNode;
}) {
  const { fps } = useVideoConfig();
  const a = Math.round(at * fps), d = Math.max(1, Math.round(until * fps) - a);
  const w = <ClipWindow src={src} box={box} from={from} rate={rate} view={view} radius={radius} shadow={shadow} style={style}>{children}</ClipWindow>;
  return <Sequence from={a} durationInFrames={d} layout="none">{freeze ? <Freeze frame={0}>{w}</Freeze> : w}</Sequence>;
}

/** 左上渐变胶囊贴纸（紫 #8554E8→#B57BEE，白字粗体，0.3s 内落定，无回弹） */
export function GradSticker({ t, at, out = 1e9, text, enabled = false }: { t: number; at: number; out?: number; text: string; enabled?: boolean }) {
  if (!enabled) return null;   // 入库注：渐变是 121 当期唯一例外，默认关闭
  const e = settle(t, at, 0.5), o = q(t, out, out + 0.3);
  if (t < at || o >= 1) return null;
  const size = 46, H = 92, w = textWidth(text, size) * 1.03 + H * 0.9;
  return <div style={{ position: 'absolute', left: 70, top: 46, width: w, height: H, borderRadius: H / 2, background: 'linear-gradient(90deg, #8554E8 0%, #B57BEE 100%)',
    boxShadow: '0 12px 26px rgba(80,40,160,0.35)', ...center, transform: `translateY(${-o * 40}px) scale(${mix(0.6, 1, clamp(e))})`, transformOrigin: '0 50%',
    opacity: clamp(e * 3) * (1 - o), zIndex: 96 }}>
    <span style={{ ...textBase(size, 900), color: '#fff' }}>{text}</span>
  </div>;
}

/** 紫色声波条（白底小卡上，左→右刷出，条高按确定性正弦跳动） */
export function Wave({ t, at, out = 1e9, x, y, w = 460, h = 84, bars = 30, live = true }: { t: number; at: number; out?: number; x: number; y: number; w?: number; h?: number; bars?: number; live?: boolean }) {
  const e = p(t, at, at + 0.5), o = q(t, out, out + 0.3);
  if (e <= 0 || o >= 1) return null;
  const pad = 22, bw = (w - pad * 2) / bars;
  return <div style={{ ...abs({ x, y, w, h }), borderRadius: h / 2, background: '#fff', boxShadow: S.capsuleShadow, opacity: (1 - o) * clamp(e * 3),
    transform: `translateY(${(1 - e) * 16}px)`, zIndex: 56, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', left: pad, top: 0, width: w - pad * 2, height: h, clipPath: `inset(0 ${(1 - e) * 100}% 0 0)` }}>
      {Array.from({ length: bars }).map((_, i) => {
        const tt = live ? t : at;
        const k = 0.22 + 0.78 * Math.abs(Math.sin(i * 1.7 + tt * 9) * Math.sin(i * 0.53 + tt * 4.3 + 1));
        const bh = (h - 30) * k;
        return <div key={i} style={{ position: 'absolute', left: i * bw + bw * 0.22, top: (h - bh) / 2, width: bw * 0.56, height: bh, borderRadius: bw, background: S.accent }} />;
      })}
    </div>
  </div>;
}

/** 三步胶囊（逐个点亮：亮=黑底白字，未亮=白底灰字） */
export function StepChain({ t, at, out = 1e9, cx, cy, items, lit, size = 44 }: { t: number; at: number; out?: number; cx: number; cy: number; items: string[]; lit: number[]; size?: number }) {
  const e = settle(t, at, 0.5), o = q(t, out, out + 0.3);
  if (t < at || o >= 1) return null;
  const H = size * 1.9, arrow = 64;
  const ws = items.map((s) => textWidth(s, size) * 1.03 + H * 0.8);
  const total = ws.reduce((a, b) => a + b, 0) + arrow * (items.length - 1);
  let x = cx - total / 2;
  return <div style={{ position: 'absolute', inset: 0, opacity: clamp(e * 3) * (1 - o), transform: `translateY(${(1 - clamp(e)) * -30}px)`, zIndex: 58 }}>
    {items.map((s, i) => {
      const left = x; x += ws[i] + arrow;
      const k = p(t, lit[i], lit[i] + 0.3);
      return <React.Fragment key={i}>
        <div style={{ position: 'absolute', left, top: cy - H / 2, width: ws[i], height: H, borderRadius: H / 2, background: k > 0.5 ? S.dark : '#fff',
          boxShadow: S.capsuleShadow, ...center, transform: `scale(${1 + 0.06 * Math.sin(Math.PI * k)})` }}>
          <span style={{ ...textBase(size, 900), color: k > 0.5 ? '#fff' : S.faint }}>{s}</span>
        </div>
        {i < items.length - 1 && <div style={{ position: 'absolute', left: left + ws[i], top: cy - H / 2, width: arrow, height: H, ...center }}>
          <span style={{ ...textBase(size, 900), color: p(t, lit[i + 1], lit[i + 1] + 0.3) > 0.5 ? S.ink : '#fff', textShadow: '0 2px 6px #0006' }}>→</span>
        </div>}
      </React.Fragment>;
    })}
  </div>;
}

/** 来源小字（区间内常亮，不淡入淡出；跳切时跟着换） */
export function srcOn(t: number, a: number, b: number) { return t >= a && t < b; }
