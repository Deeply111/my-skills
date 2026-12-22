// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// s17-Gauge：T14f Gauge 的本期适配版（S17 用）——“Codex 输出质量（Fred 打分）”从 40 走到 60。
// 改动：① 时间由外部传 t；② 指针起点不是 0，而是停在 40（灰色旧刻度标记“原来 40”），口播说到“60 分”时再摆到 60、过冲回落；
//       ③ 不分档位（Fred 的主观打分，不另编“及格/良好”这类刻度），只把 40→60 这一截弧点亮成紫色；④ 画在白卡里（卡随后压扁成 S17 的底座）。
// 只上屏口播里有的两个数：40、60；两端 0 / 100 只是量程。
import React from 'react';
import { S, clamp, mix, p, q, quintic, textWidth } from '../kit/theme';
import { textBase } from '../kit/ui';

const CX = 960, CY = 650, RM = 330, SW = 70;
const TRACK = '#e1e1e6';
const th = (f: number) => Math.PI * (1 - f);
const P = (f: number, r: number) => ({ x: CX + r * Math.cos(th(f)), y: CY - r * Math.sin(th(f)) });
const arc = (f0: number, f1: number, r: number) => {
  const a = P(f0, r), b = P(f1, r);
  return `M${a.x.toFixed(2)} ${a.y.toFixed(2)} A${r} ${r} 0 0 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
};

export const GAUGE_TITLE = 'Codex 输出质量';
export const GAUGE_NOTE = '（Fred 打分）';

/** appear：卡内元素出现起点；markAt：念到“40 分”时旧刻度跳一下；sweepAt：指针从 40 摆到 60 */
export function Gauge116({ t, appear, markAt, sweepAt, from = 40, to = 60, sweepDur = 0.7 }: {
  t: number; appear: number; markAt: number; sweepAt: number; from?: number; to?: number; sweepDur?: number;
}) {
  const f = (v: number) => clamp(v / 100);
  const grow = p(t, appear, appear + 0.55);
  const sw = quintic(t, sweepAt, sweepAt + sweepDur);
  const ov = 0.06;
  const swNeedle = sw * (1 + ov) - ov * q(t, sweepAt + sweepDur, sweepAt + sweepDur + 0.3);
  const val = mix(from, to, swNeedle);
  const num = Math.round(mix(from, to, sw));
  const needleF = f(val) * grow + 0 * (1 - grow);
  const angle = (th(needleF) * 180) / Math.PI;
  const pulse = Math.sin(Math.PI * clamp((t - markAt) / 0.45));
  const landed = p(t, sweepAt + sweepDur, sweepAt + sweepDur + 0.35);
  const tSize = 64;
  const titleW = textWidth(GAUGE_TITLE, tSize) + textWidth(GAUGE_NOTE, 46);
  const old = P(f(from), RM + SW / 2 + 52);
  const now = P(f(to), RM + SW / 2 + 52);
  const L = RM + 4, back = 36;
  return <>
    <div style={{ position: 'absolute', left: 960 - titleW / 2, top: 130, display: 'flex', alignItems: 'baseline', opacity: p(t, appear, appear + 0.4) }}>
      <span style={{ ...textBase(tSize, 900), color: S.ink }}>{GAUGE_TITLE}</span>
      <span style={{ ...textBase(46, 500), color: S.muted }}>{GAUGE_NOTE}</span>
    </div>
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      {grow > 0.001 && <path d={arc(0, Math.max(0.001, grow), RM)} fill="none" stroke={TRACK} strokeWidth={SW} />}
      {sw > 0.001 && <path d={arc(f(from), f(val), RM)} fill="none" stroke={S.accent} strokeWidth={SW + 10} />}
      {/* 旧刻度：40 处一道灰色短线（念到“40 分”时跳一下） */}
      {grow > 0.5 && (() => {
        const a = P(f(from), RM - SW / 2 - 16), b = P(f(from), RM + SW / 2 + 16);
        return <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={S.faint} strokeWidth={8 + 4 * pulse} strokeLinecap="round" />;
      })()}
      <g transform={`translate(${CX} ${CY}) rotate(${-angle})`} style={{ filter: 'drop-shadow(10px 10px 8px rgba(0,0,0,0.28))', opacity: grow }}>
        <path d={`M${L} 0 L0 -16 L${-back} -8 L${-back} 8 L0 16 Z`} fill={S.dark} />
      </g>
      <circle cx={CX} cy={CY} r={34 * grow} fill={S.dark} />
      <circle cx={CX} cy={CY} r={12 * grow} fill="#fff" />
    </svg>
    {/* 刻度字：0 / 100 量程，40 旧（灰），60 新（紫，落定后出现） */}
    {[0, 100].map((v) => {
      const pt = P(f(v), RM);
      return <div key={v} style={{ position: 'absolute', left: pt.x - 60, width: 120, top: CY + 22, textAlign: 'center', ...textBase(40, 900), color: S.faint, opacity: p(t, appear + 0.2, appear + 0.6) }}>{v}</div>;
    })}
    <div style={{ position: 'absolute', left: old.x - 120, top: old.y - 30, width: 120, textAlign: 'right', ...textBase(44 * (1 + 0.15 * pulse), 900), color: S.faint, opacity: p(t, appear + 0.3, appear + 0.7) }}>40</div>
    {landed > 0 && <div style={{ position: 'absolute', left: now.x + 24, top: now.y - 30, ...textBase(52, 900), color: S.accent, opacity: landed, transform: `translateY(${(1 - landed) * 16}px)` }}>60</div>}
    {/* 中央读数 */}
    <div style={{ position: 'absolute', left: 660, width: 600, top: CY + 64, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 10, opacity: p(t, appear + 0.2, appear + 0.6) }}>
      <span style={{ ...textBase(150, 900), lineHeight: 1, fontVariantNumeric: 'tabular-nums', color: sw > 0.98 ? S.accent : S.ink }}>{num}</span>
      <span style={{ ...textBase(60, 900), color: S.ink }}>分</span>
    </div>
  </>;
}
