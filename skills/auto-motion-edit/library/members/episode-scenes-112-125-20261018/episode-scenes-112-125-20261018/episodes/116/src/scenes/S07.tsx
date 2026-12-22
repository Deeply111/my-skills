// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S07：T16a Timeline 的“墨线推进、节点圆点落下点亮”动作（本期适配：节点上方挂真缩略图卡）+ kit Pill（议程胶囊，s07-Agenda）。
// 首帧 = S06 末帧：第一张卡（Codex 真实界面 = “录屏”）已在第一个节点上方，时间轴从它下面长出来，第一个节点落下点亮。
// “哪里该用动画”：第二个节点点亮，节点上方弹出 Fred 人物动画卡（B02 静音小段）；“哪里该停一下”：第三个节点点亮，弹出暂停卡，墨线头在这里停住。
// “它帮我做了哪些事情呢”：三张卡缩回各自节点、轴收起 → 四颗议程黑胶囊（1–4，FOUR）依次落下并排，先都是暗的（交给 S08）。
import React from 'react';
import { OffthreadVideo, Sequence, staticFile } from 'remotion';
import { S, clamp, mix, p, q, springAt } from '../kit/theme';
import { Box, Frame, Sfx, between, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { AGENDA_PILLS, S07_CARDS } from '../components/handoff';
import { RecThumb } from '../components/s04-Placeholder';
import { AgendaPill } from '../components/s07-Agenda';

const ID = 'S07';
const AXY = 610, AX0 = 120, AX1 = 1800, LINE = 14, DOT = 40;
const LABELS = ['录屏', '动画', '停一下'];
const nx = (i: number) => S07_CARDS[i].x + S07_CARDS[i].w / 2;

export const S07: React.FC = () => {
  const t = useT();
  const END = segSec(ID);
  const N = [cue(ID, 0) + 0.06, cue(ID, 1), cue(ID, 2)];
  const C = cue(ID, 3);                                   // 收起
  const track = p(t, 0, 0.4);
  const fold = q(t, C, C + 0.45);
  const PILLS = [0, 1, 2, 3].map((i) => C + 0.32 + i * 0.1);

  // 墨线头：节点之间推进，到第三个节点停住（“停一下”）
  const headX = (() => {
    if (t <= N[0]) return mix(AX0, nx(0), p(t, 0, N[0]));
    if (t < N[1]) return mix(nx(0), nx(1), q(t, N[1] - 0.45, N[1]));
    if (t < N[2]) return mix(nx(1), nx(2), q(t, N[2] - 0.45, N[2]));
    return nx(2);
  })();
  const axisW = (AX1 - AX0) * track * (1 - fold);
  const axisX = mix(AX0, 960, fold);

  const card = (i: number, content: (w: number, h: number) => React.ReactNode) => {
    const b = S07_CARDS[i];
    const e = i === 0 ? 1 : springAt(t, N[i], 0.6);
    if (i > 0 && t < N[i]) return null;
    const dot: Box = { x: nx(i) - DOT / 2, y: AXY - DOT / 2, w: DOT, h: DOT };
    const grow = i === 0 ? 1 : clamp(e);
    const cb = between(dot, b, grow * (1 - fold) + 0 * fold);
    const over = i === 0 ? 1 : 1 + 0.04 * (e - clamp(e));
    return <div key={i} style={{
      position: 'absolute', left: cb.x, top: cb.y, width: cb.w, height: cb.h, borderRadius: mix(DOT / 2, S.radius, clamp(grow * (1 - fold) * 1.6)),
      boxShadow: S.shadow, overflow: 'hidden', transform: `scale(${over})`, opacity: 1 - clamp((fold - 0.7) / 0.3),
    }}>{content(cb.w, cb.h)}</div>;
  };

  return <Frame>
    {/* 轴：淡底轨 + 墨线 */}
    {fold < 1 && <>
      <div style={{ position: 'absolute', left: axisX, top: AXY - LINE / 2, width: axisW, height: LINE, borderRadius: LINE / 2, background: S.ink, opacity: 0.08 }} />
      <div style={{ position: 'absolute', left: axisX, top: AXY - LINE / 2, width: Math.max(0, headX - AX0) * (1 - fold), height: LINE, borderRadius: LINE / 2, background: S.ink, opacity: track }} />
    </>}
    {/* 节点 + 标签 + 卡与节点之间的短挂线 */}
    {N.map((a, i) => {
      if (t < a - 0.02) return null;
      const land = springAt(t, a, 0.55);
      const lab = p(t, a + 0.05, a + 0.4) * (1 - fold);
      const x = nx(i);
      const b = S07_CARDS[i];
      return <React.Fragment key={i}>
        <div style={{ position: 'absolute', left: x - 2.5, top: b.y + b.h, width: 5, height: (AXY - DOT / 2) - (b.y + b.h), background: S.ink, opacity: clamp(land) * (1 - fold), transformOrigin: '50% 100%', transform: `scaleY(${clamp(land)})` }} />
        <div style={{
          position: 'absolute', left: x - DOT / 2, top: AXY - DOT / 2 - (1 - clamp(land)) * 24, width: DOT, height: DOT, borderRadius: DOT / 2,
          background: i === 2 ? S.accent : S.ink, border: '7px solid #fff', boxSizing: 'border-box', boxShadow: '0 4px 10px #0003',
          transform: `scale(${Math.max(0, land) * (1 - fold)})`,
        }} />
        <div style={{ position: 'absolute', left: x - 200, width: 400, top: AXY + 44 - (1 - lab) * 14, textAlign: 'center', ...textBase(64, 900), color: S.ink, opacity: lab }}>{LABELS[i]}</div>
      </React.Fragment>;
    })}
    {/* 三张真东西卡 */}
    {card(0, (w, h) => <RecThumb box={{ x: 0, y: 0, w, h }} radius={0} />)}
    {/* “动画”= Fred 人物动画（B02 从 6s 起静音播一小段；Fred 10-13） */}
    {card(1, () => <Sequence from={Math.round(N[1] * 60)} layout="none"><OffthreadVideo muted src={staticFile('broll/B02.mp4')} startFrom={360} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /></Sequence>)}
    {card(2, () => <div style={{ width: '100%', height: '100%', background: S.dark, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '9%' }}>
      {[0, 1].map((k) => <div key={k} style={{ width: '9%', height: '42%', borderRadius: 999, background: '#fff' }} />)}
    </div>)}

    {/* 四颗议程胶囊：并排落下，先都是暗的 */}
    {AGENDA_PILLS.map((b, i) => {
      const a = PILLS[i];
      if (t < a) return null;
      const e = springAt(t, a, 0.55);
      return <AgendaPill key={i} box={{ ...b, y: mix(b.y - 120, b.y, clamp(e)) + (e - clamp(e)) * 20 }} i={i} lit={0}
        style={{ opacity: clamp((t - a) / 0.1), transform: `scale(${mix(0.8, 1, clamp(e))})` }} />;
    })}

    <Sfx name="slide" at={0} volume={0.35} />
    {N.map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.42} />)}
    <Sfx name="woosh" at={C} volume={0.42} />
    {PILLS.map((a, i) => <Sfx key={`p${i}`} name="pop" at={a} volume={0.32} />)}
  </Frame>;
};
