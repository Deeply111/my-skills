// FredTalk 2.5 distribution: fred-chapter-transitions-wave2-20261014
// T12u 灌满序号（快过渡 3s）：黑底上一个只有白色描边的空心大序号，白色从下往上灌进去（液面带轻微波纹），灌满后整组上移，章节名从下方推出。
// 观众要看懂的变化：空心的本章序号 → 从下往上灌满变实心 → 章节名接出。
// 动作来源：进度“装满”的物理隐喻，用 clipPath 多边形做液面（motion-craft 第 5 节裁切擦出）；章节名揭出沿 T12k 的逐行裁切上推。和 T12o（穿过数字）、T12q（乱码锁定）动作不同。
import React from 'react';
import { S, cueAt, mix, p, q, textWidth } from '../kit/theme';
import { Frame, Handoff, HandoffProps, Sfx, textBase, useT } from '../kit/ui';
import { fit, pad2, partLabel } from './_shared';

export type FillUpProps = HandoffProps & {
  index: number;      // 本章序号
  label: string;      // 小标签；留空用「第N部分」
  title: string;      // 本章名
  cues?: number[];    // [0]=开始灌，[1]=章节名出现
};

export const fillUpDefaults: FillUpProps = {
  index: 2,
  label: '',
  title: 'PDF 一键翻译',
};

const NUM = 440, LAB = 54, STROKE = 7;

export function FillUp(props: Partial<FillUpProps>) {
  const c = { ...fillUpDefaults, ...props };
  const t = useT();
  const num = pad2(c.index), label = partLabel(c.index, c.label);
  const fillAt = cueAt(c.cues, 0, 0.3);
  const titleAt = cueAt(c.cues, 1, fillAt + 0.95);

  // 终态版式：序号在上，标签 + 章节名在下，整组垂直居中
  const NW = textWidth(num, NUM) * 1.15 + 60, NH = NUM;
  const tSize = fit(c.title, 150, 1640);
  const stackH = NH + 36 + LAB * 1.16 + 14 + tSize * 1.12;
  const topEnd = (1080 - stackH) / 2;
  const lift = p(t, titleAt - 0.1, titleAt + 0.45);
  const numTop = mix(540 - NH / 2, topEnd, lift);
  const textTop = topEnd + NH + 36;

  const appear = p(t, 0, 0.35);
  const fill = q(t, fillAt, fillAt + 0.9);
  // 液面：从字形底部升到顶部；波纹在中途最大，灌满时归零
  const level = mix(NH * 0.92, -24, fill);
  const amp = 15 * Math.sin(Math.PI * fill);
  const pts: string[] = [];
  for (let i = 0; i <= 32; i++) {
    const x = (NW * i) / 32;
    pts.push(`${x.toFixed(1)}px ${(level + amp * Math.sin((i / 32) * Math.PI * 3 + t * 9)).toFixed(1)}px`);
  }
  pts.push(`${NW}px ${NH + 40}px`, `0px ${NH + 40}px`);

  const lab = p(t, titleAt, titleAt + 0.4);
  const ti = p(t, titleAt + 0.08, titleAt + 0.56);
  const digit: React.CSSProperties = {
    ...textBase(NUM, 900), lineHeight: 1, position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontVariantNumeric: 'tabular-nums',
  };

  return <Frame dark>
    <Handoff enter={c.enter} exit={c.exit} exitAt={c.exitAt}>
      <div style={{
        position: 'absolute', left: 960 - NW / 2, top: numTop, width: NW, height: NH,
        opacity: appear, transform: `scale(${mix(0.94, 1, appear)})`, transformOrigin: '50% 50%',
      }}>
        <div style={{ ...digit, color: 'transparent', WebkitTextStroke: `${STROKE}px #fff` }}>{num}</div>
        <div style={{ ...digit, color: '#fff', clipPath: `polygon(${pts.join(', ')})` }}>{num}</div>
      </div>
      <div style={{
        ...textBase(LAB, 600), position: 'absolute', left: 0, right: 0, top: textTop, textAlign: 'center',
        color: S.accentDark, letterSpacing: 4, opacity: lab, transform: `translateY(${(1 - lab) * 18}px)`,
      }}>{label}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: textTop + LAB * 1.16 + 14, height: tSize * 1.12, overflow: 'hidden', textAlign: 'center' }}>
        <div style={{ ...textBase(tSize, 400, S.display), lineHeight: 1.12, color: '#fff', transform: `translateY(${(1 - ti) * tSize * 1.12}px)` }}>{c.title}</div>
      </div>
    </Handoff>
    <Sfx name="whoosh-short" at={fillAt} />
    <Sfx name="pop" at={titleAt} volume={0.4} />
  </Frame>;
}
