// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
/* 发布限制：本文件实现了 fred-chapter-transitions-20-20261014 批次（T12k/m/q/o/s）的动作，
 * 该批次抢先期到 2026-10-28 08:59（北京时间），期间不得进入公开 Git、release、公开 ZIP 或网站公开包（见 references/distribution-access.md）。
 * 本机制作正常使用。 */
/* ===== episode-kit / chap.tsx（本期共享件，骨架自带）=====
 * 来源：121 期 src/components/chap.tsx。
 * 沿革：121 期新建（章节翻页/方块/解码/穿过/合拢五种章节过渡 + 多段切换视频 + 数字卡），动作分别来自 T12k/T12m/T12q/T12o/T12s、108 大播放外壳、T09n 跳切、117 UseCard 勾叉胶囊、T14 数字落定。
 * 导出：CHAPTERS、headerW/headerBox/headerCenter、ChapterHeader、HeaderStay（章节常驻头）；wd（句内词卡点）、slam、moveBox、sinkK（时间/运动小工具）；
 *       BIG、WIN、Clip、Cut、ClipSchedule（大播放窗口与跳切）；ImgCard；MarkPill、MarkIcon、Mark、RED（勾叉胶囊）；StatCard（数字落定）；
 *       ChapterFlip、ChapterCube、ChapterDecode、ChapterZoom、ChapterMerge（五种章节过渡）。
 * 每期要替换：
 *   1. CHAPTERS（121 期：机器人干活/Gemini 4/软件更新/AI 进家/快速过几条，label 第一部分…）——换成本期章名，章数不限（各过渡件只按 CHAPTERS[ch-1] 取数）；
 *   2. ChapterDecode 的默认 pool 字符串（'模型代码软件版本更新图像分析速度对比开源界面'，解码动画的乱码字池）——可按本期题材换字；
 *   3. wd() 依赖 ../../lib/shell 的 page()（骨架 shell.tsx 已有），需要工程里有 src/timing.json。
 *   素材：本文件没有写死的 public 路径，Clip/ClipSchedule/ImgCard 的 src 都由场景传入。
 * 依赖：../../kit/theme、../../kit/ui、./ep（HEADER、ToolHeader）、./g4（ClipWindow、MarkIcon、Mark）、../../lib/shell（page）。
 * ===== */
// 121 期共享件（只由主会话改；分组需要新共享件写在自己的组文件里，或报给主会话）。
// 来源：章节头 = 119 ToolHeader（117 S12 段标题胶囊，左上常驻）；ChapterFlip = T12k 翻页序号（120 S02 适配）；CubeBar = T12m 方块翻面（120 S04）；
// DecodeTitle = T12q 解码定格（120 S06）；ZoomThrough = T12o 穿过序号（120 S07）；MergeTitle = T12s 左右合拢（120 S09）；
// Clip/ClipSchedule = 108 大播放组件外壳 + T09n 跳切；MarkPill = 117 UseCard 勾叉胶囊；StatCard = T14 数字落定。
import React, { CSSProperties } from 'react';
import { Freeze, Img, Sequence, staticFile, useVideoConfig } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../../kit/theme';
import { Box, abs, between, center, textBase } from '../../kit/ui';
import { HEADER, ToolHeader } from './ep';
import { ClipWindow, MarkIcon, Mark } from './g4';
import { page } from '../../lib/shell';

export { MarkIcon };
export type { Mark };
export const RED = '#19191c';

// ---------- 五个章节 ----------
export const CHAPTERS = [
  { n: 1, name: '发生了什么', label: '第一部分' },
  { n: 2, name: '轮胎的极限', label: '第二部分' },
  { n: 3, name: '第一招：吸地', label: '第三部分' },
  { n: 4, name: '第二招：喷气', label: '第四部分' },
  { n: 5, name: '为什么只能飞几秒', label: '第五部分' },
] as const;
const pad2 = (n: number) => String(n).padStart(2, '0');

// ---------- 章节头几何（与 ep.tsx ToolHeader 同一套数，无 logo） ----------
export const headerW = (name: string) => 26 + 64 + 18 + textWidth(name, 40) * 1.03 + 36;
export const headerBox = (ch: number): Box => ({ x: HEADER.x, y: HEADER.y, w: headerW(CHAPTERS[ch - 1].name), h: HEADER.h });
export const headerCenter = (ch: number) => { const b = headerBox(ch); return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; };
/** 左上常驻章节头（at=-5 = 一开场就在）；opacity 用于交接时整体显隐，不重新入场 */
export const ChapterHeader = ({ t, ch, at = -5, out = 1e9 }: { t: number; ch: number; at?: number; out?: number }) =>
  <ToolHeader t={t} n={CHAPTERS[ch - 1].n} name={CHAPTERS[ch - 1].name} at={at} out={out} />;
export const HeaderStay = ({ t, ch, opacity = 1 }: { t: number; ch: number; opacity?: number }) =>
  opacity <= 0.001 ? null : <div style={{ position: 'absolute', inset: 0, opacity, zIndex: 60 }}><ChapterHeader t={t} ch={ch} /></div>;

// ---------- 时间小工具 ----------
/** 句内词卡点：本段第 n 句里 word 的大致起点（按字宽插值；重配音后自动跟上） */
export const wd = (id: string, n: number, word: string) => {
  const c = page(id).cues[n];
  const w = (s: string) => Array.from(s).reduce((a, ch) => a + (/[\u0000-ÿ]/.test(ch) ? (ch === ' ' ? 0.15 : 0.5) : 1), 0);
  const i = c.text.indexOf(word);
  if (i < 0) throw new Error(`wd: “${word}” not in ${id}#${n} “${c.text}”`);
  return c.start + (c.end - c.start) * w(c.text.slice(0, i)) / w(c.text);
};
/** 无过冲的“砸下”：从 k 倍落到 1 */
export const slam = (t: number, at: number, d = 0.28, k = 1.55) => { const e = p(t, at, at + d); return { s: mix(k, 1, e), o: clamp((t - at) / 0.06), e }; };
export const moveBox = (a: Box, b: Box, e: number): Box => ({ x: mix(a.x, b.x, e), y: mix(a.y, b.y, e), w: mix(a.w, b.w, e), h: mix(a.h, b.h, e) });
/** 段尾沉出进度（不做半透明溶解）；配 ep.tsx 的 sinkStyle(k) 用 */
export const sinkK = (t: number, T: number, dur = 0.4) => quintic(t, T - dur, T - 0.02);

// ---------- 视频窗 ----------
/** 主视频窗默认几何（108 大播放组件 1080 舞台值） */
export const BIG: Box = { x: 60, y: 33.1, w: 1800, h: 1013.8 };
/** 留出左上章节头的大窗 */
export const WIN: Box = { x: 250, y: 160, w: 1420, h: 799 };
/** 一段片段：场景秒 at 起播片段内 from 秒，到 until 结束；freeze=只显示 from 那一帧。view 按 1920×1080 源像素取景。 */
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
export function ClipSchedule({ cuts, end, box, view, style, children, radius }: { cuts: Cut[]; end: number; box: Box; view?: { fx: number; fy: number; s: number }; style?: CSSProperties; children?: React.ReactNode; radius?: number }) {
  return <>{cuts.map((c, i) => <Clip key={i} src={c.src} at={c.at} until={i + 1 < cuts.length ? cuts[i + 1].at : end} from={c.from} rate={c.rate} freeze={c.freeze}
    box={box} view={view} style={style} radius={radius}>{children}</Clip>)}</>;
}
/** 静图卡（白底圆角阴影，cover） */
export function ImgCard({ src, box, style, radius = 24, pos = 'center', fit = 'cover', shadow = '0 18px 34px rgba(0,0,0,0.16)' }: {
  src: string; box: Box; style?: CSSProperties; radius?: number; pos?: string; fit?: 'cover' | 'contain'; shadow?: string;
}) {
  return <div style={{ ...abs(box), borderRadius: radius, overflow: 'hidden', background: '#fff', boxShadow: shadow, ...style }}>
    <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: fit, objectPosition: pos, display: 'block' }} />
  </div>;
}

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

// ---------- 数字卡（T14 数字落定） ----------
export function StatCard({ t, at, box, value, unit, caption, decimals = 0, prefix = '', count = true }: {
  t: number; at: number; box: Box; value: number; unit: string; caption: string; decimals?: number; prefix?: string; count?: boolean;
}) {
  const e = settle(t, at, 0.5);
  if (t < at) return null;
  const k = count ? p(t, at + 0.05, at + 0.9) : 1;
  const v = (k >= 1 ? value : value * k).toFixed(decimals);
  const ns = Math.min(96, (box.w - 80 - textWidth(unit, 40) - 12) / Math.max(1, textWidth(prefix + value.toFixed(decimals), 1)));
  return <div style={{ ...abs(box), background: '#fff', borderRadius: 28, boxShadow: S.shadow, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 50}px)`, zIndex: 50 }}>
    <div style={{ position: 'absolute', left: 38, top: 26, display: 'flex', alignItems: 'baseline', gap: 12 }}>
      <span style={{ ...textBase(ns, 900), color: S.ink, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{prefix}{v}</span>
      <span style={{ ...textBase(40, 900), color: S.ink }}>{unit}</span>
    </div>
    <div style={{ position: 'absolute', left: 40, bottom: 24, ...textBase(30, 600), color: S.muted }}>{caption}</div>
  </div>;
}

// =====================================================================
// 章节过渡（每章一种，动作取自已入库的 T12 系列；都以左上章节头收尾）
// =====================================================================

// ---------- T12k 翻页序号：黑窗由 fromBox 撑满 → 00→0n 翻页 → 章名上推 → 收成左上章节头 ----------
const FC_W = 270, FC_H = 380, FC_GAP = 26, FC_DIGIT = 330;
function FlipHalf({ d, part, style }: { d: string; part: 'top' | 'bottom'; style?: CSSProperties }) {
  return <div style={{ position: 'absolute', left: 0, top: part === 'top' ? 0 : FC_H / 2, width: FC_W, height: FC_H / 2, overflow: 'hidden', background: '#fff',
    borderRadius: part === 'top' ? `${S.radius}px ${S.radius}px 0 0` : `0 0 ${S.radius}px ${S.radius}px`, backfaceVisibility: 'hidden', ...style }}>
    <div style={{ position: 'absolute', left: 0, top: part === 'top' ? 0 : -FC_H / 2, width: FC_W, height: FC_H, ...center }}>
      <span style={{ ...textBase(FC_DIGIT, 900), lineHeight: 1, color: S.ink }}>{d}</span>
    </div>
  </div>;
}
function FlipCard({ from, to, flip }: { from: string; to: string; flip: number }) {
  const a = clamp(flip * 2), b = clamp(flip * 2 - 1), same = from === to;
  return <div style={{ position: 'relative', width: FC_W, height: FC_H, borderRadius: S.radius, boxShadow: '30px 22px 25px #0009' }}>
    <FlipHalf d={to} part="top" />
    <FlipHalf d={same || b >= 1 ? to : from} part="bottom" />
    {!same && a < 1 && <FlipHalf d={from} part="top" style={{ transformOrigin: '50% 100%', transform: `perspective(1400px) rotateX(${-90 * a}deg)`, zIndex: 2, filter: `brightness(${mix(1, 0.72, a)})` }} />}
    {!same && b > 0 && b < 1 && <FlipHalf d={to} part="bottom" style={{ transformOrigin: '50% 0%', transform: `perspective(1400px) rotateX(${90 * (1 - b)}deg)`, zIndex: 2, filter: `brightness(${mix(0.72, 1, b)})` }} />}
    <div style={{ position: 'absolute', left: 0, right: 0, top: FC_H / 2 - 2, height: 4, background: S.dark, zIndex: 3 }} />
  </div>;
}
/** 返回 null 表示已交给常驻章节头（调用方在 collapseAt+0.5 之后画 HeaderStay） */
export function ChapterFlip({ t, ch, fromBox, flipAt, titleAt, collapseAt }: { t: number; ch: number; fromBox: Box; flipAt: number; titleAt: number; collapseAt: number }) {
  const C = CHAPTERS[ch - 1];
  const grow = q(t, 0.02, 0.42);
  const col = quintic(t, collapseAt, collapseAt + 0.5);
  const full: Box = { x: 0, y: 0, w: 1920, h: 1080 };
  const box = col > 0 ? between(full, headerBox(ch), col) : between(fromBox, full, grow);
  const r = col > 0 ? mix(0, 46, col) : mix(4, 0, grow);
  if (col >= 1) return null;
  const cardsIn = p(t, 0.25, 0.6), flip = q(t, flipAt, flipAt + 0.56);
  const lift = p(t, titleAt - 0.08, titleAt + 0.5);
  const TS = 150, LAB = 52;
  const stackH = FC_H + 64 + LAB * 1.16 + 16 + TS * 1.12;
  const topEnd = (1080 - stackH) / 2;
  const cardsTop = mix(540 - FC_H / 2, topEnd, lift);
  const textTop = topEnd + FC_H + 64;
  const lab = p(t, titleAt, titleAt + 0.4), ti = p(t, titleAt + 0.08, titleAt + 0.56);
  const inner = 1 - clamp(col * 2.2);
  return <div style={{ ...abs(box), background: S.dark, borderRadius: r, overflow: 'hidden', zIndex: 70 }}>
    <div style={{ position: 'absolute', left: -box.x, top: -box.y, width: 1920, height: 1080, opacity: inner }}>
      <div style={{ position: 'absolute', left: 960 - (FC_W * 2 + FC_GAP) / 2, top: cardsTop, display: 'flex', gap: FC_GAP, opacity: cardsIn, transform: `translateY(${(1 - cardsIn) * 70}px)` }}>
        {[0, 1].map((i) => <FlipCard key={i} from={'00'[i]} to={pad2(ch)[i]} flip={flip} />)}
      </div>
      <div style={{ ...textBase(LAB, 600), position: 'absolute', left: 0, right: 0, top: textTop, textAlign: 'center', color: S.accentDark, letterSpacing: 4, opacity: lab, transform: `translateY(${(1 - lab) * 18}px)` }}>{C.label}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: textTop + LAB * 1.16 + 16, height: TS * 1.12, overflow: 'hidden', textAlign: 'center' }}>
        <div style={{ ...textBase(TS, 400, S.display), lineHeight: 1.12, color: '#fff', transform: `translateY(${(1 - ti) * TS * 1.12}px)` }}>{C.name}</div>
      </div>
    </div>
  </div>;
}

// ---------- T12m 方块翻面：左上标题长成方块（上一章）→ 向上翻成本章 → 收回左上 ----------
const CUBE_H = 250, CUBE_NUM = 128, CUBE_PAD = 96, CUBE_GAP = 54;
function CubeFace({ num, title, size, w, numColor }: { num: string; title: string; size: number; w: number; numColor: string }) {
  return <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: CUBE_H, background: S.dark, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: CUBE_GAP, backfaceVisibility: 'hidden' }}>
    <span style={{ ...textBase(CUBE_NUM, 900), lineHeight: 1, color: numColor, fontVariantNumeric: 'tabular-nums' }}>{num}</span>
    <span style={{ ...textBase(size, 400, S.display), lineHeight: 1, color: '#fff' }}>{title}</span>
  </div>;
}
function CubeBar({ prev, now, turn, cx, cy, scale, opacity = 1 }: { prev: number; now: number; turn: number; cx: number; cy: number; scale: number; opacity?: number }) {
  const tp = CHAPTERS[prev - 1].name, tn = CHAPTERS[now - 1].name;
  const sz = (s: string) => Math.min(132, 1100 / Math.max(1, textWidth(s, 1)));
  const W = Math.max(980, ...[tp, tn].map((s) => CUBE_PAD * 2 + textWidth('00', CUBE_NUM) + CUBE_GAP + textWidth(s, sz(s))));
  const lift = Math.sin(turn * Math.PI) * 0.06;
  return <div style={{ position: 'absolute', left: cx - W / 2, top: cy - CUBE_H / 2, width: W, height: CUBE_H, perspective: 2400, opacity, transform: `scale(${scale * (1 + lift)})`, zIndex: 70 }}>
    <div style={{ position: 'absolute', inset: 0, borderRadius: 30, boxShadow: S.capsuleShadow, transform: `scaleY(${mix(1, 0.72, Math.sin(turn * Math.PI))})` }} />
    <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `translateZ(${-CUBE_H / 2}px) rotateX(${90 * turn}deg)` }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translateZ(${CUBE_H / 2}px)`, backfaceVisibility: 'hidden' }}>
        <CubeFace num={pad2(prev)} title={tp} size={sz(tp)} w={W} numColor={S.faint} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: 30, background: '#000', opacity: clamp(turn * 1.4) * 0.55 }} />
      </div>
      <div style={{ position: 'absolute', inset: 0, transform: `rotateX(-90deg) translateZ(${CUBE_H / 2}px)`, backfaceVisibility: 'hidden' }}>
        <CubeFace num={pad2(now)} title={tn} size={sz(tn)} w={W} numColor={S.accentDark} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: 30, background: '#000', opacity: clamp((1 - turn) * 1.4) * 0.55 }} />
      </div>
    </div>
  </div>;
}
/** 整个 T12m 过渡：at 起 0.53s 长成方块，at+0.6 翻面，back 起收回左上；画面里同时负责新旧章节头的显隐 */
export function ChapterCube({ t, prev, now, at, back }: { t: number; prev: number; now: number; at: number; back: number }) {
  const h1 = headerCenter(prev), h2 = headerCenter(now);
  const inK = quintic(t, at, at + 0.53), outK = quintic(t, back - 0.05, back + 0.45);
  const turn = q(t, at + 0.6, at + 1.22);
  const cubeS = mix(mix(92 / 250, 1, inK), 92 / 250, outK);
  const cubeX = mix(mix(h1.x, 960, inK), h2.x, outK), cubeY = mix(mix(h1.y, 470, inK), h2.y, outK);
  const cubeOp = clamp((t - at) / 0.08) * (1 - p(t, back + 0.38, back + 0.5));
  return <>
    {t < at + 0.06 && <HeaderStay t={t} ch={prev} />}
    {cubeOp > 0 && <CubeBar prev={prev} now={now} turn={turn} cx={cubeX} cy={cubeY} scale={cubeS} opacity={cubeOp} />}
    <HeaderStay t={t} ch={now} opacity={p(t, back + 0.36, back + 0.48)} />
  </>;
}

// ---------- T12q 解码定格：左上标题撑满成黑窗 → 乱码逐字锁定本章名、序号跳到本章 → 收回左上 ----------
const rand = (seed: number) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export function ChapterDecode({ t, prev, now, at = 0, pool = '轮胎推力吸地喷气重力加速度气罐马赫火箭飞行' }: { t: number; prev: number; now: number; at?: number; pool?: string }) {
  const C = CHAPTERS[now - 1];
  const FULL: Box = { x: 0, y: 0, w: 1920, h: 1080 };
  const ex = quintic(t, at + 0.02, at + 0.45), cl = quintic(t, at + 1.6, at + 2.05);
  const box = moveBox(moveBox(headerBox(prev), FULL, ex), headerBox(now), cl);
  const rad = mix(mix(46, 0, ex), 46, cl);
  const inner = p(t, at + 0.25, at + 0.45) * (1 - p(t, at + 1.6, at + 1.75));
  const title = Array.from(C.name);
  const pl = Array.from(pool + C.name);
  const lockAt = (i: number) => at + 0.55 + i * (0.5 / Math.max(1, title.length - 1));
  const step = Math.floor(t * 20);
  const NS = 168, NUM = 120;
  const tw = textWidth(C.name, NS);
  const cnt = prev + (t >= lockAt(title.length - 1) ? now - prev : 0);
  return <>
    {/* 上一章节头压在黑窗之上，0.12s 内淡出（首帧 = 上一段末帧，不被黑窗盖掉字） */}
    {t < at + 0.12 && <div style={{ position: 'absolute', inset: 0, zIndex: 80, opacity: 1 - p(t, at, at + 0.12) }}><ChapterHeader t={t} ch={prev} /></div>}
    {cl < 1 && <div style={{ ...abs(box), borderRadius: rad, background: S.dark, overflow: 'hidden', zIndex: 75, boxShadow: cl > 0 ? S.capsuleShadow : undefined }}>
      <div style={{ position: 'absolute', left: -box.x, top: -box.y, width: 1920, height: 1080, opacity: inner }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', ...textBase(NUM, 900), lineHeight: 1, color: S.accentDark, fontVariantNumeric: 'tabular-nums' }}>{pad2(cnt)}</div>
        <div style={{ position: 'absolute', left: 960 - tw / 2, top: 390, display: 'flex' }}>
          {title.map((ch, i) => {
            const locked = t >= lockAt(i);
            const k = clamp((t - lockAt(i)) / 0.18);
            const latin = /[\u0000-ÿ]/.test(ch);
            const shown = locked ? ch : t < at + 0.2 + i * 0.03 ? '' : (ch === ' ' ? ' ' : latin ? 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789'[Math.floor(rand(i * 97 + step * 13) * 34)] : pl[Math.floor(rand(i * 97 + step * 13) * pl.length)]);
            return <div key={i} style={{ width: textWidth(ch, NS), height: NS * 1.16, textAlign: 'center' }}>
              <span style={{ ...textBase(NS, 400, S.display), color: locked ? '#fff' : S.faint, display: 'inline-block', transform: `scale(${locked ? 1 + 0.06 * (1 - k) : 0.92})` }}>{shown}</span>
            </div>;
          })}
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 620, textAlign: 'center', ...textBase(56, 600), color: '#fff', letterSpacing: 4, opacity: p(t, lockAt(title.length - 1), lockAt(title.length - 1) + 0.3) }}>{C.label}</div>
      </div>
    </div>}
    <HeaderStay t={t} ch={now} opacity={p(t, at + 1.92, at + 2.05)} />
  </>;
}

// ---------- T12o 穿过序号：巨大序号 → 镜头穿过 0 的空心 → 本章黑胶囊 → 收成左上 ----------
export function ChapterZoom({ t, prev, now, at = 0 }: { t: number; prev: number; now: number; at?: number }) {
  const C = CHAPTERS[now - 1];
  const NUMS = 640, DW = NUMS * 0.66, ZEND = 22;
  const groupW = DW * 2, top = 540 - NUMS / 2 + 40;
  const hx = 960 - groupW / 2 + DW * 0.5, hy = top + NUMS * 0.5;
  const numIn = p(t, at + 0.05, at + 0.42);
  const zAt = at + 0.7;
  const ez = quintic(t, zAt, zAt + 0.95);
  const z = Math.exp(mix(0, Math.log(ZEND), ez));
  const sx = mix(hx, 960, ez), sy = mix(hy, 540, ez);
  const PH = 230, PS = 132, PNS = 104;
  const PW = Math.max(760, textWidth(pad2(now), PNS) + 44 + textWidth(C.name, PS) + PH * 0.9);
  const pillIn = p(t, zAt + 0.35, zAt + 0.7);
  const toHdr = quintic(t, at + 1.75, at + 2.2);
  const hc = headerCenter(now);
  const pillScale = mix(1, 92 / PH, toHdr);
  const pillOp = 1 - p(t, at + 2.12, at + 2.22);
  const prevOut = q(t, at + 0.02, at + 0.3);
  return <>
    <HeaderStay t={t} ch={prev} opacity={1 - prevOut} />
    {ez < 1 && numIn > 0 && <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', zIndex: 66 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${hx}px ${hy}px`, transform: `translate(${sx - hx}px, ${sy - hy}px) scale(${z})`, opacity: numIn }}>
        <div style={{ position: 'absolute', left: 960 - groupW / 2, top, width: groupW, height: NUMS, display: 'flex' }}>
          {pad2(now).split('').map((d, i) => <div key={i} style={{ width: DW, height: NUMS, ...center }}>
            <span style={{ ...textBase(NUMS, 900), lineHeight: 1, color: i === 0 ? S.ink : S.accent }}>{d}</span>
          </div>)}
        </div>
      </div>
    </div>}
    {pillOp > 0 && pillIn > 0 && <div style={{ position: 'absolute', left: mix(960 - PW / 2, hc.x - PW / 2, toHdr), top: mix(470 - PH / 2, hc.y - PH / 2, toHdr), width: PW, height: PH, borderRadius: PH / 2,
      background: S.dark, boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 44, opacity: clamp(pillIn * 2) * pillOp,
      transform: `scale(${mix(0.8, 1, pillIn) * pillScale})`, transformOrigin: '50% 50%', zIndex: 70 }}>
      <span style={{ ...textBase(PNS, 900), color: S.accentDark, lineHeight: 1 }}>{pad2(now)}</span>
      <span style={{ ...textBase(PS, 400, S.display), color: '#fff', lineHeight: 1 }}>{C.name}</span>
    </div>}
    <HeaderStay t={t} ch={now} opacity={p(t, at + 2.1, at + 2.22)} />
  </>;
}

// ---------- T12s 左右合拢：序号圆从左、章名胶囊从右加速对撞 → 飞到左上 ----------
const easeIn = (t: number, a: number, b: number) => { const v = clamp((t - a) / (b - a)); return v * v * v; };
export function ChapterMerge({ t, prev, now, at = 0 }: { t: number; prev: number; now: number; at?: number }) {
  const C = CHAPTERS[now - 1];
  const H = 200, NUM = 98, hit = at + 0.55, flyA = at + 1.3, flyB = at + 1.85;
  const size = 120;
  const pillW = textWidth(C.name, size) + H * 0.62 + H / 2;
  const W = H + pillW - H / 2;
  const left = 960 - W / 2, top = 470 - H / 2;
  const go = easeIn(t, at, hit);
  const circLeft = mix(-H * 0.6, left, go), pillLeft = mix(1920 - H * 0.4, left + H / 2, go);
  const sq = t >= hit ? 1 - 0.03 * Math.max(0, 1 - (t - hit) / 0.16) : 1;
  const lab = p(t, hit + 0.12, hit + 0.5) * (1 - p(t, flyA, flyA + 0.2));
  const f = quintic(t, flyA, flyB);
  const k = mix(1, 92 / H, f);
  const dx = mix(0, 70 - left, f), dy = mix(0, 92 - 470, f);
  const fade = 1 - p(t, flyB - 0.12, flyB + 0.05);
  const prevOut = q(t, at, at + 0.25);
  return <>
    <HeaderStay t={t} ch={prev} opacity={1 - prevOut} />
    {fade > 0 && <>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: `${left}px 470px`, transform: `translate(${dx}px, ${dy}px) scale(${k}) scaleX(${sq})`, opacity: fade, zIndex: 65 }}>
        <div style={{ position: 'absolute', left: pillLeft, top, width: pillW, height: H, borderRadius: H / 2, background: S.dark, boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: H * 0.31 }}>
          <span style={{ ...textBase(size, 400, S.display), color: '#fff' }}>{C.name}</span>
        </div>
        <div style={{ position: 'absolute', left: circLeft, top, width: H, height: H, borderRadius: H / 2, background: S.dark, boxShadow: S.capsuleShadow, ...center }}>
          <span style={{ ...textBase(NUM, 900), color: S.accentDark, fontVariantNumeric: 'tabular-nums' }}>{pad2(now)}</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: top - 100, textAlign: 'center', ...textBase(52, 600), color: S.accent, letterSpacing: 4, opacity: lab, transform: `translateY(${(1 - lab) * 18}px)` }}>{C.label}</div>
    </>}
    <HeaderStay t={t} ch={now} opacity={p(t, flyB - 0.12, flyB + 0.02)} />
  </>;
}
