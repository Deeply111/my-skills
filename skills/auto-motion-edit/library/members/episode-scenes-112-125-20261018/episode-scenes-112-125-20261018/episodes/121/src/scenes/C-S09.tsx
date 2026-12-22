// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S09 快速过几条（四条快讯同一外壳，Fred 10-14 返修：去掉右侧竖列）。
// 动作来源：开头 T12s ChapterMerge（序号圆与章名胶囊对撞合拢 → 飞到左上）；
// 外壳 = 108 大播放组件外壳（居中大窗）+ 窗口上方居中黑胶囊标题（BlackPill，左侧小圆序号 n/4）+ 窗口下沿一排要点胶囊逐个弹出、每步整组居中（118 S07 重排）；
// 条与条之间 = T20l 卡片快扫（当前卡向左滑走缩小，下一张从右滑入），全段同一节奏；
// ① ComfyUI = T09n 跳切（标题 → 超分 → 补帧 → HDR → 三合一）；② Muse Wonder = 窗口白毛玻璃退后 + 本期“记忆”卡居中做主角，旧消息气泡飞进记忆卡（对象被吸入目标）+ 117 UseCard 打勾；
// ③ Decision-1 = 图表冻结 + CAM 镜头逐块推近（0.6s 到位）+ INT02 Spotlight 亮本行；④ SpliceAI2 = 官方图铺满大窗 → 窗内白毛玻璃 + DNA 双链示意（变异点紫色圆点 + 扩散环）+ T14 StatCard 数字落定。
import React from 'react';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, Brand, Frame, Sfx, Spotlight, abs, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { ChapterMerge, ClipSchedule, Clip, ImgCard, StatCard, sinkK, wd } from '../components/chap';
import { BlackPill, Label, pillWidth, sinkStyle, viewAt } from '../components/ep';
import { SourceTag } from '../components/g4';
import { TipPill, rowLayout, tipWidth } from './C-common';

const W9: Box = { x: 329, y: 175, w: 1262, h: 710 };
const S0 = W9.w / 1920;
const ROW_Y = W9.y + W9.h - 118;            // 下沿要点胶囊行（顶边）
const TITLE_CY = 112;

/** 标题行：左侧小圆序号 n/4 + 黑胶囊标题，整组居中 */
function TitleRow({ t, at, n, text, keyWord }: { t: number; at: number; n: number; text: string; keyWord?: string }) {
  const D = 88, gap = 18, size = 50;
  const pw = pillWidth(text, size, 'body');
  const left = 960 - (D + gap + pw) / 2;
  const e = settle(t, at - 0.1, 0.4);
  return <>
    <div style={{ position: 'absolute', left, top: TITLE_CY - D / 2, width: D, height: D, borderRadius: D / 2, background: S.dark, boxShadow: S.capsuleShadow, ...center, gap: 2,
      opacity: clamp(e * 3), transform: `scale(${mix(0.6, 1, clamp(e))})`, zIndex: 60 }}>
      <span style={{ ...textBase(38, 900), color: S.accentDark }}>{n}</span>
      <span style={{ ...textBase(26, 900), color: '#8d8d93' }}>/4</span>
    </div>
    <BlackPill t={t} cx={left + D + gap + pw / 2} cy={TITLE_CY} text={text} keyWord={keyWord} size={size} at={at} font="body" />
  </>;
}
type RowItem = { text: string; at: number; kind?: 'dark' | 'tip' | 'timer' };
const itemW = (it: RowItem) => it.kind === 'tip' ? tipWidth(it.text, 40) : it.kind === 'timer' ? 64 + 20 + textWidth(it.text, 44) * 1.03 + 44 * 1.9 * 0.6 + 26 : textWidth(it.text, 44) * 1.03 + 44 * 1.9 * 0.8;
/** 窗口下沿一排要点胶囊：逐个弹出，每步整组居中 */
function PillRow({ t, items }: { t: number; items: RowItem[] }) {
  const ws = items.map(itemW);
  const ks = items.map((it) => settle(t, it.at, 0.4));
  const xs = rowLayout(ws, ks, 22);
  return <>{items.map((it, i) => {
    if (t < it.at) return null;
    if (it.kind === 'tip') return <TipPill key={i} t={t} at={it.at} cx={xs[i] + ws[i] / 2} cy={ROW_Y + 42} text={it.text} mark="good" size={40} dark />;
    if (it.kind === 'timer') return <TimerPill key={i} t={t} at={it.at} cx={xs[i] + ws[i] / 2} cy={ROW_Y + 42} text={it.text} />;
    return <Label key={i} t={t} at={it.at} x={xs[i]} y={ROW_Y} text={it.text} size={44} dark />;
  })}</>;
}
/** 秒表胶囊 */
function TimerPill({ t, at, cx, cy, text }: { t: number; at: number; cx: number; cy: number; text: string }) {
  if (t < at) return null;
  const e = settle(t, at, 0.45), size = 44, H = size * 1.9;
  const w = 64 + 20 + textWidth(text, size) * 1.03 + H * 0.6;
  const hand = p(t, at + 0.1, at + 0.9) * 300;
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - H / 2, width: w, height: H, borderRadius: H / 2, background: S.dark, boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center', gap: 20, paddingLeft: H * 0.28,
    opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 24}px)`, zIndex: 70 }}>
    <svg width={52} height={52} viewBox="0 0 56 56">
      <circle cx={28} cy={31} r={21} fill="none" stroke="#fff" strokeWidth={5} />
      <rect x={23} y={2} width={10} height={6} rx={2} fill="#fff" />
      <line x1={28} y1={31} x2={28 + 14 * Math.sin(hand * Math.PI / 180)} y2={31 - 14 * Math.cos(hand * Math.PI / 180)} stroke={S.accentDark} strokeWidth={5} strokeLinecap="round" />
    </svg>
    <span style={{ ...textBase(size, 900), color: '#fff' }}>{text}</span>
  </div>;
}
/** 窗内白毛玻璃（只盖住窗口） */
function WinFrost({ t, at, amount = 0.62 }: { t: number; at: number; amount?: number }) {
  const g = p(t, at, at + 0.35);
  if (g <= 0) return null;
  return <div style={{ ...abs(W9), borderRadius: 28, background: `rgba(250,250,252,${amount * g})`, backdropFilter: `blur(${14 * g}px)`, WebkitBackdropFilter: `blur(${14 * g}px)`, zIndex: 30 }} />;
}
function Dna({ t, box, at, mutAt }: { t: number; box: Box; at: number; mutAt: number }) {
  const draw = p(t, at, at + 0.7);
  if (draw <= 0) return null;
  const N = 120, A = box.h * 0.3, cy = box.h / 2, per = box.w / 2.6, ph = 0.6;   // 双链不漂移（避免慢移），变化靠变异点和扩散环
  const path = (off: number) => Array.from({ length: N + 1 }).map((_, i) => { const x = (box.w * i) / N; return `${i ? 'L' : 'M'}${x.toFixed(1)} ${(cy + A * Math.sin((x / per) * 2 * Math.PI + off + ph)).toFixed(1)}`; }).join(' ');
  const rungs = Array.from({ length: 22 }).map((_, i) => (box.w * (i + 0.5)) / 22);
  const MI = 13, mx = rungs[MI];
  const y1 = cy + A * Math.sin((mx / per) * 2 * Math.PI + ph), y2 = cy + A * Math.sin((mx / per) * 2 * Math.PI + Math.PI + ph);
  const m = settle(t, mutAt, 0.45), ring = clamp((t - mutAt - 0.2) / 0.9);
  return <svg width={box.w} height={box.h} style={{ position: 'absolute', left: box.x, top: box.y, overflow: 'visible' }}>
    <defs><clipPath id="dna-draw"><rect x={0} y={-50} width={box.w * draw} height={box.h + 100} /></clipPath></defs>
    <g clipPath="url(#dna-draw)">
      {rungs.map((x, i) => { const a = cy + A * Math.sin((x / per) * 2 * Math.PI + ph), b = cy + A * Math.sin((x / per) * 2 * Math.PI + Math.PI + ph);
        return <line key={i} x1={x} y1={a} x2={x} y2={b} stroke={i === MI && m > 0 ? S.accent : '#cfcfd6'} strokeWidth={i === MI && m > 0 ? 9 : 7} strokeLinecap="round" />; })}
      <path d={path(0)} stroke={S.ink} strokeWidth={12} fill="none" strokeLinecap="round" />
      <path d={path(Math.PI)} stroke="#8d8d93" strokeWidth={12} fill="none" strokeLinecap="round" />
    </g>
    {m > 0 && <>
      <circle cx={mx} cy={(y1 + y2) / 2} r={mix(6, 26, clamp(m))} fill={S.accent} />
      {ring > 0 && ring < 1 && <circle cx={mx} cy={(y1 + y2) / 2} r={26 + 60 * ring} fill="none" stroke={S.accent} strokeWidth={6 * (1 - ring) + 1} opacity={1 - ring} />}
    </>}
  </svg>;
}

export const S09: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S09', n);
  const seg = segSec('S09');
  const endK = sinkK(t, seg);
  const starts = [1.75, c(3), c(6), c(9)];
  const SW = 0.5;                                    // 快扫时长
  const stage = (i: number) => {
    const a = starts[i], b = i < 3 ? starts[i + 1] : 1e9;
    const en = quintic(t, a - 0.25, a - 0.25 + SW), ex = quintic(t, b - 0.25, b - 0.25 + SW);
    return { on: t >= a - 0.25 && ex < 1, style: { position: 'absolute' as const, inset: 0, transformOrigin: '960px 530px',
      transform: `translateX(${(1 - en) * 1500 - ex * 1500}px) scale(${mix(0.86, 1, en) * mix(1, 0.72, ex)})`, opacity: clamp(en * 2) * (1 - clamp(ex * 1.4 - 0.4)) } };
  };
  const videoOn = t >= starts[0] - 0.25 && t < starts[3] + 0.1;

  // ③ Decision-1 镜头
  const dv = viewAt(t, { fx: 960, fy: 540, s: S0 }, [
    { t: c(6) + 0.35, to: { fx: 960, fy: 430, s: 0.8 } },
    { t: wd('S09', 7, 'Decision') - 0.1, to: { fx: 900, fy: 340, s: 1.15 } },
    { t: c(8) - 0.05, to: { fx: 1080, fy: 320, s: 1.55 } },
  ]);
  const dmap = (sx: number, sy: number) => ({ x: W9.w / 2 + (sx - dv.fx) * dv.s, y: W9.h / 2 + (sy - dv.fy) * dv.s });
  const r1a = dmap(210, 272), r1b = dmap(1712, 318);

  // ② Meta：记忆卡组
  const frost2 = wd('S09', 4, '记性好') - 0.15;
  const memAt = wd('S09', 4, '你之前') - 0.1;
  const tipW2 = tipWidth('接着帮你办', 44);
  const regroup = quintic(t, c(5) - 0.1, c(5) + 0.45);          // 出勾时记忆卡 + 勾整组重新居中
  const MC: Box = { x: 960 - 200 - regroup * (70 + tipW2) / 2, y: 300, w: 400, h: 300 };
  const fly = quintic(t, memAt + 0.55, memAt + 1.15);
  const got = t >= memAt + 1.15;

  const s1 = stage(0), s2 = stage(1), s3 = stage(2), s4 = stage(3);
  const dnaAt = c(10) + 0.05;
  const statAt = wd('S09', 12, '百分之十七') - 0.45;
  return <Frame brand={false}>
    {!videoOn && <Brand />}
    <ChapterMerge t={t} prev={4} now={5} at={0} />

    <div style={endK > 0 ? sinkStyle(endK) : { position: 'absolute', inset: 0 }}>
      {/* ① NVIDIA × ComfyUI */}
      {s1.on && <div style={s1.style}>
        <ClipSchedule box={W9} radius={28} end={starts[1] + 0.3} cuts={[
          { at: starts[0] - 0.25, src: 'media/clips/comfy-vfx.mp4', from: 1.0 },
          { at: wd('S09', 2, '超分') - 0.1, src: 'media/clips/comfy-vfx.mp4', from: 8.3 },
          { at: wd('S09', 2, '补帧') - 0.1, src: 'media/clips/comfy-vfx.mp4', from: 14.3 },
          { at: wd('S09', 2, 'HDR') - 0.15, src: 'media/clips/comfy-vfx.mp4', from: 19.6 },
          { at: wd('S09', 2, '全在') - 0.05, src: 'media/clips/comfy-vfx.mp4', from: 23.2 },
        ]} />
        <TitleRow t={t} at={c(1)} n={1} text="NVIDIA × ComfyUI" keyWord="ComfyUI" />
        <PillRow t={t} items={[
          { text: '超分', at: wd('S09', 2, '超分') - 0.05 },
          { text: '补帧', at: wd('S09', 2, '补帧') - 0.05 },
          { text: '转 HDR', at: wd('S09', 2, 'HDR') - 0.1 },
          { text: '在你自己的显卡上跑', at: wd('S09', 2, '全在'), kind: 'tip' },
        ]} />
        <SourceTag t={t} at={starts[0]} out={starts[1] - 0.3} text="NVIDIA" />
      </div>}

      {/* ② Meta Muse Wonder：窗口退后，记忆卡做主角 */}
      {s2.on && <div style={s2.style}>
        <Clip src="media/clips/meta-ui.mp4" at={starts[1] - 0.25} until={starts[2] + 0.3} from={33} box={W9} radius={28} view={{ fx: 900, fy: 600, s: 1.15 }} style={{ background: '#eef1f3' }} />
        <WinFrost t={t} at={frost2} />
        <TitleRow t={t} at={c(3)} n={2} text="Meta Muse Wonder" keyWord="Muse Wonder" />
        {/* 记忆卡（居中） */}
        {t >= frost2 + 0.1 && (() => {
          const me = settle(t, frost2 + 0.1, 0.5);
          return <div style={{ ...abs(MC), borderRadius: 32, background: '#fff', boxShadow: '0 24px 44px rgba(0,0,0,0.16)', opacity: clamp(me * 3), transform: `translateY(${(1 - clamp(me)) * 40}px)`, zIndex: 40 }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 34, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
              <svg width={52} height={52} viewBox="0 0 24 24"><path d="M12 3 C7 3 4 6.5 4 10.5 C4 13 5.3 14.6 6.5 15.6 L6.5 20 L11 18 C11.3 18 11.7 18 12 18 C17 18 20 14.5 20 10.5 C20 6.5 17 3 12 3 Z" fill={S.accent} /></svg>
              <span style={{ ...textBase(56, 900), color: S.ink }}>记忆</span>
            </div>
            {[0, 1].map((i) => <div key={i} style={{ position: 'absolute', left: 44, right: 44 + i * 90, top: 134 + i * 40, height: 18, borderRadius: 9, background: '#e6e6eb' }} />)}
            {got && <div style={{ position: 'absolute', left: 44, right: 44, top: 210, height: 62, borderRadius: 31, background: S.dark, ...center, opacity: p(t, memAt + 1.15, memAt + 1.35) }}>
              <span style={{ ...textBase(32, 900), color: '#fff' }}>你之前说过的事</span>
            </div>}
          </div>;
        })()}
        {/* 旧消息气泡：从左侧飞进记忆卡 */}
        {t >= memAt && !got && (() => {
          const k = settle(t, memAt, 0.4);
          const w0 = textWidth('你之前说过的事', 40) * 1.03 + 70;
          const x = mix(MC.x - w0 - 70, MC.x + 44, fly), y = mix(MC.y + 120, MC.y + 210, fly), sc = mix(1, 0.8, fly);
          return <div style={{ position: 'absolute', left: x, top: y, height: 80, paddingInline: 35, borderRadius: 40, background: S.dark, boxShadow: S.capsuleShadow, ...center,
            transform: `scale(${sc}) translateX(${(1 - clamp(k)) * -60}px)`, transformOrigin: '0 0', opacity: clamp(k * 3), zIndex: 50 }}>
            <span style={{ ...textBase(40, 900), color: '#fff' }}>你之前说过的事</span>
          </div>;
        })()}
        <TipPill t={t} at={c(5) - 0.05} cx={MC.x + MC.w + 70 + tipW2 / 2} cy={MC.y + MC.h / 2} text="接着帮你办" keyWord="帮你办" mark="good" size={44} dark />
        <PillRow t={t} items={[{ text: '记性好', at: wd('S09', 4, '记性好') - 0.05 }]} />
        <SourceTag t={t} at={starts[1]} out={starts[2] - 0.3} text="Meta" />
      </div>}

      {/* ③ 微软 Decision-1 */}
      {s3.on && <div style={s3.style}>
        <Clip src="media/clips/decision1.mp4" at={starts[2] - 0.25} until={starts[3] + 0.3} from={1.5} freeze box={W9} radius={28} view={dv} style={{ background: '#fff' }}>
          <Spotlight rects={[{ x: r1a.x, y: r1a.y, w: r1b.x - r1a.x, h: r1b.y - r1a.y }]} amount={p(t, wd('S09', 7, 'Decision') + 0.45, wd('S09', 7, 'Decision') + 0.75)} dim={0.5} radius={12} pad={8} />
        </Clip>
        <TitleRow t={t} at={c(6)} n={3} text="微软 Decision-1" keyWord="Decision-1" />
        <PillRow t={t} items={[
          { text: '分类', at: wd('S09', 7, '分类') - 0.05 },
          { text: '分派', at: wd('S09', 7, '分派') - 0.05 },
          { text: '排优先级', at: wd('S09', 7, '排优先级') - 0.05 },
          { text: '几秒钟', at: c(8) + 0.05, kind: 'timer' },
        ]} />
        <SourceTag t={t} at={starts[2]} out={starts[3] - 0.3} text="Microsoft" />
      </div>}

      {/* ④ Illumina SpliceAI2：官方图铺满窗 → 窗内白毛玻璃 + DNA + 数字卡 */}
      {s4.on && <div style={s4.style}>
        <ImgCard src="media/stills/splice2.jpg" box={W9} radius={28} pos="50% 18%" shadow={S.shadow} />
        <WinFrost t={t} at={dnaAt - 0.1} amount={0.78} />
        <div style={{ position: 'absolute', inset: 0, zIndex: 40 }}>
          <Dna t={t} box={{ x: W9.x + 110, y: W9.y + 90, w: W9.w - 220, h: 280 }} at={dnaAt + 0.1} mutAt={wd('S09', 10, '基因突变') + 0.2} />
          <Label t={t} at={wd('S09', 10, '基因突变') + 0.45} x={W9.x + 110 + (W9.w - 220) * (13.5 / 22)} y={W9.y + 28} anchor="center" text="这个突变会不会出问题？" size={36} dark />
        </div>
        <div style={{ position: 'absolute', inset: 0, zIndex: 45 }}>
          <StatCard t={t} at={statAt} box={{ x: 960 - 310, y: W9.y + 420, w: 620, h: 230 }} value={17} unit="%" prefix="+" caption="疾病相关变异 · 公司自己的研究对比" />
        </div>
        <TitleRow t={t} at={c(9)} n={4} text="Illumina SpliceAI2" keyWord="SpliceAI2" />
        <SourceTag t={t} at={starts[3]} out={seg - 0.4} text="Illumina" />
      </div>}
    </div>

    <Sfx name="woosh" at={0.02} />
    <Sfx name="pop" at={0.55} />
    <Sfx name="whoosh-short" at={1.3} />
    <Sfx name="whoosh-short" at={starts[0] - 0.25} />
    <Sfx name="pop" at={wd('S09', 2, '超分') - 0.05} />
    <Sfx name="pop" at={wd('S09', 2, '补帧') - 0.05} />
    <Sfx name="pop" at={wd('S09', 2, 'HDR') - 0.1} />
    <Sfx name="pop" at={wd('S09', 2, '全在')} />
    <Sfx name="woosh" at={starts[1] - 0.25} />
    <Sfx name="pop" at={wd('S09', 4, '记性好') - 0.05} />
    <Sfx name="whoosh-short" at={memAt + 0.55} />
    <Sfx name="pop" at={c(5) - 0.05} />
    <Sfx name="woosh" at={starts[2] - 0.25} />
    <Sfx name="pop" at={wd('S09', 7, '分类') - 0.05} />
    <Sfx name="pop" at={wd('S09', 7, '分派') - 0.05} />
    <Sfx name="pop" at={wd('S09', 7, '排优先级') - 0.05} />
    <Sfx name="click" at={c(8) + 0.05} />
    <Sfx name="woosh" at={starts[3] - 0.25} />
    <Sfx name="slide" at={dnaAt} volume={0.4} />
    <Sfx name="pop" at={wd('S09', 10, '基因突变') + 0.2} />
    <Sfx name="pop" at={statAt} />
  </Frame>;
};
