// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S04 贴链接：动作来自 T09l-LinkCarry（地址拎起 → 弧线飞进输入框 → 落定成框里的字 → 点发送）、T09a（镜头跟光标找到入口点下）、T06b（大家以为的被划掉）；场景为本期重写。
// 观众要看懂的变化：聊天气泡沉进美图首页对话框 → 首页就是对话框 → 不用传图（上传键和占位字压暗、划掉）→ 1688 链接飞进框里 → 指令按口播逐句压暗其余、刷亮正在读的那句 → 点发送。
// v3（Fred 审看：小胶囊丑）：去掉全部 Tag，要点改在真实输入框里用蒙版 + 毛刷表达；四种图名逐个刷亮。
// v4（品牌意见 + 激动语气重配，本段不走 warp）：口播 9 句按新 cue 取时间；网址胶囊自动打码；输入框里的真实网址用 S05 同一组 Redact 打码；
//     “不用传图”去掉紫色划线 / 斜杠，改成上传键与占位字整块变灰（禁用态）。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle } from '../kit/theme';
import { Box, ClickRing, Cursor, Frame, Sfx, Spotlight, between, useT } from '../kit/ui';
import { BIG, Brush, ChatBubble, LinkChip, RecWindow, Redact, fullView, linkChipW, URL_1688 } from '../components/mt';
import { BUBBLE } from '../components/handoff';
import { View, viewAt } from '../components/episode-kit/ep';
import { cue, segSec } from '../lib/shell';
import { URL_MASKS_EN } from './S05';

// —— 首页录屏（2560×1440 源像素） ——
const HOME = 'media/st-en-home.jpg', PASTE = 'media/st-en-paste.jpg';
const INPUT: Box = { x: 296, y: 356, w: 2114, h: 360 };
const PLUS = { x: 364, y: 650 };
const SEND = { x: 2300, y: 650 };
const PLACEHOLDER: Box = { x: 336, y: 404, w: 548, h: 44 };          // “最多上传20张参考图”
const L1: Box = { x: 336, y: 410, w: 642, h: 30 };                    // 链接行
const L2: Box = { x: 336, y: 456, w: 1020, h: 34 };                   // 第二行整行
const L3: Box = { x: 336, y: 508, w: 1036, h: 34 };                   // 第三行整行
const PH = {                                                           // 口播五小句在屏幕上的原文
  a: { x: 336, y: 458, w: 414, h: 32 },   // 提取这个链接里的商品信息和图片
  b: { x: 785, y: 458, w: 420, h: 32 },   // 帮我做一套美国亚马逊的商品套图
  c: { x: 1218, y: 458, w: 136, h: 32 },  // 图片全英文
  d: { x: 336, y: 510, w: 533, h: 32 },   // 做4张：白底主图、卖点图、细节图、场景图
  e: { x: 902, y: 510, w: 468, h: 32 },   // 商品外形、颜色和表情保持和原图一致
};
// 第三行里“做4张：”与四个图名（量自 st-en-paste 静帧，约 24.5px/字）
const D0: Box = { x: 338, y: 510, w: 84, h: 32 };
const FOUR: Box[] = [{ x: 425, y: 510, w: 98, h: 32 }, { x: 547, y: 510, w: 73, h: 32 }, { x: 644, y: 510, w: 73, h: 32 }, { x: 741, y: 510, w: 73, h: 32 }];

const V0 = fullView(BIG);
const V_BOX: View = { fx: INPUT.x + INPUT.w / 2, fy: 470, s: 0.81 };   // 对话框（整框装下）
const V_TEXT: View = { fx: 860, fy: 478, s: 1.55 };      // 指令文字
export const S04_END_VIEW: View = { fx: 1500, fy: 560, s: 1.0 };   // 交给 S05：带上发送键
export const S04_STILL = PASTE;
/** S04 末帧光标位置（屏幕坐标），S05 首帧沿用 */
export const S04_CURSOR = { x: BIG.x + BIG.w / 2 + (2306 - 1500) * 1.0, y: BIG.y + BIG.h / 2 + (654 - 560) * 1.0 };

/** 源像素 → 屏幕（BIG 窗内） */
const toScreen = (v: View, x: number, y: number) => ({ x: BIG.x + BIG.w / 2 + (x - v.fx) * v.s, y: BIG.y + BIG.h / 2 + (y - v.fy) * v.s });

export function S04() {
  const t = useT();
  const c = (n: number) => cue('S04', n);
  // 新口播：①我们打开这个平台，首页就是一个对话框 ②不用传商品图 ③我直接把这款南瓜小夜灯的链接贴进去 ④再跟它说哎 ⑤–⑨ 指令五小句
  const tBox = c(0) + 1.15, tNoUp = c(1), tLamp = c(2), tPaste = c(2) + 1.3, tSay = c(3);
  const tA = c(4), tB = c(5), tC = c(6), tD = c(7), tE = c(8);
  const dD = (c(8) - c(7)) / 3.64;                 // “做四张…”这句比旧配音短，图名卡点按比例收
  const tSend = segSec('S04') - 1.52;             // 段尾前 1.5s 点发送，留 1.1s 停稳交给 S05

  // 镜头跟着口播逐句换焦：每句开始 0.6s 推到正在读的那一段，停读、刷，再推下一段
  const at = (r: Box, s = 2.2): View => ({ fx: r.x + r.w / 2, fy: r.y + r.h / 2, s });
  const view = viewAt(t, V0, [
    { t: tBox - 0.1, to: V_BOX },
    { t: tSay - 0.1, to: V_TEXT },
    { t: tA - 0.05, to: at(PH.a) },
    { t: tB - 0.05, to: at(PH.b) },
    { t: tC - 0.05, to: { fx: 1150, fy: 474, s: 2.4 } },
    { t: tD - 0.05, to: at(PH.d, 2.1) },
    // 四个图名：镜头逐个小步跟到正在刷的那个词
    { t: tD + 0.7 * dD, to: at(FOUR[0], 2.5), dur: 0.42 },
    { t: tD + 1.5 * dD, to: at(FOUR[1], 2.5), dur: 0.42 },
    { t: tD + 2.2 * dD, to: at(FOUR[2], 2.5), dur: 0.42 },
    { t: tD + 2.9 * dD, to: at(FOUR[3], 2.5), dur: 0.42 },
    { t: tE - 0.05, to: at(PH.e) },
    { t: tSend - 0.75, to: S04_END_VIEW, dur: 0.6 },
  ]);

  // —— 开场：窗口从下浮起，气泡沉进输入框 ——
  const win = settle(t, 0, 0.6);
  const sink = quintic(t, 0.12, 0.85);
  const boxScreen = toScreen(V0, INPUT.x + INPUT.w * 0.32, INPUT.y + INPUT.h * 0.32);
  const bubble = sink < 1 && (() => {
    const cx = mix(BUBBLE.x + BUBBLE.w / 2, boxScreen.x, sink), cy = mix(BUBBLE.y + BUBBLE.h / 2, boxScreen.y, sink);
    const s = mix(1, 0.42, sink);
    return <div style={{ position: 'absolute', left: cx - BUBBLE.w / 2, top: cy - BUBBLE.h / 2, width: BUBBLE.w, height: BUBBLE.h, transform: `scale(${s})`,
      opacity: 1 - clamp((sink - 0.65) / 0.35), zIndex: 120 }}>
      <ChatBubble box={{ x: 0, y: 0, w: BUBBLE.w, h: BUBBLE.h }} style={{ transformOrigin: '50% 50%' }} />
    </div>;
  })();

  // —— 链接胶囊：落在页面标题上方 → 弧线飞进输入框首行 → 换成真实粘贴的文字 ——
  const chipIn = settle(t, tLamp + 0.25, 0.55);
  const goAt = tPaste + 0.35, landAt = goAt + 0.8;
  const fly = q(t, goAt, landAt);
  const pasted = t >= landAt;
  const chipSize = 40;
  const chipW = linkChipW(URL_1688, chipSize) + 2 * chipSize;
  const p0 = { x: 960, y: 205 };
  const landC = toScreen(V_BOX, L1.x + L1.w / 2, L1.y + L1.h / 2);
  const ctrl = { x: 1500, y: 160 };
  const bz = (u: number) => ({ x: (1 - u) ** 2 * p0.x + 2 * (1 - u) * u * ctrl.x + u * u * landC.x, y: (1 - u) ** 2 * p0.y + 2 * (1 - u) * u * ctrl.y + u * u * landC.y });
  const chipPos = bz(fly);
  const landScale = (L1.w * V_BOX.s) / chipW;
  const chip = t >= tLamp + 0.25 && !pasted && <div style={{ position: 'absolute', left: 0, top: 0, transform: `translate(${chipPos.x}px, ${chipPos.y}px) scale(${mix(mix(0.8, 1, clamp(chipIn)), landScale, fly)})`, zIndex: 110, opacity: clamp(chipIn * 3) }}>
    <LinkChip cx={0} cy={0} size={chipSize} />
  </div>;
  const pasteGlow = pasted ? 1 - p(t, landAt + 0.1, landAt + 0.7) : 0;

  // 指令两行：粘贴后先遮住，说“再跟它说”时快速打出（真实文字露出）
  const rev2 = p(t, tSay + 0.1, tSay + 0.5), rev3 = p(t, tSay + 0.35, tSay + 0.75);
  const brush = (r: Box, at: number, dur = 0.55) => <Brush r={r} prog={p(t, at, at + dur)} pad={4} />;

  // 光标：最后去点发送
  const cur0 = toScreen(S04_END_VIEW, PH.e.x + PH.e.w, PH.e.y + 20), cur1 = toScreen(S04_END_VIEW, SEND.x + 6, SEND.y + 4);
  const cm = quintic(t, tSend - 0.35, tSend + 0.15);
  const press = p(t, tSend + 0.15, tSend + 0.25) * (1 - p(t, tSend + 0.3, tSend + 0.45));
  const sendScreen = toScreen(S04_END_VIEW, SEND.x, SEND.y);

  // 不用传图：上传键与占位文字局部压暗聚焦
  const noUp = p(t, tNoUp, tNoUp + 0.35) * (1 - q(t, tLamp + 0.1, tLamp + 0.4));
  const boxSpot = p(t, tBox + 0.4, tBox + 0.75) * (1 - q(t, tNoUp - 0.1, tNoUp + 0.2));
  const plusS = toScreen(V_BOX, PLUS.x, PLUS.y);

  // 四张图的名字：说到哪个刷亮哪个（第 28 句）
  const fourAt = [0.75, 1.55, 2.25, 2.95].map((k) => tD + k * dD);
  const grey = p(t, tNoUp + 0.3, tNoUp + 0.65) * (1 - q(t, tLamp + 0.1, tLamp + 0.4));   // 上传键 + 占位字变灰（禁用态）

  // 正在读的那句：蒙版亮区跟着口播在五小句之间滑动
  const reads: [number, Box][] = [[tA, PH.a], [tB, PH.b], [tC, PH.c], [tD, PH.d], [tE, PH.e]];
  let readRect: Box = PH.a;
  for (let i = 1; i < reads.length; i++) readRect = between(readRect, reads[i][1], quintic(t, reads[i][0] - 0.1, reads[i][0] + 0.25));
  const readAmt = p(t, tA - 0.05, tA + 0.35) * (1 - q(t, tSend - 0.9, tSend - 0.55));

  // 角标：开场随窗口盖上淡出（S03 末带角标）
  const brandO = 1 - p(t, 0.05, 0.4);

  return <Frame brand={false}>
    {brandO > 0 && <Img src={staticFile('brand/light.png')} style={{ position: 'absolute', left: 1549.5, top: 36, width: 345.5, height: 85, objectFit: 'contain', zIndex: 900, opacity: brandO }} />}
    <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - clamp(win)) * 90}px) scale(${mix(0.96, 1, clamp(win))})`, transformOrigin: '960px 700px', opacity: clamp(win * 2.2) }}>
      <RecWindow src={HOME} still={pasted ? PASTE : HOME} view={view}>
        {/* 粘贴前：输入框里是首页空态；粘贴后：第二、三行先被输入框底色遮住，再从左到右露出 */}
        {pasted && <>
          <div style={{ position: 'absolute', left: L2.x + L2.w * rev2 - 4, top: L2.y - 6, width: L2.w * (1 - rev2) + 60, height: L2.h + 12, background: '#fff' }} />
          <div style={{ position: 'absolute', left: L3.x + L3.w * rev3 - 4, top: L3.y - 6, width: L3.w * (1 - rev3) + 90, height: L3.h + 12, background: '#fff' }} />
          {pasteGlow > 0 && <div style={{ position: 'absolute', left: L1.x - 6, top: L1.y - 4, width: L1.w + 12, height: L1.h + 8, borderRadius: 6, background: `rgba(133,84,232,${0.22 * pasteGlow})` }} />}
          {URL_MASKS_EN.map((r, i) => <Redact key={i} r={r} />)}
          {/* 毛刷整组在点发送前淡出，交给 S05 首帧（无刷痕） */}
          <div style={{ position: 'absolute', left: 0, top: 0, width: 2560, height: 1440, mixBlendMode: 'multiply', opacity: 1 - q(t, tSend - 0.75, tSend - 0.25) }}>
          {brush(PH.a, tA + 0.6)}
          {brush(PH.b, tB + 0.6)}
          {brush(PH.c, tC + 0.55, 0.35)}
          {brush(D0, tD + 0.35, 0.3)}
          {FOUR.map((r, i) => <React.Fragment key={i}>{brush(r, fourAt[i], 0.3)}</React.Fragment>)}
          {brush(PH.e, tE + 0.6, 0.7)}
          </div>
        </>}
        {/* 不用传图：占位字“最多上传20张参考图”被一笔划掉，上传键打斜杠 */}
        {!pasted && grey > 0 && <>
          <div style={{ position: 'absolute', left: PLACEHOLDER.x - 10, top: PLACEHOLDER.y - 6, width: PLACEHOLDER.w + 20, height: PLACEHOLDER.h + 12, borderRadius: 10, background: '#fff', opacity: 0.72 * grey }} />
          <div style={{ position: 'absolute', left: PLUS.x - 30, top: PLUS.y - 30, width: 60, height: 60, borderRadius: 30, background: '#fff', opacity: 0.75 * grey }} />
        </>}
        {/* 读到哪句：其余文字压暗，只留正在读的一句 */}
        {pasted && <Spotlight rects={[readRect]} amount={readAmt} dim={0.42} pad={8} radius={12} feather={6} />}
        <Spotlight rects={[INPUT]} amount={boxSpot} dim={0.45} pad={4} radius={36} />
        <Spotlight rects={[{ x: PLUS.x - 34, y: PLUS.y - 34, w: 68, h: 68 }, PLACEHOLDER]} amount={noUp} dim={0.5} pad={10} radius={20} />
        {t >= tSend - 0.4 && <div style={{ position: 'absolute', left: SEND.x - 78, top: SEND.y - 34, width: 156, height: 68, borderRadius: 34, background: '#000', opacity: 0.25 * press }} />}
      </RecWindow>
    </div>

    {bubble}
    {chip}


    {/* 光标点发送 */}
    {t >= tSend - 0.45 && <Cursor x={mix(cur0.x, cur1.x, cm)} y={mix(cur0.y, cur1.y, cm)} press={press} />}
    <ClickRing x={sendScreen.x} y={sendScreen.y} t={t} at={tSend + 0.18} />

    <Sfx name="woosh" at={0.05} volume={0.45} />
    <Sfx name="pop" at={tBox + 0.4} volume={0.35} />
    <Sfx name="slide" at={tNoUp + 0.35} volume={0.35} />
    <Sfx name="pop" at={tLamp + 0.25} volume={0.4} />
    <Sfx name="whoosh-short" at={goAt} volume={0.45} />
    <Sfx name="click" at={landAt} volume={0.5} />
    <Sfx name="typing" at={tSay + 0.1} volume={0.35} duration={40} />
    {fourAt.map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.22} />)}
    <Sfx name="click" at={tSend + 0.18} volume={0.6} />
  </Frame>;
}
