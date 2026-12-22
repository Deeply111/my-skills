// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S06 德语套图 + 淘宝长图：动作来自 T05b-BeforeNow / T06b-MythFlip（站点胶囊、划掉“重新贴链接/重新传图”）、T05a-SliderCompare（同一画面滑杆擦过看前后差别）、
// T08b-ReadmeScroll（长页跳到关键段落停下读，不慢滚）；画布浮起 / 沉下沿 S02 建立的同一组卡片。场景为本期重写。
// 观众要看懂的变化：同一对话追问德语，不重新贴链接传图 → 德语 4 张落进第二行 → 同一张卖点图英文变德语、灯不动 → 国内双十一出一张淘宝长图。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, wipe } from '../kit/theme';
import { Box, Frame, Sfx, abs, center, textBase, useT } from '../kit/ui';
import { Spotlight } from '../kit/ui';
import { BIG, Brush, DotCanvas, FloatCard, IMG, LinkIcon, RecWindow, fullView } from '../components/mt';
import { Caption } from './S05';
import { DE, EN, TB_CARD, img, rowBox, videoCardBox } from '../components/handoff';
import { View, viewAt } from '../components/episode-kit/ep';
import { cue, segSec } from '../lib/shell';

// —— 德语录屏（2560×1440） ——
const DE_LINE1: Box = { x: 58, y: 1188, w: 654, h: 40 };
const DE_LINE2: Box = { x: 58, y: 1240, w: 222, h: 40 };
const DE_ASK: Box = { x: 58, y: 1190, w: 478, h: 36 };       // 再帮我做一套德国站的，德语，同样4张
const DE_ROW = (i: number): Box => ({ x: 822 + i * 377.5, y: 592, w: 369.5, h: 368 });   // 12.6s 画布上德语四张（缩放 9%）
const V_FULL = fullView(BIG);
const V_IN: View = { fx: 450, fy: 1185, s: 2.0 };
// —— 淘宝指令（同一工作台布局） ——
const TB_LINE: Box = { x: 58, y: 1196, w: 462, h: 34 };      // 按淘宝的习惯，出一张中文的长图详情页
const TB_HABIT: Box = { x: 58, y: 1196, w: 160, h: 34 };     // 按淘宝的习惯
// v3：淘宝指令改在真实对话里看——rec-tb 3.0s 帧（st-tb-chat.jpg）左侧对话里已发出的用户气泡（实测）
const TB_BUBBLE: Box = { x: 240, y: 978, w: 502, h: 90 };
const TB_HABIT_C: Box = { x: 262, y: 1008, w: 157, h: 31 };   // 按淘宝的习惯
const TB_LONG_C: Box = { x: 520, y: 1008, w: 198, h: 31 };    // 中文的长图详情页

// —— 卖点图（2048 源像素） ——
const DE_TITLE: Box = { x: 284, y: 125, w: 1488, h: 210 };
const LAMP: Box = { x: 500, y: 500, w: 1130, h: 1240 };
const SL: Box = { x: 960 - 310, y: 150, w: 620, h: 620 };   // 滑杆对比框
// —— 淘宝长图阅读窗 ——
const TBV: Box = { x: 960 - 330, y: 110, w: 660, h: 760 };
const TB_STOPS = [0, 0.36, 0.7];                             // 跳读三处（占长图高度比例）：首屏、小巧身材、详细参数 / 安心选购

export function S06() {
  const t = useT();
  const c = (n: number) => cue('S06', n);
  const tUS = c(0), tMore = c(1), tSame = c(2), tAsk = c(3), tNo = c(4), tSee = c(5), tTogether = c(6), tDE = c(7), tLamp = c(8), tCN = c(9), tTB = c(10), tLong = c(11);
  const END = segSec('S06');

  // ===== 站点胶囊 =====
  const rowCx = rowBox(0, 0, 1).x + (4 * 300 + 3 * 30) / 2;
  const SITES = ['美国站', '德国站', '法国站', '日本站'];
  const FLAGS = ['🇺🇸', '🇩🇪', '🇫🇷', '🇯🇵'];
  const siteAt = [tUS + 0.25, tMore + 0.15, tMore + 0.35, tMore + 0.55];
  const siteOut = tSame + 0.1;

  // ===== 德语录屏 =====
  const recIn = settle(t, tSame - 0.1, 0.6);
  const recOutAt = tSee + 0.15;
  const recOut = quintic(t, recOutAt, recOutAt + 0.6);
  const pullOut = tNo + 2.0;                                  // 拉远看德语四张出现
  const recView = viewAt(t, V_FULL, [{ t: tSame + 0.5, to: V_IN }, { t: pullOut, to: V_FULL }]);
  const typed = p(t, tAsk + 0.05, tAsk + 0.8);
  const askBrush = p(t, tAsk + 1.0, tAsk + 1.6);
  const vidFrom = 12.1 - pullOut;                             // 拉远同时播 12.1s 起：12.5s 德语四张出现

  // ===== 德语四张落进第二行 =====
  const land = quintic(t, recOutAt + 0.05, recOutAt + 0.7);
  const deFrom = (i: number): Box => {
    const r = DE_ROW(i);
    return { x: BIG.x + BIG.w / 2 + (r.x - V_FULL.fx) * V_FULL.s, y: BIG.y + BIG.h / 2 + (r.y - V_FULL.fy) * V_FULL.s, w: r.w * V_FULL.s, h: r.h * V_FULL.s };
  };
  const lerp = (a: Box, b: Box, k: number): Box => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), w: mix(a.w, b.w, k), h: mix(a.h, b.h, k) });

  // ===== 滑杆对比：两张卖点图飞到中央同一位置 =====
  const goUS = quintic(t, tSee + 1.05, tSee + 1.65);
  const goDE = quintic(t, tTogether - 0.05, tTogether + 0.5);
  const home = quintic(t, tCN - 0.35, tCN + 0.25);
  const cmpOn = Math.max(goUS, goDE) * (1 - home);
  const sliderIn = p(t, tTogether + 0.4, tTogether + 0.7) * (1 - q(t, tCN - 0.45, tCN - 0.3));
  const toHalf = q(t, tTogether + 0.45, tTogether + 1.1);
  const sweep = wipe(t, tDE + 0.05, tDE + 0.95);
  const backHalf = q(t, tLamp - 0.05, tLamp + 0.6);
  const s = mix(mix(mix(1, 0.5, toHalf), 0.03, sweep), 0.5, backHalf);   // 线位置（0 左 – 1 右），左边是英文
  const lineX = SL.w * s;
  const lampSpot = p(t, tLamp + 0.6, tLamp + 0.9) * (1 - q(t, tCN - 0.55, tCN - 0.35));

  // ===== 淘宝 =====
  const tbWin = { at: tTB - 0.35, out: tLong + 0.3 };
  const tbWinIn = settle(t, tbWin.at, 0.5);
  const tbWinOut = quintic(t, tbWin.out, tbWin.out + 0.55);
  const tbView = viewAt(t, { fx: 640, fy: 860, s: 1.45 }, [{ t: tbWin.at + 0.1, to: { fx: 455, fy: 1000, s: 2.0 }, dur: 0.6 }]);
  const tbUp = quintic(t, tLong + 0.35, tLong + 0.95);
  const tbDown = quintic(t, END - 1.0, END - 0.4);
  const tbOpen = tbUp * (1 - tbDown);
  const stopAt = [tLong + 0.95, tLong + 1.75, tLong + 2.45];
  let scrollK = TB_STOPS[0];
  stopAt.forEach((a, i) => { if (i > 0) scrollK = mix(scrollK, TB_STOPS[i], quintic(t, a, a + 0.5)); });
  const tbBox = lerp(TB_CARD, TBV, tbOpen);
  const tbIn = settle(t, tLong + 0.05, 0.5);
  const tbVisible = t >= tLong + 0.05;

  // 背景卡沉下：比较或读长图时
  const sinkOthers = Math.max(cmpOn, tbOpen) * 0.85;

  // —— 卡片 ——
  const enBox = (i: number) => {
    const b = rowBox(0, i, 1);
    if (i !== 1) return b;
    return lerp(lerp(b, SL, goUS), b, home);
  };
  const deBox = (i: number) => {
    const b = rowBox(1, i, 1);
    const start = lerp(deFrom(i), b, land);
    if (i !== 1) return start;
    return lerp(lerp(start, SL, goDE), b, home);
  };
  const showDE = t >= recOutAt;
  const brandOn = 1 - p(t, tSame - 0.1, tSame + 0.25) * (1 - p(t, recOutAt + 0.2, recOutAt + 0.5));

  // 滑杆：英文卡在上，按线位置裁出左边；两张都到中央后才画成对比
  const slider = cmpOn > 0.98 && <div style={{ ...abs(SL), borderRadius: 26, overflow: 'hidden', boxShadow: '0 44px 70px rgba(0,0,0,0.26)', zIndex: 60 }}>
    <Img src={staticFile(img(DE[1]))} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
    <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${SL.w - lineX}px 0 0)` }}>
      <Img src={staticFile(img(EN[1]))} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
    </div>
    <div style={{ position: 'absolute', left: 0, top: 0, width: IMG, height: IMG, transform: `scale(${SL.w / IMG})`, transformOrigin: '0 0' }}>
      <Brush r={DE_TITLE} prog={p(t, tDE + 0.95, tDE + 1.45) * (1 - q(t, tLamp - 0.1, tLamp + 0.2))} color="rgba(214,190,255,0.5)" pad={10} />
      <Spotlight rects={[LAMP]} amount={lampSpot} dim={0.5} pad={20} radius={160} feather={40} />
    </div>
    <div style={{ position: 'absolute', left: lineX - 3, top: 0, width: 6, height: SL.h, background: '#fff', boxShadow: S.shadow, opacity: sliderIn }} />
    <div style={{ position: 'absolute', left: lineX - 28, top: SL.h / 2 - 46, width: 56, height: 92, borderRadius: 28, background: '#fff', boxShadow: S.shadow, ...center, gap: 9, opacity: sliderIn }}>
      <span style={{ width: 5, height: 32, borderRadius: 3, background: S.ink }} /><span style={{ width: 5, height: 32, borderRadius: 3, background: S.ink }} />
    </div>
    {/* 两侧角字：哪边露得够多显示哪边（v3 不套胶囊，白字压底部渐暗） */}
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 130, background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,0.45))', opacity: sliderIn }} />
    <span style={{ position: 'absolute', left: 28, bottom: 22, ...textBase(38, 900), color: '#fff', opacity: sliderIn * clamp((s - 0.18) / 0.12) }}>英文版</span>
    <span style={{ position: 'absolute', right: 28, bottom: 22, ...textBase(38, 900), color: '#fff', opacity: sliderIn * clamp((0.82 - s) / 0.12) }}>德语版</span>
  </div>;

  // 淘宝长图卡（阅读窗）
  const tbCard = tbVisible && <div style={{ ...abs(tbBox), borderRadius: mix(16, 26, tbOpen), overflow: 'hidden', background: '#fff', zIndex: 65,
    boxShadow: `0 ${mix(10, 44, tbOpen)}px ${mix(22, 70, tbOpen)}px rgba(0,0,0,${mix(0.12, 0.26, tbOpen)})`,
    opacity: clamp(tbIn * 2.5), transform: `translateY(${(1 - clamp(tbIn)) * 60}px)` }}>
    <Img src={staticFile('media/tb-long.jpg')} style={{ position: 'absolute', left: 0, top: -scrollK * tbBox.w * 3 * tbOpen, width: tbBox.w, height: tbBox.w * 3, maxWidth: 'none' }} />
  </div>;

  return <Frame brand={false}>
    <DotCanvas />
    {EN.map((k, i) => (i === 1 && cmpOn > 0.98) ? null :
      <FloatCard key={k} src={img(k)} box={enBox(i)} lift={i === 1 ? Math.max(goUS * (1 - home), 0) : -sinkOthers} style={{ zIndex: i === 1 ? 50 : 10 }} />)}
    {showDE && DE.map((k, i) => (i === 1 && cmpOn > 0.98) ? null :
      <FloatCard key={k} src={img(k)} box={deBox(i)} lift={i === 1 ? Math.max(goDE * (1 - home), 1 - land) : (land < 1 ? 1 - land : -sinkOthers)} style={{ zIndex: i === 1 ? 52 : 12 }} />)}
    {slider}
    {tbCard}

    {/* 站点：第一行英文套图左上标“美国站 ✓”；下面空着的一行出三个虚线空位（德国 / 法国 / 日本），表示还没做（v3 不用胶囊） */}
    <SiteHead t={t} at={siteAt[0]} out={siteOut} x={rowBox(0, 0, 1).x} y={150} />
    {[1, 2, 3].map((i) => <EmptySlot key={i} t={t} at={siteAt[i]} out={siteOut} i={i - 1} name={SITES[i]} flag={FLAGS[i]} />)}

    {/* 滑杆对比的说明 */}
    <Caption t={t} at={tSee + 1.2} out={tCN - 0.35} x={960} y={SL.y - 56} text="同一张卖点图" size={40} z={70} />
    {/* v4：说明挪到滑杆右侧的空画布上（原来压在沉下的卡片上看不清），不用紫字紫线 */}
    <Caption t={t} at={tDE + 0.9} out={tLamp - 0.05} x={1420} y={SL.y + SL.h / 2} text="标题和文案换成德语" keyWord="德语" size={48} z={70} align="left" />
    <Caption t={t} at={tLamp + 0.65} out={tCN - 0.35} x={1420} y={SL.y + SL.h / 2} text="灯一点没动" keyWord="没动" size={48} z={70} align="left" />

    {/* 国内双十一：右侧空卡位写一行字；淘宝指令在真实对话里看——录屏窗浮起推近左侧已发出的气泡，刷亮关键词 */}
    <Caption t={t} at={tCN + 0.3} out={tLong + 0.1} x={videoCardBox().x + videoCardBox().w / 2} y={430} text="国内双十一" keyWord="双十一" z={70} />
    {t >= tbWin.at && tbWinOut < 1 && <div style={{ position: 'absolute', inset: 0, zIndex: 80,
      transform: `translateY(${(1 - clamp(tbWinIn)) * 900 + tbWinOut * tbWinOut * 900}px) scale(${mix(1, 0.94, tbWinOut)})`, transformOrigin: '960px 600px' }}>
      <RecWindow src="" still="media/st-tb-chat.jpg" view={tbView}>
        <Spotlight rects={[TB_BUBBLE]} amount={p(t, tbWin.at + 0.45, tbWin.at + 0.75)} dim={0.35} pad={6} radius={26} feather={10} />
        <Brush r={TB_HABIT_C} prog={p(t, tTB + 0.2, tTB + 0.6)} pad={4} />
        <Brush r={TB_LONG_C} prog={p(t, tLong + 0.05, tLong + 0.45)} pad={4} />
      </RecWindow>
    </div>}

    {/* 德语录屏窗：从下浮起盖住画布，追问后拉远看四张出来，再沉下 */}
    {t >= tSame - 0.1 && recOut < 1 && <div style={{ position: 'absolute', inset: 0, zIndex: 80,
      transform: `translateY(${(1 - clamp(recIn)) * 900 + recOut * recOut * 900}px) scale(${mix(1, 0.94, recOut)})`, transformOrigin: '960px 600px' }}>
      <RecWindow key={t < pullOut ? 'still' : 'vid'} src="media/rec-de.mp4" from={vidFrom} still={t < pullOut ? (typed > 0 ? 'media/st-de-text.jpg' : 'media/st-de-empty.jpg') : undefined} view={recView}>
        {t < pullOut && typed > 0 && <>
          <div style={{ position: 'absolute', left: DE_LINE1.x + DE_LINE1.w * typed - 4, top: DE_LINE1.y - 6, width: DE_LINE1.w * (1 - typed) + 60, height: DE_LINE1.h + 12, background: '#fff' }} />
          <div style={{ position: 'absolute', left: DE_LINE2.x + DE_LINE2.w * clamp(typed * 2 - 1) - 4, top: DE_LINE2.y - 6, width: DE_LINE2.w * (1 - clamp(typed * 2 - 1)) + 60, height: DE_LINE2.h + 12, background: '#fff' }} />
          <Brush r={DE_ASK} prog={askBrush} pad={4} />
          <Brush r={{ x: DE_ASK.x + DE_ASK.w + 10, y: DE_ASK.y, w: DE_LINE1.w - DE_ASK.w - 10, h: DE_ASK.h }} prog={p(t, tAsk + 2.0, tAsk + 2.4)} color="rgba(133,84,232,0.14)" pad={4} />
          <Brush r={{ x: DE_LINE2.x, y: DE_LINE2.y + 2, w: DE_LINE2.w, h: DE_ASK.h }} prog={p(t, tAsk + 2.4, tAsk + 2.7)} color="rgba(133,84,232,0.14)" pad={4} />
        </>}
      </RecWindow>
    </div>}
    {/* 不用重新贴链接、不用重新传图 */}
    <NoTile t={t} at={tNo + 0.1} strike={tNo + 0.55} out={pullOut} cx={1700} cy={420} label="重新贴链接" icon="link" />
    <NoTile t={t} at={tNo + 1.2} strike={tNo + 1.65} out={pullOut} cx={1700} cy={690} label="重新传图" icon="image" />

    {brandOn > 0.01 && <Img src={staticFile('brand/light.png')} style={{ position: 'absolute', left: 1549.5, top: 36, width: 345.5, height: 85, objectFit: 'contain', zIndex: 900, opacity: brandOn }} />}

    {siteAt.map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.3} />)}
    <Sfx name="woosh" at={tSame - 0.1} volume={0.45} />
    <Sfx name="typing" at={tAsk + 0.05} volume={0.35} duration={45} />
    <Sfx name="slide" at={tNo + 0.55} volume={0.35} />
    <Sfx name="slide" at={tNo + 1.65} volume={0.35} />
    <Sfx name="woosh" at={recOutAt} volume={0.45} />
    <Sfx name="whoosh-short" at={tSee + 1.05} volume={0.35} />
    <Sfx name="slide" at={tTogether + 0.45} volume={0.4} />
    <Sfx name="slide" at={tDE + 0.05} volume={0.4} />
    <Sfx name="slide" at={tLamp - 0.05} volume={0.35} />
    <Sfx name="whoosh-short" at={tCN - 0.35} volume={0.3} />
    <Sfx name="pop" at={tCN + 0.3} volume={0.3} />
    <Sfx name="woosh" at={tbWin.at} volume={0.35} />
    <Sfx name="whoosh-short" at={tLong + 0.35} volume={0.35} />
    <Sfx name="whoosh-short" at={stopAt[1]} volume={0.25} />
    <Sfx name="whoosh-short" at={stopAt[2]} volume={0.25} />
    <Sfx name="whoosh-short" at={END - 1.0} volume={0.3} />
  </Frame>;
}

// ---------- v3 本地件 ----------
/** 第一行英文套图左上：国旗 + 美国站 + 紫色对勾圈（不套胶囊） */
function SiteHead({ t, at, out, x, y }: { t: number; at: number; out: number; x: number; y: number }) {
  const e = settle(t, at, 0.5), o = q(t, out, out + 0.3);
  if (t < at || o >= 1) return null;
  const ck = p(t, at + 0.25, at + 0.55);
  return <div style={{ position: 'absolute', left: x, top: y - 32, height: 64, display: 'flex', alignItems: 'center', gap: 16, zIndex: 40,
    opacity: clamp(e * 3) * (1 - o), transform: `translateY(${(1 - clamp(e)) * 14}px)` }}>
    <span style={{ fontSize: 60, lineHeight: 1 }}>🇺🇸</span>
    <span style={{ ...textBase(46, 900), color: S.ink }}>美国站</span>
    <svg width={50} height={50} viewBox="0 0 50 50" style={{ transform: `scale(${mix(0.5, 1, ck)})`, opacity: ck }}>
      <circle cx={25} cy={25} r={23} fill={S.accent} />
      <path d="M14 26 L22 33 L36 17" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={34} strokeDashoffset={34 * (1 - ck)} />
    </svg>
  </div>;
}
/** 第二行三个虚线空位：国旗 + 站名，表示这几国的套图还空着 */
function EmptySlot({ t, at, out, i, name, flag }: { t: number; at: number; out: number; i: number; name: string; flag: string }) {
  const e = settle(t, at, 0.55), o = q(t, out, out + 0.3);
  if (t < at || o >= 1) return null;
  const r0 = rowBox(1, 0, 1), W = (4 * 300 + 3 * 30 - 2 * 30) / 3;
  return <div style={{ position: 'absolute', left: r0.x + i * (W + 30), top: r0.y, width: W, height: r0.h, borderRadius: 22, border: '4px dashed #c4c7ce',
    background: 'rgba(255,255,255,0.55)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, zIndex: 30,
    opacity: clamp(e * 3) * (1 - o), transform: `translateY(${(1 - clamp(e)) * 40}px) scale(${mix(0.92, 1, clamp(e))})` }}>
    <span style={{ fontSize: 110, lineHeight: 1 }}>{flag}</span>
    <span style={{ ...textBase(48, 900), color: S.ink }}>{name}</span>
  </div>;
}
/** 不用再做的事：白圆角方块里一个图标，被一道紫色斜线划掉，下面一行字（替代划掉的胶囊） */
function NoTile({ t, at, strike, out, cx, cy, label, icon }: { t: number; at: number; strike: number; out: number; cx: number; cy: number; label: string; icon: 'link' | 'image' }) {
  const e = settle(t, at, 0.5), o = q(t, out, out + 0.3);
  if (t < at || o >= 1) return null;
  const sk = p(t, strike, strike + 0.3), W = 300, H = 236;
  return <div style={{ position: 'absolute', left: cx - W / 2, top: cy - H / 2, width: W, height: H, borderRadius: 36, background: '#fff', boxShadow: '0 22px 44px rgba(0,0,0,0.22)', zIndex: 95,
    opacity: clamp(e * 3) * (1 - o), transform: `translateY(${(1 - clamp(e)) * 24}px) scale(${mix(0.85, 1, clamp(e))})` }}>
    <div style={{ position: 'absolute', left: W / 2 - 50, top: 34, width: 100, height: 100, ...center, opacity: mix(1, 0.35, sk) }}>
      {icon === 'link' ? <LinkIcon size={84} color={S.ink} /> :
        <svg width={88} height={88} viewBox="0 0 24 24"><rect x="2.5" y="4" width="19" height="16" rx="3" stroke={S.ink} strokeWidth="2" fill="none" />
          <circle cx="8.5" cy="9.5" r="2" fill={S.ink} /><path d="M4 18 L10 12.5 L14 16 L17 13.5 L21 17" stroke={S.ink} strokeWidth="2" fill="none" strokeLinejoin="round" /></svg>}
    </div>
    <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0 }}>
      <line x1={W / 2 - 62} y1={22} x2={W / 2 - 62 + 124 * sk} y2={22 + 124 * sk} stroke="#fff" strokeWidth={18} strokeLinecap="round" opacity={sk > 0 ? 1 : 0} />
      <line x1={W / 2 - 62} y1={22} x2={W / 2 - 62 + 124 * sk} y2={22 + 124 * sk} stroke={S.ink} strokeWidth={9} strokeLinecap="round" opacity={sk > 0 ? 1 : 0} />
    </svg>
    <div style={{ position: 'absolute', left: 0, top: 158, width: W, textAlign: 'center' }}>
      <span style={{ ...textBase(38, 900), color: S.ink }}>不用{label}</span>
    </div>
  </div>;
}
