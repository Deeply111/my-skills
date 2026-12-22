// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S03 为什么一条链接就够：动作来自 T08d-RegionMarks（一张界面几个区域按顺序被标出）、T13b-MetaphorMorph（抽象的东西变成生活里的东西）；场景为本期重写。
// 观众要看懂的变化：商品页里图片、标题、参数、卖点都有 → 缺的只是当地语言 → 链接就像甩给一个懂跨境的设计师的一句话。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, Frame, Sfx, Spotlight, center, textBase, useT } from '../kit/ui';
import { BlackPill, Shot, View, viewAt } from '../components/episode-kit/ep';
import { BIG, Brush, ChatBubble, DotCanvas, LinkChip, Redact, Tag } from '../components/mt';
import { BUBBLE, COUNTRIES, TIMER } from '../components/handoff';
import { Flag } from './S01';
import { TimerDisc, TimerLine } from './S02';

// 1688 录屏 4K 静帧（3840×2160）：0.5s 页面顶部、3s 商品属性、16s 详情“轻轻一拍 开启灯光”
const PAGE = 'media/1688-page.jpg', PARAMS = 'media/1688-t3.jpg', SELL = 'media/1688-t164.jpg';
const W = 3840, H = 2160;
const FULL: View = { fx: W / 2, fy: H / 2, s: BIG.w / W };
const R = {
  gallery: { x: 45, y: 560, w: 1820, h: 1330 },
  title: { x: 1955, y: 240, w: 1640, h: 90 },
  params: { x: 40, y: 470, w: 1830, h: 1000 },
  sell: { x: 130, y: 150, w: 1670, h: 1960 },
  cn1: { x: 296, y: 1064, w: 390, h: 110 },
  cn2: { x: 296, y: 1190, w: 390, h: 110 },
};

export function S03() {
  const t = useT();
  const pageAt = 1.5, galleryAt = 3.35, titleAt = 4.05, paramsAt = 4.75, sellAt = 5.55, cnAt = 6.5, langAt = 7.2, styleAt = 8.6;
  const metaAt = 9.7, designerAt = 10.55, linkAt = 11.6, bubbleAt = 13.5, typeA = 13.75, typeB = 15.6, clearAt = 15.9;

  // —— 开头：计时圆盘 + 大字退场（v4：原美图名片已删），问题胶囊接在中间 ——
  const markOut = quintic(t, 0, 0.5);
  const frost = 1 - q(t, pageAt - 0.2, pageAt + 0.25);

  // —— 页面窗：从下浮起；三张静帧按“滚动”换页（新页自下顶上来，0.4s） ——
  const winIn = settle(t, pageAt, 0.6);
  const winOut = quintic(t, metaAt, metaAt + 0.6);
  const swap = (at: number) => quintic(t, at, at + 0.4);
  const s1 = swap(paramsAt - 0.35), s2 = swap(sellAt - 0.35);
  const cam = viewAt(t, FULL, [{ t: cnAt, to: { fx: 1254, fy: 1080, s: 0.75 } }]);
  const spot = (a: number, b: number) => p(t, a, a + 0.3) * (1 - q(t, b, b + 0.25));
  const pageLayer = (src: string, offset: number, view: View, children?: React.ReactNode) =>
    <div style={{ position: 'absolute', inset: 0, transform: `translateY(${offset}px)` }}>
      <Shot src={src} w={W} h={H} box={{ x: 0, y: 0, w: BIG.w, h: BIG.h }} view={view} radius={0} shadow="none">{children}</Shot>
    </div>;

  // —— 比喻段：设计师名片 + 链接 → 聊天气泡 ——
  const designer = settle(t, designerAt, 0.55);
  const designerOut = quintic(t, clearAt, clearAt + 0.5);
  const link = settle(t, linkAt, 0.5);
  const toBubble = quintic(t, bubbleAt - 0.2, bubbleAt + 0.4);

  return <Frame brand={!(t > pageAt + 0.4 && t < metaAt)}>
    {/* 承接 S02：画布 + 白磨砂 */}
    {frost > 0 && <DotCanvas style={{ opacity: frost }} />}
    {frost > 0 && <div style={{ position: 'absolute', inset: 0, background: `rgba(250,250,252,${0.6 * frost})`, backdropFilter: `blur(${18 * frost}px)`, WebkitBackdropFilter: `blur(${18 * frost}px)` }} />}
    {markOut < 1 && <div style={{ position: 'absolute', inset: 0, transform: `translate(${-560 * markOut}px, ${-300 * markOut}px) scale(${mix(1, 0.4, markOut)})`, transformOrigin: `${TIMER.cx}px ${TIMER.cy}px`, opacity: 1 - markOut, zIndex: 90 }}>
      <TimerDisc t={9} at={0} ring={1} />
    </div>}
    {markOut < 1 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${markOut * 120}px)`, opacity: 1 - markOut, zIndex: 91 }}>
      <TimerLine t={9} at={0} />
    </div>}
    <BlackPill t={t} cx={960} cy={mix(470, 120, quintic(t, pageAt - 0.1, pageAt + 0.4))} text="为什么一条链接就够？" keyWord="一条链接" size={mix(80, 52, quintic(t, pageAt - 0.1, pageAt + 0.4))}
      at={0.12} out={pageAt + 0.2} style={{ zIndex: 92 }} />

    {/* 1688 商品页窗 */}
    {t >= pageAt && winOut < 1 && <div style={{ position: 'absolute', left: BIG.x, top: BIG.y, width: BIG.w, height: BIG.h, borderRadius: 24, overflow: 'hidden', background: '#fff',
      boxShadow: '0 32px 50px #0002', transform: `translateY(${(1 - clamp(winIn)) * 700 + winOut * 1100}px) scale(${mix(0.94, 1, clamp(winIn)) * mix(1, 0.9, winOut)})`, zIndex: 20 }}>
      {s1 < 1 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-s1 * BIG.h}px)` }}>
        <Shot src={PAGE} w={W} h={H} box={{ x: 0, y: 0, w: BIG.w, h: BIG.h }} view={FULL} radius={0} shadow="none">
          <Redact r={{ x: 70, y: 18, w: 250, h: 112 }} radius={18} />
          <Spotlight rects={[R.gallery]} amount={spot(galleryAt, titleAt)} pad={20} radius={36} feather={18} />
          <Spotlight rects={[R.title]} amount={spot(titleAt, paramsAt - 0.35)} pad={24} radius={30} feather={18} />
        </Shot>
      </div>}
      {s1 > 0 && s2 < 1 && pageLayer(PARAMS, (1 - s1) * BIG.h - s2 * BIG.h, FULL, <Spotlight rects={[R.params]} amount={spot(paramsAt, sellAt - 0.35)} pad={20} radius={36} feather={18} />)}
      {s2 > 0 && pageLayer(SELL, (1 - s2) * BIG.h, cam, <>
        <Spotlight rects={[R.sell]} amount={spot(sellAt, metaAt)} pad={20} radius={40} feather={18} />
        <Brush r={R.cn1} prog={p(t, cnAt + 0.5, cnAt + 0.85)} color="rgba(133,84,232,0.42)" pad={10} />
        <Brush r={R.cn2} prog={p(t, cnAt + 0.7, cnAt + 1.05)} color="rgba(133,84,232,0.42)" pad={10} />
      </>)}
    </div>}
    {/* 四处标签：贴在被标出的区域旁边（屏幕坐标） */}
    {winOut < 0.2 && <>
      <Tag t={t} at={galleryAt + 0.1} out={paramsAt - 0.4} x={BIG.x + (R.gallery.x + R.gallery.w) * FULL.s + 30} y={BIG.y + 700 * FULL.s} anchor="left" text="图片" size={48} />
      <Tag t={t} at={titleAt + 0.1} out={paramsAt - 0.4} x={BIG.x + (R.title.x + R.title.w / 2) * FULL.s} y={BIG.y + 470 * FULL.s} text="标题" size={48} />
      <Tag t={t} at={paramsAt + 0.1} out={sellAt - 0.4} x={BIG.x + (R.params.x + R.params.w) * FULL.s + 40} y={BIG.y + 900 * FULL.s} anchor="left" text="参数" size={48} />
      <Tag t={t} at={sellAt + 0.1} out={cnAt} x={BIG.x + (R.sell.x + R.sell.w) * FULL.s + 40} y={BIG.y + 1150 * FULL.s} anchor="left" text="卖点" size={48} />
      {/* 缺的：当地语言、当地习惯 */}
      <Tag t={t} at={cnAt + 0.4} out={metaAt} x={1410} y={420} anchor="left" text="全是中文" keyWord="中文" size={52} />
      <Tag t={t} at={langAt} out={metaAt} x={1410} y={550} anchor="left" text="English · 美国站" dark={false} size={44} />
      <Tag t={t} at={langAt + 0.25} out={metaAt} x={1410} y={660} anchor="left" text="Deutsch · 德国站" dark={false} size={44} />
      <Tag t={t} at={styleAt} out={metaAt} x={1410} y={770} anchor="left" text="当地人习惯的样子" keyWord="习惯" size={44} />
    </>}

    {/* 比喻：懂跨境的设计师 */}
    {t >= designerAt && designerOut < 1 && (() => {
      // v3（Fred：名片排版有问题，第二行溢出白卡）：卡宽按内容算；第二行改成四面国旗 + 站名
      const title = '懂跨境的设计师', ts = 60, ns = 28, fw = 36;
      const rowW = COUNTRIES.reduce((w, c) => w + fw + 10 + textWidth(c, ns), 0) + 3 * 24;
      const textW = Math.max(textWidth(title, ts), rowW);
      const W = 44 + 140 + 36 + textW + 52, Hc = 236;
      return <div style={{ position: 'absolute', left: 960 - W / 2, top: 192 + (1 - clamp(designer)) * 40 - designerOut * 60, width: W, height: Hc, borderRadius: 44,
        background: '#fff', boxShadow: '0 24px 48px rgba(0,0,0,0.14)', display: 'flex', alignItems: 'center', gap: 36, paddingLeft: 44, opacity: clamp(designer * 3) * (1 - designerOut), zIndex: 30 }}>
        <div style={{ width: 140, height: 140, borderRadius: 70, background: S.dark, ...center, flex: 'none' }}>
          <svg width={78} height={78} viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-.5-.2-.8-.5-1.2-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6h1.9A4.8 4.8 0 0 0 21 11.7C21 6.9 17 3 12 3Z" fill="#fff" />
            <circle cx="7.5" cy="11.5" r="1.4" fill={S.accent} /><circle cx="10" cy="7.5" r="1.4" fill="#ff6a00" /><circle cx="14.5" cy="7.5" r="1.4" fill="#29c5f6" /><circle cx="17" cy="11" r="1.4" fill="#a3e635" /></svg>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: textW, flex: 'none' }}>
          <span style={{ ...textBase(ts, 900), color: S.ink, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{title}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            {COUNTRIES.map((c, i) => { const e = settle(t, designerAt + 0.25 + i * 0.1, 0.4);
              return <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 10, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 10}px)` }}>
                <Flag c={c} w={fw} /><span style={{ ...textBase(ns, 700), color: S.muted, whiteSpace: 'nowrap' }}>{c}</span>
              </div>; })}
          </div>
        </div>
      </div>;
    })()}
    {/* 链接：先在左下落定，再收进气泡里的小卡 */}
    {t >= linkAt && toBubble < 1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(link * 3) * (1 - clamp((toBubble - 0.6) / 0.4)),
      transform: `translate(${mix(0, BUBBLE.x + 75 - 960, toBubble)}px, ${mix(0, BUBBLE.y + 75 - 560, toBubble)}px) scale(${mix(1, 0.25, toBubble)})`, transformOrigin: '960px 560px', zIndex: 31 }}>
      <LinkChip cx={960} cy={560} size={40} />
    </div>}
    {t >= bubbleAt - 0.05 && <ChatBubble box={BUBBLE} prog={settle(t, bubbleAt - 0.05, 0.45)} textProg={p(t, typeA, typeB)} style={{ zIndex: 32 }} />}

    <Sfx name="whoosh-short" at={0.05} volume={0.35} />
    <Sfx name="whoosh-short" at={pageAt} volume={0.45} />
    <Sfx name="pop" at={galleryAt} volume={0.35} />
    <Sfx name="pop" at={titleAt} volume={0.35} />
    <Sfx name="slide" at={paramsAt - 0.35} volume={0.35} />
    <Sfx name="slide" at={sellAt - 0.35} volume={0.35} />
    <Sfx name="pop" at={langAt} volume={0.35} />
    <Sfx name="woosh" at={metaAt} volume={0.45} />
    <Sfx name="pop" at={designerAt} volume={0.4} />
    <Sfx name="pop" at={linkAt} volume={0.35} />
    <Sfx name="typing" at={typeA} volume={0.35} duration={110} />
  </Frame>;
}
