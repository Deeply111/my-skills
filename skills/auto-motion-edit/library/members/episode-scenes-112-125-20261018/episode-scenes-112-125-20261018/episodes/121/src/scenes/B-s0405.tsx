// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// B 组：S04（Gemini 4：从 120 期实测接到机器人）、S05（投沙包 + 机器狗 + 观点 + 工作代理）。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle } from '../kit/theme';
import { Box, Brand, ClickRing, Frame, Sfx, Spotlight, abs, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { BlackPill, Label, sinkStyle } from '../components/ep';
import { SourceTag } from '../components/g4';
import { ChapterCube, Clip, ClipSchedule, HeaderStay, ImgCard, MarkPill, WIN, moveBox, sinkK, wd } from '../components/chap';
import { so, Arrow, Dots, LogoLabel, RoundPill, Stamp, StepBar, stepBarW, toLocal, vk, vkAt } from './B-parts';

const HOME = 'media/clips/y01-home-gemini.mp4';
const REB = 'media/clips/y06-rebuild.mp4';
const CORN = 'media/clips/g4-cornhole.mp4';
const SPOT = 'media/clips/g4-spot.mp4';
const WORK = 'media/clips/g-work.mp4';

// ---------- S04 → S05 接缝（组内自定，两侧共用）----------
/** 投沙包窗口：S04 末几何 = S05 首几何（留出左上章节头和顶部四步条） */
export const CORN_BOX: Box = { x: 120, y: 170, w: 1300, h: 731.25 };
/** S04 里 cornhole 窗进场时刻（段内秒）与起播片段秒 */
const S04_CORN_AT = () => cue('S04', 9) + 0.6;
const S04_CORN_FROM = 21.0;
/** S05 首帧接着播的片段秒（= S04 末帧那一格） */
const CORN_HANDOFF_FROM = () => S04_CORN_FROM + (segSec('S04') - S04_CORN_AT());

// y06-rebuild 片段内时刻（抽帧核对）：3.6 起一张长截图；18–30 六轮对比（每轮约 2s）；32.5 原页 / 复刻并排（similarity 0.982）
const REB_TALL = 3.6, REB_R1 = 18.0, REB_SIDE = 32.5, REB_RATE = 4.2;

// ================= S04 =================
// 动作来源：T01f 黑胶囊；T12m 方块翻面（ChapterCube 01→02）；ImgCard 官方头图落定 + 盖章 slam（T01f）；
// 108 大播放窗 + viewAt 推近（117 PageView 相机）；117 UseCard 勾叉胶囊（MarkPill，旧的压暗）；T09n 跳切 + 120 S06 轮次胶囊（T14）；
// 景深交换（旧窗缩成左侧小卡，新窗从右压上）+ 箭头对应；cornhole 窗长到 S05 首帧几何。
export const S04: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S04', n);
  const T = segSec('S04');
  const cubeAt = wd('S04', 1, 'Gemini') - 0.5, back = cubeAt + 1.6;

  // 头图
  const HB: Box = { x: 400, y: 175, w: 1120, h: 630 };
  const hIn = settle(t, back - 0.05, 0.6), hOut = quintic(t, c(3) - 0.1, c(3) + 0.35);
  const stampAt = wd('S04', 2, '正式') - 0.1;

  // 主窗：home → rebuild
  const WH: Box = { x: 150, y: 185, w: 1100, h: 618.75 };
  const wIn = settle(t, c(3), 0.6);
  const grow = quintic(t, c(7) - 0.05, c(7) + 0.5);
  const roundsAt = c(8) + 0.05, sideAt = roundsAt + (30 - REB_R1) / REB_RATE;
  const SL: Box = { x: 100, y: 345, w: 600, h: 337.5 };
  const toSmall = quintic(t, c(9) + 0.6, c(9) + 1.15);
  const leave = quintic(t, c(10) + 1.2, c(10) + 1.65);
  let mBox = moveBox(WH, WIN, grow);
  mBox = moveBox(mBox, SL, toSmall);
  mBox = { ...mBox, x: mBox.x - leave * 900, y: mBox.y + (1 - clamp(wIn)) * 900 };
  const mView = vk(mBox, vkAt(t, { fx: 960, fy: 540, k: 1 }, [
    { t: c(4) + 0.1, to: { fx: 1300, fy: 640, k: 2.2 } },
    { t: c(5) + 0.05, to: { fx: 960, fy: 540, k: 1 } },
    { t: c(7) + 0.05, to: { fx: 960, fy: 545, k: 1.25 } },
    { t: roundsAt - 0.02, to: { fx: 960, fy: 540, k: 1 }, dur: 0.3 },
  ]));
  const round = Math.max(1, Math.min(6, Math.floor((t - roundsAt) * REB_RATE / 2) + 1));

  // cornhole 窗：从右压上 → 长到 CORN_BOX
  const CR: Box = { x: 860, y: 255, w: 960, h: 540 };
  const cIn = quintic(t, S04_CORN_AT(), S04_CORN_AT() + 0.55);
  const cGrow = quintic(t, c(10) + 1.25, c(10) + 1.85);
  const cBox = moveBox({ ...CR, x: mix(1980, CR.x, cIn) }, CORN_BOX, cGrow);

  const markDim = quintic(t, cue('S04', 6) + 0.3, cue('S04', 6) + 0.8);
  const videoMain = t > c(3) + 0.3;
  return <Frame brand={false}>
    <ChapterCube t={t} prev={1} now={2} at={cubeAt} back={back} />
    <Sfx name="woosh" at={cubeAt + 0.6} />
    <Sfx name="pop" at={back + 0.4} volume={0.4} />

    <BlackPill t={t} cx={960} cy={470} text="AI 自己搭练习场" keyWord="练习场" size={100} at={0.12} out={cubeAt - 0.3} />
    <Sfx name="pop" at={0.12} />

    {/* 官方头图 + 10.13 正式开放 */}
    {hIn > 0 && hOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(hIn * 3) * so(hOut), transform: `translateY(${(1 - clamp(hIn)) * 90 + hOut * hOut * 900}px) scale(${mix(1, 0.9, hOut)})`, transformOrigin: '960px 490px' }}>
      <ImgCard src="media/stills/g4-header.png" box={HB} />
      <Img src={staticFile('media/logo-gemini-wordmark.png')} style={{ position: 'absolute', left: HB.x + 50, top: HB.y + 44, height: 70, objectFit: 'contain', filter: 'brightness(0) invert(1)' }} />
      <Stamp t={t} at={stampAt} cx={HB.x + HB.w - 230} cy={HB.y + HB.h - 30} text="10.13 正式开放" keyWord="正式开放" size={60} />
    </div>}
    <Sfx name="whoosh-short" at={back - 0.05} />
    <Sfx name="pop" at={stampAt} />

    {/* 主窗：之前的实测 → 照图复刻 */}
    {wIn > 0 && leave < 1 && <ClipSchedule box={mBox} view={mView} end={T + 0.1} cuts={[
      { at: c(3), src: HOME, from: 1.5 },
      { at: c(7), src: REB, from: REB_TALL },
      { at: roundsAt, src: REB, from: REB_R1, rate: REB_RATE },
      { at: sideAt, src: REB, from: REB_SIDE },
    ]} />}
    <Label t={t} at={c(3) + 0.35} out={c(7) - 0.1} x={WH.x + 24} y={WH.y - 34} text="我之前的实测" size={34} dark />
    <Label t={t} at={c(4) + 0.45} out={c(5)} x={WH.x + WH.w / 2} y={WH.y + WH.h - 110} text="密密麻麻" size={46} dark anchor="center" />
    <div style={{ position: 'absolute', inset: 0, opacity: mix(1, 0.4, markDim), filter: markDim > 0.01 ? `grayscale(${markDim})` : undefined, zIndex: 70 }}>
      <MarkPill t={t} at={wd('S04', 3, '前端')} out={c(7) - 0.1} cx={1560} cy={400} mark="bad" text="前端：没有更强" size={44} />
    </div>
    <MarkPill t={t} at={cue('S04', 6) + 0.3} out={c(7) - 0.1} cx={1560} cy={560} mark="good" text="给明确参照：做得到" size={42} />
    <Sfx name="whoosh-short" at={c(3)} />
    <Sfx name="woosh" at={c(4) + 0.1} />
    <Sfx name="pop" at={wd('S04', 3, '前端')} />
    <Sfx name="pop" at={cue('S04', 6) + 0.3} />
    <Sfx name="slide" at={c(7) - 0.05} />

    <Label t={t} at={c(7) + 0.3} out={roundsAt} x={960} y={WIN.y + 30} text="给它一张网页截图" size={44} dark anchor="center" />
    {t > roundsAt && t < sideAt && <RoundPill t={t} at={roundsAt} out={sideAt - 0.05} cx={WIN.x + WIN.w - 240} cy={WIN.y + 90} round={round} />}
    <Label t={t} at={sideAt + 0.08} out={c(9) + 0.55} x={960} y={WIN.y + 30} text="一轮轮对比，改到几乎一样" size={44} dark anchor="center" />
    <Sfx name="whoosh-short" at={roundsAt} />
    <Sfx name="pop" at={sideAt + 0.08} />

    {/* 照着网页改 → 照着动作练 */}
    <Label t={t} at={c(9) + 1.0} out={c(10) + 1.15} x={SL.x + SL.w / 2} y={SL.y - 100} text="照着网页改" size={42} dark anchor="center" />
    <Label t={t} at={c(9) + 1.15} out={c(10) + 1.15} x={CR.x + CR.w / 2} y={CR.y - 100} text="照着动作练" size={42} dark anchor="center" />
    <Arrow x0={SL.x + SL.w + 22} x1={CR.x - 22} y={SL.y + SL.h / 2} k={p(t, c(9) + 1.1, c(9) + 1.5) * (1 - q(t, c(10) + 1.1, c(10) + 1.3))} />
    {cIn > 0 && <Clip src={CORN} at={S04_CORN_AT()} until={T + 0.1} from={S04_CORN_FROM} box={cBox} />}
    <Sfx name="woosh" at={c(9) + 0.6} />
    <Sfx name="slide" at={c(10) + 1.2} />

    {videoMain ? null : <Brand />}
    <SourceTag t={t} at={c(3) + 0.3} out={c(7) - 0.1} text="YouTube · Peter Yang" />
    <SourceTag t={t} at={c(7) + 0.2} out={c(9) + 0.5} text="YouTube · Prompt Engineering" />
    <SourceTag t={t} at={c(9) + 0.9} text="Google DeepMind" />
  </Frame>;
};

// ================= S05 =================
// 动作来源：首帧接 S04 末 cornhole 窗（同一几何、同一片段时刻续播）；117 S12 段标题胶囊横排点亮（四步条，全段一次）+ T09n 跳切；
// T14 计数点逐个点亮（七连中，第 7 个 ding keep）；108 大播放窗换位；117 UseCard 对比两栏（全片唯一，左卡压暗、右卡抬起，逐张加入整组居中）；
// T01f 黑胶囊；INT02 蒙版聚焦（Spotlight）+ 光标点击环；119 ModelChip（claude-mark 胶囊）。
const STEPS = ['看人扔', '搭仿真', '试了再调', '连中 7 个'];
export const S05: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S05', n);
  const T = segSec('S05');
  const potAt = wd('S05', 6, '罐子') - 0.3;

  // 投沙包 / 机器狗窗
  // 开头 0.6s 从 S04 末态（CORN_BOX，偏左）移到水平居中；c4“连中七个”时左移给右侧七个点让位；c5 回到居中（机器狗）
  const C5: Box = { x: 310, y: 170, w: 1300, h: 731.25 };
  const DOT_R = 32, DOT_GAP = 72;
  const CL: Box = { ...C5, x: (1920 - (C5.w + DOT_GAP + DOT_R * 2)) / 2 };
  const toCenter = quintic(t, 0, 0.6), toLeft = quintic(t, c(4) - 0.05, c(4) + 0.55);
  const toC5 = quintic(t, c(5) - 0.05, c(5) + 0.5);
  const vOut = quintic(t, c(7) - 0.05, c(7) + 0.45);
  const vBox = moveBox(moveBox(moveBox(CORN_BOX, C5, toCenter), CL, toLeft), C5, toC5);

  // 七连中
  const dotLit = Array.from({ length: 7 }, (_, i) => c(4) + 0.25 + i * 0.36);
  const dotX = CL.x + CL.w + DOT_GAP + DOT_R, dotCY = C5.y + C5.h / 2;
  const dots = dotLit.map((_, i) => ({ x: dotX + (1 - toLeft) * 120, y: dotCY + (i - 3) * 92 }));

  // 两栏
  const CW = 720, CH = 520, CY = 190;
  const lIn = settle(t, c(8) + 0.05, 0.55), rIn = settle(t, c(9) + 0.05, 0.55);
  const shift = quintic(t, c(9) - 0.05, c(9) + 0.5);
  const cardsOut = quintic(t, c(11) - 0.05, c(11) + 0.4);
  const LB: Box = { x: mix(600, 220, shift), y: CY + (1 - clamp(lIn)) * 80, w: CW, h: CH };
  const RB: Box = { x: 980, y: CY + (1 - clamp(rIn)) * 80, w: CW, h: CH };
  const lDim = quintic(t, c(9) + 0.3, c(9) + 0.8);
  const rLift = quintic(t, c(10), c(10) + 0.45);
  const ITEMS = [{ s: '看懂动作', at: wd('S05', 9, '看懂') }, { s: '自己搭场地', at: wd('S05', 9, '自己搭') }, { s: '自己练会', at: c(10) + 0.05 }];

  // 工作代理窗
  const W12: Box = { x: 120, y: 175, w: 1200, h: 675 };
  const WM: Box = WIN;
  const gIn = settle(t, c(12) + 0.02, 0.55);
  const toWM = quintic(t, c(14) - 0.05, c(14) + 0.5);
  const gBox0 = moveBox(W12, WM, toWM);
  const gBox = { ...gBox0, y: gBox0.y + (1 - clamp(gIn)) * 900 };
  const gV = vk(gBox, vkAt(t, { fx: 960, fy: 540, k: 1 }, [{ t: c(15) + 0.05, to: { fx: 1050, fy: 680, k: 1.75 } }]));
  const claudeRows = toLocal(gBox, gV, { x: 790, y: 735, w: 535, h: 175 });
  const tip = toLocal(gBox, gV, { x: 1293, y: 818, w: 0, h: 0 });
  const clickAt = c(15) + 0.62;
  const sink = sinkK(t, T, 0.4);

  const videoMain = t < c(7) + 0.3 || (t > c(12) + 0.3);
  const barW = stepBarW(STEPS);
  return <Frame brand={false}>
    <HeaderStay t={t} ch={2} />
    <div style={sinkStyle(sink)}>
      {/* 投沙包 → 机器狗 */}
      {vOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: so(vOut), transform: `translateY(${vOut * vOut * 900}px) scale(${mix(1, 0.92, vOut)})`, transformOrigin: '960px 540px' }}>
        <ClipSchedule box={vBox} end={c(7) + 0.5} cuts={[
          { at: 0, src: CORN, from: CORN_HANDOFF_FROM() },
          { at: c(1), src: CORN, from: 53.0 },
          { at: c(2), src: CORN, from: 46.0 },
          { at: c(3), src: CORN, from: 67.0 },
          { at: c(4), src: CORN, from: 79.6 },
          { at: c(4) + 1.3, src: CORN, from: 83.0 },
          { at: c(5), src: SPOT, from: 27.0 },
          { at: c(6) - 0.1, src: SPOT, from: 45.3 },
          { at: potAt, src: SPOT, from: 59.8 },
        ]} />
        <Label t={t} at={0.25} out={c(1) - 0.15} x={vBox.x + vBox.w / 2} y={CORN_BOX.y + CORN_BOX.h - 116} text="Gemini 4 教人形机器人投沙包" size={44} dark anchor="center" />
        <Label t={t} at={c(5) + 0.35} out={c(6) - 0.1} x={960} y={C5.y + C5.h - 116} text="先在仿真里练" size={46} dark anchor="center" />
        <Label t={t} at={c(6) + 0.15} out={c(7) - 0.1} x={960} y={C5.y + C5.h - 116} text="先仿真练 → 再踩踏板丢罐" size={46} dark anchor="center" />
      </div>}
      <StepBar t={t} x0={Math.max(450, vBox.x + vBox.w / 2 - barW / 2)} y={56} steps={STEPS} lit={[c(1), c(2), c(3), c(4)]} appear={c(1) - 0.2} out={c(5) - 0.1} />
      <Dots t={t} pts={dots} r={DOT_R} litAt={dotLit} appear={c(4) + 0.1} out={c(5) - 0.1} lastAccent />
      {[c(1), c(2), c(3)].map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.4} />)}
      <Sfx name="whoosh-short" at={c(4)} />
      {dotLit.slice(0, 6).map((a, i) => <Sfx key={`d${i}`} name="pop" at={a} volume={0.25} />)}
      <Sfx name="ding" keep at={dotLit[6]} />
      <Sfx name="woosh" at={c(5) - 0.05} />
      <Sfx name="slide" at={c(7) - 0.05} />

      {/* 观点：两栏对比（全片唯一） */}
      <BlackPill t={t} cx={960} cy={470} text="最值得看的是？" keyWord="最值得看" size={92} at={c(7) + 0.35} out={c(8) - 0.25} />
      <Sfx name="pop" at={c(7) + 0.35} />
      {lIn > 0 && cardsOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: so(cardsOut), transform: `translateY(${cardsOut * cardsOut * 900}px)` }}>
        <div style={{ position: 'absolute', inset: 0, opacity: clamp(lIn * 3) * mix(1, 0.5, lDim), filter: lDim > 0.01 ? `grayscale(${lDim})` : undefined,
          transform: `scale(${mix(1, 0.95, lDim)})`, transformOrigin: `${LB.x + CW / 2}px ${LB.y + CH / 2}px` }}>
          <div style={{ ...abs(LB), background: '#fff', borderRadius: 30, boxShadow: S.shadow }} />
          <Clip freeze src={HOME} at={c(8)} until={T + 0.1} from={4} box={{ x: LB.x + 30, y: LB.y + 30, w: CW - 60, h: (CW - 60) * 9 / 16 }} radius={16} />
          <div style={{ position: 'absolute', left: LB.x, width: CW, top: LB.y + 432, textAlign: 'center', ...textBase(50, 900), color: S.ink }}>帮你写好看的页面</div>
        </div>
        {rIn > 0 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(rIn * 3), transform: `translateY(${-rLift * 26}px) scale(${mix(1, 1.04, rLift)})`, transformOrigin: `${RB.x + CW / 2}px ${RB.y + CH / 2}px` }}>
          <div style={{ ...abs(RB), background: '#fff', borderRadius: 30, boxShadow: `0 ${16 + 18 * rLift}px ${25 + 25 * rLift}px rgba(0,0,0,${0.13 + 0.1 * rLift})` }} />
          <Clip freeze src={CORN} at={c(9)} until={T + 0.1} from={84.2} box={{ x: RB.x + 30, y: RB.y + 30, w: CW - 60, h: (CW - 60) * 9 / 16 }} radius={16} />
          <div style={{ position: 'absolute', left: RB.x, width: CW, top: RB.y + 436, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12 }}>
            {ITEMS.map((it, i) => { const on = p(t, it.at, it.at + 0.3); return <React.Fragment key={i}>
              {i > 0 && <span style={{ ...textBase(36, 900), color: on > 0.5 ? S.ink : '#d4d4d9' }}>→</span>}
              <span style={{ ...textBase(40, 900), color: on > 0.5 ? (i === 2 ? S.accent : S.ink) : '#d4d4d9', transform: `translateY(${(1 - on) * 8}px)`, display: 'inline-block' }}>{it.s}</span>
            </React.Fragment>; })}
          </div>
        </div>}
      </div>}
      <Sfx name="whoosh-short" at={c(8) + 0.05} />
      <Sfx name="slide" at={c(9) - 0.05} />
      {ITEMS.map((it, i) => <Sfx key={`i${i}`} name="pop" at={it.at} volume={0.35} />)}

      {/* 顺便一个细节：Gemini 工作代理，模型菜单里能选 Claude */}
      <BlackPill t={t} cx={960} cy={470} text="顺便说个细节" size={92} at={c(11) + 0.3} out={c(12) - 0.2} />
      <Sfx name="pop" at={c(11) + 0.3} />
      {gIn > 0 && <>
        <ClipSchedule box={gBox} view={gV} end={T + 0.1} cuts={[
          { at: c(12), src: WORK, from: 21.0 },
          { at: c(13), src: WORK, from: 31.5 },
          { at: wd('S05', 13, '查资料'), src: WORK, from: 35.0 },
          { at: wd('S05', 13, '几个代理'), src: WORK, from: 45.5 },
          { at: c(14), src: WORK, from: 77.2 },
          { at: c(15) + 0.25, src: WORK, from: 79.45, freeze: true },
        ]} />
        {t > c(15) + 0.3 && <div style={{ ...abs(gBox), borderRadius: 24, overflow: 'hidden', zIndex: 5 }}>
          <Spotlight rects={[claudeRows]} amount={p(t, c(15) + 0.4, c(15) + 0.75)} radius={18} />
        </div>}
        <ClickRing x={gBox.x + tip.x} y={gBox.y + tip.y} t={t} at={clickAt} />
      </>}
      <Label t={t} at={c(12) + 0.35} out={c(14) - 0.1} x={1585} y={196} text="Gemini 工作代理" size={40} anchor="center" />
      <BlackPill t={t} cx={1585} cy={380} text="写文档" size={56} at={wd('S05', 13, '写文档')} out={c(14) - 0.1} />
      <BlackPill t={t} cx={1585} cy={530} text="查资料" size={56} at={wd('S05', 13, '查资料')} out={c(14) - 0.1} />
      <BlackPill t={t} cx={1585} cy={680} text="多个代理一起干" keyWord="多个代理" size={50} at={wd('S05', 13, '几个代理')} out={c(14) - 0.1} />
      <LogoLabel t={t} at={c(15) + 0.55} cx={960} cy={WM.y + 90} logo="media/claude-mark.png" text="可以直接选 Claude" keyWord="Claude" size={48} />
      <Sfx name="whoosh-short" at={c(12) + 0.02} />
      <Sfx name="pop" at={wd('S05', 13, '写文档')} volume={0.4} />
      <Sfx name="pop" at={wd('S05', 13, '查资料')} volume={0.4} />
      <Sfx name="pop" at={wd('S05', 13, '几个代理')} volume={0.4} />
      <Sfx name="slide" at={c(14) - 0.05} />
      <Sfx name="woosh" at={c(15) + 0.05} />
      <Sfx name="click" at={clickAt} />
    </div>
    {videoMain ? null : <Brand />}
    <SourceTag t={t} at={0} out={c(7)} text="Google DeepMind" />
    <SourceTag t={t} at={c(12) + 0.2} out={T - 0.4} text="Google" />
  </Frame>;
};

