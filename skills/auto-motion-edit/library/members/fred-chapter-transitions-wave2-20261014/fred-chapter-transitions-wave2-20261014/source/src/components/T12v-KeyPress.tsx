// FredTalk 2.5 distribution: fred-chapter-transitions-wave2-20261014
// T12v 按下数字键（快过渡 3s）：白底上一排白色键帽（1…N），本章那颗被按下去、键面数字变紫，其余键退淡；整排上移，章节名在下方推出。
// 观众要看懂的变化：一排数字键 → 本章那颗被按下 → 章节名接出。
// 动作来源：键盘按键的“按下—半回弹锁住”；键帽 = 白卡 + 浅灰底座（MacWindow light 栏色）。和 T12r（胶囊横移到正中）、T12b（方块抽出胶囊）动作不同。
import React from 'react';
import { S, cueAt, mix, p, q } from '../kit/theme';
import { Frame, Handoff, HandoffProps, Sfx, textBase, useT } from '../kit/ui';
import { fit, partLabel } from './_shared';

export type KeyPressProps = HandoffProps & {
  index: number;      // 本章序号（第几颗键被按下）
  total: number;      // 一共几章（键的数量，至少等于 index）
  label: string;      // 留空用「第N部分」
  title: string;
  cues?: number[];    // [0]=按下，[1]=章节名出现
};

export const keyPressDefaults: KeyPressProps = {
  index: 3,
  total: 5,
  label: '',
  title: '语音输入法',
};

const GAP = 34, SKIRT = 22, LAB = 54, KR = 30;

export function KeyPress(props: Partial<KeyPressProps>) {
  const c = { ...keyPressDefaults, ...props };
  const t = useT();
  const n = Math.max(1, Math.max(c.total, c.index));
  const cur = Math.max(1, c.index) - 1;
  const label = partLabel(c.index, c.label);
  const pressAt = cueAt(c.cues, 0, 0.72);
  const titleAt = cueAt(c.cues, 1, pressAt + 0.42);

  const K = Math.min(220, (1640 - (n - 1) * GAP) / n);
  const rowW = n * K + (n - 1) * GAP, x0 = 960 - rowW / 2;
  const tSize = fit(c.title, 150, 1640);
  const stackH = K + SKIRT + 70 + LAB * 1.16 + 14 + tSize * 1.12;
  const topEnd = (1080 - stackH) / 2;
  const lift = p(t, titleAt - 0.1, titleAt + 0.45);
  const rowTop = mix(540 - (K + SKIRT) / 2, topEnd, lift);
  const textTop = topEnd + K + SKIRT + 70;

  // 按下：0.09s 到底，再回弹到 45% 锁住
  const press = q(t, pressAt, pressAt + 0.09) - 0.55 * q(t, pressAt + 0.14, pressAt + 0.36);
  const pressed = t >= pressAt;
  const dim = p(t, pressAt + 0.1, pressAt + 0.5);
  const lab = p(t, titleAt, titleAt + 0.4);
  const ti = p(t, titleAt + 0.08, titleAt + 0.56);

  return <Frame>
    <Handoff enter={c.enter} exit={c.exit} exitAt={c.exitAt}>
      {Array.from({ length: n }, (_, i) => {
        const e = p(t, 0.045 * i, 0.045 * i + 0.4);
        const me = i === cur;
        const down = me ? press * SKIRT * 0.9 : 0;
        return <div key={i} style={{
          position: 'absolute', left: x0 + i * (K + GAP), top: rowTop, width: K, height: K + SKIRT,
          opacity: e * (me ? 1 : mix(1, 0.3, dim)), transform: `translateY(${(1 - e) * 50}px)`,
        }}>
          <div style={{ position: 'absolute', left: 0, top: SKIRT, width: K, height: K, borderRadius: KR, background: '#f4f4f6', boxShadow: S.shadow }} />
          <div style={{
            position: 'absolute', left: 0, top: down, width: K, height: K, borderRadius: KR, background: '#fff',
            boxShadow: '0 2px 6px #0000001a', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ ...textBase(K * 0.5, 900), lineHeight: 1, color: me && pressed ? S.accent : S.ink }}>{i + 1}</span>
          </div>
        </div>;
      })}
      <div style={{
        ...textBase(LAB, 600), position: 'absolute', left: 0, right: 0, top: textTop, textAlign: 'center',
        color: S.accent, letterSpacing: 4, opacity: lab, transform: `translateY(${(1 - lab) * 18}px)`,
      }}>{label}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: textTop + LAB * 1.16 + 14, height: tSize * 1.12, overflow: 'hidden', textAlign: 'center' }}>
        <div style={{ ...textBase(tSize, 400, S.display), lineHeight: 1.12, color: S.ink, transform: `translateY(${(1 - ti) * tSize * 1.12}px)` }}>{c.title}</div>
      </div>
    </Handoff>
    <Sfx name="pop" at={0.02} volume={0.35} />
    <Sfx name="click" at={pressAt} />
    <Sfx name="pop" at={titleAt} volume={0.4} />
  </Frame>;
}
