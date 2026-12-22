// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S04–S05 Upscayl。v6 起 S04 首帧接 OPEN 末帧（原接 INSERT 末帧）。动作来源：S04 首帧接 INSERT 末帧（117 S04 的大黑卡收缩写法）→ ToolIntro；前后对比用 Upscayl 自带的滑杆对比（媒体本身的交互）
// + T09o ZoomLens 的推近看像素；S05 = 108 大播放窗 + 117 v2b 窗内推近 + T21d SaveChecklist 的逐条打勾 + T01f 黑胶囊盖章。
// 交接：S04 末态 = 对比卡（75×75 那张，滑杆在中间、推近小路）；S05 首帧同一张卡左移缩小成左侧小卡，软件窗口从右侧升起。
import React from 'react';
import { Img, Sequence, staticFile, useVideoConfig } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, ClickRing, Cursor, Frame, Sfx, Spotlight, abs, between, textBase, useT } from '../kit/ui';
import { cue } from '../lib/shell';
import { BlackPill, Check, Header, Label, Shot, ToolIntro, View, fit, sinkStyle } from '../components/ep';
import { OpenEnd } from './Open6';

const INSERT_LAST_CARD: Box = { x: 105, y: 90, w: 1703, h: 895 };
const CARD: Box = { x: 610, y: 140, w: 700, h: 750 };
const CAP_Y = CARD.y + CARD.h - 70;   // 说明胶囊：压在对比卡下沿正中
const L4 = { x: 2, y: 48, w: 944, h: 995 }, R4 = { x: 965, y: 48, w: 940, h: 995 };
const L5 = { x: 14, y: 102, w: 942, h: 920 }, R5 = { x: 968, y: 102, w: 948, h: 918 };
type Pane = typeof L4;
const cover = (box: Box, r: Pane): View => ({ fx: r.x + r.w / 2, fy: r.y + r.h / 2, s: Math.max(box.w / r.w, box.h / r.h) });
const rightView = (v: View, L: Pane, R: Pane): View => ({ fx: R.x + (v.fx - L.x) * (R.w / L.w), fy: R.y + (v.fy - L.y) * (R.h / L.h), s: v.s * (L.w / R.w) });

/** 一张对比卡：左窗口像素图在下，右窗口清晰图按 split 从左往右盖上；分界线带把手 */
function Compare({ src, L, R, view, split, box = CARD, style }: { src: string; L: Pane; R: Pane; view: View; split: number; box?: Box; style?: React.CSSProperties }) {
  const rv = rightView(view, L, R);
  return <div style={{ ...abs(box), ...style }}>
    <Shot src={src} w={1926} h={1080} box={{ x: 0, y: 0, w: box.w, h: box.h }} view={view} radius={32} shadow="0 22px 40px rgba(0,0,0,0.2)" bg="#111" />
    {split > 0 && <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${(1 - split) * 100}%)` }}>
      <Shot src={src} w={1926} h={1080} box={{ x: 0, y: 0, w: box.w, h: box.h }} view={rv} radius={32} shadow="none" bg="#111" />
    </div>}
    {split > 0 && split < 1 && <div style={{ position: 'absolute', left: box.w * (1 - split) - 3, top: 0, width: 6, height: box.h, background: '#fff', boxShadow: '0 0 12px #0006' }}>
      <div style={{ position: 'absolute', left: -32, top: box.h / 2 - 35, width: 70, height: 70, borderRadius: 35, background: '#fff', boxShadow: '0 6px 16px #0005', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke={S.ink} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6" /></svg>
      </div>
    </div>}
  </div>;
}
// 分界线：split = 右侧清晰图占比。从 0 扫到 1 再回到 0.5 停稳
const sweep = (t: number, a: number) => (t < a ? 0 : t < a + 0.7 ? quintic(t, a, a + 0.7) : mix(1, 0.5, quintic(t, a + 0.7, a + 1.2)));

export const S04: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S04', n);
  // 大黑卡 → 标题胶囊（中央）
  const g = q(t, 0.02, 0.45);
  const TITLE: Box = { x: 960 - 520, y: 470 - 106, w: 1040, h: 212 };
  const card0 = between(INSERT_LAST_CARD, TITLE, g);
  // 对比卡
  const cardIn = settle(t, c(1) + 0.05, 0.6);
  const v0 = cover(CARD, L4);
  const pixelPush = { fx: 470, fy: 700, s: v0.s * 3.2 };
  const vA = (() => {
    let v = v0;
    const e0 = quintic(t, c(2) + 0.5, c(2) + 1.1);
    v = { fx: mix(v.fx, 520, e0), fy: mix(v.fy, 620, e0), s: mix(v.s, v0.s * 1.7, e0) };
    const e1 = quintic(t, c(3) + 0.05, c(3) + 0.65), e2 = quintic(t, c(4) - 0.55, c(4) - 0.05), e3 = quintic(t, c(4) + 1.6, c(4) + 2.2);
    v = { fx: mix(v.fx, pixelPush.fx, e1), fy: mix(v.fy, pixelPush.fy, e1), s: mix(v.s, pixelPush.s, e1) };
    v = { fx: mix(v.fx, v0.fx, e2), fy: mix(v.fy, v0.fy, e2), s: mix(v.s, v0.s, e2) };
    const stones = { fx: 520, fy: 860, s: v0.s * 2.1 };
    return { fx: mix(v.fx, stones.fx, e3), fy: mix(v.fy, stones.fy, e3), s: mix(v.s, stones.s, e3) };
  })();
  const SW1 = c(4) - 0.05;
  const split1 = sweep(t, SW1);
  // 第二张
  const SWAP = c(5) - 0.05;
  const swapE = settle(t, SWAP, 0.6);
  const v5 = cover(CARD, L5);
  const SW2 = c(7) - 0.45;
  const split2 = sweep(t, SW2);
  const path = { fx: 470, fy: 760, s: v5.s * 2.0 };
  const blur = { fx: 480, fy: 420, s: v5.s * 1.8 };
  const eb = quintic(t, c(6) + 0.1, c(6) + 0.7), ebo = quintic(t, SW2 - 0.55, SW2 - 0.05);
  const e5 = quintic(t, c(7) + 0.6, c(7) + 1.2);
  const vB0 = { fx: mix(v5.fx, blur.fx, eb * (1 - ebo)), fy: mix(v5.fy, blur.fy, eb * (1 - ebo)), s: mix(v5.s, blur.s, eb * (1 - ebo)) };
  const vB = { fx: mix(vB0.fx, path.fx, e5), fy: mix(vB0.fy, path.fy, e5), s: mix(vB0.s, path.s, e5) };
  // 点一下
  const CLICK = c(4) - 0.55;
  const BTN = { x: 1390, y: 760, w: 260, h: 96 };
  const cur = (() => {
    const a = quintic(t, CLICK - 0.75, CLICK - 0.1);
    return { x: mix(1720, BTN.x + 130, a), y: mix(980, BTN.y + 50, a) };
  })();
  const press = t >= CLICK && t < CLICK + 0.16 ? 1 : 0;
  const btnIn = p(t, c(3) + 1.0, c(3) + 1.35) * (1 - q(t, CLICK + 0.4, CLICK + 0.7));

  return <Frame>
    {/* v6：首帧 = OPEN 末帧（五张打勾小卡 + Codex 输入框），0.42s 沉出 */}
    {t < 0.45 && <div style={sinkStyle(q(t, 0, 0.42))}><OpenEnd /></div>}
    <ToolIntro t={t} i={0} at={0.3} fly={c(1) - 0.15} k={2.3} />

    {/* 对比卡 1：150×150 */}
    {t >= c(1) && t < SWAP + 0.5 && <Compare src="media/up-cmp4.png" L={L4} R={R4} view={vA} split={split1}
      style={{ opacity: clamp(cardIn * 3) * (1 - q(t, SWAP + 0.05, SWAP + 0.45)), transform: `translateY(${(1 - clamp(cardIn)) * 120 + clamp(swapE) * 60}px) scale(${mix(1, 0.92, clamp(swapE))})`, filter: swapE > 0.05 ? `brightness(${mix(1, 0.7, clamp(swapE))})` : undefined }} />}
    {/* 对比卡 2：75×75，从右侧压上来 */}
    {t >= SWAP && <Compare src="media/up-cmp5.png" L={L5} R={R5} view={vB} split={split2}
      style={{ opacity: clamp(swapE * 3), transform: `translateX(${(1 - clamp(swapE)) * 900}px) rotate(${(1 - clamp(swapE)) * 6}deg)`, zIndex: 3 }} />}

    {/* 标签（Fred 10-14：小卡放在不显眼的地方 → 说明统一做成大胶囊，压在对比卡下沿正中，一次只出一个） */}
    <Label t={t} at={c(1) + 0.5} x={960} y={CAP_Y} text="图片太糊" size={52} dark anchor="center" out={c(2) - 0.15} />
    <Label t={t} at={c(2) + 0.05} x={960} y={CAP_Y} text="原图只有 150 × 150" size={52} dark anchor="center" out={c(3) + 0.1} />
    <Label t={t} at={c(3) + 0.35} x={960} y={CAP_Y} text="放大后全是马赛克" size={52} dark anchor="center" out={SW1 - 0.1} />
    <Label t={t} at={SW1 + 1.0} x={CARD.x + 24} y={CARD.y + 24} text="处理前" size={44} dark out={SWAP - 0.1} />
    <Label t={t} at={SW1 + 1.0} x={CARD.x + CARD.w - 24} y={CARD.y + 24} text="处理后" size={44} anchor="right" out={SWAP - 0.1} />
    <Label t={t} at={c(4) + 1.6} x={960} y={CAP_Y} text="石头纹理、水流层次全回来了" size={52} dark anchor="center" out={SWAP - 0.1} />
    <Label t={t} at={c(5) + 0.3} x={960} y={CAP_Y} text="原图只有 75 × 75" size={52} dark anchor="center" out={c(6) + 0.1} />
    <Label t={t} at={c(6) + 0.35} x={960} y={CAP_Y} text="糊到看不清是什么" size={52} dark anchor="center" out={SW2 - 0.1} />
    <Label t={t} at={SW2 + 1.0} x={CARD.x + 24} y={CARD.y + 24} text="处理前" size={44} dark />
    <Label t={t} at={SW2 + 1.0} x={CARD.x + CARD.w - 24} y={CARD.y + 24} text="处理后" size={44} anchor="right" />
    <Label t={t} at={c(7) + 0.7} x={960} y={CAP_Y} text="树叶和小路都清清楚楚" size={52} dark anchor="center" />

    {/* 丢进去点一下 */}
    {btnIn > 0 && <div style={{ ...abs(BTN), borderRadius: BTN.h / 2, background: '#6c4bd8', boxShadow: '0 14px 26px rgba(80,50,180,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      opacity: btnIn, transform: `scale(${(1 - 0.06 * press) * mix(0.8, 1, btnIn)})` }}>
      <span style={{ ...textBase(44, 900), color: '#fff' }}>Upscayl</span>
    </div>}
    {btnIn > 0 && <Cursor x={cur.x} y={cur.y} press={press} />}
    <ClickRing x={BTN.x + 130} y={BTN.y + 48} t={t} at={CLICK} />

    <Sfx name="woosh" at={0.02} volume={0.4} />
    <Sfx name="pop" at={0.3} volume={0.45} />
    <Sfx name="slide" at={c(1)} volume={0.4} />
    <Sfx name="whoosh-short" at={c(3) + 0.05} volume={0.35} />
    <Sfx name="click" at={CLICK} volume={0.55} />
    <Sfx name="woosh" at={SW1} volume={0.45} />
    <Sfx name="whoosh-short" at={c(4) + 1.6} volume={0.3} />
    <Sfx name="slide" at={SWAP} volume={0.45} />
    <Sfx name="whoosh-short" at={c(2) + 0.5} volume={0.3} />
    <Sfx name="whoosh-short" at={c(6) + 0.1} volume={0.3} />
    <Sfx name="woosh" at={SW2} volume={0.45} />
    <Sfx name="whoosh-short" at={c(7) + 0.6} volume={0.3} />
  </Frame>;
};
// S04 末态（给 S05 首帧）
const S04_END_VIEW = (() => { const v5 = cover(CARD, L5); return { fx: 470, fy: 760, s: v5.s * 2.0 }; })();

// ================= S05 =================
const SMALL: Box = { x: 90, y: 300, w: 380, h: 407 };
const WIN: Box = { x: 110, y: 140, w: 1000, h: 750 };     // 1440×1080 视频
const ROWS = [
  { text: '放大 4 倍，补出细节', at: 0 },
  { text: '内置好几种模型', at: 2 },
  { text: '整个文件夹批量处理', at: 4 },
  { text: '全程在你自己的电脑上跑', at: 5 },
];
/** 一段视频：从 from 秒开始播，视频源时间 src 起；view 为源像素取景 */
function Clip({ from, to, src, view }: { from: number; to: number; src: number; view: View }) {
  const { fps } = useVideoConfig();
  return <Sequence from={Math.round(from * fps)} durationInFrames={Math.max(1, Math.round((to - from) * fps))} layout="none">
    <Shot src="media/up-app.mp4" w={1440} h={1080} box={{ x: 0, y: 0, w: WIN.w, h: WIN.h }} view={view} video videoStart={src} radius={0} shadow="none" bg="#0b1220" />
  </Sequence>;
}
function SubPanel({ t, c }: { t: number; c: (n: number) => number }) {
  return <>
  {(() => {
      const a = c(7) + 0.05, e = settle(t, a, 0.6);
      if (t < a) return null;
      const P: Box = { x: 960 - 520, y: 230, w: 1040, h: 470 };
      const OFF = c(8) + 0.25;
      const off = p(t, OFF, OFF + 0.25);
      const cur = { x: mix(1500, P.x + P.w - 150, quintic(t, c(8) - 0.5, OFF - 0.08)), y: mix(860, P.y + 330, quintic(t, c(8) - 0.5, OFF - 0.08)) };
      const press = t >= OFF && t < OFF + 0.15 ? 1 : 0;
      return <>
        <div style={{ ...abs(P), borderRadius: 40, background: '#fff', boxShadow: '0 26px 50px rgba(0,0,0,0.16)', opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 80}px) scale(${e > 1 ? e : 1})`, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 60, top: 46, ...textBase(44, 900), color: S.ink }}>管理订阅</div>
          <div style={{ position: 'absolute', left: 60, right: 60, top: 128, height: 2, background: '#ececf0' }} />
          <div style={{ position: 'absolute', left: 60, top: 180, ...textBase(56, 900), color: S.ink }}>修图 App</div>
          <div style={{ position: 'absolute', left: 60, top: 262, ...textBase(42, 600), color: S.muted }}>画质修复会员</div>
          <div style={{ position: 'absolute', left: 60, top: 340, ...textBase(36, 600), color: off > 0.5 ? S.accent : S.faint }}>{off > 0.5 ? '已关闭自动续费' : '自动续费 · 每月扣款'}</div>
          <div style={{ position: 'absolute', right: 80, top: 290, width: 150, height: 86, borderRadius: 43, background: `rgb(${Math.round(mix(52, 214, off))},${Math.round(mix(199, 214, off))},${Math.round(mix(89, 218, off))})`, transform: `scale(${1 - 0.05 * press})` }}>
            <div style={{ position: 'absolute', top: 7, left: mix(71, 7, off), width: 72, height: 72, borderRadius: 36, background: '#fff', boxShadow: '0 3px 8px rgba(0,0,0,0.25)' }} />
          </div>
        </div>
        {t >= c(8) - 0.5 && <Cursor x={cur.x} y={cur.y} press={press} />}
        <ClickRing x={P.x + P.w - 155} y={P.y + 333} t={t} at={OFF} />
      </>;
    })()}
  </>;
}
/** S05 末态（S06 首帧沉出用） */
export const S05End = () => { const c = (n: number) => cue('S05', n); return <>
  <SubPanel t={99} c={c} />
  <BlackPill t={99} cx={960} cy={800} text="会员可以停掉了" keyWord="停掉" size={60} at={0} />
</>; };
export const S05: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S05', n);
  const move = quintic(t, 0.0, 0.55);
  const card = between(CARD, SMALL, move);
  const smallOut = q(t, 0.25, 0.7);
  const winIn = settle(t, 0.15, 0.6);
  const full = fit(WIN, { x: 0, y: 0, w: 1440, h: 1080 });
  const winOut = q(t, c(7) - 0.25, c(7) + 0.2);
  // 批量处理：推近左上“Batch Upscayl”开关
  const batchE = quintic(t, c(4) + 0.05, c(4) + 0.6);
  const batchV = { fx: mix(720, 260, batchE), fy: mix(540, 300, batchE), s: mix(full.s, full.s * 2.0, batchE) };
  const spot = q(t, c(4) + 0.55, c(4) + 0.8) * (1 - q(t, c(5) - 0.2, c(5)));
  const rowsX = 1600;  // 清单右端 = rowsX + 230
  return <Frame>
    {/* S04 末态的对比卡 → 左侧小卡 */}
    {smallOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - smallOut, transform: `translateX(${-smallOut * 300}px)` }}>
      <Compare src="media/up-cmp5.png" L={L5} R={R5} view={{ fx: mix(S04_END_VIEW.fx, 485, move), fy: mix(S04_END_VIEW.fy, 542, move), s: mix(S04_END_VIEW.s, fit(SMALL, L5).s, move) }} split={0.5} box={card} />
    </div>}
    <Header t={t} i={0} out={c(7) - 0.2} />

    {/* 软件窗口：真实演示视频（官方 README） */}
    {winOut < 1 && <div style={{ ...abs(WIN), borderRadius: 30, overflow: 'hidden', boxShadow: '0 26px 50px rgba(0,0,0,0.22)', background: '#0b1220',
      opacity: clamp(winIn * 3) * (1 - winOut), transform: `translateY(${(1 - clamp(winIn)) * 140 + winOut * 120}px) scale(${mix(1, 0.92, winOut)})` }}>
      <Clip from={0} to={c(1)} src={8.6} view={full} />
      <Clip from={c(1)} to={c(2)} src={17.4} view={full} />
      <Clip from={c(2)} to={c(4)} src={2.4} view={full} />
      <Clip from={c(4)} to={c(5)} src={0.3} view={batchV} />
      <Clip from={c(5)} to={c(7) + 0.3} src={20.5} view={full} />
      {spot > 0 && <Spotlight amount={spot} rects={[{ x: WIN.w / 2 + (58 - batchV.fx) * batchV.s, y: WIN.h / 2 + (250 - batchV.fy) * batchV.s, w: 180 * batchV.s, h: 38 * batchV.s }]} />}
    </div>}

    {/* 右侧功能清单（逐条打勾） */}
    {ROWS.map((r, i) => {
      const a = c(r.at) + 0.25, e = p(t, a, a + 0.4);
      if (e <= 0 || winOut >= 1) return null;
      const fs = 36, w = textWidth(r.text, fs) * 1.03 + 130, y = 200 + i * 130;
      return <div key={i} style={{ position: 'absolute', left: rowsX - w + 230, top: y, width: w, height: 96, borderRadius: 48, background: S.dark, boxShadow: S.capsuleShadow,
        display: 'flex', alignItems: 'center', paddingLeft: 92, opacity: e * (1 - winOut), transform: `translateX(${(1 - e) * 60}px)`, zIndex: 20 }}>
        <span style={{ ...textBase(fs, 900), color: '#fff' }}>{r.text}</span>
        <Check x={48} y={48} r={30} t={t} at={a + 0.25} />
      </div>;
    })}
    {/* 不上传 · 不按张收费：整屏毛玻璃蒙版（约 45% 黑 + 背景模糊），结论胶囊居中 */}
    {(() => { const g = p(t, c(6) + 0.05, c(6) + 0.4) * (1 - q(t, c(7) - 0.25, c(7) + 0.1)); return g > 0 && <div style={{ position: 'absolute', inset: 0, background: `rgba(10,10,12,${0.45 * g})`, backdropFilter: `blur(${14 * g}px)`, WebkitBackdropFilter: `blur(${14 * g}px)`, zIndex: 40 }} />; })()}
    <BlackPill t={t} cx={960} cy={470} text="不用上传 · 不按张收费" keyWord="不按张收费" size={84} at={c(6) + 0.15} out={c(7) - 0.25} dark={false} style={{ zIndex: 45 }} />

    {/* 修图 App 的画质修复会员 → 关掉自动续费（订阅管理面板 + 光标点开关） */}
    <SubPanel t={t} c={c} />
    <BlackPill t={t} cx={960} cy={800} text="会员可以停掉了" keyWord="停掉" size={60} at={c(8) + 0.6} />

    <Sfx name="slide" at={0.05} volume={0.35} />
    {ROWS.map((r, i) => <Sfx key={i} name="pop" at={c(r.at) + 0.25} volume={0.35} />)}
    <Sfx name="whoosh-short" at={c(1)} volume={0.3} />
    <Sfx name="whoosh-short" at={c(2)} volume={0.3} />
    <Sfx name="woosh" at={c(4) + 0.05} volume={0.35} />
    <Sfx name="pop" at={c(6) + 0.1} volume={0.4} />
    <Sfx name="slide" at={c(7) - 0.2} volume={0.4} />
    <Sfx name="click" at={c(8) + 0.25} volume={0.55} />
    <Sfx name="pop" at={c(8) + 0.6} volume={0.45} />
  </Frame>;
};
