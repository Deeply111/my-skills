// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S14：新组件陈列①（对比、图表）——展示窗里实时渲染第三轮新组件：T18e LogoVersus（两方对冲）、T05i UnboxResult（两个包打开）、
//      T05h SyncVsCopy（拷贝 vs 同步），T15e 折线、T15f 圆环、T15g 排行翻起、T15h 测评表逐格落下。外框 = s14-Shelf（标签抽屉）。
// 首帧：严格等于 S13 末态——五个白底黑字标签（TABS），展示区空白。
// “第一类就是对比”：“对比”变黑，主窗从标签里抽出（T18e：Codex vs Opus 5.5 撞上、VS 落定）；“两个东西放在一起比”右侧两窗依次抽出；
// “一眼就可以看明白”：局部蒙版只亮 T05h（v1 停住、v2 跟着变）。
// “第二类就是图表”：三窗缩回“对比”，“图表”变黑，四个图表窗 2×2 抽出、各自演；“折线 圆环 排行 测评表”念到哪个，蒙版就亮哪个、窗轻轻抬起；
// “都有了”：蒙版撤掉，四窗全亮——这就是 S15 的首帧。
import React from 'react';
import { cue, cueEnd } from '../lib/shell';
import { clamp, p, q } from '../kit/theme';
import { Frame, Sfx, Spotlight, useT } from '../kit/ui';
import { COMPARE3, ShowWin, Tabs, ZOOM_BOX, boxLerp, drawerIn, drawerOut, tabCenter } from '../components/s14-Shelf';
import { CHART_WINS } from '../components/s14-Charts';
import { LogoVersus } from '../components/s14-T18e-LogoVersus';
import { UnboxResult } from '../components/s14-T05i-UnboxResult';
import { SyncVsCopy } from '../components/s14-T05h-SyncVsCopy';

const ID = 'S14';

export const S14: React.FC = () => {
  const t = useT();
  const c0 = cue(ID, 0), c1 = cue(ID, 1), c2 = cue(ID, 2), c3 = cue(ID, 3), c5 = cue(ID, 5);

  // 标签：对比 → 图表
  const sel0 = p(t, c0, c0 + 0.25) * (1 - p(t, c3, c3 + 0.25));
  const sel1 = p(t, c3, c3 + 0.25);

  // 对比三窗：抽出 / 缩回“对比”
  const cmp = [
    { box: COMPARE3[0], emerge: c0 + 0.13, from: c0 + 0.33, el: <LogoVersus left={{ logo: 'media/x6-logo-codex.png', name: 'Codex' }} right={{ logo: null, name: 'Opus 5.5' }} /> },
    { box: COMPARE3[1], emerge: c1, from: c1 + 0.12, el: <UnboxResult cues={[0.35, 1.9]} /> },
    { box: COMPARE3[2], emerge: c1 + 0.32, from: c1 + 0.42, el: <SyncVsCopy cues={[0.4, 1.1, 1.8]} /> },
  ];
  const back = c3; // 缩回

  // 口播“现在折线圆环排行测评表都有了”（3.6 秒念完四个词，太快）：从“现在”起每个窗放大停 0.8 秒，比口播略提前，保证每个都读得清
  const fx = [c5 - 0.05, c5 + 0.75, c5 + 1.55, c5 + 2.35];
  const allOn = Math.min(cueEnd(ID, 5) - 0.35, c5 + 3.2);
  const fAmt = p(t, fx[0] - 0.05, fx[0] + 0.2) * (1 - q(t, allOn, allOn + 0.3));
  const liftOf = (i: number) => clamp(fAmt) * (q(t, fx[i] - 0.08, fx[i] + 0.2) * (i < 3 ? 1 - q(t, fx[i + 1] - 0.08, fx[i + 1] + 0.2) : 1));

  // “一眼就可以看明白”：只亮 T05h
  const cmpSpot = p(t, c2 - 0.05, c2 + 0.25) * (1 - p(t, c3 - 0.3, c3));

  return <Frame>
    {cmp.map((w, i) => {
      const m = drawerIn(t, w.emerge) * (1 - drawerOut(t, back + i * 0.04));
      return <ShowWin key={i} m={m} origin={tabCenter(0)} from={w.from} box={i === 2 ? boxLerp(w.box, ZOOM_BOX, cmpSpot) : w.box} z={i === 2 ? 5 : 0}>{w.el}</ShowWin>;
    })}
    {CHART_WINS.map((w, i) => (
      <ShowWin key={`c${i}`} box={boxLerp(w.box, ZOOM_BOX, liftOf(i))} m={drawerIn(t, w.emerge)} origin={tabCenter(1)} from={w.from} z={liftOf(i) > 0.05 ? 5 + liftOf(i) : 0}>{w.el}</ShowWin>
    ))}
    <div style={{ position: 'absolute', inset: 0, zIndex: 200 }}>
      <Spotlight rects={[boxLerp(COMPARE3[2], ZOOM_BOX, cmpSpot)]} amount={cmpSpot} pad={6} radius={24} />
      <Spotlight rects={[ZOOM_BOX]} amount={fAmt} pad={6} radius={24} />
    </div>
    <Tabs sel={[sel0, sel1, 0, 0, 0]} />

    <Sfx name="pop" at={c0} volume={0.45} />
    <Sfx name="woosh" at={c0 + 0.13} volume={0.4} />
    <Sfx name="whoosh-short" at={c1} volume={0.35} />
    <Sfx name="pop" at={c3} volume={0.45} />
    <Sfx name="woosh" at={back} volume={0.4} />
    {fx.map((a, i) => <Sfx key={i} name="whoosh-short" at={a - 0.05} volume={0.3} />)}
  </Frame>;
};
