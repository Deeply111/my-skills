// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// B 组共用件：S02 的“发布时间线”（全片唯一一次时间线），S03 开头接着把它沉出，所以两段共用同一份绘制。
// 动作来源：时间线 = 118/121 期横向节点轴（节点逐个落定 + 轴线擦出），被划掉的“量产” = episode-assembly 6 节“灰字划掉”，
// “一拖 9 年 / 交付 0 辆” = T14 数字落定 + BlackPill 117 黑胶囊（两枚先后加入、整排居中）。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, abs, center, textBase } from '../kit/ui';
import { cue } from '../lib/shell';
import { wd } from '../components/episode-kit/chap';

export const FULL: Box = { x: 0, y: 0, w: 1920, h: 1080 };

// ---------- 时间线几何 ----------
export const AX_Y = 440;
const X0 = 400, X1 = 1520;
export const yearX = (y: number) => X0 + (X1 - X0) * (y - 2017) / 9;
export const NODE_W = 340, NODE_H = 191;
export const nodeBox = (year: number): Box => ({ x: yearX(year) - NODE_W / 2, y: AX_Y - 44 - NODE_H, w: NODE_W, h: NODE_H });
export const S02_WIN: Box = { x: 300, y: 150, w: 1320, h: 742 };

/** S02 用到的时间点（S03 复用同一份，保证 S02 末帧 = S03 首帧） */
export const s02T = () => {
  const c = (n: number) => cue('S02', n);
  return {
    C1: c(1), C2: c(2), C3: c(3), C4: c(4), C5: c(5), C6: c(6), C7: c(7),
    SHRINK: c(4) - 0.05, AXIS: c(4) + 0.35,
    STRIKE: wd('S02', 6, '一拖') - 0.1, NINE: wd('S02', 6, '一拖'), ZERO: c(7) + 0.05,
  };
};

/** 节点文字卡（白卡阴影，无描边） */
function NodeCard({ t, at, year, text, strikeAt = 1e9 }: { t: number; at: number; year: number; text: string; strikeAt?: number }) {
  if (t < at) return null;
  const e = settle(t, at, 0.5), sk = p(t, strikeAt, strikeAt + 0.35);
  const b = nodeBox(year);
  const tw = textWidth(text, 56);
  return <div style={{ ...abs(b), background: '#fff', borderRadius: 24, boxShadow: S.shadow, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 40}px)`, zIndex: 20, ...center }}>
    <div style={{ position: 'relative' }}>
      <span style={{ ...textBase(56, 900), color: sk > 0.5 ? S.faint : S.ink }}>{text}</span>
      {sk > 0 && <div style={{ position: 'absolute', left: -12, top: '50%', marginTop: -5, height: 10, borderRadius: 5, width: (tw + 24) * sk, background: S.ink }} />}
    </div>
    {sk > 0 && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 18, textAlign: 'center', ...textBase(30, 600), color: S.muted, opacity: sk }}>没兑现</div>}
  </div>;
}

/** 年份 + 轴上圆点 */
function YearMark({ t, at, year, hot = false }: { t: number; at: number; year: number; hot?: boolean }) {
  if (t < at) return null;
  const e = settle(t, at, 0.45);
  const x = yearX(year);
  return <>
    <div style={{ position: 'absolute', left: x - 16, top: AX_Y - 16, width: 32, height: 32, borderRadius: 16, background: S.dark, boxShadow: '0 4px 10px #0003', transform: `scale(${mix(0.3, 1, clamp(e))})`, zIndex: 22 }} />
    <div style={{ position: 'absolute', left: x - 200, width: 400, top: AX_Y + 34, textAlign: 'center', opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 24}px)` }}>
      <span style={{ ...textBase(84, 900), color: hot ? S.accent : S.ink, fontVariantNumeric: 'tabular-nums' }}>{year}</span>
    </div>
  </>;
}

/** 画布上的大号数字字阶（Fred 10-16：不用小黑胶囊，直接排大字）：前缀 + 紫色大数字 + 单位 */
const BS = 64, BN = 156;
const numW = (num: string) => textWidth(num, BN) * 1.08;
function BigNum({ cx, cy, pre, num, unit, e }: { cx: number; cy: number; pre: string; num: string; unit: string; e: number }) {
  const w = bigNumW(pre, num.length, unit);
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - BN * 0.6, width: w, height: BN * 1.2, display: 'flex', alignItems: 'baseline', justifyContent: 'center',
    opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 40}px)`, zIndex: 30 }}>
    <span style={{ ...textBase(BS, 900), color: S.ink, lineHeight: 1 }}>{pre}</span>
    <span style={{ ...textBase(BN, 900), color: S.accent, lineHeight: 1, marginLeft: 14, marginRight: 10, fontVariantNumeric: 'tabular-nums', minWidth: numW('0'.repeat(num.length)), textAlign: 'center' }}>{num}</span>
    <span style={{ ...textBase(BS, 900), color: S.ink, lineHeight: 1 }}>{unit}</span>
  </div>;
}
export const bigNumW = (pre: string, n: number, unit: string) => textWidth(pre, BS) + 24 + numW('0'.repeat(n)) + textWidth(unit, BS);

/** S02 发布时间线（c4 起）：2026 节点卡由视频窗缩成，轴从右往左擦出到 2017，再落 2020（量产被划掉），一拖 9 年、交付 0 辆。
 *  t 为 S02 段内秒；S03 开头传 S02 段长画末态。 */
export function S02Timeline({ t }: { t: number }) {
  const T = s02T();
  if (t < T.SHRINK) return null;
  const ax = quintic(t, T.AXIS, T.C5 + 0.1);
  const axL = mix(X1, X0, ax);
  const br = p(t, T.NINE - 0.1, T.NINE + 0.45);
  const nine = Math.round(9 * p(t, T.NINE, T.NINE + 0.7));
  const e9 = settle(t, T.NINE - 0.05, 0.5), e0 = settle(t, T.ZERO, 0.5);
  const w9 = bigNumW('一拖', 1, '年'), w0 = bigNumW('交付', 1, '辆'), GAP = 110;
  const shift = quintic(t, T.ZERO - 0.05, T.ZERO + 0.5);
  const cx9 = mix(960, 960 - (w0 + GAP) / 2, shift), cx0 = 960 + (w9 + GAP) / 2;
  const BY = AX_Y + 160;
  return <>
    {/* 轴线 */}
    <div style={{ position: 'absolute', left: axL, top: AX_Y - 4, width: X1 - axL, height: 8, borderRadius: 4, background: S.dark, zIndex: 18 }} />
    {/* 9 年跨度括线 */}
    {br > 0 && <div style={{ position: 'absolute', left: X0, top: BY, width: (X1 - X0) * br, height: 6, borderRadius: 3, background: S.accent, zIndex: 18 }} />}
    {br > 0 && <div style={{ position: 'absolute', left: X0 - 3, top: BY - 22, width: 6, height: 28, borderRadius: 3, background: S.accent, opacity: br }} />}
    {br > 0.98 && <div style={{ position: 'absolute', left: X1 - 3, top: BY - 22, width: 6, height: 28, borderRadius: 3, background: S.accent }} />}
    <YearMark t={t} at={T.SHRINK + 0.45} year={2026} hot />
    <YearMark t={t} at={T.C5} year={2017} />
    <NodeCard t={t} at={T.C5 + 0.05} year={2017} text="第一次亮相" />
    <YearMark t={t} at={T.C6} year={2020} />
    <NodeCard t={t} at={wd('S02', 6, '2020')} year={2020} text="承诺量产" strikeAt={T.STRIKE} />
    {t >= T.NINE - 0.05 && <BigNum cx={cx9} cy={BY + 112} pre="一拖" num={String(nine)} unit="年" e={e9} />}
    {t >= T.ZERO && <BigNum cx={cx0} cy={BY + 112} pre="交付" num="0" unit="辆" e={e0} />}
  </>;
}

/** 2026 节点卡：S02 视频窗缩成它（官方配图），S03 开头一起沉出 */
export function NodeImage({ box, radius = 24, label, labelO = 1, zoom = 1, children }: { box: Box; radius?: number; label?: string; labelO?: number; zoom?: number; children?: React.ReactNode }) {
  return <div style={{ ...abs(box), borderRadius: radius, overflow: 'hidden', background: '#111', boxShadow: S.shadow, zIndex: 24 }}>
    <Img src={staticFile('media/stills/config.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 62%', display: 'block', transform: zoom !== 1 ? `scale(${zoom})` : undefined }} />
    {children}
    {label && labelO > 0 && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 86, background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,0.72))', opacity: labelO }}>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 14, textAlign: 'center' }}><span style={{ ...textBase(36, 900), color: '#fff' }}>{label}</span></div>
    </div>}
  </div>;
}
