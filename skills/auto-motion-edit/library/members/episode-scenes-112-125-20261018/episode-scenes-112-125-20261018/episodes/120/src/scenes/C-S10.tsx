// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S10 总结。动作来源：logo 回到中央 = T20g 发布会式 logo 落定（无回弹）+ T01f 黑胶囊问句；
// 成绩单 = T21d SaveChecklist（整页先铺开灰色条目，按口播逐条打勾/打叉，行从灰变墨）——全片唯一一次；
// 三张模型卡 = 119 ToolTile 白卡 + 119 S01 PaidTag 的“划掉”改为红章（C-common Stamp）；白毛玻璃上放主卡 + 胶囊 = 119 FrostLayer/FrostFocus（全片 2 处单句毛玻璃之二）；
// 两条建议 = 117 UseCard 打勾（C-common TipPill），参考图小卡从右滑入胶囊旁。结尾停稳，不加行动号召。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, Frame, Sfx, abs, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { BlackPill } from '../components/ep';
import { CHAPTERS, MODELS, MarkIcon, VERDICTS, ModelKey } from '../components/g4';
import { Stamp, TipPill, sink, tipWidth } from './C-common';

const CARD: Box = { x: 410, y: 120, w: 1100, h: 760 };
const ROW_Y = (i: number) => 150 + i * 104;

function ReportCard({ t, at, markAt, rowLit, gapAt }: { t: number; at: number; markAt: number[]; rowLit: (i: number) => number; gapAt: number }) {
  const e = settle(t, at, 0.6);
  if (t < at) return null;
  return <div style={{ ...abs(CARD), borderRadius: 36, background: '#fff', boxShadow: S.shadow, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 70}px)` }}>
    <div style={{ position: 'absolute', left: 56, top: 36, display: 'flex', alignItems: 'center', gap: 20 }}>
      <Img src={staticFile(MODELS.gemini.logo)} style={{ width: 64, height: 64, objectFit: 'contain' }} />
      <span style={{ ...textBase(52, 900), color: S.ink }}>Gemini 4 成绩单</span>
    </div>
    {CHAPTERS.map((ch, i) => {
      const v = VERDICTS[i];
      const rowIn = p(t, at + 0.15 + i * 0.07, at + 0.5 + i * 0.07);
      const done = t >= markAt[i];
      const lit = p(t, markAt[i], markAt[i] + 0.3);
      const glow = rowLit(i);
      const y = ROW_Y(i);
      return <div key={ch.n} style={{ position: 'absolute', left: 40, right: 40, top: y, height: 88, borderRadius: 24, background: `rgba(133,84,232,${0.08 * glow})`, opacity: rowIn, transform: `translateX(${(1 - rowIn) * -30}px)` }}>
        <div style={{ position: 'absolute', left: 18, top: 14, width: 60, height: 60, borderRadius: 30, background: lit > 0.5 ? S.dark : '#ececf0', ...center }}>
          <span style={{ ...textBase(30, 900), color: lit > 0.5 ? '#fff' : S.faint }}>{ch.n}</span>
        </div>
        <div style={{ position: 'absolute', left: 104, top: 16, ...textBase(46, 900), color: lit > 0.5 ? S.ink : S.faint }}>{ch.name}</div>
        <div style={{ position: 'absolute', left: 420, top: 13, display: 'flex', alignItems: 'center', gap: 20 }}>
          {done ? <MarkIcon mark={v.mark} r={30} t={t} at={markAt[i]} /> : <div style={{ width: 60, height: 60, borderRadius: 30, border: '4px solid #dcdce1', boxSizing: 'border-box' }} />}
          <span style={{ ...textBase(44, 900), color: lit > 0.5 ? S.ink : '#c9c9cf', opacity: mix(0.6, 1, lit) }}>{lit > 0.02 ? v.text : '—'}</span>
        </div>
      </div>;
    })}
    {(() => {
      const g = settle(t, gapAt, 0.5);
      if (t < gapAt) return null;
      const L = 44;
      return <div style={{ position: 'absolute', left: 0, right: 0, top: 676, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: clamp(g * 3), transform: `translateY(${(1 - clamp(g)) * 20}px)` }}>
        <span style={{ ...textBase(40, 900), color: S.muted }}>离</span>
        <Img src={staticFile(MODELS.opus.logo)} style={{ width: L, height: L, objectFit: 'contain' }} />
        <span style={{ ...textBase(40, 900), color: S.ink }}>Claude</span>
        <span style={{ ...textBase(40, 900), color: S.muted }}>和</span>
        <Img src={staticFile(MODELS.gpt.logo)} style={{ width: L, height: L, objectFit: 'contain' }} />
        <span style={{ ...textBase(40, 900), color: S.ink }}>GPT</span>
        <span style={{ ...textBase(40, 900), color: S.accent }}>还有差距</span>
      </div>;
    })()}
  </div>;
}

const MC = (i: number): Box => ({ x: 960 - (3 * 440 + 2 * 60) / 2 + i * 500, y: 210, w: 440, h: 460 });
function ModelCard({ t, at, i, m, name, status, dim = 0, lift = 0, box, z = 10 }: { t: number; at: number; i: number; m: ModelKey; name: string; status?: { text: string; at: number; color: string }; dim?: number; lift?: number; box?: Box; z?: number }) {
  if (t < at) return null;
  const e = settle(t, at, 0.55);
  const b = box ?? MC(i);
  const st = status ? p(t, status.at, status.at + 0.3) : 0;
  return <div style={{ ...abs(b), borderRadius: 36, background: '#fff', boxShadow: lift > 0 ? `0 ${22 + 22 * lift}px ${40 + 20 * lift}px rgba(0,0,0,${0.13 + 0.1 * lift})` : S.shadow,
    opacity: clamp(e * 3) * mix(1, 0.5, dim), filter: dim > 0.01 ? `grayscale(${dim})` : undefined, transform: `translateY(${(1 - clamp(e)) * 70 - lift * 30}px)`, zIndex: z,
    display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 70, gap: 30 }}>
    <Img src={staticFile(MODELS[m].logo)} style={{ width: 150, height: 150, objectFit: 'contain', borderRadius: 32 }} />
    <span style={{ ...textBase(52, 900), color: S.ink, whiteSpace: 'nowrap' }}>{name}</span>
    {status && <span style={{ ...textBase(40, 900), color: status.color, opacity: st, transform: `translateY(${(1 - st) * 14}px)` }}>{status.text}</span>}
  </div>;
}

export const S10: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S10', n);
  const seg = segSec('S10');
  // c0：logo 回到中央 + 问句
  const logoE = settle(t, 0.05, 0.6);
  const toCard = quintic(t, c(1) - 0.1, c(1) + 0.5);
  // 成绩单
  const markAt = [c(2) + 0.1, c(2) + 1.35, c(4) + 1.25, c(4) + 0.75, c(4) + 0.1];
  const rowLit = (i: number) => {
    const a = markAt[i];
    const own = p(t, a, a + 0.25) * (1 - p(t, a + 1.0, a + 1.4));
    // “离 Claude 和 GPT 还有差距”：前端、游戏两行再一起亮一次
    const gap = i < 2 ? p(t, c(3) + 0.9, c(3) + 1.2) * (1 - p(t, c(4) - 0.4, c(4) - 0.1)) : 0;
    return Math.max(own, gap);
  };
  const cardOut = q(t, c(5) - 0.05, c(5) + 0.4);
  // 三张模型卡
  const frostAt = c(9) + 0.05;
  const frost = p(t, frostAt, frostAt + 0.35) * (1 - q(t, c(10) - 0.35, c(10) - 0.05));
  const gLift = p(t, c(8) + 0.1, c(8) + 0.5);
  const toCenter = quintic(t, frostAt, frostAt + 0.6) * (1 - quintic(t, c(10) - 0.35, c(10) + 0.2));
  const cardsOut = q(t, c(10) - 0.25, c(10) + 0.15);
  const gBox: Box = { x: mix(MC(2).x, 960 - 220, toCenter), y: mix(MC(2).y, 150, toCenter), w: 440, h: 460 };
  // 建议
  const tip1 = c(10) + 0.1, tip2 = c(10) + 2.15;
  const refIn = settle(t, c(11) + 0.75, 0.5);

  return <Frame>
    {/* c0 */}
    {toCard < 1 && <>
      <div style={{ position: 'absolute', left: 960 - 130, top: mix(230, CARD.y + 36, toCard), width: 260, height: 260, opacity: clamp(logoE * 3) * (1 - toCard),
        transform: `scale(${mix(0.8, 1, clamp(logoE)) * mix(1, 0.25, toCard)})`, transformOrigin: '50% 0' }}>
        <Img src={staticFile(MODELS.gemini.logo)} style={{ width: 260, height: 260, objectFit: 'contain' }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', opacity: clamp(logoE * 3) * (1 - toCard), transform: `translateY(${(1 - clamp(logoE)) * 30 - toCard * 200}px)` }}>
        <span style={{ ...textBase(96, 900), color: S.ink }}>Gemini 4</span>
      </div>
      <BlackPill t={t} cx={960} cy={720} text="重振威风了吗？" keyWord="重振威风" size={64} at={0.85} out={c(1) - 0.2} />
    </>}

    {/* c1–c4：成绩单 */}
    {t >= c(1) - 0.05 && cardOut < 1 && <div style={{ position: 'absolute', inset: 0, ...(cardOut > 0 ? sink(cardOut) : {}) }}>
      <ReportCard t={t} at={c(1) - 0.05} markAt={markAt} rowLit={rowLit} gapAt={c(3) + 0.1} />
      <TipPill t={t} at={c(1) + 0.55} cx={CARD.x + CARD.w - 160} cy={CARD.y + 68} text="有好有坏" mark="mid" size={40} dark />
    </div>}

    {/* c6–c9：三张模型卡 → 白毛玻璃 + 主卡 + 胶囊 */}
    {t >= c(6) - 0.1 && cardsOut < 1 && <div style={{ position: 'absolute', inset: 0, ...(cardsOut > 0 ? sink(cardsOut) : {}) }}>
      <ModelCard t={t} at={c(6) - 0.05} i={0} m="claudeCode" name="Claude Code" />
      <Stamp t={t} at={c(6) + 1.05} cx={MC(0).x + 220} cy={MC(0).y + 400} text="疯狂封号" size={50} rot={-10} />
      <ModelCard t={t} at={c(7) - 0.05} i={1} m="gpt" name="GPT" status={{ text: '也就那样', at: c(7) + 0.75, color: S.faint }} dim={p(t, c(7) + 0.75, c(7) + 1.1) * 0.8} />
      {frost > 0 && <div style={{ position: 'absolute', inset: 0, background: `rgba(250,250,252,${0.6 * frost})`, backdropFilter: `blur(${16 * frost}px)`, zIndex: 80 }} />}
      <ModelCard t={t} at={c(8) - 0.1} i={2} m="gemini" name="Gemini 4" lift={gLift} box={gBox} z={86} />
      <BlackPill t={t} cx={960} cy={720} text="能用的另一个选择" keyWord="另一个选择" size={64} at={frostAt + 0.3} out={c(10) - 0.35} style={{ zIndex: 88 }} />
    </div>}

    {/* c10–c12：两条建议 + 两侧小卡（对称 Z 形），结尾整组轻收到中间停稳 */}
    {t >= tip1 - 0.05 && (() => {
      const FS = 58, gap = 44, CW = 230, CH = 260;
      const w1 = tipWidth('写文案、做研究', FS), w2 = tipWidth('前端：记得给它一张参考图', FS);
      const r1 = CW + gap + w1, r2 = w2 + gap + CW;
      const y1 = 345, y2 = 565;                      // 整组中心约 y 455
      const x1 = 960 - r1 / 2, x2 = 960 - r2 / 2;
      const draftIn = settle(t, tip1 + 0.35, 0.5);
      const pull = quintic(t, c(12) + 0.05, c(12) + 0.6);         // 结尾：全部收向中心，合成一枚胶囊
      const gone = p(t, c(12) + 0.35, c(12) + 0.6);
      return <>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${mix(1, 0.12, pull)})`, transformOrigin: '960px 470px', opacity: 1 - gone }}>
        {/* 左上：小改写稿卡 */}
        {t >= tip1 + 0.35 && <div style={{ position: 'absolute', left: x1 + pull * 30, top: y1 - CH / 2, width: CW, height: CH, borderRadius: 24, background: '#fff', boxShadow: '0 16px 32px rgba(0,0,0,0.16)', overflow: 'hidden',
          opacity: clamp(draftIn * 3), transform: `translateX(${(1 - clamp(draftIn)) * -160}px) rotate(${mix(-8, -4, clamp(draftIn))}deg)` }}>
          <div style={{ height: 64, borderBottom: '2px solid #ececf0', display: 'flex', alignItems: 'center', gap: 10, paddingLeft: 20 }}>
            <Img src={staticFile(MODELS.gemini.logo)} style={{ width: 34, height: 34, objectFit: 'contain' }} />
            <span style={{ ...textBase(26, 900), color: S.ink }}>改写稿</span>
          </div>
          {[0.9, 0.75, 0.85, 0.6, 0.8, 0.5].map((w, i) => <div key={i} style={{ position: 'absolute', left: 20, top: 88 + i * 26, width: (CW - 40) * w, height: 12, borderRadius: 6, background: i < 2 ? S.ink : '#dcdce1' }} />)}
        </div>}
        <TipPill t={t} at={tip1} cx={x1 + CW + gap + w1 / 2 - pull * 10} cy={y1} text="写文案、做研究" keyWord="写文案、做研究" mark="good" size={FS} />
        <TipPill t={t} at={tip2} cx={x2 + w2 / 2 + pull * 10} cy={y2} text="前端：记得给它一张参考图" keyWord="参考图" mark="mid" size={FS} />
        {/* 右下：参考图卡 */}
        {t >= c(11) + 0.75 && <div style={{ position: 'absolute', left: x2 + w2 + gap - pull * 30, top: y2 - CH / 2, width: CW, height: CH, borderRadius: 24, background: '#fff', boxShadow: '0 16px 32px rgba(0,0,0,0.18)', overflow: 'hidden',
          opacity: clamp(refIn * 3), transform: `translateX(${(1 - clamp(refIn)) * 160}px) rotate(${mix(8, 4, clamp(refIn))}deg)` }}>
          <svg width={CW} height={CH} viewBox={`0 0 ${CW} ${CH}`}>
            <rect x={0} y={0} width={CW} height={CH} fill="#f1eefc" />
            <circle cx={168} cy={64} r={24} fill={S.accent} opacity={0.8} />
            <path d={`M0 ${CH - 40} L70 110 L120 170 L156 132 L${CW} ${CH - 30} L${CW} ${CH} L0 ${CH} Z`} fill={S.ink} opacity={0.85} />
          </svg>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 14, textAlign: 'center', ...textBase(26, 900), color: S.ink }}>参考图</div>
        </div>}
      </div>
      <BlackPill t={t} cx={960} cy={470} text="以上就是本期的内容" size={64} at={c(12) + 0.38} />
      </>;
    })()}

    <Sfx name="woosh" at={0.05} />
    <Sfx name="pop" at={0.85} />
    <Sfx name="whoosh-short" at={c(1) - 0.05} />
    <Sfx name="pop" at={markAt[0]} />
    <Sfx name="pop" at={markAt[1]} />
    <Sfx name="pop" at={c(3) + 0.1} />
    <Sfx name="pop" at={markAt[4]} />
    <Sfx name="pop" at={markAt[3]} />
    <Sfx name="pop" at={markAt[2]} />
    <Sfx name="woosh" at={c(5) - 0.05} />
    <Sfx name="pop" at={c(6) - 0.05} />
    <Sfx name="click" at={c(6) + 1.05} />
    <Sfx name="pop" at={c(7) - 0.05} />
    <Sfx name="pop" at={c(8) - 0.1} />
    <Sfx name="whoosh-short" at={frostAt} />
    <Sfx name="woosh" at={c(10) - 0.25} />
    <Sfx name="pop" at={tip1} />
    <Sfx name="pop" at={tip2} />
    <Sfx name="slide" at={c(11) + 0.75} volume={0.4} />
    <Sfx name="slide" at={tip1 + 0.35} volume={0.35} />
    <Sfx name="whoosh-short" at={c(12) + 0.05} />
    <Sfx name="pop" at={c(12) + 0.38} />
  </Frame>;
};
