// FredTalk 2.5 distribution: fred-chapter-transitions-wave2-20261014
// T12z 电梯到站（快过渡 3s）：白底上方一枚黑色楼层胶囊，序号从上一章滚到本章；“到站”后下方白卡里的两扇黑门向两边滑开，门后是本章标签和章节名。
// 观众要看懂的变化：电梯门关着、楼层从上一章跳到本章 → 门向两边打开 → 章节名。
// 动作来源：楼层显示的逐位滚动（沿 T12t）+ 双开门 wipe() 拉开（门在白卡里裁切）。和 T12p（百叶黑条）、T12t（黑白分屏）、T12l（黑圆扩散）动作不同。
import React from 'react';
import { S, cueAt, mix, p, q, textWidth, wipe } from '../kit/theme';
import { Frame, Handoff, HandoffProps, Pill, Sfx, Surface, textBase, useT } from '../kit/ui';
import { fit, pad2, partLabel, splitTitle } from './_shared';

export type ElevatorProps = HandoffProps & {
  index: number;
  label: string;        // 留空用「第N部分」
  title: string;
  cues?: number[];      // [0]=楼层开始跳，[1]=开门
};

export const elevatorDefaults: ElevatorProps = {
  index: 4,
  label: '',
  title: '视频自动配字幕',
};

const CARD = { x: 960 - 640, y: 320, w: 1280, h: 640 }, PILL = { w: 340, h: 140, y: 136 }, NUM = 92, LAB = 54;

export function Elevator(props: Partial<ElevatorProps>) {
  const c = { ...elevatorDefaults, ...props };
  const t = useT();
  const label = partLabel(c.index, c.label);
  const rollAt = cueAt(c.cues, 0, 0.36);
  const openAt = cueAt(c.cues, 1, rollAt + 0.62);

  const appear = p(t, 0, 0.36);
  const roll = q(t, rollAt, rollAt + 0.5);
  const open = wipe(t, openAt, openAt + 0.7);
  const from = pad2(c.index - 1), to = pad2(c.index);

  const lines = splitTitle(c.title, 8.5);
  const tSize = Math.min(140, ...lines.map((l) => fit(l, 140, CARD.w - 180)));
  const blockH = LAB * 1.16 + 22 + lines.length * tSize * 1.1;
  const inner = mix(0.94, 1, q(t, openAt, openAt + 0.7));

  // 楼层显示：变化的位竖向滚动
  const dW = textWidth('0', NUM) * 1.1, LH = NUM * 1.05;
  const tri = 22;
  const pillX = 960 - PILL.w / 2;

  return <Frame>
    <Handoff enter={c.enter} exit={c.exit} exitAt={c.exitAt}>
      <div style={{ position: 'absolute', inset: 0, opacity: appear, transform: `translateY(${(1 - appear) * 50}px)` }}>
        <Pill box={{ x: pillX, y: PILL.y, w: PILL.w, h: PILL.h }} style={{ gap: 26 }}>
          {/* 上行三角：电梯的方向指示，不是装饰 */}
          <div style={{ width: 0, height: 0, borderLeft: `${tri}px solid transparent`, borderRight: `${tri}px solid transparent`, borderBottom: `${tri * 1.5}px solid ${S.accentDark}`, opacity: t < openAt ? 1 : 1 - q(t, openAt, openAt + 0.3) * 0.6 }} />
          <div style={{ display: 'flex' }}>
            {[0, 1].map((i) => {
              const changes = from[i] !== to[i];
              return <div key={i} style={{ width: dW, height: LH, overflow: 'hidden', position: 'relative' }}>
                <div style={{ position: 'absolute', left: 0, top: changes ? -roll * LH : 0, width: dW }}>
                  {(changes ? [from[i], to[i]] : [to[i]]).map((d, k) => <div key={k} style={{ height: LH, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ ...textBase(NUM, 900), lineHeight: 1, color: '#fff' }}>{d}</span>
                  </div>)}
                </div>
              </div>;
            })}
          </div>
        </Pill>
        <Surface box={CARD}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: (CARD.h - blockH) / 2, textAlign: 'center', transform: `scale(${inner})`, opacity: open > 0.002 ? 1 : 0 }}>
            <div style={{ ...textBase(LAB, 600), color: S.accent, letterSpacing: 4 }}>{label}</div>
            {lines.map((l, i) => <div key={i} style={{ ...textBase(tSize, 400, S.display), lineHeight: 1.1, color: S.ink, marginTop: i === 0 ? 22 : 0 }}>{l}</div>)}
          </div>
          {/* 两扇门：中缝留 6px 透光 */}
          <div style={{ position: 'absolute', left: -open * CARD.w / 2, top: 0, width: CARD.w / 2 - 3, height: CARD.h, background: S.dark }} />
          <div style={{ position: 'absolute', left: CARD.w / 2 + 3 + open * CARD.w / 2, top: 0, width: CARD.w / 2 - 3, height: CARD.h, background: S.dark }} />
        </Surface>
      </div>
    </Handoff>
    <Sfx name="pop" at={0.02} volume={0.35} />
    <Sfx name="pop" at={rollAt + 0.5} volume={0.4} />
    <Sfx name="slide" at={openAt} />
  </Frame>;
}
