// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S18：结尾——S17 的叠层（s17-Stack，T13a 本期适配）三块压进底座合成一块黑板 → 长成大黑胶囊“Opus 5.5 太强了”（呼应 S01 的大胶囊，紫色只染 5.5）
//      → “你一定要去用上”小黑胶囊落在下面 → 两颗胶囊压成一条线，线向下展开成仓库卡（直接复用 S02 的 RepoCard116，呼应开头）+ 紫字“2.0”徽标
//      → “显著的进步”：仓库卡让到左边，右侧 T21d SaveChecklist 的逐条打勾动作（本期写在这里）把四件事一条条勾上 → “以上就是本期的内容”停稳结束。
// 首帧 = S17 末态（三块已点亮并抬起）。结尾不加行动号召组件。
import React from 'react';
import { cue } from '../lib/shell';
import { S, accentOn, clamp, mix, p, q, springAt, textWidth } from '../kit/theme';
import { Box, Frame, Pill, Sfx, Surface, textBase, useT } from '../kit/ui';
import { FOUR } from '../components/handoff';
import { BASE_FRONT, Stack116 } from '../components/s17-Stack';
import { RepoCard116, repoLayout116 } from '../components/s02-RepoCard';
import { boxLerp } from '../components/s14-Shelf';

const ID = 'S18';
const BIG: Box = { x: 960 - 660, y: 300, w: 1320, h: 220 };
const SUB: Box = { x: 960 - 330, y: 570, w: 660, h: 110 };
const CARD_TOP = 300;
const LIST: Box = { x: 960 - 632, y: 578, w: 1264, h: 302 };   // 仓库卡上移后，清单在下方铺满（主体 y 190–880）

function Check({ v }: { v: number }) {
  // 打勾：黑圆章弹出 + 白色对勾按长度画出
  return <svg width={64} height={64} viewBox="0 0 60 60" style={{ flex: 'none' }}>
    <circle cx={30} cy={30} r={v > 0 ? 28 * Math.min(1, 0.6 + v) : 26} fill={v > 0 ? S.dark : 'none'} stroke={v > 0 ? 'none' : S.faint} strokeWidth={4} />
    {v > 0 && <path d="M17 31 L26 40 L43 21" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round"
      strokeDasharray={40} strokeDashoffset={40 * (1 - clamp((v - 0.2) / 0.8))} />}
  </svg>;
}

export const S18: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue(ID, n);
  const c1 = c(1), c2 = c(2), c3 = c(3), c4 = c(4), c5 = c(5);

  // —— 叠层 → 一块黑板 → 大胶囊 ——
  const merge = q(t, 0.2, 0.8);
  const grow = q(t, 0.8, 1.4);
  const bigBox = boxLerp(BASE_FRONT, BIG, grow);
  const w1 = p(t, c1, c1 + 0.35), w2 = p(t, c1 + 0.62, c1 + 0.95);
  const subIn = springAt(t, c2, 0.6);
  // —— 两颗胶囊压成一条线 → 仓库卡 ——
  const L = repoLayout116(CARD_TOP);
  const flat = q(t, c3 - 0.1, c3 + 0.25);
  const lineBox: Box = { x: L.cardX, y: CARD_TOP - 4, w: L.cardW, h: 8 };
  const open = q(t, c3 + 0.25, c3 + 0.85);
  const typeAt = c3 + 0.4, badgeAt = [c3 + 1.35, c3 + 1.7, c3 + 2.05];
  const v2At = c3 + 2.45;
  // —— 让位 + 打勾清单 ——
  const side = q(t, c4 - 0.1, c4 + 0.5);
  const GS = mix(1, 0.82, side);
  const gx = 0, gy = mix(0, 190 - CARD_TOP, side);
  const listIn = p(t, c4 + 0.35, c4 + 0.85);   // 等仓库卡让到上面再滑入，不交叠
  const tickAt = FOUR.map((_, i) => c4 + 0.7 + i * 0.55);
  const lift = p(t, c5, c5 + 0.35);

  const bigText = (op: number) => {
    const size = Math.min(150, (BIG.w - 160) / textWidth('Opus 5.5 太强了', 1));
    return <div style={{ display: 'flex', alignItems: 'baseline', gap: size * 0.3, opacity: op }}>
      <span style={{ ...textBase(size, 400, S.display), color: '#fff', clipPath: `inset(-20% ${100 * (1 - w1)}% -20% 0)` }}>Opus <span style={{ color: accentOn(true) }}>5.5</span></span>
      <span style={{ ...textBase(size, 400, S.display), color: '#fff', clipPath: `inset(-20% ${100 * (1 - w2)}% -20% 0)` }}>太强了</span>
    </div>;
  };

  return <Frame>
    {t < 0.8 && <Stack116 t={t} baseText={1} land={[-10, -10, -10]} lit={[-10, -10, -10]} liftAt={-10} merge={merge} />}
    {t >= 0.8 && flat < 1 && <>
      {/* 大胶囊（底座长成） */}
      <Pill box={{ ...bigBox, y: mix(bigBox.y, lineBox.y, flat), h: mix(bigBox.h, lineBox.h, flat), x: mix(bigBox.x, lineBox.x, flat), w: mix(bigBox.w, lineBox.w, flat) }}
        style={{ borderRadius: mix(22, bigBox.h / 2, grow) * (1 - flat) + 4 * flat }}>
        {bigText(1 - clamp(flat * 4))}
      </Pill>
      {t >= c2 && <Pill box={{ ...SUB, y: mix(SUB.y, lineBox.y, flat), h: mix(SUB.h, 8, flat) }} style={{ transform: `translateY(${(1 - clamp(subIn)) * -60}px) scale(${mix(0.7, 1, clamp(subIn))})`, opacity: clamp((t - c2) / 0.1) * (1 - clamp(flat * 1.5)) }}>
        <span style={{ ...textBase(64, 400, S.display), color: '#fff', opacity: 1 - clamp(flat * 4) }}>你一定要去用上</span>
      </Pill>}
    </>}

    {/* 仓库卡（S02 同一张）+ “2.0” 徽标；讲“进步”时让到左边 */}
    {flat >= 1 && <div style={{ position: 'absolute', inset: 0, transformOrigin: `960px ${CARD_TOP}px`, transform: `translate(${gx}px, ${gy}px) scale(${GS})` }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: `960px ${CARD_TOP + L.cardH / 2}px`, transform: `scale(${1 + 0.03 * lift})` }}>
        <RepoCard116 t={t} open={open} line={lineBox} typeAt={typeAt} typeDur={0.85} at={badgeAt} top={CARD_TOP} />
      </div>
      {t >= v2At && (() => {
        const s = springAt(t, v2At, 0.55);
        const b: Box = { x: L.cardX + L.cardW - 130, y: CARD_TOP - 58, w: 210, h: 110 };
        return <Pill box={b} style={{ transform: `rotate(-6deg) scale(${mix(1.6, 1, clamp(s)) * (s > 1 ? s : 1)})`, opacity: clamp((t - v2At) / 0.08), zIndex: 20 }}>
          <span style={{ ...textBase(76, 900), color: accentOn(true) }}>2.0</span>
        </Pill>;
      })()}
    </div>}

    {/* 四件事打勾清单（T21d 的逐条打勾动作） */}
    {listIn > 0 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(listIn * 3), transform: `translateY(${(1 - listIn) * 90}px)` }}>
      <Surface box={LIST}>
        <div style={{ position: 'absolute', left: 70, top: 34, ...textBase(44, 900), color: S.muted }}>Opus 5.5 做的四件事</div>
        {FOUR.map((txt, i) => {
          const v = p(t, tickAt[i], tickAt[i] + 0.4);
          return <div key={i} style={{ position: 'absolute', left: 70 + (i % 2) * 600, top: 112 + Math.floor(i / 2) * 92, display: 'flex', alignItems: 'center', gap: 26 }}>
            <Check v={v} />
            <span style={{ ...textBase(52, v > 0.3 ? 900 : 500), color: v > 0.3 ? S.ink : S.faint }}>{txt}</span>
          </div>;
        })}
      </Surface>
    </div>}

    <Sfx name="woosh" at={0.2} volume={0.4} />
    <Sfx name="pop" at={c1} volume={0.45} />
    <Sfx name="pop" at={c2} volume={0.4} />
    <Sfx name="whoosh-short" at={c3 - 0.1} volume={0.4} />
    <Sfx name="typing" at={typeAt} volume={0.4} duration={Math.round(0.85 * 60)} />
    {badgeAt.map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.35} />)}
    <Sfx name="pop" at={v2At} volume={0.45} />
    <Sfx name="slide" at={c4 - 0.1} volume={0.4} />
    {tickAt.map((a, i) => <Sfx key={`k${i}`} name="pop" at={a} volume={0.35} />)}
  </Frame>;
};
