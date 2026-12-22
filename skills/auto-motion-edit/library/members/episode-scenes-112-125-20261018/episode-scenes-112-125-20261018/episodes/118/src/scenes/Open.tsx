// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S01–S03 开头与 REA 入场。动作来源：S01 = T20g 发布会式揭示（截图卡回弹砸入）+ 117 v2b PageView 推近 + T14 数字落定（StarGain）+ T08b 长页快滚到重点 + T18f LogoGrid 卡片倒出；
// S02 = 119 S04 大黑卡收成 ToolIntro + 117 v2b 截图推近 + INT02 Spotlight + T01f 黑胶囊 + 逐词砸下（T20g 产品名逐字揭开）+ 116 s08 文件白卡 / T05 锁定；
// S03 = 117 v2b PageView（AppCard 推近铺满变成真实截图）+ 毛刷高亮逐行下移 + T09d2 节点接线 + T12d 小胶囊扇出 + INT03 Codex 输入框浮起打字。
// 交接：S01 末态 = 五张 ProjectTile 一排（直切进 INSERT）；INSERT 末帧大黑卡 → S02 首帧收成 ToolIntro#1；
// S02 末态 = AppCard（功能发光）+ LockedSource + “怎么做的？”胶囊 → S03 首帧同画面；S03 末态 = CodexBox（CODEX_BOX）“这个功能是怎么做出来的？”未发送。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic, springAt, textWidth, typed } from '../kit/theme';
import { Box, Frame, Sfx, Spotlight, abs, between, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { BlackPill, Header, Shot, ToolIntro, View, fit, viewAt } from '../components/ep';
import { AppCard, LockedSource, ProjectTile, fmt } from '../components/ep118';
import { APP_CARD, CODEX_BOX, SRC_CARD, rowTile } from '../components/handoff';
import { CodexBox, CodexTag } from '../components/ckit';
import { Glass, GlassTitle } from '../components/glass';

// 截图源尺寸（web-captures，DPR 2.5 → 3840 宽；sources.json 的 CSS 坐标 ×2.5 = 源像素，y 先减裁切起点）
// 10-17 返修：换成 2026-10-17 综合周榜整页（REA 第 1 行：248,962 stars this week；sources-1017.json，裁切起点 y=72 css）
const TREND = { src: 'media/gh-trending-weekly-1017-full.png', w: 3840, h: 4417 };
const REA_ROW: Box = { x: 697, y: 782, w: 2446, h: 287 };
const REA_WEEK: Box = { x: 2705, y: 960, w: 410, h: 62 };
const REA_GH = { src: 'media/gh-rea-1017.png', w: 3840, h: 1884 };
const REA_STATS: Box = { x: 2740, y: 1540, w: 900, h: 300 };         // 293.5k stars / watching / forks
const REA_STARS_ROW: Box = { x: 2755, y: 1611, w: 333, h: 60 };      // “293.5k stars” 那一行（源像素）

// ================= S01 =================
const StarSvg = ({ size }: { size: number }) =>
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.5l6.6-.8z" fill="#f5c518" /></svg>;
/** 开场大星标数字：版式与 StarGain（size 92、label 一周）一致；k 为整体放大倍数，bg 0..1 为黑胶囊底出现程度（毛玻璃上只有白字，落位后变黑胶囊） */
function BigStar({ t, cx, cy, k, bg, value, out }: { t: number; cx: number; cy: number; k: number; bg: number; value: number; out: number }) {
  const size = 92, o = q(t, out, out + 0.3);
  if (o >= 1) return null;
  const v = value * p(t + 0.05, 0, 0.55);
  const num = `+${fmt(value)}`, H = size * 1.75, labelW = textWidth('一周', size * 0.62) + size * 0.5;
  const w = size * 1.05 + 18 + textWidth(num, size) * 0.98 + labelW + H * 0.7;
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - H / 2, width: w, height: H, borderRadius: H / 2, background: `rgba(25,25,28,${bg})`, boxShadow: `30px 22px 25px rgba(0,0,0,${0.333 * bg})`,
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, transform: `scale(${k * mix(1, 0.86, o)})`, opacity: 1 - o, zIndex: 50 }}>
    <span style={{ ...textBase(size * 0.62, 900), color: '#c9c9cf' }}>一周</span>
    <StarSvg size={size * 1.05} />
    <span style={{ ...textBase(size, 900), color: '#fff', fontVariantNumeric: 'tabular-nums', minWidth: textWidth(num, size) * 0.98, textAlign: 'left' }}>+{fmt(v)}</span>
  </div>;
}
const PAGE: Box = { x: 110, y: 60, w: 1700, h: 900 };
const ROW_CARD: Box = { x: 140, y: 290, w: 1640, h: 1640 / (REA_ROW.w / REA_ROW.h) };   // 抬起的 REA 行
export const S01: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S01', n);
  // 周榜卡：回弹砸入（第一帧就在动）
  const slam = springAt(t, 0, 0.5);
  // v3：第 0 帧就有内容——周榜页铺底压黑玻璃，正中星标数字 0→+248,962 回弹到位，毛玻璃散开后数字飞落到 REA 行旁边
  const glassA = 1 - q(t, c(1) - 0.05, c(1) + 0.4);
  const flight = quintic(t, c(1) + 0.05, c(1) + 0.75);
  const starE = springAt(t, 0, 0.5);
  const starK = mix(1.7 * (starE > 1 ? starE : mix(1.2, 1, clamp(starE))), 1, flight);
  const capA = q(t, c(1) + 0.05, c(1) + 0.5);
  const v0: View = fit(PAGE, { x: 640, y: 0, w: 2560, h: 1354 });
  const pageView = viewAt(t, v0, [
    { t: c(1) - 0.1, to: { fx: 1920, fy: REA_ROW.y + REA_ROW.h / 2, s: v0.s } },
    // 热榜翻了一遍：长页快滚到底（1.3s）
    { t: c(3) + 0.05, to: { fx: 1920, fy: TREND.h - 1000, s: v0.s }, dur: 1.3 },
  ]);
  const dim = p(t, c(1) + 0.3, c(1) + 0.6) * (1 - q(t, c(3) - 0.1, c(3) + 0.25));
  const sink = quintic(t, c(4) - 0.05, c(4) + 0.6);
  // REA 那一行：从页面原位抬起放大到 ROW_CARD，c3 时沉回页面
  const pageRow: Box = (() => { const s = v0.s, cx = PAGE.x + PAGE.w / 2, cy = PAGE.y + PAGE.h / 2;
    return { x: cx + (REA_ROW.x - 1920) * s, y: cy + (REA_ROW.y - (REA_ROW.y + REA_ROW.h / 2)) * s, w: REA_ROW.w * s, h: REA_ROW.h * s }; })();
  const lift = quintic(t, c(1) + 0.3, c(1) + 0.9), drop = quintic(t, c(3) - 0.15, c(3) + 0.3);
  const rowBox = between(pageRow, ROW_CARD, lift * (1 - drop));
  const rowVis = t >= c(1) + 0.3 && drop < 1;
  const weekSpot = p(t, c(2) - 0.05, c(2) + 0.25) * (1 - drop);
  const rs = rowBox.w / REA_ROW.w;
  // 五张卡：从上方依次落下
  const tileAt = (i: number) => c(4) + 0.05 + i * 0.12;
  const wave = (i: number) => { const a = c(5) + 0.1 + i * 0.12; return Math.sin(Math.PI * clamp((t - a) / 0.45)) * (t > a ? 1 : 0); };
  return <Frame>
    {sink < 1 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${sink * sink * 900}px) scale(${mix(1, 0.94, sink)})`, transformOrigin: '960px 600px' }}>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${slam > 1 ? slam : mix(1.12, 1, clamp(slam))})`, transformOrigin: '960px 500px' }}>
        <Shot src={TREND.src} w={TREND.w} h={TREND.h} box={PAGE} view={pageView} radius={28} />
        {dim > 0 && <div style={{ ...abs(PAGE), borderRadius: 28, background: `rgba(0,0,0,${0.32 * dim})` }} />}
      </div>
    </div>}
    <Glass a={glassA} box={PAGE} radius={28} />
    <GlassTitle cy={690} text="一个开源项目 · 一周" size={64} family="Fred MiSans" weight={900} e={springAt(t, 0.12, 0.5)} out={q(t, c(1) - 0.05, c(1) + 0.25)} />
    {/* 抬起的 REA 行（阴影抬起强调） */}
    {rowVis && <div style={{ ...abs(rowBox), borderRadius: 22, overflow: 'hidden', boxShadow: `0 ${30 * lift}px ${60 * lift}px rgba(0,0,0,${0.35 * lift})`, background: '#fff' }}>
      {(() => {
        const vr = fit({ x: 0, y: 0, w: rowBox.w, h: rowBox.h }, REA_ROW);
        const zoom = quintic(t, c(2) - 0.1, c(2) + 0.5) * (1 - quintic(t, c(3) - 0.5, c(3) - 0.1));
        const wk = { fx: REA_WEEK.x + REA_WEEK.w / 2 - 260, fy: REA_WEEK.y + REA_WEEK.h / 2 - 20, s: vr.s * 1.9 };
        const v = { fx: mix(vr.fx, wk.fx, zoom), fy: mix(vr.fy, wk.fy, zoom), s: mix(vr.s, wk.s, zoom) };
        const sx = (x: number) => rowBox.w / 2 + (x - v.fx) * v.s, sy = (y: number) => rowBox.h / 2 + (y - v.fy) * v.s;
        return <>
          <Shot src={TREND.src} w={TREND.w} h={TREND.h} box={{ x: 0, y: 0, w: rowBox.w, h: rowBox.h }} view={v} radius={22} shadow="none" />
          <Spotlight amount={weekSpot} rects={[{ x: sx(REA_WEEK.x), y: sy(REA_WEEK.y), w: REA_WEEK.w * v.s, h: REA_WEEK.h * v.s }]} dim={0.22} />
        </>;
      })()}
    </div>}
    <BlackPill t={t} cx={960} cy={190} text="GitHub 周榜 · 第 1" keyWord="第 1" size={52} at={c(1) + 0.6} out={c(3) - 0.2} font="body" />
    <BigStar t={t} cx={960} cy={mix(470, 610, flight)} k={starK} bg={capA} value={248962} out={c(3) + 0.1} />
    {[0, 1, 2, 3, 4].map((i) => {
      const a = tileAt(i), e = springAt(t, a, 0.6);
      if (t < a) return null;
      const b = rowTile(i);
      return <ProjectTile key={i} box={{ ...b, y: mix(b.y - 700, b.y, clamp(e)) }} i={i} lift={wave(i) * 0.8} gain={p(t, a + 0.35, a + 0.6)}
        style={{ transform: `translateY(${-wave(i) * 26}px) rotate(${(1 - clamp(e)) * (i % 2 ? 6 : -6)}deg)` }} />;
    })}
    <BlackPill t={t} cx={960} cy={790} text="本周最值得看的 5 个" keyWord="5 个" size={64} at={c(4) + 0.85} />
    <Sfx name="woosh" at={0.02} volume={0.5} />
    <Sfx name="whoosh-short" at={c(1) - 0.1} volume={0.35} />
    <Sfx name="pop" at={c(1) + 0.6} volume={0.4} />
    <Sfx name="pop" at={0.45} volume={0.55} />
    <Sfx name="pop" at={c(1) + 0.75} volume={0.4} />
    <Sfx name="whoosh-short" at={c(3) + 0.05} volume={0.4} />
    {[0, 1, 2, 3, 4].map((i) => <Sfx key={i} name="pop" at={tileAt(i)} volume={0.3} />)}
    <Sfx name="pop" at={c(4) + 0.85} volume={0.4} />
    <Sfx name="slide" at={c(5) + 0.1} volume={0.3} />
  </Frame>;
};

// ================= S02 =================
const INSERT_LAST_CARD: Box = { x: 0, y: 0, w: 1920, h: 1080 };   // 插入段末帧（FredTalk 知识库海报）全屏
const STATS_BOX: Box = { x: 310, y: 440, w: 1300, h: 440 };
const WORDS = [{ w: 'Reverse', d: 0 }, { w: 'Engineer', d: 0.55 }, { w: 'Anything', d: 1.1 }];
const WORD_FS = 118, WORD_GAP = 40;
export const S02: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S02', n);
  const g = q(t, 0.02, 0.45);
  const TITLE: Box = { x: 960 - 470, y: 300 - 96, w: 940, h: 192 };
  const card0 = between(INSERT_LAST_CARD, TITLE, g);
  // 二十九万：仓库页 About 下的统计行
  const statsIn = springAt(t, 0.55, 0.6), statsOut = quintic(t, c(3) - 0.25, c(3) + 0.2);
  // v3：“这期我想重点跟你讲讲它”——仓库页放大铺满当背景（继续缓慢滚动），压黑玻璃 + 居中大字，读完整张沉出
  const grow = quintic(t, c(2) - 0.1, c(2) + 0.4);
  const glassA = p(t, c(2) + 0.1, c(2) + 0.55);
  const statsBox = between(STATS_BOX, { x: 0, y: 0, w: 1920, h: 1080 }, grow);
  const sv0 = fit(STATS_BOX, { x: 380, y: 0, w: 3440, h: 1164 });
  const sv = viewAt(t, sv0, [{ t: c(1) + 0.05, to: { fx: REA_STARS_ROW.x + REA_STARS_ROW.w / 2 + 120, fy: REA_STARS_ROW.y + REA_STARS_ROW.h / 2, s: 1.45 } }]);
  const spot = p(t, c(1) + 0.7, c(1) + 1.0) * (1 - q(t, c(2) - 0.35, c(2) - 0.1));
  const toScreen = (x: number, y: number) => ({ x: STATS_BOX.w / 2 + (x - sv.fx) * sv.s, y: STATS_BOX.h / 2 + (y - sv.fy) * sv.s });
  const r0 = toScreen(REA_STARS_ROW.x, REA_STARS_ROW.y);
  // 全名三个词：逐个砸下，首字母变紫拼出 REA
  const wordsOut = quintic(t, c(6) + 0.05, c(6) + 0.5);
  const fullIn = p(t, c(3), c(3) + 0.35);
  // 软件卡 + 上锁源代码
  const appIn = springAt(t, c(7) - 0.05, 0.6), srcIn = springAt(t, c(7) + 0.15, 0.6);
  const lock = clamp((t - (c(7) + 0.55)) / 0.8);
  const glow = p(t, c(8) + 0.1, c(8) + 0.5);
  return <Frame>
    {t < 0.6 && <div style={{ ...abs(card0), borderRadius: mix(4, 96, g), background: S.dark, opacity: 1 - q(t, 0.35, 0.55), overflow: 'hidden' }}>
      {t < 0.45 && (() => {
        const k = Math.max(card0.w / INSERT_LAST_CARD.w, card0.h / INSERT_LAST_CARD.h);
        const cx = INSERT_LAST_CARD.x + INSERT_LAST_CARD.w / 2, cy = INSERT_LAST_CARD.y + INSERT_LAST_CARD.h / 2;
        return <Img src={staticFile('media/insert-last.png')} style={{ position: 'absolute', left: card0.w / 2 - cx * k, top: card0.h / 2 - cy * k, width: 1920 * k, height: 1080 * k, maxWidth: 'none', opacity: 1 - p(t, 0.2, 0.42) }} />;
      })()}
    </div>}
    <ToolIntro t={t} i={0} at={0.3} fly={c(2) + 0.25} k={2.1} cy={300} />
    {/* 二十九万 */}
    {t >= 0.55 && statsOut < 1 && <div style={{ ...abs(statsBox), opacity: clamp(statsIn * 3), transform: `translateY(${(1 - clamp(statsIn)) * 90 + statsOut * statsOut * 1100}px) scale(${statsIn > 1 ? statsIn : 1})` }}>
      <Shot src={REA_GH.src} w={REA_GH.w} h={REA_GH.h} box={{ x: 0, y: 0, w: statsBox.w, h: statsBox.h }}
        view={{ fx: mix(sv.fx, 1920, grow), fy: mix(sv.fy, 850 + 200 * p(t, c(2) - 0.1, c(3)), grow), s: mix(sv.s, 0.7, grow) }} radius={mix(30, 0, grow)} shadow={grow < 1 ? S.shadow : 'none'}>
      </Shot>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 30, overflow: 'hidden' }}>
        <Spotlight amount={spot} rects={[{ x: r0.x, y: r0.y, w: REA_STARS_ROW.w * sv.s, h: REA_STARS_ROW.h * sv.s }]} dim={0.22} />
      </div>
      <Glass a={glassA} />
    </div>}
    <GlassTitle cy={500} text="这期重点讲它" keyWord="重点" size={170} e={springAt(t, c(2) + 0.35, 0.55)} out={q(t, c(3) - 0.3, c(3) + 0.1)} />
    <BlackPill t={t} cx={960} cy={940 - 60} text="总共 29 万+ Star" keyWord="29 万+" size={60} at={c(1) + 0.75} out={c(2) - 0.15} />
    {/* 全名 */}
    {fullIn > 0 && wordsOut < 1 && <div style={{ position: 'absolute', left: 960 - 120, top: 250, width: 240, height: 84, borderRadius: 42, background: '#fff', boxShadow: S.capsuleShadow,
      display: 'flex', alignItems: 'center', justifyContent: 'center', ...textBase(42, 900), color: S.ink, opacity: fullIn * (1 - clamp((wordsOut - 0.55) / 0.45)), transform: `translateY(${-wordsOut * wordsOut * 420}px)` }}>全名</div>}
    {t >= c(4) && wordsOut < 1 && <div style={{ position: 'absolute', left: 0, width: 1920, top: 360, display: 'flex', justifyContent: 'center', gap: WORD_GAP }}>
      {WORDS.map((wd, i) => {
        const a = c(4) + wd.d, e = springAt(t, a, 0.5);
        const lit = p(t, c(5) - 0.2 + i * 0.08, c(5) + 0.15 + i * 0.08);
        return <div key={i} style={{ ...textBase(WORD_FS, 900), color: S.ink, opacity: t < a ? 0 : clamp(e * 3) * (1 - clamp((wordsOut - 0.55) / 0.45)),
          transform: `translateY(${(1 - clamp(e)) * -120 - wordsOut * wordsOut * 520}px) scale(${e > 1 ? e : mix(1.5, 1, clamp(e))})`, transformOrigin: '50% 100%' }}>
          <span style={{ color: lit > 0.5 ? S.accent : S.ink }}>{wd.w[0]}</span>{wd.w.slice(1)}
        </div>;
      })}
    </div>}
    <BlackPill t={t} cx={960} cy={640} text="逆向一切" keyWord="逆向" size={104} at={c(5) + 0.05} out={c(6) + 0.05} />
    <BlackPill t={t} cx={960} cy={470} text="其实就是一件事" size={84} at={c(6) + 0.55} out={c(7) - 0.2} />
    {/* 拿不到源代码 / 想知道怎么做 */}
    {t >= c(7) - 0.05 && <AppCard box={APP_CARD} glow={glow} style={{ opacity: clamp(appIn * 3), transform: `translateX(${(1 - clamp(appIn)) * -500}px) scale(${appIn > 1 ? appIn : 1})` }} />}
    {t >= c(7) + 0.15 && <LockedSource box={SRC_CARD} lock={lock} style={{ opacity: clamp(srcIn * 3), transform: `translateX(${(1 - clamp(srcIn)) * 500}px)` }} />}
    <BlackPill t={t} cx={SRC_CARD.x + SRC_CARD.w / 2} cy={SRC_CARD.y + SRC_CARD.h + 70} text="拿不到" size={60} at={c(7) + 0.9} />
    <BlackPill t={t} cx={APP_CARD.x + APP_CARD.w - 150} cy={APP_CARD.y - 6} text="怎么做的？" keyWord="怎么做" size={64} at={c(8) + 0.45} style={{ rotate: '-4deg' }} />

    <Sfx name="woosh" at={0.02} volume={0.4} />
    <Sfx name="pop" at={0.3} volume={0.45} />
    <Sfx name="slide" at={c(1) + 0.05} volume={0.35} />
    <Sfx name="pop" at={c(1) + 0.75} volume={0.4} />
    <Sfx name="whoosh-short" at={c(2) + 0.25} volume={0.35} />
    <Sfx name="pop" at={c(2) + 0.4} volume={0.45} />
    {WORDS.map((wd, i) => <Sfx key={i} name="pop" at={c(4) + wd.d} volume={0.35} />)}
    <Sfx name="pop" at={c(5) + 0.05} volume={0.5} />
    <Sfx name="whoosh-short" at={c(6) + 0.05} volume={0.35} />
    <Sfx name="slide" at={c(7) - 0.05} volume={0.4} />
    <Sfx name="click" at={c(7) + 0.95} volume={0.45} />
    <Sfx name="pop" at={c(8) + 0.45} volume={0.45} />
  </Frame>;
};

// ================= S03 =================
// 官网 “Before REA · You investigate it yourself” 截图（web-captures/rea-before.png，源尺寸在下方 BEFORE 里按实际文件填）
const BEFORE = { src: 'media/rea-before.png', w: 1400, h: 1460 };
const BIGCARD: Box = { x: 140, y: 150, w: 1640, h: 720 };
// 汇编代码区（源像素，按截图实测填）与行高
const ASM = { x: 60, y: 408, w: 660, lineH: 38.45, lines: 9, first: 5 };
const TOOLS_CHIPS = ['Ghidra', 'IDA', 'Hopper', 'JavaScript', '.NET', '网页'];
export const S03: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S03', n);
  const T = segSec('S03');
  // 0：问号胶囊、源代码卡收走；AppCard 推近铺满 → 变成官网汇编截图
  const srcOut = quintic(t, 0.05, 0.5);
  const grow = quintic(t, 0.15, 0.75);
  const cardBox = between(APP_CARD, BIGCARD, grow);
  const shotIn = quintic(t, 0.55, 0.9);
  const v0 = fit(BIGCARD, { x: 0, y: 0, w: BEFORE.w, h: 760 });
  const asmView: View = { fx: 560, fy: ASM.y + ASM.lineH * (ASM.first + 4.5), s: 1.55 };
  const view = viewAt(t, v0, [{ t: 1.05, to: asmView }]);
  // 一行一行往下追：毛刷高亮每 0.36s 下一行
  const stepAt = c(1) + 0.55;
  const line = ASM.first + clamp(Math.floor((t - stepAt) / 0.36), 0, ASM.lines - 1);
  const brush = t >= stepAt ? p(t, stepAt + (line - ASM.first) * 0.36, stepAt + (line - ASM.first) * 0.36 + 0.2) : 0;
  const shotOut = quintic(t, c(2) - 0.05, c(2) + 0.45);
  const glassA = p(t, 0.75, 1.15) * (1 - q(t, c(1) - 0.15, c(1) + 0.2));
  // REA 接到 Codex、Claude Code
  const reaIn = springAt(t, c(2) + 0.05, 0.6);
  const reaUp = quintic(t, c(3) - 0.05, c(3) + 0.55);
  const REA_C = { x: 960, y: mix(470, 300, reaUp) };
  const appsIn = springAt(t, c(3) + 0.05, 0.6);
  const wire = p(t, c(3) + 0.45, c(3) + 0.95);
  const L = { x: 560, y: 300 }, R = { x: 1360, y: 300 };
  const chipsAt = (i: number) => c(4) + 0.05 + i * 0.1;
  const groupOut = quintic(t, c(5) - 0.05, c(5) + 0.5);
  // 大白话问它：Codex 输入框浮起打字
  const boxIn = springAt(t, c(5) + 0.15, 0.6);
  const Q = '这个功能是怎么做出来的？';
  const typedQ = typed(Q, t, c(5) + 0.55, c(5) + 1.75);
  return <Frame>
    {/* S02 末态：AppCard + LockedSource（问号胶囊在第一帧随源代码卡一起收走） */}
    {srcOut < 1 && <LockedSource box={SRC_CARD} lock={1} style={{ transform: `translateX(${srcOut * 900}px)` }} />}
    <BlackPill t={t + 2} cx={APP_CARD.x + APP_CARD.w - 150} cy={APP_CARD.y - 6} text="怎么做的？" keyWord="怎么做" size={64} at={0} out={2.0} style={{ rotate: '-4deg' }} />
    <BlackPill t={t + 2} cx={SRC_CARD.x + SRC_CARD.w / 2} cy={SRC_CARD.y + SRC_CARD.h + 70} text="拿不到" size={60} at={0} out={2.0} />
    {shotOut < 1 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${shotOut * shotOut * 900}px) scale(${mix(1, 0.94, shotOut)})`, transformOrigin: '960px 600px' }}>
      {shotIn < 1 && <AppCard box={cardBox} glow={1 - grow} />}
      {shotIn > 0 && <Shot src={BEFORE.src} w={BEFORE.w} h={BEFORE.h} box={cardBox} view={view} radius={30} style={{ clipPath: `inset(0 0 ${(1 - shotIn) * 100}% 0 round 30px)` }}>
        {t >= stepAt && <div style={{ position: 'absolute', left: ASM.x - 20, top: ASM.y + line * ASM.lineH - 8, height: ASM.lineH, width: (ASM.w + 40) * brush, background: 'rgba(133,84,232,0.28)', borderRadius: 8, mixBlendMode: 'multiply' }} />}
      </Shot>}
      {/* v3：“以前这件事只有专业的人能做”——汇编截图继续推近，压黑玻璃 + 居中大字，读完散开露出逐行追 */}
      <Glass a={glassA} box={cardBox} radius={30} />
      <GlassTitle cy={490} text="以前：自己一行行读汇编" keyWord="读汇编" size={112} e={springAt(t, 0.85, 0.55)} out={q(t, c(1) - 0.15, c(1) + 0.15)} />
    </div>}
    <BlackPill t={t} cx={1420} cy={780} text="一行一行往下追" size={56} at={c(1) + 0.9} out={c(2) - 0.1} />
    {/* 现在装上 REA */}
    {t >= c(2) && groupOut < 1 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-groupOut * groupOut * 700}px)`, opacity: 1 - groupOut * 0.6 }}>
      {wire > 0 && <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {[L, R].map((P, i) => { const len = Math.hypot(P.x - REA_C.x, P.y - REA_C.y);
          return <line key={i} x1={REA_C.x} y1={REA_C.y} x2={P.x} y2={P.y} stroke={S.ink} strokeWidth={8} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - wire)} />; })}
      </svg>}
      {[{ P: L, src: 'media/x6-logo-codex.png', name: 'Codex' }, { P: R, src: 'media/claude-app-icon.png', name: 'Claude Code' }].map(({ P, src, name }, i) => {
        if (t < c(3)) return null;
        const e = springAt(t, c(3) + 0.05 + i * 0.12, 0.6);
        return <div key={name} style={{ position: 'absolute', left: P.x - 130, top: P.y - 130, width: 260, height: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18,
          opacity: clamp(e * 3), transform: `translateX(${(1 - clamp(e)) * (i ? 300 : -300)}px) scale(${e > 1 ? e : 1})` }}>
          <Img src={staticFile(src)} style={{ width: 200, height: 200, borderRadius: 46, boxShadow: S.shadow, background: '#fff' }} />
          <span style={{ ...textBase(40, 900), color: S.ink }}>{name}</span>
        </div>;
      })}
      <div style={{ position: 'absolute', left: REA_C.x - 120, top: REA_C.y - 120, width: 240, height: 240, borderRadius: 56, background: S.dark, boxShadow: S.capsuleShadow,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: clamp(reaIn * 3), transform: `scale(${reaIn > 1 ? reaIn : mix(0.5, 1, clamp(reaIn))})` }}>
        <Img src={staticFile('media/logo-rea.svg')} style={{ width: 120, height: 120, borderRadius: 30, objectFit: 'cover' }} />
        <span style={{ ...textBase(46, 900), color: '#fff' }}>REA</span>
      </div>
      {/* 一整套分析工具：小胶囊扇出 */}
      {TOOLS_CHIPS.map((name, i) => {
        const a = chipsAt(i), e = springAt(t, a, 0.5);
        if (t < a) return null;
        const fs = 40, w = textWidth(name, fs) + 80, col = i % 3, row = Math.floor(i / 3);
        const cx = 960 + (col - 1) * 330, cy = 560 + row * 130;
        return <div key={name} style={{ position: 'absolute', left: cx - w / 2, top: cy - 44, width: w, height: 88, borderRadius: 44, background: '#fff', boxShadow: S.capsuleShadow,
          display: 'flex', alignItems: 'center', justifyContent: 'center', ...textBase(fs, 900), color: S.ink, opacity: clamp(e * 3),
          transform: `translate(${(1 - clamp(e)) * (REA_C.x - cx)}px, ${(1 - clamp(e)) * (REA_C.y - cy)}px) scale(${e > 1 ? e : mix(0.4, 1, clamp(e))})` }}>{name}</div>;
      })}
    </div>}
    <BlackPill t={t} cx={960} cy={815} text="一整套分析工具" keyWord="分析工具" size={60} at={c(4) + 0.7} out={c(5) - 0.05} />
    {/* 大白话问它 */}
    {t >= c(5) + 0.15 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(boxIn * 3), transform: `translateY(${(1 - clamp(boxIn)) * 160}px)` }}>
      <CodexTag x={CODEX_BOX.x} y={CODEX_BOX.y - 44 - 26} size={44} />
      <CodexBox box={CODEX_BOX} text={typedQ} t={t} fs={30} />
    </div>}
    <Header t={t} i={0} />
    <BlackPill t={t} cx={960} cy={370} text="用大白话问它" keyWord="大白话" size={72} at={c(5) + 0.3} out={T + 1} />

    <Sfx name="whoosh-short" at={0.15} volume={0.4} />
    <Sfx name="pop" at={0.85} volume={0.4} />
    {Array.from({ length: ASM.lines }).map((_, i) => <Sfx key={i} name="click" at={stepAt + i * 0.36} volume={0.18} />)}
    <Sfx name="woosh" at={c(2) - 0.05} volume={0.4} />
    <Sfx name="pop" at={c(2) + 0.05} volume={0.45} />
    <Sfx name="slide" at={c(3) + 0.05} volume={0.35} />
    {TOOLS_CHIPS.map((_, i) => <Sfx key={i} name="pop" at={chipsAt(i)} volume={0.25} />)}
    <Sfx name="slide" at={c(5) + 0.15} volume={0.4} />
    <Sfx name="typing" at={c(5) + 0.55} volume={0.35} duration={70} />
  </Frame>;
};
