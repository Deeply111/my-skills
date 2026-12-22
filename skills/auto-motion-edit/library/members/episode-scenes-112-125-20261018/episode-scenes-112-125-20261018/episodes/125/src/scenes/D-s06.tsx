// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// D 组：S06 第三章“第一招：吸地”（44.7s，21 句）。
// 观众要看懂：风扇把车底空气抽走 → 车底气压低 → 大气把车压在地上 → 能倒挂 → 但只到 2G，离 3.4G 还差 1.4G。
import React from 'react';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, Brand, Frame, Sfx, Spotlight, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { BlackPill, FrostLayer, View, fit, sinkStyle, viewAt } from '../components/episode-kit/ep';
import { SourceTag } from '../components/episode-kit/g4';
import { ChapterCube, Clip, MarkIcon, Mark, StatCard, moveBox, sinkK, slam, wd } from '../components/episode-kit/chap';
import { GBars, gbarsGeom } from './C-gbars';

const ID = 'S06';
const c = (n: number) => cue(ID, n);
const KN = 'media/clips/kn-ramp.mp4';
const TR = 'media/clips/tesla-ramp.mp4';
const F3D = 'media/clips/fan-bt46b-3d.mp4';
const FRACE = 'media/clips/fan-bt46b-race.mp4';
const RED = '#19191c';

/** 全段唯一的播放窗（白底居中，下方留一排胶囊位） */
const VBOX: Box = { x: 400, y: 160, w: 1120, h: 630 };
/** 读数段让位给右侧数字卡 */
const VBOX_L: Box = { x: 170, y: 160, w: 1120, h: 630 };
const FULL = (b: Box): View => ({ fx: 960, fy: 540, s: b.w / 1920 });
const PILL_Y = 856;

/** 沉出时的不透明度：前半段保持实心，快出画才淡（不做半透明溶解） */
const so = (k: number) => 1 - clamp((k - 0.55) / 0.45);

// ---------------------------------------------------------------------------
// 示意图坐标系：1000×300 单位，地面 y=250；整组按 K 倍放到屏幕 (GX, GY)
const K = 1.1, GX = 410, GY = 485;
const GROUND = 250;
const CAR_BODY = 'M 60 200 L 40 176 L 35 140 Q 40 118 70 112 L 250 92 Q 330 52 450 46 Q 560 44 620 78 L 700 112 Q 850 124 935 150 Q 965 162 960 182 L 940 200 L 855 200 A 65 65 0 0 0 725 200 L 275 200 A 65 65 0 0 0 145 200 Z';
const CAR_GLASS = 'M 300 98 Q 380 64 455 59 Q 545 58 598 84 L 636 108 L 300 108 Z';
/** 车顶轮廓近似高度（给大气压箭头找落点） */
const roofY = (x: number) => x < 70 ? 115 : x < 250 ? mix(112, 92, (x - 70) / 180) : x < 450 ? mix(92, 47, (x - 250) / 200) : x < 620 ? mix(47, 78, (x - 450) / 170) : x < 700 ? mix(78, 112, (x - 620) / 80) : mix(112, 150, (x - 700) / 235);

const rnd = (i: number) => { const v = Math.sin(i * 91.7 + 13.1) * 43758.5453; return v - Math.floor(v); };
// 车底空气点（3 行）与车顶空气点（密）
const UNDER = Array.from({ length: 96 }, (_, i) => ({ x: 158 + (i % 32) * 24.5 + rnd(i) * 8, y: 212 + Math.floor(i / 32) * 13 + rnd(i + 7) * 4, keep: i % 5 === 2 }));
const ABOVE = Array.from({ length: 7 * 36 }, (_, i) => ({ x: -40 + (i % 36) * 30 + rnd(i + 3) * 10, y: -150 + Math.floor(i / 36) * 25 + rnd(i + 11) * 8 }))
  .filter((d) => d.y < roofY(d.x) - 22);

/** 竖直向下的实心箭头（SVG，示意坐标） */
function DownArrow({ x, y0, y1, w = 14, k = 1, color = S.dark }: { x: number; y0: number; y1: number; w?: number; k?: number; color?: string }) {
  if (k <= 0) return null;
  const head = w * 2.6, len = (y1 - y0) * clamp(k);
  const yEnd = y0 + len;
  return <g opacity={clamp(k * 3)}>
    <rect x={x - w / 2} y={y0} width={w} height={Math.max(0, len - head * 0.8)} rx={w / 2} fill={color} />
    <path d={`M ${x - head * 0.75} ${yEnd - head} L ${x + head * 0.75} ${yEnd - head} L ${x} ${yEnd} Z`} fill={color} strokeLinejoin="round" />
  </g>;
}
function UpArrow({ x, y0, y1, w = 14, k = 1 }: { x: number; y0: number; y1: number; w?: number; k?: number }) {
  if (k <= 0) return null;
  const head = w * 2.6, len = (y0 - y1) * clamp(k), yEnd = y0 - len;
  return <g opacity={clamp(k * 3)}>
    <rect x={x - w / 2} y={yEnd + head * 0.8} width={w} height={Math.max(0, len - head * 0.8)} rx={w / 2} fill={S.dark} />
    <path d={`M ${x - head * 0.75} ${yEnd + head} L ${x + head * 0.75} ${yEnd + head} L ${x} ${yEnd} Z`} fill={S.dark} />
  </g>;
}

/** 车剪影（侧视，示意）。dy=被压下的位移（示意单位） */
function CarShape({ dy = 0 }: { dy?: number }) {
  return <g transform={`translate(0 ${dy})`}>
    <ellipse cx={500} cy={GROUND - 1 - dy} rx={480} ry={13} fill="#000" opacity={0.34} filter="url(#d-soft)" />
    <ellipse cx={500} cy={GROUND - 1 - dy} rx={400} ry={4} fill="#000" opacity={0.3} />
    <path d={CAR_BODY} fill="url(#d-car)" />
    <path d={CAR_BODY} fill="url(#d-sheen)" />
    <path d={CAR_GLASS} fill="url(#d-glass)" />
    <path d="M 74 114 L 250 94 Q 330 54 450 48 Q 560 46 618 80" stroke="rgba(255,255,255,0.42)" strokeWidth={3} fill="none" strokeLinecap="round" />
    <path d="M 700 114 Q 850 126 932 152" stroke="rgba(255,255,255,0.28)" strokeWidth={3} fill="none" strokeLinecap="round" />
    <path d="M 80 128 L 240 108" stroke="#3a3a40" strokeWidth={4} strokeLinecap="round" />
    {[210, 790].map((x) => <g key={x}>
      <circle cx={x} cy={192 - dy} r={57} fill="#111114" />
      <circle cx={x} cy={192 - dy} r={52} fill="none" stroke="#2c2c31" strokeWidth={4} />
      <circle cx={x} cy={192 - dy} r={33} fill="none" stroke={S.faint} strokeWidth={7} />
      <circle cx={x} cy={192 - dy} r={9} fill={S.faint} />
    </g>)}
  </g>;
}

/** 吸尘器吸嘴（侧视，示意）。lift=离地高度（示意单位） */
function Nozzle({ lift = 0 }: { lift?: number }) {
  return <g transform={`translate(0 ${-lift})`}>
    <path d="M 700 -150 L 512 150" stroke="url(#d-tube)" strokeWidth={44} strokeLinecap="round" />
    <path d="M 690 -150 L 504 146" stroke="rgba(255,255,255,0.35)" strokeWidth={5} strokeLinecap="round" />
    <rect x={462} y={132} width={76} height={50} rx={14} fill="url(#d-noz)" />
    <ellipse cx={500} cy={GROUND - 2 + lift} rx={190} ry={8} fill="#000" opacity={0.25 * clamp(1 - lift / 80)} filter="url(#d-soft)" />
    <path d="M 330 250 L 670 250 L 642 188 Q 632 172 610 172 L 390 172 Q 368 172 358 188 Z" fill="url(#d-noz)" />
    <path d="M 362 186 Q 372 176 392 176 L 608 176 Q 628 176 638 186" stroke="rgba(255,255,255,0.5)" strokeWidth={3} fill="none" />
    <rect x={334} y={238} width={332} height={12} rx={4} fill="#3a3a40" />
    {Array.from({ length: 40 }, (_, i) => <rect key={i} x={338 + i * 8.2} y={242} width={3} height={8} fill="#6c6c72" />)}
  </g>;
}

// ---------------------------------------------------------------------------
/** 画布上的一排大字流程（Fred 10-16：不用漂浮小黑胶囊，直接排 MiSans Heavy 大字）：A → B → C，逐个加入、每步整排居中；mark 带勾/叉图标 */
type FlowItem = { text: string; at: number; mark?: Mark; key?: string };
function FlowRow({ t, items, cy, size = 50, out = 1e9 }: { t: number; items: FlowItem[]; cy: number; size?: number; out?: number }) {
  const ARW = 84;
  const ws = items.map((it) => (it.mark ? size * 1.0 + 14 : 0) + textWidth(it.text, size) * 1.02);
  const kin = items.map((it) => clamp(settle(t, it.at, 0.5)));
  const total = ws.reduce((a, w, i) => a + w * kin[i], 0) + items.reduce((a, _, i) => a + (i > 0 ? ARW * kin[i] : 0), 0);
  const o = q(t, out, out + 0.3);
  if (o >= 1) return null;
  let x = 960 - total / 2;
  const last = items.reduce((a, it, i) => (t >= it.at ? i : a), -1);
  return <div style={{ position: 'absolute', inset: 0, zIndex: 70, opacity: 1 - o }}>
    {items.map((it, i) => {
      if (t < it.at) return null;
      const ax = x + (i > 0 ? ARW * kin[i] : 0);
      const dim = i < last ? 0.45 : 0;
      const el = <React.Fragment key={i}>
        {i > 0 && <div style={{ position: 'absolute', left: x, top: cy - 24, width: ARW, height: 48, ...center, opacity: kin[i] }}>
          <svg width={40} height={28} viewBox="0 0 40 28"><path d="M3 14 H33 M23 4 L35 14 L23 24" stroke={S.faint} strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>}
        <div style={{ position: 'absolute', left: ax, top: cy - size * 0.62, width: ws[i] + 20, height: size * 1.24, display: 'flex', alignItems: 'center', gap: 14,
          clipPath: `inset(-20px ${100 - 100 * clamp(kin[i] * 1.4)}% -20px -20px)`, transform: `translateY(${(1 - kin[i]) * 18}px)` }}>
          {it.mark && <MarkIcon mark={it.mark} r={size * 0.5} t={t} at={it.at + 0.1} />}
          <span style={{ ...textBase(size, 900), color: dim > 0 ? S.muted : S.ink }}>{it.text}</span>
        </div>
      </React.Fragment>;
      x = ax + ws[i] * kin[i];
      return el;
    })}
  </div>;
}

/** 画布大字（MiSans Heavy，可带一行灰色小字）；wipe 从左刷出 + 轻微上浮，无过冲 */
function Caption({ t, at, out = 1e9, x, y, text, keyWord, size = 64, sub, align = 'center', color = S.ink }: {
  t: number; at: number; out?: number; x: number; y: number; text: string; keyWord?: string; size?: number; sub?: string; align?: 'left' | 'center'; color?: string;
}) {
  const e = settle(t, at, 0.5), o = q(t, out, out + 0.3);
  if (t < at || o >= 1) return null;
  const w = Math.max(textWidth(text, size) * 1.02, sub ? textWidth(sub, Math.max(44, size * 0.46)) : 0) + 40;
  const left = align === 'center' ? x - w / 2 : x - 20;
  const ki = keyWord ? text.indexOf(keyWord) : -1;
  return <div style={{ position: 'absolute', left, top: y - size * 0.6, width: w, textAlign: align, opacity: 1 - o, zIndex: 52,
    clipPath: `inset(-30px ${100 - 100 * clamp(e * 1.3)}% -30px 0)`, transform: `translateY(${(1 - clamp(e)) * 16}px)` }}>
    <div style={{ ...textBase(size, 900), color, lineHeight: 1.16 }}>
      {ki >= 0 ? <>{text.slice(0, ki)}<span style={{ color: S.accent }}>{keyWord}</span>{text.slice(ki + keyWord!.length)}</> : text}
    </div>
    {sub && <div style={{ ...textBase(Math.max(44, size * 0.46), 600), color: S.muted, marginTop: 6 }}>{sub}</div>}
  </div>;
}

/** “示意”小字（角落，退后层） */
const Schematic = ({ x, y, o }: { x: number; y: number; o: number }) => o <= 0 ? null :
  <div style={{ position: 'absolute', left: x, top: y, height: 40, paddingInline: 16, borderRadius: 20, background: '#f1f1f4', ...center, opacity: o, zIndex: 40 }}>
    <span style={{ ...textBase(24, 600), color: S.muted }}>示意</span>
  </div>;

/** 播放窗里一段：src 从 from 起播；v(t) 给当前取景 */
type WCut = { at: number; src: string; from: number; rate?: number; freeze?: boolean; v: (t: number) => View };
function WinCuts({ t, cuts, end, box, children }: { t: number; cuts: WCut[]; end: number; box: Box; children?: (i: number) => React.ReactNode }) {
  return <>{cuts.map((cu, i) => <Clip key={i} src={cu.src} at={cu.at} until={i + 1 < cuts.length ? cuts[i + 1].at : end} from={cu.from} rate={cu.rate} freeze={cu.freeze}
    box={box} view={cu.v(t)}>{children?.(i)}</Clip>)}</>;
}
/** 源像素 → 窗内坐标 */
const toWin = (box: Box, v: View, x: number, y: number) => ({ x: box.w / 2 + (x - v.fx) * v.s, y: box.h / 2 + (y - v.fy) * v.s });

// ===========================================================================
// S06
// 动作来源：T12m 方块翻面（ChapterCube 02→03）；示意剖面 = 本期场景级定制（箭头 slam 砸下取 T01f slam、空气点流出取 T09n 快进的“对象移走”、
// 车/吸嘴左右换位取“前后对象交接”）；108 大播放窗 + 117 PageView 相机推近（viewAt）+ INT02 蒙版聚焦（Spotlight）；
// T14 数字落定（StatCard 2G / 4.7 吨）；121 期黑胶囊横向流程（FlowRow，逐个加入每步居中）+ 117 UseCard 勾叉（MarkIcon）；
// C 组 GBars（T14 数字落定 + 逐根加入居中）；119 FrostLayer 白磨砂 + BlackPill（全片第 2 处“毛玻璃 + 一句胶囊”）；段尾 sinkK 沉出。
export const S06: React.FC = () => {
  const t = useT();
  const T = segSec(ID);

  // ---- 章节过渡 ----
  const cubeAt = 0.1, back = 2.0;

  // ---- 示意图分区 ----
  const pressAt = wd(ID, 1, '使劲') - 0.1;
  const dIn = settle(t, 2.1, 0.55);
  const dOutA = quintic(t, c(2) - 0.08, c(2) + 0.35);          // 风扇窗进来，示意沉下
  const dBack = quintic(t, c(3) + 0.05, c(3) + 0.5);            // 风扇窗走，示意回来
  const carAway = quintic(t, c(5) - 0.05, c(5) + 0.5);         // 车让位给吸嘴
  const carHome = quintic(t, c(8) - 0.05, c(8) + 0.5);         // 吸嘴让位回车
  const dOutB = quintic(t, c(9) - 0.08, c(9) + 0.35);          // 示意沉出，转引语 + 2G
  const dSink = Math.max(dOutA * (1 - dBack), dOutB);
  const dShow = t >= 2.1 && dSink < 1;
  const carX = -1300 * carAway * (1 - carHome) + 1300 * (1 - carHome) * (t >= c(8) - 0.05 ? 1 : 0) * 0; // 车先向左让位，再从右回来
  const carXr = t < c(8) - 0.05 ? -1700 * carAway : 1300 * (1 - carHome);
  void carX;
  const vacIn = quintic(t, c(5), c(5) + 0.55), vacOut = quintic(t, c(8) - 0.05, c(8) + 0.5);
  const vacX = 1300 * (1 - vacIn) - 1300 * vacOut;
  const showVac = t > c(5) && vacOut < 1;

  // 按压
  const prs = slam(t, pressAt, 0.3, 1.0);
  const bigArrow = t >= pressAt ? clamp(p(t, pressAt, pressAt + 0.3)) : 0;
  const squash1 = q(t, pressAt + 0.1, pressAt + 0.3) * 7;
  // 车底空气被抽走
  const pumpA = c(3) + 0.2, pumpB = c(3) + 1.1;
  const pump = p(t, pumpA, pumpB);
  // 大气压
  const atmoAt = c(4);
  const atmoDots = p(t, atmoAt, atmoAt + 0.5);
  const arrowsX = [110, 300, 500, 690, 880];
  const squash2 = q(t, wd(ID, 4, '死死') - 0.05, wd(ID, 4, '死死') + 0.25) * 9;
  const carDy = Math.min(10, squash1 * (1 - dOutA) + squash2) * (t >= c(3) - 0.1 ? 1 : 1);

  // 吸尘器
  const nozDown = quintic(t, wd(ID, 6, '贴着') - 0.1, wd(ID, 6, '贴着') + 0.35);
  const nozLift0 = 70 * (1 - nozDown);
  const pullAt = wd(ID, 7, '提起来') - 0.25;
  const pull = p(t, pullAt, pullAt + 0.35);
  const tug = (a: number) => Math.sin(clamp((t - a) / 0.32) * Math.PI) * 9;
  const nozLift = nozLift0 + (t > pullAt ? tug(pullAt + 0.15) + tug(pullAt + 0.65) : 0);
  const suck = p(t, wd(ID, 6, '贴着') + 0.1, wd(ID, 6, '贴着') + 0.9);
  const nozAtmo = p(t, pullAt + 0.3, pullAt + 0.7);

  // 引语 + 2G
  const qIn = settle(t, c(9) + 0.12, 0.55);
  const twoGAt = wd(ID, 10, '2 个 G') - 0.1;
  const qOut = quintic(t, c(11) - 0.08, c(11) + 0.35);

  // ---- 播放窗：风扇 X 光 ----
  const fanA = c(2), fanB = c(3) - 0.05;
  const fanIn = settle(t, fanA, 0.55), fanOut = quintic(t, fanB - 0.05, fanB + 0.35);
  const fanBox: Box = { ...VBOX, y: VBOX.y + (1 - clamp(fanIn)) * 900 + fanOut * fanOut * 900 };
  const fanPushAt = wd(ID, 2, '风扇') - 0.1;
  const FAN_V: View = { fx: 990, fy: 470, s: 0.86 };
  const fanView = (tt: number) => viewAt(tt, FULL(VBOX), [{ t: fanPushAt, to: FAN_V }]);
  const fanSpot = p(t, fanPushAt + 0.6, fanPushAt + 0.9);

  // ---- 播放窗：坡道 → 读数 → BT46B ----
  const wA = c(11), wEnd = c(19) - 0.1;
  const wIn = settle(t, wA, 0.55), wOut = quintic(t, wEnd - 0.05, wEnd + 0.4);
  const toL = quintic(t, wd(ID, 14, '下压力') - 0.25, wd(ID, 14, '下压力') + 0.35), toC = quintic(t, c(15) - 0.05, c(15) + 0.5);
  const wBox0 = moveBox(moveBox(VBOX, VBOX_L, toL), VBOX, toC);
  const wBox: Box = { ...wBox0, y: wBox0.y + (1 - clamp(wIn)) * 900 + wOut * wOut * 900 };
  const rampClimb = c(12) + 0.3;
  const RAMP_V: View = fit(VBOX, { x: 330, y: 90, w: 1340, h: 754 });
  const roAt = c(14);
  const roFreeze = roAt + (92.9 - 89.8) / 1.2;
  const GAUGE_V: View = { fx: 270, fy: 935, s: 2.05 };
  const btA = c(15);
  const bwPush = btA + 1.1;
  const BW_V = fit(VBOX, { x: 120, y: 60, w: 1500, h: 844 });
  const BW_FAN = fit(VBOX, { x: 380, y: 330, w: 820, h: 461 });
  const D3_V = fit(VBOX, { x: 310, y: 120, w: 1300, h: 731 });
  const D3_FAN = fit(VBOX, { x: 610, y: 420, w: 700, h: 394 });
  const d3At = c(16) + 1.2;
  const raceA = c(17), raceB = c(17) + 1.05, raceC = c(18) + 1.3;
  const R1_V = fit(VBOX, { x: 470, y: 150, w: 1340, h: 754 });
  const R2_V = fit(VBOX, { x: 250, y: 200, w: 1290, h: 726 });
  const R3_V = fit(VBOX, { x: 300, y: 180, w: 1316, h: 740 });
  const cuts: WCut[] = [
    { at: wA, src: TR, from: 0.4, v: () => FULL(VBOX) },
    { at: rampClimb, src: TR, from: 3.4, rate: 1.45, v: () => RAMP_V },
    { at: roAt, src: KN, from: 89.8, rate: 1.2, v: (tt) => viewAt(tt, FULL(VBOX), [{ t: roAt + 0.45, to: GAUGE_V }]) },
    { at: roFreeze, src: KN, from: 92.9, freeze: true, v: () => GAUGE_V },
    { at: btA, src: F3D, from: 2.0, v: (tt) => viewAt(tt, BW_V, [{ t: bwPush, to: BW_FAN }]) },
    { at: d3At, src: F3D, from: 21.6, v: (tt) => viewAt(tt, D3_V, [{ t: d3At + 0.2, to: D3_FAN }]) },
    { at: raceA, src: FRACE, from: 70.3, v: () => R1_V },
    { at: raceB, src: FRACE, from: 87.6, v: () => R2_V },
    { at: raceC, src: FRACE, from: 91.3, v: () => R3_V },
  ];
  const wShow = t >= wA && wOut < 1;
  const fanShow = t >= fanA && fanOut < 1;

  // ---- G 值柱 ----
  const gAt = c(19);
  const GBOX: Box = { x: 460, y: 140, w: 1000, h: 760 };
  const at34 = wd(ID, 19, '3.4') - 0.1;
  const bars = [
    { label: '轮胎', sub: '抓地极限', value: 1.26, color: S.faint, at: gAt + 0.05 },
    { label: '吸地', sub: '风扇吸力', value: 2, at: gAt + 0.45 },
    { label: '需要', sub: '0.81 秒', value: 3.4, color: RED, at: at34 },
  ];
  const geo = gbarsGeom(t, GBOX, bars, 3.6);
  const gapAt = at34 + 0.45;
  const gap = p(t, gapAt, gapAt + 0.4);
  const frostAt = c(20) + 0.1;
  const sink = sinkK(t, T, 0.4);

  const videoMain = (fanShow && fanIn > 0.3 && fanOut < 0.5) || (wShow && wIn > 0.3 && wOut < 0.5);

  // 示意图镜头：车底推近 → 拉回看大气压；吸嘴贴地推近 → 拉回看上提
  const cam = (() => {
    const keys = [
      { t: c(3) + 0.3, to: { fx: 960, fy: 715, z: 1.32 } },
      { t: c(4) - 0.1, to: { fx: 960, fy: 540, z: 1 } },
      { t: wd(ID, 6, '贴着') - 0.15, to: { fx: 980, fy: 600, z: 1.16 } },
      { t: pullAt - 0.15, to: { fx: 1010, fy: 540, z: 1 } },
      { t: c(8) - 0.05, to: { fx: 960, fy: 540, z: 1 } },
    ];
    let v = { fx: 960, fy: 540, z: 1 };
    for (const k of keys) { const e = quintic(t, k.t, k.t + 0.6); if (e <= 0) break; v = { fx: mix(v.fx, k.to.fx, e), fy: mix(v.fy, k.to.fy, e), z: mix(v.z, k.to.z, e) }; }
    return v;
  })();
  // 示意图整组的屏幕变换
  const dStyle: React.CSSProperties = { position: 'absolute', inset: 0, opacity: clamp(dIn * 3) * so(dSink), transform: `translateY(${(1 - clamp(dIn)) * 80 + dSink * dSink * 900}px)` };
  const svgBox: React.CSSProperties = { position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, overflow: 'visible' };
  const G = `translate(${GX} ${GY}) scale(${K})`;
  const sx = (x: number) => GX + x * K, sy = (y: number) => GY + y * K;

  return <Frame brand={false}>
    <div style={sinkStyle(sink)}>
      {/* ================= 示意：往下按 → 车底低压 → 大气压住 ================= */}
      {dShow && <div style={dStyle}>
       <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(960px, 540px) scale(${cam.z}) translate(${-cam.fx}px, ${-cam.fy}px)` }}>
        <svg style={svgBox}>
          <defs>
            <linearGradient id="d-car" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#34343a" /><stop offset="0.55" stopColor="#1d1d21" /><stop offset="1" stopColor="#141417" /></linearGradient>
            <linearGradient id="d-sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="0.42" stopColor="#fff" stopOpacity="0.10" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.02" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
            <linearGradient id="d-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6a6a72" /><stop offset="1" stopColor="#3a3a40" /></linearGradient>
            <linearGradient id="d-noz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a5a62" /><stop offset="0.35" stopColor="#2e2e34" /><stop offset="1" stopColor="#141417" /></linearGradient>
            <linearGradient id="d-tube" gradientUnits="userSpaceOnUse" x1="580" y1="0" x2="640" y2="40"><stop offset="0" stopColor="#4a4a52" /><stop offset="1" stopColor="#18181b" /></linearGradient>
            <pattern id="d-carpet" width="9" height="20" patternUnits="userSpaceOnUse"><rect width="9" height="20" fill="#e4e4e9" /><rect x="1" y="2" width="3" height="18" rx="1.5" fill="#c9c9d0" /><rect x="5.5" y="0" width="2.5" height="16" rx="1.2" fill="#d4d4da" /></pattern>
            <filter id="d-soft" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="9" /></filter>
          </defs>
          <g transform={G}>
            {/* 地面 / 地毯 */}
            <rect x={-120} y={GROUND} width={1240} height={5} rx={2.5} fill={S.dark} />
            {showVac && <rect x={-120} y={GROUND + 5} width={1240} height={22} fill="url(#d-carpet)" opacity={clamp(vacIn * 2) * (1 - vacOut)} />}
            {/* 车组 */}
            <g transform={`translate(${carXr} 0)`}>
              {/* 车顶大气 */}
              {ABOVE.map((d, i) => { const k = clamp(atmoDots * 1.6 - rnd(i + 5) * 0.6); return k > 0 ? <circle key={i} cx={d.x} cy={d.y} r={4.2} fill={S.faint} opacity={k} /> : null; })}
              {/* 车底空气：抽走后只剩稀疏几个 */}
              {UNDER.map((d, i) => {
                const k = d.keep ? 0 : clamp(pump * 1.4 - rnd(i) * 0.4);
                const x = d.x - k * 620;
                const o = d.keep ? 1 : 1 - clamp((160 - x) / 120);
                return o > 0 ? <circle key={i} cx={x} cy={d.y} r={4.2} fill={d.keep ? S.muted : S.faint} opacity={o} /> : null;
              })}
              <CarShape dy={carDy} />
              {/* 往下按：一根大箭头 */}
              {t < c(2) + 0.4 && <g transform={`translate(500 ${-150}) scale(${prs.s}) translate(-500 150)`} opacity={prs.o}>
                <DownArrow x={500} y0={-170} y1={36} w={34} k={bigArrow} />
              </g>}
              {/* 大气压：五根向下箭头 */}
              {arrowsX.map((x, i) => <DownArrow key={x} x={x} y0={-128} y1={roofY(x) - 8} w={13} k={p(t, atmoAt + 0.25 + i * 0.13, atmoAt + 0.6 + i * 0.13)} />)}
            </g>
            {/* 吸尘器 */}
            {showVac && <g transform={`translate(${vacX} 0)`}>
              {/* 吸嘴下的空气：贴地后被吸进管子 */}
              {Array.from({ length: 24 }, (_, i) => {
                const x0 = 352 + (i % 12) * 26, y0 = 210 + Math.floor(i / 12) * 18;
                const k = clamp(suck * 1.5 - rnd(i + 40) * 0.5);
                const keep = i % 6 === 3;
                if (keep) return <circle key={i} cx={x0} cy={y0 + 26 * nozDown} r={4.2} fill={S.muted} opacity={clamp(vacIn * 2)} />;
                const x = mix(x0, 500, k), y = mix(y0, 150, k);
                return k < 1 ? <circle key={i} cx={x} cy={y} r={4.2} fill={S.faint} opacity={clamp(vacIn * 2) * (1 - k)} /> : null;
              })}
              <Nozzle lift={nozLift} />
              {[380, 620].map((x, i) => <DownArrow key={x} x={x} y0={20} y1={162 - nozLift} w={12} k={clamp(nozAtmo * 1.6 - i * 0.3)} />)}
              <UpArrow x={700} y0={-168 - nozLift} y1={-300} w={14} k={pull} />
            </g>}
          </g>
        </svg>
        {/* 标签（屏幕坐标） */}
        <div style={{ position: 'absolute', inset: 0, transform: `translateX(${carXr * K}px)` }}>
          <Caption t={t} x={960} y={208} text="大气压" size={68} sub="从上面把车往下压" at={atmoAt + 0.1} out={c(8) - 0.2} />
          <Caption t={t} x={1050} y={400} align="left" text="往地上按" size={68} at={pressAt + 0.05} out={c(2) - 0.3} />
          <Caption t={t} x={960} y={826} text="车底：气压低" keyWord="气压低" size={56} at={pumpA + 0.35} out={c(5) + 0.2} />
        </div>
        {showVac && <div style={{ position: 'absolute', inset: 0, transform: `translateX(${vacX * K}px)` }}>
          <Caption t={t} x={sx(500)} y={850} text="吸尘器：吸嘴贴着地毯" keyWord="贴着地毯" size={56} at={c(5) + 0.4} />
          <Caption t={t} x={sx(700) + 56} y={232} align="left" text="提不起来" size={68} at={pullAt + 0.35} />
        </div>}
        {t > c(8) && <Caption t={t} x={960} y={262} text="车底就是一个大吸嘴" keyWord="大吸嘴" size={68} at={c(8) + 0.45} />}
       </div>
        <Schematic x={1490} y={700} o={p(t, 2.3, 2.7)} />
      </div>}
      <Sfx name="woosh" at={cubeAt + 0.6} />
      <Sfx name="pop" at={back + 0.4} volume={0.35} />
      <Sfx name="whoosh-short" at={2.1} volume={0.4} />
      <Sfx name="pop" at={pressAt} />
      <Sfx name="slide" at={pumpA} volume={0.45} />
      <Sfx name="pop" at={atmoAt + 0.25} />
      <Sfx name="woosh" at={c(5) - 0.05} />
      <Sfx name="pop" at={pullAt + 0.35} />
      <Sfx name="woosh" at={c(8) - 0.05} />

      {/* ================= 引语 + 2G ================= */}
      {t > c(9) && qOut < 1 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${qOut * qOut * 900}px)`, opacity: so(qOut) }}>
        <div style={{ position: 'absolute', left: 960 - 680, top: mix(360, 200, quintic(t, twoGAt - 0.4, twoGAt + 0.2)) + (1 - clamp(qIn)) * 50, transform: `scale(${mix(1.12, 1, quintic(t, twoGAt - 0.4, twoGAt + 0.2))})`, width: 1360, height: 240, borderRadius: 28, background: '#fff', boxShadow: S.shadow, opacity: clamp(qIn * 3),
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          <span style={{ ...textBase(76, 900), color: S.ink }}>“fan suction … up to <span style={{ color: S.accent }}>2 G's</span>”</span>
          <span style={{ ...textBase(36, 600), color: S.muted }}>马斯克 · 发布会现场：风扇吸力最高 2 个 G</span>
        </div>
        {t >= twoGAt && (() => { const e = settle(t, twoGAt, 0.5); return <div style={{ position: 'absolute', left: 0, right: 0, top: 480, textAlign: 'center', opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 40}px)` }}>
          <div style={{ display: 'inline-flex', alignItems: 'baseline', gap: 14 }}>
            <span style={{ ...textBase(230, 900), color: S.ink, lineHeight: 1 }}>2</span>
            <span style={{ ...textBase(120, 900), color: S.ink, lineHeight: 1 }}>G</span>
          </div>
          <div style={{ ...textBase(40, 600), color: S.muted, marginTop: 18 }}>风扇吸力 · 最高</div>
        </div>; })()}
      </div>}
      <Sfx name="whoosh-short" at={c(9) + 0.12} volume={0.4} />
      <Sfx name="pop" at={twoGAt} />

      {/* ================= 播放窗：风扇 X 光 ================= */}
      {fanShow && <WinCuts t={t} box={fanBox} end={fanB + 0.5} cuts={[
        { at: fanA, src: KN, from: 13.55, v: fanView },
        { at: fanA + 0.66, src: KN, from: 14.27, rate: 0.08, v: fanView },
        { at: fanA + 1.86, src: KN, from: 14.33, freeze: true, v: fanView },
      ]}>{() => {
        const v = fanView(t);
        const ctr = toWin(VBOX, v, 990, 470), r = 335 * v.s;
        return <Spotlight rects={[{ x: ctr.x - r, y: ctr.y - r, w: r * 2, h: r * 2 }]} amount={fanSpot} radius={r} pad={6} feather={14} />;
      }}</WinCuts>}
      {fanShow && <FlowRow t={t} cy={PILL_Y - (fanOut * fanOut * -900)} out={fanB - 0.15} items={[
        { text: '车底风扇', at: fanPushAt + 0.2 },
        { text: '把车底空气往外抽', at: wd(ID, 2, '空气') - 0.1 },
      ]} />}
      <SourceTag t={t} at={fanA + 0.3} out={fanB - 0.2} text="Tesla 发布会直播" />
      <Sfx name="whoosh-short" at={fanA} />
      <Sfx name="woosh" at={fanPushAt} />
      <Sfx name="pop" at={fanPushAt + 0.2} volume={0.4} />
      <Sfx name="pop" at={wd(ID, 2, '空气') - 0.1} volume={0.4} />

      {/* ================= 播放窗：坡道 → 读数 → BT46B ================= */}
      {wShow && <WinCuts t={t} box={wBox} end={wEnd + 0.5} cuts={cuts} />}
      <FlowRow t={t} cy={PILL_Y} out={roAt - 0.25} items={[
        { text: '开上弯曲坡道', at: rampClimb + 0.2 },
        { text: '倒挂也掉不下来', at: wd(ID, 13, '倒挂') - 0.1, mark: 'good' },
      ]} />
      {t < btA + 0.5 && <div style={{ position: 'absolute', inset: 0, transform: `translateX(${quintic(t, btA - 0.1, btA + 0.4) * 700}px)` }}>
        <StatCard t={t} at={wd(ID, 14, '下压力') + 0.1} box={{ x: 1340, y: 362, w: 440, h: 230 }} value={4.7} unit="吨" decimals={1} caption="实时读数 4707 kg" count={false} />
      </div>}
      {t > btA - 0.1 && t < c(15) + 0.3 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - q(t, btA - 0.1, btA + 0.15), zIndex: 50, pointerEvents: 'none' }} />}
      <FlowRow t={t} cy={PILL_Y} out={wEnd - 0.3} items={[
        { text: '1978 · 布拉汉姆 BT46B', at: wd(ID, 16, '1978') + 0.05 },
        { text: '首战夺冠', at: wd(ID, 17, '冠军') - 0.15, mark: 'good' },
        { text: '被抗议，再没上场', at: wd(ID, 18, '抗议') - 0.1, mark: 'bad' },
      ]} />
      <SourceTag t={t} at={wA + 0.3} out={roAt - 0.1} text="Tesla 官方" />
      <SourceTag t={t} at={roAt + 0.1} out={btA - 0.15} text="Tesla 发布会直播" />
      <SourceTag t={t} at={btA + 0.1} out={wEnd - 0.2} text="B站 老耿头ight（BBC/Autosport 资料）" />
      <Sfx name="whoosh-short" at={wA} />
      <Sfx name="pop" at={rampClimb + 0.2} volume={0.4} />
      <Sfx name="pop" at={wd(ID, 13, '倒挂') - 0.1} />
      <Sfx name="woosh" at={roAt + 0.45} />
      <Sfx name="slide" at={wd(ID, 14, '下压力') - 0.25} volume={0.4} />
      <Sfx name="pop" at={wd(ID, 14, '下压力') + 0.1} />
      <Sfx name="whoosh-short" at={btA} />
      <Sfx name="pop" at={wd(ID, 16, '1978') + 0.05} />
      <Sfx name="pop" at={wd(ID, 17, '冠军') - 0.15} />
      <Sfx name="pop" at={wd(ID, 18, '抗议') - 0.1} />

      {/* ================= G 值柱：2G 还差 1.4G ================= */}
      {t >= gAt && <>
        <GBars t={t} box={GBOX} bars={bars} max={3.6} unitSuffix="G" />
        {gap > 0 && (() => {
          const b = geo[1], tgt = geo[2];
          const y34 = b.base - (3.4 / 3.6) * (b.base - (GBOX.y + 140));
          const h = Math.max(0, b.top - 142 - y34);
          return <>
            <div style={{ position: 'absolute', left: b.cx - b.w / 2, top: y34, width: b.w, height: h, borderRadius: '18px 18px 0 0', border: `4px dashed ${RED}`, borderBottom: 'none', opacity: gap, zIndex: 31 }} />
            <div style={{ position: 'absolute', left: b.cx - 160, width: 320, top: y34 - 66, textAlign: 'center', zIndex: 31, opacity: clamp(gap * 2 - 0.4), transform: `translateY(${(1 - gap) * 12}px)` }}>
              <span style={{ ...textBase(52, 900), color: RED }}>差 1.4G</span>
            </div>
            <div style={{ position: 'absolute', left: b.cx + b.w / 2, top: y34 - 2, width: Math.max(0, (tgt.cx - tgt.w / 2) - (b.cx + b.w / 2)) * gap, height: 0, borderTop: `4px dashed ${RED}`, zIndex: 31 }} />
          </>;
        })()}
      </>}
      <Sfx name="slide" at={gAt} volume={0.4} />
      <Sfx name="pop" at={at34} />
      <Sfx name="pop" at={gapAt} volume={0.4} />

      {/* 全片第 2 处“毛玻璃 + 一句胶囊”：白磨砂（白底上不压黑玻璃） */}
      <FrostLayer t={t} at={frostAt} out={T - 0.42} tone="light" />
      {t >= frostAt + 0.08 && (() => {
        // 结论胶囊（T01f 黑胶囊外观）：宽度按锐字实际字宽放宽 10% + 左右各 72px，入场用 settle 放大淡入，不做中心擦开（避免两端看起来被裁）
        const e = settle(t, frostAt + 0.08, 0.5), SZ = 84, H = SZ * 1.85;
        const txt = '还差 1.4G，得上', kw = '第二招';
        const W = textWidth(txt + kw, SZ) * 1.1 + 144;
        return <div style={{ position: 'absolute', left: 960 - W / 2, top: 470 - H / 2, width: W, height: H, borderRadius: H / 2, background: S.dark, boxShadow: S.capsuleShadow,
          ...center, zIndex: 86, opacity: clamp(e * 3), transform: `scale(${mix(0.9, 1, clamp(e))})` }}>
          <span style={{ ...textBase(SZ, 400, S.display), lineHeight: 1, color: '#fff' }}>{txt}<span style={{ color: S.accentDark }}>{kw}</span></span>
        </div>;
      })()}
      <Sfx name="woosh" at={frostAt} />
    </div>

    {/* 章节方块 + 常驻章节头（不随段尾沉出） */}
    <div style={{ position: 'absolute', inset: 0, zIndex: 95 }}>
      <ChapterCube t={t} prev={2} now={3} at={cubeAt} back={back} />
    </div>
    {!videoMain && <Brand />}
  </Frame>;
};
