// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S08：shared UseCard（卡变黑长成窗口）+ v2b PageView/viewAt 截图推近 + T09l 的点按钮动作 + T05i UnboxResult（文件名条=标题栏，向下展开出仓库真实文件）
//      + T17c FileTree 的逐行长出/黑条选中 + TermWindow（项目在终端里跑起来）。
// 观众要看懂的变化：第二件“跑项目”——GitHub 上的项目（114 期讲过）→ Code → Download ZIP → 压缩包解开是一堆文本文件 →
//   双击 README 打开只是文字，不是程序 → 终端里 cd / npm install / npm run build / open，程序窗口弹出来。
// 首帧 = S07 末态（USE_CARDS 三张卡，卡 1 打勾）；末态 = s08-RunProject 的终端 + 程序窗口（S09 首帧同一绘制件）。
import React from 'react';
import { cue } from '../lib/shell';
import { S, clamp, mix, p, q, springAt } from '../kit/theme';
import { Box, Frame, MacWindow, Sfx, between, useT } from '../kit/ui';
import { USE_CARDS } from '../components/handoff';
import { TermWindow, UseCard } from '../components/shared';
import { viewAt, MarkBox } from '../components/v2b-kit';
import { ClickRingK, Pointer, RLine, ShotWindow, TagPill, TermLines, pillW, pressAt, shotToScreen, typedLine } from '../components/s08-bkit';
import { FinderWindow, FINDER_BAR, finderGeo } from '../components/s10-Finder';
import { ProgramWindow, S08_LINES, S08_PROG, S08_TERM } from '../components/s08-RunProject';

const ID = 'S08';
const c = (n: number) => cue(ID, n);

const WBOX: Box = { x: 150, y: 185, w: 1620, h: 700 };
const CHIP: Box = { x: 700, y: 190, w: 520, h: FINDER_BAR };
const FBOX: Box = { x: 500, y: 190, w: 920, h: 680 };
const EBOX: Box = { x: 1040, y: 300, w: 760, h: 420 };
const RH = 54;
const ROWS = [
  { name: 'apps', folder: true }, { name: 'components', folder: true }, { name: 'docs', folder: true }, { name: 'library', folder: true },
  { name: 'scripts', folder: true }, { name: 'skills', folder: true }, { name: 'tests', folder: true },
  { name: 'CONTRIBUTING.md' }, { name: 'PLAN.md' }, { name: 'README.md' },
];
const README = ['# FredTalk', '### 用 Codex，把口播稿变成动态视频。', '视频制作 Skill · 可检索视觉库 ·', '关键帧与音频审看'];

export const S08: React.FC = () => {
  const t = useT();

  // ===== 时间 =====
  const actAt = 0.22;                                // 第二，跑项目：卡 2 变黑
  const morph0 = c(1) - 0.12, morph = q(t, morph0, morph0 + 0.55);
  const tagAt = morph0 + 0.5;
  const pushAt = morph0 + 0.75;                      // 推到 Code 按钮
  const codeClick = c(2) + 0.05, zipClick = c(2) + 0.6;
  const coll0 = zipClick + 0.12, coll = q(t, coll0, coll0 + 0.4);   // 窗口收成 ZIP 文件条
  const unf0 = coll0 + 0.42, unf = q(t, unf0, unf0 + 0.45);         // 文件条向下展开成 Finder
  const rowAt = (i: number) => unf0 + 0.2 + i * 0.055;
  const dbl = c(3) + 0.5;                            // 双击 README.md
  const edAt = dbl + 0.22;
  const xAt = edAt + 0.45;
  const term0 = c(4) - 0.22, termIn = q(t, term0, term0 + 0.42);
  const L = [term0 + 0.25, term0 + 0.47, term0 + 0.68, term0 + 0.8, term0 + 0.92, term0 + 1.0, term0 + 1.17];
  const progAt = L[6];

  // ===== 镜头 =====
  const inner = (b: Box): Box => ({ x: 0, y: 0, w: b.w, h: b.h - 52 });
  const v = viewAt(t, { box: inner(WBOX), fx: 1920, fy: 768, s: WBOX.w / 3840 }, [{ t: pushAt, to: { fx: 1990, fy: 830, s: 0.92 } }]);
  const sc = (x: number, y: number) => shotToScreen(WBOX, v, x, y);
  const codeP = sc(2403, 562), zipP = sc(1900, 1112);
  const menuOpen = t >= codeClick + 0.04;

  // ===== 光标 =====
  const g = finderGeo(FBOX, RH);
  const readmeRow = g.row(9);
  const rdP = { x: readmeRow.x + 150, y: readmeRow.y + RH / 2 };
  let cur: { x: number; y: number } | null = null;
  if (t >= pushAt + 0.45 && t < coll0 + 0.1) {
    const a = p(t, pushAt + 0.45, codeClick - 0.02), b = p(t, codeClick + 0.12, zipClick - 0.02);
    const x0 = 1500, y0 = 900;
    cur = { x: mix(mix(x0, codeP.x, a), zipP.x, b), y: mix(mix(y0, codeP.y, a), zipP.y, b) };
  } else if (t >= c(3) - 0.05 && t < term0 + 0.1) {
    const a = p(t, c(3) - 0.05, dbl - 0.04);
    cur = { x: mix(1240, rdP.x, a), y: mix(900, rdP.y, a) };
  }
  const press = Math.max(pressAt(t, codeClick), pressAt(t, zipClick), pressAt(t, dbl), pressAt(t, dbl + 0.14));

  // ===== 卡片层（首帧 = S07 末态） =====
  const othersOut = q(t, morph0, morph0 + 0.4);
  const act = t >= actAt ? 1 : 0;
  const actPop = springAt(t, actAt, 0.5);
  const cardScale = t >= actAt && t < actAt + 0.5 ? 1 + 0.05 * Math.sin(Math.PI * clamp((t - actAt) / 0.5)) : 1;
  const winBox = between(USE_CARDS[1], WBOX, morph);
  const pageIn = clamp((morph - 0.15) / 0.35);

  // 收成 ZIP 文件条 → Finder
  const collBox = between(WBOX, CHIP, coll);
  const finderBox = between(CHIP, FBOX, unf);
  const recede = q(t, term0, term0 + 0.4);
  const zipName = unf < 0.35 ? 'FredTalk-main.zip' : 'FredTalk-main';

  const termLines: RLine[] = [];
  S08_LINES.forEach((l, i) => {
    if (l.kind === 'cmd' && i < 6) {
      const s = typedLine(l.text, t, L[i] - 0.12, L[i]);
      if (s !== null) termLines.push({ ...l, text: s });
    } else if (t >= L[i]) termLines.push(l);
  });
  const progPop = springAt(t, progAt, 0.45);

  return <Frame>
    {/* —— 三张卡（卡 1、3 退后让位） —— */}
    {othersOut < 1 && [0, 2].map((i) => <div key={i} style={{ position: 'absolute', inset: 0, opacity: 1 - othersOut, transform: `scale(${mix(1, 0.86, othersOut)})`, transformOrigin: `${USE_CARDS[i].x + USE_CARDS[i].w / 2}px ${USE_CARDS[i].y + USE_CARDS[i].h / 2}px` }}>
      <UseCard box={USE_CARDS[i]} i={i} done={i === 0 ? 1 : 0} />
    </div>)}

    {/* —— 卡 2 变黑 → 长成 GitHub 窗口 —— */}
    {t < coll0 + 0.01 && morph < 1 && <div style={{ position: 'absolute', inset: 0, transform: `scale(${cardScale})`, transformOrigin: `${USE_CARDS[1].x + 240}px ${USE_CARDS[1].y + 165}px` }}>
      {morph > 0 && <div style={{ position: 'absolute', left: winBox.x, top: winBox.y, width: winBox.w, height: winBox.h, borderRadius: 22, background: '#fff', boxShadow: S.shadow }} />}
      {morph > 0 && <ShotWindow box={winBox} src="media/gh-repo-home.png" srcW={3840} srcH={2160} view={{ fx: 1920, fy: (winBox.h - 52) / 2 / (winBox.w / 3840), s: winBox.w / 3840 }} style={{ opacity: pageIn }} />}
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - clamp(morph * 4) }}>
        <UseCard box={winBox} i={1} active={p(t, actAt, actAt + 0.3)} />
      </div>
    </div>}
    {morph >= 1 && coll < 1 && <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ opacity: 1 - clamp((coll - 0.55) / 0.3) }}>
        <ShotWindow box={collBox} src={menuOpen ? 'media/gh-code-menu.png' : 'media/gh-repo-home.png'} srcW={3840} srcH={2160}
          view={{ fx: v.fx, fy: v.fy, s: v.s * collBox.w / WBOX.w }}>
          <MarkBox t={t} at={codeClick + 0.18} until={coll0} x={1728} y={1080} w={768} h={64} s={v.s} />
        </ShotWindow>
      </div>
    </div>}
    {/* “114 期讲过 GitHub” */}
    {t >= tagAt && coll < 0.5 && (() => {
      const e = springAt(t, tagAt, 0.5);
      const w = pillW('114 期讲过 GitHub', 34);
      return <TagPill box={{ x: WBOX.x + 36, y: WBOX.y - 40, w, h: 72 }} text="114 期讲过 GitHub" size={34} hl="GitHub"
        style={{ transform: `scale(${mix(0.5, 1, clamp(e)) * (e > 1 ? e : 1)})`, transformOrigin: 'left center', opacity: clamp((t - tagAt) / 0.08) * (1 - clamp(coll * 3)), zIndex: 40 }} />;
    })()}

    {/* —— ZIP 文件条 → Finder（标题栏就是文件条） —— */}
    {coll > 0.55 && <div style={{ position: 'absolute', inset: 0, opacity: (unf > 0 ? 1 : clamp((coll - 0.55) / 0.2)) * (1 - recede), transform: `scale(${mix(1, 0.92, recede)})`, transformOrigin: '960px 520px', filter: recede > 0.01 ? `blur(${recede * 10}px)` : undefined }}>
      <FinderWindow box={unf > 0 ? finderBox : collBox} title={zipName} rows={ROWS} rh={RH} fs={32}
        rowIn={(i) => q(t, rowAt(i), rowAt(i) + 0.3)} selected={9} selAmt={p(t, dbl, dbl + 0.12)} active={3} showSide={unf > 0.3} />
      {t >= edAt && <div style={{ position: 'absolute', inset: 0, transform: `scale(${mix(0.6, 1, clamp(springAt(t, edAt, 0.45)))})`, transformOrigin: `${rdP.x}px ${rdP.y}px`, opacity: clamp((t - edAt) / 0.08) }}>
        <MacWindow box={EBOX} light bar={56} radius={22} title="README.md">
          <div style={{ position: 'absolute', left: 40, top: 30, display: 'flex', flexDirection: 'column', gap: 18 }}>
            {README.map((l, i) => <span key={i} style={{ fontFamily: `"${S.mono}", "${S.body}"`, fontWeight: 600, fontSize: i === 0 ? 38 : 30, color: i < 2 ? S.ink : '#3a3a40', whiteSpace: 'pre', fontSynthesis: 'none' }}>{l}</span>)}
          </div>
        </MacWindow>
      </div>}
      {t >= xAt && (() => {
        const e = springAt(t, xAt, 0.5);
        const text = '只是文字，不是能双击的程序';
        const w = pillW(text, 36) + 80;
        return <div style={{ position: 'absolute', left: EBOX.x + EBOX.w / 2 - w / 2, top: EBOX.y + EBOX.h - 40, transform: `scale(${mix(0.5, 1, clamp(e)) * (e > 1 ? e : 1)})`, opacity: clamp((t - xAt) / 0.08) }}>
          <TagPill box={{ x: 0, y: 0, w, h: 80 }} text={text} size={36} hl="不是" style={{ position: 'relative', gap: 14 }} />
          <svg width={34} height={34} viewBox="0 0 24 24" style={{ position: 'absolute', left: 28, top: 23 }}><path d="M6 6 L18 18 M18 6 L6 18" stroke={S.accentDark} strokeWidth={3.6} strokeLinecap="round" /></svg>
        </div>;
      })()}
    </div>}

    {/* —— 终端压上来：项目在终端里跑起来 —— */}
    {termIn > 0 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - termIn) * 520}px) scale(${mix(1.06, 1, termIn)})`, transformOrigin: '700px 460px' }}>
      <TermWindow box={S08_TERM} lines={[]} t={t}><TermLines lines={termLines.length ? termLines : [{ kind: 'cmd', text: '' }]} t={t} /></TermWindow>
    </div>}
    {t >= progAt && <ProgramWindow box={S08_PROG} style={{ transform: `scale(${mix(0.4, 1, clamp(progPop)) * (progPop > 1 ? progPop : 1)})`, transformOrigin: `${S08_PROG.w * 0.2}px ${S08_PROG.h * 0.2}px`, opacity: clamp((t - progAt) / 0.08) }} />}

    {cur && <Pointer x={cur.x} y={cur.y} press={press} />}
    <ClickRingK x={codeP.x} y={codeP.y} t={t} at={codeClick} />
    <ClickRingK x={zipP.x} y={zipP.y} t={t} at={zipClick} />
    <ClickRingK x={rdP.x} y={rdP.y} t={t} at={dbl} />
    <ClickRingK x={rdP.x} y={rdP.y} t={t} at={dbl + 0.14} />

    <Sfx name="pop" at={actAt} volume={0.4} />
    <Sfx name="woosh" at={morph0} volume={0.4} />
    <Sfx name="whoosh-short" at={pushAt} volume={0.35} />
    <Sfx name="click" at={codeClick} volume={0.45} />
    <Sfx name="click" at={zipClick} volume={0.45} />
    <Sfx name="slide" at={coll0} volume={0.4} />
    <Sfx name="pop" at={unf0 + 0.05} volume={0.35} />
    <Sfx name="click" at={dbl} volume={0.45} />
    <Sfx name="pop" at={xAt} volume={0.4} />
    <Sfx name="woosh" at={term0} volume={0.4} />
    <Sfx name="typing" at={L[0] - 0.12} duration={Math.round((L[5] - L[0] + 0.12) * 60)} volume={0.4} />
    <Sfx name="pop" at={progAt} volume={0.4} />
  </Frame>;
};
