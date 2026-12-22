// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S08：T17c FileTree 的“文件夹逐层长出、关键行被黑条擦亮”动作（本期内联适配：真实 Skill 目录、行尾编号 1–4）+ 章节胶囊。
// 首帧 = INSERT（109 过渡动画）最后一帧：白底大黑卡（INSERT_LAST_CARD），0.5s 内收成 CHAPTER_PILL 章节胶囊“第一件 · 优化整体 Skill”。
// 胶囊上移缩小当标题 → 下面 fred-remotion-output/ 逐层展开成目录树（真实结构，取一部分）
// → “优化了好几个点”：scripts/references.py、scripts/library_matching.py、references/episode-assembly.md、templates/episode-skeleton/ 依次被黑条擦亮，行尾标 1 2 3 4
// → “全部解决掉了”：四行旁依次打勾 → 末尾 references.py 那一行抬起成 FILE_ROW 白卡（补全成 scripts/references.py），其余全部退场（交给 S09）。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, accentOn, clamp, mix, p, q } from '../kit/theme';
import { Box, Brand, Frame, Sfx, between, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { CHAPTER_PILL, FILE_ROW, FILE_ROW_TEXT, INSERT_LAST_CARD } from '../components/handoff';
import { ChapterText } from '../components/s07-Agenda';
import { Check, FileIcon } from '../components/v2c-kit';
import { FILE_ROW_FS, FILE_ROW_GAP, FILE_ROW_ICON, FILE_ROW_PAD, FileRowCard } from '../components/s08-FileRow';

const ID = 'S08';
type Row = { name: string; depth: number; lit?: number };
// fred-remotion-output 的真实目录（ls 核对 2026-10-13，取讲到的部分）
const ROWS: Row[] = [
  { name: 'fred-remotion-output/', depth: 0 },
  { name: 'SKILL.md', depth: 1 },
  { name: 'DESIGN.md', depth: 1 },
  { name: 'references/', depth: 1 },
  { name: 'episode-assembly.md', depth: 2, lit: 2 },
  { name: 'scripts/', depth: 1 },
  { name: 'references.py', depth: 2, lit: 0 },
  { name: 'library_matching.py', depth: 2, lit: 1 },
  { name: 'templates/', depth: 1 },
  { name: 'episode-skeleton/', depth: 2, lit: 3 },
];
const KEY = 6;                                  // references.py
const MONO = 0.6;
const LH = 64, FS = 44, IND = FS * 1.4, ICON = FS * 1.08, GAPI = 16;   // 返修：字放大到 44，树整体放大（只留讲到的 10 行）
const unitsOf = (r: Row) => r.depth * 1.4 + 1.5 + r.name.length * MONO;
const TREE_U = Math.max(...ROWS.map(unitsOf));
const NUM = 50, BAR_EXTRA = 84;
const GROUP_W = TREE_U * FS + 30 + BAR_EXTRA + 26 + 52;
const LEFT = 960 - GROUP_W / 2;
const TOP = 236;
const BAR_R = LEFT + TREE_U * FS + 30 + BAR_EXTRA;   // 亮条右端（所有亮条右端对齐）
const TITLE_S = 0.6, TITLE_CY = 150;

export const S08: React.FC = () => {
  const t = useT();
  const END = segSec(ID);
  const c1 = cue(ID, 1), c2 = cue(ID, 2);

  // —— 章节胶囊 ——
  const g = q(t, 0.02, 0.5);                 // 0.5s 内：INSERT 末帧大黑卡收成章节胶囊
  const TU = 1.85;
  const up = q(t, TU, TU + 0.5);
  const pill = between(INSERT_LAST_CARD, CHAPTER_PILL, g);
  const LIFT = END - 0.82;                        // 白卡开始抬起（其余在这之前 0.32s 已退干净）
  const out = q(t, LIFT - 0.32, LIFT);
  const lift = q(t, LIFT, LIFT + 0.6);

  // —— 树：逐层展开 ——
  const layerAt = (d: number) => (d === 0 ? TU + 0.15 : TU + 0.35 + (d - 1) * 0.42);
  const order = ROWS.map((r, i) => ROWS.slice(0, i).filter((x) => x.depth === r.depth).length);
  const w = ROWS.map((r, i) => r.depth === 0 ? p(t, layerAt(0), layerAt(0) + 0.3) : q(t, layerAt(r.depth) + order[i] * 0.04, layerAt(r.depth) + order[i] * 0.04 + 0.4));
  const shown = ROWS.map((r, i) => r.depth === 0 ? w[i] : clamp((w[i] - 0.5) / 0.5));
  const ys = ROWS.map((_, i) => TOP + w.slice(0, i).reduce((s, v) => s + v, 0) * LH);
  const iconX = (r: Row) => LEFT + r.depth * IND;
  const LIT_AT = [0, 1, 2, 3].map((k) => c1 + 0.22 + k * 0.38);
  const CHECK_AT = [0, 1, 2, 3].map((k) => c2 + 0.15 + k * 0.14);

  // 竖线
  const lines: React.ReactNode[] = [];
  ROWS.forEach((r, i) => {
    const kids: number[] = [];
    for (let j = i + 1; j < ROWS.length && ROWS[j].depth > r.depth; j++) if (ROWS[j].depth === r.depth + 1) kids.push(j);
    if (!kids.length) return;
    const cx = iconX(r) + ICON / 2;
    const y0 = ys[i] + LH / 2 + ICON * 0.5;
    const yEnd = ys[kids[kids.length - 1]] + LH / 2;
    const vis = Math.max(...kids.map((k) => w[k]));
    lines.push(<path key={`v${i}`} d={`M${cx} ${y0} L${cx} ${Math.max(y0, yEnd)}`} stroke="#c9c9cf" strokeWidth={3} strokeLinecap="round" opacity={clamp(vis * 1.5)} />);
    kids.forEach((k) => {
      const y = ys[k] + LH / 2;
      lines.push(<path key={`h${k}`} d={`M${cx} ${y} L${iconX(ROWS[k]) - FS * 0.26} ${y}`} stroke="#c9c9cf" strokeWidth={3} strokeLinecap="round" opacity={shown[k]} />);
    });
  });

  const rowContent = (r: Row, i: number, ink: string) => <>
    <div style={{ position: 'absolute', left: iconX(r), top: ys[i] + (LH - ICON) / 2 }}><FileIcon folder={r.name.endsWith('/')} size={ICON} color={ink} /></div>
    <div style={{ position: 'absolute', left: iconX(r) + ICON + GAPI, top: ys[i], height: LH, display: 'flex', alignItems: 'center', ...textBase(FS, 600, S.mono), lineHeight: 1, color: ink }}>{r.name}</div>
  </>;

  const keyRow = ROWS[KEY];
  const barH = LH * 0.86;
  const keyBox: Box = { x: iconX(keyRow) - FS * 0.5, y: ys[KEY] + (LH - barH) / 2, w: BAR_R - (iconX(keyRow) - FS * 0.5), h: barH };
  const liftBox = between(keyBox, FILE_ROW, lift);

  return <Frame brand={false}>
    {/* 首帧 = INSERT（109 过渡）最后一帧：整张截图；卡外的人物部分 0.18s 内退掉 */}
    {t < 0.2 && <Img src={staticFile('media/insert-last.png')} style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - clamp(t / 0.18) }} />}
    {/* 大黑卡 → 章节胶囊 → 上移当标题 */}
    {out < 1 && <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 430px', transform: `translateY(${(TITLE_CY - 430) * up - out * 260}px) scale(${mix(1, TITLE_S, up)})`, opacity: 1 - out }}>
      <div style={{ position: 'absolute', left: pill.x, top: pill.y, width: pill.w, height: pill.h, borderRadius: mix(2, CHAPTER_PILL.h / 2, g), background: S.dark, boxShadow: g > 0.05 ? S.capsuleShadow : 'none', overflow: 'hidden' }}>
        {/* 卡里原来的海报画面：随卡一起缩，0.3s 内退成纯黑 */}
        {t < 0.32 && (() => {
          const k = Math.max(pill.w / INSERT_LAST_CARD.w, pill.h / INSERT_LAST_CARD.h);
          const cx = INSERT_LAST_CARD.x + INSERT_LAST_CARD.w / 2, cy = INSERT_LAST_CARD.y + INSERT_LAST_CARD.h / 2;
          return <Img src={staticFile('media/insert-last.png')} style={{ position: 'absolute', left: pill.w / 2 - cx * k, top: pill.h / 2 - cy * k, width: 1920 * k, height: 1080 * k, maxWidth: 'none', opacity: 1 - p(t, 0, 0.3) }} />;
        })()}
      </div>
      <div style={{ position: 'absolute', left: pill.x, top: pill.y, width: pill.w, height: pill.h, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: clamp((g - 0.45) / 0.4) }}>
        <div style={{ transform: `scale(${mix(0.7, 1, g)})` }}><ChapterText ord="第一件" name="优化整体 Skill" /></div>
      </div>
    </div>}

    {/* 目录树 */}
    {t >= layerAt(0) && <div style={{ position: 'absolute', inset: 0, opacity: 1 - out, transform: `translateY(${out * 40}px)` }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{lines}</svg>
      {ROWS.map((r, i) => <div key={i} style={{ position: 'absolute', inset: 0, opacity: shown[i], transform: `translateX(${(1 - shown[i]) * -18}px)` }}>{rowContent(r, i, r.depth === 0 ? S.ink : '#2a2a2e')}</div>)}
      {/* 关键行：黑条从左擦过，行尾编号；“解决掉了”时旁边打勾（references.py 那一行单独画在外面，不跟着淡出） */}
      {ROWS.map((r, i) => {
        if (r.lit === undefined || i === KEY) return null;
        const k = r.lit;
        const e = p(t, LIT_AT[k], LIT_AT[k] + 0.5);
        if (e <= 0) return null;
        const x0 = iconX(r) - FS * 0.5;
        const reveal = x0 + (BAR_R + 70 - x0) * e;
        const ck = p(t, CHECK_AT[k], CHECK_AT[k] + 0.3);
        return <React.Fragment key={i}>
          <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${1920 - reveal}px 0 0)` }}>
            <div style={{ position: 'absolute', left: x0, top: ys[i] + (LH - barH) / 2, width: BAR_R - x0, height: barH, borderRadius: barH / 2, background: S.dark, boxShadow: S.capsuleShadow }} />
            {rowContent(r, i, '#fff')}
            <div style={{ position: 'absolute', left: BAR_R - 6 - NUM, top: ys[i] + (LH - NUM) / 2, width: NUM, height: NUM, borderRadius: NUM / 2, background: accentOn(true), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ ...textBase(32, 900), color: S.ink, lineHeight: 1 }}>{k + 1}</span>
            </div>
          </div>
          {ck > 0 && <div style={{ position: 'absolute', left: BAR_R + 22, top: ys[i] + (LH - 52) / 2 }}><Check size={52} color={S.accent} draw={ck} width={3.6} /></div>}
        </React.Fragment>;
      })}
    </div>}
    {ROWS.map((r, i) => {
        if (i !== KEY || t >= LIFT || r.lit === undefined) return null;   // 返修：关键行不随其余淡出，原位留到白卡抬起那一帧
        const k = r.lit;
        const e = p(t, LIT_AT[k], LIT_AT[k] + 0.5);
        if (e <= 0) return null;
        const x0 = iconX(r) - FS * 0.5;
        const reveal = x0 + (BAR_R + 70 - x0) * e;
        const ck = p(t, CHECK_AT[k], CHECK_AT[k] + 0.3);
        return <React.Fragment key={i}>
          <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${1920 - reveal}px 0 0)` }}>
            <div style={{ position: 'absolute', left: x0, top: ys[i] + (LH - barH) / 2, width: BAR_R - x0, height: barH, borderRadius: barH / 2, background: S.dark, boxShadow: S.capsuleShadow }} />
            {rowContent(r, i, '#fff')}
            <div style={{ position: 'absolute', left: BAR_R - 6 - NUM, top: ys[i] + (LH - NUM) / 2, width: NUM, height: NUM, borderRadius: NUM / 2, background: accentOn(true), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ ...textBase(32, 900), color: S.ink, lineHeight: 1 }}>{k + 1}</span>
            </div>
          </div>
          {ck > 0 && <div style={{ position: 'absolute', left: BAR_R + 22, top: ys[i] + (LH - 52) / 2 }}><Check size={52} color={S.accent} draw={ck} width={3.6} /></div>}
        </React.Fragment>;
      })}

    {/* references.py 抬起成 FILE_ROW 白卡（补全路径），交给 S09 */}
    {t >= LIFT && (lift < 1
      ? <div style={{ position: 'absolute', left: liftBox.x, top: liftBox.y, width: liftBox.w, height: liftBox.h, borderRadius: mix(barH / 2, S.radius, lift), background: '#fff', boxShadow: S.shadow, overflow: 'hidden', zIndex: 10 }}>
        {(() => {
          const dark = false;
          const fs = mix(FS, FILE_ROW_FS, lift), ic = mix(ICON, FILE_ROW_ICON, lift);
          const pre = 'scripts/';
          const preW = pre.length * MONO * fs;
          return <div style={{ position: 'absolute', left: mix(FS * 0.5, FILE_ROW_PAD, lift), top: 0, height: liftBox.h, display: 'flex', alignItems: 'center', gap: mix(GAPI, FILE_ROW_GAP, lift) }}>
            <FileIcon folder={false} size={ic} color={dark ? '#fff' : S.ink} />
            <span style={{ display: 'flex', ...textBase(fs, 600, S.mono), lineHeight: 1, color: dark ? '#fff' : S.ink }}>
              <span style={{ position: 'relative', display: 'inline-block', width: preW * clamp((lift - 0.3) / 0.7), height: fs, overflow: 'hidden' }}><span style={{ position: 'absolute', right: 0, top: 0, whiteSpace: 'pre', opacity: clamp((lift - 0.3) / 0.4) }}>{pre}</span></span>
              <span>{FILE_ROW_TEXT.slice(pre.length)}</span>
            </span>
          </div>;
        })()}
      </div>
      : <FileRowCard />)}

    <div style={{ position: 'absolute', inset: 0, opacity: 1 - clamp(t / 0.3), zIndex: 100 }}><Brand dark /></div>
    <div style={{ position: 'absolute', inset: 0, opacity: clamp(t / 0.3), zIndex: 100 }}><Brand /></div>
    <Sfx name="woosh" at={0} volume={0.45} />
    <Sfx name="slide" at={TU} volume={0.35} />
    {LIT_AT.map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.4} />)}
    <Sfx name="pop" at={CHECK_AT[0]} volume={0.35} />
    <Sfx name="whoosh-short" at={LIFT} volume={0.42} />
  </Frame>;
};
