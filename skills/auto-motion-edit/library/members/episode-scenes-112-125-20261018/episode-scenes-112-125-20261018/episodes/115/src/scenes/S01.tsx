// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S01 开头：动作来自 T20h 系列快切开场（满屏照片硬切 + 每镜推近）→ T13 拼贴收拢（满屏镜头缩成画布上的一张卡、其余照片从四边飞入）、
//           T05b-BeforeNow（多步收成一叠）、T15d（一项项累计成合计）；场景为本期重写。
// 观众要看懂的变化：黑五线下人挤人、线上疯狂下单 → 做跨境的你最头疼上新 → 1688 拿的货图全是中文 → 一个商品要主图+详情图+视频 → 卖几个国家就复制几叠。
// v3（Fred 审看：开头不吸引、三个黑胶囊一般、详情图特写奇怪）：开场换成 Pexels 真实黑五照片快切；去掉全部小胶囊，改纯排版文字 + 国旗图标；
//     详情图改为 1688 详情页真实录屏（整栏宽、往下滚），不再裁半截字。照片来源见 qc/bf-photos-sources.md。
import React from 'react';
import { Img, OffthreadVideo, Sequence, staticFile, useVideoConfig } from 'remotion';
import { OldTime } from '../lib/OldTime';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, Frame, Sfx, abs, between, center, textBase, useT } from '../kit/ui';
import { Brush } from '../components/mt';
import { COUNTRIES, LANGS, STACKS, STACK_TAG_Y } from '../components/handoff';

// 1688 主图（截自 1688 录屏 0.5s，1266×1290）里中文字的位置
const MAIN = { src: 'media/1688-main.jpg', w: 1266, h: 1290 };
const CN_LINES: Box[] = [{ x: 58, y: 186, w: 312, h: 84 }, { x: 58, y: 276, w: 312, h: 80 }];
const CN_SIDE: Box = { x: 1050, y: 216, w: 200, h: 112 };
const D1 = 'media/1688-d1.jpg', D2 = 'media/1688-d2.jpg';

// 一个商品的一套物料（主图、两张详情图、视频）——画成卡片
export function SetCard({ kind, box, rot = 0, style }: { kind: 'main' | 'd1' | 'd2' | 'video'; box: Box; rot?: number; style?: React.CSSProperties }) {
  const src = kind === 'd1' ? D1 : kind === 'd2' ? D2 : MAIN.src;
  return <div style={{ ...abs(box), borderRadius: 22, overflow: 'hidden', background: '#fff', boxShadow: S.shadow, transform: `rotate(${rot}deg)`, ...style }}>
    <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: kind === 'main' || kind === 'video' ? '50% 30%' : '50% 40%' }} />
    {kind === 'video' && <div style={{ position: 'absolute', inset: 0, background: 'rgba(16,16,18,0.42)', ...center }}>
      <div style={{ width: box.w * 0.26, height: box.w * 0.26, borderRadius: '50%', background: 'rgba(255,255,255,0.92)', ...center }}>
        <svg width={box.w * 0.11} height={box.w * 0.11} viewBox="0 0 10 10"><path d="M2.5 1.2 L9 5 L2.5 8.8 Z" fill={S.ink} /></svg>
      </div>
    </div>}
  </div>;
}

// 一叠物料：四张斜放，主图在最上
const STACK_LAYERS: { kind: 'main' | 'd1' | 'd2' | 'video'; dx: number; dy: number; rot: number }[] = [
  { kind: 'video', dx: 34, dy: -26, rot: 9 }, { kind: 'd2', dx: 20, dy: -14, rot: 5 }, { kind: 'd1', dx: -18, dy: -8, rot: -5 }, { kind: 'main', dx: 0, dy: 0, rot: 0 },
];
export function Stack({ box, k = 1 }: { box: Box; k?: number }) {
  return <>{STACK_LAYERS.map((l, i) => <SetCard key={i} kind={l.kind} rot={l.rot * k}
    box={{ x: box.x + l.dx * k, y: box.y + l.dy * k, w: box.w, h: box.h }} />)}</>;
}
// 本地化的一叠：视频卡（成片首帧）→ 白底主图 → 细节图 → 卖点图（最上，文字一眼看出语言）
export type Lang = (typeof LANGS)[number];
const locSrc = (lang: Lang, kind: 'white' | 'detail' | 'sell') => `media/${kind === 'white' ? (lang === 'de' ? 'de' : 'us') : lang}-${kind}.jpg`;
function ImgCard({ src, box, rot = 0, play = false }: { src: string; box: Box; rot?: number; play?: boolean }) {
  return <div style={{ ...abs(box), borderRadius: 22, overflow: 'hidden', background: '#fff', boxShadow: S.shadow, transform: `rotate(${rot}deg)` }}>
    <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 35%' }} />
    {play && <div style={{ position: 'absolute', inset: 0, background: 'rgba(16,16,18,0.35)', ...center }}>
      <div style={{ width: box.w * 0.26, height: box.w * 0.26, borderRadius: '50%', background: 'rgba(255,255,255,0.92)', ...center }}>
        <svg width={box.w * 0.11} height={box.w * 0.11} viewBox="0 0 10 10"><path d="M2.5 1.2 L9 5 L2.5 8.8 Z" fill={S.ink} /></svg>
      </div>
    </div>}
  </div>;
}
export function LocStack({ box, lang, k = 1 }: { box: Box; lang: Lang; k?: number }) {
  const L = STACK_LAYERS;
  const at = (i: number): Box => ({ x: box.x + L[i].dx * k, y: box.y + L[i].dy * k, w: box.w, h: box.h });
  return <>
    <ImgCard src="media/promo-first.jpg" box={at(0)} rot={L[0].rot * k} play />
    <ImgCard src={locSrc(lang, 'white')} box={at(1)} rot={L[1].rot * k} />
    <ImgCard src={locSrc(lang, 'detail')} box={at(2)} rot={L[2].rot * k} />
    <ImgCard src={locSrc(lang, 'sell')} box={at(3)} rot={L[3].rot * k} />
  </>;
}

// ---------- 国旗（简笔 SVG，S03 名片也用） ----------
export function Flag({ c, w = 42 }: { c: '美国站' | '德国站' | '法国站' | '日本站' | string; w?: number }) {
  const h = w * 2 / 3;
  const box = { width: w, height: h, borderRadius: w * 0.1, overflow: 'hidden' as const, flex: 'none' as const, boxShadow: '0 0 0 1.5px rgba(0,0,0,0.10)' };
  if (c === '美国站') return <svg style={box} viewBox="0 0 30 20">
    <rect width="30" height="20" fill="#fff" />{[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} y={i * 20 / 6.5} width="30" height={20 / 13} fill="#c8102e" />)}
    <rect width="13" height={20 * 7 / 13} fill="#0a3161" /></svg>;
  if (c === '德国站') return <svg style={box} viewBox="0 0 30 20"><rect width="30" height="7" fill="#111" /><rect y="6.6" width="30" height="7" fill="#dd0000" /><rect y="13.3" width="30" height="6.7" fill="#ffce00" /></svg>;
  if (c === '法国站') return <svg style={box} viewBox="0 0 30 20"><rect width="10.1" height="20" fill="#0055a4" /><rect x="10" width="10" height="20" fill="#fff" /><rect x="19.9" width="10.1" height="20" fill="#ef4135" /></svg>;
  return <svg style={box} viewBox="0 0 30 20"><rect width="30" height="20" fill="#fff" /><circle cx="15" cy="10" r="6" fill="#bc002d" /></svg>;
}
/** 国家标签：国旗 + 站名，纯排版（不套胶囊） */
export function CountryLabel({ cx, cy, c, size = 40, o = 1, dy = 0 }: { cx: number; cy: number; c: string; size?: number; o?: number; dy?: number }) {
  const fw = size * 1.05, w = fw + size * 0.35 + textWidth(c, size);
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - size * 0.7 + dy, width: w, height: size * 1.4, display: 'flex', alignItems: 'center', gap: size * 0.35, opacity: o, zIndex: 40 }}>
    <Flag c={c} w={fw} />
    <span style={{ ...textBase(size, 900), color: S.ink, whiteSpace: 'nowrap' }}>{c}</span>
  </div>;
}

/** S01 末态 / S02 首态：4 叠 + 国旗站名（S02 直接调用这个函数画首帧） */
export function StacksEnd(_: { t?: number; from?: number } = {}) {
  return <>
    {STACKS.map((b, i) => <LocStack key={i} box={b} lang={LANGS[i]} />)}
    {COUNTRIES.map((c, i) => <CountryLabel key={c} cx={STACKS[i].x + STACKS[i].w / 2} cy={STACK_TAG_Y} c={c} />)}
  </>;
}

// ---------- 开场照片（Pexels，免费可商用；来源见 qc/bf-photos-sources.md） ----------
type Photo = { src: string; w: number; h: number; fx?: string };
const PH: Photo[] = [
  { src: 'media/bf-1.jpg', w: 2000, h: 1333, fx: '50% 40%' },   // BLACK FRIDAY 购物袋
  { src: 'media/bf-3.jpg', w: 2000, h: 1500, fx: '50% 55%' },   // 商场人挤人
  { src: 'media/bf-2.jpg', w: 2000, h: 1483, fx: '50% 60%' },   // 俯拍多层商场
  { src: 'media/bf-4.jpg', w: 2000, h: 1333, fx: '40% 50%' },   // 手机下单 + 信用卡
  { src: 'media/bf-5.jpg', w: 2000, h: 1333, fx: '55% 45%' },   // 电脑下单 + 信用卡
];
const CUTS = [0, 0.55, 1.05, 1.55, 2.0];            // 每镜起点（快切）
const SHRINK = 2.2;                                   // “跨境电商”：满屏镜头缩成拼贴卡
// 拼贴：中心 + 宽 + 旋转（高按 3:2）
const COLLAGE = [
  { cx: 430, cy: 300, w: 520, rot: -6 }, { cx: 1490, cy: 300, w: 540, rot: 5 }, { cx: 380, cy: 780, w: 480, rot: 4 },
  { cx: 1540, cy: 785, w: 500, rot: -5 }, { cx: 960, cy: 545, w: 660, rot: 0 },
];
const collageBox = (i: number): Box => { const c = COLLAGE[i], h = c.w / 1.5; return { x: c.cx - c.w / 2, y: c.cy - h / 2, w: c.w, h }; };
const FULL: Box = { x: 0, y: 0, w: 1920, h: 1080 };

function PhotoCard({ ph, box, rot = 0, zoom = 1, radius = 22, style }: { ph: Photo; box: Box; rot?: number; zoom?: number; radius?: number; style?: React.CSSProperties }) {
  return <div style={{ ...abs(box), borderRadius: radius, overflow: 'hidden', background: '#111', boxShadow: radius > 0 ? '0 24px 46px rgba(0,0,0,0.22)' : 'none',
    transform: `rotate(${rot}deg)`, ...style }}>
    <Img src={staticFile(ph.src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: ph.fx ?? '50% 50%', transform: `scale(${zoom})`, transformOrigin: ph.fx ?? '50% 50%' }} />
  </div>;
}

// ---------- 详情图：1688 详情页真实录屏（整栏宽，往下滚） ----------
const DETAIL_COL = { x: 90, y: 200, w: 1110 };   // rec-1688（2560×1440）里详情栏的左缘、取景起点、宽
function DetailScroll({ box, at, style }: { box: Box; at: number; style?: React.CSSProperties }) {
  const { fps } = useVideoConfig();
  const k = box.w / DETAIL_COL.w;
  return <div style={{ ...abs(box), borderRadius: 22, overflow: 'hidden', background: '#fff', boxShadow: S.shadow, ...style }}>
    <div style={{ position: 'absolute', left: -DETAIL_COL.x * k, top: -DETAIL_COL.y * k, width: 2560, height: 1440, transform: `scale(${k})`, transformOrigin: '0 0' }}>
      {/* 从出现那一刻起播：详情页 12s 处（“Soft Lighting”一屏）开始 2.5 倍往下滚 */}
      <OldTime><Sequence from={Math.round(at * fps)} layout="none">
        <OffthreadVideo muted src={staticFile('media/rec-1688.mp4')} startFrom={Math.round(12 * fps)} playbackRate={2.5} style={{ width: 2560, height: 1440, maxWidth: 'none' }} />
      </Sequence></OldTime>
    </div>
  </div>;
}

/** 卡下说明：纯排版文字（Fred 不要紫色细线） */
function Caption({ t, at, out, cx, y, text }: { t: number; at: number; out: number; cx: number; y: number; text: string }) {
  const e = settle(t, at, 0.5), o = q(t, out, out + 0.3);
  if (t < at || o >= 1) return null;
  return <div style={{ position: 'absolute', left: cx - 200, top: y, width: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
    opacity: clamp(e * 3) * (1 - o), transform: `translateY(${(1 - clamp(e)) * 14}px)`, zIndex: 40 }}>
    <span style={{ ...textBase(42, 900), color: S.ink }}>{text}</span>
  </div>;
}

export function S01() {
  const t = useT();
  // —— 口播卡点（第 1–6 句，按字位估算句内词） ——
  const kwCross = 2.25, worry = 3.1, kwUp = 4.85, goods = 5.2, cn = 5.86, set = 7.3, mainSay = 8.85, detailSay = 9.25, video = 9.9, nations = 11.02;
  const clear = 4.75;

  // ===== 开场：照片快切 → 收成拼贴 → “最头疼：上新” =====
  const shot = CUTS.reduce((a, c, i) => (t >= c ? i : a), 0);
  const shrink = quintic(t, SHRINK, SHRINK + 0.6);
  const push = q(t, worry - 0.1, worry + 0.5);                 // 说“最头疼”：拼贴向四周退开、变淡
  const away = quintic(t, clear, clear + 0.45);                // 清场给 1688 主图
  const head = settle(t, worry + 0.05, 0.55);
  const opening = t < clear + 0.5 && <>
    {/* 满屏快切（缩成卡之前） */}
    {shrink < 1 && CUTS.map((c, i) => {
      if (i !== shot) return null;
      const local = t - c;
      const zoom = mix(1.16, 1.04, p(local, 0, 0.5)) - 0.03 * local;   // 入镜冲一下再慢推
      const box = i === 4 ? between(FULL, collageBox(4), shrink) : FULL;
      return <PhotoCard key={i} ph={PH[i]} box={box} zoom={zoom} radius={mix(0, 22, shrink)} style={{ zIndex: 30 }} />;
    })}
    {/* 切点白闪（2 帧） */}
    {CUTS.slice(1).map((c, i) => { const f = 1 - p(t, c, c + 0.12); return t >= c && f > 0 && <div key={i} style={{ position: 'absolute', inset: 0, background: '#fff', opacity: 0.55 * f, zIndex: 31 }} />; })}
    {/* 黑五大字：压在满屏照片左下（不套胶囊） */}
    {shrink < 0.4 && (() => {
      const e = settle(t, 0.08, 0.5), o = q(t, SHRINK - 0.15, SHRINK + 0.1);
      return <>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.62) 100%)', opacity: 1 - o, zIndex: 32 }} />
        <div style={{ position: 'absolute', left: 96, top: 730, opacity: clamp(e * 3) * (1 - o), transform: `translateX(${(1 - clamp(e)) * -60}px)`, zIndex: 33 }}>
          <div style={{ ...textBase(190, 400, S.display), color: '#fff', lineHeight: 1, textShadow: '0 8px 30px rgba(0,0,0,0.35)' }}>黑五</div>
          <div style={{ ...textBase(40, 700, S.mono), color: 'rgba(255,255,255,0.86)', letterSpacing: 6, marginTop: 14 }}>BLACK FRIDAY · 11.27</div>
        </div>
      </>;
    })()}
    {/* 拼贴：其余四张从画外飞入，落在满屏镜头缩成的卡四周 */}
    {t >= SHRINK && [0, 1, 2, 3, 4].map((i) => {
      const b = collageBox(i), c = COLLAGE[i];
      if (i === 4 && shrink < 1) return null;
      const e = i === 4 ? 1 : quintic(t, SHRINK + 0.08 + i * 0.07, SHRINK + 0.62 + i * 0.07);
      const dx = (c.cx - 960) * mix(1.9, 1, e) * mix(1, 1.35, push) + 960 - c.cx;
      const dy = (c.cy - 540) * mix(1.9, 1, e) * mix(1, 1.35, push) + 540 - c.cy;
      const fly = away * (c.cy < 540 ? -1 : 1) * 900;
      return <PhotoCard key={i} ph={PH[i]} box={{ ...b, x: b.x + dx, y: b.y + dy + fly }} rot={c.rot * mix(1.6, 1, e)}
        style={{ zIndex: i === 4 ? 29 : 28, opacity: clamp(e * 2) * mix(1, i === 4 ? 0 : 0.3, push), filter: push > 0 ? `blur(${push * 3}px) saturate(${mix(1, 0.6, push)})` : undefined }} />;
    })}
    {/* 说“最头疼的就是上新”：大字落在拼贴中间 */}
    {t >= worry && away < 1 && <div style={{ position: 'absolute', left: 0, right: 0, top: 360, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, zIndex: 34,
      opacity: clamp(head * 3) * (1 - away), transform: `translateY(${(1 - clamp(head)) * 30 - away * 120}px) scale(${mix(1.12, 1, clamp(head))})` }}>
      <span style={{ ...textBase(64, 900), color: S.muted }}>做跨境，最头疼的是</span>
      <span style={{ ...textBase(230, 400, S.display), color: S.ink, lineHeight: 1.05 }}>上<span style={{ color: S.accent }}>新</span></span>
    </div>}
  </>;

  // ===== 1688 拿的货 → 主图、详情图、视频一行三张 → 收成一叠 → 复制成 4 叠 =====
  const CARD_C: Box = { x: 960 - 270, y: 250, w: 540, h: 550 };
  const ROW = (i: number): Box => ({ x: 960 - (3 * 360 + 2 * 90) / 2 + i * 450, y: 270, w: 360, h: 360 });
  const goIn = settle(t, goods, 0.6);
  const toRow = quintic(t, set, set + 0.6);
  const gather = quintic(t, nations, nations + 0.55);
  const flipAt = nations + 0.6;
  const copyAt = (i: number) => nations + 0.95 + (i - 1) * 0.16;

  const mainBox = between(CARD_C, ROW(0), toRow);
  const cardScaleIn = mix(0.86, 1, clamp(goIn));
  const k = CARD_C.w / MAIN.w;   // 居中卡里 1 源像素 = k 屏幕像素

  const rise = (at: number) => settle(t, at, 0.5);
  const detailE = rise(detailSay), videoE = rise(video);
  // 收叠：三张卡滑到 STACKS[0] 并按叠的角度斜放（详情图那张同时带出两层详情）
  const srcOf = { main: () => mainBox, d1: () => ROW(1), d2: () => ROW(1), video: () => ROW(2) } as const;
  const rowLayer = t >= nations && gather < 1 && <div style={{ position: 'absolute', inset: 0 }}>
    {(['video', 'd2', 'd1', 'main'] as const).map((kind) => {
      const layer = STACK_LAYERS.find((l) => l.kind === kind)!;
      const to: Box = { x: STACKS[0].x + layer.dx, y: STACKS[0].y + layer.dy, w: STACKS[0].w, h: STACKS[0].h };
      const b = between(srcOf[kind](), to, gather);
      return <React.Fragment key={kind}>
        <SetCard kind={kind} box={b} rot={layer.rot * gather} style={{ opacity: kind === 'd2' ? clamp(gather * 3) : 1 }} />
        {kind === 'd1' && gather < 0.6 && <DetailScroll box={b} at={detailSay} style={{ transform: `rotate(${layer.rot * gather}deg)`, opacity: 1 - gather / 0.6 }} />}
      </React.Fragment>;
    })}
  </div>;

  return <Frame>
    {opening}

    {/* 1688 拿的货：主图卡 */}
    {t >= goods && t < nations + 0.02 && <div style={{ ...abs(mainBox), transform: `scale(${toRow > 0 ? 1 : cardScaleIn})`, opacity: clamp(goIn * 2.5), zIndex: 20 }}>
      <SetCard kind="main" box={{ x: 0, y: 0, w: mainBox.w, h: mainBox.h }} />
      {toRow < 0.02 && <div style={{ position: 'absolute', left: 0, top: 0, width: MAIN.w, height: MAIN.h, transform: `scale(${k})`, transformOrigin: '0 0' }}>
        <Brush r={CN_LINES[0]} prog={p(t, cn + 0.05, cn + 0.4)} color="rgba(214,190,255,0.55)" />
        <Brush r={CN_LINES[1]} prog={p(t, cn + 0.25, cn + 0.6)} color="rgba(214,190,255,0.55)" />
        <Brush r={CN_SIDE} prog={p(t, cn + 0.45, cn + 0.8)} color="rgba(214,190,255,0.55)" />
      </div>}
    </div>}
    {/* 卡上方一行字：国内拿的货 / 图全是中文（品牌：1688 不提） */}
    {t >= goods && toRow < 1 && (() => {
      const e = settle(t, goods + 0.15, 0.5), o = q(t, set - 0.1, set + 0.2), sw = p(t, cn + 0.2, cn + 0.5);
      return <div style={{ position: 'absolute', left: 0, right: 0, top: CARD_C.y - 112, height: 90, ...center, gap: 18, opacity: clamp(e * 3) * (1 - o),
        transform: `translateY(${(1 - clamp(e)) * 16}px)`, zIndex: 30 }}>
        <span style={{ ...textBase(56, 900), color: S.ink }}>国内拿的货，图<span style={{ color: sw > 0.5 ? S.accent : S.ink }}>全是中文</span></span>
      </div>;
    })()}

    {/* 主图、详情图、视频：一行三张 */}
    {t < nations && t >= detailSay && <DetailScroll at={detailSay} box={{ ...ROW(1), y: ROW(1).y + (1 - clamp(detailE)) * 70 }} style={{ opacity: clamp(detailE * 2.5) }} />}
    {t < nations && t >= video && <SetCard kind="video" box={{ ...ROW(2), y: ROW(2).y + (1 - clamp(videoE)) * 70 }} style={{ opacity: clamp(videoE * 2.5) }} />}
    <Caption t={t} at={mainSay - 0.2} out={nations - 0.1} cx={ROW(0).x + 180} y={ROW(0).y + 392} text="主图" />
    <Caption t={t} at={detailSay + 0.1} out={nations - 0.1} cx={ROW(1).x + 180} y={ROW(1).y + 392} text="详情图" />
    <Caption t={t} at={video + 0.15} out={nations - 0.1} cx={ROW(2).x + 180} y={ROW(2).y + 392} text="带货视频" />

    {/* 收成一叠 → 复制成 4 叠 */}
    {rowLayer}
    {t >= nations + 0.55 && STACKS.map((b, i) => {
      if (i === 0) {
        const f1 = q(t, flipAt, flipAt + 0.16), f2 = q(t, flipAt + 0.16, flipAt + 0.32);
        const sx = f1 < 1 ? 1 - f1 : f2;
        return <div key={i} style={{ position: 'absolute', inset: 0, transform: `scaleX(${Math.max(0.02, sx)})`, transformOrigin: `${b.x + b.w / 2}px 50%` }}>
          {f1 < 1 ? <Stack box={b} /> : <LocStack box={b} lang="us" />}
        </div>;
      }
      const e = quintic(t, copyAt(i), copyAt(i) + 0.5);
      if (e <= 0) return null;
      return <div key={i} style={{ position: 'absolute', inset: 0, opacity: clamp(e * 3) }}><LocStack box={between(STACKS[0], b, e)} lang={LANGS[i]} k={mix(0.4, 1, e)} /></div>;
    })}
    {COUNTRIES.map((c, i) => {
      const at = i === 0 ? nations + 0.75 : copyAt(i) + 0.3, e = settle(t, at, 0.45);
      return t >= at && <CountryLabel key={c} cx={STACKS[i].x + STACKS[i].w / 2} cy={STACK_TAG_Y} c={c} o={clamp(e * 3)} dy={(1 - clamp(e)) * 14} />;
    })}

    <Sfx name="woosh" at={0} volume={0.55} />
    {CUTS.slice(1).map((c, i) => <Sfx key={c} name="whoosh-short" at={c} volume={0.3} />)}
    <Sfx name="slide" at={SHRINK} volume={0.4} />
    <Sfx name="pop" at={worry + 0.05} volume={0.45} />
    <Sfx name="whoosh-short" at={clear} volume={0.4} />
    <Sfx name="pop" at={goods} volume={0.4} />
    <Sfx name="slide" at={set} volume={0.35} />
    <Sfx name="pop" at={detailSay} volume={0.35} />
    <Sfx name="pop" at={video} volume={0.35} />
    <Sfx name="whoosh-short" at={nations} volume={0.4} />
    {[1, 2, 3].map((i) => <Sfx key={i} name="pop" at={copyAt(i)} volume={0.3} />)}
  </Frame>;
}
