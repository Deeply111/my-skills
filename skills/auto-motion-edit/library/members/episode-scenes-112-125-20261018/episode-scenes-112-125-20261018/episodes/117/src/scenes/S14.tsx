// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S14：动作来源 = BenefitPill（shared，胶囊 3 放大成段标题）+ T05h SyncVsCopy 的左右两道同尺寸对比布局 + T14f Gauge 指针（s14-CKit TokenGauge，只标少/多）
//      + T09n WaitSkip 的快进时钟 + kit Spotlight。本期写：左“AI 写好程序，自己跑”（计量条只涨一次）/ 右“每次都让 Codex 执行”（每回合涨一截），
//      → 两张卡变形成“跑很久的 4K 渲染”终端卡 + “Codex 一直盯着”监控卡 → Token 表指针冲进红区抖动 → 监控卡变黑铺满成黑幕（交给 S15 开窗）。
// 首帧 = S13 末态：只剩 BENEFIT_PILLS 三颗胶囊（1、2 done=1，3 默认、不退灰），下方空白。
import React from 'react';
import { cue, segSec } from '../lib/shell';
import { S, accentOn, clamp, mix, p, q, springAt, typed } from '../kit/theme';
import { Box, Brand, Frame, Pill, Sfx, Surface, abs, between, center, textBase, useT } from '../kit/ui';
import { BENEFIT_PILLS, H_S14_S15 } from '../components/handoff';
import { BenefitPill, TermWindow, type TLine } from '../components/shared';
import { CodexLogo, RED, TokenGauge, TokenMeter, UserBubble } from '../components/s14-CKit';

const ID = 'S14';
const LANE_L: Box = { x: 110, y: 290, w: 830, h: 590 };
const LANE_R: Box = { x: 980, y: 290, w: 830, h: 590 };
const BIG_L: Box = { x: 110, y: 290, w: 1000, h: 590 };
const BIG_R: Box = H_S14_S15;

const LanePill = ({ text, w, op = 1 }: { text: string; w: number; op?: number }) =>
  <Pill box={{ x: 30, y: 26, w, h: 70 }} shadow="10px 8px 14px #0003" style={{ opacity: op }}><span style={{ ...textBase(36, 900), color: '#fff' }}>{text}</span></Pill>;

export const S14: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue(ID, n);
  const END = segSec(ID);

  // ===== 0. 胶囊 3 → 段标题 =====
  const big = q(t, c(0), c(0) + 0.55);          // 放大下移到画面中心
  const up = q(t, c(2) - 0.35, c(2) + 0.2);       // 收到上方当标题
  const b3 = BENEFIT_PILLS[2];
  const p3c = { x: mix(mix(b3.x + b3.w / 2, 960, big), 960, up), y: mix(mix(b3.y + b3.h / 2, 480, big), 190, up) };
  const p3s = mix(mix(1, 1.9, big), 1.25, up);
  const side = q(t, c(0), c(0) + 0.5);            // 1、2 收到上沿退灰
  const sideBox = (i: number): Box => between(BENEFIT_PILLS[i], { x: 90 + i * 290, y: 40, w: 270, h: 68 }, side);
  const pulse = springAt(t, c(1), 0.5);

  // ===== 1. 两道对比 =====
  const laneIn = (k: number) => p(t, c(2) - 0.15 + k * 0.12, c(2) + 0.3 + k * 0.12);
  const fileAt = c(2) + 1.0;
  const runAt = [0, 1, 2].map((k) => c(3) + 0.1 + k * 0.55);
  const metL = 0.16 * p(t, fileAt, fileAt + 0.4);
  const roundAt = [0, 1, 2].map((k) => c(4) + 0.15 + k * 0.72);
  const metR = roundAt.reduce((s, a) => s + 0.26 * p(t, a + 0.35, a + 0.6), 0.05 * laneIn(1));
  const focusL = p(t, c(2) + 0.2, c(2) + 0.5) * (1 - p(t, c(4) - 0.1, c(4) + 0.2));
  const focusR = p(t, c(4) - 0.1, c(4) + 0.2) * (1 - p(t, roundAt[2] + 0.75, roundAt[2] + 1.0));
  const cmpPulse = springAt(t, roundAt[2] + 0.8, 0.5);

  // ===== 2. 跑很久的任务 =====
  const morph = q(t, c(5) - 0.05, c(5) + 0.5);
  const oldOut = 1 - clamp(morph * 2.5);
  const newIn = clamp((morph - 0.35) / 0.4);
  const boxL = between(LANE_L, BIG_L, morph), boxR = between(LANE_R, BIG_R, morph);
  const renderP = q(t, c(6), END);              // 渲染进度：一直往前走
  const ffAt = c(7);
  const eyeAt = c(8);
  const pollAt = [0, 1, 2].map((k) => eyeAt + 0.25 + k * 0.42);
  const gaugeV = 0.12 + pollAt.reduce((s, a) => s + 0.16 * p(t, a, a + 0.3), 0);
  const boomAt = c(9);
  const boom = p(t, boomAt, boomAt + 0.35);
  const needle = mix(gaugeV, 1.0, boom) + 0.03 * Math.sin(clamp((t - boomAt - 0.35) / 0.4) * Math.PI);
  const shake = clamp((t - boomAt - 0.2) / 0.1) * (1 - clamp((t - boomAt - 0.75) / 0.2));
  // ===== 3. 黑幕 =====
  const BLK = END - 0.62;
  const black = q(t, BLK, BLK + 0.22);            // 监控卡变黑
  const fill = q(t, BLK + 0.18, END - 1 / 60);     // 铺满
  const blackBox = between(BIG_R, { x: 0, y: 0, w: 1920, h: 1080 }, fill);

  const runLines: TLine[] = [];
  runAt.forEach((a) => {
    if (t >= a) runLines.push({ text: typed('python3 render.py', t, a, a + 0.22), kind: 'cmd' });
    if (t >= a + 0.3) runLines.push({ text: '✓ 渲染完成', kind: 'ok' });
  });
  if (runLines.length === 0 && t >= c(3) - 0.2) runLines.push({ text: '', kind: 'prompt' });

  const pct = Math.floor(renderP * 100);
  const bar = '█'.repeat(Math.round(renderP * 16)) + '░'.repeat(16 - Math.round(renderP * 16));
  const clockA = (t - ffAt) * 900;

  return <Frame brand={false}>
    {/* ---------- 两道 / 两张卡 ---------- */}
    {t >= c(2) - 0.15 && <>
      <Surface box={{ ...boxL, y: boxL.y + (1 - laneIn(0)) * 50 }} style={{ opacity: clamp(laneIn(0) * 1.6) * (1 - 0.55 * focusR), transform: `scale(${1 + 0.02 * focusL - 0.02 * focusR})` }}>
        {oldOut > 0 && <div style={{ position: 'absolute', inset: 0, opacity: oldOut }}>
          <LanePill text="AI 写好程序，自己跑" w={430} />
          <div style={{ position: 'absolute', left: 34, top: 124, display: 'flex', alignItems: 'center', gap: 18, opacity: p(t, c(2) + 0.3, c(2) + 0.6) }}>
            <CodexLogo size={64} />
            <div style={{ padding: '12px 24px', borderRadius: 22, background: '#f1f1f4', ...textBase(32, 500) }}>{typed('程序写好了，以后你自己跑', t, c(2) + 0.4, fileAt - 0.1)}</div>
          </div>
          {t >= fileAt && <div style={{ position: 'absolute', left: 34, top: 214, display: 'flex', alignItems: 'center', gap: 14, padding: '10px 22px', borderRadius: 16, background: '#fff', boxShadow: S.shadow,
            transform: `scale(${mix(0.6, 1, clamp(springAt(t, fileAt, 0.5)))})`, transformOrigin: 'left center' }}>
            <svg width={30} height={36} viewBox="0 0 30 36"><path d="M3 2h16l8 8v24H3z" fill="none" stroke={S.ink} strokeWidth={3} strokeLinejoin="round" /><path d="M19 2v8h8" fill="none" stroke={S.ink} strokeWidth={3} /></svg>
            <span style={{ ...textBase(34, 600, S.mono) }}>render.py</span>
          </div>}
          {t >= c(3) - 0.25 && <TermWindow box={{ x: 34, y: 290, w: 610, h: 270 }} t={t} fontSize={26} lines={runLines.slice(-4)} style={{ opacity: p(t, c(3) - 0.25, c(3)) }} />}
          <TokenMeter box={{ x: 726, y: 160, w: 54, h: 350 }} value={metL} />
          {t >= runAt[2] + 0.5 && <div style={{ position: 'absolute', left: 650, top: 528, width: 200, textAlign: 'center', ...textBase(28, 900), color: S.accent, opacity: p(t, runAt[2] + 0.5, runAt[2] + 0.8) }}>只涨这一次</div>}
        </div>}
        {newIn > 0 && <div style={{ position: 'absolute', inset: 0, opacity: newIn }}>
          <LanePill text="跑很久的任务" w={300} />
          <TermWindow box={{ x: 34, y: 120, w: 932, h: 300 }} t={t} fontSize={30} lines={[
            { text: typed('python3 render/final.py', t, c(5) + 0.55, c(5) + 1.05), kind: 'cmd' },
            ...(t >= c(6) - 0.1 ? [{ text: `渲染 4K60  ${bar}  ${pct}%`, kind: 'out' as const }] : []),
          ]} />
          {/* 快进时钟（T09n）+ “几十分钟” */}
          {t >= ffAt - 0.1 && <div style={{ position: 'absolute', left: 34, top: 456, display: 'flex', alignItems: 'center', gap: 26, opacity: p(t, ffAt - 0.1, ffAt + 0.2), transform: `translateY(${(1 - p(t, ffAt - 0.1, ffAt + 0.2)) * 20}px)` }}>
            <svg width={96} height={96} viewBox="0 0 96 96">
              <circle cx={48} cy={48} r={42} fill={S.dark} />
              <line x1={48} y1={48} x2={48 + 26 * Math.sin(clockA * Math.PI / 180)} y2={48 - 26 * Math.cos(clockA * Math.PI / 180)} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
              <line x1={48} y1={48} x2={48 + 16 * Math.sin(clockA / 12 * Math.PI / 180)} y2={48 - 16 * Math.cos(clockA / 12 * Math.PI / 180)} stroke={S.accentDark} strokeWidth={7} strokeLinecap="round" />
            </svg>
            <Pill box={{ x: 0, y: 0, w: 380, h: 96 }} style={{ position: 'relative', left: 0, top: 0, gap: 18 }}>
              <svg width={44} height={30} viewBox="0 0 28 20"><path d="M1 1 L13 10 L1 19 Z M14 1 L26 10 L14 19 Z" fill="#fff" /></svg>
              <span style={{ ...textBase(52, 400, S.display), color: '#fff' }}>几<span style={{ color: accentOn(true) }}>十分钟</span></span>
            </Pill>
          </div>}
        </div>}
      </Surface>

      <Surface box={{ ...boxR, y: boxR.y + (1 - laneIn(1)) * 50 }} style={{ opacity: clamp(laneIn(1) * 1.6) * (1 - 0.55 * focusL), transform: `scale(${1 + 0.02 * focusR - 0.02 * focusL}) translateX(${Math.sin(shake * 50) * 12 * shake}px)` }}>
        {oldOut > 0 && <div style={{ position: 'absolute', inset: 0, opacity: oldOut }}>
          <LanePill text="每次都让 Codex 执行" w={400} />
          {roundAt.map((a, k) => t >= a && <React.Fragment key={k}>
            <UserBubble box={{ x: 330, y: 124 + k * 150, w: 290, h: 62 }} text="帮我跑一下" style={{ opacity: p(t, a, a + 0.15), transform: `translateY(${(1 - p(t, a, a + 0.2)) * 16}px)` }} />
            {t >= a + 0.3 && <div style={{ position: 'absolute', left: 34, top: 196 + k * 150, display: 'flex', alignItems: 'center', gap: 14, opacity: p(t, a + 0.3, a + 0.45) }}>
              <CodexLogo size={48} /><span style={{ ...textBase(30, 500), color: S.ink }}>执行中… ✓ 跑完了</span>
            </div>}
          </React.Fragment>)}
          <TokenMeter box={{ x: 726, y: 160, w: 54, h: 350 }} value={metR} pulse={roundAt.reduce((s, a) => s + Math.max(0, Math.sin(clamp((t - a - 0.35) / 0.3) * Math.PI)), 0) + Math.max(0, cmpPulse - 1) * 3} />
        </div>}
        {newIn > 0 && <div style={{ position: 'absolute', inset: 0, opacity: newIn }}>
          <LanePill text="Codex 一直盯着" w={330} op={p(t, eyeAt - 0.1, eyeAt + 0.2)} />
          {/* Codex + 眼睛 */}
          <div style={{ position: 'absolute', left: 30, top: t >= eyeAt - 0.1 ? 118 : 40, display: 'flex', alignItems: 'center', gap: 16 }}>
            <CodexLogo size={60} />
            {t >= eyeAt && <svg width={86} height={52} viewBox="0 0 86 52" style={{ opacity: p(t, eyeAt, eyeAt + 0.2) }}>
              <path d="M4 26 Q43 -6 82 26 Q43 58 4 26 Z" fill="#fff" stroke={S.ink} strokeWidth={4} />
              <circle cx={43 + 10 * Math.sin(t * 7)} cy={26} r={11} fill={S.ink} />
            </svg>}
          </div>
          {pollAt.map((a, k) => t >= a && <div key={k} style={{ position: 'absolute', left: 190 + (k % 2) * 60, top: 110 + k * 58, padding: '8px 22px', borderRadius: 20, background: '#f1f1f4',
            ...textBase(30, 500), opacity: p(t, a, a + 0.15), transform: `scale(${mix(0.7, 1, clamp(springAt(t, a, 0.45)))})`, transformOrigin: 'left center' }}>
            {['还在跑吗？', '查一下输出…', '再看一眼日志…'][k]}
          </div>)}
          <TokenGauge cx={330} cy={510} r={170} sw={48} value={needle} red={boom} />
        </div>}
      </Surface>
    </>}


    {/* ---------- 胶囊 ---------- */}
    {[0, 1].map((i) => {
      const b = sideBox(i), s0 = b.w / BENEFIT_PILLS[i].w;
      return <div key={i} style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${b.x - BENEFIT_PILLS[i].x * s0}px, ${b.y - BENEFIT_PILLS[i].y * s0}px) scale(${s0})` }}>
        <BenefitPill box={BENEFIT_PILLS[i]} i={i} done={1} dim={side} />
      </div>;
    })}
    <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0',
      transform: `translate(${p3c.x}px, ${p3c.y}px) scale(${p3s * (pulse > 1 ? 1 + (pulse - 1) * 0.3 : 1)}) translate(${-(b3.x + b3.w / 2)}px, ${-(b3.y + b3.h / 2)}px)` }}>
      <BenefitPill box={b3} i={2} />
    </div>

    {/* ---------- 爆表 → 黑幕 ---------- */}
    {black > 0 && <div style={{ ...abs(blackBox), borderRadius: mix(S.radius, 0, fill), background: S.dark, opacity: black, zIndex: 50, ...center }}>
      <span style={{ ...textBase(64, 400, S.display), color: RED, opacity: clamp(black * 2) * (1 - clamp(fill * 3)) }}>Token 爆炸</span>
    </div>}

    <div style={{ position: 'absolute', inset: 0, zIndex: 100, opacity: 1 - fill }}><Brand /></div>
    <div style={{ position: 'absolute', inset: 0, zIndex: 100, opacity: fill }}><Brand dark /></div>

    <Sfx name="woosh" at={c(0)} volume={0.4} />
    <Sfx name="pop" at={c(1)} volume={0.4} />
    <Sfx name="slide" at={c(2) - 0.15} volume={0.4} />
    <Sfx name="pop" at={fileAt} volume={0.4} />
    <Sfx name="typing" at={runAt[0]} duration={Math.round((runAt[2] + 0.3 - runAt[0]) * 60)} volume={0.35} />
    {roundAt.map((a, k) => <Sfx key={k} name="message" at={a} volume={0.35} />)}
    <Sfx name="woosh" at={c(5) - 0.05} volume={0.4} />
    <Sfx name="typing" at={c(5) + 0.55} duration={30} volume={0.35} />
    <Sfx name="pop" at={c(6) - 0.1} volume={0.3} />
    <Sfx name="whoosh-short" at={ffAt} volume={0.35} />
    {pollAt.map((a, k) => <Sfx key={`p${k}`} name="pop" at={a} volume={0.3} />)}
    <Sfx name="woosh" at={boomAt} volume={0.5} />
    <Sfx name="whoosh-short" at={BLK + 0.18} volume={0.4} />
  </Frame>;
};
