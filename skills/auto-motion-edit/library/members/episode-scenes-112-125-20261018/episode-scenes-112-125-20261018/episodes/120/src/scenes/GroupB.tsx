// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// B 组：S04（第二块 游戏）、S05（进步：能直接打开）；S06、S07 在 B-s0607.tsx。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth, typed } from '../kit/theme';
import { Box, Brand, Frame, MacWindow, Sfx, abs, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { BlackPill, Check, Label, sinkStyle } from '../components/ep';
import { MiniKeys } from '../components/ckit';
import { BIG, ModelChip, SourceTag, VerdictChip } from '../components/g4';
import { Clip, ClipSchedule, CubeBar, HeaderStay, MarkPill, PromptCard, RED, headerCenter, moveBox, promptH, sinkK } from './B-parts';
export { S06, S07 } from './B-s0607';

const SF_G = 'media/clips/y01-starfox-gemini.mp4';
const SF_O = 'media/clips/y01-starfox-opus.mp4';
const PLANE = 'media/clips/y05-plane-gemini.mp4';
const MUSIC = 'media/clips/y02-music.mp4';
// 片段内时刻（对照 clips.json moments / 联系表）
const SF_PLAY = 8.0;        // 星际火狐 Gemini：标题页之后开始实机
const SF_V = 12.6;          // 按 V：第一人称
const SF_B = 22.3;          // 按 B：召唤战舰（青色炮环）
const SF_O_PLAY = 2.0;      // Opus 版实机
const PLANE_STUCK = 20.4;   // 飞机游戏：卡住的那一帧（S04 末 = S05 首）

// ================= S04 第二块：游戏 =================
// 动作来源：T12m 方块翻面（左上标题长成方块 01 前端 → 翻成 02 游戏 → 收回左上）；108 大播放窗 + T09n 跳切；T09m 键帽（MiniKeys）；
// 117 UseCard 勾叉胶囊；INT03 提示词框打字发送（左右两框对比，右框不断加行）；“卡住”用片段定格 + 红色标签。
export const S04: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S04', n);
  const T = segSec('S04');

  // —— 章节方块 ——
  const h1 = headerCenter(1), h2 = headerCenter(2);
  const inK = quintic(t, 0.02, 0.55), outK = quintic(t, c(1) - 0.05, c(1) + 0.45);
  const turn = q(t, 0.62, 1.24);
  const cubeS = mix(mix(92 / 250, 1, inK), 92 / 250, outK);
  const cubeX = mix(mix(h1.x, 960, inK), h2.x, outK), cubeY = mix(mix(h1.y, 470, inK), h2.y, outK);
  const cubeOp = clamp(t / 0.08) * (1 - p(t, c(1) + 0.38, c(1) + 0.5));
  const hdr2 = p(t, c(1) + 0.36, c(1) + 0.48);

  // —— 主窗口 ——
  const winIn = settle(t, c(1) + 0.1, 0.6);
  const L: Box = { x: 80, y: 210, w: 1060, h: 596.25 };
  const R: Box = { x: 1190, y: 300, w: 650, h: 365.6 };
  const side = quintic(t, c(3) - 0.05, c(3) + 0.55) * (1 - quintic(t, c(4), c(4) + 0.6));
  const shrink = quintic(t, c(6) - 0.05, c(6) + 0.55);
  const TOP: Box = { x: 510, y: 130, w: 900, h: 506.25 };
  let gBox = moveBox(BIG, L, side);
  gBox = moveBox(gBox, TOP, shrink);
  gBox = { ...gBox, y: gBox.y + (1 - clamp(winIn)) * 900 };
  const crowd = quintic(t, c(3) + 0.9, c(3) + 1.5) * (1 - quintic(t, c(4) - 0.1, c(4) + 0.4));
  const gView = crowd > 0 ? { fx: mix(960, 760, crowd), fy: mix(540, 250, crowd), s: mix(gBox.w / 1920, gBox.w / 1920 * 1.7, crowd) } : undefined;
  const oIn = quintic(t, c(3) + 0.05, c(3) + 0.6) * (1 - quintic(t, c(4), c(4) + 0.5));
  const oBox = { ...R, x: mix(1960, R.x, oIn) };
  const sink1 = quintic(t, c(8) - 0.15, c(8) + 0.35);

  // —— 提示词对比 ——
  const colIn = settle(t, c(8) - 0.05, 0.6);
  const sink2 = quintic(t, c(12) - 0.15, c(12) + 0.35);
  const LX = 170, RX = 1010, CW = 740, CY = 210;
  const extra = [
    { text: '画面精致一点，别太挤', at: c(10) + 0.25 },
    { text: '配色：深空 + 霓虹', at: c(10) + 0.85 },
    { text: '光影：加体积光', at: c(10) + 1.45 },
    { text: 'UI：只留血量和分数', at: c(11) + 0.15 },
  ];
  const nExtra = extra.filter((e) => t >= e.at).length;
  const rH = promptH(1 + nExtra, 40);
  const RES_Y = 560, RES_W = 640, RES_H = 360;

  // —— 飞机 ——
  const plIn = settle(t, c(12) + 0.05, 0.55);
  const stuck = c(14) + 0.75;
  const plBox = { ...BIG, y: BIG.y + (1 - clamp(plIn)) * 1000 };

  const videoMain = (t > c(1) + 0.3 && t < c(6)) || t > c(12) + 0.3;
  return <Frame brand={false}>
    {/* 章节标题：01 前端（常驻）→ 方块 → 02 游戏（常驻） */}
    {t < 0.06 && <HeaderStay t={t} ch={1} />}
    {cubeOp > 0 && <CubeBar prev={1} now={2} turn={turn} cx={cubeX} cy={cubeY} scale={cubeS} opacity={cubeOp} />}
    <HeaderStay t={t} ch={2} opacity={hdr2} />
    <Sfx name="woosh" at={0.62} />
    <Sfx name="pop" at={1.18} volume={0.4} />

    {/* 星际火狐：Gemini 主窗 + Opus 对照小窗 */}
    {sink1 < 1 && <div style={sinkStyle(sink1)}>
      <ClipSchedule box={gBox} view={gView} end={c(8) + 0.4} cuts={[
        { at: c(1) + 0.1, src: SF_G, from: SF_PLAY - (c(2) - c(1) - 0.1) },
        { at: c(5) + 0.2, src: SF_G, from: SF_V - 0.3 },
        { at: c(5) + 1.45, src: SF_G, from: SF_B - 0.3 },
        { at: c(6) + 0.6, src: SF_G, from: 30 },
      ]} />
      {oIn > 0.001 && <Clip src={SF_O} at={c(3)} until={c(4) + 0.6} from={SF_O_PLAY} box={oBox} />}
      {oIn > 0.3 && <ModelChip m="opus" cx={oBox.x + oBox.w / 2} cy={oBox.y - 50} size={34} short style={{ opacity: clamp((oIn - 0.3) * 2) }} />}
      {t > c(2) && <ModelChip m="gemini" short cx={gBox.x + gBox.w - 170} cy={gBox.y + 70} size={34} style={{ opacity: p(t, c(2), c(2) + 0.3) }} />}
      <Label t={t} at={c(1) + 0.55} out={c(2) - 0.1} x={960} y={140} text="游戏：一样的毛病？" dark anchor="center" />
      <Label t={t} at={c(2) + 0.2} out={c(3) - 0.1} x={960} y={140} text="星际火狐式飞行射击" dark anchor="center" />
      <Label t={t} at={c(3) + 1.1} out={c(4)} x={L.x + L.w / 2} y={L.y + L.h + 26} text="HUD 塞满，比较挤" dark anchor="center" />
      <Label t={t} at={c(4) + 0.3} out={c(5)} x={960} y={140} text="一次做出来的功能很多" dark anchor="center" />
      {t > c(5) - 0.1 && t < c(6) + 0.3 && <MiniKeys t={t} cx={960} cy={770} h={130}
        keys={[{ label: 'V', sub: '第一人称' }, { label: 'B', sub: '召唤战舰' }]} pressAt={[c(5) + 0.2, c(5) + 1.45]} releaseAt={c(6) - 0.2}
        appear={p(t, c(5) - 0.1, c(5) + 0.2) * (1 - p(t, c(6), c(6) + 0.25))} />}
      <Sfx name="click" at={c(5) + 0.2} />
      <Sfx name="click" at={c(5) + 1.45} />
      <MarkPill t={t} at={c(6) + 0.35} cx={720} cy={760} mark="good" text="做得出来" />
      <MarkPill t={t} at={c(7) + 0.1} cx={1230} cy={760} mark="bad" text="好看" />
      <Sfx name="pop" at={c(6) + 0.35} />
      <Sfx name="pop" at={c(7) + 0.1} />
    </div>}
    <Sfx name="whoosh-short" at={c(1) + 0.1} />
    <Sfx name="slide" at={c(3)} />

    {/* 同一句提示词：Opus 一行就好看；Gemini 要多写好几句 */}
    {colIn > 0 && sink2 < 1 && <div style={{ ...sinkStyle(sink2), opacity: clamp(colIn * 3), transform: `${sinkStyle(sink2).transform} translateY(${(1 - clamp(colIn)) * 60}px)` }}>
      <ModelChip m="opus" short cx={LX + CW / 2} cy={CY - 60} size={36} />
      <ModelChip m="gemini" short cx={RX + CW / 2} cy={CY - 60} size={36} />
      <PromptCard box={{ x: LX, y: CY, w: CW, h: promptH(1, 40) }} lines={['帮我做个星际火狐']} t={t} typeFrom={c(8) + 0.15} typeDur={1.1} sendAt={c(9) + 0.05} fs={40} />
      <PromptCard box={{ x: RX, y: CY, w: CW, h: rH }} lines={['帮我做个星际火狐']} t={t} typeFrom={c(8) + 0.15} typeDur={1.1} sendAt={c(11) + 1.0} extra={extra} fs={40} />
      {t > c(9) + 0.25 && <div style={{ opacity: p(t, c(9) + 0.25, c(9) + 0.6), transform: `translateY(${(1 - p(t, c(9) + 0.25, c(9) + 0.6)) * 40}px)` }}>
        <Clip src={SF_O} at={c(9) + 0.25} until={c(12) + 0.4} from={SF_O_PLAY + 3} box={{ x: LX + (CW - RES_W) / 2, y: RES_Y, w: RES_W, h: RES_H }} />
        <MarkPill t={t} at={c(9) + 0.7} cx={LX + CW / 2} cy={RES_Y + RES_H - 10} mark="good" text="能玩又好看" size={40} />
      </div>}
      {t > c(11) + 1.2 && <div style={{ opacity: p(t, c(11) + 1.2, c(11) + 1.55), transform: `translateY(${(1 - p(t, c(11) + 1.2, c(11) + 1.55)) * 40}px)` }}>
        <Clip src={SF_G} at={c(11) + 1.2} until={c(12) + 0.4} from={34} box={{ x: RX + (CW - RES_W) / 2, y: RES_Y + 40, w: RES_W, h: RES_H - 40 }} />
        <MarkPill t={t} at={c(11) + 1.6} cx={RX + CW / 2} cy={RES_Y + RES_H - 10} mark="mid" text="才差不多" size={40} />
      </div>}
      <Sfx name="typing" at={c(8) + 0.15} volume={0.4} duration={66} />
      <Sfx name="click" at={c(9) + 0.05} />
      {extra.map((e, i) => <Sfx key={i} name="pop" at={e.at} volume={0.3} />)}
      <Sfx name="click" at={c(11) + 1.0} />
    </div>}

    {/* 翻车：飞机小游戏，操作难用，最后卡住 */}
    {plIn > 0 && <>
      <Clip src={PLANE} at={c(12) + 0.05} until={c(13)} from={2} box={plBox} />
      <Clip src={PLANE} at={c(13)} until={c(14)} from={11.2} box={plBox} />
      <Clip src={PLANE} at={c(14)} until={stuck} from={PLANE_STUCK - (stuck - c(14))} box={plBox} />
      <Clip src={PLANE} at={stuck} until={T + 0.1} from={PLANE_STUCK} freeze box={plBox} style={{ filter: `saturate(${mix(1, 0.55, p(t, stuck, stuck + 0.3))})` }} />
      <ModelChip m="gemini" short cx={plBox.x + plBox.w - 170} cy={plBox.y + 70} size={34} />
      <Label t={t} at={c(12) + 0.35} out={c(13)} x={960} y={140} text="也有直接翻车的" dark anchor="center" />
      <Label t={t} at={c(13) + 0.15} out={c(14) + 0.6} x={960} y={140} text="操作很难用" dark anchor="center" />
      <StuckTag t={t} at={stuck} />
      <Sfx name="whoosh-short" at={c(12) + 0.05} />
      <Sfx name="pop" at={stuck} />
    </>}

    {videoMain ? null : <Brand />}
    <SourceTag t={t} at={c(1) + 0.4} out={c(6)} text="YouTube · Peter Yang" />
    <SourceTag t={t} at={c(12) + 0.4} text="YouTube · Arena" />
  </Frame>;
};

/** 红色“卡住了”标签（S04 末 = S05 首，两段共用） */
function StuckTag({ t, at, out = 1e9 }: { t: number; at: number; out?: number }) {
  const e = settle(t, at, 0.4), o = q(t, out, out + 0.3);
  if (t < at || o >= 1) return null;
  const H = 120, w = textWidth('卡住了', 64) + 150;
  return <div style={{ position: 'absolute', left: 960 - w / 2, top: 470 - H / 2, width: w, height: H, borderRadius: H / 2, background: RED, boxShadow: S.capsuleShadow,
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, opacity: clamp(e * 3) * (1 - o), transform: `scale(${mix(0.85, 1, clamp(e)) * mix(1, 0.85, o)})`, zIndex: 90 }}>
    <svg width={56} height={56} viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1.2" fill="#fff" /><rect x="14" y="5" width="4" height="14" rx="1.2" fill="#fff" /></svg>
    <span style={{ ...textBase(64, 900), color: '#fff' }}>卡住了</span>
  </div>;
}

// ================= S05 进步：能直接打开 =================
// 动作来源：首帧接 S04 定格的飞机窗（窗口退后沉出）；T01f 黑胶囊“有一点进步”；X019 深色终端窗 + 逐行报错/清掉（117 终端卡写法）；
// T18f 卡片倒出（四个作品小窗同时在播，打勾）；108 大播放窗（音乐制作器）+ 声波脉冲；T14 进度条（能玩 → 真正好用，差得远）。
const TW: Box = { x: 310, y: 190, w: 1300, h: 560 };
const GRID = (i: number): Box => { const w = 620, h = 348.75, g = 36; const x0 = 960 - (2 * w + g) / 2, y0 = 150; return { x: x0 + (i % 2) * (w + g), y: y0 + Math.floor(i / 2) * (h + g), w, h }; };
const GRID_CLIPS = [
  { src: 'media/clips/x04-fps.mp4', from: 32 },
  { src: 'media/clips/x03-car.mp4', from: 24 },
  { src: SF_G, from: 26 },
  { src: 'media/clips/f02-chess.mp4', from: 2 },
];
const ERRS = [
  { text: 'npm ERR! missing: three@^0.170.0', k: 2, d: 0.2 },
  { text: "Error: Cannot find module 'three'", k: 2, d: 0.85 },
  { text: '✗ Failed to compile — 页面打不开', k: 3, d: 0.15 },
  { text: '✗ 白屏：游戏跑不起来', k: 3, d: 0.75 },
];
export const S05: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S05', n);
  const T = segSec('S05');

  // 飞机窗退后
  const away = quintic(t, 0.1, 0.75);
  const plBox: Box = { x: mix(BIG.x, 960 - 450, away), y: mix(BIG.y, 1200, away * away), w: mix(BIG.w, 900, away), h: mix(BIG.h, 506, away) };

  // 终端
  const tIn = settle(t, c(1) + 0.05, 0.55);
  const clear = p(t, c(4) + 0.1, c(4) + 0.6);
  const tOut = quintic(t, c(5) - 0.45, c(5) - 0.05);
  const shake = ERRS.reduce((a, e) => { const at = c(e.k) + e.d; const d = t - at; return a + (d > 0 && d < 0.3 ? Math.sin(d * 70) * 9 * (1 - d / 0.3) : 0); }, 0);
  const tBox: Box = { x: TW.x + shake, y: TW.y + (1 - clamp(tIn)) * 700 - tOut * 80, w: TW.w, h: TW.h };
  const push = quintic(t, c(2) + 0.1, c(2) + 0.7) * (1 - quintic(t, c(4) - 0.05, c(4) + 0.5));

  // 作品网格
  const gOut = quintic(t, c(6) - 0.1, c(6) + 0.45);
  // 音乐窗
  const MW: Box = { x: 360, y: 215, w: 1200, h: 675 };
  const mIn = settle(t, c(6) + 0.05, 0.6);
  const toTrack = quintic(t, c(8) + 0.05, c(8) + 0.65);
  const THUMB: Box = { x: 230, y: 350, w: 400, h: 225 };
  const mBox0 = { ...MW, y: MW.y + (1 - clamp(mIn)) * 900 };
  const mBox = moveBox(mBox0, THUMB, toTrack);
  const sink = sinkK(t, T, 0.42);

  return <Frame>
    <HeaderStay t={t} ch={2} />
    <div style={sinkStyle(sink)}>
      {/* S04 末态：卡住的飞机窗 */}
      {away < 1 && <Clip src={PLANE} at={0} until={0.8} from={PLANE_STUCK} freeze box={plBox} style={{ filter: 'saturate(0.55)' }} />}
      {t < 0.5 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - p(t, 0.05, 0.3) }}><StuckTagStatic /></div>}
      <BlackPill t={t} cx={960} cy={470} text="有一点进步" keyWord="进步" size={96} at={c(0) + 0.45} out={c(1) - 0.15} />
      <Sfx name="pop" at={c(0) + 0.45} />

      {/* 以前：一打开就报错 */}
      {tIn > 0 && tOut < 1 && <div style={{ opacity: 1 - tOut, transform: `scale(${mix(1, 0.9, tOut) * mix(1, 1.3, push)})`, transformOrigin: '760px 420px', position: 'absolute', inset: 0 }}>
        <MacWindow box={tBox} title={clear > 0.5 ? '这次 · Gemini 4 做的项目' : '以前 · Gemini 写的项目'}>
          <div style={{ position: 'absolute', left: 56, top: 44, right: 40, display: 'flex', flexDirection: 'column', gap: 30 }}>
            <div style={{ ...textBase(44, 600, S.mono), color: '#e8e8ea' }}>$ {typed('npm run dev', t, c(1) + 0.25, c(1) + 0.9)}</div>
            {ERRS.map((e, i) => { const at = c(e.k) + e.d; const k = p(t, at, at + 0.25); const cl = p(t, c(4) + 0.1 + i * 0.07, c(4) + 0.4 + i * 0.07);
              return k > 0 && cl < 1 ? <div key={i} style={{ ...textBase(42, 600, S.mono), color: '#a3a3ab', opacity: k * (1 - cl), transform: `translateX(${(1 - k) * 20 - cl * 60}px)` }}>{e.text}</div> : null; })}
            {[{ text: '✓ ready', at: c(4) + 0.55 }, { text: '→ Local: http://localhost:5173', at: c(4) + 0.9 }].map((l, i) => { const k = p(t, l.at, l.at + 0.25);
              return k > 0 ? <div key={`ok${i}`} style={{ ...textBase(44, 600, S.mono), color: '#ffffff', opacity: k, transform: `translateX(${(1 - k) * 20}px)` }}>{l.text}</div> : null; })}
          </div>
        </MacWindow>
        <Label t={t} at={c(1) + 0.3} out={c(4) + 0.1} x={960} y={TW.y - 100} text="以前" dark anchor="center" />
        <Label t={t} at={c(4) + 0.35} x={960} y={TW.y - 100} text="这次" dark anchor="center" />
      </div>}
      {ERRS.map((e, i) => <Sfx key={i} name="pop" at={c(e.k) + e.d} volume={0.3} />)}
      <Sfx name="woosh" at={c(4) + 0.1} />

      {/* 这次：做出来的东西大多数能直接打开 */}
      {t > c(5) - 0.15 && gOut < 1 && GRID_CLIPS.map((g, i) => {
        const at = c(5) - 0.05 + i * 0.12;
        const e = settle(t, at, 0.5);
        const b = GRID(i);
        const bb: Box = { ...b, y: b.y + (1 - clamp(e)) * 120 };
        return <div key={i} style={{ position: 'absolute', inset: 0, opacity: clamp(e * 3) * (1 - gOut), transform: `scale(${mix(1, 0.85, gOut)})`, transformOrigin: '960px 500px' }}>
          <Clip src={g.src} at={at} until={c(6) + 0.5} from={g.from} box={bb} />
          <Check x={bb.x + bb.w - 40} y={bb.y + 40} r={30} t={t} at={at + 0.45} dark />
        </div>;
      })}
      {t > c(5) - 0.15 && <Label t={t} at={c(5) + 0.5} out={c(6) - 0.1} x={960} y={66} text="打开就能玩" dark anchor="center" />}
      <Sfx name="woosh" at={c(5) - 0.15} />

      {/* 复古音乐制作器：一句话下去就能出声 */}
      {mIn > 0 && <>
        <ClipSchedule box={mBox} end={T + 0.1} cuts={[
          { at: c(6) + 0.05, src: MUSIC, from: 0.5 },
          { at: c(7) + 0.05, src: MUSIC, from: 21.5 },
          { at: c(8) + 0.7, src: MUSIC, from: 21.5 + (c(8) + 0.7 - c(7) - 0.05), freeze: true },
        ]} />
        <Label t={t} at={c(6) + 0.3} out={c(8)} x={960} y={110} text="一句话：做个复古音乐制作器" dark anchor="center" />
        {t > c(7) && t < c(8) + 0.2 && [0, 1, 2].map((i) => { const ph = ((t - c(7)) * 1.3 + i / 3) % 1; const r = 60 + ph * 200;
          return <div key={i} style={{ position: 'absolute', left: MW.x + MW.w * 0.5 - r, top: MW.y + MW.h * 0.55 - r, width: r * 2, height: r * 2, borderRadius: r, border: `6px solid rgba(255,255,255,${0.75 * (1 - ph)})`, zIndex: 45 }} />; })}
        <Label t={t} at={c(7) + 0.2} out={c(8)} x={MW.x + MW.w / 2} y={MW.y + MW.h - 110} text="能出声，能玩" anchor="center" />
      </>}
      <Sfx name="whoosh-short" at={c(6) + 0.05} />

      {/* 离真正好用的软件还差得远 */}
      <Track t={t} at={c(8) + 0.3} />
      <VerdictChip t={t} at={c(8) + 1.45} cx={960} cy={200} ch={2} size={50} />
      <Sfx name="slide" at={c(8) + 0.05} />
      <Sfx name="pop" at={c(8) + 1.45} />
    </div>
    <SourceTag t={t} at={c(5) - 0.1} out={c(6)} text="X · @auricxofficial、@mirochill 等" />
    <SourceTag t={t} at={c(6) + 0.2} out={T - 0.45} text="YouTube · Sam Witteveen" />
  </Frame>;
};

const StuckTagStatic = () => <StuckTag t={10} at={0} />;

/** 能玩 ——— 真正好用的软件：标记停在左边，后面是长长的虚线 */
function Track({ t, at }: { t: number; at: number }) {
  if (t < at - 0.3) return null;
  const x0 = 430, x1 = 1640, y = 640;
  const draw = p(t, at, at + 0.7);
  const endIn = settle(t, at + 0.35, 0.5);
  const far = p(t, at + 0.8, at + 1.1);
  return <>
    <div style={{ position: 'absolute', left: x0, top: y - 5, width: (x1 - x0) * draw, height: 10, borderRadius: 5, background: `repeating-linear-gradient(90deg, ${S.faint} 0 26px, transparent 26px 44px)`, zIndex: 30 }} />
    <div style={{ position: 'absolute', left: x0 - 8, top: y - 8, width: 260, height: 16, borderRadius: 8, background: S.ink, transform: `scaleX(${draw})`, transformOrigin: '0 50%', zIndex: 31 }} />
    {endIn > 0 && <div style={{ position: 'absolute', left: x1 - 230, top: y - 150, opacity: clamp(endIn * 3), transform: `translateY(${(1 - clamp(endIn)) * 20}px)` }}>
      <div style={{ width: 460, height: 96, borderRadius: 48, background: S.dark, boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center', justifyContent: 'center', ...textBase(40, 900), color: '#fff' }}>真正好用的软件</div>
    </div>}
    {far > 0 && <div style={{ position: 'absolute', left: 820, top: y + 30, width: 600, textAlign: 'center', ...textBase(52, 900), color: S.accent, opacity: far, transform: `translateY(${(1 - far) * 16}px)` }}>还差得远</div>}
    <div style={{ position: 'absolute', left: 430 - 200, top: y + 30, width: 400, textAlign: 'center', ...textBase(40, 900), color: S.ink, opacity: p(t, at + 0.2, at + 0.5) }}>能玩</div>
  </>;
}
