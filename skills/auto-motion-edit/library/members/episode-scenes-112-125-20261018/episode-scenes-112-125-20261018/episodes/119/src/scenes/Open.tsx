// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S01–S03 开头。动作来源：S01 = T20g 发布会式揭示（logo 回弹落定）+ T01f 黑胶囊砸下 + T05 划掉；
// S02 = T18f LogoGrid 的卡片倒出 + INT03 Codex 输入框浮起发送 + T09n 等待跳切（命令行卡退后）；S03 = 117 UseCard 黑卡依次打勾。
// 交接：S01 末态（Codex 行 + 大胶囊）= S02 首帧，0.4s 沉出；S02 末态（五张工具卡 + 划掉的会员）= S03 首帧，卡片上移缩小成一排小卡，三张标准卡在下方升起。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth, typed } from '../kit/theme';
import { Box, Frame, Sfx, abs, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { BlackPill, Check, CodeCard, FrostFocus, Shot, TILE, TOOLS, ToolTile, sinkStyle } from '../components/ep';
import { CodexBox, CodexShot } from '../components/ckit';

// ================= S01 =================
// v2 的 Codex 窗口方案已按 Fred 10-14 意见撤下（见 S01Body 注释）；CW 保留未用
// → 窗内弹出一段代码回复，“写代码”被一笔划掉 → 窗口退后，五个付费会员价签从四周飞进来、依次被划掉 → 大黑胶囊“帮你省会员费”砸在正中。
const CW: Box = { x: 960 - 690, y: 70, w: 1380, h: 781 };
const PAID_POS = [{ x: 300, y: 250, r: -8 }, { x: 1620, y: 230, r: 7 }, { x: 250, y: 640, r: 6 }, { x: 1660, y: 650, r: -6 }, { x: 960, y: 830, r: -3 }];
function PaidTag({ t, i, at, strike }: { t: number; i: number; at: number; strike: number }) {
  const e = settle(t, at, 0.55);
  if (t < at) return null;
  const pz = PAID_POS[i], label = TOOLS[i].paid, fs = 44, H = 96, w = textWidth(label + '  会员', fs) * 1.03 + 70;
  const sk = p(t, strike, strike + 0.22);
  const from = { x: pz.x < 960 ? -300 : pz.x > 960 ? 2200 : 960, y: pz.y > 700 ? 1300 : pz.y };
  const k = clamp(e);
  return <div style={{ position: 'absolute', left: mix(from.x, pz.x, k) - w / 2, top: mix(from.y, pz.y, k) - H / 2, width: w, height: H, borderRadius: H / 2, background: '#fff',
    boxShadow: '0 18px 34px rgba(0,0,0,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, transform: `rotate(${pz.r}deg) scale(${e > 1 ? e : 1})`, opacity: mix(1, 0.55, sk), zIndex: 30 }}>
    <span style={{ ...textBase(fs, 900), color: S.ink }}>{label}</span>
    <span style={{ ...textBase(30, 900), color: '#fff', background: '#c9a227', borderRadius: 12, padding: '4px 12px' }}>会员</span>
    {sk > 0 && <div style={{ position: 'absolute', left: 26, top: H / 2 - 5, height: 10, borderRadius: 5, width: (w - 52) * sk, background: S.accent }} />}
  </div>;
}
// v3（Fred 10-14：1–4 秒窗口太长，还是放 logo，用胶囊表达）：抠干净的 Codex logo + 名字 0.35s 落定 →“不是写代码”白胶囊、写代码被划掉
// → logo 行上移缩小，五个付费会员价签飞入并依次划掉 → 大黑胶囊“帮你省会员费”。
function S01Body({ t, c }: { t: number; c: (n: number) => number }) {
  const inE = p(t, 0.02, 0.38);
  const up = quintic(t, c(2) - 0.05, c(2) + 0.4);
  const L = 240, fs = 150, rowW = L + 40 + textWidth('Codex', fs);
  const pillIn = p(t, c(1) + 0.05, c(1) + 0.4), pillOut = q(t, c(2) - 0.1, c(2) + 0.2);
  const strike = p(t, c(1) + 1.05, c(1) + 1.3);
  const tagAt = (i: number) => c(2) + 0.1 + i * 0.09;
  const strikeAt = (i: number) => c(2) + 0.85 + i * 0.12;
  const PW = textWidth('不是写代码', 76) + 150 + 90, PH = 150;
  return <>
    <div style={{ position: 'absolute', left: 960 - rowW / 2, top: mix(400, 170, up) - L / 2, width: rowW, height: L, display: 'flex', alignItems: 'center', gap: 40,
      opacity: inE, transform: `scale(${mix(0.86, 1, inE) * mix(1, 0.62, up)})`, transformOrigin: '50% 50%' }}>
      <Img src={staticFile('media/logo-codex-cut.png')} style={{ width: L, height: L, objectFit: 'contain', filter: 'drop-shadow(0 14px 22px rgba(60,70,200,0.28))' }} />
      <span style={{ ...textBase(fs, 900), color: S.ink, lineHeight: 1 }}>Codex</span>
    </div>
    {pillIn > 0 && pillOut < 1 && <div style={{ position: 'absolute', left: 960 - PW / 2, top: 640 - PH / 2, width: PW, height: PH, borderRadius: PH / 2, background: '#fff', boxShadow: S.capsuleShadow,
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, opacity: pillIn * (1 - pillOut), transform: `translateY(${(1 - pillIn) * 30 + pillOut * 60}px)` }}>
      <span style={{ ...textBase(64, 600, S.mono), color: S.muted }}>{'</>'}</span>
      <span style={{ ...textBase(76, 900), color: S.ink, position: 'relative' }}>不是<span style={{ position: 'relative' }}>写代码{strike > 0 && <span style={{ position: 'absolute', left: -6, top: '52%', height: 12, borderRadius: 6, width: `calc(${strike * 100}% + 12px)`, background: S.accent }} />}</span></span>
    </div>}
    {TOOLS.map((_, i) => <PaidTag key={i} t={t} i={i} at={tagAt(i)} strike={strikeAt(i)} />)}
  </>;
}
const S01_PILL = { cx: 960, cy: 540, size: 120 };
export const S01: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S01', n);
  return <Frame>
    <S01Body t={t} c={c} />
    <BlackPill t={t} cx={S01_PILL.cx} cy={S01_PILL.cy} text="帮你省会员费" keyWord="省会员费" size={S01_PILL.size} at={c(2) + 0.5} />
    <Sfx name="woosh" at={0.02} volume={0.5} />
    <Sfx name="pop" at={0.32} volume={0.4} />
    <Sfx name="pop" at={c(1) + 0.05} volume={0.35} />
    <Sfx name="whoosh-short" at={c(1) + 1.05} volume={0.4} />
    {[0, 1, 2, 3, 4].map((i) => <Sfx key={i} name="pop" at={c(2) + 0.1 + i * 0.09} volume={0.25} />)}
    <Sfx name="pop" at={c(2) + 0.5} volume={0.5} />
  </Frame>;
};
const S01End = () => { const c = (n: number) => cue('S01', n); return <>
  <S01Body t={20} c={c} />
  <BlackPill t={20} cx={S01_PILL.cx} cy={S01_PILL.cy} text="帮你省会员费" keyWord="省会员费" size={S01_PILL.size} at={0} />
</>; };

// ================= S02 =================
const GH = ['gh-upscayl', 'gh-pdf2zh', 'gh-handy', 'gh-videolingo', 'gh-dogsc'];
const FAN: Box[] = [0, 1, 2, 3, 4].map((i) => ({ x: 960 - 290 + (i - 2) * 300, y: 300 + Math.abs(i - 2) * 40, w: 580, h: 383 }));
const CODE: Box = { x: 360, y: 320, w: 1200, h: 360 };
const CODE2: Box = { x: 470, y: 470, w: 980, h: 250 };
const CBOX: Box = { x: 480, y: 560, w: 960, h: 140 };

function S02Tiles({ t, appear, strikeAt, done = 1e9 }: { t: number; appear: number; strikeAt: number; done?: number }) {
  return <>{TOOLS.map((tl, i) => {
    const a = appear + i * 0.1, e = settle(t, a, 0.55);
    if (t < a) return null;
    const b = TILE(i, 300);
    const sk = p(t, strikeAt + i * 0.2, strikeAt + i * 0.2 + 0.28);
    const tagIn = p(t, strikeAt - 0.5 + i * 0.08, strikeAt - 0.2 + i * 0.08);
    const fs = 32, w = textWidth(tl.paid, fs) * 1.03 + 56;
    return <React.Fragment key={i}>
      <ToolTile box={b} i={i} style={{ opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 80}px) scale(${e > 1 ? e : 1})` }} />
      {tagIn > 0 && <div style={{ position: 'absolute', left: b.x + b.w / 2 - w / 2, top: b.y + b.h + 40, width: w, height: 70, borderRadius: 35, background: '#ececf0',
        display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: tagIn * mix(1, 0.6, sk), transform: `translateY(${(1 - tagIn) * 20}px)` }}>
        <span style={{ ...textBase(fs, 900), color: S.muted }}>{tl.paid}</span>
        {sk > 0 && <div style={{ position: 'absolute', left: 18, top: 31, height: 8, borderRadius: 4, width: (w - 36) * sk, background: S.accent }} />}
      </div>}
      {t >= done && <Check x={b.x + b.w - 30} y={b.y + 30} r={30} t={t} at={done + i * 0.08} dark />}
    </React.Fragment>;
  })}</>;
}
export const S02: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S02', n);
  const sink0 = q(t, 0.0, 0.42);
  // 卡片：扇形倒出 → 变灰 → 收拢成一张，变成 README 命令卡
  const gray = q(t, c(2) + 0.1, c(2) + 0.5);
  const gather = q(t, c(3) - 0.05, c(3) + 0.45);
  const codeIn = p(t, c(3) + 0.25, c(3) + 0.65);
  const recoil = 0;
  const codeBack = q(t, c(5) - 0.05, c(5) + 0.45);                 // 交给 Codex：命令卡退后变小
  const boxIn = settle(t, c(5) + 0.1, 0.55);
  const T0 = c(5) + 0.55, T1 = c(5) + 1.9, SEND = c(5) + 2.25;
  const send = p(t, SEND, SEND + 0.1) * (1 - p(t, SEND + 0.12, SEND + 0.3));
  const partOut = q(t, c(6) - 0.15, c(6) + 0.3);
  return <Frame>
    {sink0 < 1 && <div style={sinkStyle(sink0)}><S01End /></div>}

    {/* 五个真实仓库首页 */}
    {gather < 1 && GH.map((g, i) => {
      const a = 0.2 + i * 0.09, e = settle(t, a, 0.6);
      if (t < a) return null;
      const b0 = FAN[i];
      const b = { x: mix(b0.x, CODE.x + 100, gather), y: mix(b0.y, CODE.y + 20, gather), w: mix(b0.w, 900, gather), h: mix(b0.h, 300, gather) };
      const rot = (i - 2) * 5 * (1 - gather);
      return <div key={i} style={{ position: 'absolute', inset: 0, opacity: clamp(e * 3) * (1 - gather * 0.9), transform: `translateY(${(1 - clamp(e)) * 260}px)`, zIndex: i === 2 ? 5 : 5 - Math.abs(i - 2) }}>
        <Shot src={`media/${g}.png`} w={2304} h={1520} box={b} view={{ fx: 1152, fy: 760, s: b.w / 2304 }} radius={22} shadow="0 18px 34px rgba(0,0,0,0.2)"
          style={{ transform: `rotate(${rot}deg)`, filter: gray > 0.01 ? `grayscale(${gray * 0.9})` : undefined }} />

      </div>;
    })}
    {/* 每张卡底部中间盖“免费 · 开源”（不旋转，画在所有卡之上，互不遮挡） */}
    {gather < 1 && GH.map((_, i) => { const sa = c(1) + 0.2 + i * 0.16, d = p(t, sa, sa + 0.25); if (d <= 0) return null; const b = FAN[i];
      return <div key={`st${i}`} style={{ position: 'absolute', left: b.x + b.w / 2 - 120, top: b.y + b.h - 30, width: 240, height: 76, borderRadius: 38, background: S.dark, boxShadow: S.capsuleShadow,
        display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: d * (1 - gather), transform: `translateY(${(1 - d) * 24}px)`, zIndex: 20, filter: gray > 0.01 ? `grayscale(${gray})` : undefined }}>
        <span style={{ ...textBase(34, 900), color: '#fff' }}>免费<span style={{ color: S.accentDark }}> · </span>开源</span>
      </div>; })}
    {/* 效果不差 / 还不要钱 → 不是它不好 / 是装不上 */}
    <BlackPill t={t} cx={700} cy={170} text="效果不比付费差" keyWord="不比付费差" size={56} at={c(1) + 0.05} out={c(2) - 0.05} />
    <BlackPill t={t} cx={1250} cy={170} text="还不要钱" keyWord="不要钱" size={56} at={c(1) + 1.25} out={c(2) - 0.05} />
    <BlackPill t={t} cx={960} cy={160} text="不是它不好" size={60} at={c(2) + 0.1} out={c(3) - 0.1} />
    <BlackPill t={t} cx={960} cy={160} text="是装不上" keyWord="装不上" size={60} at={c(3) + 0.05} out={c(5) - 0.15} />

    {/* README 里的安装命令（原文） */}
    {codeIn > 0 && partOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(codeIn * 2) * (1 - partOut) * mix(1, 0.55, codeBack),
      transform: `translateY(${(1 - codeIn) * 50 + mix(0, -170, codeBack)}px) scale(${mix(1, 0.6, codeBack)}) rotate(${recoil * -3}deg)`, transformOrigin: '960px 420px' }}>
      <CodeCard box={CODE} t={t} at={c(3) + 0.45} title="VideoLingo · README" lines={['git clone https://github.com/Huanshere/VideoLingo.git', 'cd VideoLingo', 'uv run start.py']} />
    </div>}
    <FrostFocus t={t} at={c(4) + 0.02} out={c(5) - 0.2} text="直接劝退" size={96} />

    {/* 交给 Codex */}
    {t >= c(5) + 0.1 && partOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(boxIn * 3) * (1 - partOut), transform: `translateY(${(1 - clamp(boxIn)) * 80}px)` }}>
      <Img src={staticFile('media/logo-codex-cut.png')} style={{ position: 'absolute', left: CBOX.x + 4, top: CBOX.y - 74, width: 54, height: 54, objectFit: 'contain' }} />
      <span style={{ position: 'absolute', left: CBOX.x + 70, top: CBOX.y - 72, ...textBase(40, 900), color: S.ink }}>Codex</span>
      <CodexBox box={CBOX} t={t} fs={30} text={typed('帮我把这个开源软件装好', t, T0, T1)} send={send} caret={t < SEND} />
    </div>}

    {/* 挑了五个 → 每个替掉一个会员 */}
    {t >= c(6) - 0.1 && <S02Tiles t={t} appear={c(6) - 0.05} strikeAt={c(7) + 0.55} />}

    <Sfx name="woosh" at={0.2} volume={0.4} />
    <Sfx name="pop" at={c(1) + 0.05} volume={0.35} />
    <Sfx name="pop" at={c(1) + 1.25} volume={0.35} />
    {[0, 1, 2, 3, 4].map((i) => <Sfx key={`st${i}`} name="pop" at={c(1) + 0.2 + i * 0.16} volume={0.22} />)}
    <Sfx name="slide" at={c(3) - 0.05} volume={0.4} />
    <Sfx name="pop" at={c(4) + 0.02} volume={0.5} />
    <Sfx name="typing" at={T0} volume={0.35} duration={Math.round((T1 - T0) * 60)} />
    <Sfx name="click" at={SEND} volume={0.5} />
    <Sfx name="woosh" at={c(6) - 0.1} volume={0.4} />
    {[0, 1, 2, 3, 4].map((i) => <Sfx key={i} name="whoosh-short" at={c(7) + 0.55 + i * 0.2} volume={0.25} />)}
  </Frame>;
};

// ================= S03 =================
const CRIT = [
  { n: '1', text: '效果一眼', text2: '就能看出来' },
  { n: '2', text: '软件本身', text2: '不收钱' },
  { n: '3', text: 'Codex', text2: '能帮你装好', codex: true },
];
const CC = (i: number): Box => ({ x: 960 - (3 * 500 + 2 * 50) / 2 + i * 550, y: 390, w: 500, h: 420 });
export const S03: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S03', n);
  const END = segSec('S03');
  const up = q(t, 0.0, 0.55);
  return <Frame>
    {/* S02 末态：五张卡 → 上移缩小成一排小卡（保留划掉的会员） */}
    <div style={{ position: 'absolute', inset: 0, transform: `translateY(${mix(0, -190, up)}px) scale(${mix(1, 0.58, up)})`, transformOrigin: '960px 140px' }}>
      <S02Tiles t={99} appear={0} strikeAt={0} />
    </div>
    <BlackPill t={t} cx={960} cy={560} text="我挑的标准就三个" keyWord="三个" size={50} at={0.2} out={c(1) - 0.2} />
    {CRIT.map((cr, i) => {
      const a = c(i + 1) - 0.1, e = settle(t, a, 0.55);
      if (t < a) return null;
      const b = CC(i);
      const on = q(t, a, a + 0.3);
      return <div key={i} style={{ ...abs(b), borderRadius: 36, background: S.dark, boxShadow: S.capsuleShadow, opacity: clamp(e * 3),
        transform: `translateY(${(1 - clamp(e)) * 90}px) scale(${e > 1 ? e : 1})`, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-end', padding: '0 48px 54px' }}>
        <div style={{ position: 'absolute', left: 48, top: 40, ...textBase(120, 900), color: S.accentDark, lineHeight: 1, opacity: on }}>{cr.n}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          {cr.codex && <Img src={staticFile('media/x6-logo-codex.png')} style={{ width: 64, height: 64, borderRadius: 14 }} />}
          <span style={{ ...textBase(64, 900), color: '#fff' }}>{cr.text}</span>
        </div>
        <span style={{ ...textBase(64, 900), color: '#fff', marginTop: 10 }}>{cr.text2}</span>
        <Check x={b.w - 70} y={70} r={40} t={t} at={a + 0.45} />
      </div>;
    })}
    {/* 末 0.3s：三张卡一起轻压，交给过渡动画 */}
    <Sfx name="slide" at={0.02} volume={0.35} />
    {[0, 1, 2].map((i) => <Sfx key={i} name="pop" at={c(i + 1) - 0.1} volume={0.4} />)}
    {[0, 1, 2].map((i) => <Sfx key={`c${i}`} name="whoosh-short" at={c(i + 1) + 0.35} volume={0.25} />)}
    <div style={{ display: 'none' }}>{END}</div>
  </Frame>;
};
