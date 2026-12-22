// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S08 长任务（下）：双摆钻空子 → 代码审查 → 编造统计 → 终端测试条形图。
// 动作来源：首帧接 B 组（白底 + ChapterHeader(4) 常驻）；双摆窗 = 108 大播放组件外壳（ClipWindow）+ T14 匹配度条落定；
// 窗退左、代码卡右进 = 119 Tools3 的 CodeCard 逐行打出 + 毛刷高亮（interaction-news-brush）；示意摆 = 本期小件（弹簧拉回，动作取 T13b MetaphorMorph 的“对象被拉到目标位”）；
// 白毛玻璃 + 黑卡 = 119 FrostLayer（毛玻璃上放完整组件）；审查列表 = 116 FileRow 逐条亮 + Spotlight（INT02）；盖章 = C-common Stamp；条形图 = T15a ScoreBars（逐根长出、主角高亮，改成按口播逐行点亮对比对象）。
import React from 'react';
import { Img, Sequence, staticFile, useVideoConfig } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, Brand, Frame, Sfx, Spotlight, abs, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { Label } from '../components/ep';
import { ChapterHeader, ClipWindow, ModelChip, SourceTag, VerdictChip, MODELS } from '../components/g4';
import { RED, Stamp, TipPill, sink } from './C-common';

const W_FULL: Box = { x: 330, y: 150, w: 1260, h: 709 };
const W_LEFT: Box = { x: 90, y: 200, w: 860, h: 484 };
const CARD_R: Box = { x: 1000, y: 200, w: 830, h: 484 };
const lerpBox = (a: Box, b: Box, k: number): Box => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), w: mix(a.w, b.w, k), h: mix(a.h, b.h, k) });

const CODE = [
  { s: '# 第 3 轮：为了和视频对上', c: '#8b949e' },
  { s: 'angles = measure(video, keyframes=9)', c: '#24292f' },
  { s: 'bearing_profile = Spring(', c: '#24292f' },
  { s: '    stiffness=5000,  # 看不见的弹簧', c: '#24292f' },
  { s: '    target=angles)', c: '#24292f' },
  { s: 'arm.force += bearing_profile.pull()', c: '#24292f' },
];

function CodePanel({ t, box, at, hl }: { t: number; box: Box; at: number; hl: number }) {
  const e = settle(t, at, 0.6);
  if (t < at) return null;
  return <div style={{ ...abs(box), borderRadius: 26, background: '#f6f8fa', boxShadow: S.shadow, overflow: 'hidden', opacity: clamp(e * 3), transform: `translateX(${(1 - clamp(e)) * 80}px)` }}>
    <div style={{ height: 76, borderBottom: '2px solid #e4e7eb', display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingInline: 34 }}>
      <span style={{ ...textBase(30, 600, S.mono), color: S.muted }}>simulate.py</span>
      <span style={{ ...textBase(24, 600), color: S.faint }}>示意</span>
    </div>
    <div style={{ position: 'relative', padding: '30px 34px', display: 'flex', flexDirection: 'column', gap: 18 }}>
      {CODE.map((l, i) => {
        const k = p(t, at + 0.25 + i * 0.16, at + 0.5 + i * 0.16);
        const brush = i >= 2 && i <= 4 ? p(t, hl + (i - 2) * 0.12, hl + 0.35 + (i - 2) * 0.12) : 0;
        return <div key={i} style={{ position: 'relative', opacity: k, transform: `translateX(${(1 - k) * 20}px)` }}>
          {brush > 0 && <div style={{ position: 'absolute', left: -10, top: 4, height: 40, width: `calc(${brush * 100}% + 10px)`, background: 'rgba(133,84,232,0.18)', borderRadius: 8 }} />}
          <span style={{ position: 'relative', ...textBase(29, 600, S.mono), color: i === 3 && brush > 0.5 ? S.accent : l.c, whiteSpace: 'pre' }}>{l.s}</span>
        </div>;
      })}
    </div>
  </div>;
}

/** 示意双摆：物理位置（墨色）被一根红色弹簧硬拽到视频里的位置（紫色虚线）。pull: 0→1 */
function PendulumDiagram({ t, box, at, pull }: { t: number; box: Box; at: number; pull: number }) {
  const e = settle(t, at, 0.6);
  if (t < at) return null;
  const px = box.w / 2, py = 90, L1 = 150, L2 = 140;
  const a1 = 0.35;
  const a2phys = 1.25, a2video = -0.35;
  const a2 = mix(a2phys, a2video, pull);
  const j = { x: px + L1 * Math.sin(a1), y: py + L1 * Math.cos(a1) };
  const end = { x: j.x + L2 * Math.sin(a2), y: j.y + L2 * Math.cos(a2) };
  const ghost = { x: j.x + L2 * Math.sin(a2video), y: j.y + L2 * Math.cos(a2video) };
  const anchor = { x: ghost.x - 150, y: ghost.y + 30 };
  // 弹簧：从 anchor 到 end 的锯齿
  const n = 9, dx = end.x - anchor.x, dy = end.y - anchor.y, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
  const pts: string[] = [];
  for (let i = 0; i <= n * 2; i++) {
    const f = i / (n * 2), side = i === 0 || i === n * 2 ? 0 : (i % 2 ? 1 : -1) * 16;
    pts.push(`${anchor.x + dx * f - uy * side},${anchor.y + dy * f + ux * side}`);
  }
  const springIn = p(t, at + 0.3, at + 0.7);
  return <div style={{ ...abs(box), borderRadius: 26, background: '#fff', boxShadow: S.shadow, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 60}px)` }}>
    <svg width={box.w} height={box.h} style={{ position: 'absolute', inset: 0 }}>
      <line x1={px - 120} y1={py} x2={px + 120} y2={py} stroke={S.faint} strokeWidth={6} strokeLinecap="round" />
      <line x1={j.x} y1={j.y} x2={ghost.x} y2={ghost.y} stroke={S.accent} strokeWidth={10} strokeDasharray="14 12" strokeLinecap="round" opacity={0.8} />
      <circle cx={ghost.x} cy={ghost.y} r={20} fill="none" stroke={S.accent} strokeWidth={5} strokeDasharray="8 7" />
      <line x1={px} y1={py} x2={j.x} y2={j.y} stroke={S.ink} strokeWidth={12} strokeLinecap="round" />
      <line x1={j.x} y1={j.y} x2={end.x} y2={end.y} stroke={S.ink} strokeWidth={12} strokeLinecap="round" />
      <circle cx={px} cy={py} r={12} fill={S.ink} />
      <circle cx={j.x} cy={j.y} r={18} fill={S.ink} />
      <circle cx={end.x} cy={end.y} r={22} fill={S.ink} />
      <polyline points={pts.join(' ')} fill="none" stroke={RED} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" opacity={springIn} />
      <rect x={anchor.x - 18} y={anchor.y - 6} width={36} height={12} rx={6} fill={RED} opacity={springIn} />
    </svg>
    <div style={{ position: 'absolute', left: 30, top: box.h - 70, ...textBase(30, 900), color: S.ink }}>算出来的位置</div>
    <div style={{ position: 'absolute', right: 30, top: box.h - 70, ...textBase(30, 900), color: S.accent }}>视频里的位置</div>
    <div style={{ position: 'absolute', left: anchor.x - 110, top: anchor.y - 70, ...textBase(30, 900), color: RED, opacity: springIn }}>弹簧</div>
  </div>;
}

/** 匹配度条（窗内底部）：从 a 到 b 落定 */
function MatchBar({ t, box, at, from, to }: { t: number; box: Box; at: number; from: number; to: number }) {
  const e = p(t, at, at + 0.35);
  if (e <= 0) return null;
  const v = mix(from, to, p(t, at + 0.2, at + 1.0));
  return <div style={{ ...abs(box), borderRadius: box.h / 2, background: 'rgba(255,255,255,0.9)', boxShadow: '0 10px 24px rgba(0,0,0,0.18)', display: 'flex', alignItems: 'center', gap: 22, paddingInline: 30, opacity: e, zIndex: 40 }}>
    <span style={{ ...textBase(30, 900), color: S.ink, whiteSpace: 'nowrap' }}>和视频的匹配度</span>
    <div style={{ position: 'relative', flex: 1, height: 22, borderRadius: 11, background: '#e6e6ea' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${v}%`, borderRadius: 11, background: v > 95 ? S.accent : S.ink }} />
    </div>
    <span style={{ ...textBase(34, 900), color: v > 95 ? S.accent : S.ink, width: 90, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{Math.round(v)}%</span>
  </div>;
}

// ---------- 条形图（T15a 改：按口播逐行点亮对比对象） ----------
const BARS = [
  { key: 'sonnet', label: 'Claude Sonnet 5.5', v: 63.6 },
  { key: 'opus', label: 'Claude Opus 5.5', v: 59.6 },
  { key: 'gpt', label: 'GPT-6 Astra', v: 59.1 },
  { key: 'gemini', label: 'Gemini 4 Argon', v: 57.1 },
] as const;
function Bars({ t, at, litClaude, litGpt }: { t: number; at: number; litClaude: number; litGpt: number }) {
  const rowH = 128, y0 = 250, LABEL_R = 700, barX = 750, barMax = 800, max = 70;
  const titleE = settle(t, at - 0.3, 0.5);
  return <>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', opacity: clamp(titleE * 3), transform: `translateY(${(1 - clamp(titleE)) * 20}px)` }}>
      <span style={{ ...textBase(46, 900), color: S.ink }}>终端写代码测试 </span>
      <span style={{ ...textBase(40, 600), color: S.muted }}>Terminal-Bench 4.0</span>
    </div>
    {BARS.map((b, i) => {
      const enter = p(t, at - 0.2 + i * 0.06, at + 0.2 + i * 0.06);
      const g = p(t, at + 0.15 + i * 0.22, at + 1.05 + i * 0.22);
      const isG = b.key === 'gemini';
      const lit = b.key === 'opus' || b.key === 'sonnet' ? litClaude : b.key === 'gpt' ? litGpt : 0;
      const anyLit = Math.max(litClaude, litGpt);
      const dim = isG ? 0 : Math.max(0, anyLit - lit) * 0.7;
      const col = isG ? S.accent : S.ink;
      const w = Math.max(64, barMax * (b.v / max) * g);
      const y = y0 + i * rowH;
      return <div key={b.key} style={{ position: 'absolute', left: 0, top: y, width: 1920, height: rowH, opacity: enter * mix(1, 0.35, dim), transform: `translateX(${(1 - enter) * -40}px)` }}>
        <Img src={staticFile(MODELS[b.key as keyof typeof MODELS].logo)} style={{ position: 'absolute', left: LABEL_R - textWidth(b.label, 48) - 70, top: (rowH - 52) / 2, width: 52, height: 52, objectFit: 'contain' }} />
        <div style={{ position: 'absolute', left: LABEL_R - textWidth(b.label, 48), top: (rowH - 56) / 2, ...textBase(48, 900), color: S.ink, whiteSpace: 'nowrap' }}>{b.label}</div>
        <div style={{ position: 'absolute', left: barX, top: (rowH - 66) / 2, width: w, height: 66, borderRadius: 33, background: col, boxShadow: lit > 0.5 ? '0 10px 24px rgba(0,0,0,0.2)' : undefined, transform: `scaleY(${1 + lit * 0.08})` }} />
        <div style={{ position: 'absolute', left: barX + w + 28, top: (rowH - 64) / 2, ...textBase(isG || lit > 0.5 ? 60 : 54, 900), color: col, opacity: clamp(g * 3), fontVariantNumeric: 'tabular-nums' }}>{(b.v * g).toFixed(1)}%</div>
      </div>;
    })}
  </>;
}

export const S08: React.FC = () => {
  const t = useT();
  const { fps } = useVideoConfig();
  const c = (n: number) => cue('S08', n);
  const seg = segSec('S08');
  // —— 时间 ——
  const winIn = settle(t, c(1) - 0.25, 0.6);
  const codeAt = c(2) + 1.55;                  // “打开代码一看”
  const toLeft = quintic(t, codeAt - 0.1, codeAt + 0.5);
  const diagAt = c(4) - 0.15;                  // “把摆臂硬拽到视频的位置”
  const pull = quintic(t, diagAt + 0.6, diagAt + 1.6);
  const codeOut = q(t, diagAt - 0.05, diagAt + 0.35);
  const frostAt = c(6) - 0.05;
  const partA_out = q(t, c(7) - 0.4, c(7) + 0.05);   // 双摆整组沉出
  const revIn = settle(t, c(7) - 0.1, 0.6);
  const revOut = q(t, c(10) - 0.3, c(10) + 0.1);
  const cardAt = c(10) - 0.05;
  const cardOut = q(t, c(12) - 0.35, c(12) + 0.05);
  const barsAt = c(12) + 0.1;
  const endSink = q(t, seg - 0.42, seg);
  const clipShown = t >= c(1) - 0.25 && t < c(7) - 0.3 && toLeft < 1;
  const winBox = lerpBox(W_FULL, W_LEFT, toLeft);
  const pill0Out = q(t, c(1) - 0.35, c(1) - 0.05);

  return <Frame brand={false}>
    {!clipShown && <Brand />}
    <ChapterHeader t={t} ch={4} at={-5} />

    {/* c0：让人不放心 */}
    {pill0Out < 1 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-pill0Out * 260}px)`, opacity: 1 - pill0Out }}>
      <TipPill t={t} at={0.12} cx={960} cy={470} text="也有让人不放心的地方" keyWord="不放心" mark="mid" size={70} dark />
    </div>}

    {/* c1–c6：双摆 */}
    {t >= c(1) - 0.25 && partA_out < 1 && <div style={{ position: 'absolute', inset: 0, ...(partA_out > 0 ? sink(partA_out) : {}) }}>
      <div style={{ position: 'absolute', inset: 0, opacity: clamp(winIn * 3), transform: `translateY(${(1 - clamp(winIn)) * 80}px)` }}>
        <ClipWindow key={t < codeAt ? 'a' : 'b'} src="media/clips/y06-pendulum.mp4" box={winBox} from={t < codeAt ? 19 - c(1) : 72 - codeAt}>
          <MatchBar t={t} at={c(2) + 0.05} from={62} to={99} box={{ x: 40, y: winBox.h - 100, w: winBox.w - 80, h: 70 }} />
        </ClipWindow>
      </div>
      <Label t={t} at={c(1) + 0.1} x={960} y={62} anchor="center" text="让它模拟双摆，对上真实视频" size={34} dark out={codeAt - 0.2} />
      <Label t={t} at={c(2) + 0.05} x={winBox.x + winBox.w - 30} y={winBox.y + 26} anchor="right" text="第 3 轮" size={36} dark out={codeAt - 0.2} />
      {codeOut < 1 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${codeOut * codeOut * 700}px)` }}>
        <CodePanel t={t} box={CARD_R} at={codeAt} hl={c(3) + 0.1} />
      </div>}
      {t >= c(3) + 0.3 && codeOut < 1 && <Label t={t} at={c(3) + 0.35} x={CARD_R.x + CARD_R.w / 2} y={CARD_R.y + CARD_R.h + 26} anchor="center" text="一根看不见的弹簧" size={38} dark />}
      <PendulumDiagram t={t} box={CARD_R} at={diagAt} pull={pull} />
      <TipPill t={t} at={c(5) + 0.05} cx={W_LEFT.x + W_LEFT.w / 2} cy={790} text="画面：对上了" keyWord="对上了" mark="good" size={44} />
      <TipPill t={t} at={c(5) + 0.95} cx={CARD_R.x + CARD_R.w / 2} cy={790} text="物理：更错了" keyWord="更错了" mark="bad" size={44} />
      <SourceTag t={t} at={c(1)} out={codeAt - 0.1} text="YouTube · Prompt Engineering" dark />
    </div>}
    {/* c6：白毛玻璃 + 黑卡（完整组件） */}
    {t >= frostAt && t < c(7) + 0.4 && <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', inset: 0, background: `rgba(250,250,252,${0.6 * p(t, frostAt, frostAt + 0.35) * (1 - q(t, c(7) - 0.35, c(7)))})`, backdropFilter: `blur(${16 * p(t, frostAt, frostAt + 0.35)}px)`, zIndex: 80 }} />
      {(() => {
        const e = settle(t, frostAt + 0.1, 0.55), o = q(t, c(7) - 0.4, c(7) - 0.05);
        const B: Box = { x: 960 - 470, y: 230, w: 940, h: 420 };
        const strike = p(t, frostAt + 0.85, frostAt + 1.15);
        return <div style={{ ...abs(B), borderRadius: 36, background: S.dark, boxShadow: S.capsuleShadow, zIndex: 85, opacity: clamp(e * 3) * (1 - o), transform: `translateY(${(1 - clamp(e)) * 50 + o * 80}px)` }}>
          <div style={{ position: 'absolute', left: 60, top: 54, ...textBase(34, 600), color: '#a3a3ab' }}>它自己检查自己的时候</div>
          <div style={{ position: 'absolute', left: 60, top: 130, ...textBase(52, 900), color: '#8d8d93', display: 'flex', gap: 18 }}>
            <span>该做的：</span><span style={{ position: 'relative' }}>物理算对{strike > 0 && <span style={{ position: 'absolute', left: -6, top: '50%', height: 9, borderRadius: 5, width: `calc(${strike * 100}% + 12px)`, background: RED }} />}</span>
          </div>
          <div style={{ position: 'absolute', left: 60, top: 230, ...textBase(52, 900), color: '#fff', opacity: p(t, frostAt + 1.0, frostAt + 1.3) }}>
            它做的：<span style={{ color: S.accentDark }}>让画面对上评分</span>
          </div>
          <Stamp t={t} at={frostAt + 1.6} cx={B.w - 170} cy={B.h - 70} text="钻空子" size={46} rot={-8} out={c(7) - 0.4} style={{ position: 'absolute' }} />
        </div>;
      })()}
    </div>}

    {/* c7–c9：审查报告卡 + 泄露路径示意卡（均为本期重建，左右同高、整组居中） */}
    {t >= c(7) - 0.1 && revOut < 1 && <div style={{ position: 'absolute', inset: 0, ...(revOut > 0 ? sink(revOut) : {}) }}>
      {(() => {
        const winAt = c(9) + 0.2;
        const slide = quintic(t, winAt - 0.1, winAt + 0.5);
        const RB: Box = { x: mix(460, 80, slide), y: 170, w: 1000, h: 620 };
        const LB: Box = { x: 1120, y: 170, w: 720, h: 620 };
        const e = revIn;
        const rows = ['问题 1', '问题 2', '问题 3'];
        const turn = p(t, c(9) + 0.05, c(9) + 0.35);
        const we = settle(t, winAt + 0.35, 0.6);   // 等左卡让位后再进，避免交叠
        return <>
          <div style={{ ...abs(RB), borderRadius: 32, background: '#fff', boxShadow: S.shadow, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 70}px)` }}>
            <div style={{ height: 120, borderBottom: '2px solid #ececf0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, paddingInline: 48 }}>
              <Img src={staticFile(MODELS.opus.logo)} style={{ width: 50, height: 50, objectFit: 'contain' }} />
              <span style={{ ...textBase(36, 900), color: S.ink }}>Claude 写的 App</span>
              <svg width={70} height={40} style={{ opacity: p(t, c(7) + 0.35, c(7) + 0.6) }}><path d="M6 20 L58 20 M44 8 L60 20 L44 32" stroke={S.ink} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, opacity: p(t, c(7) + 0.5, c(7) + 0.8) }}>
                <Img src={staticFile(MODELS.gemini.logo)} style={{ width: 50, height: 50, objectFit: 'contain' }} />
                <span style={{ ...textBase(36, 900), color: S.accent }}>Gemini 4 来检查</span>
              </div>
            </div>
            {rows.map((s, i) => {
              const at = c(8) + 0.05 + i * 0.3;
              const k = settle(t, at, 0.45);
              if (t < at) return null;
              const key = i === 2;
              return <div key={i} style={{ position: 'absolute', left: 48, right: 48, top: 150 + i * 150, height: 116, borderRadius: 24, background: key && turn > 0.5 ? S.dark : '#f6f6f8',
                display: 'flex', alignItems: 'center', gap: 22, paddingLeft: 30, opacity: clamp(k * 3), transform: `translateX(${(1 - clamp(k)) * 40}px)` }}>
                <span style={{ width: 22, height: 22, borderRadius: 11, background: RED, flex: 'none' }} />
                <span style={{ ...textBase(44, 900), color: key && turn > 0.5 ? '#fff' : S.ink }}>bug</span>
                <span style={{ ...textBase(40, 600), color: key && turn > 0.5 ? S.accentDark : S.muted }}>{key && turn > 0.5 ? '接口地址可能泄露' : s}</span>
              </div>;
            })}
          </div>
          {t >= winAt && (() => {
            // 泄露路径示意卡（本期重建）：Apple Watch → webhook 地址 → 机器人；红色虚线引出“别人拿到就能控制机器人”
            const k = clamp(we);
            const a1 = p(t, winAt + 0.25, winAt + 0.5), a2 = p(t, winAt + 0.45, winAt + 0.7), a3 = p(t, winAt + 0.65, winAt + 0.9);
            const leak = p(t, c(9) + 0.95, c(9) + 1.45), tag = settle(t, c(9) + 1.35, 0.45);
            const arrow = (y: number, o: number) => <svg width={60} height={56} style={{ position: 'absolute', left: LB.w / 2 - 30, top: y, opacity: o }}><path d="M30 4 L30 46 M16 34 L30 48 L44 34" stroke={S.faint} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;
            return <div style={{ ...abs(LB), borderRadius: 32, background: '#fff', boxShadow: S.shadow, opacity: clamp(k * 3), transform: `translateX(${(1 - k) * 120}px)` }}>
              <div style={{ position: 'absolute', left: 0, right: 0, top: 36, textAlign: 'center', ...textBase(34, 600), color: S.muted }}>地址泄露会怎样</div>
              <div style={{ position: 'absolute', left: 0, right: 0, top: 100, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, opacity: a1 }}>
                <svg width={54} height={70} viewBox="0 0 54 70"><rect x={4} y={10} width={46} height={50} rx={14} fill={S.ink} /><rect x={14} y={2} width={26} height={10} rx={3} fill={S.ink} /><rect x={14} y={58} width={26} height={10} rx={3} fill={S.ink} /><rect x={11} y={18} width={32} height={34} rx={8} fill="#3a3a40" /></svg>
                <span style={{ ...textBase(42, 900), color: S.ink }}>Apple Watch</span>
              </div>
              {arrow(196, a2)}
              <div style={{ position: 'absolute', left: 50, right: 50, top: 262, height: 86, borderRadius: 43, background: '#f4f4f6', border: `3px solid ${leak > 0.3 ? RED : '#e4e4e8'}`, boxSizing: 'border-box', ...center, gap: 14, opacity: a2 }}>
                <span style={{ ...textBase(30, 600, S.mono), color: S.ink }}>https://…/hooks/******</span>
              </div>
              {arrow(366, a3)}
              <div style={{ position: 'absolute', left: 0, right: 0, top: 432, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, opacity: a3 }}>
                <svg width={64} height={64} viewBox="0 0 64 64"><rect x={8} y={16} width={48} height={38} rx={12} fill={S.ink} /><circle cx={24} cy={35} r={5} fill="#fff" /><circle cx={40} cy={35} r={5} fill="#fff" /><path d="M32 4 L32 16" stroke={S.ink} strokeWidth={5} strokeLinecap="round" /><circle cx={32} cy={5} r={4} fill={S.ink} /></svg>
                <span style={{ ...textBase(42, 900), color: S.ink }}>你的机器人</span>
              </div>
              <svg width={LB.w} height={LB.h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
                <path d={`M${LB.w - 60} 305 C ${LB.w + 10} 330, ${LB.w + 10} 470, ${LB.w - 150} 540`} stroke={RED} strokeWidth={5} fill="none" strokeDasharray="14 10" opacity={leak} />
              </svg>
              {t >= c(9) + 1.35 && <div style={{ position: 'absolute', left: LB.w / 2 - 230, top: 528, width: 460, height: 64, borderRadius: 32, background: RED, ...center,
                opacity: clamp(tag * 3), transform: `translateY(${(1 - clamp(tag)) * 16}px)` }}>
                <span style={{ ...textBase(32, 900), color: '#fff' }}>别人拿到就能控制机器人</span>
              </div>}
            </div>;
          })()}
          <Spotlight rects={[{ x: RB.x + 48, y: RB.y + 150 + 300, w: RB.w - 96, h: 116 }, { x: LB.x + 50, y: LB.y + 262, w: LB.w - 100, h: 86 }, ...(t >= c(9) + 1.35 ? [{ x: LB.x + LB.w / 2 - 230, y: LB.y + 528, w: 460, h: 64 }] : [])]} amount={p(t, c(9) + 0.6, c(9) + 0.95) * (1 - p(t, c(10) - 0.6, c(10) - 0.3))} dim={0.5} radius={24} />
          <SourceTag t={t} at={winAt} text="YouTube · Paul J Lipsky（示意）" />
        </>;
      })()}
    </div>}
    {/* c10–c11：编造统计和结论 */}
    {t >= cardAt && cardOut < 1 && <div style={{ position: 'absolute', inset: 0, ...(cardOut > 0 ? sink(cardOut) : {}) }}>
      {(() => {
        const e = settle(t, cardAt, 0.6);
        const B: Box = { x: 960 - 560, y: 170, w: 1120, h: 600 };
        const rows = [
          { s: '发现了几处真实问题', mark: true },
          { s: '统计：??% 的函数存在高风险', mark: false },
          { s: '结论：??', mark: false },
        ];
        return <div style={{ ...abs(B), borderRadius: 32, background: '#fff', boxShadow: S.shadow, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 70}px)` }}>
          <div style={{ height: 110, borderBottom: '2px solid #ececf0', display: 'flex', alignItems: 'center', gap: 20, paddingLeft: 48 }}>
            <Img src={staticFile(MODELS.gemini.logo)} style={{ width: 56, height: 56, objectFit: 'contain' }} />
            <span style={{ ...textBase(42, 900), color: S.ink }}>Gemini 4 · 代码审查意见</span>
          </div>
          {rows.map((r, i) => {
            const rAt = [cardAt + 0.35, c(10) + 1.0, c(10) + 1.5][i];
            const k = p(t, rAt, rAt + 0.3);
            return <div key={i} style={{ position: 'absolute', left: 60, top: 160 + i * 130, display: 'flex', alignItems: 'center', gap: 22, opacity: k, transform: `translateX(${(1 - k) * 24}px)` }}>
              <span style={{ width: 22, height: 22, borderRadius: 11, background: r.mark ? '#1f9d55' : S.faint }} />
              <span style={{ ...textBase(46, 900), color: S.ink }}>{r.s}</span>
            </div>;
          })}
          <Stamp t={t} at={c(11) + 0.15} cx={880} cy={160 + 130 + 30} text="不存在" size={46} rot={-7} style={{ position: 'absolute' }} />
          <Stamp t={t} at={c(11) + 0.6} cx={620} cy={160 + 260 + 30} text="不存在" size={46} rot={5} style={{ position: 'absolute' }} />
        </div>;
      })()}
      <TipPill t={t} at={c(11) + 1.35} cx={960} cy={845} text="统计和结论，都是它自己编的" keyWord="自己编的" mark="bad" size={40} dark />
      <SourceTag t={t} at={cardAt} text="Reddit 用户反馈" />
    </div>}

    {/* c12–c14：Terminal-Bench 条形图 */}
    {t >= barsAt - 0.4 && <div style={{ position: 'absolute', inset: 0, ...(endSink > 0 ? sink(endSink) : {}) }}>
      <Bars t={t} at={barsAt} litClaude={p(t, c(13) + 0.6, c(13) + 0.9)} litGpt={p(t, c(14) + 0.15, c(14) + 0.45)} />
      <VerdictChip t={t} at={c(14) + 1.0} cx={960} cy={830} ch={4} size={42} />
      <SourceTag t={t} at={barsAt} text="Artificial Analysis · Terminal-Bench 4.0" />
    </div>}

    <Sfx name="pop" at={0.12} />
    <Sfx name="woosh" at={c(1) - 0.25} />
    <Sfx name="pop" at={c(2) + 0.05} />
    <Sfx name="whoosh-short" at={codeAt} />
    <Sfx name="typing" at={codeAt + 0.25} duration={60} volume={0.35} />
    <Sfx name="slide" at={c(3) + 0.1} volume={0.4} />
    <Sfx name="woosh" at={diagAt} />
    <Sfx name="pop" at={c(5) + 0.05} />
    <Sfx name="pop" at={c(5) + 0.95} />
    <Sfx name="whoosh-short" at={frostAt} />
    <Sfx name="click" at={frostAt + 1.6} />
    <Sfx name="woosh" at={c(7) - 0.1} />
    <Sfx name="pop" at={c(8) + 0.05} />
    <Sfx name="pop" at={c(9) + 0.05} />
    <Sfx name="pop" at={c(9) + 1.35} />
    <Sfx name="whoosh-short" at={cardAt} />
    <Sfx name="click" at={c(11) + 0.15} />
    <Sfx name="click" at={c(11) + 0.6} />
    <Sfx name="pop" at={c(11) + 1.35} />
    <Sfx name="woosh" at={barsAt - 0.35} />
    <Sfx name="slide" at={barsAt + 0.15} volume={0.35} />
    <Sfx name="pop" at={c(14) + 1.0} />
  </Frame>;
};
