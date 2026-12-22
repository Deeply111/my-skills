// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// B 组（S04–S07）本期小件，只在本组用。来源：
//   Clip / ClipSchedule ← g4 ClipWindow（108 大播放组件外壳）+ T09n 等待跳切（片段内跳到要讲的时刻，不原速等）
//   CubeBar ← T12m CubeTurn 的棱柱翻面（去掉组件自带进场，改成从左上章节标题长出来、翻完再收回左上）
//   PromptCard ← INT03 浮起输入框（白卡 + 打字机 + 黑色发送钮按下；不画任何产品品牌）
//   MarkPill ← 117 UseCard 打勾/叉胶囊（图标用 g4 MarkIcon）
//   StatCard ← T14 数字落定（等宽数字右对齐不跳位）
import React, { CSSProperties } from 'react';
import { Freeze, Sequence, useVideoConfig } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, abs, center, textBase } from '../kit/ui';
import { CHAPTERS, ClipWindow, MarkIcon, Mark, ChapterHeader } from '../components/g4';
import { HEADER } from '../components/ep';

export const RED = '#19191c';

/** 一段片段：从场景秒 at 开始，播放片段内 from 秒起的画面，到 until 结束；freeze=只显示 from 那一帧。 */
export function Clip({ src, at, until, from, rate = 1, box, view, freeze = false, style, children, radius }: {
  src: string; at: number; until: number; from: number; rate?: number; box: Box; view?: { fx: number; fy: number; s: number };
  freeze?: boolean; style?: CSSProperties; children?: React.ReactNode; radius?: number;
}) {
  const { fps } = useVideoConfig();
  const a = Math.round(at * fps), d = Math.max(1, Math.round(until * fps) - a);
  const win = <ClipWindow src={src} box={box} from={from} rate={rate} view={view} style={style} radius={radius}>{children}</ClipWindow>;
  return <Sequence from={a} durationInFrames={d} layout="none">{freeze ? <Freeze frame={0}>{win}</Freeze> : win}</Sequence>;
}
export type Cut = { at: number; src: string; from: number; rate?: number; freeze?: boolean };
/** 同一个窗口里按口播跳切：cuts 按 at 升序；最后一段播到 end。 */
export function ClipSchedule({ cuts, end, box, view, style, children }: { cuts: Cut[]; end: number; box: Box; view?: { fx: number; fy: number; s: number }; style?: CSSProperties; children?: React.ReactNode }) {
  return <>{cuts.map((c, i) => <Clip key={i} src={c.src} at={c.at} until={i + 1 < cuts.length ? cuts[i + 1].at : end} from={c.from} rate={c.rate} freeze={c.freeze}
    box={box} view={view} style={style}>{children}</Clip>)}</>;
}

// ---------- 章节标题几何（与 ep.tsx ToolHeader 同一套数） ----------
export const headerW = (name: string) => 26 + 64 + 18 + textWidth(name, 40) * 1.03 + 36;
export const headerBox = (ch: number): Box => ({ x: HEADER.x, y: HEADER.y, w: headerW(CHAPTERS[ch - 1].name), h: HEADER.h });
export const headerCenter = (ch: number) => { const b = headerBox(ch); return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; };
/** 常驻左上标题，可整体淡入淡出（不重新入场） */
export const HeaderStay = ({ t, ch, opacity = 1 }: { t: number; ch: number; opacity?: number }) =>
  opacity <= 0.001 ? null : <div style={{ position: 'absolute', inset: 0, opacity, zIndex: 60 }}><ChapterHeader t={t} ch={ch} at={-5} /></div>;

// ---------- T12m 方块翻面（本期适配） ----------
const CH = 250, NUM = 128, PAD = 96, GAP = 54;
const pad2 = (n: number) => String(n).padStart(2, '0');
function Face({ num, title, size, w, numColor }: { num: string; title: string; size: number; w: number; numColor: string }) {
  return <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: CH, background: S.dark, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: GAP, backfaceVisibility: 'hidden' }}>
    <span style={{ ...textBase(NUM, 900), lineHeight: 1, color: numColor, fontVariantNumeric: 'tabular-nums' }}>{num}</span>
    <span style={{ ...textBase(size, 400, S.display), lineHeight: 1, color: '#fff' }}>{title}</span>
  </div>;
}
/** prev→now 两章；turn 0..1 翻面进度；cx, cy, scale 为方块中心与整体缩放 */
export function CubeBar({ prev, now, turn, cx, cy, scale, opacity = 1 }: { prev: number; now: number; turn: number; cx: number; cy: number; scale: number; opacity?: number }) {
  const tp = CHAPTERS[prev - 1].name, tn = CHAPTERS[now - 1].name;
  const sz = (s: string) => Math.min(132, 1100 / Math.max(1, textWidth(s, 1)));
  const W = Math.max(980, ...[tp, tn].map((s) => PAD * 2 + textWidth('00', NUM) + GAP + textWidth(s, sz(s))));
  const lift = Math.sin(turn * Math.PI) * 0.06;
  return <div style={{ position: 'absolute', left: cx - W / 2, top: cy - CH / 2, width: W, height: CH, perspective: 2400, opacity, transform: `scale(${scale * (1 + lift)})`, zIndex: 70 }}>
    <div style={{ position: 'absolute', inset: 0, borderRadius: 30, boxShadow: S.capsuleShadow, transform: `scaleY(${mix(1, 0.72, Math.sin(turn * Math.PI))})` }} />
    <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `translateZ(${-CH / 2}px) rotateX(${90 * turn}deg)` }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translateZ(${CH / 2}px)`, backfaceVisibility: 'hidden' }}>
        <Face num={pad2(prev)} title={tp} size={sz(tp)} w={W} numColor={S.faint} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: 30, background: '#000', opacity: clamp(turn * 1.4) * 0.55 }} />
      </div>
      <div style={{ position: 'absolute', inset: 0, transform: `rotateX(-90deg) translateZ(${CH / 2}px)`, backfaceVisibility: 'hidden' }}>
        <Face num={pad2(now)} title={tn} size={sz(tn)} w={W} numColor={S.accentDark} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: 30, background: '#000', opacity: clamp((1 - turn) * 1.4) * 0.55 }} />
      </div>
    </div>
  </div>;
}

// ---------- 提示词卡（白卡 + 打字 + 发送钮） ----------
export const PROMPT_LINE = 56;
export function PromptCard({ box, lines, t, typeFrom, typeDur, sendAt = 1e9, fs = 34, extra = [] }: {
  box: Box; lines: string[]; t: number; typeFrom: number; typeDur: number; sendAt?: number; fs?: number;
  extra?: { text: string; at: number }[];
}) {
  const first = lines.join('');
  const n = Array.from(first).length;
  const shown = Array.from(first).slice(0, Math.floor(clamp((t - typeFrom) / typeDur) * n)).join('');
  const send = p(t, sendAt, sendAt + 0.12) * (1 - p(t, sendAt + 0.12, sendAt + 0.32));
  const blink = Math.floor(t * 2.4) % 2 === 0 && t < sendAt;
  const ex = extra.filter((e) => t >= e.at);
  const BTN = 56;
  return <div style={{ ...abs(box), background: '#fff', borderRadius: 30, boxShadow: '0 12px 30px rgba(0,0,0,0.10), 0 0 0 1.5px rgba(0,0,0,0.06)', overflow: 'hidden', zIndex: 40 }}>
    <div style={{ position: 'absolute', left: 32, right: 100, top: 30, display: 'flex', flexDirection: 'column', gap: PROMPT_LINE - fs * 1.16 }}>
      <div style={{ ...textBase(fs, 600), color: S.ink }}>{shown}{ex.length === 0 && <span style={{ display: 'inline-block', width: 3, height: fs, marginLeft: 3, verticalAlign: 'middle', background: blink ? S.ink : 'transparent' }} />}</div>
      {ex.map((e, i) => { const k = p(t, e.at, e.at + 0.3); return <div key={i} style={{ ...textBase(fs, 500), color: S.ink, opacity: k, transform: `translateY(${(1 - k) * 14}px)` }}>{e.text}</div>; })}
    </div>
    <div style={{ position: 'absolute', right: 22, bottom: 22, width: BTN, height: BTN, borderRadius: BTN / 2, background: '#000', ...center, transform: `scale(${1 - 0.16 * send})` }}>
      <svg width={BTN * 0.5} height={BTN * 0.5} viewBox="0 0 32 32" fill="none"><path d="M16 26V7M7 15.5L16 6.5L25 15.5" stroke="#fff" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  </div>;
}
export const promptH = (nLines: number, fs = 34) => 30 * 2 + fs * 1.16 + (nLines - 1) * PROMPT_LINE + 8;

// ---------- 勾 / 叉胶囊 ----------
export function MarkPill({ t, at, cx, cy, mark, text, size = 52, dark = false, out = 1e9 }: { t: number; at: number; cx: number; cy: number; mark: Mark; text: string; size?: number; dark?: boolean; out?: number }) {
  const e = settle(t, at, 0.5), o = q(t, out, out + 0.3);
  if (t < at || o >= 1) return null;
  const H = size * 1.9, r = size * 0.55, w = r * 2 + 20 + textWidth(text, size) * 1.03 + H * 0.7;
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - H / 2, width: w, height: H, borderRadius: H / 2, background: dark ? S.dark : '#fff', boxShadow: dark ? S.capsuleShadow : '0 14px 30px rgba(0,0,0,0.16)',
    display: 'flex', alignItems: 'center', gap: 20, paddingLeft: H * 0.26, opacity: clamp(e * 3) * (1 - o), transform: `translateY(${(1 - clamp(e)) * 24}px)`, zIndex: 70 }}>
    <MarkIcon mark={mark} r={r} t={t} at={at + 0.1} />
    <span style={{ ...textBase(size, 900), color: dark ? '#fff' : S.ink }}>{text}</span>
  </div>;
}

// ---------- 数字卡 ----------
export function StatCard({ t, at, box, value, unit, caption, done = 1e9, count = true }: {
  t: number; at: number; box: Box; value: number; unit: string; caption: string; done?: number; count?: boolean;
}) {
  const e = settle(t, at, 0.5);
  if (t < at) return null;
  const k = count ? p(t, at + 0.05, at + 0.9) : 1;
  const v = k >= 1 ? value : Math.round(value * k);
  const txt = v.toLocaleString('en-US');
  const ns = Math.min(76, (box.w - 80 - textWidth(unit, 36) - 12) / Math.max(1, textWidth(value.toLocaleString('en-US'), 1)));
  return <div style={{ ...abs(box), background: '#fff', borderRadius: 26, boxShadow: S.shadow, opacity: clamp(e * 3), transform: `translateX(${(1 - clamp(e)) * 60}px)`, zIndex: 50 }}>
    <div style={{ position: 'absolute', left: 36, top: 22, display: 'flex', alignItems: 'baseline', gap: 12 }}>
      <span style={{ ...textBase(ns, 900), color: S.ink, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{txt}</span>
      <span style={{ ...textBase(36, 900), color: S.ink }}>{unit}</span>
    </div>
    <div style={{ position: 'absolute', left: 38, bottom: 20, ...textBase(28, 600), color: S.muted }}>{caption}</div>
    <div style={{ position: 'absolute', right: 26, top: 26 }}><MarkIcon mark="good" r={24} t={t} at={done} /></div>
  </div>;
}

/** 0→1 的平移/缩放：把 box 中心从 a 搬到 b（不改宽高比时用） */
export const moveBox = (a: Box, b: Box, e: number): Box => ({ x: mix(a.x, b.x, e), y: mix(a.y, b.y, e), w: mix(a.w, b.w, e), h: mix(a.h, b.h, e) });
/** 段尾沉出（不做半透明溶解） */
export const sinkK = (t: number, T: number, dur = 0.4) => quintic(t, T - dur, T - 0.02);
