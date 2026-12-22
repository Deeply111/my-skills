// FredTalk 2.5 distribution: fred-chapter-transitions-wave2-20261014
// T23d 地平线（快过渡 3s）：黑底一条白线从左划过整个画面；序号从线下“升起”到线上方，标签和章节名从线里“落下”到线下方；最后横线收短到和文字一样宽。
// 观众要看懂的变化：一条横线划过画面 → 序号从线上升起、章节名从线下落出。
// 动作来源：wipe() 擦出横线（C034）+ 以线为裁切边的上下对开揭示（motion-craft 第 5 节）+ 线条同进度收短。和 T12e（白条自下而上打开）、T12t（黑白分屏）、T12p（百叶）动作不同。
import React from 'react';
import { S, cueAt, mix, p, q, textWidth, wipe } from '../kit/theme';
import { Frame, Handoff, HandoffProps, Sfx, textBase, useT } from '../kit/ui';
import { fit, pad2, partLabel } from './_shared';

export type HorizonLineProps = HandoffProps & {
  index: number;
  label: string;        // 留空用「第N部分」
  title: string;
  cues?: number[];      // [0]=序号升起，[1]=横线收短
};

export const horizonLineDefaults: HorizonLineProps = {
  index: 5,
  label: '',
  title: '图片无损放大',
};

const NUM = 300, LAB = 54, LINE = 6, GAP_UP = 26, GAP_DN = 40;

export function HorizonLine(props: Partial<HorizonLineProps>) {
  const c = { ...horizonLineDefaults, ...props };
  const t = useT();
  const num = pad2(c.index), label = partLabel(c.index, c.label);
  const riseAt = cueAt(c.cues, 0, 0.44);
  const shrinkAt = cueAt(c.cues, 1, riseAt + 0.62);

  const tSize = fit(c.title, 150, 1640);
  const blockH = LAB * 1.16 + 14 + tSize * 1.12;
  const NH = NUM * 0.86;   // 数字字形高度（行高 1 的 em 框里，上下留白约 7%）
  const total = NH + GAP_UP + LINE + GAP_DN + blockH;
  const lineY = (1080 - total) / 2 + NH + GAP_UP;

  const draw = wipe(t, 0.04, 0.5);
  const rise = p(t, riseAt, riseAt + 0.5);
  const drop = p(t, riseAt + 0.1, riseAt + 0.6);
  const sh = q(t, shrinkAt, shrinkAt + 0.6);
  const groupW = Math.max(textWidth(num, NUM), textWidth(c.title, tSize), textWidth(label, LAB)) + 120;
  const lineX = mix(0, 960 - groupW / 2, sh), lineW = mix(1920, groupW, sh);

  return <Frame dark>
    <Handoff enter={c.enter} exit={c.exit} exitAt={c.exitAt}>
      {/* 线上：序号从线下面升上来 */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: lineY, overflow: 'hidden' }}>
        <div style={{
          ...textBase(NUM, 900), lineHeight: 1, position: 'absolute', left: 0, right: 0, top: lineY - GAP_UP - NUM * 0.93, textAlign: 'center',
          color: '#fff', fontVariantNumeric: 'tabular-nums', transform: `translateY(${(1 - rise) * (NUM + GAP_UP)}px)`,
        }}>{num}</div>
      </div>
      {/* 线下：标签与章节名从线里落下来 */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: lineY + LINE, bottom: 0, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: GAP_DN, textAlign: 'center', transform: `translateY(${-(1 - drop) * (blockH + GAP_DN)}px)` }}>
          <div style={{ ...textBase(LAB, 600), color: S.accentDark, letterSpacing: 4 }}>{label}</div>
          <div style={{ ...textBase(tSize, 400, S.display), lineHeight: 1.12, color: '#fff', marginTop: 14 }}>{c.title}</div>
        </div>
      </div>
      <div style={{
        position: 'absolute', left: lineX, top: lineY, width: lineW, height: LINE, borderRadius: LINE / 2, background: '#fff',
        clipPath: `inset(0 ${100 * (1 - draw)}% 0 0)`,
      }} />
    </Handoff>
    <Sfx name="whoosh-short" at={0.04} />
    <Sfx name="pop" at={riseAt} volume={0.45} />
    <Sfx name="slide" at={shrinkAt} volume={0.35} />
  </Frame>;
}
