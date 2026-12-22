// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S04–S07 REA 案例。动作来源：S04 = 119 S04 真实截图按源像素推近（117 v2b PageView）+ 光标点击/ClickRing（CAM01/T09a）+ 同一张截图收成结果卡（114 S14 末态继续变形）+ INT03 Codex 输入框打字发送 + INT02 局部蒙版（Spotlight）+ T14 数字落定（等式逐项落下）；
// S05 = PageView 推近 + Spotlight 逐行 + T14 数字卡落定 + 108 大播放窗（FullscreenVideoWindow 几何）+ 117 v2b 窗内推近；S06 = 108 大播放窗跳切 + 119 S05 右侧逐条打勾黑胶囊（T21d）；
// S07 = PageView 推近 + 光标点 Copy → “已复制”（T09l 复制地址交给 AI）+ INT03 输入框粘贴发送 + 117 UseCard 打勾 + T05 划掉 + 116 s08 白卡链（AppCard → LockedSource 解锁 → AppCard，呼应 S02）。
// 交接：S04 首帧 = S03 末态（CodexTag + CodexBox“这个功能是怎么做出来的？”）；S04（v3 Obsidian）末态 = BIG 窗 "dn" 结果 + 胶囊 → S05 前 0.35s 沉出；
// S05 末态 = BIG 播 dino-lab → S06 首帧同 BIG 外壳跳切 MiniShot；S06 末态 = BIG_L 窗 + 右侧四个打勾胶囊 → S07 首帧同画面，窗口缩小左滑出画、胶囊右滑出画；
// S07 末态 = 三卡链沉出、REA 标题左滑出画，留白底给 S08。退场一律沉出/滑出/同对象接走，不做半透明溶解。
import React from 'react';
import { OffthreadVideo, Sequence, staticFile, useVideoConfig } from 'remotion';
import { S, clamp, mix, p, q, quintic, springAt, textWidth, typed } from '../kit/theme';
import { Box, ClickRing, Cursor, Frame, Sfx, Spotlight, abs, between, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { BlackPill, Check, Header, Label, Shot, View, fit, sinkStyle } from '../components/ep';
import { CodexBox, CodexTag, MiniKeys } from '../components/ckit';
import { AppCard, LockedSource } from '../components/ep118';
import { BIG, CODEX_BOX } from '../components/handoff';
import { Glass, GlassTitle } from '../components/glass';

type R = { x: number; y: number; w: number; h: number };
const DIM = 0.22;   // 浅色截图卡上的局部蒙版压暗（主会话审片：0.6 太灰）
const mixV = (a: View, b: View, e: number): View => ({ fx: mix(a.fx, b.fx, e), fy: mix(a.fy, b.fy, e), s: mix(a.s, b.s, e) });
/** 关键帧相机：keys 依次 0.6s quintic 到位（不慢推） */
const cam = (t: number, v0: View, keys: { at: number; to: View; dur?: number }[]): View =>
  keys.reduce((v, k) => mixV(v, k.to, quintic(t, k.at, k.at + (k.dur ?? 0.6))), v0);
/** 源像素矩形 → 屏幕矩形（box 内 view 取景） */
const toScreen = (box: Box, v: View, r: R): R => ({ x: box.x + box.w / 2 + (r.x - v.fx) * v.s, y: box.y + box.h / 2 + (r.y - v.fy) * v.s, w: r.w * v.s, h: r.h * v.s });
/** 沉出（只位移缩放，不改透明度） */
const sunk = (k: number): React.CSSProperties => ({ position: 'absolute', inset: 0, ...(k > 0 ? sinkStyle(k) : {}) });

/** 等式行：tokens 依次回弹落下（T14 数字落定）；accent 的 token 用紫色 */
function EqRow({ t, cx, cy, tokens, size = 96 }: { t: number; cx: number; cy: number; tokens: { s: string; at: number; accent?: boolean; mono?: boolean }[]; size?: number }) {
  const gap = size * 0.32;
  const ws = tokens.map((k) => textWidth(k.s, size) * (k.mono ? 1.05 : 1));
  const W = ws.reduce((a, b) => a + b, 0) + gap * (tokens.length - 1);
  let x = cx - W / 2;
  return <>
    {tokens.map((k, i) => {
      const e = springAt(t, k.at, 0.55);
      const left = x; x += ws[i] + gap;
      if (t < k.at) return null;
      return <span key={i} style={{ position: 'absolute', left, top: cy - size * 0.6, ...textBase(size, 900, k.mono ? S.mono : S.body), color: k.accent ? S.accent : S.ink,
        opacity: clamp(e * 4), transform: `translateY(${(1 - e) * -40}px) scale(${e > 1 ? e : mix(0.7, 1, clamp(e))})`, transformOrigin: '50% 80%' }}>{k.s}</span>;
    })}
  </>;
}
const EQ1 = (c8: number) => [{ s: '10%', at: c8 + 0.8, mono: true }, { s: '×', at: c8 + 0.95 }, { s: '200', at: c8 + 0.1, mono: true }, { s: '=', at: c8 + 1.4 }, { s: '20', at: c8 + 1.5, mono: true, accent: true }];
const EQ2 = (c8: number) => [{ s: '200', at: c8 + 1.92, mono: true }, { s: '+', at: c8 + 2.0 }, { s: '20', at: c8 + 2.08, mono: true }, { s: '=', at: c8 + 2.95 }, { s: '220', at: c8 + 3.1, mono: true, accent: true }];
const EQ_Y = [400, 560];

const S03_TEXT = '这个功能是怎么做出来的？';
// ================= S04：Obsidian 快速切换器（v3，Fred 10-14 换掉 Windows 计算器） =================
// 素材：Hyperautomation Labs（YouTube hG3kcpQFKvU，第三方，已静音，角标标来源）剪出的 5 段 1920×1080 30fps：
//   rea-obs-prompt（13–29s 打 Use REA to understand how Obsidian's quick switcher…）、rea-obs-how（排序规则拆解图）、
//   rea-obs-search（Claude 复刻的网页版：0–2 "rev"、4.0–6.4 "dn" → Reading List 排在 Daily Note 前 = 原版小怪癖）、
//   rea-obs-verify（3–4s 计数滚到 4,915 queries identical，~7s 起 0 differences）。
// 前四句（Obsidian 是什么、⌘+O、输几个字母、最想找的排第一）没有原版 Obsidian 录屏，用示意切换器画（不冒充真实界面）：
//   动作来源 = T09m Keycap（ckit MiniKeys 按下）+ INT03 输入框打字 + 116 列表重排（行按名次滑到位）。
// 之后 = 108 大播放窗（BIG）窗内跳切 + 117 v2b 窗内推近 + INT02 Spotlight + 窗口内黑玻璃（glass.tsx，只盖窗口）。
// 交接：首帧 = S03 末态（CodexTag(530,470,44) + CODEX_BOX“这个功能是怎么做出来的？”）；末态 = BIG 窗 "dn" 结果 + 胶囊 → S05 前 0.35s 沉出。
const OBS_SRC_W = 1920, OBS_SRC_H = 1080;
const OBS_FULL: R = { x: 0, y: 0, w: OBS_SRC_W, h: OBS_SRC_H };
const OBS_DROP: R = { x: 560, y: 150, w: 800, h: 330 };          // 复刻页搜索下拉
const OBS_ROW_RL: R = { x: 626, y: 256, w: 668, h: 36 };          // "dn" 时第一行 Reading List
const OBS_ROW_DN: R = { x: 626, y: 368, w: 668, h: 72 };          // "dn" 时第 4、5 行 Daily Note
const OBS_COUNTER: R = { x: 1270, y: 140, w: 620, h: 680 };       // 右栏 30 titles / 4,915 / 0 differences
const OBS_END_SRC = 6.15;                                          // 末态停在 "dn" 结果
const WR = 24;                                                    // BIG 窗圆角（逻辑 1080 舞台）
const vFull = fit({ x: 0, y: 0, w: BIG.w, h: BIG.h }, OBS_FULL);
const vAt = (r: R, pad = 0) => fit({ x: 0, y: 0, w: BIG.w, h: BIG.h }, r, pad);

/** 窗内一段视频：from/dur 为段内秒，srcAt 为源起点秒，rate 倍速；view 为窗内取景（源像素） */
function ObsClip({ src, from, dur, srcAt, rate = 1, view, children }: { src: string; from: number; dur: number; srcAt: number; rate?: number; view: View; children?: React.ReactNode }) {
  const { fps } = useVideoConfig();
  const left = BIG.w / 2 - view.fx * view.s, top = BIG.h / 2 - view.fy * view.s;
  return <Sequence from={Math.round(from * fps)} durationInFrames={Math.max(1, Math.round(dur * fps))} layout="none">
    <div style={{ position: 'absolute', left, top, width: OBS_SRC_W, height: OBS_SRC_H, transform: `scale(${view.s})`, transformOrigin: '0 0' }}>
      <OffthreadVideo muted src={staticFile(`media/${src}.mp4`)} startFrom={Math.round(srcAt * fps)} playbackRate={rate} style={{ position: 'absolute', left: 0, top: 0, width: OBS_SRC_W, height: OBS_SRC_H, maxWidth: 'none' }} />
      {children}
    </div>
  </Sequence>;
}
const ObsSource = () =>
  <div style={{ position: 'absolute', left: BIG.x + 24, top: BIG.y + BIG.h - 70, height: 50, padding: '0 20px', borderRadius: 25, background: 'rgba(0,0,0,0.6)', ...center, ...textBase(26, 600), color: '#fff', zIndex: 45 }}>来源：Hyperautomation Labs（YouTube）</div>;
const ObsWindow = ({ y = 0, children }: { y?: number; children: React.ReactNode }) =>
  <div style={{ ...abs({ ...BIG, y: BIG.y + y }), borderRadius: WR, overflow: 'hidden', background: '#0d0f14', boxShadow: '0 16px 25px rgba(0,0,0,0.13)' }}>{children}</div>;
/** 末态（S05 开头沉出用）：窗内停在 "dn" 结果，Reading List / Daily Note 两处亮着 + 结论胶囊 */
const OBS_END_PILL = { text: '连原版的小怪癖都一样', keyWord: '小怪癖' };

// 示意切换器（不是 Obsidian 真实界面）：输入框 + 6 行笔记标题
const SW: Box = { x: 960 - 440, y: 300, w: 880, h: 500 };
const SW_ROWS = ['Meeting Notes - Design Review', 'Recipe - Dal Tadka', 'Daily Note 2026-10-10', 'Reading List', 'Travel - Lisbon Itinerary', 'Templates - Daily'];
const SW_RANK = [3, 4, 0, 2, 5, 1];          // 输入 "dai" 后各行名次（Daily Note 第一）
const SW_HL = 'Dai';
function Switcher({ t, box, typedText, rank, top }: { t: number; box: Box; typedText: string; rank: number; top: number }) {
  const blink = Math.floor(t * 2.4) % 2 === 0;
  const rowH = 62, y0 = 104;
  return <div style={{ ...abs(box), background: '#fff', borderRadius: 26, boxShadow: '0 22px 50px rgba(0,0,0,0.16), 0 0 0 1.5px rgba(0,0,0,0.07)', overflow: 'hidden' }}>
    <div style={{ position: 'absolute', left: 34, right: 34, top: 26, height: 56, display: 'flex', alignItems: 'center', ...textBase(36, 500), color: typedText ? S.ink : '#b9b9bf' }}>
      {typedText || '找一篇笔记…'}<span style={{ display: 'inline-block', width: 3, height: 38, marginLeft: 3, background: blink ? S.ink : 'transparent' }} />
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 92, height: 1.5, background: '#ececf0' }} />
    {SW_ROWS.map((name, i) => {
      const y = y0 + mix(i, SW_RANK[i], rank) * rowH;
      const isTop = SW_RANK[i] === 0;
      const match = typedText && rank > 0.5 && name.toLowerCase().includes(typedText.toLowerCase());
      return <div key={i} style={{ position: 'absolute', left: 18, right: 18, top: y, height: rowH - 8, borderRadius: 14, display: 'flex', alignItems: 'center', padding: '0 18px',
        background: isTop ? `rgba(133,84,232,${0.13 * top})` : 'transparent', ...textBase(32, isTop && top > 0.5 ? 900 : 500), color: S.ink, opacity: rank > 0.5 && !match ? 0.4 : 1 }}>
        {match ? <><span style={{ color: S.accent }}>{name.slice(0, SW_HL.length)}</span>{name.slice(SW_HL.length)}</> : name}
      </div>;
    })}
  </div>;
}

export const S04: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S04', n);
  const { fps } = useVideoConfig();
  // 首帧 = S03 末态；0–0.5 输入框和 Codex 标识整组沉下去（不淡出）
  const down = quintic(t, 0.02, 0.5);
  // ① Obsidian 卡：升起 → ② “不开源”锁落下 → ③ 卡上移让位给 ⌘+O
  const cardIn = springAt(t, 0.35, 0.6);
  const cardUp = quintic(t, c(2) - 0.05, c(2) + 0.45);
  const CARD: Box = { x: 960 - 380, y: mix(330, 120, cardUp), w: 760, h: mix(260, 150, cardUp) };
  const lock = springAt(t, c(1) + 0.55, 0.5);
  // ③ ⌘ + O：键帽按下（说“Command 加 O”）→ 键帽缩进切换器
  const KEY_AT = [c(2) + 0.25, c(2) + 0.85];
  const keysIn = p(t, c(2) + 0.0, c(2) + 0.3);
  const keysOut = quintic(t, c(2) + 1.35, c(2) + 1.75);
  // 切换器：从键帽位置弹出 → 打 "dai" → ④ 行按名次滑到位、第一行亮
  const swIn = springAt(t, c(2) + 1.45, 0.6);
  const typedText = typed('dai', t, c(2) + 1.75, c(3) - 0.2);
  const rank = quintic(t, c(3) + 0.25, c(3) + 0.85);
  const topHL = p(t, c(3) + 0.9, c(3) + 1.2);
  const introOut = q(t, c(4) - 0.35, c(4) + 0.1);          // 示意部分沉出
  // ⑤ 起：大播放窗升起，窗内跳切真实素材
  const winIn = springAt(t, c(4) - 0.05, 0.6);
  const T5 = c(4) - 0.05, T6 = c(6) - 0.05, T7 = c(7) - 0.05, T8 = c(8) - 0.05, T10 = c(10) - 0.05, END = segSec('S04');
  const vHow = cam(t, vFull, [{ at: T6 + 0.9, to: vAt({ x: 0, y: 0, w: 1920, h: 760 }) }]);
  const vRev = cam(t, vFull, [{ at: T7 + 0.25, to: vAt(OBS_DROP, 40) }]);
  const vVer = cam(t, vFull, [{ at: T8 + 0.55, to: vAt(OBS_COUNTER, 30) }]);
  const vDn = vAt({ x: 360, y: 120, w: 1200, h: 675 });
  // ⑨ 结论：窗口内黑玻璃 + 居中两行字（录像在后面继续）
  const gl = p(t, c(9) + 0.05, c(9) + 0.4) * (1 - p(t, c(10) - 0.3, c(10) + 0.0));
  const glT = springAt(t, c(9) + 0.15, 0.55);
  // ⑩ 小怪癖：Reading List 一行亮 → Daily Note 两行亮
  const spRL = p(t, c(10) + 0.5, c(10) + 0.8);
  const spDN = p(t, c(10) + 1.2, c(10) + 1.5);

  return <Frame brand={t < T5}>
    {/* S03 末态：Codex 标识 + 输入框整组沉下去 */}
    {t < 0.6 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${down * 640}px)` }}>
      <CodexTag x={CODEX_BOX.x} y={CODEX_BOX.y - 44 - 26} size={44} />
      <CodexBox box={CODEX_BOX} text={t < 0.3 ? S03_TEXT : ''} t={t} fs={30} caret={false} />
      <BlackPill t={60} cx={960} cy={370} text="用大白话问它" keyWord="大白话" size={72} at={0} />
    </div>}

    {/* ①–④ 示意：Obsidian 卡、⌘+O、切换器 */}
    {t > 0.35 && introOut < 1 && <div style={sunk(introOut)}>
      <div style={{ ...abs(CARD), transform: `translateY(${(1 - clamp(cardIn)) * 700}px)`, background: '#fff', borderRadius: 30, boxShadow: S.shadow, ...center, flexDirection: 'column', gap: mix(14, 4, cardUp) }}>
        <div style={{ ...textBase(mix(96, 64, cardUp), 900), color: S.ink, lineHeight: 1 }}>Obsidian</div>
        <div style={{ ...textBase(mix(38, 30, cardUp), 500), color: S.muted }}>笔记软件</div>
        {lock > 0 && <div style={{ position: 'absolute', right: -26, top: -26, height: 64, padding: '0 22px', borderRadius: 32, background: S.dark, display: 'flex', alignItems: 'center', gap: 10,
          transform: `translateY(${(1 - clamp(lock)) * -60}px) scale(${lock > 1 ? lock : 1})`, opacity: clamp(lock * 3), boxShadow: S.capsuleShadow }}>
          <svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
          <span style={{ ...textBase(34, 900), color: '#fff' }}>不开源</span>
        </div>}
      </div>
      {keysIn > 0 && keysOut < 1 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${keysOut * 60}px) scale(${mix(1, 0.6, keysOut)})`, transformOrigin: '960px 470px', opacity: 1 - keysOut }}>
        <MiniKeys t={t} cx={960} cy={470} h={150} keys={[{ label: '⌘', sub: 'command' }, { label: 'O' }]} pressAt={KEY_AT} releaseAt={c(2) + 1.25} appear={keysIn} />
      </div>}
      {swIn > 0 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - clamp(swIn)) * 80}px) scale(${mix(0.85, 1, clamp(swIn))})`, transformOrigin: '960px 470px', opacity: clamp(swIn * 3) }}>
        <Switcher t={t} box={SW} typedText={typedText} rank={rank} top={topHL} />
      </div>}
      <BlackPill t={t} cx={1600} cy={SW.y + 104 + 27} text="最想找的排第一" keyWord="第一" size={42} at={c(3) + 1.0} out={c(4) - 0.4} />
    </div>}

    {/* ⑤–⑩ 大播放窗：真实素材跳切 */}
    {t >= T5 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - clamp(winIn)) * 1000}px)` }}>
      <ObsWindow>
        <ObsClip src="rea-obs-prompt" from={T5} dur={T6 - T5} srcAt={19.6} rate={1.6} view={vFull} />
        <ObsClip src="rea-obs-how" from={T6} dur={T7 - T6} srcAt={1.0} view={vHow} />
        <ObsClip src="rea-obs-search" from={T7} dur={T8 - T7} srcAt={0.1} view={vRev} />
        <ObsClip src="rea-obs-verify" from={T8} dur={T10 - T8} srcAt={2.3} view={vVer} />
        <ObsClip src="rea-obs-search" from={T10} dur={END - T10 + 0.5} srcAt={OBS_END_SRC - (END - T10) * 0.7} rate={0.7} view={vDn}>
          <Spotlight amount={Math.max(spRL, spDN)} rects={spDN > 0.02 ? [OBS_ROW_RL, OBS_ROW_DN] : [OBS_ROW_RL]} dim={0.45} pad={8} radius={10} />
        </ObsClip>
        <Glass a={gl} />
      </ObsWindow>
      <ObsSource />
    </div>}
    {gl > 0 && <div style={{ position: 'absolute', left: BIG.x, top: BIG.y, width: BIG.w, height: BIG.h, zIndex: 56, pointerEvents: 'none', ...center, flexDirection: 'column', gap: 18,
      opacity: clamp(glT * 3) * clamp(gl * 1.5), transform: `scale(${glT > 1 ? glT : mix(0.86, 1, clamp(glT))})` }}>
      <div style={{ ...textBase(54, 900), color: 'rgba(255,255,255,0.85)' }}>4,915 次搜索 · 和原版对比</div>
      <div style={{ fontFamily: S.display, fontSize: 150, lineHeight: 1.1, color: '#fff', textShadow: '0 6px 30px rgba(0,0,0,0.35)' }}>一条都<span style={{ color: S.accentDark }}>不差</span></div>
    </div>}
    <BlackPill t={t} cx={960} cy={130} text="Claude Code + REA 拆 Obsidian" keyWord="REA" size={48} at={c(5) + 0.05} out={T6 - 0.3} />
    <BlackPill t={t} cx={960} cy={860} text="4 分钟读出排序规则" keyWord="4 分钟" size={52} at={c(6) + 0.1} out={T7 - 0.3} />
    <BlackPill t={t} cx={960} cy={130} text="照着做出网页版" keyWord="网页版" size={52} at={c(7) + 0.15} out={T8 - 0.3} />
    <BlackPill t={t} cx={960} cy={830} text={OBS_END_PILL.text} keyWord={OBS_END_PILL.keyWord} size={56} at={c(10) + 1.6} />

    <Sfx name="woosh" at={0.03} volume={0.35} />
    <Sfx name="slide" at={0.35} volume={0.35} />
    <Sfx name="pop" at={c(1) + 0.55} volume={0.4} />
    <Sfx name="click" at={KEY_AT[0]} volume={0.55} />
    <Sfx name="click" at={KEY_AT[1]} volume={0.55} />
    <Sfx name="typing" at={c(2) + 1.75} volume={0.3} duration={Math.round(0.8 * fps)} />
    <Sfx name="whoosh-short" at={c(3) + 0.25} volume={0.3} />
    <Sfx name="slide" at={c(4) - 0.05} volume={0.35} />
    <Sfx name="whoosh-short" at={T6} volume={0.25} />
    <Sfx name="whoosh-short" at={T7} volume={0.25} />
    <Sfx name="whoosh-short" at={T8} volume={0.25} />
    <Sfx name="pop" at={c(9) + 0.15} volume={0.45} />
    <Sfx name="whoosh-short" at={T10} volume={0.25} />
    <Sfx name="pop" at={c(10) + 1.6} volume={0.4} />
    <Header t={t} i={0} />
  </Frame>;
};
/** S04 末态（S05 前 0.35s 沉出）：BIG 窗停在 "dn" 结果 + 结论胶囊 */
const S04End = () => <>
  <ObsWindow>
    <ObsClip src="rea-obs-search" from={0} dur={1} srcAt={OBS_END_SRC} rate={0.3} view={vAt({ x: 360, y: 120, w: 1200, h: 675 })}>
      <Spotlight amount={1} rects={[OBS_ROW_RL, OBS_ROW_DN]} dim={0.45} pad={8} radius={10} />
    </ObsClip>
  </ObsWindow>
  <ObsSource />
  <BlackPill t={60} cx={960} cy={830} text={OBS_END_PILL.text} keyWord={OBS_END_PILL.keyWord} size={56} at={0} />
</>;

// ================= S05：小恐龙 =================
// rea-dino-section.png 2240×2560（官网 #dinosaur 区块 css 1120×1280 ×2）；rea-dino-settings.png 2240×370。
const DS_W = 2240, DS_H = 2560;
const D_TITLE: R = { x: 30, y: 110, w: 1140, h: 110 };
const D_GAME: R = { x: 41, y: 576, w: 965, h: 450 };
const D_CODE: R = { x: 1088, y: 1254, w: 1111, h: 310 };
const D_HL: R = { x: 1130, y: 1432, w: 820, h: 44 };
const DINO: Box = { x: 210, y: 110, w: 1500, h: 740 };
const SET_W = 2240, SET_H = 370;
const SET_R: R = { x: 0, y: 110, w: 900, h: 200 };                       // 只取三行设置
const SET_BOX: Box = { x: 960 - 550, y: 130, w: 1100, h: 1100 * 200 / 900 };  // ≥1100 宽，置顶居中
const SET_LINE = (i: number): R => ({ x: 60, y: 157 + i * 49, w: 420, h: 48 });   // ACCELERATION / MAX_SPEED / SPEED 三行
// dino-lab 调速录像（1920×1080 30fps 9.2s，约 2.9–5.0s 滑块从 2.0 拖到 18.0）
const LAB_SRC = 'media/rea-dino-lab-speedup.mp4';
const LAB_W = 1920, LAB_H = 1080;
const LAB_PAGE: R = { x: 555, y: 75, w: 1000, h: 563 };     // 起始取景：游戏卡 + 滑块
const LAB_GAME: R = { x: 690, y: 135, w: 735, h: 225 };
const LAB_SLIDER: R = { x: 680, y: 130, w: 750, h: 422 };   // 游戏 + Speed 滑块同框
const LAB_SLIDE_SRC = 2.9;
const NUMS = [
  { cn: '起步速度', v: '6', key: 'SPEED: 6', line: 2 },
  { cn: '每更新一次', v: '+0.001', key: 'ACCELERATION: 0.001', line: 0 },
  { cn: '最快', v: '13', key: 'MAX_SPEED: 13', line: 1 },
];
const NUM_BOX = (i: number): Box => ({ x: 960 - (3 * 480 + 2 * 50) / 2 + i * 530, y: 440, w: 480, h: 310 });
function NumCard({ t, i, at, box }: { t: number; i: number; at: number; box: Box }) {
  const e = springAt(t, at, 0.6);
  if (t < at) return null;
  const n = NUMS[i];
  const k = box.w / 480;
  return <div style={{ ...abs(box), borderRadius: 36 * k, background: '#fff', boxShadow: S.shadow, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 * k,
    opacity: clamp(e * 4), transform: `translateY(${(1 - clamp(e)) * 70}px) scale(${e > 1 ? e : 1})` }}>
    <span style={{ ...textBase(44 * k, 900), color: S.muted }}>{n.cn}</span>
    <span style={{ ...textBase(120 * k, 900, S.mono), color: i === 1 ? S.accent : S.ink, lineHeight: 1 }}>{n.v}</span>
    <span style={{ ...textBase(28 * k, 600, S.mono), color: S.faint }}>{n.key}</span>
  </div>;
}
/** 大播放窗里的 dino-lab 录像（BIG 外壳），view 为源像素取景；open 0..1 为中心向外的圆角开窗（不缩略图、不淡入） */
function LabWindow({ clips, view, open, end }: { clips: { from: number; src: number }[]; view: View; open: number; end: number }) {
  const { fps } = useVideoConfig();
  const ins = (1 - open) * 50;
  return <div style={{ ...abs(BIG), borderRadius: 24, overflow: 'hidden', boxShadow: '0 16px 25px rgba(0,0,0,0.1333)', background: '#fff', clipPath: `inset(${ins}% ${ins}% ${ins}% ${ins}% round 24px)` }}>
    {clips.map((k, i) => {
      const to = i + 1 < clips.length ? clips[i + 1].from : end;
      return <Sequence key={i} from={Math.round(k.from * fps)} durationInFrames={Math.max(1, Math.round((to - k.from) * fps))} layout="none">
        <Shot src={LAB_SRC} w={LAB_W} h={LAB_H} box={{ x: 0, y: 0, w: BIG.w, h: BIG.h }} view={view} video videoStart={k.src} radius={0} shadow="none" />
      </Sequence>;
    })}
  </div>;
}

export const S05: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S05', n);
  const sink = q(t, 0.0, 0.35);                          // 上段等式 0.35s 内完全沉出
  // 小恐龙区：等式沉完再升起 → 游戏 → 标题 → 代码 → 沉出
  const dIn = springAt(t, 0.3, 0.6);
  const vGame = fit(DINO, D_GAME, 20), vTitle = fit(DINO, { x: 20, y: 30, w: 1400, h: 400 }, 0), vCode = fit(DINO, D_CODE, 30);
  const vD = cam(t, vGame, [{ at: c(1) - 0.1, to: vTitle }, { at: c(2) - 0.05, to: vCode }]);
  const dOut = q(t, c(3) - 0.35, c(3) + 0.1);
  const spTitle = p(t, c(1) + 0.55, c(1) + 0.8) * (1 - q(t, c(2) - 0.15, c(2) + 0.1));
  const spCode = p(t, c(2) + 1.2, c(2) + 1.5);
  // 设置卡 + 三张数字卡（整组居中）
  const setIn = springAt(t, c(3) - 0.05, 0.6);
  const lineAt = [c(3) + 0.8, c(3) + 2.2, c(4) + 0.75];      // 6 / 0.001 / 13 出口时
  const curLine = t < lineAt[1] - 0.05 ? 0 : t < lineAt[2] - 0.05 ? 1 : 2;
  const spSet = p(t, lineAt[0] - 0.1, lineAt[0] + 0.2);
  const setOut = q(t, c(5) - 0.1, c(5) + 0.35);
  // 数字卡收拢进 BIG 大窗（窗口同时从中心开窗）
  const OPEN = c(5) + 0.05;
  const open = quintic(t, OPEN, OPEN + 0.55);
  const gather = quintic(t, OPEN, OPEN + 0.5);
  const vLabFull = fit({ x: 0, y: 0, w: BIG.w, h: BIG.h }, LAB_PAGE);
  const vLab = cam(t, vLabFull, [{ at: c(7) - 0.1, to: fit({ x: 0, y: 0, w: BIG.w, h: BIG.h }, LAB_SLIDER) }, { at: c(8) - 0.05, to: fit({ x: 0, y: 0, w: BIG.w, h: BIG.h }, LAB_GAME) }]);
  // 录像只有 2.9s 跑动在拖滑块之前：开窗即播 0–2.6s，再跳回 0.3s 接着跑（游戏画面，跳切不显），最后一刀让开始拖滑块对齐“滑块一拉”
  const SLIDE_AT = c(7) + 0.5;
  const labClips = [{ from: OPEN, src: 0 }, { from: OPEN + 2.6, src: 0.3 }, { from: SLIDE_AT - 0.6, src: LAB_SLIDE_SRC - 0.6 }];
  const bigShown = t >= OPEN;
  const glassA = p(t, c(6) + 0.05, c(6) + 0.45) * (1 - q(t, c(7) - 0.3, c(7) + 0.1));

  return <Frame brand={!bigShown && t >= 0.35}>
    {sink < 1 && <div style={sunk(sink)}><S04End /></div>}
    {t > 0.3 && dOut < 1 && <div style={{ ...sunk(dOut) }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - clamp(dIn)) * 900}px)` }}>
        <Shot src="media/rea-dino-section.png" w={DS_W} h={DS_H} box={DINO} view={vD} radius={30}>
          <Spotlight amount={spTitle} rects={[D_TITLE]} dim={DIM} pad={14} radius={16} />
          <Spotlight amount={spCode} rects={[D_HL]} dim={DIM} pad={10} radius={10} />
        </Shot>
      </div>
    </div>}
    <Label t={t} at={0.6} x={960} y={16} text="Chrome 断网小恐龙" size={44} dark anchor="center" out={c(1) - 0.2} />
    <Label t={t} at={c(2) + 0.3} x={960} y={16} text="REA 读出游戏里正在跑的代码" size={44} dark anchor="center" out={c(3) - 0.25} />

    {/* 官网 Selected settings（置顶居中）+ 三张数字卡 */}
    {t >= c(3) - 0.05 && setOut < 1 && <div style={{ ...sunk(setOut) }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - clamp(setIn)) * 900}px)` }}>
        <Shot src="media/rea-dino-settings.png" w={SET_W} h={SET_H} box={SET_BOX} view={fit(SET_BOX, SET_R)} radius={26}>
          <Spotlight amount={spSet} rects={[SET_LINE(NUMS[curLine].line)]} dim={DIM} pad={8} radius={10} />
        </Shot>
      </div>
    </div>}
    {/* 大播放窗：调速新版本（先画窗口，数字卡在上面收拢进窗口中心后消失） */}
    {bigShown && <LabWindow clips={labClips} view={vLab} open={open} end={segSec('S05') + 0.1} />}
    {t < OPEN + 0.5 && NUMS.map((_, i) => {
      if (t < lineAt[i]) return null;
      const target: Box = { x: BIG.x + BIG.w / 2 - 90, y: BIG.y + BIG.h / 2 - 58, w: 180, h: 116 };
      return <NumCard key={i} t={t} i={i} at={lineAt[i]} box={between(NUM_BOX(i), target, gather)} />;
    })}

    {/* v3：“帮你做了一个可以自己调速的新版本”——大窗里 dino-lab 继续播，压黑玻璃 + 居中大字，滑块一拉前散开 */}
    <Glass a={glassA} box={BIG} radius={24} />
    <GlassTitle cy={490} text="可以自己调速的新版本" keyWord="调速" size={140} e={springAt(t, c(6) + 0.3, 0.55)} out={q(t, c(7) - 0.45, c(7) - 0.05)} />
    <BlackPill t={t} cx={960} cy={BIG.y + 90} text="滑块一拉，飞快" keyWord="飞快" size={60} at={c(8) + 0.25} out={segSec('S05') - 0.75} />

    <Sfx name="woosh" at={0.02} volume={0.35} />
    <Sfx name="slide" at={0.3} volume={0.35} />
    <Sfx name="whoosh-short" at={c(1) - 0.1} volume={0.3} />
    <Sfx name="whoosh-short" at={c(2) - 0.05} volume={0.3} />
    <Sfx name="slide" at={c(3) - 0.05} volume={0.35} />
    {lineAt.map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.45} />)}
    <Sfx name="woosh" at={OPEN} volume={0.4} />
    <Sfx name="pop" at={c(6) + 0.3} volume={0.45} />
    <Sfx name="whoosh-short" at={c(7) - 0.1} volume={0.3} />
    <Sfx name="whoosh-short" at={c(8) - 0.05} volume={0.3} />
    <Header t={t} i={0} />
  </Frame>;
};

// ================= S06：MiniShot（第三方视频，静音） =================
const MS_W = 1920, MS_H = 1080;
// 裁掉 Wiredeep 底部烧录字幕：取景只看 y 0–940
const msBase = (b: Box): View => ({ fx: MS_W / 2, fy: 470, s: Math.max(b.w / MS_W, b.h / 940) });
const BIG_L: Box = { x: 210, y: 470 - 324, w: 1150, h: 647 };   // 窗口 1150 宽 + 右侧清单，整组水平居中，中心 y≈470
const LIST_X = 1420, LIST_Y0 = 470 - 290;
// 每段：from = 段内起点；src = 素材秒；view = 取景（null = 全景）。跳切 + 0.6s 推近停读，不跟着素材慢推
const CUTS6 = (c: (n: number) => number) => [
  { from: 0, src: 3.2, zoom: null as R | null },                                   // 拆开源截图工具：框选（全景）
  { from: 1.05, src: 5.6, zoom: { x: 380, y: 120, w: 1200, h: 675 } },             // 推近十字准星框选区
  { from: c(1), src: 8.4, zoom: null },                                            // 做出网页小工具：结果
  { from: c(2), src: 6.2, zoom: null },                                            // 截图
  { from: c(2) + 0.6, src: 13.6, zoom: null },                                     // 标注
  { from: c(2) + 1.16, src: 21.0, zoom: null },                                    // 换背景
  { from: c(2) + 1.8, src: 28.6, zoom: null },                                     // 加阴影
];
const ROWS6 = [{ text: '截图', at: 0 }, { text: '标注', at: 0.6 }, { text: '换背景', at: 1.16 }, { text: '加阴影', at: 1.8 }];
function MsClip({ from, to, src, box, view }: { from: number; to: number; src: number; box: Box; view: View }) {
  const { fps } = useVideoConfig();
  return <Sequence from={Math.round(from * fps)} durationInFrames={Math.max(1, Math.round((to - from) * fps))} layout="none">
    <Shot src="media/rea-minishot.mp4" w={MS_W} h={MS_H} box={{ x: 0, y: 0, w: box.w, h: box.h }} view={view} video videoStart={src} radius={0} shadow="none" bg="#000" />
  </Sequence>;
}
/** 来源角标（第三方视频必须标） */
const SourceTag = ({ box }: { box: Box }) =>
  <div style={{ position: 'absolute', left: box.x + 24, top: box.y + box.h - 70, height: 50, padding: '0 20px', borderRadius: 25, background: 'rgba(0,0,0,0.6)', ...center, ...textBase(26, 600), color: '#fff', zIndex: 40 }}>来源：Wiredeep（YouTube）</div>;
function CheckRows({ t, base, dx = 0 }: { t: number; base: number; dx?: number }) {
  return <>{ROWS6.map((r, i) => {
    const a = base + r.at, e = p(t, a, a + 0.35);
    if (e <= 0) return null;
    const fs = 44, w = textWidth(r.text, fs) * 1.03 + 150;
    return <div key={i} style={{ position: 'absolute', left: LIST_X + dx, top: LIST_Y0 + i * 150, width: w, height: 110, borderRadius: 55, background: S.dark, boxShadow: S.capsuleShadow,
      display: 'flex', alignItems: 'center', paddingLeft: 104, opacity: clamp(e * 4), transform: `translateX(${(1 - e) * 60}px)`, zIndex: 20 }}>
      <span style={{ ...textBase(fs, 900), color: '#fff' }}>{r.text}</span>
      <Check x={55} y={55} r={34} t={t} at={a + 0.2} />
    </div>;
  })}</>;
}
/** v3：四个白胶囊居中排成一行（毛玻璃上），逐个打勾；sink 0..1 为整排沉出（S07 开头用） */
const GLASS6 = { dark: 0.3, blur: 18 };   // MiniShot 本身是深色界面，黑度调低，免得糊成一片黑
const ROW6_FS = 64, ROW6_H = 128, ROW6_GAP = 44;
const row6W = (s: string) => textWidth(s, ROW6_FS) * 1.03 + 170;
function CheckRowsC({ t, base, sink = 0 }: { t: number; base: number; sink?: number }) {
  const ws = ROWS6.map((r) => row6W(r.text));
  const es = ROWS6.map((r) => quintic(t, base + r.at - 0.05, base + r.at + 0.4));
  // 按已出现的胶囊居中：每多出现一个，整排平滑重新居中
  const total = ws.reduce((a, w, i) => a + es[i] * (w + ROW6_GAP), 0) - ROW6_GAP;
  let x = 960 - total / 2;
  return <>{ROWS6.map((r, i) => {
    const a = base + r.at, e = p(t, a, a + 0.35), w = ws[i], left = x; x += es[i] * (w + ROW6_GAP);
    if (e <= 0) return null;
    return <div key={i} style={{ position: 'absolute', left, top: 470 - ROW6_H / 2, width: w, height: ROW6_H, borderRadius: ROW6_H / 2, background: '#fff', boxShadow: S.capsuleShadow,
      display: 'flex', alignItems: 'center', paddingLeft: 118, opacity: clamp(e * 4), transform: `translateY(${(1 - e) * 50 + sink * sink * 900}px) scale(${mix(0.9, 1, e)})`, zIndex: 50 }}>
      <span style={{ ...textBase(ROW6_FS, 900), color: S.ink }}>{r.text}</span>
      <Check x={62} y={ROW6_H / 2} r={38} t={t} at={a + 0.2} dark />
    </div>;
  })}</>;
}
export const S06: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S06', n);
  const dur = segSec('S06');
  const box = BIG;   // v3：窗口不再缩到左边，大窗继续播，压黑玻璃，四个功能胶囊居中逐个打勾
  const glassA = p(t, c(2) - 0.15, c(2) + 0.3);
  const cuts = CUTS6(c);
  return <Frame brand={false}>
    <div style={{ ...abs(box), borderRadius: 24, overflow: 'hidden', boxShadow: '0 16px 25px rgba(0,0,0,0.1333)', background: '#000' }}>
      {cuts.map((k, i) => {
        const base = msBase(box);
        // 第二刀：先全景，0.6s 推到框选区后停读
        const view = k.zoom ? mixV(base, { ...fit(box, k.zoom), fx: k.zoom.x + k.zoom.w / 2, fy: k.zoom.y + k.zoom.h / 2 }, quintic(t, k.from, k.from + 0.6)) : base;
        return <MsClip key={i} from={k.from} to={i + 1 < cuts.length ? cuts[i + 1].from : dur + 0.1} src={k.src} box={box} view={view} />;
      })}
      <Glass a={glassA} radius={24} {...GLASS6} />
    </div>
    <SourceTag box={box} />
    <BlackPill t={t} cx={box.x + box.w / 2} cy={box.y + box.h - 190} text="拆的是开源截图工具 ShareX" keyWord="ShareX" size={48} at={0.9} out={c(1) - 0.3} />
    <BlackPill t={t} cx={box.x + box.w / 2} cy={box.y + box.h - 190} text="做出网页小工具 MiniShot" keyWord="MiniShot" size={48} at={c(1) + 0.15} out={c(2) - 0.5} />
    <CheckRowsC t={t} base={c(2)} />
    <Sfx name="whoosh-short" at={0.02} volume={0.3} />
    <Sfx name="pop" at={0.9} volume={0.35} />
    <Sfx name="whoosh-short" at={1.05} volume={0.3} />
    <Sfx name="whoosh-short" at={c(1)} volume={0.3} />
    <Sfx name="pop" at={c(1) + 0.15} volume={0.35} />
    <Sfx name="slide" at={c(2) - 0.15} volume={0.3} />
    {ROWS6.map((r, i) => <Sfx key={i} name="pop" at={c(2) + r.at} volume={0.35} />)}
  </Frame>;
};

// ================= S07：安装 + 价值 =================
// rea-setup.png 1150×860（官网 Set up REA，css 575×430 ×2）
const SU_W = 1150, SU_H = 860;
const SU_CMD: R = { x: 96, y: 205, w: 1024, h: 358 };
const SU_COPY: R = { x: 995, y: 236, w: 84, h: 44 };
const SETUP: Box = { x: 460, y: 470 - 374, w: 1000, h: 1000 * SU_H / SU_W };
const CXB: Box = { x: 530, y: 318, w: 860, h: 264 };                    // 粘贴后的 Codex 输入框（v3 真实比例：860 宽，粘贴文字 3 行 = 176 + 88）
const PASTE = 'Install REA and connect it to this coding agent using npx rea-agents@latest setup. Show me the setup plan for approval, then verify the installation.';
// 三卡链（与 S02 同款 AppCard / LockedSource，呼应）：每张约 460 宽，整组居中
// v3：三张等宽(500)等距(130)、顶对齐（y=240），卡下标签同一行；一开始只有第 1 张时整组居中，第 2、3 张到来时整组平滑重新居中。
const CW = 500, CGAP = 130, CTOP = 240, CLABEL_Y = CTOP + 400 + 40;
const slotX = (i: number) => 960 - (3 * CW + 2 * CGAP) / 2 + i * (CW + CGAP);
const CHAIN: Box[] = [
  { x: slotX(0), y: CTOP, w: CW, h: CW * 560 / 820 },
  { x: slotX(1), y: CTOP, w: CW, h: CW * 400 / 500 },
  { x: slotX(2), y: CTOP, w: CW, h: CW * 560 / 820 },
];
const Arrow = ({ x, y, e }: { x: number; y: number; e: number }) => e <= 0 ? null :
  <svg width={110} height={60} viewBox="0 0 110 60" style={{ position: 'absolute', left: x, top: y }}>
    <path d={`M8 30 H${8 + 84 * clamp(e)}`} stroke={S.ink} strokeWidth={8} strokeLinecap="round" />
    {e > 0.7 && <path d="M74 12 L94 30 L74 48" stroke={S.ink} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
  </svg>;

export const S07: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S07', n);
  const dur = segSec('S07');
  // S06 末态：窗口缩小向左滑出画，打勾胶囊向右滑出画（不淡出）
  const shrink = quintic(t, 0.0, 0.55);
  const winBox: Box = { ...between(BIG, { x: 120, y: 520, w: 480, h: 270 }, shrink), x: mix(BIG.x, -700, shrink) };
  const rowsOut = quintic(t, 0.0, 0.5);
  // 官网 Set up 区块
  const suIn = springAt(t, 0.2, 0.65);
  const COPY_AT = c(1) + 0.2;
  const vSu = fit(SETUP, { x: 0, y: 0, w: SU_W, h: SU_H });
  const spCmd = p(t, c(0) + 1.1, c(0) + 1.4) * (1 - q(t, c(1) + 0.4, c(1) + 0.7));
  const copyS = toScreen(SETUP, vSu, SU_COPY);
  const cur = (() => { const a = quintic(t, COPY_AT - 0.65, COPY_AT - 0.08); return { x: mix(1560, copyS.x + copyS.w / 2, a), y: mix(880, copyS.y + copyS.h / 2, a) }; })();
  const copied = t >= COPY_AT + 0.1;
  // 复制后：Set up 卡沉出，Codex 输入框从下升起粘贴 → 发送 → 装好 / 连好
  const suOut = quintic(t, c(1) + 0.5, c(1) + 0.95);
  const cxIn = springAt(t, c(1) + 0.55, 0.6);
  const SEND = c(1) + 1.25;
  const stepAt = [c(1) + 1.95, c(1) + 2.55];
  const blockOut = q(t, c(3) - 0.05, c(3) + 0.4);
  const glassA = p(t, c(2) - 0.1, c(2) + 0.35);
  // 价值：照抄划掉 → 三卡链
  const STRIKE = c(2) + 2.2;
  const chainIn = [c(3) + 0.3, c(4) + 0.25, c(5) + 0.2];
  const unlock = p(t, c(4) + 1.05, c(4) + 1.45);
  const nShown = 1 + quintic(t, chainIn[1] - 0.35, chainIn[1] + 0.25) + quintic(t, chainIn[2] - 0.35, chainIn[2] + 0.25);
  const chainShift = (3 - nShown) / 2 * (CW + CGAP);
  const endOut = q(t, dur - 0.45, dur - 0.05);

  return <Frame>
    {/* S06 末态 */}
    {shrink < 1 && <div style={{ ...abs(winBox), borderRadius: 24, overflow: 'hidden', boxShadow: '0 16px 25px rgba(0,0,0,0.1333)', background: '#000' }}>
      <Shot src="media/rea-minishot.mp4" w={MS_W} h={MS_H} box={{ x: 0, y: 0, w: winBox.w, h: winBox.h }} view={msBase(winBox)} video videoStart={30.6} radius={0} shadow="none" bg="#000" />
      <Glass a={1} radius={24} {...GLASS6} />
    </div>}
    {shrink < 1 && <SourceTag box={winBox} />}
    {rowsOut < 1 && <CheckRowsC t={10} base={0} sink={rowsOut} />}

    {blockOut < 1 && <div style={sunk(blockOut)}>
      {t > 0.2 && suOut < 1 && <div style={{ ...sunk(suOut) }}>
        <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - clamp(suIn)) * 900}px)` }}>
          <Shot src="media/rea-setup.png" w={SU_W} h={SU_H} box={SETUP} view={vSu} radius={30}>
            <Spotlight amount={spCmd} rects={[SU_CMD]} dim={DIM} pad={6} radius={16} />
          </Shot>
          {copied && <div style={{ position: 'absolute', left: copyS.x - 40, top: copyS.y - 6, height: 56, padding: '0 18px', borderRadius: 16, background: '#fff', display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 12px #0004' }}>
            <svg width={28} height={28} viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke={S.ink} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span style={{ ...textBase(26, 900), color: S.ink }}>已复制</span>
          </div>}
        </div>
      </div>}
      <Label t={t} at={0.6} x={960} y={16} text="官网给的一句话：复制给你的 AI" size={44} dark anchor="center" out={c(1) + 0.5} />
      {t > COPY_AT - 0.8 && t < c(1) + 0.5 && <Cursor x={cur.x} y={cur.y} press={t >= COPY_AT && t < COPY_AT + 0.14 ? 1 : 0} />}
      <ClickRing x={copyS.x + copyS.w / 2} y={copyS.y + copyS.h / 2} t={t} at={COPY_AT} dark />
      {t >= c(1) + 0.55 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - clamp(cxIn)) * 900}px)` }}>
        <CodexTag x={CXB.x} y={CXB.y - 44 - 26} size={44} />
        <CodexBox box={CXB} text={t >= c(1) + 0.75 ? PASTE : ''} t={t} fs={30} send={t >= SEND && t < SEND + 0.16 ? 1 : 0} caret={t < SEND} />
      </div>}
      {['装好 REA', '连好 Codex'].map((s, i) => {
        const a = stepAt[i], e = p(t, a, a + 0.35);
        if (e <= 0) return null;
        const fs = 48, w = textWidth(s, fs) * 1.03 + 150;
        const cx = 960 + (i === 0 ? -1 : 1) * 265;
        return <div key={i} style={{ position: 'absolute', left: cx - w / 2, top: 650, width: w, height: 104, borderRadius: 52, background: S.dark, boxShadow: S.capsuleShadow,
          display: 'flex', alignItems: 'center', paddingLeft: 104, opacity: clamp(e * 4), transform: `translateY(${(1 - e) * 30}px)` }}>
          <span style={{ ...textBase(fs, 900), color: '#fff' }}>{s}</span>
          <Check x={52} y={52} r={32} t={t} at={a + 0.2} />
        </div>;
      })}
      {/* v3：“REA 最大的价值不是去照抄谁”——Codex 装好连好的画面压黑玻璃，居中放“不是照抄” */}
      <Glass a={glassA} white blur={18} />
    </div>}

    {/* 价值：不是照抄（v3b：Fred 嫌大黑胶囊丑 → 白磨砂上直接放字，不用胶囊；“照抄”被紫线划掉后变灰） */}
    {(() => {
      const a = c(2) + 0.35, e = springAt(t, a, 0.55), e2 = springAt(t, c(2) + 1.0, 0.55), sk = p(t, STRIKE, STRIKE + 0.3), o = quintic(t, c(3) - 0.05, c(3) + 0.4);
      if (t < a || o >= 1) return null;
      const fs = 220, w = textWidth('照抄', fs);
      const sink = `translateY(${-o * o * 900}px)`;
      return <div style={{ position: 'absolute', inset: 0, zIndex: 55, transform: sink }}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 300, textAlign: 'center', ...textBase(72, 900), color: S.ink,
          opacity: clamp(e * 4), transform: `translateY(${(1 - clamp(e)) * 40}px)` }}>REA 最大的价值，不是</div>
        {t >= c(2) + 1.0 && <div style={{ position: 'absolute', left: 960 - w / 2 - 30, top: 400, width: w + 60, height: 260, ...center,
          opacity: clamp(e2 * 4), transform: `scale(${e2 > 1 ? e2 : mix(0.8, 1, clamp(e2))})` }}>
          <span style={{ fontFamily: S.display, fontSize: fs, lineHeight: 1, color: sk > 0.5 ? '#a3a3ab' : S.ink }}>照抄</span>
          {sk > 0 && <div style={{ position: 'absolute', left: 0, top: 122, height: 22, borderRadius: 11, width: (w + 60) * sk, background: S.accent }} />}
        </div>}
      </div>;
    })()}

    {/* 三卡链：好用的功能 → AI 搞清怎么做 → 变成你自己的（v3：整组居中，第 2、3 张到来时整组平滑重新居中） */}
    {endOut < 1 && <div style={sunk(endOut)}>
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${chainShift}px)` }}>
        {chainIn.map((a, i) => {
          const e = springAt(t, a, 0.6);
          if (t < a) return null;
          const st: React.CSSProperties = { position: 'absolute', inset: 0, opacity: clamp(e * 4), transform: `translateY(${(1 - clamp(e)) * 90}px) scale(${e > 1 ? e : 1})`, transformOrigin: `${CHAIN[i].x + CW / 2}px ${CTOP + 200}px` };
          return <div key={i} style={st}>
            {i === 0 && <AppCard box={CHAIN[0]} glow={p(t, c(3) + 1.0, c(3) + 1.3)} />}
            {i === 1 && <LockedSource box={CHAIN[1]} lock={1 - unlock} />}
            {i === 2 && <AppCard box={CHAIN[2]} title="你自己的项目" glow={p(t, c(5) + 0.55, c(5) + 0.85)} />}
          </div>;
        })}
        <Arrow x={slotX(0) + CW + 10} y={CTOP + 190 - 30} e={p(t, c(4) + 0.05, c(4) + 0.45)} />
        <Arrow x={slotX(1) + CW + 10} y={CTOP + 190 - 30} e={p(t, c(5) + 0.0, c(5) + 0.4)} />
        {['看到好用的功能', 'AI 搞清怎么做', '变成你自己的'].map((txt, i) =>
          <Label key={i} t={t} at={[c(3) + 0.55, c(4) + 0.9, c(5) + 0.45][i]} x={slotX(i) + CW / 2} y={CLABEL_Y} text={txt} size={46} dark anchor="center" />)}
      </div>
    </div>}

    <Sfx name="slide" at={0.02} volume={0.3} />
    <Sfx name="slide" at={0.2} volume={0.35} />
    <Sfx name="click" at={COPY_AT} volume={0.55} />
    <Sfx name="slide" at={c(1) + 0.55} volume={0.35} />
    <Sfx name="message" at={SEND} volume={0.45} />
    {stepAt.map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.4} />)}
    <Sfx name="woosh" at={c(2) - 0.05} volume={0.35} />
    <Sfx name="pop" at={c(2) + 1.0} volume={0.4} />
    <Sfx name="whoosh-short" at={STRIKE} volume={0.4} />
    {chainIn.map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.4} />)}
    <Sfx name="woosh" at={dur - 0.45} volume={0.35} />
    <Header t={t} i={0} out={dur - 0.45} />
  </Frame>;
};
