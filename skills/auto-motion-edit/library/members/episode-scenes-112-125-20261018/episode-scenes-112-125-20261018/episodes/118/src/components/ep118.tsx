// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 118 期新增共享绘制件。动作来源：
//   StarGain ← T14 数字落定（滚动计数到位 + 4% 过冲）+ T01f 黑胶囊中心擦开；
//   ProjectTile ← 119 ToolTile（T18f LogoGrid 卡），卡下加本周涨星小胶囊；
//   AppCard / LockedSource ← 116 s08 FileRowCard 的白卡画法 + T05 锁定状态（灰化 + 锁头落下）；
//   Cam（镜头关键帧）沿 117 v2b PageView：每次 0.6s quintic 到位，不慢推。
import React, { CSSProperties } from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, springAt, textWidth } from '../kit/theme';
import { Box, abs, center, textBase } from '../kit/ui';
import { TOOLS } from './ep';

export const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
const StarIcon = ({ size, color = '#ffffff' }: { size: number; color?: string }) =>
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.5l6.6-.8z" fill={color} /></svg>;

/** 黑胶囊：★ + 数字从 0 滚到 value（0.9s），可带前后缀文字。dark=false 时为白胶囊。 */
export function StarGain({ t, at, cx, cy, value, prefix = '+', suffix, label, size = 64, out = 1e9, dark = true, roll = 0.9, style }: {
  t: number; at: number; cx: number; cy: number; value: number; prefix?: string; suffix?: string; label?: string; size?: number; out?: number;
  dark?: boolean; roll?: number; style?: CSSProperties;
}) {
  const open = p(t, at, at + 0.4) * 1.04 - 0.04 * q(t, at + 0.4, at + 0.62);
  const o = q(t, out, out + 0.3);
  if (open <= 0 || o >= 1) return null;
  const v = value * p(t, at + 0.1, at + 0.1 + roll);
  const num = `${prefix}${fmt(value)}`;
  const H = size * 1.75;
  const labelW = label ? textWidth(label, size * 0.62) + size * 0.5 : 0;
  const w = size * 1.05 + 18 + textWidth(num, size) * 0.98 + (suffix ? textWidth(suffix, size * 0.7) + 10 : 0) + labelW + H * 0.7;
  const e = clamp(open);
  const fg = dark ? '#fff' : S.ink;
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - H / 2, width: w, height: H, borderRadius: H / 2, background: dark ? S.dark : '#fff', boxShadow: S.capsuleShadow,
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, clipPath: `inset(0 ${50 * (1 - e)}% 0 ${50 * (1 - e)}% round ${H / 2}px)`,
    transform: `scale(${(open > 1 ? open : 1) * mix(1, 0.86, o)})`, opacity: 1 - o, zIndex: 50, ...style }}>
    {label && <span style={{ ...textBase(size * 0.62, 900), color: dark ? '#c9c9cf' : S.muted }}>{label}</span>}
    <StarIcon size={size * 1.05} />
    <span style={{ ...textBase(size, 900), color: fg, fontVariantNumeric: 'tabular-nums', minWidth: textWidth(num, size) * 0.98, textAlign: 'left' }}>{prefix}{fmt(v)}</span>
    {suffix && <span style={{ ...textBase(size * 0.7, 900), color: dark ? S.accentDark : S.accent }}>{suffix}</span>}
  </div>;
}

/** 项目卡：logo + 名字 + 本周涨星小胶囊（S01 建立，S12 呼应）。dim 变灰，lift 抬起。 */
export function ProjectTile({ box, i, style, dim = 0, lift = 0, gain = 1 }: { box: Box; i: number; style?: CSSProperties; dim?: number; lift?: number; gain?: number }) {
  const tl = TOOLS[i];
  const k = box.w / 300;
  const nm = tl.name.length > 10 ? 30 : 40;
  return <div style={{ ...abs(box), borderRadius: 32 * k, background: '#fff', boxShadow: lift > 0 ? `0 ${24 * lift}px ${40 * lift}px rgba(0,0,0,${0.12 + 0.12 * lift})` : S.shadow,
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 * k, opacity: mix(1, 0.4, dim), filter: dim > 0.01 ? `grayscale(${dim})` : undefined,
    transform: `translateY(${-lift * 26}px)`, ...style }}>
    <Img src={staticFile(tl.logo)} style={{ width: 140 * k, height: 140 * k, objectFit: 'contain', borderRadius: 32 * k }} />
    <span style={{ ...textBase(nm * k, 900), color: S.ink }}>{tl.name}</span>
    {gain > 0 && <div style={{ height: 54 * k, padding: `0 ${20 * k}px`, borderRadius: 27 * k, background: S.dark, ...center, gap: 8 * k, opacity: clamp(gain), transform: `scale(${mix(0.6, 1, clamp(gain))})` }}>
      <StarIcon size={30 * k} />
      <span style={{ ...textBase(30 * k, 900), color: '#fff' }}>{tl.gain}</span>
    </div>}
  </div>;
}

/** “某个软件”：白色应用窗口卡，中间一个发光的功能按钮（glow 0..1），表示“这个功能做得特别好”。 */
export function AppCard({ box, glow = 0, style, title = '某个软件' }: { box: Box; glow?: number; style?: CSSProperties; title?: string }) {
  const k = box.w / 820;
  return <div style={{ ...abs(box), borderRadius: 34 * k, background: '#fff', boxShadow: S.shadow, overflow: 'hidden', ...style }}>
    <div style={{ height: 76 * k, background: '#f3f3f5', display: 'flex', alignItems: 'center', gap: 12 * k, paddingLeft: 28 * k }}>
      {['#c4c4cc', '#d4d4da', '#e2e2e6'].map((c) => <div key={c} style={{ width: 20 * k, height: 20 * k, borderRadius: 10 * k, background: c }} />)}
      <span style={{ ...textBase(30 * k, 600), color: S.muted, marginLeft: 18 * k }}>{title}</span>
    </div>
    {/* 示意界面：左侧栏 + 内容条 */}
    <div style={{ position: 'absolute', left: 30 * k, top: 110 * k, width: 180 * k, bottom: 30 * k, borderRadius: 18 * k, background: '#f3f3f5' }} />
    {[0, 1, 2].map((r) => <div key={r} style={{ position: 'absolute', left: 240 * k, top: (120 + r * 62) * k, width: (520 - r * 90) * k, height: 30 * k, borderRadius: 15 * k, background: '#ececef' }} />)}
    <div style={{ position: 'absolute', left: 240 * k, top: 330 * k, width: 330 * k, height: 120 * k, borderRadius: 60 * k, background: S.dark, ...center, gap: 14 * k,
      boxShadow: glow > 0 ? `0 0 ${60 * glow * k}px ${14 * glow * k}px rgba(133,84,232,${0.55 * glow})` : S.capsuleShadow, transform: `scale(${1 + 0.06 * glow})` }}>
      <svg width={46 * k} height={46 * k} viewBox="0 0 24 24"><path d="M12 2l2.4 6.9L21 9.3l-5.4 4.2 2 6.9L12 16.3 6.4 20.4l2-6.9L3 9.3l6.6-.4z" fill={glow > 0.5 ? S.accentDark : '#fff'} /></svg>
      <span style={{ ...textBase(40 * k, 900), color: '#fff' }}>好用的功能</span>
    </div>
  </div>;
}

/** 上锁的源代码卡：代码行 + 灰化 + 锁头落下（lock 0..1）。 */
export function LockedSource({ box, lock = 1, style }: { box: Box; lock?: number; style?: CSSProperties }) {
  const k = box.w / 500;
  const lines = ['function handle(op) {', '  if (op === "%")', '    return a * b / 100;', '  …', '}'];
  const drop = springAt(lock * 0.8, 0, 0.8);
  return <div style={{ ...abs(box), borderRadius: 30 * k, background: '#f6f8fa', boxShadow: S.shadow, overflow: 'hidden', ...style }}>
    <div style={{ height: 66 * k, borderBottom: `${2 * k}px solid #e4e7eb`, display: 'flex', alignItems: 'center', paddingLeft: 28 * k, ...textBase(28 * k, 600), color: S.muted }}>源代码</div>
    <div style={{ padding: `${22 * k}px ${28 * k}px`, display: 'flex', flexDirection: 'column', gap: 12 * k, filter: `blur(${6 * lock * k}px)`, opacity: mix(1, 0.55, lock) }}>
      {lines.map((l, i) => <div key={i} style={{ ...textBase(28 * k, 600, S.mono), color: '#24292f' }}>{l}</div>)}
    </div>
    {lock > 0 && <div style={{ position: 'absolute', left: box.w / 2 - 70 * k, top: mix(-150 * k, box.h / 2 - 60 * k, drop), width: 140 * k, height: 150 * k, opacity: clamp(lock * 3) }}>
      <svg width={140 * k} height={150 * k} viewBox="0 0 28 30">
        <path d="M8 13V9a6 6 0 0 1 12 0v4" stroke={S.ink} strokeWidth={3} fill="none" strokeLinecap="round" />
        <rect x="3" y="13" width="22" height="16" rx="4" fill={S.ink} />
        <circle cx="14" cy="21" r="2.4" fill="#fff" />
      </svg>
    </div>}
  </div>;
}

/** 截图/视频推近：沿 ep.tsx viewAt，这里补一个“按时间段切换”的取景：keys 按时间排序，每段 dur 秒 quintic 到位。 */
export { viewAt } from './ep';
