// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S20（v2）：回到评论区三个问题 + 两句结论。
// 首帧 = S19 末帧（三张等大的深色文件卡）→ 三张卡变形成 S01 那三个黑色问题胶囊（3→3 接力），QAResolve：答案依次从胶囊背后抽出、问号翻成对勾；
// 第三问先弹出 Codex / WorkBuddy 两个真实图标，再被答案接上（“授权好 GitHub CLI”→“交给 Codex”逐段点亮）
// → 三行聚拢收走，换成新组件“两句结论”（不用路线图）：使用者 / 上传者 黑胶囊 + 大字，第一句先写“先花钱？乱投医？”再划掉改写成“先去 GitHub 搜一下”
// → 末尾两行压扁收成一条黑线，交给 S21。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, accentOn, clamp, mix, p, q, springAt, textWidth } from '../kit/theme';
import { Brand, Frame, Sfx, abs, between, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { LINE, TRIO_END } from '../components/v2c-handoff';
import { CARD_W, TRIO, TrioCard } from '../components/v2c-TrioCard';

const ID = 'S20';
const c = (n: number) => cue(ID, n);

type QA = { question: string; answer: string; hl: string[] };
const ITEMS: QA[] = [
  { question: '地址在哪', answer: '左上角：用户名 / 项目名', hl: ['左上角'] },
  { question: '怎么下载', answer: '有软件去 Releases，只有代码就 clone', hl: ['Releases'] },
  { question: '能不能帮我部署', answer: '授权好 GitHub CLI，把地址交给 Codex', hl: ['授权好 GitHub CLI', 'Codex'] },
];
const tw = (s: string, size: number) => Array.from(s).reduce((w, ch) => w + (/[A-Z]/.test(ch) ? 0.68 : /[\u0000-ÿ]/.test(ch) ? 0.58 : 1) * size, 0);

// —— QA 版式（沿 T21b）——
const MARK = 0.95, GAP = 34, ROW_GAP = 42, padA = 46;
const qs = Math.min(88, 760 / (Math.max(...ITEMS.map((it) => textWidth(it.question, 1))) + MARK + 1.2));
const qH = qs * 1.74;
const qW = (i: number) => (textWidth(ITEMS[i].question, 1) + MARK) * qs + qs * 1.2;
const qColW = Math.max(...ITEMS.map((_, i) => qW(i)));
const as = Math.min(54, ...ITEMS.map((it) => (1740 - qColW - GAP - padA * 2) / tw(it.answer, 1)));
const aH = Math.max(qH * 0.84, as * 2);
const aW = (i: number) => tw(ITEMS[i].answer, as) + padA * 2;
const groupW = qColW + GAP + Math.max(...ITEMS.map((_, i) => aW(i)));
const spine = 960 - groupW / 2 + qColW;
const rowH = Math.max(qH, aH);
const totalH = rowH * 3 + ROW_GAP * 2;
const rowTop = (i: number) => 460 - totalH / 2 + i * (rowH + ROW_GAP);

function Marked({ text, hls, on }: { text: string; hls: string[]; on: number[] }) {
  // 多个强调段，按 on[k] 依次染紫
  const parts: React.ReactNode[] = [];
  let rest = text, key = 0;
  hls.forEach((h, k) => {
    const i = rest.indexOf(h);
    if (i < 0) return;
    parts.push(<span key={key++}>{rest.slice(0, i)}</span>);
    parts.push(<span key={key++} style={{ color: on[k] > 0.5 ? accentOn(false) : S.ink }}>{h}</span>);
    rest = rest.slice(i + h.length);
  });
  parts.push(<span key={key++}>{rest}</span>);
  return <>{parts}</>;
}

// —— 结论两行 ——
const PILL_FS = 66, PILL_H = 124, PILL_W = textWidth('使用者', PILL_FS) + 110;
const LINE_FS = 80;
const X0 = 250, TX = X0 + PILL_W + 56;
const ROW_Y = [330, 560];

export const S20: React.FC = () => {
  const t = useT();
  const END = segSec(ID);

  // 0–0.7：文件卡 → 问题胶囊
  const MO_AT = [0.18, 0.34, 0.04];                       // .gitignore（中间）先下去，README、LICENSE 再依次就位
  const answerAt = [c(2) + 0.05, c(3) + 0.7, c(7) - 0.05];
  const logoAt = c(6) + 0.05;
  const hlOn = [[1], [1], [p(t, c(7) + 0.1, c(7) + 0.3), p(t, c(9) + 0.1, c(9) + 0.3)]];
  const checkAt = [answerAt[0], answerAt[1], c(9) + 0.1];
  const gatherAt = c(10) - 0.05;                          // 17.87 作为使用者
  const ga = q(t, gatherAt, gatherAt + 0.5);

  // 结论
  const r1In = p(t, gatherAt + 0.2, gatherAt + 0.65);
  const t1a = c(11);                                      // 想找工具
  const t1b = c(12);                                      // 先花钱？乱投医？
  const strikeAt = c(12) + 1.9;
  const t1c = c(13);                                      // 先去 GitHub 搜一下
  const r2In = p(t, c(14) - 0.1, c(14) + 0.35);
  const t2a = c(15), t2b = c(16);
  const flatAt = END - 0.55;
  const flat = q(t, flatAt, flatAt + 0.45);

  const swap = (a: number) => q(t, a, a + 0.4);
  const line1 = t < t1b ? '想找工具？' : t < t1c ? '先花钱？到处乱投医？' : '先去 GitHub 搜一下';
  const line1From = t < t1b ? t1a : t < t1c ? t1b : t1c;
  const strike = p(t, strikeAt, strikeAt + 0.45);
  const line2 = t < t2b ? '好东西传上去' : '好东西传上去，让更多人用到';

  const typedIn = (s: string, a: number, prevLen = 0) => {
    const n = Array.from(s).length;
    return Math.floor(mix(prevLen, n, clamp((t - a) / Math.max(0.3, (n - prevLen) * 0.06))));
  };

  const textLine = (s: string, shown: number, hl: string, strikeV = 0) => {
    const chars = Array.from(s);
    const k = hl ? s.indexOf(hl) : -1;
    const hs = k >= 0 ? Array.from(s.slice(0, k)).length : -1, he = hs + Array.from(hl).length;
    const w = tw(s, LINE_FS);
    return <div style={{ position: 'relative', ...textBase(LINE_FS, 900), color: strikeV > 0.5 ? '#a3a3ab' : S.ink, whiteSpace: 'pre' }}>
      {chars.map((ch, i) => <span key={i} style={{ color: i >= shown ? 'transparent' : i >= hs && i < he ? accentOn(false) : undefined }}>{ch}</span>)}
      {strikeV > 0 && <div style={{ position: 'absolute', left: 0, top: LINE_FS * 0.6, width: w * strikeV, height: 9, borderRadius: 5, background: S.ink }} />}
    </div>;
  };

  return <Frame brand={false}>
    {/* ---------- QA ---------- */}
    {ga < 1 && <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 460px', transform: `scale(${mix(1, 0.3, ga)})`, opacity: 1 - clamp(ga * 1.6) }}>
      {ITEMS.map((it, i) => {
        const a = answerAt[i];
        const s = p(t, a, a + 0.66);
        const w = qW(i);
        const cy = rowTop(i) + rowH / 2;
        const shiftV = i === 2 ? Math.max(s, p(t, logoAt - 0.1, logoAt + 0.45)) : s;
        const qX = mix(960 - w / 2, spine - w, shiftV);
        const qY = cy - qH / 2;
        const aw = aW(i);
        const aX = qX + w + GAP - (1 - s) * (aw + GAP + w / 2);
        const clipL = qX + w / 2;
        const flipOut = q(t, checkAt[i] + 0.26, checkAt[i] + 0.4);
        const flipIn = p(t, checkAt[i] + 0.4, checkAt[i] + 0.62);
        const draw = p(t, checkAt[i] + 0.44, checkAt[i] + 0.78);
        const mo = q(t, MO_AT[i], MO_AT[i] + 0.6);
        const box = between(TRIO_END[i], { x: qX, y: qY, w, h: qH }, mo);
        const capR = mix(36 * TRIO_END[i].w / CARD_W, qH / 2, mo);
        return <React.Fragment key={i}>
          {/* 第三问：答案前先弹出两个真实图标 */}
          {i === 2 && t >= logoAt && s < 1 && <div style={{ position: 'absolute', left: spine + GAP, top: cy - 60, display: 'flex', gap: 26, opacity: 1 - clamp(s * 3) }}>
            {[['media/x6-logo-codex.png', 'Codex'], ['media/x6-logo-workbuddy.png', 'WorkBuddy']].map(([src, name], k) => {
              const v = springAt(t, logoAt + k * 0.25, 0.6);
              return <div key={k} style={{ height: 120, padding: '0 34px 0 18px', borderRadius: 60, background: '#fff', boxShadow: S.shadow, display: 'flex', alignItems: 'center', gap: 18,
                transform: `scale(${mix(0.5, 1, v)})`, opacity: clamp((t - logoAt - k * 0.25) * 8) }}>
                <Img src={staticFile(src)} style={{ width: 84, height: 84, borderRadius: 20, objectFit: 'contain' }} />
                <span style={{ ...textBase(50, 900), color: S.ink }}>{name}</span>
              </div>;
            })}
          </div>}
          {s > 0.001 && <div style={{ position: 'absolute', left: clipL, top: cy - aH / 2 - 50, width: 1920 - clipL, height: aH + 120, overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: aX - clipL, top: 50, width: aw, height: aH, borderRadius: aH / 2, background: '#fff', boxShadow: S.shadow, ...center }}>
              <span style={{ ...textBase(as, 900), color: S.ink }}><Marked text={it.answer} hls={it.hl} on={hlOn[i]} /></span>
            </div>
          </div>}
          {/* 问题胶囊（由文件卡变形而来） */}
          <div style={{ ...abs(box), borderRadius: capR, background: S.dark, boxShadow: S.capsuleShadow, ...center, overflow: 'hidden' }}>
            <span style={{ ...textBase(qs, 400, S.display), color: '#fff', display: 'flex', alignItems: 'center', opacity: clamp((mo - 0.45) * 2.5) }}>
              {it.question}
              <span style={{ position: 'relative', display: 'inline-block', width: MARK * qs, height: qs * 1.16, perspective: qs * 6 }}>
                {flipOut < 1 && <span style={{ position: 'absolute', left: 0, right: 0, textAlign: 'center', color: accentOn(true), transform: `rotateX(${flipOut * 90}deg)` }}>？</span>}
                {flipIn > 0 && <svg viewBox="0 0 100 100" width={qs * 0.86} height={qs * 0.86} style={{ position: 'absolute', left: (MARK * qs - qs * 0.86) / 2, top: (qs * 1.16 - qs * 0.86) / 2, transform: `rotateX(${(1 - flipIn) * -90}deg)`, overflow: 'visible' }}>
                  <path d="M16 54 L40 77 L86 25" fill="none" stroke={accentOn(true)} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={110} strokeDashoffset={110 * (1 - draw)} />
                </svg>}
              </span>
            </span>
          </div>
          {/* 变形中的文件卡内容（淡出） */}
          {mo < 0.4 && <TrioCard item={TRIO[i]} reveal={[1, 1]} x={box.x} y={box.y} scale={Math.min(box.w / CARD_W, box.h / 500)} opacity={1 - clamp(mo * 3)} shadow={0}
            /> }
        </React.Fragment>;
      })}
    </div>}

    {/* ---------- 两句结论 ---------- */}
    {t >= gatherAt && <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 445px', transform: `scaleY(${mix(1, 0.02, flat)})`, opacity: 1 - clamp((flat - 0.85) * 8) }}>
      {[0, 1].map((r) => {
        const v = r === 0 ? r1In : r2In;
        if (v <= 0) return null;
        const label = r === 0 ? '使用者' : '上传者';
        const y = ROW_Y[r];
        const pillScale = r === 0 ? mix(0.4, 1, springAt(t, gatherAt + 0.2, 0.6)) : mix(0.4, 1, springAt(t, c(14) - 0.1, 0.6));
        return <React.Fragment key={r}>
          <div style={{ position: 'absolute', left: X0, top: y - PILL_H / 2, width: PILL_W, height: PILL_H, borderRadius: PILL_H / 2, background: S.dark, boxShadow: S.capsuleShadow, ...center,
            transform: `scale(${pillScale})`, opacity: clamp(v * 3) }}>
            <span style={{ ...textBase(PILL_FS, 400, S.display), color: r === 1 ? S.accentDark : '#fff' }}>{label}</span>
          </div>
          <div style={{ position: 'absolute', left: TX, top: y - LINE_FS * 0.62 }}>
            {r === 0 && (() => {
              const shown = typedIn(line1, line1From + 0.05);
              const sw = swap(line1From);
              return <div style={{ opacity: line1From === t1a ? 1 : mix(0.2, 1, sw), transform: `translateY(${(1 - sw) * 18}px)` }}>
                {textLine(line1, shown, line1 === '先去 GitHub 搜一下' ? 'GitHub' : '', line1.startsWith('先花钱') ? strike : 0)}
              </div>;
            })()}
            {r === 1 && t >= t2a && (() => {
              const base = '好东西传上去';
              const shown = t < t2b ? typedIn(base, t2a + 0.1) : typedIn(line2, t2b + 0.05, Array.from(base).length);
              return textLine(line2, shown, t < t2b ? '' : '更多人');
            })()}
          </div>
        </React.Fragment>;
      })}
    </div>}
    {/* 压扁后剩下的黑线（交给 S21） */}
    {flat > 0.6 && <div style={{ position: 'absolute', left: LINE.x, top: LINE.y, width: LINE.w, height: LINE.h, borderRadius: LINE.h / 2, background: S.dark, opacity: clamp((flat - 0.6) * 4) }} />}

    <Brand />

    <Sfx name="gather" at={0.05} volume={0.4} />
    {answerAt.map((a, i) => <Sfx key={i} name="slide" at={a} volume={0.4} />)}
    <Sfx name="pop" at={logoAt} volume={0.4} />
    <Sfx name="pop" at={logoAt + 0.25} volume={0.4} />
    <Sfx name="ding" at={checkAt[2] + 0.42} volume={0.4} />
    <Sfx name="gather" at={gatherAt} volume={0.45} keep />
    <Sfx name="pop" at={gatherAt + 0.2} volume={0.4} />
    <Sfx name="typing" at={t1a + 0.05} duration={24} volume={0.35} />
    <Sfx name="typing" at={t1b + 0.05} duration={40} volume={0.35} />
    <Sfx name="slide" at={strikeAt} volume={0.4} />
    <Sfx name="typing" at={t1c + 0.05} duration={40} volume={0.35} />
    <Sfx name="pop" at={c(14) - 0.1} volume={0.4} />
    <Sfx name="typing" at={t2a + 0.1} duration={24} volume={0.35} />
    <Sfx name="typing" at={t2b + 0.05} duration={30} volume={0.35} />
    <Sfx name="whoosh-short" at={flatAt} volume={0.45} />
  </Frame>;
};
