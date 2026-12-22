// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S03：T12i QuestionBeat 的“问题大字逐字砸下 + 问号回弹”动作（本期内联）+ T09n WaitSkip 的“快进、钟面翻过”动作（只翻钟面，不写时长）+ 本期写的回环。
// 一条动作链：
//  首帧 = S02 末帧（主页录屏窗 0.86）继续往后退，黑胶囊“实话实说”从近处压上来（1.12→1）→ 翻成“比较吃力”
//  → “吃力在哪里呢”：胶囊长成 T12i 黑窗，“吃力在哪里”逐字砸下，问号弹出
//  → 黑窗缩成上方小标题；“组件库”卡（真实新组件缩略图墙）、“设计规则”卡（DESIGN.md 原文几行）依次立起，各盖一个勾，“已经打磨得很完善”
//  → “Codex 的理解能力 / 输出速度”：两张卡退到两边，Codex 卡居中立起，下面挂出两颗黑胶囊（理解能力↓ / 输出速度：进度条爬得很慢）
//  → “给它一个目标”：目标卡（靶心）打出“帮我做这一段”，箭头交给 Codex → “理解不到位”：Codex 交出的结果卡偏到一边（✗，原位留虚线槽）
//  → “要来回改”：回环箭头转起来，“第 1 遍 → 第 4 遍”翻动，结果卡每遍都重抛一次仍然偏
//  → “又要花很多时间”：全部收进时间胶囊，钟面指针快进翻过 → 末 0.5s 胶囊放大铺满成黑幕（交给 S04 开窗）。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, accentOn, clamp, mix, p, q, springAt, textWidth, typed } from '../kit/theme';
import { Box, Brand, Frame, Sfx, between, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { H_S02_S03_SCALE, TIME_CAPSULE } from '../components/handoff';
import { HomeGroup } from '../components/s02-Home';
import { Check } from '../components/v2c-kit';

const ID = 'S03';

// —— 版式 ——
const PILL_FS = 104, PILL_H = 170;
const PILL: Box = { x: 960 - (PILL_FS * 4 + 180) / 2, y: 470 - PILL_H / 2, w: PILL_FS * 4 + 180, h: PILL_H };
// T12i 黑窗：一行“吃力在哪里”+ 问号槽
const Q_TEXT = '吃力在哪里';
const Q_FS = 178, MARK_W = 0.92;
const Q_W = textWidth(Q_TEXT, Q_FS) + MARK_W * Q_FS + 224;
const Q_H = 92 * 2 + Q_FS * 1.14;
const QBOX: Box = { x: 960 - Q_W / 2, y: 470 - Q_H / 2, w: Q_W, h: Q_H };
const TITLE_S = 0.32, TITLE_CY = 166;
// 两张“真东西”卡
const CARD_W = 720, CARD_H = 490, CARD_Y = 256;   // 返修：卡上移，给“已经打磨得很完善”留间距
const CARD1: Box = { x: 960 - 20 - CARD_W, y: CARD_Y, w: CARD_W, h: CARD_H };
const CARD2: Box = { x: 980, y: CARD_Y, w: CARD_W, h: CARD_H };
// Codex 卡与后面三张同尺寸卡
const CODEX0: Box = { x: 960 - 270, y: 236, w: 540, h: 400 };
const ROW_W = 420, ROW_H = 310, ROW_Y = 286;
const TARGET: Box = { x: 170, y: ROW_Y, w: ROW_W, h: ROW_H };
const CODEX1: Box = { x: 960 - ROW_W / 2, y: ROW_Y, w: ROW_W, h: ROW_H };
const SLOT: Box = { x: 1920 - 170 - ROW_W, y: ROW_Y, w: ROW_W, h: ROW_H };

const THUMBS = ['T15e-TrendLine', 'T04e-PackOpen', 'T09l-LinkCarry', 'T18e-LogoVersus', 'T13a-StackLayers', 'T15g-RankReveal', 'T09o-ZoomLens', 'T21d-SaveChecklist', 'T05i-UnboxResult']
  .map((n) => `thumbs/new/fred-wave3-40__${n}.jpg`);
// DESIGN.md 第 2 节原文（取几行）
const RULES: [string, string][] = [
  ['画布底', '白 #fff'],
  ['黑胶囊', '实心 #19191c'],
  ['紫色', '只给关键词，不做框'],
  ['主曲线', 'bezier(.22, 1, .36, 1)'],
  ['回弹', 'springAt 0.5–0.8 秒'],
];
const RESULT_IMG = 'thumbs/new/fred-wave2-42__T20b-PainContrast.jpg';

const overshoot = (t: number, a: number, rise: number, settle: number, amount: number) =>
  p(t, a, a + rise) * (1 + amount) - amount * q(t, a + rise, a + rise + settle);

function BlackStamp({ cx, cy, size, v, kind }: { cx: number; cy: number; size: number; v: number; kind: 'check' | 'cross' }) {
  if (v <= 0) return null;
  const s = Math.max(0, v);
  return <div style={{
    position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size, borderRadius: size / 2, background: S.dark,
    boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s}) rotate(${(1 - clamp(v)) * -30}deg)`, zIndex: 30,
  }}>
    {kind === 'check'
      ? <Check size={size * 0.62} color={accentOn(true)} draw={clamp(v * 1.4)} width={3.6} />
      : <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24"><path d="M5 5 L19 19 M19 5 L5 19" stroke="#fff" strokeWidth={4} strokeLinecap="round" /></svg>}
  </div>;
}

function Clock({ size, turns }: { size: number; turns: number }) {
  const r = size / 2;
  return <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: 'block', flex: 'none' }}>
    <circle cx={r} cy={r} r={r - 5} fill="#fff" />
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <line key={i} x1={r + Math.sin(a) * (r - 18)} y1={r - Math.cos(a) * (r - 18)} x2={r + Math.sin(a) * (r - 28)} y2={r - Math.cos(a) * (r - 28)} stroke={S.ink} strokeWidth={i % 3 === 0 ? 6 : 3} strokeLinecap="round" />;
    })}
    <line x1={r} y1={r} x2={r + Math.sin(turns * Math.PI * 2 / 12) * (r * 0.42)} y2={r - Math.cos(turns * Math.PI * 2 / 12) * (r * 0.42)} stroke={S.ink} strokeWidth={9} strokeLinecap="round" />
    <line x1={r} y1={r} x2={r + Math.sin(turns * Math.PI * 2) * (r * 0.66)} y2={r - Math.cos(turns * Math.PI * 2) * (r * 0.66)} stroke={S.accent} strokeWidth={6} strokeLinecap="round" />
    <circle cx={r} cy={r} r={8} fill={S.ink} />
  </svg>;
}

export const S03: React.FC = () => {
  const t = useT();
  const END = segSec(ID);
  const c = (n: number) => cue(ID, n);

  // ---------- A：接 S02 + “实话实说 → 比较吃力” ----------
  const press = q(t, 0, 0.5);
  const FLIP = c(1) + 0.9;
  const flip = q(t, FLIP, FLIP + 0.36);

  // ---------- B：长成 T12i 黑窗 ----------
  const QA = c(2);
  const grow = q(t, QA, QA + 0.36);
  const slamAt = QA + 0.18;
  const step = 0.05;
  const markAt = QA + 0.62;
  const mark = springAt(t, markAt, 0.62);

  // ---------- C：缩成标题 + 两张卡 ----------
  const TT = c(3);
  const toTitle = q(t, TT, TT + 0.45);
  const C1 = TT + 0.12, C2 = c(4) + 0.05;
  const CK1 = c(5) + 0.25, CK2 = c(5) + 0.6;
  const DONE = c(5) + 1.05;
  // ---------- D：Codex ----------
  const CX = c(6);
  const side = q(t, CX, CX + 0.5);
  const titleOut = q(t, CX, CX + 0.3);
  const codexIn = springAt(t, CX + 0.12, 0.7);
  const P1 = CX + 1.45, P2 = c(7) + 0.3;
  // ---------- E：目标 → 结果偏了 ----------
  const TG = c(8);
  const toRow = q(t, TG, TG + 0.5);
  const tgIn = p(t, TG + 0.1, TG + 0.5);
  const TYPE_A = TG + 0.3, TYPE_B = TG + 0.85;
  const arrow1 = p(t, TG + 0.6, TG + 0.85);
  const RS = c(9);
  const res = q(t, RS, RS + 0.5);
  const XM = RS + 0.55;
  // ---------- F：来回改 ----------
  const LP = c(10);
  const loopIn = p(t, LP, LP + 0.3);
  const FLIPS = [LP + 0.08, LP + 0.28, LP + 0.48, LP + 0.68];
  const count = FLIPS.filter((a) => t >= a).length;
  // ---------- G：时间胶囊 → 黑幕 ----------
  const TM = c(11);
  const gather = q(t, TM, TM + 0.4);
  const capIn = springAt(t, TM + 0.22, 0.6);
  const ff = q(t, TM + 0.5, END - 0.62);
  const FILL = END - 0.52;
  const fill = q(t, FILL, END - 1 / 60);   // 末帧完全铺满

  // —— 卡的位置（C → D → E）——
  const sideBox = (b: Box, left: boolean): Box => {
    const w = b.w * 0.64, h = b.h * 0.64;   // 返修：退后时仍能大致读清（停留约 3s）
    return { x: left ? 70 : 1920 - 70 - w, y: 440 - h / 2, w, h };
  };
  const cardBox = (b: Box, left: boolean) => between(b, sideBox(b, left), side);
  const sideOut = q(t, TG, TG + 0.4);
  const codexBox = between(CODEX0, CODEX1, toRow);
  const tossK = Math.max(0, count - 1);
  const tossAt = count > 0 ? FLIPS[count - 1] : RS;
  const toss = count > 0 ? springAt(t, tossAt, 0.45) : 1;
  const resRot = mix(0, (tossK % 2 === 0 ? 8 : -6), res) * (count > 0 ? clamp(toss) : 1);
  const resBox: Box = between(codexBox, { ...SLOT, x: SLOT.x + 34, y: SLOT.y + 96 }, res);

  const gatherT = (b: Box): React.CSSProperties => ({ transformOrigin: `${960 - b.x}px ${470 - b.y}px`, transform: `scale(${mix(1, 0.2, gather)})`, opacity: 1 - gather });

  // 小工具：带软阴影的白卡
  const Card = ({ box, children, style }: { box: Box; children?: React.ReactNode; style?: React.CSSProperties }) =>
    <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: S.radius, background: '#fff', boxShadow: S.shadow, overflow: 'hidden', ...style }}>{children}</div>;

  const brandLight = clamp((t - 0.3) / 0.2);
  const qChars = Array.from(Q_TEXT);

  return <Frame brand={false}>
    {/* ===== A：S02 的主页窗继续往后退 ===== */}
    {t < 0.55 && <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 540px', transform: `scale(${mix(H_S02_S03_SCALE, 0.74, press)})`, filter: press > 0.01 ? `blur(${18 * press}px)` : undefined, opacity: 1 - press }}>
      <HomeGroup t={t} frozen />
    </div>}

    {/* ===== A→B：黑胶囊 → T12i 黑窗 → 标题 ===== */}
    {t < CX + 0.35 && (() => {
      const box0 = between(PILL, QBOX, grow);
      const s = t < TT ? 1 : mix(1, TITLE_S, toTitle);
      const cy = mix(470, TITLE_CY, toTitle);
      const r = mix(PILL_H / 2, 48, grow);
      const pillOp = 1 - clamp((t - QA) / 0.14);
      return <div style={{
        position: 'absolute', left: box0.x, top: cy - box0.h / 2, width: box0.w, height: box0.h, borderRadius: r, background: S.dark, boxShadow: S.capsuleShadow,
        transform: `scale(${mix(1.12, 1, press) * s * (1 - titleOut)})`, transformOrigin: '50% 50%', overflow: 'hidden', zIndex: 20,
        opacity: q(t, 0, 0.3),   // 返修：第 0 帧 = S02 末帧（没有胶囊），0.3s 内从近处压上来并显出
      }}>
        {/* 胶囊字：实话实说 → 比较吃力（上翻） */}
        {pillOp > 0 && <div style={{ position: 'absolute', inset: 0, opacity: pillOp }}>
          {[['实话实说', ''], ['比较', '吃力']].map(([a, b], i) => {
            const y = i === 0 ? -flip * PILL_H : (1 - flip) * PILL_H;
            return <div key={i} style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateY(${y}px)` }}>
              <span style={{ ...textBase(PILL_FS, 400, S.display), color: '#fff', lineHeight: 1 }}>{a}</span>
              {b && <span style={{ ...textBase(PILL_FS, 400, S.display), color: accentOn(true), lineHeight: 1 }}>{b}</span>}
            </div>;
          })}
        </div>}
        {/* T12i：逐字砸下 + 问号回弹 */}
        {t >= slamAt && <div style={{ position: 'absolute', left: 112, top: 92, height: Q_FS * 1.26, width: Q_W - 200, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start' }}>
            {qChars.map((ch, i) => {
              const a = slamAt + i * step;
              const d = overshoot(t, a, 0.24, 0.16, 0.07);
              return <span key={i} style={{
                ...textBase(Q_FS, 400, S.display), lineHeight: 1.14, color: i < 2 ? accentOn(true) : '#fff', display: 'inline-block', opacity: t >= a ? 1 : 0,
                transform: `translateY(${(1 - d) * -Q_FS * 0.95}px) scale(${mix(1.18, 1, clamp(d))})`, transformOrigin: '50% 100%',
              }}>{ch}</span>;
            })}
            <span style={{
              ...textBase(Q_FS, 400, S.display), lineHeight: 1.14, color: '#fff', display: 'inline-block', width: MARK_W * Q_FS, textAlign: 'center',
              opacity: clamp((t - markAt) / 0.08), transform: `translateY(${(1 - mark) * Q_FS * 0.22}px) scale(${Math.max(0, mark)}) rotate(${(1 - mark) * -28}deg)`, transformOrigin: '50% 78%',
            }}>？</span>
          </div>
        </div>}
      </div>;
    })()}

    {/* ===== C：组件库 / 设计规则 两张卡 ===== */}
    {t >= C1 && t < TG + 0.45 && (() => {
      const e1 = p(t, C1, C1 + 0.45), e2 = p(t, C2, C2 + 0.45);
      const b1 = cardBox(CARD1, true), b2 = cardBox(CARD2, false);
      const veil = side * 0.22;
      const out = sideOut;
      const cardStyle = (e: number, left: boolean): React.CSSProperties => ({
        opacity: clamp(e * 1.6) * (1 - out), transform: `translate(${(left ? -1 : 1) * out * 160}px, ${(1 - e) * 60}px) scale(${mix(0.94, 1, e)})`,
      });
      const k1 = b1.w / CARD_W, k2 = b2.w / CARD_W;
      return <>
        {/* 组件库：3×3 新组件缩略图墙 */}
        <div style={{ position: 'absolute', left: b1.x, top: b1.y, width: CARD_W, height: CARD_H, transformOrigin: '0 0', transform: `scale(${k1})` }}>
          <div style={{ position: 'absolute', inset: 0, ...cardStyle(e1, true) }}>
            <Card box={{ x: 0, y: 0, w: CARD_W, h: CARD_H }}>
              <div style={{ position: 'absolute', left: 38, top: 30, ...textBase(48, 900), color: S.ink }}>组件库</div>
              {THUMBS.map((src, i) => {
                const pop = p(t, C1 + 0.15 + i * 0.045, C1 + 0.45 + i * 0.045);
                const x = 38 + (i % 3) * (204 + 12), y = 106 + Math.floor(i / 3) * (115 + 12);
                return <Img key={i} src={staticFile(src)} style={{ position: 'absolute', left: x, top: y, width: 204, height: 115, borderRadius: 10, objectFit: 'cover', opacity: pop, transform: `scale(${mix(0.8, 1, pop)})`, boxShadow: '0 4px 10px #0002' }} />;
              })}
              <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: veil }} />
            </Card>
            <BlackStamp cx={40} cy={-6} size={92} v={springAt(t, CK1, 0.55) * (t >= CK1 ? 1 : 0)} kind="check" />
          </div>
        </div>
        {/* 设计规则：DESIGN.md 原文几行 */}
        {t >= C2 && <div style={{ position: 'absolute', left: b2.x, top: b2.y, width: CARD_W, height: CARD_H, transformOrigin: '0 0', transform: `scale(${k2})` }}>
          <div style={{ position: 'absolute', inset: 0, ...cardStyle(e2, false) }}>
            <Card box={{ x: 0, y: 0, w: CARD_W, h: CARD_H }}>
              <div style={{ position: 'absolute', left: 38, top: 30, display: 'flex', alignItems: 'baseline', gap: 20 }}>
                <span style={{ ...textBase(48, 900), color: S.ink }}>设计规则</span>
                <span style={{ ...textBase(30, 600, S.mono), color: S.muted }}>DESIGN.md</span>
              </div>
              {RULES.map(([k, v], i) => {
                const e = p(t, C2 + 0.2 + i * 0.08, C2 + 0.5 + i * 0.08);
                return <div key={i} style={{ position: 'absolute', left: 38, top: 120 + i * 74, width: CARD_W - 76, height: 62, display: 'flex', alignItems: 'center', gap: 22, opacity: e, transform: `translateX(${(1 - e) * 20}px)`, borderBottom: i < RULES.length - 1 ? '2px solid #eeeef0' : 'none' }}>
                  <span style={{ ...textBase(34, 900), color: S.ink, width: 124 }}>{k}</span>
                  <span style={{ ...textBase(34, 500, /[#.(]/.test(v) ? S.mono : S.body), color: '#3a3a40' }}>{v}</span>
                </div>;
              })}
              <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: veil }} />
            </Card>
            <BlackStamp cx={CARD_W - 44} cy={-6} size={92} v={springAt(t, CK2, 0.55) * (t >= CK2 ? 1 : 0)} kind="check" />
          </div>
        </div>}
      </>;
    })()}

    {/* “已经打磨得很完善” */}
    {t >= DONE && t < CX + 0.4 && (() => {
      const e = springAt(t, DONE, 0.55);
      const fs = 58, h = 92, w = textWidth('已经打磨得很完善', fs) + 120;
      return <div style={{
        position: 'absolute', left: 960 - w / 2, top: 790, width: w, height: h, borderRadius: h / 2, background: S.dark, boxShadow: S.capsuleShadow,
        display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: clamp((t - DONE) / 0.1) * (1 - titleOut),
        transform: `translateY(${(1 - clamp(e)) * -30 + titleOut * 40}px) scale(${mix(0.7, 1, clamp(e))})`,
      }}>
        <span style={{ ...textBase(fs, 400, S.display), color: '#fff', lineHeight: 1 }}>已经打磨得</span>
        <span style={{ ...textBase(fs, 400, S.display), color: accentOn(true), lineHeight: 1 }}>很完善</span>
      </div>;
    })()}

    {/* ===== D/E/F：Codex 卡、目标、结果、回环（G 时整体收进时间胶囊） ===== */}
    {t >= CX + 0.12 && t < TM + 0.45 && <div style={{ position: 'absolute', inset: 0, ...gatherT({ x: 0, y: 0, w: 0, h: 0 }) }}>
      {/* 目标卡 */}
      {t >= TG + 0.1 && <Card box={{ ...TARGET, x: TARGET.x - (1 - tgIn) * 80 }} style={{ opacity: tgIn }}>
        <svg width={150} height={150} viewBox="0 0 100 100" style={{ position: 'absolute', left: (ROW_W - 150) / 2, top: 34 }}>
          {[46, 34, 22].map((r, i) => <circle key={i} cx={50} cy={50} r={r} fill={i % 2 === 0 ? S.ink : '#fff'} />)}
          <circle cx={50} cy={50} r={10} fill={S.ink} />
        </svg>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 214, textAlign: 'center', ...textBase(46, 900), color: S.ink }}>
          {typed('帮我做这一段', t, TYPE_A, TYPE_B)}<span style={{ color: 'transparent' }}>{'帮我做这一段'.slice(typed('帮我做这一段', t, TYPE_A, TYPE_B).length)}</span>
        </div>
      </Card>}
      {/* 箭头：目标 → Codex，Codex → 结果 */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {arrow1 > 0 && (() => {
          const x1 = TARGET.x + ROW_W + 18, x2 = CODEX1.x - 18, y = ROW_Y + ROW_H / 2, xe = mix(x1, x2, arrow1);
          return <g><path d={`M${x1} ${y} L${xe} ${y}`} stroke={S.ink} strokeWidth={8} strokeLinecap="round" />
            {arrow1 > 0.9 && <path d={`M${xe - 22} ${y - 18} L${xe} ${y} L${xe - 22} ${y + 18}`} stroke={S.ink} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}</g>;
        })()}
        {res > 0 && (() => {
          const a2 = p(t, RS + 0.15, RS + 0.45);
          const x1 = CODEX1.x + ROW_W + 18, x2 = SLOT.x - 18, y = ROW_Y + ROW_H / 2, xe = mix(x1, x2, a2);
          return <g><path d={`M${x1} ${y} L${xe} ${y}`} stroke={S.ink} strokeWidth={8} strokeLinecap="round" />
            {a2 > 0.9 && <path d={`M${xe - 22} ${y - 18} L${xe} ${y} L${xe - 22} ${y + 18}`} stroke={S.ink} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}</g>;
        })()}
        {/* 本该落下的位置：虚线槽 */}
        {res > 0.3 && <rect x={SLOT.x} y={SLOT.y} width={SLOT.w} height={SLOT.h} rx={S.radius} fill="none" stroke={S.faint} strokeWidth={4} strokeDasharray="16 12" opacity={clamp((res - 0.3) / 0.4)} />}
      </svg>
      {/* 结果卡：从 Codex 里交出来，落偏 */}
      {t >= RS && <div style={{ position: 'absolute', left: resBox.x, top: resBox.y, width: resBox.w, height: resBox.h, transform: `rotate(${resRot}deg) translateY(${count > 0 ? (1 - clamp(toss)) * -40 : 0}px)`, zIndex: 5 }}>
        <Card box={{ x: 0, y: 0, w: resBox.w, h: resBox.h }}>
          <Img src={staticFile(RESULT_IMG)} style={{ position: 'absolute', left: 18, top: 18, width: resBox.w - 36, height: (resBox.w - 36) * 9 / 16, borderRadius: 12, objectFit: 'cover' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 26, textAlign: 'center', ...textBase(40, 900), color: S.ink }}>交出来的</div>
        </Card>
        <BlackStamp cx={resBox.w - 30} cy={-10} size={88} v={t >= XM ? springAt(t, XM, 0.55) : 0} kind="cross" />
      </div>}
      {/* Codex 卡 */}
      <div style={{ position: 'absolute', left: codexBox.x, top: codexBox.y, width: codexBox.w, height: codexBox.h, transform: `scale(${mix(0.6, 1, clamp(codexIn)) * (1 + 0.04 * (codexIn - clamp(codexIn)))})`, opacity: clamp((t - CX - 0.12) / 0.1), zIndex: 6 }}>
        <Card box={{ x: 0, y: 0, w: codexBox.w, h: codexBox.h }}>
          {(() => {
            const L = mix(190, 150, toRow);
            return <>
              <Img src={staticFile('media/x6-logo-codex.png')} style={{ position: 'absolute', left: (codexBox.w - L) / 2, top: mix(56, 40, toRow), width: L, height: L }} />
              <div style={{ position: 'absolute', left: 0, right: 0, top: mix(268, 214, toRow), textAlign: 'center', ...textBase(mix(76, 54, toRow), 900), color: S.ink }}>Codex</div>
            </>;
          })()}
        </Card>
      </div>
      {/* 挂出的两颗胶囊：理解能力↓ / 输出速度（进度条爬得慢） */}
      {[{ at: P1, text: '理解能力', cx: 960 - 262 }, { at: P2, text: '输出速度', cx: 960 + 262 }].map((it, i) => {
        if (t < it.at) return null;
        const e = springAt(t, it.at, 0.6);
        const back = toRow;
        const fs = 60, h = 108, w = textWidth(it.text, fs) + 96 + 120;
        const top = CODEX0.y + CODEX0.h + 70;
        const line = p(t, it.at, it.at + 0.3);
        const crawl = clamp((t - it.at - 0.3) / 6) * 0.35;      // 慢慢爬，几秒才走一小截
        return <React.Fragment key={i}>
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - back }}>
            <path d={`M${it.cx} ${CODEX0.y + CODEX0.h} L${it.cx} ${CODEX0.y + CODEX0.h + 70 * line}`} stroke={S.ink} strokeWidth={5} strokeLinecap="round" />
          </svg>
          <div style={{
            position: 'absolute', left: it.cx - w / 2, top, width: w, height: h, borderRadius: h / 2, background: S.dark, boxShadow: S.capsuleShadow,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, opacity: clamp((t - it.at) / 0.1) * (1 - back),
            transform: `translateY(${(1 - clamp(e)) * -50 - back * 120}px) scale(${mix(0.6, 1, clamp(e)) * mix(1, 0.4, back)})`, transformOrigin: '50% 0%',
          }}>
            <span style={{ ...textBase(fs, 400, S.display), color: '#fff', lineHeight: 1 }}>{it.text}</span>
            {i === 0
              ? <svg width={52} height={60} viewBox="0 0 26 30"><path d="M13 3 L13 25 M4 16 L13 26 L22 16" stroke={accentOn(true)} strokeWidth={4.2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
              : <div style={{ width: 96, height: 16, borderRadius: 8, background: 'rgba(255,255,255,.2)', overflow: 'hidden' }}><div style={{ width: `${(0.08 + crawl) * 100}%`, height: '100%', background: accentOn(true), borderRadius: 8 }} /></div>}
          </div>
        </React.Fragment>;
      })}
      {/* 回环 + 计数 */}
      {t >= LP && (() => {
        // 返修：画成明显的带箭头回环（约 300° 粗弧 + 实心三角箭头），放在计数胶囊左边，整体转动
        const cx = 1150, cy = 790, r = 74, LX = cx - 130;
        const rot = (t - LP) * 360;
        const fs = 60, h = 108;
        const w = fs * 2 + fs * 0.62 + 28 + 110;
        const a0 = -Math.PI / 2 + 0.5, a1 = a0 + Math.PI * 2 * 0.8;   // 顺时针扫 288°
        const P = (a: number, rr = r) => [rr * Math.cos(a), rr * Math.sin(a)];
        const [x0, y0] = P(a0), [x1, y1] = P(a1);
        const tx = -Math.sin(a1), ty = Math.cos(a1), nx = Math.cos(a1), ny = Math.sin(a1);
        const head = `M ${x1 + tx * 30} ${y1 + ty * 30} L ${x1 + nx * 24} ${y1 + ny * 24} L ${x1 - nx * 24} ${y1 - ny * 24} Z`;
        const draw = p(t, LP, LP + 0.35);
        return <>
          <svg width={2 * r + 80} height={2 * r + 80} viewBox={`${-r - 40} ${-r - 40} ${2 * r + 80} ${2 * r + 80}`} style={{ position: 'absolute', left: LX - r - 40, top: cy - r - 40, transform: `rotate(${rot}deg) scale(${mix(0.6, 1, loopIn)})`, opacity: loopIn }}>
            <path d={`M ${x0} ${y0} A ${r} ${r} 0 1 1 ${x1} ${y1}`} stroke={S.ink} strokeWidth={16} fill="none" strokeLinecap="round" strokeDasharray={r * Math.PI * 2 * 0.8} strokeDashoffset={r * Math.PI * 2 * 0.8 * (1 - draw)} />
            <path d={head} fill={S.ink} stroke={S.ink} strokeWidth={6} strokeLinejoin="round" opacity={clamp((draw - 0.8) / 0.2)} />
          </svg>
          <div style={{ position: 'absolute', left: cx - 20, top: cy - h / 2, width: w, height: h, borderRadius: h / 2, background: S.dark, boxShadow: S.capsuleShadow, overflow: 'hidden', opacity: loopIn, transform: `scale(${mix(0.7, 1, loopIn)})` }}>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
              <span style={{ ...textBase(fs, 400, S.display), color: '#fff', lineHeight: 1 }}>第</span>
              <div style={{ position: 'relative', width: fs * 0.62, height: fs * 1.16, overflow: 'hidden' }}>
                {[1, 2, 3, 4].map((n, i) => {
                  const a = q(t, FLIPS[i], FLIPS[i] + 0.2), b = i < 3 ? q(t, FLIPS[i + 1], FLIPS[i + 1] + 0.2) : 0;
                  return <div key={n} style={{ position: 'absolute', left: 0, top: 0, width: '100%', textAlign: 'center', ...textBase(fs, 900), lineHeight: `${fs * 1.16}px`, color: accentOn(true), transform: `translateY(${(1 - a) * fs * 1.16 - b * fs * 1.16}px)` }}>{n}</div>;
                })}
              </div>
              <span style={{ ...textBase(fs, 400, S.display), color: '#fff', lineHeight: 1 }}>遍</span>
            </div>
          </div>
        </>;
      })()}
    </div>}

    {/* ===== G：时间胶囊（钟面快进）→ 铺满成黑幕 ===== */}
    {t >= TM + 0.22 && (() => {
      const full: Box = { x: -6, y: -6, w: 1932, h: 1092 };   // 铺到画外几像素，边缘不留浅色缝
      const b = between(TIME_CAPSULE, full, fill);
      const r = mix(TIME_CAPSULE.h / 2, 0, fill);
      const s = fill > 0 ? 1 : mix(0.4, 1, clamp(capIn)) * (1 + 0.05 * (capIn - clamp(capIn)));
      const inner = 1 - clamp(fill * 3);
      return <div style={{ position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: r, background: S.dark, boxShadow: fill > 0.5 ? 'none' : S.capsuleShadow, transform: `scale(${s})`, opacity: clamp((t - TM - 0.22) / 0.08), overflow: 'hidden', zIndex: 40 }}>
        <div style={{ position: 'absolute', left: (b.w - TIME_CAPSULE.w) / 2, top: (b.h - TIME_CAPSULE.h) / 2, width: TIME_CAPSULE.w, height: TIME_CAPSULE.h, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 44, opacity: inner }}>
          <Clock size={150} turns={ff * 7.5} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ ...textBase(84, 400, S.display), color: '#fff', lineHeight: 1 }}>又要花</span>
              <span style={{ ...textBase(84, 400, S.display), color: accentOn(true), lineHeight: 1 }}>很多时间</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <svg width={40} height={28} viewBox="0 0 28 20" style={{ opacity: 0.55 + 0.45 * Math.abs(Math.sin(t * 9)) }}><path d="M1 1 L13 10 L1 19 Z M14 1 L26 10 L14 19 Z" fill="#fff" /></svg>
              <div style={{ width: 520, height: 14, borderRadius: 7, background: 'rgba(255,255,255,.16)', overflow: 'hidden' }}><div style={{ width: `${ff * 100}%`, height: '100%', background: '#fff', borderRadius: 7 }} /></div>
            </div>
          </div>
        </div>
      </div>;
    })()}

    {/* 角标：浅底时浅色，黑幕铺满时换深色 */}
    {/* 角标：白底用浅色版；黑幕铺满时换深色背景版（与 S04 一致） */}
    <div style={{ position: 'absolute', inset: 0, opacity: brandLight * (1 - fill), zIndex: 100 }}><Brand /></div>
    <div style={{ position: 'absolute', inset: 0, opacity: fill, zIndex: 100 }}><Brand dark /></div>

    <Sfx name="woosh" at={0} volume={0.45} />
    <Sfx name="whoosh-short" at={FLIP} volume={0.35} />
    <Sfx name="whoosh-short" at={QA} volume={0.4} />
    <Sfx name="pop" at={markAt} volume={0.45} />
    <Sfx name="slide" at={TT} volume={0.35} />
    <Sfx name="pop" at={C2} volume={0.4} />
    <Sfx name="pop" at={CK1} volume={0.45} />
    <Sfx name="pop" at={CK2} volume={0.45} />
    <Sfx name="woosh" at={CX} volume={0.45} />
    <Sfx name="pop" at={P1} volume={0.4} />
    <Sfx name="pop" at={P2} volume={0.4} />
    <Sfx name="slide" at={TG} volume={0.35} />
    <Sfx name="typing" at={TYPE_A} duration={Math.round((TYPE_B - TYPE_A) * 60) + 4} volume={0.4} />
    <Sfx name="whoosh-short" at={RS} volume={0.4} />
    <Sfx name="pop" at={XM} volume={0.45} />
    {FLIPS.map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.3} />)}
    <Sfx name="woosh" at={TM} volume={0.45} />
    <Sfx name="whoosh-short" at={FILL} volume={0.45} />
  </Frame>;
};
