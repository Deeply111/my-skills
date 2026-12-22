// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// E 组 · S07 第四章“第二招：喷气”（40.9s，21 句）。
// 观众要看懂：气往后喷车往前 → 车里有高压气罐 → 四个喷嘴超音速喷气（马赫环）→ 推力不经过轮胎 → 能进一秒；喷的只是空气。
// 动作来源（逐段）：
//   开章 = T12o ChapterZoom（穿过序号 03→04，收成左上章节头）；
//   “冷气推进器” = BlackPill 117（中心擦开；本段只有这句和“牛顿第三定律”两处结论用大黑胶囊）+ 上方大字出处；
//   气球示意 = 本期原创物理图解（点阵图解板 + 渐变实体气球 + 柔和喷流 + 等长反向箭头，标“示意”）；
//   气球 → 车 = 对象连续（moveBox：气球原位长成车卡，同样的喷流、同样的前进箭头）；
//   车卡、气罐、车尾、直线加速 = 108 大播放外壳 Clip / Shot（按源像素取景，viewAt 0.6s 到位），卡与卡之间 = T20l 卡片快扫；
//   四个喷嘴 = INT02 Spotlight 压暗 + 逐个刷亮（backdrop 提亮 + 序号圆，pop×4）；马赫环 = 实拍 0.2× 慢放 + 旁边深色小卡示意（窗口先居中、后让位）；
//   要点 = 121 C-S09 下沿要点行改成画布大字（Fred 115：不用漂着的小黑胶囊；逐项加入每步整行居中）；
//   燃料✕/空气✓ = 117 UseCard 的 MarkIcon 放大成大图标 + 大字；气罐打气 = T14 数字落定的读数条改竖向压力表；
//   段尾 = sinkK + sinkStyle 沉出，末帧白底 + HeaderStay(4)（handoff.ts SEAM_WHITE_HEADER.S07_S08）。
import React from 'react';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, Brand, Frame, Sfx, Spotlight, abs, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { ChapterZoom, Clip, MarkIcon, moveBox, sinkK, wd } from '../components/episode-kit/chap';
import { BlackPill, Shot, View, sinkStyle, viewAt } from '../components/episode-kit/ep';
import { SourceTag } from '../components/episode-kit/g4';
import type { Mark } from '../components/episode-kit/g4';

const ID = 'S07';
const c = (n: number) => cue(ID, n);
const w = (n: number, word: string) => wd(ID, n, word);

// ---------- 几何 ----------
const BOARD: Box = { x: 200, y: 150, w: 1520, h: 720 };       // 气球图解板
const CARBOX: Box = { x: 300, y: 160, w: 1320, h: 620 };     // 车侧影卡（trackmode 5.0s 定帧）
const CV: View = { fx: 900, fy: 480, s: 0.888 };               // 车卡取景（避开片内 “Road Mode” 字，源 y≈861）
const carPt = (v: View, sx: number, sy: number) => ({ x: CARBOX.x + CARBOX.w / 2 + (sx - v.fx) * v.s, y: CARBOX.y + CARBOX.h / 2 + (sy - v.fy) * v.s });
const WIN: Box = { x: 260, y: 150, w: 1400, h: 640 };         // 气罐 / 车尾 / 喷流 大窗
const WIN_L: Box = { x: 90, y: 150, w: 1100, h: 640 };       // 马赫环时让位
const MACH: Box = { x: 1210, y: 150, w: 620, h: 640 };        // 马赫环示意小卡
const ROW_CY = 848;                                            // 窗下要点大字行中心
const NOZ = [{ x: 773, y: 710, r: 40 }, { x: 997, y: 690, r: 39 }, { x: 1200, y: 672, r: 37 }, { x: 1388, y: 653, r: 35 }]; // kn-stagecar 119.0s 定帧里四个喷口
const BK = 1.25;                                               // 气球基础尺寸

// ---------- 小件 ----------
/** 箭头：从 (x1,y1) 长向 (x2,y2)，prog 0..1；带柔和投影 */
function Arrow({ x1, y1, x2, y2, prog, color = S.dark, sw = 16, head = 34, shadow = true }: { x1: number; y1: number; x2: number; y2: number; prog: number; color?: string; sw?: number; head?: number; shadow?: boolean }) {
  if (prog <= 0.001) return null;
  const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
  const tx = x1 + (x2 - x1) * prog, ty = y1 + (y2 - y1) * prog;
  const bx = tx - ux * head, by = ty - uy * head, nx = -uy, ny = ux;
  return <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 40, filter: shadow ? 'drop-shadow(6px 8px 6px rgba(0,0,0,0.22))' : undefined }}>
    {prog * L > head && <line x1={x1} y1={y1} x2={bx + ux * 2} y2={by + uy * 2} stroke={color} strokeWidth={sw} strokeLinecap="round" />}
    <polygon points={`${tx},${ty} ${bx + nx * head * 0.62},${by + ny * head * 0.62} ${bx - nx * head * 0.62},${by - ny * head * 0.62}`} fill={color} stroke={color} strokeWidth={4} strokeLinejoin="round" />
  </svg>;
}
/** 喷流：柔和雾状羽流 + 流线，从 (x,y) 向右喷出，t 驱动流动 */
function Jets({ t, x, y, len, prog, n = 5, spread = 70, color = '#8f8f97', sw = 6, opacity = 1, id }: { t: number; x: number; y: number; len: number; prog: number; n?: number; spread?: number; color?: string; sw?: number; opacity?: number; id: string }) {
  if (prog <= 0.001 || opacity <= 0.001) return null;
  const L = len * prog;
  return <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 39, opacity }}>
    <defs>
      <linearGradient id={`${id}-g`} x1={x} y1={y} x2={x + L} y2={y} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={color} stopOpacity={0.55} /><stop offset="1" stopColor={color} stopOpacity={0} />
      </linearGradient>
      <filter id={`${id}-b`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
    </defs>
    <path d={`M ${x} ${y - 12} L ${x + L} ${y - spread * 0.85} L ${x + L} ${y + spread * 0.85} L ${x} ${y + 12} Z`} fill={`url(#${id}-g)`} filter={`url(#${id}-b)`} />
    {Array.from({ length: n }).map((_, i) => {
      const k = n === 1 ? 0 : i / (n - 1) - 0.5;
      const Li = L * (1 - Math.abs(k) * 0.2);
      return <line key={i} x1={x + 4} y1={y + k * 16} x2={x + Li} y2={y + k * spread * 1.2} stroke={`url(#${id}-g)`} strokeWidth={sw * (1 - Math.abs(k) * 0.4)} strokeLinecap="round"
        strokeDasharray="60 26" strokeDashoffset={-t * 520 - i * 23} />;
    })}
  </svg>;
}
/** “示意”角标（示意图角落，小字不抢戏） */
function Hint({ t, at, x, y, out = 1e9, dark = false }: { t: number; at: number; x: number; y: number; out?: number; dark?: boolean }) {
  const e = p(t, at, at + 0.3) * (1 - q(t, out, out + 0.25));
  if (e <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, height: 40, paddingInline: 16, borderRadius: 20, ...center, background: dark ? 'rgba(255,255,255,0.14)' : 'rgba(25,25,28,0.06)', opacity: e, zIndex: 58 }}>
    <span style={{ ...textBase(24, 600), color: dark ? 'rgba(255,255,255,0.75)' : S.muted }}>示意</span>
  </div>;
}
/** 气球（品牌紫半透明橡皮气球：上大下小、光泽高光、透光、扎口小结与褶皱；扎口朝右，喷气从扎口出） */
function Balloon({ x, y, k, tilt = 0 }: { x: number; y: number; k: number; tilt?: number }) {
  const body = 'M 0 -150 C 98 -150 152 -84 150 -14 C 148 58 92 118 22 146 L -22 146 C -92 118 -148 58 -150 -14 C -152 -84 -98 -150 0 -150 Z';
  return <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 42 }}>
    <defs>
      <radialGradient id="e-bal" cx="34%" cy="28%" r="80%"><stop offset="0" stopColor="#C9BBFF" /><stop offset="0.38" stopColor="#8B6EFF" /><stop offset="0.8" stopColor="#6A48F0" /><stop offset="1" stopColor="#4F2FCF" /></radialGradient>
      <radialGradient id="e-bal-tr" cx="62%" cy="78%" r="40%"><stop offset="0" stopColor="#E4DBFF" stopOpacity={0.55} /><stop offset="1" stopColor="#E4DBFF" stopOpacity={0} /></radialGradient>
      <filter id="e-bal-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
      <filter id="e-bal-hl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
    </defs>
    <ellipse cx={x + 10} cy={y + 196 * k} rx={160 * k} ry={14 * k} fill="#3a2a7a" opacity={0.13} filter="url(#e-bal-blur)" />
    {/* 本地坐标：扎口在下（+y），整体 rotate(-90) 让扎口朝右 */}
    <g transform={`translate(${x} ${y}) rotate(${tilt - 90}) scale(${k})`}>
      <path d={body} fill="url(#e-bal)" fillOpacity={0.9} />
      <path d={body} fill="url(#e-bal-tr)" />
      <path d={body} fill="none" stroke="#4A2CC4" strokeOpacity={0.35} strokeWidth={3} />
      {/* 扎口：收颈 + 小结 + 褶皱 */}
      <path d="M -22 146 Q -10 156 -9 166 L 9 166 Q 10 156 22 146 Z" fill="#6A48F0" />
      <path d="M -14 150 Q -8 156 -6 163 M 14 150 Q 8 156 6 163 M 0 148 L 0 162" stroke="#3E22A8" strokeOpacity={0.55} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <path d="M -40 132 Q -30 140 -24 146 M 40 132 Q 30 140 24 146" stroke="#3E22A8" strokeOpacity={0.3} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={172} rx={14} ry={9} fill="#5A38E0" />
      <path d="M -12 170 Q 0 178 12 170" stroke="#3E22A8" strokeOpacity={0.6} strokeWidth={2} fill="none" />
      {/* 橡皮光泽 */}
      <ellipse cx={-62} cy={-78} rx={34} ry={56} fill="#fff" opacity={0.42} transform="rotate(28 -62 -78)" filter="url(#e-bal-hl)" />
      <ellipse cx={-70} cy={-88} rx={9} ry={22} fill="#fff" opacity={0.85} transform="rotate(28 -70 -88)" />
      <ellipse cx={78} cy={40} rx={10} ry={30} fill="#fff" opacity={0.18} transform="rotate(-18 78 40)" filter="url(#e-bal-hl)" />
    </g>
  </svg>;
}
/** 一排对象逐个加入、每步整组居中：返回每项左边 x */
const rowXs = (ws: number[], ks: number[], cx: number, gap = 22) => {
  let tot = 0; ws.forEach((wv, i) => { tot += ks[i] * wv + (i > 0 ? ks[i] * gap : 0); });
  let x = cx - tot / 2; return ws.map((wv, i) => { if (i > 0) x += ks[i] * gap; const r = x; x += ks[i] * wv; return r; });
};
type RowItem = { text: string; at: number; mark?: Mark; key?: string };
/** 画布上直接排的大字要点行（Fred 115：不用漂着的小黑胶囊）：MiSans Heavy，项与项之间细竖线分隔；
 *  可带勾叉图标（117 UseCard 的 MarkIcon）；逐项加入、每步整行居中；key=紫色关键词。 */
function CaptionLine({ t, items, cx = 960, cy = ROW_CY, out = 1e9, size = 54, gap = 64 }: { t: number; items: RowItem[]; cx?: number; cy?: number; out?: number; size?: number; gap?: number }) {
  const icon = size * 0.62;
  const ws = items.map((it) => textWidth(it.text, size) * 1.02 + (it.mark ? icon * 2 + 18 : 0));
  const ks = items.map((it) => settle(t, it.at, 0.42));
  const xs = rowXs(ws, ks, cx, gap);
  const o = 1 - q(t, out, out + 0.3);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o, zIndex: 56 }}>{items.map((it, i) => {
    if (t < it.at) return null;
    const e = ks[i], ki = it.key ? it.text.indexOf(it.key) : -1;
    return <React.Fragment key={i}>
      {i > 0 && <div style={{ position: 'absolute', left: xs[i] - gap / 2 - 2, top: cy - size * 0.42, width: 4, height: size * 0.84, borderRadius: 2, background: S.faint, opacity: clamp(e * 2) * 0.7 }} />}
      <div style={{ position: 'absolute', left: xs[i], top: cy - size * 0.58, height: size * 1.16, display: 'flex', alignItems: 'center', gap: 18, opacity: clamp(e * 2.5), transform: `translateY(${(1 - clamp(e)) * 26}px)` }}>
        {it.mark && <MarkIcon mark={it.mark} r={icon} t={t} at={it.at + 0.08} />}
        <span style={{ ...textBase(size, 900), color: S.ink, lineHeight: 1.16 }}>
          {ki >= 0 ? <>{it.text.slice(0, ki)}<span style={{ color: S.accent }}>{it.key}</span>{it.text.slice(ki + it.key!.length)}</> : it.text}
        </span>
      </div>
    </React.Fragment>;
  })}</div>;
}
/** 大图标 + 大字（燃料✕ / 空气✓）：一项一列，图标在上、字在下，逐项加入整组居中 */
function BigMarks({ t, items, cy, out = 1e9 }: { t: number; items: RowItem[]; cy: number; out?: number }) {
  const R = 58, size = 84;
  const ws = items.map((it) => Math.max(R * 2, textWidth(it.text, size) * 1.02));
  const ks = items.map((it) => settle(t, it.at, 0.45));
  const xs = rowXs(ws, ks, 960, 120);
  const o = 1 - q(t, out, out + 0.3);
  return <div style={{ position: 'absolute', inset: 0, opacity: o, zIndex: 56 }}>{items.map((it, i) => {
    if (t < it.at) return null;
    const e = ks[i];
    return <div key={i} style={{ position: 'absolute', left: xs[i], top: cy - R - 50, width: ws[i], display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
      opacity: clamp(e * 2.5), transform: `translateY(${(1 - clamp(e)) * 30}px)` }}>
      <MarkIcon mark={it.mark ?? 'good'} r={R} t={t} at={it.at + 0.06} />
      <span style={{ ...textBase(size, 900), color: it.mark === 'bad' ? S.muted : S.ink, lineHeight: 1.1, textDecoration: it.mark === 'bad' ? 'line-through' : undefined, textDecorationThickness: 6, textDecorationColor: '#19191c' }}>{it.text}</span>
    </div>;
  })}</div>;
}
/** 马赫环示意（深色小卡：喷口 + 超音速喷流里一串菱形亮环） */
function MachCard({ t, at, box }: { t: number; at: number; box: Box }) {
  const e = settle(t, at, 0.5);
  if (t < at) return null;
  const nx = 58, ny = 300, rings = [0, 1, 2, 3, 4];
  return <div style={{ ...abs(box), borderRadius: 28, background: S.dark, boxShadow: S.capsuleShadow, overflow: 'hidden', opacity: clamp(e * 3), transform: `translateX(${(1 - clamp(e)) * 120}px)`, zIndex: 45 }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 42, textAlign: 'center', ...textBase(64, 400, S.display), color: '#fff' }}>马赫环</div>
    <svg width={box.w} height={box.h} style={{ position: 'absolute', left: 0, top: 0 }}>
      <defs>
        <filter id="e-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="7" /></filter>
        <linearGradient id="e-plume" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor={S.accentDark} stopOpacity={0.34} /><stop offset="1" stopColor={S.accentDark} stopOpacity={0.04} /></linearGradient>
      </defs>
      <path d={`M ${nx + 44} ${ny - 40} C ${nx + 200} ${ny - 58}, ${nx + 330} ${ny - 50}, ${box.w} ${ny - 84} L ${box.w} ${ny + 84} C ${nx + 330} ${ny + 50}, ${nx + 200} ${ny + 58}, ${nx + 44} ${ny + 40} Z`}
        fill="url(#e-plume)" opacity={p(t, at + 0.2, at + 0.6)} />
      <path d={`M ${nx - 40} ${ny - 58} L ${nx + 44} ${ny - 40} L ${nx + 44} ${ny + 40} L ${nx - 40} ${ny + 58} Z`} fill="#5d5d64" />
      {rings.map((i) => {
        const a = p(t, at + 0.35 + i * 0.16, at + 0.6 + i * 0.16);
        const x = nx + 112 + i * 84, ry = 46 - i * 3;
        return <g key={i} opacity={a * (1 - i * 0.1)}>
          <path d={`M ${x - 42} ${ny} L ${x} ${ny - ry} L ${x + 42} ${ny} L ${x} ${ny + ry} Z`} fill="none" stroke={S.accentDark} strokeWidth={2.5} opacity={0.5} />
          <ellipse cx={x} cy={ny} rx={18} ry={ry * 0.86} fill="#fff" filter="url(#e-glow)" />
          <ellipse cx={x} cy={ny} rx={8} ry={ry * 0.72} fill="#fff" />
        </g>;
      })}
    </svg>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 426, textAlign: 'center', ...textBase(42, 900), color: S.accentDark, opacity: p(t, at + 0.9, at + 1.2) }}>超音速喷流里的亮环</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 494, textAlign: 'center', ...textBase(38, 600), color: 'rgba(255,255,255,0.86)', opacity: p(t, w(14, '战斗机'), w(14, '战斗机') + 0.35) }}>战斗机开加力时也会出现</div>
    <Hint t={t} at={at + 0.3} x={box.w - 100} y={box.h - 62} dark />
  </div>;
}
/** 气罐压力表：读数从低回升到满 */
function Meter({ t, box, at, fillAt }: { t: number; box: Box; at: number; fillAt: number }) {
  const e = settle(t, at, 0.5);
  if (t < at) return null;
  const lv = mix(0.14, 1, p(t, fillAt, fillAt + 1.7));
  const tr: Box = { x: box.w / 2 - 44, y: 100, w: 88, h: box.h - 150 };
  return <div style={{ ...abs(box), background: '#fff', borderRadius: 28, boxShadow: S.shadow, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 40}px)`, zIndex: 50 }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', ...textBase(38, 900), color: S.ink }}>气罐气压</div>
    <div style={{ ...abs(tr), borderRadius: 24, background: 'rgba(25,25,28,0.07)', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${lv * 100}%`, background: S.dark, borderRadius: 24 }} />
    </div>
    <div style={{ position: 'absolute', left: tr.x + tr.w + 16, top: tr.y - 2, ...textBase(30, 600), color: S.muted }}>满</div>
    <div style={{ position: 'absolute', left: tr.x + tr.w + 16, top: tr.y + tr.h - 36, ...textBase(30, 600), color: S.muted }}>空</div>
  </div>;
}

// =====================================================================
export const S07: React.FC = () => {
  const t = useT();
  const T = segSec(ID);
  const endK = sinkK(t, T);

  // ---- 时间点（全部取口播） ----
  const tPill = c(1);                         // 冷气推进器
  const tBal = w(2, '小时候') - 0.15;         // 气球图解出现
  const tOutA = tBal - 0.25;                  // 标题胶囊退
  const tRel = w(3, '松手');                  // 松手
  const tArA = w(5, '气往后喷'), tArB = w(5, '气球就往前走');
  const tNewton = c(6);
  const tCar = c(7);                          // 气球 → 车
  const tCarJ = tCar + 0.45;
  const tBig = w(8, '特别大');
  const tTank = c(9);                         // 气罐
  const tRocket = c(10), tAir = c(11);
  const tRear = c(12);                        // 车尾四喷嘴
  const tFour = w(12, '四个'), tSonic = w(12, '音速');
  const tJet = c(13);                         // 喷流实拍
  const tMach = w(14, '马赫环') - 0.1;
  const tCar2 = c(15);                        // 推力示意（回到车卡）
  const tThrust = w(15, '推力'), tNoTire = w(15, '不经过轮胎');
  const tGrip = c(16);
  const tDrag = c(17);                        // 跑进一秒
  const tEnd = c(18);                         // 燃料 / 空气
  const tFuel = w(18, '燃料'), tAirOk = w(18, '就是空气');
  const tPump = w(19, '打气');
  const tProp = w(20, '特殊');

  // ---- 阶段与交接 ----
  const m = quintic(t, tCar - 0.05, tCar + 0.55);              // 气球 → 车卡（原位长大）
  // 松手：原地抖、开始喷；“嗖”：0.5s 加速向左飞出图解板（轻转 + 拖尾 + 喷流拉长）；
  // “气往后喷”前 0.4s：第二只气球在中间落定，做受力箭头演示。
  const tSou = w(4, '嗖');
  const tB2 = tArA - 0.4;
  const infl = mix(0.55, 1, p(t, c(3), c(3) + 0.8));
  const dashAt = (tt: number) => { const v = clamp((tt - tSou) / 0.5); return v * v * (1.6 - 0.6 * v); };  // 加速飞出
  const dk = dashAt(t);
  const shake = t > tRel && t < tSou ? Math.sin(t * 46) * 4 : 0;
  const b1x = (tt: number) => 1000 - 1500 * dashAt(tt);
  const b1k = BK * infl;
  const b1Tilt = shake * 0.8 - 16 * dk;
  const second = t >= tB2;
  const b2In = settle(t, tB2, 0.45);
  const bx = second ? 800 : b1x(t) + shake, by = 400;
  const bk = second ? BK * 0.88 * mix(0.7, 1, clamp(b2In)) : b1k;
  const bTilt = second ? 0 : b1Tilt;
  const balIn = settle(t, tBal, 0.5);
  const nozX = bx + 182 * bk;
  const bw = 420 * bk, bh = bw * CARBOX.h / CARBOX.w;
  const carBox = moveBox({ x: bx - bw / 2 + 20 * bk, y: by - bh / 2, w: bw, h: bh }, CARBOX, m);
  const sw1 = quintic(t, tTank - 0.12, tTank + 0.43);           // 车卡 → 气罐窗（快扫）
  const mk = quintic(t, tMach, tMach + 0.6);                    // 喷流窗让位给马赫环小卡
  const jetBox = moveBox(WIN, WIN_L, mk);
  const sw2 = quintic(t, tCar2 - 0.12, tCar2 + 0.43);           // 喷流窗 → 车卡（快扫）
  const sw3 = quintic(t, tEnd - 0.05, tEnd + 0.45);             // 加速窗收走

  const swipe = (inK: number, outK: number): React.CSSProperties => ({ position: 'absolute', inset: 0, transformOrigin: '960px 470px',
    transform: `translateX(${(1 - inK) * 1500 - outK * 1500}px) scale(${mix(0.86, 1, inK) * mix(1, 0.72, outK)})`, opacity: clamp(inK * 2) * (1 - clamp(outK * 1.4 - 0.4)) });

  // 角标：白底讲解时显示；官方/直播画面当主内容时关掉
  const mediaOn = t >= tCar - 0.05 && t < tEnd + 0.3;

  // ---- 镜头 ----
  const tankV = viewAt(t, { fx: 1920, fy: 1440, s: 0.37 }, [
    { t: w(9, '碳纤维') - 0.1, to: { fx: 1250, fy: 1180, s: 0.62 } },
    { t: tRocket + 0.1, to: { fx: 1180, fy: 1050, s: 0.85 } },
    { t: tAir + 0.05, to: { fx: 1350, fy: 1250, s: 0.5 } },
  ]);
  const rearV = viewAt(t, { fx: 990, fy: 560, s: 0.76 }, [{ t: tRear + 0.25, to: { fx: 1080, fy: 682, s: 1.5 } }]);
  const nozT = NOZ.map((_, i) => tFour + 0.12 + i * 0.24);
  const nozOut = q(t, tJet - 0.25, tJet - 0.05);
  const spotK = p(t, nozT[0], nozT[0] + 0.3) * (1 - nozOut);
  const rmap = (sx: number, sy: number) => ({ x: WIN.w / 2 + (sx - rearV.fx) * rearV.s, y: WIN.h / 2 + (sy - rearV.fy) * rearV.s });
  const jetV: View = { fx: mix(860, 980, q(t, tMach + 0.6, tMach + 1.4)), fy: 500, s: 1 };
  const carV = viewAt(t, CV, [{ t: tNoTire - 0.15, to: { fx: 900, fy: 500, s: 0.95 } }]);  // 讲轮胎时推近
  const endV = viewAt(t, { fx: 1250, fy: 1180, s: 0.3 }, [{ t: tPump - 0.15, to: { fx: 1150, fy: 1080, s: 0.4 } }]);

  // 车卡上的示意坐标（trackmode 5.0s 定帧，源像素）
  const nz1 = carPt(CV, 1478, 700), a1 = carPt(CV, 1180, 640), a2 = carPt(CV, 640, 640);
  const nz2 = carPt(carV, 1478, 700), b1 = carPt(carV, 1190, 640), b2 = carPt(carV, 630, 640);
  const wheels = [carPt(carV, 495, 675), carPt(carV, 1305, 675)];
  const thrustOut = 1 - q(t, tDrag - 0.2, tDrag);

  return <Frame brand={false}>
    {!mediaOn && <Brand />}
    <ChapterZoom t={t} prev={3} now={4} at={0} />
    <Sfx name="woosh" at={0.7} />

    <div style={endK > 0 ? sinkStyle(endK) : { position: 'absolute', inset: 0 }}>
      {/* ① 冷气推进器（SpaceX 同款） */}
      {(() => { const e = p(t, tPill - 0.05, tPill + 0.3) * (1 - q(t, tOutA, tOutA + 0.3)); return e > 0 &&
        <div style={{ position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', ...textBase(52, 900), color: S.ink, opacity: e, transform: `translateY(${(1 - e) * 18}px)` }}>从 <span style={{ color: S.accent }}>SpaceX</span> 火箭借来的</div>; })()}
      <BlackPill t={t} cx={960} cy={470} text="冷气推进器" size={128} at={tPill + 0.08} out={tOutA} />
      {(() => { const e = p(t, tPill + 0.7, tPill + 1.05) * (1 - q(t, tOutA, tOutA + 0.3)); return e > 0 &&
        <div style={{ position: 'absolute', left: 0, right: 0, top: 620, textAlign: 'center', ...textBase(40, 600), color: S.muted, opacity: e, transform: `translateY(${(1 - e) * 14}px)` }}>Cold-gas thrusters · 喷的是压缩气体</div>; })()}
      <Sfx name="pop" at={tPill + 0.08} />

      {/* ② 气球图解：吹满 → 松手 → 气往后喷、气球往前 → 牛顿第三定律 */}
      {t >= tBal && m < 1 && <>
        <div style={{ position: 'absolute', inset: 0, opacity: clamp(balIn * 3) * (1 - m), transform: `translateY(${(1 - clamp(balIn)) * 40}px)` }}>
          <div style={{ ...abs(BOARD), borderRadius: 32, background: '#fff', boxShadow: S.shadow,
            backgroundImage: 'radial-gradient(rgba(25,25,28,0.10) 2px, transparent 2.6px)', backgroundSize: '40px 40px', backgroundPosition: '20px 20px' }} />
          <div style={{ position: 'absolute', inset: 0, clipPath: `inset(${BOARD.y}px ${1920 - BOARD.x - BOARD.w}px ${1080 - BOARD.y - BOARD.h}px ${BOARD.x}px round 32px)` }}>
            {!second && <>
              <Jets id="e-j0" t={t} x={nozX} y={by} len={420 + 520 * dk} prog={p(t, tRel, tRel + 0.35)} n={5} spread={100 + 40 * dk} opacity={1 - q(t, tSou + 0.3, tSou + 0.55)} />
              {dk > 0.02 && dk < 1 && [3, 2, 1].map((i) => <div key={i} style={{ position: 'absolute', inset: 0, opacity: 0.16 * (4 - i) / 3 }}>
                <Balloon x={b1x(t - 0.035 * i)} y={by} k={b1k} tilt={b1Tilt} /></div>)}
              <Balloon x={bx} y={by} k={bk * mix(0.85, 1, clamp(balIn))} tilt={bTilt} />
            </>}
            {second && <div style={{ opacity: clamp(b2In * 3) }}>
              <Jets id="e-j0b" t={t} x={nozX} y={by} len={420} prog={p(t, tB2 + 0.1, tB2 + 0.45)} n={5} spread={100} />
              <Balloon x={bx} y={by} k={bk} />
            </div>}
          </div>
          <Arrow x1={1090} y1={624} x2={1370} y2={624} prog={p(t, tArA, tArA + 0.45)} color="#9a9aa2" sw={24} head={46} />
          <Arrow x1={880} y1={624} x2={600} y2={624} prog={p(t, tArB, tArB + 0.45)} sw={24} head={46} />
          {(() => { const a = p(t, tArA + 0.1, tArA + 0.45), b = p(t, tArB + 0.1, tArB + 0.45); return <>
            <div style={{ position: 'absolute', left: 1230 - 240, width: 480, top: 656, textAlign: 'center', ...textBase(46, 900), color: S.muted, opacity: a }}>作用力：气往后喷</div>
            <div style={{ position: 'absolute', left: 740 - 260, width: 520, top: 656, textAlign: 'center', ...textBase(46, 900), color: S.ink, opacity: b }}>反作用力：气球往前</div>
          </>; })()}
          <Hint t={t} at={tBal + 0.3} x={BOARD.x + BOARD.w - 108} y={BOARD.y + 24} />
        </div>
        <BlackPill t={t} cx={960} cy={782} text="牛顿第三定律" keyWord="第三定律" size={64} at={tNewton} out={tCar - 0.1} />
      </>}
      <Sfx name="pop" at={tBal} />
      <Sfx name="whoosh-short" at={tSou - 0.03} />
      <Sfx name="pop" at={tArA} />
      <Sfx name="pop" at={tNewton} />

      {/* ③ 气球原位长成 Roadster 车卡：同样的喷气 + 往前 */}
      {t >= tCar - 0.05 && sw1 < 1 && <div style={swipe(1, sw1)}>
        <Clip src="media/clips/trackmode.mp4" at={tCar - 0.05} until={tTank + 0.5} from={5.0} freeze box={carBox} view={{ fx: CV.fx, fy: CV.fy, s: CV.s * carBox.w / CARBOX.w }} radius={28} style={{ opacity: clamp(m * 2) }} />
        <Jets id="e-j1" t={t} x={nz1.x} y={nz1.y} len={360} prog={p(t, tCarJ, tCarJ + 0.4)} n={4} spread={60} color="#6f6f78" sw={9} />
        <Arrow x1={a1.x} y1={a1.y} x2={a2.x} y2={a2.y} prog={p(t, tCarJ + 0.15, tCarJ + 0.6)} sw={20} head={44} />
        <Hint t={t} at={tCarJ} x={CARBOX.x + 24} y={CARBOX.y + 22} dark />
        <CaptionLine t={t} size={64} items={[{ text: 'Roadster = 超大号气球', key: '超大号气球', at: tBig }]} out={tTank - 0.15} />
      </div>}
      <Sfx name="woosh" at={tCar} />
      <Sfx name="pop" at={tBig} />

      {/* ④ 座椅后面的碳纤维高压气罐（官方图） */}
      {t >= tTank - 0.12 && t < tRear + 0.05 && <div style={swipe(sw1, 0)}>
        <Shot src="media/stills/copv.jpg" w={3840} h={2880} box={WIN} view={tankV} radius={28} />
        <CaptionLine t={t} items={[{ text: '碳纤维缠绕高压气罐', at: w(9, '碳纤维') }, { text: '火箭同款', at: tRocket + 0.05 }, { text: '装压缩空气', key: '压缩空气', at: w(11, '压缩空气') }]} out={tRear - 0.35} />
      </div>}
      <SourceTag t={t} text="Tesla 官方" at={tCar} out={tRear - 0.3} />
      <Sfx name="whoosh-short" at={tTank - 0.1} />
      <Sfx name="pop" at={w(9, '碳纤维')} />
      <Sfx name="pop" at={tRocket + 0.05} />
      <Sfx name="pop" at={w(11, '压缩空气')} />

      {/* ⑤ 车尾四个喷嘴：推近 + Spotlight 压暗 + 逐个刷亮 */}
      {t >= tRear && t < tJet + 0.02 && <>
        <Clip src="media/clips/kn-stagecar.mp4" at={tRear} until={tJet + 0.02} from={119.0} freeze box={WIN} view={rearV} radius={28}>
          <Spotlight amount={spotK} rects={NOZ.filter((_, i) => t >= nozT[i]).map((n) => { const a = rmap(n.x, n.y); const r = n.r * rearV.s; return { x: a.x - r, y: a.y - r, w: r * 2, h: r * 2 }; })} pad={14} radius={70} />
          {NOZ.map((n, i) => { if (t < nozT[i]) return null; const e = settle(t, nozT[i], 0.35); const a = rmap(n.x, n.y); const r = n.r * rearV.s * 1.18;
            return <React.Fragment key={i}>
              <div style={{ position: 'absolute', left: a.x - r, top: a.y - r, width: r * 2, height: r * 2, borderRadius: r, backdropFilter: `brightness(${mix(1, 2.3, clamp(e) * (1 - nozOut))}) saturate(1.15)`,
                WebkitBackdropFilter: `brightness(${mix(1, 2.3, clamp(e) * (1 - nozOut))})`, boxShadow: `0 0 ${36 * clamp(e)}px ${10 * clamp(e)}px rgba(255,214,160,${0.28 * (1 - nozOut)})` }} />
              <div style={{ position: 'absolute', left: a.x - 28, top: a.y - n.r * rearV.s - 96, width: 56, height: 56, borderRadius: 28, background: '#fff', ...center,
                ...textBase(32, 900), color: S.ink, boxShadow: '0 6px 14px #0006', opacity: clamp(e * 3) * (1 - nozOut), transform: `translateY(${(1 - clamp(e)) * 16}px)` }}>{i + 1}</div>
            </React.Fragment>; })}
        </Clip>
        <CaptionLine t={t} size={58} items={[{ text: '车尾 4 个喷嘴', key: '4', at: tFour }, { text: '喷气速度 > 音速', key: '> 音速', at: tSonic }]} out={tJet - 0.1} />
      </>}
      {NOZ.map((_, i) => <Sfx key={i} name="pop" at={nozT[i]} volume={0.42} />)}
      <Sfx name="whoosh-short" at={tRear} />
      <Sfx name="pop" at={tSonic} />

      {/* ⑥ 喷流实拍（直线加速俯拍 0.2× 慢放）→ 窗口让位给马赫环示意小卡 */}
      {t >= tJet && sw2 < 1 && <div style={swipe(1, sw2)}>
        <Clip src="media/clips/kn-drag.mp4" at={tJet} until={tCar2 + 0.45} from={14.45} rate={0.2} box={jetBox} view={jetV} radius={28} />
        <CaptionLine t={t} size={50} items={[{ text: '实拍：四股喷流', at: tJet + 0.25 }, { text: '0.2 倍慢放', at: tJet + 0.55 }]} cx={jetBox.x + jetBox.w / 2} out={tCar2 - 0.2} />
        <MachCard t={t} at={tMach} box={MACH} />
      </div>}
      <SourceTag t={t} text="Tesla 发布会直播" at={tRear} out={tCar2 - 0.35} />
      <Sfx name="whoosh-short" at={tJet} />
      <Sfx name="slide" at={tMach} />

      {/* ⑦ 推力不经过轮胎（回到同一张车卡，讲轮胎时推近）→ 跑进一秒（实拍起步） */}
      {t >= tCar2 - 0.12 && sw3 < 1 && <div style={swipe(sw2, sw3)}>
        <Clip src="media/clips/trackmode.mp4" at={tCar2 - 0.12} until={tDrag + 0.02} from={5.0} freeze box={CARBOX} view={carV} radius={28} />
        {t < tDrag + 0.02 && <>
          <Jets id="e-j2" t={t} x={nz2.x} y={nz2.y} len={350} prog={p(t, tCar2 + 0.3, tCar2 + 0.7)} n={4} spread={60} color="#6f6f78" sw={9} opacity={thrustOut} />
          <Arrow x1={b1.x} y1={b1.y} x2={b2.x} y2={b2.y} prog={p(t, tThrust, tThrust + 0.5) * thrustOut} sw={26} head={54} />
          {wheels.map((wh, i) => { const at = tNoTire + i * 0.12; if (t < at) return null; const e = settle(t, at, 0.35);
            return <div key={i} style={{ position: 'absolute', left: wh.x - 34, top: wh.y - 34, opacity: clamp(e * 3) * thrustOut, transform: `scale(${mix(0.6, 1, clamp(e))})`, zIndex: 44 }}>
              <MarkIcon mark="bad" r={34} t={t} at={at + 0.05} /></div>; })}
          <Hint t={t} at={tCar2 + 0.3} x={CARBOX.x + 24} y={CARBOX.y + 22} out={tDrag - 0.2} dark />
          <CaptionLine t={t} size={52} items={[{ text: '推力直接推车身', key: '推车身', at: tThrust + 0.1 }, { text: '不经过轮胎', at: tNoTire + 0.15, mark: 'bad' }, { text: '不受抓地力限制', at: tGrip + 0.1, mark: 'good' }]} out={tDrag - 0.15} />
        </>}
        <Clip src="media/clips/kn-drag.mp4" at={tDrag} until={tEnd + 0.5} from={7.9} box={CARBOX} view={{ fx: 960, fy: 560, s: 0.706 }} radius={28} />
        <CaptionLine t={t} size={68} items={[{ text: '0–60 mph 跑进 1 秒', key: '1 秒', at: tDrag + 0.15 }]} out={tEnd - 0.1} />
      </div>}
      <SourceTag t={t} text="Tesla 官方" at={tCar2} out={tDrag - 0.3} />
      <SourceTag t={t} text="Tesla 发布会直播" at={tDrag} out={tEnd - 0.2} />
      <Sfx name="woosh" at={tCar2 - 0.1} />
      <Sfx name="pop" at={tThrust} />
      <Sfx name="pop" at={tNoTire + 0.15} />
      <Sfx name="pop" at={tGrip + 0.1} />
      <Sfx name="whoosh-short" at={tDrag} />

      {/* ⑧ 喷的不是燃料，是空气 → 自己给气罐打气 → 不需要特殊推进剂 */}
      <BigMarks t={t} cy={290} items={[{ text: '燃料', at: tFuel, mark: 'bad' }, { text: '空气', at: tAirOk, mark: 'good' }, { text: '特殊推进剂', at: tProp, mark: 'bad' }]} />
      {(() => { const e = settle(t, tEnd + 0.15, 0.5); if (t < tEnd + 0.15) return null;
        return <div style={{ position: 'absolute', inset: 0, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 50}px)` }}>
          <Shot src="media/stills/copv.jpg" w={3840} h={2880} box={{ x: 470, y: 460, w: 680, h: 420 }} view={endV} radius={28} />
        </div>; })()}
      <Meter t={t} box={{ x: 1180, y: 460, w: 270, h: 420 }} at={tEnd + 0.3} fillAt={tPump - 0.1} />
      <Hint t={t} at={tPump - 0.1} x={1180 + 270 + 16} y={460} />
      <SourceTag t={t} text="Tesla 官方" at={tEnd + 0.2} out={T - 0.45} />
      <Sfx name="slide" at={tEnd + 0.15} />
      <Sfx name="pop" at={tFuel} />
      <Sfx name="pop" at={tAirOk} />
      <Sfx name="pop" at={tProp} />
    </div>
  </Frame>;
};
