// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S02 机器人① Reflex + SGS（30.5s）
// 动作来源：首帧 = INSERT 末帧大黑卡 → T12k ChapterFlip（00→01 翻页，章名上推，收成左上章节头）；
// c1–5 = 108 大播放窗（WIN，留出章节头）+ T09n 跳切 + Label；c3 = T14 数字落定（计时 0.0→1.0 秒）；c4 = 0.5 倍速 + 小标签依次弹出；
// c5 = T20j 三步胶囊逐个点亮；c6 = T05 卡片翻面换内容（窗口绕 Y 轴翻面）；c8 = T14 大号计数卡砸下；c9 = 窗口一分为二（T20l 分屏）；
// c10–13 = 难度条 + 三张杠铃卡依次落位（117 UseCard 勾叉 + 压暗 / 阴影抬起），滑块 quintic 落定。
// 交接：首 = INSERT_LAST_CARD；末 0.4s 内容沉出，只剩白底 + 章节头 1（+ 浅色角标）。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, Brand, Frame, Sfx, abs, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { BlackPill, Label, sinkStyle } from '../components/ep';
import { INSERT_LAST_CARD, SourceTag } from '../components/g4';
import { ChapterFlip, HeaderStay, MarkIcon, WIN, sinkK, slam, wd } from '../components/chap';
import { Seg, StepChain, srcOn, zv } from './A-common';

const HALF_L: Box = { x: 100, y: 250, w: 840, h: 473 };
const HALF_R: Box = { x: 980, y: 250, w: 840, h: 473 };
const WCX = WIN.x + WIN.w / 2, WCY = WIN.y + WIN.h / 2;

// 难度条
const BAR = { x: 300, y: 640, w: 1320, h: 22 };
const KARD_W = 300, KARD_H = 220;
const barX = (k: number) => BAR.x + BAR.w * k;

/** 杠铃示意（plates=每侧片数，0=空杆） */
function Barbell({ plates, w = 220 }: { plates: number[]; w?: number }) {
  const cy = 60;
  return <svg width={w} height={120} viewBox={`0 0 ${w} 120`}>
    <rect x={6} y={cy - 5} width={w - 12} height={10} rx={5} fill={S.dark} />
    {[-1, 1].map((side) => plates.map((h, i) => {
      const x = side < 0 ? 40 + i * 20 : w - 40 - i * 20 - 16;
      return <rect key={`${side}${i}`} x={x} y={cy - h / 2} width={16} height={h} rx={5} fill={S.dark} />;
    }))}
  </svg>;
}
function KettleCard({ t, at, cx, text, plates, mark, markAt, dimAt = 1e9, lift = 0 }: { t: number; at: number; cx: number; text: string; plates: number[]; mark: 'good' | 'bad'; markAt: number; dimAt?: number; lift?: number }) {
  if (t < at) return null;
  const e = settle(t, at, 0.55), dim = p(t, dimAt, dimAt + 0.2);
  const top = BAR.y - 40 - KARD_H;
  const box = { x: cx - KARD_W / 2, y: top, w: KARD_W, h: KARD_H };
  const tf = `translateY(${(1 - clamp(e)) * 70 - 18 * lift}px)`;
  return <>
    <div style={{ ...abs(box), background: '#fff', borderRadius: 28,
      boxShadow: lift > 0 ? `0 ${16 + 22 * lift}px ${25 + 25 * lift}px rgba(0,0,0,${0.13 + 0.1 * lift})` : S.shadow,
      opacity: clamp(e * 3) * mix(1, 0.45, dim), filter: dim > 0.01 ? `grayscale(${dim})` : undefined, transform: tf, zIndex: 20 }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 18, ...center }}><Barbell plates={plates} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 140, textAlign: 'center' }}><span style={{ ...textBase(54, 900), color: S.ink }}>{text}</span></div>
    </div>
    <div style={{ position: 'absolute', left: box.x + box.w - 38, top: box.y - 22, transform: tf, zIndex: 21 }}><MarkIcon mark={mark} r={30} t={t} at={markAt} /></div>
  </>;
}

export const S02: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S02', n);
  const END = segSec('S02');
  const FLIP = 0.7, TITLE = 1.1, COLLAPSE = c(1) - 0.35;
  const C1 = c(1), C2 = c(2), C3 = c(3), C4 = c(4), C5 = c(5), C6 = c(6), C7 = c(7), C8 = c(8), C9 = c(9), C10 = c(10), C11 = c(11), C12 = c(12), C13 = c(13);
  const FLIP_A = C6 - 0.05, FLIP_MID = FLIP_A + 0.25;
  const SINK_W = C10 - 0.05;

  // 窗口入场、翻面、分屏、沉出
  const winIn = settle(t, C1 - 0.02, 0.6);
  const fk = q(t, FLIP_A, FLIP_A + 0.5);
  const angle = fk < 0.5 ? fk * 180 : (fk - 1) * 180;
  const split = quintic(t, C9 - 0.05, C9 + 0.55);
  const leftBox: Box = { x: mix(WIN.x, HALF_L.x, split), y: mix(WIN.y, HALF_L.y, split), w: mix(WIN.w, HALF_L.w, split), h: mix(WIN.h, HALF_L.h, split) };
  const rIn = settle(t, C9 + 0.1, 0.6);
  const winOut = quintic(t, SINK_W, SINK_W + 0.42);
  const clipOn = t >= C1 - 0.02 && t < SINK_W + 0.42;
  const s0 = WIN.w / 1920;

  // c3 计时
  const T0 = wd('S02', 3, '一秒') - 0.55, T1 = wd('S02', 3, '之内');
  const tv = p(t, T0, T1) * 1.0;
  // c4 小标签
  const LEG = wd('S02', 4, '腿'), WAIST = wd('S02', 4, '腰'), HANDS = wd('S02', 4, '两只手');
  // c8 计数卡
  const ZERO = C8 + 0.05;
  // c10–13
  const BAR_IN = C10 + 0.2, COACH = wd('S02', 10, '健身教练') - 0.15;
  const HEAVY = wd('S02', 11, '两百斤'), EMPTY = wd('S02', 12, '空杆'), GOOD = wd('S02', 13, '刚好');
  const knob = quintic(t, C13 - 0.05, C13 + 0.4);
  const sinkE = sinkK(t, END);

  return <Frame brand={false}>
    {/* 首帧 = INSERT 末帧 */}
    <ChapterFlip t={t} ch={1} fromBox={INSERT_LAST_CARD} flipAt={FLIP} titleAt={TITLE} collapseAt={COLLAPSE} />
    {/* INSERT 末帧（带 Fred 人物的大黑卡）压在撑开的黑窗之上淡出：首帧 = INSERT 末帧，黑窗从这张卡里长出来 */}
    {t < 0.4 && <Img src={staticFile('media/insert-last.png')} style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, zIndex: 72, opacity: 1 - p(t, 0.04, 0.36) }} />}
    {t >= COLLAPSE + 0.5 && <HeaderStay t={t} ch={1} />}

    {/* 视频窗（c1–c9） */}
    {clipOn && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(winOut), zIndex: 10 }}>
      <div style={{ position: 'absolute', inset: 0, opacity: clamp(winIn * 3), transform: `translateY(${(1 - clamp(winIn)) * 140}px)` }}>
        <div style={{ position: 'absolute', inset: 0, transformOrigin: `${WCX}px ${WCY}px`, transform: `perspective(2600px) rotateY(${angle}deg)` }}>
          <Seg src="media/clips/reflex-teaser.mp4" at={C1 - 0.02} until={C2} from={6.0} box={WIN} />
          <Seg src="media/clips/reflex-5m.mp4" at={C2} until={C3} from={0.3} box={WIN} view={{ fx: 640, fy: 590, s: s0 * 1.6 }} />
          <Seg src="media/clips/reflex-teaser.mp4" at={C3} until={C4} from={16.0} box={WIN} />
          <Seg src="media/clips/reflex-5m.mp4" at={C4} until={C5} from={1.6} rate={0.5} box={WIN} view={{ fx: 600, fy: 650, s: s0 * 2.0 }} />
          <Seg src="media/clips/reflex-carry.mp4" at={C5} until={FLIP_MID} from={58.4} rate={1.15} box={WIN} view={zv(WIN, 1050, 620, 1.2)} />
          <Seg src="media/clips/sgs-hl.mp4" at={FLIP_MID} until={C7} from={56} box={WIN} />
          <Seg src="media/clips/sgs-hl.mp4" at={C7} until={C9} from={76} box={WIN} />
          {/* c8：窗内压暗 + 计数卡 */}
          {t >= ZERO && t < C9 + 0.1 && <div style={{ ...abs(WIN), borderRadius: 24, background: '#000', opacity: 0.42 * p(t, ZERO, ZERO + 0.3) * (1 - q(t, C9 - 0.15, C9 + 0.1)), zIndex: 3 }} />}
        </div>
        <Seg src="media/clips/sgs-nut.mp4" at={C9} until={SINK_W + 0.45} from={9} box={leftBox} />
        {t >= C9 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(rIn * 3), transform: `translateX(${(1 - clamp(rIn)) * 260}px)` }}>
          <Seg src="media/clips/sgs-gear.mp4" at={C9} until={SINK_W + 0.45} from={3} box={HALF_R} />
        </div>}

        {/* 窗上标签 */}
        <Label t={t} at={C1 + 0.3} out={C5 - 0.12} x={WIN.x + 36} y={WIN.y + 32} text="Reflex · 华盛顿大学团队" size={44} dark />
        {/* c3：机载摄像头 + 计时 */}
        <Label t={t} at={C3 + 0.2} out={C4 - 0.1} x={1462} y={410} text="机载摄像头" size={40} dark anchor="center" />
        {t >= T0 - 0.2 && t < C4 + 0.2 && (() => {
          const e = settle(t, T0 - 0.2, 0.5), o = q(t, C4 - 0.1, C4 + 0.15);
          return <div style={{ ...abs({ x: 1462 - 170, y: 505, w: 340, h: 230 }), background: '#fff', borderRadius: 28, boxShadow: S.shadow, zIndex: 30,
            opacity: clamp(e * 3) * (1 - o), transform: `translateY(${(1 - clamp(e)) * 40}px)` }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 24, ...center, gap: 10, alignItems: 'baseline' }}>
              <span style={{ ...textBase(120, 900), color: tv >= 1 ? S.accent : S.ink, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{tv.toFixed(1)}</span>
              <span style={{ ...textBase(48, 900), color: S.ink }}>秒</span>
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 22, textAlign: 'center', ...textBase(32, 600), color: S.muted }}>看到 → 接住</div>
          </div>;
        })()}
        {/* c4：腿 / 腰 / 双手 */}
        <Label t={t} at={LEG} out={C5 - 0.1} x={770} y={760} text="腿" size={52} dark anchor="right" />
        <Label t={t} at={WAIST} out={C5 - 0.1} x={770} y={560} text="腰" size={52} dark anchor="right" />
        <Label t={t} at={HANDS} out={C5 - 0.1} x={1130} y={380} text="双手" size={52} dark />
        {/* c5：接 → 搬 → 交给人 */}
        <StepChain t={t} at={C5 + 0.05} out={C6 - 0.15} cx={WCX} cy={WIN.y + 76} items={['接', '搬', '交给人']} lit={[C5 + 0.15, wd('S02', 5, '搬着走'), wd('S02', 5, '交到')]} />
        {/* c6–c8：SGS / 仿真 */}
        <Label t={t} at={FLIP_MID + 0.2} out={C9 - 0.15} x={WIN.x + 36} y={WIN.y + 32} text="SGS" size={56} dark />
        <Label t={t} at={C7 + 0.05} out={C9 - 0.15} x={WIN.x + WIN.w - 36} y={WIN.y + 32} text="仿真" size={48} anchor="right" />
        {t >= ZERO && t < C9 + 0.2 && (() => {
          const sl = slam(t, ZERO, 0.28, 1.6), o = q(t, C9 - 0.15, C9 + 0.1);
          return <div style={{ ...abs({ x: WCX - 330, y: WCY - 190, w: 660, h: 380 }), background: '#fff', borderRadius: 36, boxShadow: S.capsuleShadow, zIndex: 40,
            transform: `scale(${sl.s * mix(1, 0.85, o)})`, opacity: sl.o * (1 - o) }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 34, textAlign: 'center', ...textBase(56, 900), color: S.ink }}>真实示范</div>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 110, ...center, gap: 18, alignItems: 'baseline' }}>
              <span style={{ ...textBase(210, 900), color: S.accent, lineHeight: 1 }}>0</span>
              <span style={{ ...textBase(76, 900), color: S.ink }}>次</span>
            </div>
          </div>;
        })()}
        {/* c9：真机两窗 */}
        <Label t={t} at={C9 + 0.45} out={SINK_W} x={HALF_L.x + HALF_L.w / 2} y={HALF_L.y + HALF_L.h + 26} text="真机 · 拧螺母" size={48} dark anchor="center" />
        <Label t={t} at={Math.max(C9 + 0.75, wd('S02', 9, '装齿轮'))} out={SINK_W} x={HALF_R.x + HALF_R.w / 2} y={HALF_R.y + HALF_R.h + 26} text="真机 · 装齿轮" size={48} dark anchor="center" />
      </div>
    </div>}
    {srcOn(t, C1, FLIP_MID) && <SourceTag t={t} at={-1} text="Reflex 论文演示" />}
    {srcOn(t, FLIP_MID, SINK_W + 0.2) && <SourceTag t={t} at={-1} text="SGS 论文演示" />}

    {/* c10–13：健身教练类比 */}
    {t >= C10 && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(sinkE), zIndex: 12 }}>
      <BlackPill t={t} cx={960} cy={250} text="像健身教练带你" keyWord="健身教练" size={84} at={COACH} />
      {t >= BAR_IN && (() => {
        const e = p(t, BAR_IN, BAR_IN + 0.55), lab = p(t, BAR_IN + 0.25, BAR_IN + 0.55);
        return <>
          <div style={{ ...abs({ x: BAR.x, y: BAR.y, w: BAR.w * e, h: BAR.h }), borderRadius: BAR.h / 2, background: '#ececf0', boxShadow: 'inset 0 2px 4px #0001' }} />
          <div style={{ position: 'absolute', left: BAR.x, top: BAR.y + 44, opacity: lab, ...textBase(42, 900), color: S.muted }}>太简单</div>
          <div style={{ position: 'absolute', left: BAR.x + BAR.w - textWidth('太难', 42) * 1.03, top: BAR.y + 44, opacity: lab, ...textBase(42, 900), color: S.muted }}>太难</div>
        </>;
      })()}
      <KettleCard t={t} at={C11 + 0.05} cx={barX(1) - KARD_W / 2} text="200 斤" plates={[104, 92, 80]} mark="bad" markAt={HEAVY + 0.25} dimAt={HEAVY + 0.35} />
      <KettleCard t={t} at={C12 + 0.05} cx={barX(0) + KARD_W / 2} text="空杆" plates={[]} mark="bad" markAt={EMPTY + 0.15} dimAt={EMPTY + 0.25} />
      {t >= C13 - 0.05 && <div style={{ position: 'absolute', left: mix(960 - 34, barX(0.62) - 34, knob), top: BAR.y + BAR.h / 2 - 34, width: 68, height: 68, borderRadius: 34,
        background: S.dark, boxShadow: S.capsuleShadow, opacity: clamp((t - C13 + 0.05) / 0.12), zIndex: 22 }} />}
      <KettleCard t={t} at={GOOD} cx={barX(0.62)} text="刚好够难" plates={[78, 66]} mark="good" markAt={GOOD + 0.4} lift={p(t, GOOD + 0.1, GOOD + 0.4)} />
    </div>}

    {(t < COLLAPSE + 0.1) && <Brand dark />}
    {t >= SINK_W + 0.3 && <Brand />}

    <Sfx name="woosh" at={0.02} volume={0.45} />
    <Sfx name="pop" at={FLIP} volume={0.35} />
    <Sfx name="slide" at={COLLAPSE} volume={0.35} />
    <Sfx name="whoosh-short" at={C1} volume={0.4} />
    <Sfx name="whoosh-short" at={C2} volume={0.3} />
    <Sfx name="whoosh-short" at={C3} volume={0.3} />
    <Sfx name="scroll" at={T0} volume={0.3} />
    <Sfx name="whoosh-short" at={C4} volume={0.3} />
    {[LEG, WAIST, HANDS].map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.32} />)}
    <Sfx name="pop" at={wd('S02', 5, '搬着走')} volume={0.32} />
    <Sfx name="pop" at={wd('S02', 5, '交到')} volume={0.32} />
    <Sfx name="woosh" at={FLIP_A} volume={0.45} />
    <Sfx name="pop" at={C7 + 0.05} volume={0.35} />
    <Sfx name="pop" at={ZERO} volume={0.55} />
    <Sfx name="slide" at={C9} volume={0.4} />
    <Sfx name="slide" at={SINK_W} volume={0.35} />
    <Sfx name="pop" at={COACH} volume={0.45} />
    <Sfx name="whoosh-short" at={BAR_IN} volume={0.3} />
    <Sfx name="pop" at={C11 + 0.05} volume={0.4} />
    <Sfx name="pop" at={C12 + 0.05} volume={0.4} />
    <Sfx name="slide" at={C13 - 0.05} volume={0.35} />
    <Sfx name="pop" at={GOOD} volume={0.45} />
  </Frame>;
};
