// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S15–S18 共用：五步清单（T21d SaveChecklist 的可截图清单 + 逐条打勾，本期适配）放在一张大画布上，
// 镜头逐块推近（116 S12 的 quintic 相机 camAt）：推到第 i 行时该行留在画面上沿，行下方展开演示面板（屏幕坐标，局部演示）。
// RenderCard：S15 末 / S16 首的终端卡（116 真实渲染输出 + 成片文件路径）。
import React from 'react';
import { S, accentOn, clamp, mix, p, q, quintic, springAt } from '../kit/theme';
import { Box, Surface, abs, between, center, textBase } from '../kit/ui';
import { TermWindow, type TLine } from './shared';

// ---------------- S15 末 / S16 首：终端卡 ----------------
export const RENDER_LINES: TLine[] = [
  { text: 'python3 render/final.py', kind: 'cmd' },
  { text: '✓ 拼画面', kind: 'ok' },
  { text: '✓ 渲音效轨', kind: 'ok' },
  { text: '✓ 混音压峰', kind: 'ok' },
  { text: '✓ 加 BGM', kind: 'ok' },
  { text: '✓ 02_最终输出/EP116-Opus55-v1-4K60.mp4', kind: 'ok' },
  { text: '', kind: 'prompt' },
];
/** 终端卡内容（卡本身由调用方给圆角/阴影/裁切）。w,h = 卡尺寸 */
export function RenderCard({ w, h, t }: { w: number; h: number; t: number }) {
  return <TermWindow box={{ x: 0, y: 0, w, h }} t={t} lines={RENDER_LINES} fontSize={32 * w / 1100} style={{ borderRadius: 0, boxShadow: 'none' }} />;
}

// ---------------- 清单 ----------------
export const PAPER: Box = { x: 500, y: 125, w: 920, h: 760 };
export const STEP_TEXT = ['打开终端', '跟 AI 要完整命令', '粘贴，回车', '看懂它在说什么', '想停：Control + C'];
const STEP_HL = ['终端', '完整命令', '回车', '看懂', 'Control + C'];
const STEP_HINT = ['⌘ + 空格，搜“终端”', '含先进哪个文件夹', '复制 → 粘贴 → 回车', '跑完 / 还在跑 / 报错', '中断运行'];
const TITLE_Y = 58, ROW0 = 190, ROW_H = 108;
export const rowBox = (i: number): Box => ({ x: PAPER.x + 30, y: PAPER.y + ROW0 + i * ROW_H, w: PAPER.w - 60, h: ROW_H - 8 });

// ---------------- 镜头 ----------------
export type Cam = { cx: number; cy: number; z: number };
export const CAM_FULL: Cam = { cx: 960, cy: 540, z: 1 };
const Z = 1.5;
/** 推到第 i 行：行中心落在屏幕 y≈215，行左缘约 x=200 */
export const camRow = (i: number): Cam => { const r = rowBox(i); return { cx: r.x + 10 + (960 - 200) / Z, cy: r.y + r.h / 2 + (540 - 215) / Z, z: Z }; };
export function camAt(t: number, keys: { t: number; cam: Cam; dur?: number }[]): Cam {
  let cur = keys[0].cam;
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (t <= k.t) break;
    const v = quintic(t, k.t, k.t + (k.dur ?? 0.6));
    cur = { cx: mix(cur.cx, k.cam.cx, v), cy: mix(cur.cy, k.cam.cy, v), z: mix(cur.z, k.cam.z, v) };
  }
  return cur;
}
export const camTransform = (c: Cam) => `translate(960px, 540px) scale(${c.z}) translate(${-c.cx}px, ${-c.cy}px)`;

/** 演示面板（屏幕坐标）：行下方展开 */
export const PANEL: Box = { x: 140, y: 330, w: 1640, h: 550 };

function Check({ v, n }: { v: number; n: number }) {
  const s = 64;
  const fill = clamp(v * 6);
  const grow = mix(0.5, 1, clamp(v * 2.2));
  const stroke = clamp((v - 0.25) / 0.6);
  return <div style={{ position: 'relative', width: s, height: s, flex: 'none' }}>
    <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `4px solid ${S.ink}`, boxSizing: 'border-box', opacity: 1 - fill, ...center }}>
      <span style={{ ...textBase(34, 900), lineHeight: 1, color: S.ink }}>{n}</span>
    </div>
    {fill > 0 && <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: S.dark, opacity: fill, transform: `scale(${grow})` }}>
      <svg width={s} height={s} viewBox="0 0 24 24" style={{ position: 'absolute', inset: 0 }}>
        <path d="M6.6 12.4 L10.4 16 L17.6 8.4" stroke="#fff" strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="17" strokeDashoffset={17 * (1 - stroke)} />
      </svg>
    </div>}
  </div>;
}

/**
 * 清单画布。rowsIn[i]：第 i 行出现进度；ticks[i]：打勾进度；focus：当前推近的行（-1 无）与 spot 压暗进度；
 * snap：截图那一下（白闪 + 轻按）；numPulse：数字一起弹一下（“就五步”）。
 */
export function StepsPaper({ cam, rowsIn, ticks, titleIn = 1, snap = 0, numPulse = 0, clip }: {
  cam: Cam; rowsIn: number[]; ticks: number[]; focus?: number; spot?: number; titleIn?: number; snap?: number; numPulse?: number; clip?: Box;
}) {
  // 推近时（z→1.5）纸面收成“只剩当前这一行”的白卡：标题和其余行淡出、裁到卡外，不留半截字，也不压灰
  const solo = clamp((cam.z - 1) / (Z - 1));
  const focusF = clamp((cam.cy - (540 - 215) / Z - (ROW_H - 8) / 2 - PAPER.y - ROW0) / ROW_H, 0, 4);
  const rowCard: Box = { x: PAPER.x + 6, y: PAPER.y + ROW0 + focusF * ROW_H - 14, w: PAPER.w - 12, h: ROW_H - 8 + 28 };
  const box = clip ?? (solo > 0 ? between(PAPER, rowCard, solo) : PAPER);
  const press = Math.sin(clamp(snap) * Math.PI) * 0.012;
  const flash = snap > 0 && snap < 1 ? (1 - snap) * 0.7 : 0;
  const tOp = titleIn * (1 - clamp(solo * 2));
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: camTransform(cam) }}>
    <Surface box={box} style={{ transform: `scale(${1 - press})` }}>
      <div style={{ position: 'absolute', left: PAPER.x - box.x, top: PAPER.y - box.y, width: PAPER.w, height: PAPER.h }}>
        <div style={{ position: 'absolute', left: 60, top: TITLE_Y, opacity: tOp, transform: `translateY(${(1 - titleIn) * 14}px)`, ...textBase(64, 900), color: S.ink }}>
          真要自己跑：<span style={{ color: accentOn(false) }}>五步</span>不懵
        </div>
        {/* 截图相机角标 */}
        <div style={{ position: 'absolute', right: 52, top: TITLE_Y + 2, width: 82, height: 70, borderRadius: 18, background: S.dark, ...center, opacity: tOp, transform: `scale(${1 + 0.25 * Math.sin(clamp(snap) * Math.PI)})` }}>
          <svg width={50} height={42} viewBox="0 0 50 42"><path d="M5 10h9l4-6h14l4 6h9v28H5z" fill="none" stroke="#fff" strokeWidth={4} strokeLinejoin="round" /><circle cx={25} cy={23} r={8} fill="none" stroke="#fff" strokeWidth={4} /></svg>
        </div>
        <div style={{ position: 'absolute', left: 60, right: 60, top: ROW0 - 22, height: 3, borderRadius: 2, background: S.ink, opacity: 0.08 * tOp }} />
        {STEP_TEXT.map((s, i) => {
          const r = rowBox(i);
          const a = (rowsIn[i] ?? 0) * mix(1, clamp(1 - Math.abs(i - focusF) * 1.4), solo);
          if (a <= 0.001) return null;
          const hl = STEP_HL[i];
          const k = s.indexOf(hl);
          const lit = clamp((ticks[i] ?? 0) * 3);
          const np = numPulse > 1 ? 1 + (numPulse - 1) * 0.5 : 1;
          return <div key={i} style={{ position: 'absolute', left: r.x - PAPER.x, top: r.y - PAPER.y, width: r.w, height: r.h, display: 'flex', alignItems: 'center', gap: 30,
            opacity: a, transform: `translateY(${(1 - (rowsIn[i] ?? 0)) * 18}px)` }}>
            <div style={{ transform: `scale(${np})` }}><Check v={ticks[i] ?? 0} n={i + 1} /></div>
            <span style={{ ...textBase(56, 900), color: S.ink }}>{s.slice(0, k)}<span style={{ color: lit > 0.5 ? accentOn(false) : S.ink }}>{hl}</span>{s.slice(k + hl.length)}</span>
            <span style={{ marginLeft: 'auto', ...textBase(30, 500), color: S.muted }}>{STEP_HINT[i]}</span>
          </div>;
        })}
      </div>
      {flash > 0 && <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: flash }} />}
    </Surface>
  </div>;
}

/** 演示面板：从行下沿往下展开（u 0..1），children 用面板内坐标（1640×550） */
export function StepPanel({ u, children }: { u: number; children: React.ReactNode }) {
  if (u <= 0.001) return null;
  const h = PANEL.h * u;
  return <div style={{ ...abs({ x: PANEL.x, y: PANEL.y, w: PANEL.w, h }), borderRadius: S.radius, background: '#fff', boxShadow: '0 20px 44px rgba(0,0,0,0.16)', overflow: 'hidden', zIndex: 20 }}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: PANEL.w, height: PANEL.h, opacity: clamp((u - 0.4) / 0.6) }}>{children}</div>
  </div>;
}
export const unfoldAt = (t: number, a: number, b?: number) => p(t, a, a + 0.32) * (b === undefined ? 1 : 1 - q(t, b, b + 0.2));
export const pop = (t: number, a: number) => { const s = springAt(t, a, 0.5); return { op: clamp((t - a) / 0.08), sc: mix(0.6, 1, clamp(s)) * (s > 1 ? s : 1) }; };
