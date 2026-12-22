// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// v6 新开头 OPEN（2026-10-17，Fred：原开头 2 秒跳过 60%，改成“今天一定要给你推荐……”尽快进项目）。
// 首帧就有五个真实仓库卡在落位（不留白帧）→ 每张卡下挂付费会员价签并划掉 → 盖“免费·开源”章
// → 修图/翻论文/语音输入/翻视频/录屏 五张真实效果图跟着口播逐个压上来 → 收成五张工具卡 → “装不上也不怕” → Codex 输入框发送，五张卡打勾。
// 交接：OPEN 末态（上排五张打勾小卡 + Codex 输入框）= S04 首帧，0.42s 沉出，S04 的 Upscayl 标题胶囊回弹出现。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, settle, textWidth, typed } from '../kit/theme';
import { Box, Frame, Sfx, textBase, useT } from '../kit/ui';
import { cue } from '../lib/shell';
import { BlackPill, Check, Shot, TILE, TOOLS, ToolTile, sinkStyle } from '../components/ep';
import { CodexBox } from '../components/ckit';

const GH = ['gh-upscayl', 'gh-pdf2zh', 'gh-handy', 'gh-videolingo', 'gh-dogsc'];
const FAN: Box[] = [0, 1, 2, 3, 4].map((i) => ({ x: 960 - 290 + (i - 2) * 300, y: 300 + Math.abs(i - 2) * 40, w: 580, h: 383 }));
// 五张效果图（口播“修图、翻论文、语音输入、翻视频、录屏”逐词压上来；时间取自本段 ASR 词级时间戳）
const WIN: Box = { x: 960 - 640, y: 150, w: 1280, h: 720 };
const SHOW = [
  { at: 6.40, src: 'media/up-cmp4.png', w: 1921, h: 1080, fy: 540 },
  { at: 6.92, src: 'media/pdf-after.png', w: 2112, h: 1886, fy: 620 },
  { at: 7.52, src: 'media/handy-banner.png', w: 1200, h: 630, fy: 315 },
  { at: 8.16, src: 'media/gh-videolingo.png', w: 2304, h: 1520, fy: 700 },
  { at: 8.72, src: 'media/dogsc-editor.png', w: 3840, h: 2498, fy: 1249 },
];
const cover = (w: number, h: number, fy: number) => ({ fx: w / 2, fy, s: Math.max(WIN.w / w, WIN.h / h) });
// 收拢后的五张工具卡；“装不上也不怕”时上移缩小成一排
const ROW_UP = (t: number, a: number) => q(t, a, a + 0.5);
const CBOX: Box = { x: 410, y: 640, w: 1100, h: 150 };
const PROMPT = '帮我把 Upscayl 装好';

function Fan({ t, c }: { t: number; c: (n: number) => number }) {
  const strikeAt = (i: number) => c(1) + 0.85 + i * 0.1;
  const tagAt = (i: number) => c(1) + 0.05 + i * 0.07;
  const stampAt = (i: number) => c(2) + 0.3 + i * 0.1;
  return <>
    {GH.map((g, i) => {
      const a = -0.25 + i * 0.05, e = settle(t, a, 0.6);
      const b = FAN[i];
      return <div key={i} style={{ position: 'absolute', inset: 0, opacity: clamp(e * 2.5), transform: `translateY(${(1 - clamp(e)) * 260}px)`, zIndex: 5 - Math.abs(i - 2) }}>
        <Shot src={`media/${g}.png`} w={2304} h={1520} box={b} view={{ fx: 1152, fy: 760, s: b.w / 2304 }} radius={22} shadow="0 18px 34px rgba(0,0,0,0.2)"
          style={{ transform: `rotate(${(i - 2) * 5}deg)` }} />
      </div>;
    })}
    {/* 每张卡下方挂付费会员价签（灰），口播“替掉”后依次划掉 */}
    {TOOLS.map((tl, i) => {
      const d = p(t, tagAt(i), tagAt(i) + 0.25); if (d <= 0) return null;
      const sk = p(t, strikeAt(i), strikeAt(i) + 0.22);
      const b = FAN[i], fs = 32, w = textWidth(tl.paid, fs) * 1.03 + 56;
      return <div key={`p${i}`} style={{ position: 'absolute', left: b.x + b.w / 2 - w / 2, top: b.y + b.h + 84, width: w, height: 70, borderRadius: 35, background: '#fff',
        boxShadow: '0 10px 24px rgba(0,0,0,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 20 + i,
        opacity: d * mix(1, 0.7, sk), transform: `translateY(${(1 - d) * 24}px)` }}>
        <span style={{ ...textBase(fs, 900), color: S.ink }}>{tl.paid}</span>
        {sk > 0 && <div style={{ position: 'absolute', left: 18, top: 31, height: 8, borderRadius: 4, width: (w - 36) * sk, background: S.accent }} />}
      </div>;
    })}
    {/* 卡底中间盖“免费 · 开源” */}
    {GH.map((_, i) => { const d = p(t, stampAt(i), stampAt(i) + 0.25); if (d <= 0) return null; const b = FAN[i];
      return <div key={`st${i}`} style={{ position: 'absolute', left: b.x + b.w / 2 - 120, top: b.y + b.h - 30, width: 240, height: 76, borderRadius: 38, background: S.dark, boxShadow: S.capsuleShadow,
        display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: d, transform: `translateY(${(1 - d) * 24}px) scale(${mix(1.25, 1, d)})`, zIndex: 30 }}>
        <span style={{ ...textBase(34, 900), color: '#fff' }}>免费<span style={{ color: S.accentDark }}> · </span>开源</span>
      </div>; })}
  </>;
}

function Showcase({ t, out }: { t: number; out: number }) {
  return <>{SHOW.map((s, i) => {
    if (t < s.at - 0.02) return null;
    const e = settle(t, s.at - 0.02, 0.45);
    const next = SHOW[i + 1]?.at ?? out;
    const back = q(t, next - 0.02, next + 0.28);            // 下一张压上来时退后变暗
    const v = cover(s.w, s.h, s.fy);
    const tl = TOOLS[i];
    return <div key={i} style={{ position: 'absolute', inset: 0, zIndex: 10 + i, opacity: clamp(e * 3),
      transform: `translateX(${(1 - clamp(e)) * 700}px) rotate(${(1 - clamp(e)) * 5 + back * (i % 2 ? 2 : -2)}deg) scale(${mix(1, 0.9, back)})`, transformOrigin: '960px 510px',
      filter: back > 0.02 ? `brightness(${mix(1, 0.75, back)})` : undefined }}>
      <Shot src={s.src} w={s.w} h={s.h} box={WIN} view={{ fx: v.fx, fy: v.fy, s: v.s * mix(1.06, 1, clamp(e)) }} radius={30} shadow="0 26px 50px rgba(0,0,0,0.22)" bg="#111" />
      {/* 窗口下沿：工具 logo + 用途 */}
      <div style={{ position: 'absolute', left: 960 - 190, top: WIN.y + WIN.h - 56, width: 380, height: 112, borderRadius: 56, background: S.dark, boxShadow: S.capsuleShadow,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
        <Img src={staticFile(tl.logo)} style={{ width: 64, height: 64, objectFit: 'contain', borderRadius: 16, background: '#fff' }} />
        <span style={{ ...textBase(56, 900), color: '#fff' }}>{tl.role}</span>
      </div>
    </div>;
  })}</>;
}

/** 收拢后的五张工具卡；done 之后依次打勾 */
function Row({ t, at, up, done = 1e9 }: { t: number; at: number; up: number; done?: number }) {
  return <div style={{ position: 'absolute', inset: 0, transform: `translateY(${mix(0, -120, up)}px) scale(${mix(1, 0.74, up)})`, transformOrigin: '960px 140px' }}>
    {TOOLS.map((_, i) => {
      const a = at + i * 0.06, e = settle(t, a, 0.5);
      if (t < a) return null;
      const b = TILE(i, 330);
      return <React.Fragment key={i}>
        <ToolTile box={b} i={i} style={{ opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 90}px)` }} />
        {t >= done && <Check x={b.x + b.w - 30} y={b.y + 30} r={34} t={t} at={done + i * 0.09} dark />}
      </React.Fragment>;
    })}
  </div>;
}

const W = { show0: 6.40, gather: 9.10, safe: 10.12, codex: 10.98, T0: 11.15, T1: 12.0, SEND: 12.22, done: 12.42 };

export const OPEN: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('OPEN', n);
  const fanOut = q(t, W.show0 - 0.12, W.show0 + 0.3);
  const showOut = q(t, W.gather - 0.05, W.gather + 0.35);
  const up = ROW_UP(t, W.safe);
  const boxIn = settle(t, W.codex, 0.5);
  const send = p(t, W.SEND, W.SEND + 0.1) * (1 - p(t, W.SEND + 0.12, W.SEND + 0.3));
  return <Frame>
    {fanOut < 1 && <div style={sinkStyle(fanOut)}><Fan t={t} c={c} /></div>}
    {/* 顶部大标题：五个神级项目 → 替掉付费会员 → 完全免费 */}
    <BlackPill t={t} cx={960} cy={150} text="五个 GitHub 神级项目" keyWord="神级项目" size={72} at={-0.5} out={c(1) - 0.12} />
    <BlackPill t={t} cx={960} cy={150} text="直接替掉付费会员" keyWord="付费会员" size={72} at={c(1) - 0.02} out={c(2) - 0.12} />
    <BlackPill t={t} cx={960} cy={150} text="而且完全免费" keyWord="完全免费" size={72} at={c(2) - 0.02} out={W.show0 - 0.2} />

    {t >= W.show0 - 0.05 && showOut < 1 && <div style={sinkStyle(showOut)}><Showcase t={t} out={W.gather} /></div>}

    {t >= W.gather - 0.1 && <Row t={t} at={W.gather} up={up} done={W.done} />}
    <BlackPill t={t} cx={960} cy={150} text="这期全给你" keyWord="全给你" size={72} at={W.gather + 0.02} out={W.safe - 0.1} />
    <BlackPill t={t} cx={960} cy={700} text="装不上也不怕" keyWord="不怕" size={80} at={W.safe + 0.15} out={W.codex - 0.1} />

    {/* 把名字发给 Codex */}
    {t >= W.codex && <div style={{ position: 'absolute', inset: 0, opacity: clamp(boxIn * 3), transform: `translateY(${(1 - clamp(boxIn)) * 80}px)` }}>
      <Img src={staticFile('media/logo-codex-cut.png')} style={{ position: 'absolute', left: CBOX.x + 4, top: CBOX.y - 74, width: 54, height: 54, objectFit: 'contain' }} />
      <span style={{ position: 'absolute', left: CBOX.x + 70, top: CBOX.y - 72, ...textBase(40, 900), color: S.ink }}>Codex</span>
      <CodexBox box={CBOX} t={t} fs={36} text={typed(PROMPT, t, W.T0, W.T1)} send={send} caret={t < W.SEND} />
    </div>}

    <Sfx name="woosh" at={0.0} volume={0.45} />
    {[0, 1, 2, 3, 4].map((i) => <Sfx key={`t${i}`} name="pop" at={c(1) + 0.05 + i * 0.07} volume={0.2} />)}
    {[0, 1, 2, 3, 4].map((i) => <Sfx key={`k${i}`} name="whoosh-short" at={c(1) + 0.85 + i * 0.1} volume={0.22} />)}
    {[0, 1, 2, 3, 4].map((i) => <Sfx key={`s${i}`} name="pop" at={c(2) + 0.3 + i * 0.1} volume={0.25} />)}
    {SHOW.map((s, i) => <Sfx key={`w${i}`} name="whoosh-short" at={s.at - 0.04} volume={0.35} />)}
    <Sfx name="slide" at={W.gather - 0.05} volume={0.4} />
    <Sfx name="pop" at={W.safe + 0.15} volume={0.45} />
    <Sfx name="typing" at={W.T0} volume={0.35} duration={Math.round((W.T1 - W.T0) * 60)} />
    <Sfx name="click" at={W.SEND} volume={0.5} />
    {[0, 1, 2, 3, 4].map((i) => <Sfx key={`d${i}`} name="pop" at={W.done + i * 0.09} volume={0.22} />)}
  </Frame>;
};

/** OPEN 末态（S04 首帧沉出用） */
export const OpenEnd = () => <>
  <Row t={99} at={0} up={1} done={0} />
  <div style={{ position: 'absolute', inset: 0 }}>
    <Img src={staticFile('media/logo-codex-cut.png')} style={{ position: 'absolute', left: CBOX.x + 4, top: CBOX.y - 74, width: 54, height: 54, objectFit: 'contain' }} />
    <span style={{ position: 'absolute', left: CBOX.x + 70, top: CBOX.y - 72, ...textBase(40, 900), color: S.ink }}>Codex</span>
    <CodexBox box={CBOX} t={99} fs={36} text={PROMPT} send={0} caret={false} />
  </div>
</>;
