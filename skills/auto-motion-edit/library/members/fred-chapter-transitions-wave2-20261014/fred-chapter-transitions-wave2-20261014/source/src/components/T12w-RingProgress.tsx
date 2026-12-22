// FredTalk 2.5 distribution: fred-chapter-transitions-wave2-20261014
// T12w 进度环（快过渡 3s）：黑底一个分段圆环，已讲完的格是白色，本章那一格用紫色走满，环心序号同步滚到本章；随后圆环缩小让到左边，章节名从右擦出。
// 观众要看懂的变化：进度环停在上一章 → 走到本章这一格 → 环收成徽章领出章节名。
// 动作来源：分段进度环（每格一章）；环心换数沿 T12t 的逐位滚动；“缩小让位 + 擦出”沿 T12b 同一进度驱动。和 T12g（直线进度滑块）、T12l（黑圆扩散）动作不同。
import React from 'react';
import { S, cueAt, mix, p, q, textWidth, wipe } from '../kit/theme';
import { Frame, Handoff, HandoffProps, Sfx, textBase, useT } from '../kit/ui';
import { fit, pad2, partLabel, splitTitle } from './_shared';

export type RingProgressProps = HandoffProps & {
  index: number;      // 本章序号
  total: number;      // 一共几章（环分几格）
  label: string;      // 留空用「第N部分」
  title: string;
  cues?: number[];    // [0]=本格走满，[1]=缩小让位、章节名出现
};

export const ringProgressDefaults: RingProgressProps = {
  index: 3,
  total: 5,
  label: '',
  title: '图片无损放大',
};

const R = 230, SW = 32, NUM = 190, LAB = 54, S1 = 0.52, GAP = 70;

const polar = (a: number, r: number) => [R + SW + r * Math.cos((a * Math.PI) / 180), R + SW + r * Math.sin((a * Math.PI) / 180)];
const arc = (a0: number, a1: number) => {
  const [x0, y0] = polar(a0, R), [x1, y1] = polar(a1, R);
  return `M ${x0} ${y0} A ${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
};

function Roll({ from, to, roll, size }: { from: string; to: string; roll: number; size: number }) {
  const w = textWidth('0', size) * 1.1, LH = size * 1.05;
  return <div style={{ display: 'flex' }}>
    {Array.from(to).map((d, i) => {
      const changes = from[i] !== d;
      return <div key={i} style={{ width: w, height: LH, overflow: 'hidden', position: 'relative' }}>
        <div style={{ position: 'absolute', left: 0, top: changes ? -roll * LH : 0, width: w }}>
          {(changes ? [from[i] ?? '', d] : [d]).map((x, k) => <div key={k} style={{ height: LH, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ ...textBase(size, 900), lineHeight: 1, color: '#fff' }}>{x}</span>
          </div>)}
        </div>
      </div>;
    })}
  </div>;
}

export function RingProgress(props: Partial<RingProgressProps>) {
  const c = { ...ringProgressDefaults, ...props };
  const t = useT();
  const n = Math.max(2, c.total, c.index);
  const cur = Math.max(1, c.index) - 1;
  const label = partLabel(c.index, c.label);
  const fillAt = cueAt(c.cues, 0, 0.4);
  const shrinkAt = cueAt(c.cues, 1, fillAt + 0.85);

  const appear = p(t, 0, 0.38);
  const fill = q(t, fillAt, fillAt + 0.6);
  const sh = q(t, shrinkAt, shrinkAt + 0.6);

  // 终态：缩小后的环 + 右侧标签与章节名，整组水平居中
  const D = (R + SW) * 2;
  const avail = 1680 - D * S1 - GAP;
  const lines = splitTitle(c.title, avail / 130);
  const tSize = Math.min(150, ...lines.map((l) => fit(l, 150, avail)));
  const blockW = Math.max(textWidth(label, LAB) + 8, ...lines.map((l) => textWidth(l, tSize)));
  const groupW = D * S1 + GAP + blockW;
  const ringCx = mix(960, 960 - groupW / 2 + (D * S1) / 2, sh);
  const scale = mix(1, S1, sh) * mix(0.9, 1, appear);
  const blockX = 960 - groupW / 2 + D * S1 + GAP;
  const blockH = LAB * 1.16 + 18 + lines.length * tSize * 1.1;

  const segA = 360 / n, gapA = ((SW + 22) / (2 * Math.PI * R)) * 360;
  const lab = p(t, shrinkAt + 0.4, shrinkAt + 0.8);

  return <Frame dark>
    <Handoff enter={c.enter} exit={c.exit} exitAt={c.exitAt}>
      <div style={{
        position: 'absolute', left: ringCx - D / 2, top: 540 - D / 2, width: D, height: D, opacity: appear,
        transform: `scale(${scale})`, transformOrigin: '50% 50%',
      }}>
        <svg width={D} height={D} style={{ position: 'absolute', inset: 0 }}>
          {Array.from({ length: n }, (_, i) => {
            const a0 = -90 + i * segA + gapA / 2, a1 = -90 + (i + 1) * segA - gapA / 2;
            const f = i < cur ? 1 : i === cur ? fill : 0;
            return <g key={i}>
              <path d={arc(a0, a1)} stroke="#ffffff24" strokeWidth={SW} fill="none" strokeLinecap="round" />
              {f > 0.002 && <path d={arc(a0, mix(a0, a1, f))} stroke={i === cur ? S.accentDark : '#fff'} strokeWidth={SW} fill="none" strokeLinecap="round" />}
            </g>;
          })}
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Roll from={pad2(c.index - 1)} to={pad2(c.index)} roll={fill} size={NUM} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: blockX, top: 540 - blockH / 2 }}>
        <div style={{ ...textBase(LAB, 600), color: S.accentDark, letterSpacing: 4, opacity: lab, transform: `translateX(${(1 - lab) * -30}px)` }}>{label}</div>
        {lines.map((l, i) => {
          const e = wipe(t, shrinkAt + 0.42 + i * 0.1, shrinkAt + 0.95 + i * 0.1);
          return <div key={i} style={{
            ...textBase(tSize, 400, S.display), lineHeight: 1.1, color: '#fff', marginTop: i === 0 ? 18 : 0,
            clipPath: `inset(0 ${100 * (1 - e)}% 0 0)`, transform: `translateX(${(1 - e) * -40}px)`,
          }}>{l}</div>;
        })}
      </div>
    </Handoff>
    <Sfx name="pop" at={0.02} volume={0.35} />
    <Sfx name="whoosh-short" at={fillAt} />
    <Sfx name="slide" at={shrinkAt} volume={0.4} />
  </Frame>;
}
