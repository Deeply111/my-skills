// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// C 组（S08–S10）本期小件。动作来源：
//   Stamp ← 119 S01 PaidTag 的“划掉”改成盖章（落下压一下、轻转角，不回弹）
//   DocCard ← 116 s08-FileRow 白卡（标题 + 灰色文字行，行可逐条变化）
//   TipPill ← 117 UseCard 黑卡打勾（缩成胶囊：勾 + 一句话）
import React, { CSSProperties } from 'react';
import { S, clamp, mix, p, q, settle, textWidth } from '../kit/theme';
import { Box, abs, center, textBase } from '../kit/ui';
import { MarkIcon, Mark } from '../components/g4';

export const RED = '#19191c';

/** 盖章：(cx, cy) 中心，at 起 0.28s 从 1.5 倍压到 1 倍（无回弹），红框红字，轻转角。 */
export function Stamp({ t, at, cx, cy, text, size = 46, rot = -8, color = RED, out = 1e9, style }: {
  t: number; at: number; cx: number; cy: number; text: string; size?: number; rot?: number; color?: string; out?: number; style?: CSSProperties;
}) {
  if (t < at) return null;
  const e = p(t, at, at + 0.28), o = q(t, out, out + 0.3);
  if (o >= 1) return null;
  const H = size * 1.7, w = textWidth(text, size) * 1.04 + size * 1.2;
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - H / 2, width: w, height: H, borderRadius: 14, border: `6px solid ${color}`,
    background: 'rgba(255,255,255,0.92)', ...center, transform: `rotate(${rot}deg) scale(${mix(1.5, 1, e)})`, opacity: clamp(e * 2.5) * (1 - o), zIndex: 75, ...style }}>
    <span style={{ ...textBase(size, 900), color, letterSpacing: 2 }}>{text}</span>
  </div>;
}

/** 勾/叉/半 + 一句话的胶囊（白底或黑底），(cx, cy) 中心。 */
export function TipPill({ t, at, cx, cy, text, mark = 'good', size = 46, dark = false, out = 1e9, keyWord, style }: {
  t: number; at: number; cx: number; cy: number; text: string; mark?: Mark; size?: number; dark?: boolean; out?: number; keyWord?: string; style?: CSSProperties;
}) {
  if (t < at) return null;
  const e = settle(t, at, 0.5), o = q(t, out, out + 0.3);
  if (o >= 1) return null;
  const H = size * 1.9, r = size * 0.55;
  const w = r * 2 + 22 + textWidth(text, size) * 1.03 + H * 0.7;
  const ki = keyWord ? text.indexOf(keyWord) : -1;
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - H / 2, width: w, height: H, borderRadius: H / 2, background: dark ? S.dark : '#fff',
    boxShadow: dark ? S.capsuleShadow : '0 14px 30px rgba(0,0,0,0.14)', display: 'flex', alignItems: 'center', gap: 22, paddingLeft: H * 0.26,
    opacity: clamp(e * 3) * (1 - o), transform: `translateY(${(1 - clamp(e)) * 26}px) scale(${mix(1, 0.92, o)})`, zIndex: 70, ...style }}>
    <MarkIcon mark={mark} r={r} t={t} at={at + 0.1} />
    <span style={{ ...textBase(size, 900), color: dark ? '#fff' : S.ink, whiteSpace: 'nowrap' }}>
      {ki >= 0 ? <>{text.slice(0, ki)}<span style={{ color: dark ? S.accentDark : S.accent }}>{keyWord}</span>{text.slice(ki + keyWord!.length)}</> : text}
    </span>
  </div>;
}
export const tipWidth = (text: string, size = 46) => size * 1.1 + 22 + textWidth(text, size) * 1.03 + size * 1.9 * 0.7;

/** 灰色文字行（模拟文档正文），k=0..1 控制每行从灰到墨；widths 为每行占宽比例。 */
export function TextLines({ box, widths, h = 18, gap = 22, color = '#dcdce1', style }: { box: Box; widths: number[]; h?: number; gap?: number; color?: string; style?: CSSProperties }) {
  return <div style={{ ...abs(box), ...style }}>
    {widths.map((w, i) => <div key={i} style={{ position: 'absolute', left: 0, top: i * (h + gap), width: `${w * 100}%`, height: h, borderRadius: h / 2, background: color }} />)}
  </div>;
}

/** 段尾沉出：整组下沉 + 微缩（不半透明溶解）。k: 0→1 */
export const sink = (k: number): CSSProperties => ({ position: 'absolute', inset: 0, transform: `translateY(${k * k * 900}px) scale(${mix(1, 0.94, k)})`, transformOrigin: '960px 600px' });
