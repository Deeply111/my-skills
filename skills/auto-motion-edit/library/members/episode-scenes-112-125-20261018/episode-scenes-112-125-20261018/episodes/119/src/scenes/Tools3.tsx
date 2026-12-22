// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S09–S11（DogSC、两个细节、收尾）。动作来源：S09 = ToolIntro（117 S12 段标题胶囊）+ CAM01 镜头跟光标推近（示意 Screen Studio 的自动跟随）+ T14 价签划掉 + 117 UseCard 打勾 + 117 v2b PageView 真实截图逐块推近 + INT02 局部蒙版（Spotlight）；
// S10 = T09m Keycap（MiniKeys ⌃⌥M）+ 截图时间线上落标记、播放头跳切（T09i 选中一行的跳转节奏）+ T01f 黑胶囊结论；S11 = 呼应 S02 的五张工具卡（T18f LogoGrid）逐张抬起 + T12h 选中一张其余变暗 + INT03 Codex 输入框打字发送。
// 交接：S09 首帧白底，ToolIntro 回弹（上一段标题由上一段负责收走）；S09 末态 = 导出窗口推近 4K/60FPS → S10 首帧同画面 0.4s 沉出；
// S10 末态 = 时间线 + 标记 + 结论胶囊 → S11 首帧同画面沉出、左上标题滑出；S11 末态停稳在“Handy 卡 + 已发送的 Codex 输入框”。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth, typed } from '../kit/theme';
import { Box, ClickRing, Cursor, Frame, Sfx, Spotlight, abs, textBase, useT } from '../kit/ui';
import { cue } from '../lib/shell';
import { BlackPill, Check, FrostLayer, Header, Label, Shot, TILE, TOOLS, ToolIntro, ToolTile, View, fit, sinkStyle, viewAt } from '../components/ep';
import { CodexBox, MiniKeys, UserBubble } from '../components/ckit';

// ================= S09 =================
const SS_CARD: Box = { x: 150, y: 210, w: 500, h: 500 };
const DOG_CARD: Box = { x: 1270, y: 210, w: 500, h: 500 };
const MINI: Box = { x: 760, y: 230, w: 1010, h: 590 };     // 自动跟随示意的小屏幕
const WIN: Box = { x: 160, y: 200, w: 1600, h: 690 };       // DogSC 真实截图窗
const DS_W = 3840, DS_H = 2498, EX_W = 1680, EX_H = 1268;

function AppCard({ box, icon, name, t, at, dim = 0, out = 1e9, children }: { box: Box; icon: string; name: string; t: number; at: number; dim?: number; out?: number; children?: React.ReactNode }) {
  const e = settle(t, at, 0.55), o = q(t, out, out + 0.4);
  if (t < at || o >= 1) return null;
  return <div style={{ ...abs(box), borderRadius: 40, background: '#fff', boxShadow: S.shadow, opacity: clamp(e * 3) * mix(1, 0.5, dim),
    transform: `translateY(${(1 - clamp(e)) * 80 + o * o * 700}px) scale(${(e > 1 ? e : 1) * mix(1, 0.94, o)})`, filter: dim > 0.01 ? `grayscale(${dim})` : undefined,
    display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 60, gap: 26 }}>
    <Img src={staticFile(icon)} style={{ width: 190, height: 190, objectFit: 'contain', borderRadius: 42 }} />
    <span style={{ ...textBase(58, 900), color: S.ink }}>{name}</span>
    {children}
  </div>;
}

/** Screen Studio 式自动跟随：屏幕内容随光标推近（源 = DogSC 仓库页截图，示意） */
function FollowMini({ t, at, out }: { t: number; at: number; out: number }) {
  const e = settle(t, at, 0.55), o = q(t, out, out + 0.4);
  if (t < at || o >= 1) return null;
  const s0 = MINI.w / 2304;
  // 光标（源像素）：中心 → Code 按钮 → docs/images 行
  const pts = [{ t: at + 0.35, x: 1152, y: 760 }, { t: at + 0.9, x: 1885, y: 402 }, { t: at + 1.75, x: 300, y: 972 }];
  let cx = pts[0].x, cy = pts[0].y;
  for (let k = 1; k < pts.length; k++) { const m = quintic(t, pts[k].t - 0.45, pts[k].t); cx = mix(cx, pts[k].x, m); cy = mix(cy, pts[k].y, m); }
  const zoom = quintic(t, at + 0.75, at + 1.3);
  const v: View = { fx: mix(1152, cx, zoom), fy: mix(760, cy, zoom), s: mix(s0, s0 * 2.1, zoom) };
  const sx = MINI.w / 2 + (cx - v.fx) * v.s, sy = MINI.h / 2 + (cy - v.fy) * v.s;
  return <div style={{ position: 'absolute', inset: 0, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 60 + o * o * 700}px)` }}>
    <div style={{ ...abs(MINI), borderRadius: 30, boxShadow: '0 20px 40px rgba(0,0,0,0.18)', overflow: 'hidden', background: '#fff' }}>
      <Shot src="media/gh-dogsc.png" w={2304} h={1520} box={{ x: 0, y: 0, w: MINI.w, h: MINI.h }} view={v} radius={0} shadow="none" />
      <Cursor x={sx - 6} y={sy - 4} scale={0.9} />
    </div>
  </div>;
}

const WIN_EX: Box = { x: 450, y: 160, w: 1020, h: 740 };   // 导出窗整张装下（不推近，避免上缘被裁）
function S09Export({ t, at }: { t: number; at: number }) {
  const e = p(t, at, at + 0.45);
  const v = fit(WIN_EX, { x: 0, y: 0, w: EX_W, h: EX_H });
  const spot = q(t, at + 0.55, at + 0.85);
  return <div style={{ position: 'absolute', inset: 0, opacity: clamp(e * 2), transform: `translateY(${(1 - e) * 90}px)` }}>
    <Shot src="media/dogsc-export.png" w={EX_W} h={EX_H} box={WIN_EX} view={v} radius={30} shadow="0 22px 44px rgba(0,0,0,0.2)">
      <Spotlight amount={spot} rects={[{ x: 636, y: 744, w: 164, h: 72 }, { x: 444, y: 924, w: 356, h: 72 }, { x: 900, y: 786, w: 740, h: 44 }, { x: 900, y: 842, w: 740, h: 44 }]} pad={10} radius={18} feather={10} dim={0.45} />
    </Shot>
  </div>;
}
const S09_EX_AT = () => cue('S09', 9) - 0.2;

export const S09: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S09', n);
  const cardsOut = c(7) - 0.15;
  const tagIn = settle(t, c(3) + 0.1, 0.5);
  const strike = p(t, c(6) + 0.05, c(6) + 0.35);
  const shotIn = settle(t, c(7) + 0.05, 0.6);
  // DogSC 截图：先 3D 预览，再右侧运镜面板（屏幕 3D）；“面板”句换到编辑器同位置截图（画面面板）
  const v0 = fit(WIN, { x: 0, y: 0, w: DS_W, h: DS_H }, 10);
  const vM = viewAt(t, v0, [
    { t: c(7) + 0.45, to: { fx: 1600, fy: 1060, s: 0.5 } },
    { t: c(7) + 1.55, to: { fx: 3360, fy: 1030, s: 0.47 } },
  ]);
  const toEditor = t >= c(8);
  const vE = viewAt(t, { fx: 3360, fy: 1030, s: 0.47 }, [{ t: c(8) + 1.3, to: { fx: 3360, fy: 1300, s: 0.6 } }]);
  const spot3d = q(t, c(7) + 1.9, c(7) + 2.2);
  const spotTabs = q(t, c(8) + 0.35, c(8) + 0.65) * (1 - q(t, c(8) + 1.2, c(8) + 1.4));
  const spotRound = q(t, c(8) + 1.55, c(8) + 1.85);
  const shotOut = q(t, S09_EX_AT() - 0.05, S09_EX_AT() + 0.35);
  return <Frame>
    <ToolIntro t={t} i={4} at={0.05} fly={c(1) - 0.2} />

    {/* Screen Studio 卡 + 价签 */}
    <AppCard box={SS_CARD} icon="media/icon-ScreenStudio.png" name="Screen Studio" t={t} at={c(1) - 0.05} dim={q(t, c(6) + 0.05, c(6) + 0.4) * 0.6} out={cardsOut}>
      {t >= c(3) + 0.1 && <div style={{ position: 'relative', marginTop: 10, height: 92, padding: '0 34px', borderRadius: 46, background: S.dark, display: 'flex', alignItems: 'center', gap: 12,
        transform: `scale(${tagIn > 1 ? tagIn : mix(0.6, 1, clamp(tagIn))}) rotate(${mix(-10, -4, clamp(tagIn))}deg)`, opacity: clamp(tagIn * 3), boxShadow: S.capsuleShadow }}>
        <span style={{ ...textBase(54, 900), color: '#fff' }}>$29</span><span style={{ ...textBase(34, 600), color: '#c9c9cf' }}>/ 月</span>
        {strike > 0 && <div style={{ position: 'absolute', left: 22, top: 41, height: 10, borderRadius: 5, width: `calc(${strike * 100}% - 44px)`, background: S.accentDark }} />}
      </div>}
    </AppCard>

    {/* 自动跟随放大（示意） */}
    <FollowMini t={t} at={c(2) - 0.05} out={c(4) - 0.25} />
    <Label t={t} at={c(2) + 0.25} x={MINI.x + MINI.w / 2} y={MINI.y - 108} text="自动跟着鼠标放大" size={50} anchor="center" dark out={c(4) - 0.3} />

    {/* DogSC 卡：作者、两个月、开源 / 免费 / 中文界面 */}
    <AppCard box={DOG_CARD} icon="media/icon-DogSC.png" name="DogSC" t={t} at={c(4) - 0.1} out={cardsOut}>
      {t >= c(4) + 0.35 && <div style={{ marginTop: 4, height: 88, padding: '0 34px', borderRadius: 44, background: '#f0f0f3', display: 'flex', alignItems: 'center',
        opacity: p(t, c(4) + 0.35, c(4) + 0.65), transform: `translateY(${(1 - p(t, c(4) + 0.35, c(4) + 0.65)) * 14}px)` }}>
        <span style={{ ...textBase(48, 900), color: S.ink }}>抖音 @<span style={{ color: S.accent }}>神烦老狗</span></span>
      </div>}
    </AppCard>
    <BlackPill t={t} cx={DOG_CARD.x + DOG_CARD.w / 2} cy={DOG_CARD.y - 6} text="花了 2 个月" keyWord="2 个月" size={52} font="body" at={c(5) + 0.05} out={cardsOut} />
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: p(t, c(4) + 0.1, c(4) + 0.5) * (1 - q(t, cardsOut, cardsOut + 0.3)) * (t < c(5) ? 1 : 1 - q(t, c(5), c(5) + 0.2)) }}>
      <path d="M700 460 H1220" stroke={S.faint} strokeWidth={8} strokeLinecap="round" strokeDasharray="4 22" />
      <path d="M1195 438 L1222 460 L1195 482" stroke={S.faint} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    {(() => {
      const items = ['开源', '免费', '中文界面'];
      const ws = items.map((s) => textWidth(s, 48) + 150), gap = 20, tot = ws.reduce((a, b) => a + b, 0) + gap * 2;
      let x = Math.min(DOG_CARD.x + DOG_CARD.w / 2 + tot / 2, 1840) - tot;
      return items.map((s, i) => {
        const x0 = x; x += ws[i] + gap;
        const a = c(6) + 0.05 + i * 0.4, e = settle(t, a, 0.5), o = q(t, cardsOut, cardsOut + 0.35);
        if (t < a || o >= 1) return null;
        return <div key={i} style={{ position: 'absolute', left: x0, top: DOG_CARD.y + DOG_CARD.h + 26, width: ws[i], height: 96, borderRadius: 48, background: S.dark, boxShadow: S.capsuleShadow,
          display: 'flex', alignItems: 'center', paddingLeft: 34, opacity: clamp(e * 3) * (1 - o), transform: `translateY(${(1 - clamp(e)) * 30 + o * o * 400}px)` }}>
          <span style={{ ...textBase(48, 900), color: '#fff' }}>{s}</span>
          <Check x={ws[i] - 52} y={48} r={30} t={t} at={a + 0.15} />
        </div>;
      });
    })()}

    {/* DogSC 真实界面：屏幕 3D → 画面面板 */}
    {t >= c(7) + 0.05 && shotOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(shotIn * 3) * (1 - shotOut), transform: `translateY(${(1 - clamp(shotIn)) * 120 + shotOut * shotOut * 500}px) scale(${mix(1, 0.94, shotOut)})`, transformOrigin: '960px 540px' }}>
      {!toEditor
        ? <Shot src="media/dogsc-motion.png" w={DS_W} h={DS_H} box={WIN} view={vM} radius={30} shadow="0 22px 44px rgba(0,0,0,0.2)" bg="#f6f6f7">
          <Spotlight amount={spot3d} rects={[{ x: 3364, y: 536, w: 356, h: 64 }, { x: 2960, y: 1400, w: 800, h: 340 }]} pad={16} radius={28} feather={14} />
        </Shot>
        : <Shot src="media/dogsc-editor.png" w={DS_W} h={DS_H} box={WIN} view={vE} radius={30} shadow="0 22px 44px rgba(0,0,0,0.2)" bg="#f6f6f7">
          <Spotlight amount={Math.max(spotTabs, spotRound)} rects={spotRound > 0 ? [{ x: 2985, y: 1460, w: 760, h: 80 }, { x: 2985, y: 1540, w: 760, h: 200 }] : [{ x: 2985, y: 440, w: 760, h: 80 }]} pad={14} radius={24} feather={12} />
        </Shot>}
    </div>}
    <Label t={t} at={c(7) + 0.5} x={960} y={WIN.y - 100} text="自动跟随 · 屏幕 3D" size={50} anchor="center" dark out={c(8) - 0.1} />
    <Label t={t} at={c(8) + 0.35} x={960} y={WIN.y - 100} text="背景 · 布局 · 样机外框" size={50} anchor="center" dark out={c(8) + 1.4} />
    <Label t={t} at={c(8) + 1.55} x={960} y={WIN.y - 100} text="圆角 · 描边 · 阴影" size={50} anchor="center" dark out={S09_EX_AT() - 0.1} />

    {/* 导出 4K 60 帧 */}
    {t >= S09_EX_AT() && <S09Export t={t} at={S09_EX_AT()} />}
    <BlackPill t={t} cx={960} cy={92} text="最高 4K 60 帧" keyWord="4K 60 帧" size={50} at={S09_EX_AT() + 0.55} font="body" />

    <Sfx name="woosh" at={0.05} volume={0.4} />
    <Sfx name="pop" at={c(1) - 0.05} volume={0.4} />
    <Sfx name="slide" at={c(2) - 0.05} volume={0.35} />
    <Sfx name="whoosh-short" at={c(2) + 0.75} volume={0.3} />
    <Sfx name="pop" at={c(3) + 0.1} volume={0.45} />
    <Sfx name="pop" at={c(4) - 0.1} volume={0.4} />
    <Sfx name="pop" at={c(5) + 0.05} volume={0.35} />
    <Sfx name="whoosh-short" at={c(6) + 0.05} volume={0.3} />
    {[0, 1, 2].map((i) => <Sfx key={i} name="pop" at={c(6) + 0.05 + i * 0.4} volume={0.3} />)}
    <Sfx name="woosh" at={c(7) + 0.05} volume={0.4} />
    <Sfx name="whoosh-short" at={c(7) + 1.55} volume={0.3} />
    <Sfx name="whoosh-short" at={c(8) + 1.3} volume={0.3} />
    <Sfx name="slide" at={S09_EX_AT()} volume={0.35} />
    <Sfx name="pop" at={S09_EX_AT() + 0.55} volume={0.4} />
  </Frame>;
};
/** S09 末态（S10 首帧） */
const S09End = () => <>
  <S09Export t={99} at={0} />
  <BlackPill t={99} cx={960} cy={92} text="最高 4K 60 帧" keyWord="4K 60 帧" size={50} at={0} font="body" />
</>;

// ================= S10 =================
const SCREEN: Box = { x: 160, y: 210, w: 1000, h: 590 };
const REC: Box = { x: 1240, y: 300, w: 560, h: 330 };
const TL: Box = { x: 120, y: 560, w: 1680, h: 300 };      // 时间线（dogsc-editor 源 y 1830–2450）
const FLAGS = [1250, 2380];                                 // 标记落点（源像素 x）
const MEMO_LINES = ['1. 先说 DogSC 是什么', '2. 自动跟随、屏幕 3D', '3. 两个细节'];

function Desk({ box, memo, t, memoAt }: { box: Box; memo: boolean; t: number; memoAt: number }) {
  const k = box.w / SCREEN.w;
  const me = settle(t, memoAt, 0.55);
  return <div style={{ ...abs(box), borderRadius: 26 * k, overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.18)', background: '#fff' }}>
    <Shot src="media/gh-dogsc.png" w={2304} h={1520} box={{ x: 0, y: 0, w: box.w, h: box.h }} view={{ fx: 1152, fy: 700, s: box.w / 2304 }} radius={0} shadow="none" />
    {memo && t >= memoAt && <div style={{ position: 'absolute', left: 560 * k, top: 150 * k, width: 400 * k, height: 300 * k, borderRadius: 22 * k, background: '#fffdf2', boxShadow: '0 16px 30px rgba(0,0,0,0.22)',
      opacity: clamp(me * 3), transform: `scale(${me > 1 ? me : mix(0.7, 1, clamp(me))})`, transformOrigin: '50% 0%', padding: `${22 * k}px ${26 * k}px` }}>
      <div style={{ ...textBase(28 * k, 900), color: S.ink, marginBottom: 14 * k }}>提词备忘录</div>
      {MEMO_LINES.map((l, i) => <div key={i} style={{ ...textBase(25 * k, 600), color: S.muted, marginBottom: 10 * k, opacity: p(t, memoAt + 0.25 + i * 0.15, memoAt + 0.45 + i * 0.15) }}>{l}</div>)}
    </div>}
  </div>;
}

export const S10: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S10', n);
  const sink0 = q(t, 0.0, 0.42);
  const DESK_AT = 0.35;
  const screenIn = settle(t, DESK_AT, 0.55);
  const part1Out = q(t, c(3) - 0.15, c(3) + 0.3);
  const recIn = settle(t, c(2) + 0.05, 0.55);
  // 时间线
  const tlIn = settle(t, c(3) + 0.1, 0.55);
  const vTL0: View = { fx: 1920, fy: 2140, s: TL.w / 3840 };
  const vTL = viewAt(t, vTL0, [{ t: c(4) + 0.05, to: { fx: FLAGS[0] + 200, fy: 2140, s: 0.95 } }]);
  const press = c(3) + 0.9;
  const flagAt = (i: number) => press + 0.25 + i * 0.75;
  const jump = c(4) + 0.75;
  const head = t < jump ? 380 : FLAGS[0];
  const keysOut = q(t, c(4) - 0.1, c(4) + 0.25);
  return <Frame>
    <Header t={t} i={4} />
    {sink0 < 1 && <div style={sinkStyle(sink0)}><S09End /></div>}
    <BlackPill t={t} cx={960} cy={110} text="两个细节" keyWord="两个" size={60} at={0.15} out={c(1) - 0.05} />

    {/* 细节一：悬浮提词，不会被录进画面 */}
    {t >= DESK_AT && part1Out < 1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(screenIn * 3), transform: `translateY(${(1 - clamp(screenIn)) * 80 + part1Out * part1Out * 800}px)` }}>
      <Desk box={SCREEN} memo t={t} memoAt={c(1) + 0.45} />
      <Img src={staticFile('media/dogsc-recorder.png')} style={{ position: 'absolute', left: SCREEN.x + SCREEN.w / 2 - 357, top: SCREEN.y + SCREEN.h - 110, width: 714, height: 80, borderRadius: 40, boxShadow: '0 10px 24px rgba(0,0,0,0.2)' }} />
      {t >= c(2) + 0.05 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(recIn * 3), transform: `translateX(${(1 - clamp(recIn)) * 120}px)` }}>
        <Desk box={REC} memo={false} t={t} memoAt={0} />
        <Check x={REC.x + REC.w - 10} y={REC.y + 10} r={38} t={t} at={c(2) + 0.6} dark />
      </div>}
    </div>}
    <Label t={t} at={c(1) + 0.55} x={SCREEN.x + SCREEN.w / 2} y={SCREEN.y - 105} text="录制时的屏幕" size={50} anchor="center" out={c(3) - 0.15} />
    <Label t={t} at={c(2) + 0.25} x={REC.x + REC.w / 2} y={REC.y - 105} text="录出来的画面" size={50} anchor="center" dark out={c(3) - 0.15} />
    <BlackPill t={t} cx={REC.x + REC.w / 2} cy={REC.y + REC.h + 90} text="没有提词窗" keyWord="没有" size={52} at={c(2) + 0.6} out={c(3) - 0.15} />

    {/* 细节二：⌃⌥M 打标记 → 时间线上一眼找到 */}
    {t >= c(3) && keysOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - keysOut, transform: `translateY(${-keysOut * 120}px)` }}>
      <MiniKeys t={t} cx={960} cy={330} h={130} keys={[{ label: '⌃', sub: 'control' }, { label: 'option' }, { label: 'M' }]}
        pressAt={[press, press + 0.08, press + 0.16]} releaseAt={press + 0.5} appear={p(t, c(3), c(3) + 0.35)} />
    </div>}
    {t >= c(3) + 0.1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(tlIn * 3), transform: `translateY(${(1 - clamp(tlIn)) * 100}px)` }}>
      <Shot src="media/dogsc-editor.png" w={DS_W} h={DS_H} box={TL} view={vTL} radius={26} shadow="0 18px 36px rgba(0,0,0,0.16)" bg="#f6f6f7">
        {/* 播放头 */}
        <div style={{ position: 'absolute', left: head - 4, top: 1890, width: 8, height: 540, borderRadius: 4, background: S.dark }} />
        {/* 标记旗 */}
        {FLAGS.map((fx, i) => {
          const a = flagAt(i), d = settle(t, a, 0.5);
          if (t < a) return null;
          const pulse = 1;
          return <div key={i} style={{ position: 'absolute', left: fx - 10, top: 1860 + (1 - clamp(d)) * -180, opacity: clamp(d * 3), transform: `scale(${pulse})`, transformOrigin: '10px 100%' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, width: 20, height: 560, borderRadius: 10, background: S.accent }} />
            <div style={{ position: 'absolute', left: 18, top: 0, height: 92, padding: '0 34px', borderRadius: '0 46px 46px 0', background: S.accent, display: 'flex', alignItems: 'center', ...textBase(52, 900), color: '#fff' }}>标记 {i + 1}</div>
          </div>;
        })}
      </Shot>
      <ClickRing x={TL.x + TL.w / 2} y={TL.y + TL.h / 2} t={t} at={jump} />
    </div>}
    <BlackPill t={t} cx={960} cy={TL.y - 95} text="做视频的人才想得出来" keyWord="做视频的人" size={64} at={c(5) + 0.05} />

    <Sfx name="woosh" at={0.0} volume={0.35} />
    <Sfx name="pop" at={0.2} volume={0.4} />
    <Sfx name="slide" at={DESK_AT} volume={0.35} />
    <Sfx name="pop" at={c(1) + 0.45} volume={0.35} />
    <Sfx name="whoosh-short" at={c(2) + 0.05} volume={0.35} />
    <Sfx name="pop" at={c(2) + 0.6} volume={0.35} />
    <Sfx name="woosh" at={c(3) - 0.1} volume={0.35} />
    <Sfx name="click" at={press} volume={0.5} />
    {FLAGS.map((_, i) => <Sfx key={i} name="pop" at={flagAt(i)} volume={0.4} />)}
    <Sfx name="whoosh-short" at={c(4) + 0.05} volume={0.3} />
    <Sfx name="click" at={jump} volume={0.45} />
    <Sfx name="pop" at={c(5) + 0.05} volume={0.45} />
  </Frame>;
};
/** S10 末态（S11 首帧） */
const S10End = () => {
  const vTL: View = { fx: FLAGS[0] + 200, fy: 2140, s: 0.95 };
  return <>
    <Shot src="media/dogsc-editor.png" w={DS_W} h={DS_H} box={TL} view={vTL} radius={26} shadow="0 18px 36px rgba(0,0,0,0.16)" bg="#f6f6f7">
      <div style={{ position: 'absolute', left: FLAGS[0] - 4, top: 1890, width: 8, height: 540, borderRadius: 4, background: S.dark }} />
      {FLAGS.map((fx, i) => <div key={i} style={{ position: 'absolute', left: fx - 10, top: 1860 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 20, height: 560, borderRadius: 10, background: S.accent }} />
        <div style={{ position: 'absolute', left: 18, top: 0, height: 92, padding: '0 34px', borderRadius: '0 46px 46px 0', background: S.accent, display: 'flex', alignItems: 'center', ...textBase(52, 900), color: '#fff' }}>标记 {i + 1}</div>
      </div>)}
    </Shot>
    <BlackPill t={99} cx={960} cy={TL.y - 95} text="做视频的人才想得出来" keyWord="做视频的人" size={64} at={0} />
  </>;
};

// ================= S11 =================
const CBOX11: Box = { x: 780, y: 480, w: 960, h: 140 };
export const S11: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S11', n);
  const sink0 = q(t, 0.0, 0.42);
  const fan = q(t, c(6) + 0.05, c(6) + 0.55);
  const pick = q(t, c(7) + 0.1, c(7) + 0.55);
  const toLeft = quintic(t, c(8) - 0.05, c(8) + 0.5);
  const others = q(t, c(8) - 0.1, c(8) + 0.3);
  const boxIn = settle(t, c(8) + 0.2, 0.55);
  const T0 = c(8) + 0.6, T1 = c(8) + 1.6, SEND = c(8) + 2.0;
  const send = p(t, SEND, SEND + 0.1) * (1 - p(t, SEND + 0.12, SEND + 0.3));
  const PICK = 2;  // Handy
  const bub = settle(t, SEND + 0.12, 0.5);
  const SETTLE = Math.max(SEND + 0.9, c(9) - 0.3), settleK = quintic(t, SETTLE, SETTLE + 0.6);
  const bubW = textWidth('帮我装好 Handy', 30) + 72;
  return <Frame>
    <Header t={t} i={4} out={0} />
    <div style={{ position: 'absolute', inset: 0, transform: `translate(${settleK * 40}px, ${settleK * 10}px) scale(${mix(1, 0.97, settleK)})`, transformOrigin: '960px 480px' }}>
    {sink0 < 1 && <div style={sinkStyle(sink0)}><S10End /></div>}

    {TOOLS.map((tl, i) => {
      const a = 0.2 + i * 0.08, e = settle(t, a, 0.55);
      if (t < a) return null;
      const b0 = TILE(i, 250);
      // 散开：间距拉大、轻微旋转；选中：Handy 抬起放大，其余变暗；发给 Codex：Handy 移到左侧，其余沉出
      const spread = (i - 2) * 40 * fan;
      const rot = (i - 2) * 3 * fan * (1 - pick);
      const isPick = i === PICK;
      const b = isPick
        ? { x: mix(b0.x + spread, 200, toLeft), y: mix(b0.y - 30 * pick, 335, toLeft), w: b0.w, h: b0.h }
        : { ...b0, x: b0.x + spread };
      if (!isPick && others >= 1) return null;
      const roleAt = c(i + 1);
      const lift = t >= roleAt && t < (i < 4 ? c(i + 2) : c(6)) ? q(t, roleAt, roleAt + 0.25) : 0;
      const sc = isPick ? mix(1, 1.25, pick) * mix(1, 0.9, toLeft) : 1;
      const lv = isPick ? Math.max(lift, pick) : lift;
      return <React.Fragment key={i}>
        <ToolTile box={b} i={i} dim={isPick ? 0 : pick * 0.75} lift={lv}
          style={{ opacity: clamp(e * 3) * (isPick ? 1 : 1 - others), transform: `translateY(${(1 - clamp(e)) * 80 - lv * 26 + (isPick ? 0 : others * others * 600)}px) rotate(${rot}deg) scale(${(e > 1 ? e : 1) * sc})` }} />
        {(() => {
          const re = settle(t, roleAt + 0.05, 0.5), ro = Math.max(fan, 0);
          if (t < roleAt + 0.05 || ro >= 1) return null;
          const w = textWidth(tl.role, 58) + 104;
          return <div style={{ position: 'absolute', left: b0.x + b0.w / 2 - w / 2, top: b0.y + b0.h + 40, width: w, height: 108, borderRadius: 54, background: S.dark, boxShadow: S.capsuleShadow,
            display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: clamp(re * 3) * (1 - ro), transform: `translateY(${(1 - clamp(re)) * 30}px) scale(${re > 1 ? re : 1})` }}>
            <span style={{ ...textBase(58, 900), color: '#fff' }}>{tl.role}</span>
          </div>;
        })()}
      </React.Fragment>;
    })}
    <BlackPill t={t} cx={960} cy={760} text="不用一口气全装" keyWord="全装" size={58} at={c(6) + 0.1} out={c(7) - 0.05} />
    <FrostLayer t={t} at={c(7) + 0.1} out={c(8) - 0.15} tone="light">
      {(() => {
        const b0 = TILE(PICK, 250), lv = pick, sc = mix(1, 1.25, pick) * mix(1, 0.9, toLeft);
        const b = { x: mix(b0.x, 200, toLeft), y: mix(b0.y - 30 * pick, 335, toLeft), w: b0.w, h: b0.h };
        return <>
          <ToolTile box={b} i={PICK} lift={lv} style={{ transform: `translateY(${-lv * 26}px) scale(${sc})` }} />
          <BlackPill t={t} cx={b.x + b.w / 2} cy={b.y - 26 * lv + b.h + (b.h * (sc - 1)) / 2 + 90} text="先挑一个最想停掉的会员" keyWord="挑一个" size={56} at={c(7) + 0.2} out={c(8) - 0.15} />
        </>;
      })()}
    </FrostLayer>

    {/* 发给 Codex */}
    {t >= c(8) + 0.2 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(boxIn * 3), transform: `translateY(${(1 - clamp(boxIn)) * 70}px)` }}>
      <Img src={staticFile('media/x6-logo-codex.png')} style={{ position: 'absolute', left: CBOX11.x, top: CBOX11.y - 150, width: 52, height: 52, borderRadius: 12 }} />
      <span style={{ position: 'absolute', left: CBOX11.x + 66, top: CBOX11.y - 150, ...textBase(38, 900), color: S.ink, lineHeight: '52px' }}>Codex</span>
      {t >= SEND + 0.12 && <UserBubble box={{ x: CBOX11.x + CBOX11.w - bubW, y: CBOX11.y - 88, w: bubW, h: 64 }} text="帮我装好 Handy" fs={30}
        style={{ opacity: clamp(bub * 3), transform: `translateY(${(1 - clamp(bub)) * 110}px) scale(${bub > 1 ? bub : mix(0.85, 1, clamp(bub))})`, transformOrigin: '100% 100%' }} />}
      <CodexBox box={CBOX11} t={t} fs={30} text={t < SEND + 0.1 ? typed('帮我装好 Handy', t, T0, T1) : ''} send={send} caret />
    </div>}
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: p(t, c(8) + 0.35, c(8) + 0.7) }}>
      <path d="M560 500 H720" stroke={S.faint} strokeWidth={8} strokeLinecap="round" strokeDasharray="4 22" />
      <path d="M696 478 L722 500 L696 522" stroke={S.faint} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    </div>

    <Sfx name="woosh" at={0.0} volume={0.35} />
    <Sfx name="slide" at={0.2} volume={0.35} />
    {[1, 2, 3, 4, 5].map((n) => <Sfx key={n} name="pop" at={c(n) + 0.05} volume={0.35} />)}
    <Sfx name="whoosh-short" at={c(6) + 0.05} volume={0.35} />
    <Sfx name="woosh" at={c(7) + 0.1} volume={0.4} />
    <Sfx name="woosh" at={c(8) - 0.05} volume={0.35} />
    <Sfx name="typing" at={T0} volume={0.35} duration={Math.round((T1 - T0) * 60)} />
    <Sfx name="click" at={SEND} volume={0.5} />
    <Sfx name="pop" at={SEND + 0.12} volume={0.4} />
    <Sfx name="whoosh-short" at={SETTLE} volume={0.25} />
  </Frame>;
};
