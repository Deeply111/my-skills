// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// B 组（S06–S13）组内图形件：黑白实体图标（DESIGN.md 黑白实体材质，不画界面冒充真实）。
// 来源：菜盘/后厨/菜谱沿 113 v1 a-restaurant（本期重画、放大）；电脑/机器/显卡/桌子沿 113 v1 b-CapacityFit、b-MetaphorMorph 的对象；
// 文件卡沿 116 s08-FileRow；云接口/日历为本期配套小图标。
import React, { CSSProperties } from 'react';
import { S, clamp, mix } from '../kit/theme';
import { Box, abs, center, textBase } from '../kit/ui';

const INK = S.dark;

/** 盖着罩子的菜盘（steam 0..1 热气） */
export function DishGlyph({ w, steam = 0, color = INK }: { w: number; steam?: number; color?: string }) {
  const h = w * 0.78;
  return <svg width={w} height={h} viewBox="0 0 200 156" style={{ overflow: 'visible' }}>
    {[0, 1, 2].map((i) => <path key={i} d={`M${72 + i * 28} ${44 - 6 * steam} q -8 -12 0 -22 q 8 -10 0 -20`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round"
      opacity={steam * (0.5 + 0.5 * Math.sin(i * 1.3 + steam * 6))} transform={`translate(0 ${-10 * steam})`} />)}
    <path d="M30 118 a70 64 0 0 1 140 0 z" fill={color} />
    <circle cx={100} cy={50} r={9} fill={color} />
    <rect x={14} y={118} width={172} height={14} rx={7} fill={color} />
  </svg>;
}

/** 厨师帽 */
export function ChefHat({ w, color = '#fff' }: { w: number; color?: string }) {
  return <svg width={w} height={w * 0.9} viewBox="0 0 100 90">
    <path d="M24 60 C6 58 4 30 24 28 C26 10 52 4 60 20 C76 8 98 24 86 42 C94 52 86 62 76 60 Z" fill={color} />
    <rect x={26} y={60} width={50} height={22} rx={4} fill={color} />
  </svg>;
}

/** 菜谱书（白底卡；lock 表示锁着，open 0..1 锁梁抬起） */
export function RecipeBook({ box, lock = true, open = 0, shake = 0, style, title = '菜谱' }: { box: Box; lock?: boolean; open?: number; shake?: number; style?: CSSProperties; title?: string }) {
  const k = box.w / 180;
  const dx = Math.sin(shake * 40) * 8 * k * shake;
  return <div style={{ ...abs(box), borderRadius: 16 * k, background: '#fff', boxShadow: '0 12px 24px rgba(0,0,0,0.22)', transform: `translateX(${dx}px)`, overflow: 'hidden', ...style }}>
    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 16 * k, background: '#d9d9de' }} />
    <div style={{ position: 'absolute', left: 16 * k, right: 0, top: 22 * k, textAlign: 'center', ...textBase(36 * k, 900), color: INK }}>{title}</div>
    {[0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: 40 * k, width: (i === 2 ? 70 : 104) * k, top: (82 + i * 22) * k, height: 9 * k, borderRadius: 5 * k, background: '#cfcfd5' }} />)}
    {lock && <div style={{ position: 'absolute', left: 16 * k, right: 0, top: 144 * k, ...center }}><LockDark size={54 * k} open={open} /></div>}
  </div>;
}

/** 深色锁（放白底上） */
export function LockDark({ size, open = 0, color = INK }: { size: number; open?: number; color?: string }) {
  return <svg width={size} height={size} viewBox="0 0 48 48" style={{ overflow: 'visible' }}>
    <g transform={`translate(${open * 10} ${-open * 6}) rotate(${-open * 18} 33 16)`}><path d="M15 22 v-6 a9 9 0 0 1 18 0 v6" fill="none" stroke={color} strokeWidth={4.6} strokeLinecap="round" /></g>
    <rect x={10} y={21} width={28} height={21} rx={5} fill={color} />
    <circle cx={24} cy={30} r={3} fill="#fff" /><rect x={22.6} y={30} width={2.8} height={6} rx={1.4} fill="#fff" />
  </svg>;
}

/** 笔记本电脑（screen 内容由 children 画，屏幕区 = 宽 0.8w × 0.5w） */
export function Laptop({ box, children, dim = 0 }: { box: Box; children?: React.ReactNode; dim?: number }) {
  const w = box.w, sw = w * 0.8, sh = w * 0.5;
  return <div style={{ ...abs(box), filter: dim > 0.01 ? `grayscale(${dim})` : undefined, opacity: mix(1, 0.5, dim) }}>
    <div style={{ position: 'absolute', left: (w - sw) / 2 - 18, top: 0, width: sw + 36, height: sh + 36, borderRadius: 26, background: INK, boxShadow: S.capsuleShadow }}>
      <div style={{ position: 'absolute', left: 18, top: 18, width: sw, height: sh, borderRadius: 10, background: '#fff', overflow: 'hidden' }}>{children}</div>
    </div>
    <div style={{ position: 'absolute', left: 0, top: sh + 36, width: w, height: 30, borderRadius: '0 0 22px 22px', background: '#2c2c31' }} />
    <div style={{ position: 'absolute', left: w / 2 - 60, top: sh + 36, width: 120, height: 10, borderRadius: '0 0 8px 8px', background: '#55555c' }} />
  </div>;
}

/** 机架服务器图形（白卡上的黑机身），running 0..1 指示灯亮 */
export function ServerGlyph({ w, running = 0 }: { w: number; running?: number }) {
  const h = w * 0.86;
  return <svg width={w} height={h} viewBox="0 0 120 104">
    {[0, 1, 2].map((i) => <g key={i}>
      <rect x={6} y={6 + i * 33} width={108} height={27} rx={6} fill={INK} />
      {[0, 1, 2, 3].map((j) => <rect key={j} x={18 + j * 9} y={15 + i * 33} width={4} height={9} rx={2} fill="#6c6c72" />)}
      <circle cx={96} cy={19.5 + i * 33} r={4.5} fill={running > 0.5 ? '#ffffff' : '#6c6c72'} opacity={running > 0.5 ? 0.6 + 0.4 * Math.sin(i + running * 9) : 1} />
    </g>)}
  </svg>;
}

/** 显卡图形（两风扇），dim 灰 */
export function GpuGlyph({ w, color = INK }: { w: number; color?: string }) {
  return <svg width={w} height={w * 0.5} viewBox="0 0 200 100">
    <rect x={4} y={10} width={192} height={74} rx={12} fill={color} />
    {[58, 142].map((cx) => <g key={cx}><circle cx={cx} cy={47} r={28} fill="#fff" /><circle cx={cx} cy={47} r={8} fill={color} />
      {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${cx} ${47} l 0 -22 a22 22 0 0 1 14 6 z`} fill={color} transform={`rotate(${k * 72} ${cx} 47)`} />)}</g>)}
    {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={30 + i * 14} y={86} width={8} height={10} rx={2} fill={color} />)}
  </svg>;
}

/** 文件图形 */
export function FileGlyph({ w, color = '#fff', ink = INK }: { w: number; color?: string; ink?: string }) {
  return <svg width={w} height={w * 1.2} viewBox="0 0 50 60">
    <path d="M4 4 h28 l14 14 v38 a2 2 0 0 1 -2 2 h-40 a2 2 0 0 1 -2 -2 v-50 a2 2 0 0 1 2 -2 z" fill={color} />
    <path d="M32 4 v14 h14" fill="none" stroke={ink} strokeWidth={3} strokeLinejoin="round" opacity={0.5} />
    {[28, 36, 44].map((y, i) => <rect key={i} x={11} y={y} width={i === 2 ? 16 : 28} height={4} rx={2} fill={ink} opacity={0.55} />)}
  </svg>;
}

/** 云接口 */
export function CloudGlyph({ w, color = INK }: { w: number; color?: string }) {
  return <svg width={w} height={w * 0.62} viewBox="0 0 160 100">
    <path d="M40 88 a30 30 0 0 1 -4 -60 a38 38 0 0 1 72 -6 a30 30 0 0 1 14 66 z" fill={color} />
    <text x={80} y={70} textAnchor="middle" fontFamily={S.mono} fontWeight={600} fontSize={26} fill="#fff">API</text>
  </svg>;
}

/** 日历（租期） */
export function CalendarGlyph({ w, color = INK }: { w: number; color?: string }) {
  return <svg width={w} height={w} viewBox="0 0 100 100">
    <rect x={8} y={16} width={84} height={76} rx={12} fill={color} />
    <rect x={26} y={6} width={9} height={20} rx={4} fill={color} /><rect x={65} y={6} width={9} height={20} rx={4} fill={color} />
    <rect x={16} y={38} width={68} height={46} rx={6} fill="#fff" />
    <text x={50} y={74} textAnchor="middle" fontFamily={S.body} fontWeight={900} fontSize={30} fill={color}>1天</text>
  </svg>;
}

/** 桌子（正视图）：桌面 + 两条腿；返回桌面区域供摆放 */
export function TableGlyph({ box }: { box: Box }) {
  const top = box.h - 170;
  return <div style={{ ...abs(box) }}>
    <div style={{ position: 'absolute', left: 0, top, width: box.w, height: 40, borderRadius: 14, background: INK, boxShadow: S.capsuleShadow }} />
    {[60, box.w - 100].map((x) => <div key={x} style={{ position: 'absolute', left: x, top: top + 34, width: 40, height: 136, borderRadius: '0 0 12px 12px', background: INK }} />)}
  </div>;
}

/** 进度条（white 底卡里用） */
export function Bar({ x, y, w, h = 18, v, color = INK, track = '#e6e6ea' }: { x: number; y: number; w: number; h?: number; v: number; color?: string; track?: string }) {
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: h / 2, background: track, overflow: 'hidden' }}>
    <div style={{ width: `${clamp(v) * 100}%`, height: '100%', borderRadius: h / 2, background: color }} />
  </div>;
}
