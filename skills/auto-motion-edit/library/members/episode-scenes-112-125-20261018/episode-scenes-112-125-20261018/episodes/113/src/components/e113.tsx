// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 113 期 v4 共享件（只由主会话改；分身需要新共享件写在自己的组文件里，或报给主会话）。
// 来源：Seg = 108 大播放组件外壳（g4 ClipWindow）+ T09n 跳切，框/取景每帧可变（同 121 A-common）；
// StepRail = T20j 步骤胶囊逐个点亮（121 StepChain）改成“四步”常驻轨：S13 居中大号建立，S14–S17 缩到顶部当进度；
// Cover = 录屏平台安全实心遮挡（episode-assembly 第 2 节“完全访问”）；JevCard = 113 v1 T20e 数字黑卡（S01→S02 交接对象）。
// 素材（public/media，均为 1920 宽代理，源像素坐标 = 4K 源 / 2）：
//   case.mp4      99 期 Jev × Luna 实测页录屏（1920×1080，已裁掉上下各 10px；坐标 = 1920 宽抽帧 y − 10）
//   ep99open.mp4  99 期成片开头 8 秒（“快速模型 3.5 秒 / Codex 8 分钟”白卡在 1.4–4.1 秒；底部烧录字幕、右上角标要裁掉）
//   deploy.mp4    器灵实操 114 秒：0–8 灵魂选择（JEV-27B-VL 卡、右栏 BFLOAT16）；8–22 肉身选择列表；22–40 DGX Spark 弹窗选 ysy5、¥69；
//                 40–56 下单确认/创建中；56–60 支付成功；60–66 控制台→肉身页“交给 AI 管家部署”；66–76 AI 管家发部署请求 + 状态；
//                 ⚠ 76–103 含“什么意思？”与“没有证据表明已部署”的回复，禁用；103–114 第二次“那请你帮我部署 JEV-27B-VL”+ 状态推进
//   test.mp4      Codex 调用自部署 JEV 跑批 17.5 秒（左下“完全访问”必须实心盖住：源像素 x 712–820, y 1020–1052）
//   results.mp4   三方结果回放页 13 秒（0–6.5 简历筛选，6.5–13 电商客服；页面数字是“演示回放”，速度不能拿它讲）
//   hf-quickstart.png  HuggingFace 模型页 Quick start 截图 3080×1590（“one GPU with 80 GB or more”）
import React, { CSSProperties } from 'react';
import { Freeze, Sequence, useVideoConfig } from 'remotion';
import { S, clamp, mix, p, q, settle, textWidth } from '../kit/theme';
import { Box, abs, center, textBase } from '../kit/ui';
import { ClipWindow } from './episode-kit/g4';

export type V = { fx: number; fy: number; s: number };
export const FULL: Box = { x: 0, y: 0, w: 1920, h: 1080 };
/** 按框的“铺满”倍数再推近 z 倍取景（源像素 fx, fy 为中心） */
export const zv = (box: Box, fx: number, fy: number, z = 1): V => ({ fx, fy, s: Math.max(box.w / 1920, box.h / 1080) * z });
/** 区间内常亮（来源小字、角标显隐用） */
export const srcOn = (t: number, a: number, b: number) => t >= a && t < b;

/** 一段片段：场景秒 at→until 播 src 的 from 秒起；box / view 每帧可变；freeze=只显示 from 那一帧；covers=源像素实心遮挡（随取景一起动） */
export function Seg({ src, at, until, from, rate = 1, box, view, freeze = false, radius = 24, shadow, style, children, covers }: {
  src: string; at: number; until: number; from: number; rate?: number; box: Box; view?: V; freeze?: boolean; radius?: number; shadow?: string;
  style?: CSSProperties; children?: React.ReactNode; covers?: Box[];
}) {
  const { fps } = useVideoConfig();
  const a = Math.round(at * fps), d = Math.max(1, Math.round(until * fps) - a);
  const v = view ?? zv(box, 960, 540, 1);
  const cov = covers && covers.length > 0 && <div style={{ position: 'absolute', left: box.w / 2 - v.fx * v.s, top: box.h / 2 - v.fy * v.s, width: 1920, height: 1080,
    transform: `scale(${v.s})`, transformOrigin: '0 0', pointerEvents: 'none' }}>
    {covers.map((c, i) => <div key={i} style={{ ...abs(c), background: '#fff', borderRadius: 6 }} />)}
  </div>;
  const w = <ClipWindow src={src} box={box} from={from} rate={rate} view={v} radius={radius} shadow={shadow} style={style}>{cov}{children}</ClipWindow>;
  return <Sequence from={a} durationInFrames={d} layout="none">{freeze ? <Freeze frame={0}>{w}</Freeze> : w}</Sequence>;
}

/** Codex 录屏左下“完全访问”（test.mp4 源像素） */
export const FULL_ACCESS: Box = { x: 706, y: 1016, w: 120, h: 40 };

// ---------- 四步轨（S13 建立 → S14–S17 顶部常驻） ----------
export const STEPS = ['选模型', '选机器', '部署', '连接'] as const;
/** 大号（S13 末态）几何：一排居中 */
export const RAIL_BIG = { cy: 560, size: 58 };
/** 小号（S14–S17）：顶部居中，避开右上角标 */
export const RAIL_SMALL = { cy: 82, size: 30 };
const railGeom = (size: number) => {
  const H = size * 1.9, D = H * 0.66, gap = size * 0.9;
  const ws = STEPS.map((s) => H * 0.22 + D + size * 0.36 + textWidth(s, size) * 1.03 + H * 0.42);
  return { H, D, gap, ws, total: ws.reduce((a, b) => a + b, 0) + gap * (STEPS.length - 1) };
};
/** 四步胶囊轨。k=0 大号居中（RAIL_BIG），k=1 顶部小号（RAIL_SMALL）；cur=当前步（1–4，0=都未点亮）；
 *  done[i]=第 i 步变成“已完成”的时刻（打勾）；appear[i]=第 i 颗出现的时刻（建立时逐个砸下用，默认都已出现）。 */
export function StepRail({ t, k = 1, cur, appear, out = 1e9, litAt = 0 }: {
  t: number; k?: number; cur: number; appear?: number[]; out?: number; litAt?: number;
}) {
  const o = q(t, out, out + 0.3);
  if (o >= 1) return null;
  const size = mix(RAIL_BIG.size, RAIL_SMALL.size, k), cy = mix(RAIL_BIG.cy, RAIL_SMALL.cy, k);
  const g = railGeom(size);
  let x = 960 - g.total / 2;
  const lit = p(t, litAt, litAt + 0.3);
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - o, zIndex: 90, pointerEvents: 'none' }}>
    {STEPS.map((s, i) => {
      const left = x; x += g.ws[i] + g.gap;
      const ap = appear ? settle(t, appear[i], 0.45) : 1;
      if (appear && t < appear[i]) return null;
      const on = i + 1 === cur ? lit : 0, past = i + 1 < cur;
      const dark = on > 0.5 || past;
      const dim = cur > 0 && i + 1 > cur;
      return <div key={i} style={{ position: 'absolute', left, top: cy - g.H / 2, width: g.ws[i], height: g.H, borderRadius: g.H / 2,
        background: dark ? S.dark : '#fff', boxShadow: k > 0.5 ? '0 8px 18px rgba(0,0,0,0.18)' : S.capsuleShadow,
        display: 'flex', alignItems: 'center', paddingLeft: g.H * 0.17, gap: size * 0.36,
        opacity: clamp(ap * 3) * (dim ? 0.92 : 1), transform: `translateY(${(1 - clamp(ap)) * 40}px) scale(${1 + 0.05 * Math.sin(Math.PI * on)})` }}>
        <div style={{ width: g.D, height: g.D, borderRadius: g.D / 2, background: dark ? '#fff' : S.dark, ...center, flex: 'none' }}>
          <span style={{ ...textBase(size * 0.62, 900), color: dark ? S.ink : '#fff', lineHeight: 1 }}>{i + 1}</span>
        </div>
        <span style={{ ...textBase(size, 900), color: dark ? '#fff' : (dim ? S.faint : S.ink) }}>{s}</span>
      </div>;
    })}
  </div>;
}

/** 录屏窗（S14–S17 共用，顶部留给四步轨）：16:9，居中 */
export const REC: Box = { x: 170, y: 150, w: 1580, h: 888.75 };

// ---------- S01→S02 交接：JEV 数字黑卡 ----------
export const JEV_CARD: Box = { x: 650, y: 230, w: 620, h: 420 };
/** 黑卡：顶部小标签 + 大数字（num）+ 单位；lock 0..1 时数字收起、换成锁（S02 用） */
export function JevCard({ box, label = 'JEV', num = '3.5', unit = '秒', lock = 0, style, sub }: {
  box: Box; label?: string; num?: string; unit?: string; lock?: number; style?: CSSProperties; sub?: string;
}) {
  const k = box.w / JEV_CARD.w;
  return <div style={{ ...abs(box), borderRadius: 40 * k, background: S.dark, boxShadow: S.capsuleShadow, overflow: 'hidden', ...style }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 46 * k, textAlign: 'center', ...textBase(52 * k, 900), color: '#fff' }}>{label}</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 120 * k, height: 220 * k, ...center, gap: 14 * k, alignItems: 'baseline',
      opacity: 1 - clamp(lock * 2), transform: `scale(${mix(1, 0.6, clamp(lock * 2))})` }}>
      <span style={{ ...textBase(200 * k, 900), color: S.accentDark, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{num}</span>
      <span style={{ ...textBase(72 * k, 900), color: '#fff' }}>{unit}</span>
    </div>
    {lock > 0 && <div style={{ position: 'absolute', left: 0, right: 0, top: 120 * k, height: 220 * k, ...center, opacity: clamp(lock * 2 - 1),
      transform: `scale(${mix(0.6, 1, clamp(lock * 2 - 1))})` }}><LockGlyph size={170 * k} open={0} /></div>}
    {sub && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 40 * k, textAlign: 'center', ...textBase(40 * k, 600), color: '#c9c9cf' }}>{sub}</div>}
  </div>;
}

/** 锁（open 0..1 锁梁抬起）；color 默认白（放在黑卡上） */
export function LockGlyph({ size, open = 0, color = '#fff' }: { size: number; open?: number; color?: string }) {
  return <svg width={size} height={size} viewBox="0 0 48 48" style={{ overflow: 'visible' }}>
    <path d={`M15 ${22 - 8 * open} v-6 a9 9 0 0 1 18 0 v${6 + (open > 0 ? 0 : 0)}`} transform={`translate(${open * 9} ${-open * 4})`} fill="none" stroke={color} strokeWidth={4.4} strokeLinecap="round" />
    <rect x={10} y={21} width={28} height={21} rx={5} fill={color} />
    <circle cx={24} cy={30} r={3} fill={color === '#fff' ? S.dark : '#fff'} /><rect x={22.6} y={30} width={2.8} height={6} rx={1.4} fill={color === '#fff' ? S.dark : '#fff'} />
  </svg>;
}

/** 白卡标题 + 说明（通用信息卡；同组卡片用同一尺寸） */
export function InfoCard({ box, title, sub, dark = false, icon, style, titleSize = 54 }: {
  box: Box; title: string; sub?: string; dark?: boolean; icon?: React.ReactNode; style?: CSSProperties; titleSize?: number;
}) {
  return <div style={{ ...abs(box), borderRadius: 36, background: dark ? S.dark : '#fff', boxShadow: dark ? S.capsuleShadow : S.shadow, overflow: 'hidden',
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22, ...style }}>
    {icon}
    <span style={{ ...textBase(titleSize, 900), color: dark ? '#fff' : S.ink }}>{title}</span>
    {sub && <span style={{ ...textBase(32, 600), color: dark ? '#c9c9cf' : S.muted }}>{sub}</span>}
  </div>;
}
