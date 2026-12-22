// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S09：T17b TerminalRun（fred-native-16）的“敲命令 → 输出滚出 → 结果行点亮”动作 + 本期终端变形 + kit Spotlight。
// 观众要看懂的变化：同一条检索命令，以前一跑就报 KeyError（真实报错），修好后重跑出真实结果（数据的前五名）；
//   再换成“数据 价格 要点 代码 终端”五个说法，每个都检索到一张真实组件（qc/real-queries.txt 第一名）。
// 首帧 = S08 末态 FILE_ROW 白卡（直接用 s08-FileRow 的 FileRowCard 画）；白卡长大成终端（中心 y≈470），文件名滑进命令行。
// 末态（交给 S10）：五颗黑胶囊 + 五张缩略图卡一排（handoff.ts HIT_*）。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { cue, cueEnd } from '../lib/shell';
import { S, clamp, mix, p, q, springAt, typed } from '../kit/theme';
import { Box, Frame, Sfx, Spotlight, Surface, between, textBase, useT } from '../kit/ui';
import { FILE_ROW, FILE_ROW_TEXT, HIT_CARDS } from '../components/handoff';
import { FileIcon } from '../components/v2c-kit';
import { FileRowCard, FILE_ROW_FS, FILE_ROW_GAP, FILE_ROW_ICON, FILE_ROW_PAD } from '../components/s08-FileRow';
import { DATA_TOP5, HITS, HitCard, HitPill, MonoText, hitPillBox } from '../components/s09-Hits';

const ID = 'S09';
const c = (n: number) => cue(ID, n);

// ---------- 终端几何（比 T17b 默认放大约 1.35 倍，代码字 44px） ----------
const FS = 44, LH = 68, BAR = 96, PADX = 64, PADT = 40;
const CW = FS * 0.6;                                  // Source Code Pro 字宽
const termH = (rows: number) => BAR + PADT * 2 + rows * LH;
const TERM_A: Box = { x: 120, y: 470 - termH(4) / 2, w: 1680, h: termH(4) };   // 第一次运行：4 行，中心 y=470
const TERM_B: Box = { x: 120, y: 470 - termH(7) / 2, w: 1680, h: termH(7) };   // 重跑：7 行（命令 + matched + 前五名）
const TERM_C: Box = { x: 120, y: 130, w: 1680, h: termH(3) };                  // 五个说法：收成三行贴上
const rowY = (b: Box, r: number) => b.y + BAR + PADT + r * LH;
const PROMPT = '$ python3 ';
const QUERY = ' --query 数据';
const DY = 235;                                        // 五个说法阶段，胶囊+卡整体比末态低 DY
const RED = '#ff6b6b';                                 // 终端报错红（只用于真实报错行）
const NAME_X0 = FILE_ROW.x + FILE_ROW_PAD + FILE_ROW_ICON + FILE_ROW_GAP;

export const S09: React.FC = () => {
  const t = useT();

  // ===== 时间 =====
  const m = q(t, 0.1, 0.75);                           // 白卡 → 终端
  const tp0 = 0.78, tp1 = 1.02;                        // 敲 “$ python3 ”
  const tq0 = 1.2, tq1 = 2.15;                         // 敲 “ --query 数据”
  const enter1 = c(1) - 0.08;                          // 2.93 回车
  const tbAt = [enter1 + 0.15, enter1 + 0.32];
  const errAt = c(2);                                  // 4.53 直接居然是坏的
  const errDrop = springAt(t, errAt, 0.55);
  const strikeAt = c(3);                               // 5.85 但现在不会了
  const spot = p(t, errAt + 0.1, errAt + 0.45) * (1 - p(t, strikeAt, strikeAt + 0.3));
  const strike = p(t, strikeAt, strikeAt + 0.3);
  const chip = springAt(t, strikeAt + 0.2, 0.55);
  const clearAt = strikeAt + 0.4;                      // 6.25 清屏重跑，终端长到 7 行
  const clr = q(t, clearAt, clearAt + 0.18);
  const grow = q(t, clearAt, clearAt + 0.35);
  const chipOut = q(t, clearAt + 0.05, clearAt + 0.25);
  const enter2 = clearAt + 0.25;
  const resAt = (i: number) => enter2 + 0.1 + i * 0.06;
  const lit = p(t, enter2 + 0.55, enter2 + 0.8);
  const compactAt = 7.5;                               // 读完前五名再收成三行
  const cm = q(t, compactAt, compactAt + 0.45);
  const retractAt = c(5);                              // 10.69 它都能听得懂：终端收走
  const rt = q(t, retractAt, retractAt + 0.35);

  const span = cueEnd(ID, 4) - c(4);
  const wordAt = (i: number) => Math.max(c(4) + (2 + 2 * i) * span / 19, i === 0 ? compactAt + 0.12 : 0);
  let cur = -1;
  HITS.forEach((_, i) => { if (t >= wordAt(i)) cur = i; });
  const dy = mix(DY, 0, q(t, retractAt + 0.1, retractAt + 0.65));

  // ===== 窗体几何 =====
  const winAB = between(TERM_A, TERM_B, grow);
  const win0 = between(FILE_ROW, winAB, m);
  const winC = between(win0, TERM_C, cm);
  const win: Box = { ...winC, h: mix(winC.h, 8, rt) };
  const termOpacity = 1 - clamp(rt * 1.2);
  const barColor = `rgb(${[255, 255, 255].map((v, i) => Math.round(mix(v, [22, 22, 24][i], clamp(m * 1.4)))).join(',')})`;
  const X = win.x + PADX;
  const row = (r: number) => rowY(win, r);

  // 文件名：从白卡里滑进命令行（同一串字）
  const nameX = mix(FILE_ROW.x + NAME_X0 - FILE_ROW.x, X + PROMPT.length * CW, m);
  const nameY = mix(FILE_ROW.y + FILE_ROW.h / 2, rowY(winAB, 0) + LH / 2, m);
  const nameFs = mix(FILE_ROW_FS, FS, m);
  const errW = 22 * CW * 1.1;

  if (t < 0.1) return <Frame><FileRowCard /></Frame>;    // 第 0 帧起：与 S08 末帧同一张卡

  return <Frame>
    {/* —— 终端窗体（白卡原位长大、移到中心） —— */}
    {termOpacity > 0 && <div style={{ position: 'absolute', left: win.x, top: win.y, width: win.w, height: win.h, borderRadius: mix(S.radius, 36, m), overflow: 'hidden', background: S.windowBody,
      boxShadow: m < 0.5 ? S.shadow : S.windowShadow, opacity: termOpacity }}>
      <div style={{ height: mix(FILE_ROW.h, BAR, m), background: barColor, display: 'flex', alignItems: 'center', gap: 24, paddingLeft: 60, position: 'relative' }}>
        {[S.accent, '#aaa', '#eee'].map((col) => <span key={col} style={{ width: 26, height: 26, borderRadius: 13, background: col, opacity: clamp((m - 0.5) / 0.3) }} />)}
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, opacity: clamp((m - 0.6) / 0.3) }}>
          <Img src={staticFile('media/x6-logo-codex.png')} style={{ width: 48, height: 48, objectFit: 'contain' }} />
          <span style={{ ...textBase(36, 500), color: '#8d8d93' }}>Codex 调用组件检索</span>
        </div>
      </div>
    </div>}
    {m < 1 && <div style={{ position: 'absolute', left: FILE_ROW.x + FILE_ROW_PAD, top: FILE_ROW.y + (FILE_ROW.h - FILE_ROW_ICON) / 2, opacity: 1 - clamp(m * 3) }}><FileIcon folder={false} size={FILE_ROW_ICON} color={S.ink} /></div>}

    {/* —— 第一次运行 —— */}
    {t < clearAt + 0.2 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - clr, transform: `translateY(${-clr * 30}px)` }}>
      <div style={{ position: 'absolute', left: X, top: row(0), height: LH, display: 'flex', alignItems: 'center', opacity: 1 - 0.5 * spot }}>
        <MonoText text={typed(PROMPT, t, tp0, tp1)} size={FS} color="#8d8d93" />
      </div>
      <div style={{ position: 'absolute', left: nameX, top: nameY - LH / 2, height: LH, display: 'flex', alignItems: 'center', opacity: 1 - 0.5 * spot }}>
        <MonoText text={FILE_ROW_TEXT} size={nameFs} color={m < 0.5 ? S.ink : '#fff'} />
        <MonoText text={typed(QUERY, t, tq0, tq1)} size={FS} color="#fff" />
        {t > tq0 && t < enter1 && Math.floor(t * 2.4) % 2 === 0 && <span style={{ display: 'inline-block', width: CW, height: FS * 1.1, background: '#bdbdbd', marginLeft: 4 }} />}
      </div>
      {tbAt.map((a, k) => t >= a && <div key={k} style={{ position: 'absolute', left: X, top: row(1 + k), height: LH, display: 'flex', alignItems: 'center', opacity: p(t, a, a + 0.12) * (1 - 0.6 * spot) }}>
        <MonoText text={k === 0 ? 'Traceback (most recent call last):' : '  File "scripts/library_matching.py", in rank_references'} size={FS} color="#a3a3ab" />
      </div>)}
      {t >= errAt && <div style={{ position: 'absolute', left: X, top: row(3), height: LH, display: 'flex', alignItems: 'center', transform: `translateY(${(1 - clamp(errDrop)) * -30}px)`, opacity: clamp((t - errAt) / 0.08) }}>
        <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', opacity: mix(1, 0.45, strike) }}>
          <MonoText text="KeyError: 'conceptIds'" size={FS * 1.1} color={RED} />
          <span style={{ position: 'absolute', left: 0, top: '52%', height: 6, borderRadius: 3, width: `${strike * 100}%`, background: '#fff' }} />
        </span>
      </div>}
    </div>}
    <Spotlight rects={[{ x: TERM_A.x + PADX - 8, y: rowY(TERM_A, 3) + 2, w: errW + 16, h: LH - 4 }]} amount={spot} />

    {/* 修复提交：真实提交号 */}
    {t >= strikeAt + 0.2 && chipOut < 1 && <Surface box={{ x: TERM_A.x + PADX + errW + 60, y: rowY(TERM_A, 3) - 8, w: 680, h: 84 }} radius={42}
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, transform: `translateY(${(1 - clamp(chip)) * -30}px) scale(${mix(0.7, 1, clamp(chip))})`, opacity: clamp((t - strikeAt - 0.2) / 0.1) * (1 - chipOut) }}>
      <MonoText text="6014ac4" size={36} color={S.accent} />
      <span style={{ ...textBase(36, 900), color: S.ink }}>修复：组件检索崩溃</span>
    </Surface>}

    {/* —— 重跑：真实输出（“数据”一词，前五名） —— */}
    {t >= enter2 - 0.15 && cm < 1 && termOpacity > 0 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - cm }}>
      <div style={{ position: 'absolute', left: X, top: row(0), height: LH, display: 'flex', alignItems: 'center', opacity: clamp((t - enter2 + 0.15) / 0.1) }}>
        <MonoText text={PROMPT} size={FS} color="#8d8d93" /><MonoText text={FILE_ROW_TEXT + QUERY} size={FS} color="#fff" />
      </div>
      {t >= resAt(0) && <div style={{ position: 'absolute', left: X, top: row(1), height: LH, display: 'flex', alignItems: 'center', opacity: p(t, resAt(0), resAt(0) + 0.12) }}>
        <MonoText text={HITS[0].line} size={FS} color="#8d8d93" />
      </div>}
      {DATA_TOP5.map((r, i) => t >= resAt(i + 1) && <div key={i} style={{ position: 'absolute', left: X, top: row(2 + i), height: LH, display: 'flex', alignItems: 'center', gap: 22,
        opacity: p(t, resAt(i + 1), resAt(i + 1) + 0.12) * (i === 0 ? 1 : mix(1, 0.4, lit)) }}>
        <MonoText text={` ${i + 1}  ${r.id.padEnd(9)}`} size={FS} color={i === 0 && lit > 0.5 ? S.accentDark : '#d9d9de'} />
        <span style={{ ...textBase(FS, 600), color: i === 0 && lit > 0.5 ? S.accentDark : '#d9d9de' }}>{r.name}</span>
      </div>)}
    </div>}

    {/* —— 五个说法：命令里的词换掉，第一名行换掉 —— */}
    {cm > 0 && termOpacity > 0 && (() => {
      const k = Math.max(0, cur);
      const w = HITS[k];
      const a = cur < 0 ? -1 : wordAt(k);
      const fresh = (x: number) => (cur < 0 ? 1 : p(t, a + x, a + x + 0.12));
      return <div style={{ position: 'absolute', inset: 0, opacity: cm * termOpacity }}>
        <div style={{ position: 'absolute', left: X, top: row(0), height: LH, display: 'flex', alignItems: 'center' }}>
          <MonoText text={PROMPT + FILE_ROW_TEXT + ' --query '} size={FS} color="#8d8d93" />
          <span style={{ display: 'inline-block', clipPath: `inset(0 ${100 * (1 - fresh(0))}% 0 0)` }}><MonoText text={w.word} size={FS} color="#fff" /></span>
        </div>
        <div style={{ position: 'absolute', left: X, top: row(1), height: LH, display: 'flex', alignItems: 'center', opacity: fresh(0.08) }}>
          <MonoText text={w.line} size={FS} color="#8d8d93" />
        </div>
        <div style={{ position: 'absolute', left: X, top: row(2), height: LH, display: 'flex', alignItems: 'center', gap: 22, opacity: fresh(0.12) }}>
          <MonoText text={` 1  ${w.id.padEnd(9)}`} size={FS} color={S.accentDark} />
          <span style={{ ...textBase(FS, 600), color: S.accentDark }}>{w.name}</span>
        </div>
      </div>;
    })()}

    {/* —— 胶囊 + 第一名卡：卡从终端的第一名行里飞出来落位 —— */}
    {HITS.map((_, i) => {
      const a = wordAt(i);
      if (t < a) return null;
      const pop = springAt(t, a, 0.5);
      const pb = hitPillBox(i);
      const fly = q(t, a + 0.1, a + 0.62);
      const from: Box = { x: TERM_C.x + PADX + 13 * CW, y: rowY(TERM_C, 2) - 20, w: 140, h: 105 };
      const to: Box = { ...HIT_CARDS[i], y: HIT_CARDS[i].y + dy };
      return <React.Fragment key={i}>
        <HitPill i={i} box={{ ...pb, y: pb.y + dy }} style={{ transform: `scale(${mix(0.4, 1, clamp(pop)) * (pop > 1 ? pop : 1)})`, opacity: clamp((t - a) / 0.06) }} />
        {t >= a + 0.1 && <HitCard i={i} box={between(from, to, fly)} labelOpacity={clamp((fly - 0.6) / 0.4)} style={{ opacity: clamp((t - a - 0.1) / 0.08), zIndex: 5 }} />}
      </React.Fragment>;
    })}

    <Sfx name="woosh" at={0.1} volume={0.4} />
    <Sfx name="typing" at={tp0} duration={Math.round((tq1 - tp0) * 60)} volume={0.4} />
    <Sfx name="click" at={enter1} volume={0.4} />
    <Sfx name="pop" at={errAt} volume={0.45} />
    <Sfx name="whoosh-short" at={strikeAt} volume={0.4} />
    <Sfx name="click" at={enter2} volume={0.4} />
    <Sfx name="slide" at={compactAt} volume={0.35} />
    {[0, 2, 4].map((i) => <Sfx key={i} name="pop" at={wordAt(i)} volume={0.35} />)}
    <Sfx name="slide" at={retractAt} volume={0.4} />
  </Frame>;
};
