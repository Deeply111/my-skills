// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S09：shared UseCard（卡 3 抬起、长成服务器机柜）+ s09-Rack 机柜（本期写）+ T13d RequestTrip 的“请求沿线走过去、结果沿线回来”
//      + TermWindow（ssh 连过去后标题栏和提示符变成那台机器）+ 116 S12 渲染块“完成一个亮一个”（这里每块是 116 成片画面的一格，拼成整张）。
// 观众要看懂的变化：第三件“连远程的电脑”——画面中间一台真实感的服务器机柜；显示器、鼠标想接上去却没有接口，被弹开掉下去；
//   本机终端 ssh render-server，连上那一下标题栏、提示符都换成服务器的（这个终端现在操作的是那台机器）→ bash render/cloud.sh go →
//   机柜正面变成两台 × 8 块渲染格，按进度亮出 116 成片的画面，完成的块飞回本机 02_最终输出，拼成成片 → 收回三张卡，卡 3 打勾。
// 首帧 = S08 末态（s08-RunProject 同一绘制件），先整组收回卡 2 并打勾；末态 = USE_CARDS 三张黑卡全部打勾（S10 首帧）。
// 平台安全：只写 ssh 别名 render-server，不出现 IP / 用户名@IP / 密码。
import React from 'react';
import { cue } from '../lib/shell';
import { S, clamp, mix, p, q, springAt } from '../kit/theme';
import { Box, Frame, Pill, Sfx, Surface, between, textBase, useT } from '../kit/ui';
import { USE_CARDS } from '../components/handoff';
import { TermWindow, UseCard } from '../components/shared';
import { RunProjectEnd, S08_GROUP } from '../components/s08-RunProject';
import { FileIcon, MONO, MonoText, RLine, TermLines, lerpTransform, typedLine } from '../components/s08-bkit';
import { FrameTile, Rack, tileGeo } from '../components/s09-Rack';

const ID = 'S09';
const c = (n: number) => cue(ID, n);

const RACK_C: Box = { x: 700, y: 170, w: 520, h: 650 };   // 讲“没有屏幕/鼠标”时在画面中间
const RACK_R: Box = { x: 1180, y: 190, w: 560, h: 650 };  // 连上之后挪到右边
const LT: Box = { x: 110, y: 250, w: 960, h: 500 };
const LT2: Box = { x: 110, y: 190, w: 820, h: 370 };
const FOLD: Box = { x: 110, y: 600, w: 820, h: 270 };
const THUMB: Box = { x: FOLD.x + 470, y: FOLD.y + 36, w: 320, h: 180 };
const GROUP2: Box = { x: 110, y: 170, w: 1630, h: 700 };
const REMOTE = 'ubuntu@render:~$';
const BARS = Array.from({ length: 16 }, (_, j) => ({ s: 0.06 * ((j * 7) % 6), d: 0.55 + 0.5 * (((j * 11) % 7) / 6) }));

function Monitor({ w }: { w: number }) {
  const h = w * 0.72;
  return <div style={{ position: 'relative', width: w, height: h + 50 }}>
    <div style={{ position: 'absolute', inset: `0 0 50px 0`, borderRadius: 14, background: '#19191c', padding: 12, boxShadow: S.shadow }}>
      <div style={{ width: '100%', height: '100%', borderRadius: 6, background: 'linear-gradient(135deg, #f4f4f6, #dcdce2)' }} />
    </div>
    <div style={{ position: 'absolute', left: w / 2 - 14, top: h, width: 28, height: 34, background: '#2a2a2e' }} />
    <div style={{ position: 'absolute', left: w / 2 - 70, top: h + 32, width: 140, height: 16, borderRadius: 8, background: '#2a2a2e' }} />
  </div>;
}
function Mouse({ w }: { w: number }) {
  return <div style={{ position: 'relative', width: w, height: w * 1.6, borderRadius: w / 2, background: 'linear-gradient(180deg, #f6f6f8, #dedee4)', boxShadow: S.shadow, border: '3px solid #19191c' }}>
    <div style={{ position: 'absolute', left: w / 2 - 2, top: 0, width: 4, height: w * 0.55, background: '#19191c' }} />
  </div>;
}
function Nope({ x, y, e }: { x: number; y: number; e: number }) {
  if (e <= 0) return null;
  return <div style={{ position: 'absolute', left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: 34, background: '#fff', boxShadow: S.shadow, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${e})`, zIndex: 30 }}>
    <svg width={36} height={36} viewBox="0 0 24 24"><path d="M6 6 L18 18 M18 6 L6 18" stroke={S.ink} strokeWidth={3.6} strokeLinecap="round" /></svg>
  </div>;
}

export const S09: React.FC = () => {
  const t = useT();

  // ===== 时间 =====
  const col = q(t, 0.02, 0.42);
  const tick2 = springAt(t, 0.38, 0.45);
  const act3 = p(t, 0.62, 0.92);
  const m0 = c(1) - 0.12, m = q(t, m0, m0 + 0.5);        // 卡 3 → 机柜
  const mon = c(2), mou = c(3);
  const term0 = c(4) - 0.1, termIn = q(t, term0, term0 + 0.45);
  const ssh0 = term0 + 0.2, ssh1 = ssh0 + 0.45, ent1 = ssh1 + 0.06;
  const go1 = q(t, ent1, ent1 + 0.3);
  const conAt = ent1 + 0.32;                              // 连上：标题栏、提示符换成服务器的
  const flash = (() => { const v = clamp((t - conAt) / 0.35); return v > 0 && v < 1 ? Math.sin(Math.PI * v) : 0; })();
  const cmd0 = Math.max(c(5) + 0.05, conAt + 0.15), cmd1 = cmd0 + 0.55, ent2 = cmd1 + 0.06;
  const go2 = q(t, ent2, ent2 + 0.3);
  const lay0 = c(6) - 0.05, lay = q(t, lay0, lay0 + 0.45);   // 终端收上去、本机文件夹出现、机柜正面换成渲染格
  const run0 = lay0 + 0.35;
  const doneAt = c(7) + 0.03;
  const back0 = 8.62, back = q(t, back0, back0 + 0.4);
  const tick3 = springAt(t, back0 + 0.33, 0.35);

  const bar = (j: number) => clamp((t - run0 - BARS[j].s) / BARS[j].d);
  const arrive = (j: number) => q(t, run0 + BARS[j].s + BARS[j].d, run0 + BARS[j].s + BARS[j].d + 0.45);

  // ===== 几何 =====
  const rackBox = between(between(USE_CARDS[2], RACK_C, m), RACK_R, termIn);
  const termBox = between(LT, LT2, lay);
  const beamX0 = termBox.x + termBox.w + 16, beamX1 = rackBox.x - 16, beamY = mix(500, 380, lay);

  // ===== 终端行 =====
  const lines: RLine[] = [];
  const l0 = typedLine('ssh render-server', t, ssh0, ssh1);
  if (l0 !== null) lines.push({ kind: 'cmd', text: l0 });
  if (t >= conAt) lines.push({ kind: 'ok', text: 'Welcome to Ubuntu · 已连上 render-server' });
  if (t >= conAt + 0.05) lines.push({ kind: 'cmd', prompt: REMOTE, text: typedLine('bash render/cloud.sh go', t, cmd0, cmd1) ?? '' });
  if (t >= run0) { const n = Math.round(BARS.reduce((s, _, j) => s + bar(j), 0) / 16 * 16); lines.push({ kind: 'dim', text: `rendering  ${'█'.repeat(n)}${'░'.repeat(16 - n)}` }); }
  if (t >= doneAt) { lines.push({ kind: 'ok', text: '✓ done · 成片已回到本机' }); lines.push({ kind: 'cmd', prompt: REMOTE, text: '' }); }
  const remote = t >= conAt;

  // ===== 显示器 / 鼠标：想接上去 → 没接口 → 弹开掉下去 =====
  const plug = (a: number, side: -1 | 1, el: React.ReactNode, w: number, h: number) => {
    if (t < a) return null;
    const inV = p(t, a, a + 0.38), hit = a + 0.55, bounce = q(t, hit + 0.05, hit + 0.6);
    const edge = side < 0 ? RACK_C.x : RACK_C.x + RACK_C.w;
    const rest = side < 0 ? edge - 60 - w : edge + 60;
    const x = mix(side < 0 ? -w - 40 : 1960, rest, inV) + side * 170 * bounce;
    const y = 420 - h / 2 + bounce * bounce * 380;
    const cable = p(t, a + 0.3, hit);
    const cx0 = side < 0 ? x + w : x, cy = 470;
    return <React.Fragment key={side}>
      {bounce < 0.3 && <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, zIndex: 3 }}>
        <path d={`M${cx0} ${cy} L${mix(cx0, edge, cable)} ${cy}`} stroke={S.ink} strokeWidth={8} strokeLinecap="round" opacity={1 - bounce * 3} />
        {cable > 0.95 && <rect x={edge - 14} y={cy - 12} width={28} height={24} rx={5} fill={S.ink} opacity={1 - bounce * 3} />}
      </svg>}
      <div style={{ position: 'absolute', left: x, top: y, transform: `rotate(${side * 14 * bounce}deg)`, opacity: 1 - clamp((bounce - 0.55) / 0.45), zIndex: 4 }}>{el}</div>
      <Nope x={edge} y={cy} e={t >= hit ? clamp(springAt(t, hit, 0.4)) * (1 - q(t, hit + 0.3, hit + 0.45)) : 0} />
    </React.Fragment>;
  };

  const stage = <>
    {/* 机柜 */}
    {m > 0 && <div style={{ position: 'absolute', inset: 0, opacity: clamp((m - 0.15) / 0.4), transform: `scale(${1 + 0.02 * flash})`, transformOrigin: `${rackBox.x + rackBox.w / 2}px ${rackBox.y + rackBox.h / 2}px` }}>
      <Rack box={rackBox} t={t} flash={flash} render={q(t, lay0 + 0.1, lay0 + 0.45)} tile={bar} />
    </div>}
    {plug(mon, -1, <Monitor w={260} />, 260, 237)}
    {plug(mou, 1, <Mouse w={100} />, 100, 160)}

    {/* 本机终端：连上后标题栏、提示符都换成服务器的 */}
    {termIn > 0 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(termIn * 2), transform: `translateX(${(1 - termIn) * -120}px)` }}>
      <TermWindow box={termBox} lines={[]} t={t} title={remote ? 'ubuntu@render — ssh' : undefined}>
        <TermLines lines={lines.length ? lines : [{ kind: 'cmd', text: '' }]} t={t} />
      </TermWindow>
      {remote && <div style={{ position: 'absolute', left: termBox.x + termBox.w - 210, top: termBox.y + 10, height: 34, padding: '0 14px', borderRadius: 17, background: S.accentDark, display: 'flex', alignItems: 'center', transform: `scale(${clamp(springAt(t, conAt, 0.4))})` }}>
        <span style={{ fontFamily: MONO, fontWeight: 600, fontSize: 22, color: S.dark }}>render-server</span>
      </div>}
    </div>}

    {/* 终端 ⇄ 机柜：一根连着的线，命令沿线走过去 */}
    {termIn > 0.5 && t >= ent1 - 0.05 && (() => {
      const draw = p(t, ent1 - 0.05, ent1 + 0.25);
      const flow = (t * 160) % 40;
      return <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <line x1={beamX0} y1={beamY} x2={mix(beamX0, beamX1, draw)} y2={beamY} stroke={remote ? S.accent : S.ink} strokeWidth={10} strokeLinecap="round" />
        {remote && <line x1={beamX0} y1={beamY} x2={beamX1} y2={beamY} stroke="#fff" strokeWidth={4} strokeDasharray="6 34" strokeDashoffset={-flow} strokeLinecap="round" />}
        <circle cx={beamX0} cy={beamY} r={12} fill={S.ink} /><circle cx={mix(beamX0, beamX1, draw)} cy={beamY} r={12} fill={S.ink} />
      </svg>;
    })()}
    {[{ v: go1, a: ent1, label: 'ssh' }, { v: go2, a: ent2, label: 'go' }].map((g, k) => t >= g.a && g.v < 1 ? (() => {
      const w = g.label.length * 18 + 44;
      return <Pill key={k} box={{ x: mix(beamX0, beamX1 - w, g.v), y: beamY - 30, w, h: 60 }} shadow="6px 6px 10px #0004"><MonoText text={g.label} size={30} color="#fff" /></Pill>;
    })() : null)}

    {/* 本机 02_最终输出：渲染好的块飞回来拼成成片 */}
    {lay > 0 && <Surface box={FOLD} style={{ opacity: clamp(lay * 2), transform: `translateY(${(1 - lay) * 40}px)` }}>
      <div style={{ position: 'absolute', left: 36, top: 40, display: 'flex', alignItems: 'center', gap: 18 }}>
        <FileIcon folder size={74} />
        <div>
          <div style={{ ...textBase(30, 600), color: S.muted }}>本机</div>
          <div style={{ ...textBase(42, 900), color: S.ink }}>02_最终输出</div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: THUMB.x - FOLD.x, top: THUMB.y - FOLD.y, width: THUMB.w, height: THUMB.h, borderRadius: 10, background: '#ececf0', overflow: 'hidden',
        transform: `scale(${t >= doneAt ? 1 + 0.05 * Math.sin(Math.PI * clamp((t - doneAt) / 0.4)) : 1})` }}>
        {Array.from({ length: 16 }, (_, j) => arrive(j) >= 1 && <FrameTile key={j} j={j} w={THUMB.w / 4} h={THUMB.h / 4} style={{ left: (j % 4) * THUMB.w / 4, top: Math.floor(j / 4) * THUMB.h / 4 }} />)}
      </div>
      {t >= doneAt && <div style={{ position: 'absolute', left: 36, bottom: 30, opacity: p(t, doneAt, doneAt + 0.3) }}><MonoText text="EP116-Opus55-v1-4K60.mp4" size={26} color={S.ink} /></div>}
    </Surface>}
    {Array.from({ length: 16 }, (_, j) => {
      const v = arrive(j);
      if (v <= 0 || v >= 1) return null;
      const g = tileGeo(rackBox, j);
      const tw = THUMB.w / 4, th = THUMB.h / 4;
      const tx = THUMB.x + (j % 4) * tw, ty = THUMB.y + Math.floor(j / 4) * th;
      const x = mix(g.x, tx, v), y = mix(g.y, ty, v) - Math.sin(Math.PI * v) * 120;
      return <div key={j} style={{ position: 'absolute', left: x, top: y, width: mix(g.w, tw, v), height: mix(g.h, th, v), borderRadius: 6, overflow: 'hidden', boxShadow: '0 8px 16px #0004', zIndex: 20 }}>
        <FrameTile j={j} w={mix(g.w, tw, v)} h={mix(g.h, th, v)} />
      </div>;
    })}
  </>;

  const cardOthers = (i: number) => {
    const v = t < m0 ? clamp((col - 0.5) / 0.5) : t < back0 ? 1 - q(t, m0, m0 + 0.4) : back;
    return { opacity: v, transform: `scale(${mix(0.86, 1, v)})`, transformOrigin: `${USE_CARDS[i].x + 240}px ${USE_CARDS[i].y + 165}px` };
  };
  const cardDone = (i: number) => (i === 0 ? 1 : i === 1 ? (t < 0.38 ? 0 : tick2) : (t < back0 + 0.33 ? 0 : tick3));

  return <Frame>
    {col < 1 && <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: lerpTransform(S08_GROUP, USE_CARDS[1], col), opacity: 1 - clamp((col - 0.55) / 0.4) }}>
      <RunProjectEnd t={t} />
    </div>}
    {(t < m0 + 0.45 || t >= back0) && [0, 1].map((i) => <div key={i} style={{ position: 'absolute', inset: 0, ...cardOthers(i) }}>
      {(i !== 1 || col > 0.55) && <UseCard box={USE_CARDS[i]} i={i} done={cardDone(i)} />}
    </div>)}
    {t < m0 + 0.3 && <div style={{ position: 'absolute', inset: 0, opacity: (t < m0 ? clamp((col - 0.5) / 0.5) : 1) * (1 - clamp(m * 3)) }}>
      <UseCard box={between(USE_CARDS[2], RACK_C, m)} i={2} active={act3} />
    </div>}
    {t >= back0 && <div style={{ position: 'absolute', inset: 0, opacity: clamp((back - 0.5) / 0.3) }}>
      <UseCard box={USE_CARDS[2]} i={2} done={cardDone(2)} />
    </div>}
    {t >= m0 && back < 1 && <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: lerpTransform(GROUP2, USE_CARDS[2], back), opacity: 1 - clamp((back - 0.5) / 0.4) }}>
      {stage}
    </div>}

    <Sfx name="slide" at={0.02} volume={0.4} />
    <Sfx name="pop" at={0.38} volume={0.4} />
    <Sfx name="pop" at={0.62} volume={0.35} />
    <Sfx name="woosh" at={m0} volume={0.4} />
    <Sfx name="whoosh-short" at={mon} volume={0.35} />
    <Sfx name="pop" at={mon + 0.55} volume={0.4} />
    <Sfx name="whoosh-short" at={mou} volume={0.35} />
    <Sfx name="pop" at={mou + 0.55} volume={0.4} />
    <Sfx name="woosh" at={term0} volume={0.35} />
    <Sfx name="typing" at={ssh0} duration={Math.round((ssh1 - ssh0) * 60)} volume={0.4} />
    <Sfx name="click" at={ent1} volume={0.4} />
    <Sfx name="message" at={conAt} volume={0.4} />
    <Sfx name="typing" at={cmd0} duration={Math.round((cmd1 - cmd0) * 60)} volume={0.4} />
    <Sfx name="click" at={ent2} volume={0.4} />
    <Sfx name="slide" at={lay0} volume={0.35} />
    <Sfx name="whoosh-short" at={run0 + 0.9} volume={0.3} />
    <Sfx name="pop" at={doneAt} volume={0.4} />
    <Sfx name="woosh" at={back0} volume={0.4} />
    <Sfx name="pop" at={back0 + 0.33} volume={0.4} />
  </Frame>;
};
