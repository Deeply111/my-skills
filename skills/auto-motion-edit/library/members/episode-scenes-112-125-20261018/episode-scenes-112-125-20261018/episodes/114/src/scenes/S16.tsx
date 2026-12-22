// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S16（v2）：第四步 跑起来。
// 首帧 = S15 末帧（整屏黑幕）→ 收成“第四步 · 跑起来”大胶囊 → 胶囊长成 README 窗口，推到“快速开始”，黑框圈“装什么环境 / 运行什么命令”
// → 命令块拎出成深色终端，逐行划掉“不用自己敲” → 终端变成 Codex 对话框：附上仓库地址，打字机跟口播打出提示词，点发送
// → 四个步骤胶囊依次完成（装依赖处快进）→ “跑起来”胶囊长成浏览器窗口：视觉库真实打开
// → 对话框回来，口播稿、录音两张文件卡飞进输入框 → 点发送，对话框收成大胶囊“开始做视频”（= S17 首帧）。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, springAt, textWidth } from '../kit/theme';
import { Box, Brand, Cursor, Frame, Sfx, between, center, textBase, useT } from '../kit/ui';
import { cue } from '../lib/shell';
import { Check, FileIcon, GitHubMark, Plate, Ring, Shot, W0, camAt, markV, overshoot, plateMap } from '../components/v2c-kit';
import { ROLE, roleH, roleW } from '../components/v2c-handoff';
import maskClone from '../masks/clone.json';

const ID = 'S16';
const c = (n: number) => cue(ID, n);

const STEP_TXT = '第四步  跑起来';
const CAP_FS = 120;
const CAP = { w: textWidth(STEP_TXT, CAP_FS) + 240, h: 210 };
const CAPBOX: Box = { x: 960 - CAP.w / 2, y: 470 - CAP.h / 2, w: CAP.w, h: CAP.h };

const RM = 'media/ep114-readme-quickstart.png';
const RW = 2560, RH = 1440;
const BLOCK = { x: 54, y: 448, w: 1786, h: 362 };
const CMDS = ['git clone https://github.com/njrhts2kvv-star/FredTalk.git', 'cd FredTalk', 'cd apps/library', 'npm ci', 'npm run build', 'cd ../..', 'python3 scripts/library_server.py'];
const TERM: Box = { x: 260, y: 190, w: 1400, h: 580 };
const COMP: Box = { x: 260, y: 230, w: 1400, h: 480 };

const PROMPT_SEGS: [string, number, number][] = [
  ['帮我把这个仓库克隆下来，', 0, 0], ['读一下 README，', 0, 0], ['然后帮我把环境装好，', 0, 0], ['然后跑起来', 0, 0],
];
const STEPS = ['克隆仓库', '读 README', '装依赖', '跑起来'];

export const S16: React.FC = () => {
  const t = useT();

  // ---------- A. 黑幕 → 大胶囊 → README 窗口 ----------
  const shrink = q(t, 0, 0.55);
  const full: Box = { x: -20, y: -20, w: 1960, h: 1120 };
  const capBox = between(full, CAPBOX, shrink);
  const capR = mix(0, CAP.h / 2, shrink);
  const capText = p(t, 0.3, 0.75);
  const openAt = c(1);                                   // 1.99 跑起来的方法
  const open = q(t, openAt, openAt + 0.55);
  const RM_BOX = { x: 90, y: 50, w: 1740, h: 840 };
  const rmClip = between(CAPBOX, RM_BOX, open);
  const camR = camAt(t, { x: 0.5, y: 0.5, z: 1 }, [
    { t: c(2) + 0.1, x: 0.379, y: 0.379, z: 1.32 },
    { t: c(3), x: 0.318, y: 0.482, z: 1.6 },
  ]);
  const liftAt = c(5);                                   // 9.07 AI 时代
  const lift = q(t, liftAt, liftAt + 0.6);
  const mR = plateMap(RW, RH, camAt(liftAt, { x: 0.5, y: 0.5, z: 1 }, [
    { t: c(2) + 0.1, x: 0.379, y: 0.379, z: 1.32 }, { t: c(3), x: 0.318, y: 0.482, z: 1.6 }]));
  const b0 = mR.at(BLOCK.x, BLOCK.y);
  const blockScr: Box = { x: b0.x, y: b0.y, w: BLOCK.w * mR.k, h: BLOCK.h * mR.k };

  // ---------- B. 终端划掉 ----------
  const strikeAt = c(6) + 0.05;                          // 10.72 不需要自己敲
  const noTypeTag = springAt(t, strikeAt + 0.45, 0.6);

  // ---------- C. Codex 对话框 ----------
  const toComp = q(t, c(7), c(7) + 0.55);                // 11.47 直接跟 Codex 说
  const termBox = between(between(blockScr, TERM, lift), COMP, toComp);
  const linkIn = p(t, c(7) + 0.6, c(7) + 1.0);
  const segT: [number, number][] = [[c(8), c(8) + 1.75], [c(9), c(9) + 0.72], [c(10), c(10) + 1.2], [c(11), c(11) + 0.5]];
  const segs = PROMPT_SEGS.map((s, i) => [s[0], segT[i][0], segT[i][1]] as [string, number, number]);
  const full_ = segs.map((s) => s[0]).join('');
  const typedN = segs.reduce((n, [s, a, b]) => n + Math.floor(clamp((t - a) / (b - a)) * Array.from(s).length), 0);
  const sendAt = c(11) + 0.95;                            // 18.74
  const SEND = { x: COMP.x + COMP.w - 60 - 76, y: COMP.y + COMP.h - 40 - 76 };
  const sendPress = clamp(1 - Math.abs(t - sendAt - 0.06) / 0.1);
  const cur1 = p(t, sendAt - 0.6, sendAt - 0.05);
  const sent = q(t, sendAt + 0.1, sendAt + 0.55);
  const BUB_FS = 34;
  const bubW = textWidth(full_, BUB_FS) + 80;
  const BUB: Box = { x: 1700 - bubW, y: 190, w: bubW, h: 84 };

  // 步骤胶囊
  const SW = 360, SH = 120, SG = 50;
  const sx0 = 960 - (SW * 4 + SG * 3) / 2, sy = 450;
  const stepIn = (i: number) => p(t, sendAt + 0.45 + i * 0.07, sendAt + 0.85 + i * 0.07);
  const doneAt = [19.55, 20.35, 21.75, 22.25].map((x, i) => Math.max(x, sendAt + 0.9 + i * 0.5));
  const ffA = doneAt[1] + 0.1, ffB = doneAt[2] - 0.05;     // 装依赖快进
  const ff = clamp((t - ffA) / (ffB - ffA));

  // ---------- D. 跑起来 → 浏览器 ----------
  const brAt = doneAt[3] + 0.15;                         // 22.4
  const br = q(t, brAt, brAt + 0.55);
  const runBox: Box = { x: sx0 + 3 * (SW + SG), y: sy, w: SW, h: SH };
  const brClip = between(runBox, W0, br);
  const brOut = q(t, c(14), c(14) + 0.45);               // 23.92 跑起来以后
  // ---------- E. 文件卡飞进对话框 ----------
  const compBack = p(t, c(14) + 0.2, c(14) + 0.7);
  const att = [c(15) + 0.25, c(15) + 1.15];              // 口播稿 / 录音
  const send2 = c(16) + 0.2;                              // 27.36
  const cur2 = p(t, send2 - 0.55, send2 - 0.05);
  const press2 = clamp(1 - Math.abs(t - send2 - 0.06) / 0.1);
  const fold = q(t, send2 + 0.15, send2 + 0.75);
  const RH_ = roleH(), RW_ = roleW('开始做视频');
  const roleBox: Box = { x: 960 - RW_ / 2, y: ROLE.cy - RH_ / 2, w: RW_, h: RH_ };
  const roleText = p(t, send2 + 0.55, send2 + 0.9);

  const inReadme = t >= openAt && t < liftAt + 0.7;
  const inTermComp = t >= liftAt && t < sendAt + 0.6;
  const inSteps = t >= sendAt && t < brAt + 0.6;
  const inBrowser = t >= brAt && t < c(14) + 0.5;
  const inE = t >= c(14) + 0.1;
  const showBrand = !(t >= openAt + 0.2 && t < liftAt + 0.1) && !(t >= brAt + 0.3 && t < c(14) + 0.1) && t > 0.6;

  const composerInner = (opts: { text: string; shown: number; link: number; atts?: number[]; placeholder?: boolean; press: number }) => (
    <>
      <div style={{ position: 'absolute', left: 50, top: 36, display: 'flex', alignItems: 'center', gap: 18 }}>
        <Img src={staticFile('media/x8-codex.png')} style={{ width: 62, height: 62 }} />
        <span style={{ ...textBase(42, 900), color: S.ink }}>Codex</span>
      </div>
      {opts.link > 0 && <div style={{ position: 'absolute', left: 50, top: 124, height: 64, padding: '0 26px', borderRadius: 32, background: '#f2f2f5', display: 'flex', alignItems: 'center', gap: 14, opacity: opts.link, transform: `translateY(${(1 - opts.link) * 16}px)` }}>
        <GitHubMark size={34} />
        <span style={{ ...textBase(32, 600, S.mono), color: S.ink }}>github.com/njrhts2kvv-star/FredTalk</span>
      </div>}
      {(opts.atts ?? []).map((v, i) => v > 0 && null)}
      <div style={{ position: 'absolute', left: 50, right: 50, top: 214, ...textBase(54, 500), whiteSpace: 'normal', lineHeight: 1.38, color: S.ink }}>
        {opts.placeholder && opts.shown === 0 && <span style={{ color: S.faint }}>与 Codex 协作</span>}
        {Array.from(opts.text).map((ch, i) => <span key={i} style={{ color: i < opts.shown ? S.ink : 'transparent' }}>{ch}</span>)}
      </div>
      <div style={{ position: 'absolute', left: 50, bottom: 40, width: 76, height: 76, borderRadius: 38, border: '3px solid #dcdce0', ...center }}>
        <span style={{ ...textBase(48, 500), color: S.muted, lineHeight: 1 }}>+</span>
      </div>
      <div style={{ position: 'absolute', right: 60, bottom: 40, width: 76, height: 76, borderRadius: 38, background: S.dark, ...center, transform: `scale(${1 - 0.1 * opts.press})` }}>
        <svg width={40} height={40} viewBox="0 0 24 24"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="#fff" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
    </>
  );

  return <Frame brand={false}>
    {/* ---------- A：黑幕收成胶囊 ---------- */}
    {t < openAt + 0.6 && <div style={{ position: 'absolute', left: capBox.x, top: capBox.y, width: capBox.w, height: capBox.h, borderRadius: capR, background: S.dark, boxShadow: shrink > 0.5 ? S.capsuleShadow : undefined, zIndex: 30, opacity: t < openAt ? 1 : 1 - q(t, openAt + 0.3, openAt + 0.55), ...center }}>
      <span style={{ ...textBase(CAP_FS, 400, S.display), color: '#fff', clipPath: `inset(-20px ${100 * (1 - capText)}% -20px 0)`, opacity: 1 - clamp((t - openAt) / 0.2), transform: `scale(${mix(0.92, 1, capText)})` }}>
        第四步<span style={{ display: 'inline-block', width: 22, height: 22, borderRadius: 11, background: '#fff', margin: '0 34px', verticalAlign: 'middle' }} /><span style={{ color: S.accentDark }}>跑起来</span>
      </span>
    </div>}

    {/* README 窗口 */}
    {inReadme && <Plate src={RM} srcW={RW} srcH={RH} cam={camR} clip={rmClip} clipRadius={mix(CAP.h / 2, 24, open)}
      tint={{ color: t < liftAt ? S.dark : '#fff', a: t < liftAt ? 1 - clamp(open * 1.6) : lift * 0.78 }}
      filter={lift > 0 ? `blur(${lift * 14}px)` : undefined} transform={`scale(${mix(1, 0.96, lift)})`}
      marks={[
        { x: 54, y: 160, w: 200, h: 72, v: markV(t, c(2) + 0.65, c(3) - 0.05) },
        { x: 54, y: 368, w: 1124, h: 48, v: markV(t, c(3) + 0.5, c(4) - 0.05) },
        { x: 54, y: 448, w: 1786, h: 362, v: markV(t, c(4) + 0.5, liftAt), pad: 6 },
      ]} />}

    {/* ---------- B/C：终端 → 对话框 ---------- */}
    {inTermComp && (() => {
      const dark = 1 - toComp;
      return <div style={{ position: 'absolute', left: termBox.x, top: termBox.y, width: termBox.w, height: termBox.h, borderRadius: mix(mix(12, 36, lift), 40, toComp), overflow: 'hidden', zIndex: 20,
        boxShadow: toComp > 0.5 ? S.shadow : S.windowShadow, opacity: t < sendAt ? 1 : 1 - sent, transform: `translateY(${sent * 120}px) scale(${mix(1, 0.92, sent)})` }}>
        <div style={{ position: 'absolute', inset: 0, background: '#fff' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: COMP.w, height: COMP.h, opacity: clamp((toComp - 0.5) * 2) }}>
            {composerInner({ text: full_, shown: typedN, link: linkIn, press: sendPress })}
          </div>
        </div>
        {dark > 0 && <div style={{ position: 'absolute', inset: 0, background: S.windowBody, opacity: clamp(dark * 1.4) }}>
          <div style={{ height: 70, background: S.windowBar, opacity: lift }} />
          <div style={{ position: 'absolute', left: 60, top: 104, opacity: clamp((lift - 0.5) * 2) * clamp(1 - toComp * 3) }}>
            {CMDS.map((l, i) => {
              const s = p(t, strikeAt + i * 0.05, strikeAt + 0.3 + i * 0.05);
              const w = textWidth(l, 34) * 0.6 / 0.58;
              return <div key={i} style={{ position: 'relative', height: 60, ...textBase(34, 600, S.mono), lineHeight: '60px', color: s > 0.5 ? '#6c6c72' : '#fff', whiteSpace: 'pre' }}>
                <span style={{ color: s > 0.5 ? '#6c6c72' : S.accentDark }}>$ </span>{l}
                <div style={{ position: 'absolute', left: 0, top: 28, width: (w + 50) * s, height: 5, borderRadius: 3, background: '#fff' }} />
              </div>;
            })}
          </div>
        </div>}
      </div>;
    })()}
    {/* “不用自己敲”胶囊 */}
    {t >= strikeAt + 0.45 && toComp < 1 && (() => {
      const w = textWidth('不用自己敲', 68) + 120;
      return <div style={{ position: 'absolute', left: 960 - w / 2, top: TERM.y + TERM.h + 24, width: w, height: 108, borderRadius: 54, background: S.dark, boxShadow: S.capsuleShadow, ...center, zIndex: 25,
        transform: `scale(${mix(0.5, 1, noTypeTag)})`, opacity: clamp((t - strikeAt - 0.45) * 8) * (1 - clamp(toComp * 3)) }}>
        <span style={{ ...textBase(68, 400, S.display), color: '#fff' }}>不用<span style={{ color: S.accentDark }}>自己敲</span></span>
      </div>;
    })()}

    {/* ---------- 发送后：提示词气泡 + 步骤胶囊 ---------- */}
    {inSteps && <div style={{ position: 'absolute', inset: 0, opacity: 1 - q(t, brAt, brAt + 0.4), filter: t > brAt ? `blur(${q(t, brAt, brAt + 0.4) * 12}px)` : undefined }}>
      {(() => {
        const from: Box = { x: COMP.x + 50, y: COMP.y + 214, w: COMP.w - 100, h: 150 };
        const b = between(from, BUB, sent);
        return <div style={{ position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: mix(20, 42, sent), background: S.dark, boxShadow: S.capsuleShadow, opacity: clamp(sent * 3), ...center }}>
          <span style={{ ...textBase(BUB_FS, 500), color: '#fff', opacity: clamp((sent - 0.6) * 2.5) }}>{full_}</span>
        </div>;
      })()}
      {STEPS.map((s, i) => {
        const e = stepIn(i);
        const startAt = i === 0 ? sendAt + 0.6 : doneAt[i - 1];
        const running = t >= startAt && t < doneAt[i];
        const d = p(t, doneAt[i], doneAt[i] + 0.3);
        const pop = 1 + 0.06 * Math.sin(Math.PI * clamp((t - doneAt[i]) / 0.35));
        const x = sx0 + i * (SW + SG);
        const fs = Math.min(54, ...STEPS.map((x) => (SW - 136) / textWidth(x, 1)));
        return <div key={i} style={{ position: 'absolute', left: x, top: sy + (1 - e) * 40, width: SW, height: SH, borderRadius: SH / 2, opacity: e,
          background: d > 0.5 ? S.dark : '#fff', boxShadow: d > 0.5 ? S.capsuleShadow : S.shadow, transform: `scale(${t >= doneAt[i] ? pop : 1})`, display: 'flex', alignItems: 'center', gap: 16, paddingLeft: 34 }}>
          <div style={{ width: 52, height: 52, flex: 'none', ...center }}>
            {d > 0.5 ? <Check size={52} color={S.accentDark} draw={clamp((d - 0.5) * 2)} />
              : <svg width={46} height={46} viewBox="0 0 46 46" style={{ transform: `rotate(${running ? t * 420 : 0}deg)` }}>
                <circle cx={23} cy={23} r={18} fill="none" stroke="#e4e4e8" strokeWidth={6} />
                {running && <circle cx={23} cy={23} r={18} fill="none" stroke={S.ink} strokeWidth={6} strokeDasharray="30 200" strokeLinecap="round" />}
              </svg>}
          </div>
          <span style={{ ...textBase(fs, 900), color: d > 0.5 ? '#fff' : running ? S.ink : S.faint }}>{s}</span>
        </div>;
      })}
      {/* 装依赖：快进 */}
      {t >= ffA - 0.1 && t < ffB + 0.5 && (() => {
        const v = p(t, ffA - 0.1, ffA + 0.25) * (1 - q(t, ffB + 0.15, ffB + 0.45));
        const x = sx0 + 2 * (SW + SG) + SW / 2;
        const mins = Math.round(ff * 3);
        return <div style={{ position: 'absolute', left: x - 190, top: sy + SH + 44, width: 380, height: 100, borderRadius: 50, background: S.dark, boxShadow: S.capsuleShadow, opacity: v, transform: `translateY(${(1 - v) * 20}px)`, ...center, gap: 18 }}>
          <svg width={56} height={40} viewBox="0 0 28 20"><path d="M2 2 L13 10 L2 18 Z M14 2 L25 10 L14 18 Z" fill={S.accentDark} /></svg>
          <span style={{ ...textBase(44, 900), color: '#fff' }}>快进 {mins} 分钟</span>
          <div style={{ position: 'absolute', left: 40, right: 40, bottom: 14, height: 6, borderRadius: 3, background: '#3a3a40' }}>
            <div style={{ width: `${ff * 100}%`, height: '100%', borderRadius: 3, background: '#fff' }} />
          </div>
        </div>;
      })()}
    </div>}

    {/* ---------- D：浏览器打开视觉库（clone 录屏结尾） ---------- */}
    {inBrowser && <Shot from={brAt} to={c(14) + 0.5}>
      <Plate src="media/ep114-clone.mp4" srcW={2560} srcH={1440} from={7.0} masks={maskClone as never} cam={camAt(t, { x: 0.5, y: 0.5, z: 1 }, [{ t: brAt + 0.6, x: 0.56, y: 0.42, z: 2.0, dur: 0.5 }])} clip={brClip} clipRadius={mix(SH / 2, 24, br)}
        tint={{ color: br < 1 ? S.dark : '#fff', a: br < 1 ? 1 - clamp(br * 1.6) : brOut * 0.78 }}
        filter={brOut > 0 ? `blur(${brOut * 14}px)` : undefined} transform={`scale(${mix(1, 0.94, brOut)})`} opacity={1 - brOut * 0.6} />
    </Shot>}

    {/* ---------- E/F：对话框回来，文件卡飞进；发送后收成大胶囊 ---------- */}
    {inE && (() => {
      const box = between(COMP, roleBox, fold);
      const inner = 1 - clamp(fold * 2.5);
      return <>
        <div style={{ position: 'absolute', left: box.x, top: box.y + (1 - compBack) * 140, width: box.w, height: box.h, borderRadius: mix(40, box.h / 2, fold), overflow: 'hidden',
          background: fold > 0.3 ? S.dark : '#fff', boxShadow: fold > 0.3 ? S.capsuleShadow : S.shadow, opacity: compBack, zIndex: 20, transform: `scale(${mix(0.94, 1, compBack)})` }}>
          {inner > 0 && <div style={{ position: 'absolute', left: 0, top: 0, width: COMP.w, height: COMP.h, opacity: inner }}>
            {composerInner({ text: '', shown: 0, link: 0, placeholder: true, press: press2 })}
          </div>}
          {fold > 0.3 && <div style={{ position: 'absolute', inset: 0, ...center, opacity: roleText }}>
            <span style={{ ...textBase(ROLE.size, 400, S.display), color: '#fff' }}>开始做视频</span>
          </div>}
        </div>
        {/* 两张文件卡：从左下飞进输入框，停成附件 */}
        {[{ name: '口播稿.md', icon: 'doc' }, { name: '录音.wav', icon: 'wave' }].map((f, i) => {
          const a = att[i];
          if (t < a) return null;
          const fl = q(t, a, a + 0.5);
          const land = springAt(t, a + 0.4, 0.5);
          const w = 380, h = 80;
          const to = { x: COMP.x + 50 + i * (w + 26), y: COMP.y + 116 };
          const from = { x: i === 0 ? 120 : 1500, y: 860 };
          const x = mix(from.x, to.x, fl), y = mix(from.y, to.y, fl) - Math.sin(Math.PI * fl) * 120;
          const sc = mix(1.25, 1, fl) * (1 + 0.04 * Math.sin(Math.PI * clamp((t - a - 0.45) / 0.3)));
          return <div key={i} style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 26, background: '#fff', boxShadow: S.shadow, zIndex: 40,
            transform: `scale(${sc * (1 - fold)}) rotate(${(1 - fl) * (i === 0 ? -8 : 8)}deg)`, opacity: clamp((t - a) * 8) * (1 - clamp(fold * 3)), display: 'flex', alignItems: 'center', gap: 18, paddingLeft: 14 }}>
            <div style={{ width: 56, height: 56, borderRadius: 14, background: S.dark, ...center }}>
              {f.icon === 'doc' ? <FileIcon folder={false} size={38} color="#fff" />
                : <svg width={38} height={38} viewBox="0 0 24 24">{[4, 8, 12, 16, 20].map((xx, k) => <rect key={k} x={xx - 1.2} y={12 - [4, 8, 10, 7, 3][k]} width={2.4} height={[4, 8, 10, 7, 3][k] * 2} rx={1.2} fill="#fff" />)}</svg>}
            </div>
            <span style={{ ...textBase(38, 900), color: S.ink }}>{f.name}</span>
          </div>;
        })}
        <Ring x={COMP.x + COMP.w - 98} y={COMP.y + COMP.h - 78} t={t} at={send2} />
        {cur2 > 0 && fold < 0.2 && <Cursor x={mix(1560, COMP.x + COMP.w - 104, cur2)} y={mix(900, COMP.y + COMP.h - 84, cur2)} scale={1.1} press={press2} style={{ opacity: clamp((t - send2 + 0.55) * 6) }} />}
      </>;
    })()}

    {/* 第一次发送的光标 */}
    {t > sendAt - 0.6 && t < sendAt + 0.4 && <>
      <Ring x={SEND.x + 38} y={SEND.y + 38} t={t} at={sendAt} />
      <Cursor x={mix(1560, SEND.x + 32, cur1)} y={mix(900, SEND.y + 32, cur1)} scale={1.1} press={sendPress} style={{ opacity: clamp((t - sendAt + 0.6) * 6) * (1 - clamp((t - sendAt - 0.15) * 5)) }} />
    </>}

    {shrink < 0.06 && <div style={{ position: 'absolute', inset: 0, zIndex: 950, opacity: 1 - shrink / 0.06 }}><Brand dark /></div>}
    {showBrand && <div style={{ position: 'absolute', inset: 0, zIndex: 950, opacity: t < 1 ? p(t, 0.6, 0.9) : 1 }}><Brand /></div>}

    {/* ---------- 音效 ---------- */}
    <Sfx name="woosh" at={0} volume={0.45} />
    <Sfx name="pop" at={0.3} volume={0.4} />
    <Sfx name="whoosh-short" at={openAt} volume={0.45} />
    <Sfx name="woosh" at={c(2) + 0.1} volume={0.35} />
    <Sfx name="pop" at={c(2) + 0.65} volume={0.35} />
    <Sfx name="pop" at={c(3) + 0.5} volume={0.35} />
    <Sfx name="pop" at={c(4) + 0.5} volume={0.35} />
    <Sfx name="woosh" at={liftAt} volume={0.45} />
    <Sfx name="slide" at={strikeAt} volume={0.4} />
    <Sfx name="pop" at={strikeAt + 0.45} volume={0.45} />
    <Sfx name="whoosh-short" at={c(7)} volume={0.45} />
    <Sfx name="pop" at={c(7) + 0.6} volume={0.4} />
    {segs.map(([s, a, b], i) => <Sfx key={i} name="typing" at={a} duration={Math.round((b - a) * 60) + 4} volume={0.4} />)}
    <Sfx name="click" at={sendAt} volume={0.5} />
    <Sfx name="message" at={sendAt + 0.15} volume={0.4} />
    <Sfx name="pop" at={doneAt[0]} volume={0.4} />
    <Sfx name="pop" at={doneAt[1]} volume={0.4} />
    <Sfx name="whoosh-short" at={ffA} volume={0.4} />
    <Sfx name="pop" at={doneAt[2]} volume={0.4} />
    <Sfx name="ding" at={doneAt[3]} volume={0.4} />
    <Sfx name="woosh" at={brAt} volume={0.45} />
    <Sfx name="slide" at={c(14) + 0.2} volume={0.4} />
    <Sfx name="whoosh-short" at={att[0]} volume={0.4} />
    <Sfx name="pop" at={att[0] + 0.45} volume={0.4} />
    <Sfx name="whoosh-short" at={att[1]} volume={0.4} />
    <Sfx name="pop" at={att[1] + 0.45} volume={0.4} />
    <Sfx name="click" at={send2} volume={0.5} />
    <Sfx name="gather" at={send2 + 0.15} volume={0.4} />
    <Sfx name="ding" at={send2 + 0.8} volume={0.4} />
  </Frame>;
};
