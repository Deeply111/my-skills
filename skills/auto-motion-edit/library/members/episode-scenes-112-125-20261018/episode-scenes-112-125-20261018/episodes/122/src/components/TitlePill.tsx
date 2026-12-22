// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 动作来源：T20i-PullBack 的标题黑胶囊（落下 + 轻缩放入场，深底紫强调），本期拆出来压在沙盘画面下沿，加了退场。
import React from 'react';
import { S, clamp, mix, p, textWidth } from '../kit/theme';
import { Sfx, textBase, useT } from '../kit/ui';
import { fit, splitHighlight } from './_shared';

export function TitlePill({ title, highlight = '', at, out, y = 930, max = 84, sfx = true }: {
  title: string; highlight?: string; at: number; out?: number; y?: number; max?: number; sfx?: boolean;
}) {
  const t = useT();
  const size = fit(title, max, 1500);
  const PH = size * 1.62, PW = textWidth(title, size) + PH * 1.05;
  const enter = p(t, at, at + 0.42);
  const leave = out === undefined ? 0 : p(t, out, out + 0.3);
  if (enter <= 0 || leave >= 1) return sfx ? <Sfx name="pop" at={at + 0.1} volume={0.35} /> : null;
  const [a, hl, b] = splitHighlight(title, highlight);
  return <>
    <div style={{
      position: 'absolute', left: 960 - PW / 2, top: y - PH / 2, width: PW, height: PH, borderRadius: PH / 2,
      background: S.dark, boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center', justifyContent: 'center',
      opacity: clamp(enter * 4) * (1 - leave),
      transform: `translateY(${(1 - enter) * 46 + leave * 30}px) scale(${mix(1.1, 1, enter) * mix(1, 0.94, leave)})`,
    }}>
      <span style={{ ...textBase(size, 400, S.display), color: '#fff', whiteSpace: 'nowrap' }}>{a}<span style={{ color: S.accentDark }}>{hl}</span>{b}</span>
    </div>
    {sfx && <Sfx name="pop" at={at + 0.1} volume={0.35} />}
  </>;
}
