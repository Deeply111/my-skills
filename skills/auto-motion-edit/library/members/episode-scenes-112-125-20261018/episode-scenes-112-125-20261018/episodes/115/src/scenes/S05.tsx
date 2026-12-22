// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S05 英文套图：动作来自 T09d2-TaskRunStatus（任务发出后步骤按口播依次完成）、T09n-WaitSkip（等待用时间胶囊快进跳过）、
// T11d-AlternateFocus（画布上一张浮起讲、其余沉下，轮流）、T09o-ZoomLens（圆形放大镜看细节）；场景为本期重写。
// 观众要看懂的变化：读取商品 → 商品图设计师接手 → 1 分钟出一整套 → 四张图各管什么 → 灯和 1688 原图是同一盏。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, Frame, Sfx, abs, center, textBase, useT } from '../kit/ui';
import { Spotlight } from '../kit/ui';
import { BIG, Brush, CANVAS_BG, DotCanvas, FloatCard, IMG, RecWindow, Redact, fullView } from '../components/mt';
import { EN, img, rowBox } from '../components/handoff';
import { View, viewAt } from '../components/episode-kit/ep';
import { cue, segSec } from '../lib/shell';
import { S04_CURSOR, S04_END_VIEW, S04_STILL } from './S04';
import { Cursor } from '../kit/ui';

// —— 工作台录屏（2560×1440） ——
const READ: Box = { x: 40, y: 566, w: 330, h: 42 };          // 读取电商商品全流程编排技能
const HANDOFF: Box = { x: 270, y: 644, w: 246, h: 48 };      // @商品图设计师 接手任务
const DESIGNER: Box = { x: 50, y: 730, w: 690, h: 150 };     // 商品图设计师卡片
const GEN: Box = { x: 70, y: 862, w: 646, h: 56 };           // 正为你生成4张图片，预计需要1分钟
const ROW_REC = (i: number): Box => ({ x: 803 + i * 396.7, y: 339, w: 389, h: 389 });   // 24.1s 起画布上四张停稳的位置（缩放 10%）
// v3：录屏 22.7–24.1s 画布在被拖动，四张图整体平移；逐帧实测右缘 / 上缘相对停稳位置的偏移（rec 秒, dx, dy），蒙版跟着走
const PAN: [number, number, number][] = [[22.7, 38, 35], [22.733, 6, 52], [22.767, -34, 70], [22.8, -44, 75], [23.167, -44, 75], [23.2, -42, 73], [23.233, -38, 69],
  [23.267, -34, 65], [23.3, -28, 59], [23.333, -2, 42], [23.367, 18, 30], [23.4, 18, 30], [23.433, 38, 12], [23.467, 50, -4], [23.5, 64, -18], [23.533, 70, -27],
  [23.567, 74, -52], [23.6, 74, -58], [23.633, 74, -62], [23.667, 78, -64], [23.7, 78, -64], [23.733, 74, -62], [23.767, 70, -62], [23.8, 68, -62], [23.833, 66, -62],
  [23.867, 62, -62], [23.9, 48, -52], [23.933, 40, -44], [23.967, 30, -35], [24.0, 12, -17], [24.033, 5, -8], [24.067, -1, -4], [24.1, 0, 0]];
const panAt = (rt: number) => {
  if (rt <= PAN[0][0]) return { dx: PAN[0][1], dy: PAN[0][2] };
  for (let i = 1; i < PAN.length; i++) if (rt <= PAN[i][0]) {
    const [a, ax, ay] = PAN[i - 1], [b, bx, by] = PAN[i]; const k = (rt - a) / (b - a);
    return { dx: mix(ax, bx, k), dy: mix(ay, by, k) };
  }
  return { dx: 0, dy: 0 };
};
/** v4：首帧（S04 末态 st-en-paste.jpg）输入框里的 1688 网址，打码“1688”和商品号中段（源像素实测；S04 末态须用同一组） */
export const URL_MASKS_EN: Box[] = [{ x: 480, y: 398, w: 106, h: 44 }, { x: 768, y: 398, w: 142, h: 44 }];   // 盖住 1688、商品号中段（只露 7390 和 7848）
const V_FULL = fullView(BIG);
const V_CHAT: View = { fx: 560, fy: 640, s: 1.55 };

// —— 生成图（2048 源像素）里的要点 ——
const SELL_TITLE: Box = { x: 330, y: 150, w: 1390, h: 240 };     // Tap to Control
const SELL_TAP: Box = { x: 1160, y: 330, w: 820, h: 620 };       // 手指拍灯
const SELL_SUB: Box = { x: 285, y: 1835, w: 1480, h: 90 };       // Squishy silicone with gentle dimming response
const DETAIL_LENS = { from: { x: 1000, y: 820 }, to: { x: 1250, y: 900 } };
// 白底主图 vs 1688 原图：外形 / 表情 / 小盖子
const W_PARTS: Box[] = [{ x: 290, y: 210, w: 1500, h: 1290 }, { x: 630, y: 850, w: 540, h: 320 }, { x: 900, y: 210, w: 310, h: 280 }];
const O_PARTS: Box[] = [{ x: 425, y: 370, w: 545, h: 470 }, { x: 500, y: 645, w: 245, h: 185 }, { x: 702, y: 370, w: 132, h: 112 }];
const ORIG = { src: 'media/1688-main.jpg', w: 1266, h: 1290 };
const PART_NAME = ['外形', '表情', '小盖子'];

// 对照两张卡（屏幕）
const CMP_R: Box = { x: 1040, y: 236, w: 540, h: 540 };
const CMP_L: Box = { x: 1040 - 160 - 540 * ORIG.w / ORIG.h, y: 236, w: 540 * ORIG.w / ORIG.h, h: 540 };

const ROW_CY = 440, BASE = 300, FEAT = 300, GAP = 30;

export function S05() {
  const t = useT();
  const c = (n: number) => cue('S05', n);
  const tRead = c(0), tHand = c(1), tMin = c(2), tW = c(3), tSell = c(4), tDet = c(5), tScn = c(6), tSame = c(7), tParts = c(8), tEq = c(9);
  const END = segSec('S05');
  const tSoft = tSell + (tDet - tSell) * 0.55;          // 第 34 句后半“柔光调光”

  // ===== 录屏段 =====
  const cutAt = 0.35;                                  // 首页 → 工作台（推近发送键后接工作台对话栏）
  const segB = tMin + 0.6;                             // 跳过等待 → 画布出图
  const recOut = tW - 0.05;                            // 录屏窗沉下、画布接管
  const zoomIn = quintic(t, 0, cutAt);
  const homeView: View = { fx: mix(S04_END_VIEW.fx, 2300, zoomIn), fy: mix(S04_END_VIEW.fy, 650, zoomIn), s: mix(S04_END_VIEW.s, 1.8, zoomIn) };
  const chatView = viewAt(t, { ...V_CHAT, s: 2.0 }, [
    { t: cutAt, to: V_CHAT, dur: 0.5 },
    { t: tHand + 1.1, to: { fx: 560, fy: 760, s: 1.7 } },      // 跟到设计师卡片和生成行
    { t: segB, to: V_FULL, dur: 0.6 },
  ]);
  const recFrom = t < segB ? 10.45 - cutAt : 22.7 - segB;
  const sinkRec = quintic(t, recOut, recOut + 0.6);

  const readHi = p(t, tRead + 0.95, tRead + 1.4);
  const handSpot = p(t, tHand + 0.2, tHand + 0.55) * (1 - q(t, tMin - 0.2, tMin + 0.1));
  const genSpot = p(t, tMin - 0.15, tMin + 0.15) * (1 - q(t, segB - 0.1, segB + 0.15));
  const rowSpot = p(t, segB + 0.25, segB + 0.6) * (1 - q(t, recOut - 0.2, recOut));

  // T09n：等待用时间胶囊快进
  const pillIn = p(t, tMin, tMin + 0.3) * (1 - q(t, segB + 0.45, segB + 0.75));
  const tick = clamp((t - tMin - 0.2) / 0.7);
  const secs = Math.round(mix(13, 60, tick * tick));
  const clock = `00:${String(Math.min(59, secs)).padStart(2, '0')}`;
  const done = tick >= 1;

  // ===== 画布段 =====
  const fly = quintic(t, recOut + 0.05, recOut + 0.7);
  const fIn = (a: number, b: number) => quintic(t, a, a + 0.5) * (1 - quintic(t, b, b + 0.5));
  const feat = [fIn(tW + 0.35, tSell - 0.1), fIn(tSell, tDet - 0.1), fIn(tDet, tScn - 0.1), fIn(tScn, tSame - 0.15)];
  const widths = feat.map((f) => BASE + FEAT * f);
  const totalW = widths.reduce((a, b) => a + b, 0) + GAP * 3;
  const accX: number[] = []; { let x = 960 - totalW / 2; widths.forEach((w) => { accX.push(x); x += w + GAP; }); }
  const accBox = (i: number): Box => ({ x: accX[i], y: ROW_CY - widths[i] / 2, w: widths[i], h: widths[i] });
  const anyFeat = Math.max(...feat);

  // 对照：白底主图去右边放大，1688 原图从左边浮起；其余三张沉到画面下方，最后回到第一行
  const cmp = quintic(t, tSame - 0.1, tSame + 0.5);
  const back = quintic(t, END - 0.95, END - 0.3);
  const away = cmp * (1 - back);
  const fromRec = (i: number): Box => {
    const r = ROW_REC(i);
    return { x: BIG.x + BIG.w / 2 + (r.x - V_FULL.fx) * V_FULL.s, y: BIG.y + BIG.h / 2 + (r.y - V_FULL.fy) * V_FULL.s, w: r.w * V_FULL.s, h: r.h * V_FULL.s };
  };
  const lerp = (a: Box, b: Box, k: number): Box => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), w: mix(a.w, b.w, k), h: mix(a.h, b.h, k) });
  const cardBox = (i: number): Box => {
    let b = lerp(fromRec(i), accBox(i), fly);
    if (i === 0) b = lerp(b, CMP_R, cmp);
    else b = { ...b, y: b.y + 820 * away * away };
    return lerp(b, rowBox(0, i, 1), back);
  };
  const lifts = feat.map((f, i) => clamp(f - 0.6 * (anyFeat - f) * (anyFeat > f ? 1 : 0), -1, 1));

  // 1688 原图卡
  const origIn = settle(t, tSame + 0.15, 0.6);
  const origOut = quintic(t, END - 0.95, END - 0.4);
  const origBox: Box = { ...CMP_L, x: CMP_L.x - (1 - clamp(origIn)) * 260, y: CMP_L.y + origOut * origOut * 900 };

  // 成对聚焦
  const partAt = [tParts + 0.1, tParts + 0.9, tParts + 1.75];
  const partIdx = t < partAt[0] ? -1 : t < partAt[1] ? 0 : t < partAt[2] ? 1 : 2;
  const partSpot = p(t, partAt[0], partAt[0] + 0.3) * (1 - q(t, tEq + 0.05, tEq + 0.35));
  const toScr = (b: Box, card: Box, srcW: number, srcH: number): Box => ({ x: card.x + b.x * card.w / srcW, y: card.y + b.y * card.h / srcH, w: b.w * card.w / srcW, h: b.h * card.h / srcH });
  const spotRects = partIdx >= 0 ? [toScr(W_PARTS[partIdx], CMP_R, IMG, IMG), toScr(O_PARTS[partIdx], CMP_L, ORIG.w, ORIG.h)] : [];

  // 放大镜（细节图浮起时）
  // 放大镜：卡片放大停稳后再弹出（0.3s），停住
  const lensOn = p(t, tDet + 0.8, tDet + 1.1) * (1 - q(t, tScn - 0.35, tScn - 0.1));
  const lensK = 1;                                   // 直接在盖子与灯身交界处弹出，不再移动（避免与下一张卡的切换连成长运动）
  const brandOn = p(t, recOut + 0.2, recOut + 0.5);

  // 卡片画法（含讲解覆盖层）
  const card = (i: number) => {
    const b = cardBox(i);
    const k = b.w / IMG;
    return <FloatCard key={EN[i]} src={img(EN[i])} box={b} lift={t < recOut + 0.7 ? mix(1, 0, fly) * (t > recOut ? 1 : 0) : lifts[i] * (1 - away * (i === 0 ? 0 : 1))}
      style={{ zIndex: 20 + Math.round(feat[i] * 30) + (i === 0 ? 5 * cmp : 0) }}>
      {i === 1 && feat[1] > 0.02 && <div style={{ position: 'absolute', left: 0, top: 0, width: IMG, height: IMG, transform: `scale(${k})`, transformOrigin: '0 0' }}>
        <Brush r={SELL_TITLE} prog={p(t, tSell + 0.55, tSell + 1.05)} color="rgba(214,190,255,0.5)" pad={10} />
        <Brush r={SELL_SUB} prog={p(t, tSoft + 0.1, tSoft + 0.6)} color="rgba(214,190,255,0.55)" pad={10} />
        <Spotlight rects={[SELL_TITLE, SELL_TAP]} amount={p(t, tSell + 1.2, tSell + 1.5) * (1 - q(t, tSoft - 0.2, tSoft + 0.1))} dim={0.5} pad={20} radius={90} feather={30} />
        <Spotlight rects={[SELL_SUB]} amount={p(t, tSoft, tSoft + 0.3) * (1 - q(t, tDet - 0.4, tDet - 0.15))} dim={0.5} pad={24} radius={40} feather={20} />
      </div>}
    </FloatCard>;
  };

  // 放大镜：圆形窗口里是同一张细节图放大 2.4 倍
  const lens = (() => {
    if (lensOn <= 0) return null;
    const b = cardBox(2);
    const sp = { x: mix(DETAIL_LENS.from.x, DETAIL_LENS.to.x, lensK), y: mix(DETAIL_LENS.from.y, DETAIL_LENS.to.y, lensK) };
    const k = b.w / IMG, Z = 2.4, R = 118;
    const cx = b.x + sp.x * k, cy = b.y + sp.y * k - 26 * feat[2];
    return <div style={{ position: 'absolute', left: cx - R, top: cy - R, width: R * 2, height: R * 2, borderRadius: R, overflow: 'hidden', border: '6px solid #fff',
      boxShadow: '0 18px 36px rgba(0,0,0,0.3)', zIndex: 70, opacity: lensOn, transform: `scale(${mix(0.6, 1, lensOn)})` }}>
      <Img src={staticFile(img(EN[2]))} style={{ position: 'absolute', width: b.w * Z, height: b.w * Z, left: R - sp.x * k * Z, top: R - sp.y * k * Z, maxWidth: 'none' }} />
    </div>;
  })();

  const tagY = (i: number) => accBox(i).y + accBox(i).h + 62;
  const tagX = (i: number) => accBox(i).x + accBox(i).w / 2;

  return <Frame brand={false}>
    {/* 画布层（录屏窗下面就已经在） */}
    {t >= recOut - 0.05 && <DotCanvas />}
    {t >= recOut && [3, 2, 1, 0].map(card)}
    {t >= tSame && <FloatCard src={ORIG.src} box={origBox} lift={clamp(origIn) * (1 - origOut) * 0.4} style={{ opacity: clamp(origIn * 2.5), zIndex: 40 }} />}
    {lens}

    {/* 讲解文字：跟着正在浮起的那张（v3 不套胶囊） */}
    <Caption t={t} at={tW + 0.7} out={tSell - 0.2} x={tagX(0)} y={tagY(0)} text="一眼看清商品" />
    <Caption t={t} at={tSell + 0.7} out={tSoft - 0.1} x={tagX(1)} y={tagY(1)} text="拍一下就亮" keyWord="拍一下" />
    <Caption t={t} at={tSoft + 0.15} out={tDet - 0.2} x={tagX(1)} y={tagY(1)} text="柔光调光" keyWord="柔光" />
    <Caption t={t} at={tDet + 0.6} out={tScn - 0.2} x={tagX(2)} y={tagY(2)} text="硅胶材质，放大看" keyWord="硅胶" />
    <Caption t={t} at={tScn + 0.6} out={tSame - 0.2} x={tagX(3)} y={tagY(3)} text="床头、卧室这样用" />

    {/* 对照：卡上方小字 + 成对蒙版 + 成对描边连线 + 中缝部位名；结论用中缝等号 */}
    <Caption t={t} at={tSame + 0.45} out={END - 1.0} x={CMP_L.x + CMP_L.w / 2} y={CMP_L.y - 50} text="原图" size={36} color="#6b6e76" />
    <Caption t={t} at={tSame + 0.6} out={END - 1.0} x={CMP_R.x + CMP_R.w / 2} y={CMP_R.y - 50} text="生成的白底主图" size={36} color="#6b6e76" />
    <Spotlight rects={spotRects} amount={partSpot} dim={0.55} pad={10} radius={28} feather={14} />
    {/* v4：去掉紫色描边框和虚线连线，只留成对挖亮 + 中缝白字部位名 */}
    {partIdx >= 0 && spotRects.length === 2 && (() => {
      const [R, Lr] = spotRects, k = partSpot * (1 - q(t, partAt[partIdx + 1] ?? 1e9, (partAt[partIdx + 1] ?? 1e9) + 0.01));
      const ink = settle(t, partAt[partIdx], 0.4);
      const cy = (R.y + R.h / 2 + Lr.y + Lr.h / 2) / 2;
      return <div style={{ position: 'absolute', left: 960 - 100, top: cy - 30, width: 200, height: 60, zIndex: 86, ...center, opacity: k * clamp(ink * 3),
        transform: `translateY(${(1 - clamp(ink)) * 12}px)` }}>
        <span style={{ ...textBase(46, 900), color: '#fff', textShadow: '0 2px 12px rgba(0,0,0,0.5)' }}>{PART_NAME[partIdx]}</span>
      </div>;
    })()}
    {(() => {
      const e = settle(t, tEq + 0.1, 0.5), o = q(t, END - 1.0, END - 0.7);
      if (t < tEq + 0.1 || o >= 1) return null;
      return <div style={{ position: 'absolute', left: 960 - 60, top: CMP_R.y + CMP_R.h / 2 - 60, width: 120, height: 120, ...center, zIndex: 86,
        opacity: clamp(e * 3) * (1 - o), transform: `scale(${mix(0.4, 1, clamp(e))})` }}>
        <span style={{ ...textBase(150, 900), color: S.ink, lineHeight: 1 }}>=</span>
      </div>;
    })()}
    <Caption t={t} at={tEq + 0.25} out={END - 1.0} x={960} y={872} text="和原图一模一样" keyWord="一模一样" size={56} z={91} />

    {/* 录屏窗 */}
    {sinkRec < 1 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${sinkRec * sinkRec * 900}px) scale(${mix(1, 0.94, sinkRec)})`, transformOrigin: '960px 600px', zIndex: 60 }}>
      {t < cutAt
        ? <RecWindow src="" still={S04_STILL} view={homeView}>{URL_MASKS_EN.map((r, i) => <Redact key={i} r={r} />)}</RecWindow>
        : <RecWindow key={t < segB ? 'a' : 'b'} src="media/rec-en.mp4" from={recFrom} view={chatView}>
          {t < segB && <>
            <Brush r={READ} prog={readHi} color="rgba(133,84,232,0.26)" pad={4} />
            <Spotlight rects={[HANDOFF, DESIGNER]} amount={handSpot} dim={0.5} pad={8} radius={22} />
            <Spotlight rects={[GEN]} amount={genSpot} dim={0.5} pad={8} radius={22} />
          </>}
          {t >= segB && (() => { const d = panAt(recFrom + t); return <Spotlight rects={[0, 1, 2, 3].map((i) => { const r = ROW_REC(i); return { ...r, x: r.x + d.dx, y: r.y + d.dy }; })}
            amount={rowSpot} dim={0.55} pad={0} radius={4} feather={3} />; })()}
        </RecWindow>}
    </div>}

    {t < cutAt + 0.05 && <Cursor x={S04_CURSOR.x + (S04_CURSOR.x - 960) * (zoomIn * 0.8)} y={S04_CURSOR.y + (S04_CURSOR.y - 540) * (zoomIn * 0.8)} style={{ opacity: 1 - zoomIn, zIndex: 120 }} />}
    {/* T09n 时间胶囊：预计 1 分钟 → 快进到完成 */}
    {pillIn > 0 && <div style={{ position: 'absolute', left: 960 - 330, top: 560 - 70, width: 660, height: 140, borderRadius: 70, background: S.dark, boxShadow: S.capsuleShadow,
      ...center, gap: 28, opacity: pillIn, transform: `scale(${mix(0.85, 1, pillIn)})`, zIndex: 95 }}>
      <svg width={66} height={66} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="#fff" strokeWidth="2.2" fill="none" />
        <path d={`M12 12 L${12 + 6 * Math.sin(tick * 12)} ${12 - 6 * Math.cos(tick * 12)}`} stroke={S.accentDark} strokeWidth="2.4" strokeLinecap="round" /></svg>
      <span style={{ ...textBase(60, 900, S.mono), color: '#fff' }}>{clock}</span>
      <span style={{ ...textBase(46, 900), color: done ? S.accentDark : '#fff' }}>{done ? '已完成' : '约 1 分钟'}</span>
    </div>}

    {/* 角标：画面压暗（成对挖亮）时交叉换成深底版，压暗退掉再换回 */}
    {brandOn * (1 - partSpot) > 0 && <Img src={staticFile('brand/light.png')} style={{ position: 'absolute', left: 1549.5, top: 36, width: 345.5, height: 85, objectFit: 'contain', zIndex: 900, opacity: brandOn * (1 - partSpot) }} />}
    {brandOn * partSpot > 0 && <Img src={staticFile('brand/dark.png')} style={{ position: 'absolute', left: 1554.5, top: 41, width: 335, height: 75, objectFit: 'contain', zIndex: 900, opacity: brandOn * partSpot }} />}

    <Sfx name="whoosh-short" at={0.02} volume={0.4} />
    <Sfx name="pop" at={tRead + 0.95} volume={0.3} />
    <Sfx name="pop" at={tHand + 0.2} volume={0.35} />
    <Sfx name="woosh" at={tMin} volume={0.4} />
    <Sfx name="pop" at={tMin + 0.9} volume={0.4} />
    <Sfx name="woosh" at={recOut} volume={0.45} />
    {[tW + 0.35, tSell, tDet, tScn].map((a, i) => <Sfx key={i} name="whoosh-short" at={a} volume={0.3} />)}
    <Sfx name="pop" at={tDet + 0.8} volume={0.3} />
    <Sfx name="pop" at={tSame + 0.15} volume={0.35} />
    {partAt.map((a, i) => <Sfx key={'p' + i} name="pop" at={a} volume={0.3} />)}
    <Sfx name="pop" at={tEq + 0.15} volume={0.4} />
    <Sfx name="whoosh-short" at={END - 0.95} volume={0.35} />
  </Frame>;
}

/** 说明文字（v4）：画布上的纯排版字，不套胶囊、不画紫线；有关键词时其余字压成灰、关键词保持深色 */
export function Caption({ t, at, out = 1e9, x, y, text, keyWord, size = 46, z = 60, color = S.ink, align = 'center' }: {
  t: number; at: number; out?: number; x: number; y: number; text: string; keyWord?: string; size?: number; z?: number; color?: string; align?: 'center' | 'left';
}) {
  const e = settle(t, at, 0.5), o = q(t, out, out + 0.3);
  if (t < at || o >= 1) return null;
  const w = textWidth(text, size), ki = keyWord ? text.indexOf(keyWord) : -1;
  const soft = '#7a7d86';
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y - size * 0.6, width: w + 4, height: size * 1.5, zIndex: z,
    opacity: clamp(e * 3) * (1 - o), transform: `translateY(${(1 - clamp(e)) * 16}px)` }}>
    <span style={{ ...textBase(size, 900), color, display: 'block', textAlign: align, whiteSpace: 'nowrap' }}>
      {ki >= 0 ? <><span style={{ color: soft }}>{text.slice(0, ki)}</span>{keyWord}<span style={{ color: soft }}>{text.slice(ki + keyWord!.length)}</span></> : text}
    </span>
  </div>;
}
