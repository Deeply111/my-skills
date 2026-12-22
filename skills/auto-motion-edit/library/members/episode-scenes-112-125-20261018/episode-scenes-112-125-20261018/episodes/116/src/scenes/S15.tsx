// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S15：新组件陈列②（录屏和交互、进场和章节、强调）——展示窗里实时渲染第三轮新组件：
//   录屏和交互：T09l LinkCarry（复制地址交给 AI）、T09j DeviceCode（验证码交接）、T09k FileFilter（拦下不该传的文件）、T09o ZoomLens（放大镜跟着走）；
//   进场和章节：T04e PackOpen（仓库拆开）、T17c FileTree（目录逐层展开）、T12h RoleSwitch（身份翻转）、T20f ResultFirst（成品先行）；
//   强调：T01h CautionTag（注意章盖下）、T22a PostCard（荧光笔刷 + 推近）。外框 = s14-Shelf（同一标签栏，抽屉式换类别）。
// 首帧 = S14 末态（“图表”选中 + 四个图表窗）。“录屏和交互”接过选中态，图表窗缩回“图表”，新四窗从“录屏和交互”抽出；
// “跟着镜头去变化”：T09l 换到大窗（主次交换），演复制→拎起→送进输入框的镜头；“突出内容”：T09o 换到大窗，放大镜一处处停；
// “进场和章节”：换四窗；“强调”：两窗并排，“highlight 一些核心点”时 T22a 放大、荧光笔刷过；
// 末尾：T01h 缩回标签，T22a 那个窗收成章节黑胶囊“第三件 · 视频本身的效果”，标签栏收进胶囊——交给 S16。
import React from 'react';
import { cue, segSec } from '../lib/shell';
import { p, q } from '../kit/theme';
import { Frame, Sfx, Spotlight, useT } from '../kit/ui';
import { CHAPTER_PILL, FOUR } from '../components/handoff';
import {
  FOCUS4, GRID4, PAIR2, PAIR2_FOCUS, ShowWin, Tabs, boxLerp, drawerIn, drawerOut, tabCenter,
} from '../components/s14-Shelf';
import { CHART_WINS } from '../components/s14-Charts';
import { ChapterPill } from '../components/s15-Chapter';
import { LinkCarry } from '../components/s15-T09l-LinkCarry';
import { DeviceCode } from '../components/s15-T09j-DeviceCode';
import { FileFilter } from '../components/s15-T09k-FileFilter';
import { ZoomLens } from '../components/s15-T09o-ZoomLens';
import { PackOpen } from '../components/s15-T04e-PackOpen';
import { FileTree } from '../components/s15-T17c-FileTree';
import { RoleSwitch } from '../components/s15-T12h-RoleSwitch';
import { ResultFirst } from '../components/s15-T20f-ResultFirst';
import { CautionTag } from '../components/s15-T01h-CautionTag';
import { PostCard } from '../components/s15-T22a-PostCard';

const ID = 'S15';
export const S15_CHAPTER = `第三件 · ${FOUR[2]}`;

export const S15: React.FC = () => {
  const t = useT();
  const D = segSec(ID);
  const D14 = segSec('S14');
  const c = (n: number) => cue(ID, n);
  const [c0, , c2, c3, c4, , c6, c7] = [0, 1, 2, 3, 4, 5, 6, 7].map(c);

  // —— 标签选中：图表 → 录屏和交互 → 进场和章节 → 强调 ——
  const on = (a: number) => p(t, a, a + 0.25);
  const sel = [0, 1 - on(c0), on(c0) * (1 - on(c4)), on(c4) * (1 - on(c6)), on(c6)];
  // 末尾：T22a 的窗收成章节胶囊，标签收进胶囊
  const E0 = D - 0.85;
  const morph = q(t, E0 + 0.08, D - 0.22);
  const gone = q(t, E0 + 0.1, E0 + 0.62);
  const pillC = { x: CHAPTER_PILL.x + CHAPTER_PILL.w / 2, y: CHAPTER_PILL.y + CHAPTER_PILL.h / 2 };

  // —— 录屏和交互：2×2 → 一大三小（T09l 大）→ 一大三小（T09o 大）——
  const toF0 = q(t, c2 - 0.1, c2 + 0.45);
  const toF3 = q(t, c3 - 0.1, c3 + 0.45);
  const recBox = (k: number) => boxLerp(boxLerp(GRID4[k], FOCUS4(0)[k], toF0), FOCUS4(3)[k], toF3);
  const rec = [
    { emerge: c0 + 0.15, from: c0 + 0.4, el: <LinkCarry cues={[c2 + 0.15 - (c0 + 0.4), c2 + 0.65 - (c0 + 0.4), Math.max(c3 - 0.1, c2 + 1.65) - (c0 + 0.4)]} /> },
    { emerge: c0 + 0.25, from: c0 + 0.45, el: <DeviceCode /> },
    { emerge: c0 + 0.35, from: c0 + 0.55, el: <FileFilter /> },
    { emerge: c0 + 0.45, from: c0 + 0.65, el: <ZoomLens cues={[c3 + 0.3 - (c0 + 0.65), c3 + 0.95 - (c0 + 0.65)]} /> },
  ];

  // —— 进场和章节 ——
  const ent = [
    { emerge: c4 + 0.15, from: c4 + 0.35, el: <PackOpen /> },
    { emerge: c4 + 0.25, from: c4 + 0.45, el: <FileTree /> },
    { emerge: c4 + 0.35, from: c4 + 0.55, el: <RoleSwitch /> },
    { emerge: c4 + 0.45, from: c4 + 0.65, el: <ResultFirst cues={[2.6, 3.0]} /> },
  ];

  // —— 强调 ——
  const empFrom = [c6 + 0.35, c6 + 0.45];
  const hiLift = p(t, c7 - 0.1, c7 + 0.3) * (1 - p(t, E0 - 0.1, E0 + 0.15));
  // “highlight”：主次交换——T01h 让成小窗，T22a 放大（两窗不交叠）
  const hiBox = p(t, c7 - 0.1, c7 + 0.3);   // 换位后保持到收胶囊
  const postBox = boxLerp(PAIR2[1], PAIR2_FOCUS[1], hiBox);
  const cautionBox = boxLerp(PAIR2[0], PAIR2_FOCUS[0], hiBox);
  const emp = [
    { box: PAIR2[0], emerge: c6 + 0.15, from: empFrom[0], el: <CautionTag subject="强调" clarify="用蒙版和荧光笔，不用框" highlight="荧光笔" stamp="注意" /> },
    { box: PAIR2[1], emerge: c6 + 0.3, from: empFrom[1], el: <PostCard cues={[c7 + 0.1 - empFrom[1], c7 + 0.85 - empFrom[1]]} /> },
  ];

  return <Frame>
    {/* 图表四窗：接 S14 的组件时钟，缩回“图表” */}
    {CHART_WINS.map((w, i) => (
      <ShowWin key={`c${i}`} box={w.box} m={1 - drawerOut(t, c0 + i * 0.04)} origin={tabCenter(1)} from={w.from - D14}>{w.el}</ShowWin>
    ))}
    {rec.map((w, k) => {
      const m = drawerIn(t, w.emerge) * (1 - drawerOut(t, c4 + k * 0.04));
      const big = (k === 0 ? toF0 * (1 - toF3) : k === 3 ? toF3 : 0);
      return <ShowWin key={`r${k}`} box={recBox(k)} m={m} origin={tabCenter(2)} from={w.from} z={big > 0.5 ? 4 : 0}>{w.el}</ShowWin>;
    })}
    {ent.map((w, k) => {
      const m = drawerIn(t, w.emerge) * (1 - drawerOut(t, c6 + k * 0.04));
      return <ShowWin key={`e${k}`} box={GRID4[k]} m={m} origin={tabCenter(3)} from={w.from}>{w.el}</ShowWin>;
    })}
    {emp.map((w, k) => {
      if (k === 0) return <ShowWin key="m0" box={cautionBox} m={drawerIn(t, w.emerge) * (1 - drawerOut(t, E0))} origin={tabCenter(4)} from={w.from}>{w.el}</ShowWin>;
      // T22a：聚焦时朝左放大；末尾同一个窗收成章节胶囊（框插值 + 黑面盖上 + 圆角变成胶囊）
      const box = boxLerp(postBox, CHAPTER_PILL, morph);
      if (morph >= 0.999) return null;   // 胶囊落定后只留 ChapterPill（与 S16 首帧同一画法，避免两层阴影）
      return <ShowWin key="m1" box={box} m={drawerIn(t, w.emerge)} origin={tabCenter(4)} from={w.from}
        z={6}
        radius={22 + (CHAPTER_PILL.h / 2 - 22) * morph} veil={q(t, E0 + 0.08, E0 + 0.45)}>{w.el}</ShowWin>;
    })}

    {/* 局部蒙版：只亮正在讲的窗 */}
    <div style={{ position: 'absolute', inset: 0, zIndex: 200 }}>
      <Spotlight rects={[recBox(0)]} amount={toF0 * (1 - toF3)} pad={6} radius={24} />
      <Spotlight rects={[recBox(3)]} amount={toF3 * (1 - on(c4))} pad={6} radius={24} />
      <Spotlight rects={[postBox]} amount={hiLift} pad={6} radius={24} />
    </div>

    <Tabs sel={sel} gone={gone} into={pillC} />
    {/* 胶囊落定前 0.4s 开始擦出文字（框已经基本收好；与 ShowWin 同框同圆角，盖在上面） */}
    {t > D - 0.4 && <ChapterPill text={S15_CHAPTER} box={boxLerp(postBox, CHAPTER_PILL, morph)} radius={22 + (CHAPTER_PILL.h / 2 - 22) * morph} reveal={q(t, D - 0.4, D - 0.1)} />}

    <Sfx name="pop" at={c0} volume={0.45} />
    <Sfx name="woosh" at={c0 + 0.15} volume={0.4} />
    <Sfx name="woosh" at={c2 - 0.1} volume={0.4} />
    <Sfx name="woosh" at={c3 - 0.1} volume={0.4} />
    <Sfx name="pop" at={c4} volume={0.45} />
    <Sfx name="whoosh-short" at={c4 + 0.15} volume={0.35} />
    <Sfx name="pop" at={c6} volume={0.45} />
    <Sfx name="whoosh-short" at={c6 + 0.15} volume={0.35} />
    <Sfx name="pop" at={empFrom[0] + 0.5} volume={0.4} />
    <Sfx name="whoosh-short" at={c7 - 0.1} volume={0.35} />
    <Sfx name="woosh" at={E0 + 0.08} volume={0.45} />
  </Frame>;
};
