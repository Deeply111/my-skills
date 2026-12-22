// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S13：T18f LogoGrid 的“一墙铺开 → 同组收拢成几组”动作（本期适配：Logo 换成真实组件缩略图，分组换成五个类别列）。
// 观众要看懂的变化：章节胶囊“第二件” → 从胶囊里倒出一墙旧组件（thumbs/old）→ 变灰、不满意的掉下去 → 剩下的按类别收成五列，
//   “图表 / 录屏和交互 / 进场和章节”几列明显是空的 → 几十张新组件（thumbs/new）成批飞进来铺满 → 每列收成一个类别标签。
// 首帧 = S12 末态（CHAPTER_PILL “第二件 · 更新大量新组件”）。
// 末态（交给 S14，跨组）：TABS 五个白底黑字标签（未选中），SHELF 区空白。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { cue } from '../lib/shell';
import { S, accentOn, clamp, mix, p, q, springAt, textWidth } from '../kit/theme';
import { Box, Frame, Pill, Sfx, between, textBase, useT } from '../kit/ui';
import { CHAPTER_PILL, CHAPTER_TEXT_SIZE, TABS, TAB_FONT_SIZE, TAB_LABELS } from '../components/handoff';
import { NEW_THUMB, OLD_THUMB } from '../components/s10-Rank';
import { S12_CHAPTER } from './S12';

const ID = 'S13';
const c = (n: number) => cue(ID, n);

const TW = 240, TH = 135;
// 旧组件墙 6×3
const WALL_GAP = 18;
const wallBox = (i: number): Box => ({ x: 960 - (6 * TW + 5 * WALL_GAP) / 2 + (i % 6) * (TW + WALL_GAP), y: 250 + Math.floor(i / 6) * (TH + WALL_GAP), w: TW, h: TH });
// 五个类别列（每列 4 格）
const COL_GAP = 40;
const colBox = (col: number, row: number): Box => ({ x: 960 - (5 * TW + 4 * COL_GAP) / 2 + col * (TW + COL_GAP), y: 250 + row * (TH + 16), w: TW, h: TH });

const OLD_CODEX = 'thumbs/old/interaction-components__Codex-EP109.jpg';
// 墙上的顺序（打散）；col = 收拢到第几列，-1 = “不满意”掉下去；row = 列里第几格
const WALL: { src: string; col: number; row: number }[] = [
  { src: OLD_THUMB['001'], col: 0, row: 0 }, { src: OLD_THUMB['006'], col: -1, row: 0 }, { src: OLD_THUMB['002'], col: 4, row: 0 },
  { src: OLD_THUMB['062'], col: 1, row: 0 }, { src: OLD_THUMB['013'], col: -1, row: 0 }, { src: OLD_THUMB['028'], col: 0, row: 1 },
  { src: OLD_THUMB['064'], col: 4, row: 1 }, { src: OLD_THUMB['007'], col: -1, row: 0 }, { src: OLD_CODEX, col: 2, row: 0 },
  { src: OLD_THUMB['065'], col: 0, row: 2 }, { src: OLD_THUMB['019'], col: -1, row: 0 }, { src: OLD_THUMB['026'], col: 4, row: 2 },
  { src: OLD_THUMB['031'], col: 3, row: 0 }, { src: OLD_THUMB['041'], col: -1, row: 0 }, { src: OLD_THUMB['074'], col: 0, row: 3 },
  { src: OLD_THUMB['044'], col: -1, row: 0 }, { src: OLD_THUMB['034'], col: 4, row: 3 }, { src: OLD_THUMB['057'], col: -1, row: 0 },
];

// 新组件（按类别），每格最多叠两张
const W3 = 'fred-wave3-40', W2 = 'fred-wave2-42', N16 = 'fred-native-16', FX = 'fred-wave2-fix5';
const NEW_BY_COL: string[][] = [
  [NEW_THUMB(W3, 'T18e-LogoVersus'), NEW_THUMB(W3, 'T05h-SyncVsCopy'), NEW_THUMB(W3, 'T05i-UnboxResult'), NEW_THUMB(W2, 'T05a-SliderCompare'),
    NEW_THUMB(FX, 'T05b2-BeforeNow'), NEW_THUMB(N16, 'T05d-ToolFaceOff'), NEW_THUMB(W2, 'T05e-FitOrNot'), NEW_THUMB(W2, 'T05g-NotEqual')],
  [NEW_THUMB(W3, 'T15e-TrendLine'), NEW_THUMB(W3, 'T15f-DonutShare'), NEW_THUMB(W3, 'T15g-RankReveal'), NEW_THUMB(W3, 'T15h-BenchmarkTable'),
    NEW_THUMB(W3, 'T15i-PlanTable'), NEW_THUMB(W3, 'T14e-StatTriplet'), NEW_THUMB(W3, 'T14f-Gauge'), NEW_THUMB(W2, 'T15a-ScoreBars')],
  [NEW_THUMB(W3, 'T09l-LinkCarry'), NEW_THUMB(W3, 'T09j-DeviceCode'), NEW_THUMB(W3, 'T09k-FileFilter'), NEW_THUMB(W3, 'T09o-ZoomLens'),
    NEW_THUMB(W3, 'T09i-PickRow'), NEW_THUMB(W3, 'T09m-Keycap'), NEW_THUMB(W3, 'T09n-WaitSkip'), NEW_THUMB(N16, 'T09a-ClickPath')],
  [NEW_THUMB(W3, 'T04e-PackOpen'), NEW_THUMB(W3, 'T17c-FileTree'), NEW_THUMB(W3, 'T12h-RoleSwitch'), NEW_THUMB(W3, 'T20f-ResultFirst'),
    NEW_THUMB(N16, 'T12a-PartTitle'), NEW_THUMB(W2, 'T12e-ChapterBar'), NEW_THUMB(W2, 'T12b-StepNumber'), NEW_THUMB(W3, 'T16a-Timeline')],
  [NEW_THUMB(W3, 'T01h-CautionTag'), NEW_THUMB(W3, 'T22a-PostCard'), NEW_THUMB(W2, 'T01e-ConditionCapsule'), NEW_THUMB('fred-wave3-extra2', 'T08i-FrostedFact'),
    NEW_THUMB(W2, 'T08d-RegionMarks'), NEW_THUMB(N16, 'T17a-ConfigFocus'), NEW_THUMB(W2, 'T01g-DarkWindowType')],
];
// 飞入顺序：先填空缺的三列（“缺什么补什么”），再给其余格子叠新的
type NewItem = { src: string; col: number; row: number; layer: number };
const NEWS: NewItem[] = (() => {
  const out: NewItem[] = [];
  const push = (col: number) => NEW_BY_COL[col].forEach((src, k) => out.push({ src, col, row: k % 4, layer: Math.floor(k / 4) }));
  [1, 2, 3, 0, 4].forEach(push);
  return out;
})();
const MISSING = [1, 2, 3];

function Thumb({ src, box, style }: { src: string; box: Box; style?: React.CSSProperties }) {
  return <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: 14, overflow: 'hidden', boxShadow: S.shadow, background: '#fff', ...style }}>
    <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
  </div>;
}

export const S13: React.FC = () => {
  const t = useT();

  // ---- 时间 ----
  const hlAt = c(0) + 0.7;                         // “大量新组件”染紫
  const upAt = c(0) + 1.1;                         // 1.32 胶囊缩小上移当标题
  const up = q(t, upAt, upAt + 0.5);
  const burstAt = upAt + 0.55;                     // 1.87 旧组件从胶囊里一张张倒出来铺成墙
  const pillOut = q(t, c(1), c(1) + 0.35);         // 3.52 胶囊收掉，墙留下
  const greyAt = c(2);                             // 5.20 一直用不上
  const dropAt = c(3);                             // 6.24 不怎么满意
  const groupAt = c(5);                            // 8.08 重新梳理
  const headAt = groupAt + 0.55;                   // 五列列头标签
  const labelAt = c(6);                            // 11.15 缺了什么：虚线空槽 + 缺的列头抬起
  const newAt = c(7);                              // 12.59 补了几十个
  const step = 1.2 / NEWS.length;
  const tabAt = c(8);                              // 14.39 按类型看：列头变成 TABS，整列收进去
  const colIn = (col: number) => tabAt + col * 0.06;
  const cpOf = (col: number) => q(t, colIn(col), colIn(col) + 0.55);
  const tabBox = (col: number): Box => { const b = TABS[col]; return { x: b.x + b.w / 2 - 50, y: b.y + 8, w: 100, h: 56 }; };
  const toTab = (b: Box, col: number) => { const cp = cpOf(col); return { box: between(b, tabBox(col), cp), op: 1 - clamp((cp - 0.45) / 0.4) }; };

  const PILL_TOP_CY = 184, PILL_TOP_S = 0.55;
  const pillCx = 960, pillCy = mix(CHAPTER_PILL.y + CHAPTER_PILL.h / 2, PILL_TOP_CY, up);
  const hl = p(t, hlAt, hlAt + 0.3);
  const HL = '新组件';
  const pre = S12_CHAPTER.slice(0, S12_CHAPTER.length - HL.length);
  const HEAD_FS = 32, HEAD_H = 60;
  const headBox = (col: number): Box => { const cb = colBox(col, 0); const w = textWidth(TAB_LABELS[col], HEAD_FS) + 44; return { x: cb.x + TW / 2 - w / 2, y: cb.y - HEAD_H - 16, w, h: HEAD_H }; };

  return <Frame>
    {/* —— 章节胶囊（S12 末态）→ 缩小上移 → 倒出旧组件后收掉 —— */}
    {pillOut < 1 && <Pill box={CHAPTER_PILL} style={{ transform: `translateY(${pillCy - (CHAPTER_PILL.y + CHAPTER_PILL.h / 2)}px) scale(${mix(1, PILL_TOP_S, up) * (1 - pillOut)})`, transformOrigin: '50% 50%', zIndex: 15 }}>
      <span style={{ ...textBase(CHAPTER_TEXT_SIZE, 400, S.display), color: '#fff', opacity: 1 - clamp(pillOut * 2) }}>
        {pre}<span style={{ color: hl > 0.5 ? accentOn(true) : '#fff' }}>{HL}</span>
      </span>
    </Pill>}

    {/* 缺的格子：虚线空槽（说“缺了什么”时出现） */}
    {t >= labelAt && MISSING.map((col, k) => [1, 2, 3].map((row) => {
      const { box, op } = toTab(colBox(col, row), col);
      const a = labelAt + k * 0.15 + row * 0.06;
      const e = springAt(t, a, 0.5);
      return <div key={`${col}-${row}`} style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: 14, border: `4px dashed ${S.faint}`, boxSizing: 'border-box',
        opacity: clamp((t - a) / 0.08) * op, transform: `scale(${mix(0.8, 1, clamp(e))})` }} />;
    }))}

    {/* —— 旧组件墙 —— */}
    {t >= burstAt && WALL.map((w, i) => {
      const a = burstAt + i * 0.075;
      if (t < a) return null;
      const fly = q(t, a, a + 0.5);
      const from: Box = { x: pillCx - 24, y: PILL_TOP_CY - 14, w: 48, h: 27 };
      let box = between(from, wallBox(i), fly);
      const grey = q(t, greyAt + (i % 6) * 0.05, greyAt + 0.4 + (i % 6) * 0.05);
      let op = clamp((t - a) / 0.06);
      let extra = '';
      if (w.col < 0) {
        const d = q(t, dropAt + (i % 5) * 0.06, dropAt + 0.55 + (i % 5) * 0.06);
        if (d >= 1) return null;
        op *= 1 - d;
        extra = `translateY(${d * 90}px) rotate(${(i % 2 ? 1 : -1) * d * 8}deg) scale(${mix(1, 0.9, d)})`;
      } else {
        const g = q(t, groupAt + (i % 4) * 0.05, groupAt + 0.8 + (i % 4) * 0.05);
        box = g > 0 ? between(wallBox(i), colBox(w.col, w.row), g) : box;
        if (t >= tabAt) { const r = toTab(colBox(w.col, w.row), w.col); box = r.box; op *= r.op; }
        if (op <= 0) return null;
      }
      return <Thumb key={i} src={w.src} box={box} style={{ opacity: op * mix(1, 0.6, grey), filter: grey > 0.01 ? `grayscale(${grey})` : undefined, transform: extra || undefined }} />;
    })}

    {/* —— 几十张新组件成批飞进来 —— */}
    {t >= newAt && NEWS.map((n, i) => {
      const a = newAt + i * step;
      if (t < a) return null;
      const fly = q(t, a, a + 0.38);
      const slot = colBox(n.col, n.row);
      const target: Box = { ...slot, x: slot.x + n.layer * 7, y: slot.y - n.layer * 7 };
      const from: Box = { x: target.x + ((i * 37) % 120) - 60, y: 1120, w: TW * 0.8, h: TH * 0.8 };
      let box = between(from, target, fly);
      let op = 1;
      if (t >= tabAt) { const r = toTab(target, n.col); box = r.box; op = r.op; }
      if (op <= 0) return null;
      return <Thumb key={i} src={n.src} box={box} style={{ opacity: op, zIndex: 10 + n.layer }} />;
    })}

    {/* —— 五列列头：黑胶囊 → 最后变成 TABS 白底黑字（S14 首态） —— */}
    {t >= headAt && TAB_LABELS.map((label, col) => {
      const a = headAt + col * 0.07;
      if (t < a) return null;
      const s = springAt(t, a, 0.5);
      const miss = MISSING.includes(col as 1 | 2 | 3);
      const lift = miss ? p(t, labelAt + 0.05, labelAt + 0.35) * (1 - p(t, newAt + 0.8, newAt + 1.2)) : 0;
      const cp = q(t, colIn(col) + 0.05, colIn(col) + 0.6);
      const box = between(headBox(col), TABS[col], cp);
      const bg = Math.round(mix(25, 255, cp)), fs = mix(HEAD_FS, TAB_FONT_SIZE, cp);
      const fg = cp < 0.5 ? (lift > 0.5 ? S.accentDark : '#fff') : S.ink;
      return <div key={col} style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: box.h / 2, background: `rgb(${bg},${bg},${Math.round(mix(28, 255, cp))})`,
        boxShadow: cp > 0.5 ? S.shadow : S.capsuleShadow, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 30,
        transform: `scale(${(cp > 0 ? 1 : mix(0.5, 1, clamp(s)) * (s > 1 ? s : 1)) * (1 + 0.1 * lift)}) translateY(${-8 * lift}px)`, opacity: clamp((t - a) / 0.06) }}>
        <span style={{ ...textBase(fs, 900), color: fg }}>{label}</span>
      </div>;
    })}

    <Sfx name="pop" at={hlAt} volume={0.35} />
    <Sfx name="slide" at={upAt} volume={0.4} />
    <Sfx name="woosh" at={burstAt} volume={0.45} />
    <Sfx name="whoosh-short" at={dropAt} volume={0.35} />
    <Sfx name="woosh" at={groupAt} volume={0.45} />
    <Sfx name="pop" at={labelAt} volume={0.4} />
    <Sfx name="woosh" at={newAt} volume={0.45} />
    <Sfx name="slide" at={tabAt} volume={0.45} />
  </Frame>;
};
