// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// C 组（S14–S21）组内小件。只在 C 组用。
// 来源：toScreen/WinSpot = 118 S04 PageView 推近 + INT02 Spotlight（只压暗窗口内）；WinGlass = 118 glass.tsx（黑/白玻璃只盖住窗口，按窗口圆角裁切）；
// ServiceCard = 116 s08 白卡 + ckit CodeBlock（复制 → 已复制，T09l 复制地址交给 AI）；Chain = 121 StepChain 黑胶囊横向流程（T20j 逐个砸出）；
// SpeedCard = T14 数字落定的同尺寸对比卡（120 期“对比卡同尺寸并排”）；ChoiceCard = 116 UseCard 白卡 + 图标。
import React, { CSSProperties } from 'react';
import { S, clamp, mix, p, q, settle, textWidth } from '../kit/theme';
import { Box, Spotlight, abs, center, textBase } from '../kit/ui';
import { View } from '../components/episode-kit/ep';
import { CodeBlock } from '../components/episode-kit/ckit';
import { slam } from '../components/episode-kit/chap';

/** 源像素矩形 → 屏幕矩形（box 内 view 取景） */
export const toScreen = (box: Box, v: View, r: Box): Box => ({ x: box.x + box.w / 2 + (r.x - v.fx) * v.s, y: box.y + box.h / 2 + (r.y - v.fy) * v.s, w: r.w * v.s, h: r.h * v.s });
export const toScreenPt = (box: Box, v: View, x: number, y: number) => ({ x: box.x + box.w / 2 + (x - v.fx) * v.s, y: box.y + box.h / 2 + (y - v.fy) * v.s });

/** 取景夹在源画面内（不露出源画面外的黑边） */
export const clampV = (box: Box, v: View): View => {
  const hw = box.w / 2 / v.s, hh = box.h / 2 / v.s;
  return { s: v.s, fx: hw * 2 >= 1920 ? 960 : Math.min(1920 - hw, Math.max(hw, v.fx)), fy: hh * 2 >= 1080 ? 540 : Math.min(1080 - hh, Math.max(hh, v.fy)) };
};

/** 窗内局部蒙版：rects 为源像素，按当前取景换算；只压暗窗口内部 */
export function WinSpot({ box, view, rects, amount, dim = 0.5, radius = 24, z = 30 }: { box: Box; view: View; rects: Box[]; amount: number; dim?: number; radius?: number; z?: number }) {
  if (amount <= 0.001) return null;
  const local = rects.map((r) => { const s = toScreen(box, view, r); return { x: s.x - box.x, y: s.y - box.y, w: s.w, h: s.h }; });
  return <div style={{ ...abs(box), borderRadius: radius, overflow: 'hidden', zIndex: z, pointerEvents: 'none' }}>
    <Spotlight rects={local} amount={amount} dim={dim} pad={12} radius={14} feather={9} />
  </div>;
}

/** 只盖住窗口的毛玻璃（dark：42% 黑；light：58% 白）；g 0..1 */
export function WinGlass({ box, g, tone = 'dark', radius = 24, z = 40, children }: { box: Box; g: number; tone?: 'dark' | 'light'; radius?: number; z?: number; children?: React.ReactNode }) {
  if (g <= 0.001) return null;
  const bg = tone === 'dark' ? `rgba(14,14,16,${0.5 * g})` : `rgba(250,250,252,${0.62 * g})`;
  return <>
    <div style={{ ...abs(box), borderRadius: radius, overflow: 'hidden', background: bg, backdropFilter: `blur(${18 * g}px)`, WebkitBackdropFilter: `blur(${18 * g}px)`, zIndex: z }} />
    <div style={{ position: 'absolute', inset: 0, zIndex: z + 2, opacity: clamp(g * 1.4) }}>{children}</div>
  </>;
}

/** 窗口出现：从中心 0.92 放大并上浮落定（e 0..1） */
export const growStyle = (box: Box, e: number, from = 0.92): CSSProperties => ({
  position: 'absolute', inset: 0, opacity: clamp(e * 3), transformOrigin: `${box.x + box.w / 2}px ${box.y + box.h / 2}px`,
  transform: `translateY(${(1 - clamp(e)) * 70}px) scale(${mix(from, 1, clamp(e))})`,
});

/** 白底小胶囊（深色玻璃上用）/ 黑胶囊；砸下 + 可划掉 */
export function SlamPill({ t, at, cx, cy, text, size = 60, dark = false, strike = 1e9, out = 1e9, dimTo = 0.45, z = 50 }: {
  t: number; at: number; cx: number; cy: number; text: string; size?: number; dark?: boolean; strike?: number; out?: number; dimTo?: number; z?: number;
}) {
  if (t < at) return null;
  const sl = slam(t, at, 0.26, 1.5), o = q(t, out, out + 0.3), sk = p(t, strike, strike + 0.3);
  if (o >= 1) return null;
  const H = size * 1.85, w = textWidth(text, size) * 1.03 + H * 0.9;
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - H / 2, width: w, height: H, borderRadius: H / 2, background: dark ? S.dark : '#fff',
    boxShadow: S.capsuleShadow, ...center, transform: `scale(${sl.s * mix(1, 0.85, o)})`, opacity: sl.o * (1 - o) * mix(1, dimTo, sk), zIndex: z }}>
    <span style={{ ...textBase(size, 900), color: dark ? '#fff' : S.ink, position: 'relative' }}>
      {text}
      {sk > 0 && <span style={{ position: 'absolute', left: -10, top: '52%', height: size * 0.12, borderRadius: 4, width: `calc(${sk * 100}% + 20px)`, background: dark ? '#fff' : S.ink }} />}
    </span>
  </div>;
}

/** 服务地址卡（S16 末 → S17 首共用）：标题行 + 绿灯“运行中” + 地址代码块（可复制） */
export const SERVICE_BOX: Box = { x: 960 - 520, y: 300, w: 1040, h: 300 };
export function ServiceCard({ box = SERVICE_BOX, copied = 0, lift = 0, style }: { box?: Box; copied?: number; lift?: number; style?: CSSProperties }) {
  const k = box.w / SERVICE_BOX.w;
  return <div style={{ ...abs(box), borderRadius: 36 * k, background: '#fff', boxShadow: `0 ${18 + 20 * lift}px ${34 + 24 * lift}px rgba(0,0,0,${0.16 + 0.1 * lift})`,
    transform: `translateY(${-14 * lift}px)`, overflow: 'hidden', ...style }}>
    <div style={{ position: 'absolute', left: 50 * k, top: 40 * k, display: 'flex', alignItems: 'center', gap: 18 * k }}>
      <span style={{ ...textBase(48 * k, 900), color: S.ink }}>JEV-27B-VL</span>
      <span style={{ ...textBase(30 * k, 600), color: S.muted }}>服务已启动</span>
    </div>
    <div style={{ position: 'absolute', right: 50 * k, top: 46 * k, height: 50 * k, padding: `0 ${20 * k}px`, borderRadius: 25 * k, background: '#f0f0f2', display: 'flex', alignItems: 'center', gap: 10 * k }}>
      <span style={{ width: 16 * k, height: 16 * k, borderRadius: 8 * k, background: '#19191c' }} />
      <span style={{ ...textBase(28 * k, 900), color: '#19191c' }}>运行中</span>
    </div>
    <div style={{ position: 'absolute', left: 50 * k, top: 128 * k, ...textBase(28 * k, 600), color: S.muted }}>服务器内地址（vLLM · :8000）</div>
    <CodeBlock box={{ x: 40 * k, y: 176 * k, w: box.w - 80 * k, h: 92 * k }} code="http://127.0.0.1:8000/v1/decide" fs={36 * k} copied={copied} />
  </div>;
}

/** 黑胶囊横向流程：items 依次在 lit[i] 砸出，箭头随后出现；整排居中（每加一颗整排重新居中）。 */
export function Chain({ t, cx, cy, items, lit, size = 58, keyIdx = -1, gather = 0 }: { t: number; cx: number; cy: number; items: string[]; lit: number[]; size?: number; keyIdx?: number; gather?: number }) {
  const H = size * 1.85, arrow = size * 1.3;
  const ws = items.map((s) => textWidth(s, size) * 1.03 + H * 0.9);
  // 已出现的个数（平滑）：用每颗的入场进度插值总宽，整排平滑居中
  const ins = lit.map((a) => p(t, a, a + 0.4));
  const total = ws.reduce((acc, w, i) => acc + (w + (i > 0 ? arrow : 0)) * ins[i], 0);
  let x = cx - total / 2;
  return <>{items.map((s, i) => {
    const e = ins[i];
    const left = x + (i > 0 ? arrow * e : 0);
    x += (ws[i] + (i > 0 ? arrow : 0)) * e;
    if (t < lit[i]) return null;
    const sl = slam(t, lit[i], 0.26, 1.45);
    const gx = mix(left, cx - ws[i] / 2, gather);
    return <React.Fragment key={i}>
      {i > 0 && <div style={{ position: 'absolute', left: left - arrow, top: cy - H / 2, width: arrow, height: H, ...center, opacity: p(t, lit[i] + 0.05, lit[i] + 0.3) * (1 - gather), zIndex: 49 }}>
        <svg width={arrow * 0.62} height={size * 0.6} viewBox="0 0 40 24"><path d="M2 12 H34 M25 4 L35 12 L25 20" stroke={S.ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>}
      <div style={{ position: 'absolute', left: gx, top: cy - H / 2, width: ws[i], height: H, borderRadius: H / 2, background: S.dark, boxShadow: S.capsuleShadow, ...center,
        transform: `scale(${sl.s * mix(1, 0.7, gather)})`, opacity: sl.o * (1 - gather), zIndex: 50 }}>
        <span style={{ ...textBase(size, 900), color: i === keyIdx ? S.accentDark : '#fff' }}>{s}</span>
      </div>
    </React.Fragment>;
  })}</>;
}

/** 速度对比卡（同尺寸并排）：名字 + 大数字 + 条数；accent=本期主角（开源 JEV） */
export function SpeedCard({ t, at, box, name, value, unit, n, accent = false, dim = 0, lift = 0 }: {
  t: number; at: number; box: Box; name: string; value: string; unit?: string; n: string; accent?: boolean; dim?: number; lift?: number;
}) {
  if (t < at) return null;
  const e = settle(t, at, 0.5);
  return <div style={{ ...abs(box), borderRadius: 34, background: accent ? S.dark : '#fff', boxShadow: lift > 0 ? `0 ${20 + 18 * lift}px ${36 + 20 * lift}px rgba(0,0,0,0.3)` : S.capsuleShadow,
    opacity: clamp(e * 3) * mix(1, 0.5, dim), transform: `translateY(${(1 - clamp(e)) * 60 - 16 * lift}px)`, zIndex: 60, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 34, textAlign: 'center', ...textBase(44, 900), color: accent ? '#fff' : S.ink }}>{name}</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 110, ...center, alignItems: 'baseline', gap: 8 }}>
      <span style={{ ...textBase(96, 900), color: accent ? S.accentDark : S.ink, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{value}</span>
      {unit && <span style={{ ...textBase(44, 900), color: accent ? '#fff' : S.ink }}>{unit}</span>}
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 34, textAlign: 'center', ...textBase(34, 600), color: accent ? '#c9c9cf' : S.muted }}>{n}</div>
  </div>;
}

/** 图标：官方接口（云 + 插头）、租机器（服务器 + 价签） */
export const CloudIcon = ({ size = 120, color = S.ink }: { size?: number; color?: string }) =>
  <svg width={size} height={size * 0.8} viewBox="0 0 60 48"><path d="M16 38 H46 a10 10 0 0 0 0-20 a14 14 0 0 0-27-3 A11 11 0 0 0 16 38 Z" fill={color} />
    <path d="M26 30 v-6 M34 30 v-6 M23 30 h14 v3 a7 7 0 0 1-14 0 Z" stroke="#fff" strokeWidth={2.6} fill="none" strokeLinecap="round" /></svg>;
export const ServerIcon = ({ size = 120, color = S.ink }: { size?: number; color?: string }) =>
  <svg width={size} height={size} viewBox="0 0 48 48">
    {[6, 19, 32].map((y) => <g key={y}><rect x={6} y={y} width={36} height={10} rx={3} fill={color} /><circle cx={12} cy={y + 5} r={1.8} fill="#fff" /><rect x={28} y={y + 3.6} width={9} height={2.8} rx={1.4} fill="#fff" /></g>)}
  </svg>;

/** 选择卡：图标 + 标题 + 一行说明（同尺寸） */
export function ChoiceCard({ t, at, box, icon, title, sub, dim = 0, lift = 0 }: { t: number; at: number; box: Box; icon: React.ReactNode; title: string; sub: string; dim?: number; lift?: number }) {
  if (t < at) return null;
  const e = settle(t, at, 0.55);
  return <div style={{ ...abs(box), borderRadius: 36, background: '#fff', boxShadow: lift > 0 ? `0 ${18 + 22 * lift}px ${32 + 26 * lift}px rgba(0,0,0,${0.14 + 0.1 * lift})` : S.shadow,
    opacity: clamp(e * 3) * mix(1, 0.42, dim), filter: dim > 0.01 ? `grayscale(${dim})` : undefined, transform: `translateY(${(1 - clamp(e)) * 70 - 18 * lift}px)`,
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22, zIndex: 40 }}>
    {icon}
    <span style={{ ...textBase(64, 900), color: S.ink }}>{title}</span>
    <span style={{ ...textBase(36, 600), color: S.muted }}>{sub}</span>
  </div>;
}
