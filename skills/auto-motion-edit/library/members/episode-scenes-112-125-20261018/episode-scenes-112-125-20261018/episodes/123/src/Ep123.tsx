// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 123 期 豆包盯低价：整片一条时间线。动作来源：
// - 手机外壳与“近景退到全貌、再进入聊天”：N047（library-new10-n047）
// - 一部手机展开成三屏对照：T05f（fred-wave2-42-t05f）
// - 输入框打字→发送→气泡上屏：interaction-codex-full / CAM04 的输入、发送、回复节奏
// - 局部蒙版、毛刷高亮、黑胶囊、落定 settle：component-kit（kit v3）与 episode-assembly 第 5 节
// - 豆包 logo 弹入 + 水波：122 期 v5 开场
// 屏幕内容全部取自 Fred 手机录屏（ScreenRecording_10-15-2026 21-50-09_1.MP4 拼接长图 + 浮层原片）。
import React from 'react';
import { AbsoluteFill, Audio, Img, staticFile } from 'remotion';
import { C, CropKey, HL, HLKey, SUBS } from './data';
import { Brush, Cam, LongCrop, PhoneShell, Screen, ScreenExtra, SH, SW, cropSize, longToScreen, placeStyle, toCanvas } from './Phone';
import { track, KF } from './track';
import { Frame, Sfx, Spotlight, Cursor, useT } from './kit/ui';
import { S as K, clamp, mix, p, q, settle } from './kit/theme';
import { SmileySubtitle } from './lib/SmileySubtitle';

export const TOTAL = 137.4;
const c = (n: number) => SUBS[n - 1].startSeconds;

// ---------- 相机与滚动 ----------
const FULL = (cx = 960, cy = 525, z = 0.31): Cam => ({ fx: 660, fy: 1434, cx, cy, z, ry: 0, rx: 0 });
const at = (fy: number, z: number, cx = 960, cy = 480, fx = 660, ry = 0): Cam => ({ fx, fy, cx, cy, z, ry, rx: 0 });
const hf = (key: HLKey, S: number, z: number, cy = 470): Cam => { const r = HL[key]; return { fx: 660, fy: longToScreen(r[1] + r[3] / 2, S), cx: 960, cy, z, ry: 0, rx: 0 }; };
const k = (t: number, cam: Cam, d = 0.6): KF<Cam> => ({ ...cam, ry: cam.ry ?? 0, rx: cam.rx ?? 0, t, d });

const CAM: KF<Cam>[] = [
  k(0, FULL(-900, 525, 0.9)),
  k(16.1, { fx: 660, fy: 260, cx: -500, cy: 330, z: 1.0, ry: 0, rx: 0 }, 0.01),
  k(16.15, { fx: 660, fy: 260, cx: 620, cy: 330, z: 1.0, ry: 14, rx: 0 }, 0.45),
  k(16.75, FULL(960, 525, 0.31), 0.7),
  // S2 单品
  k(18.3, FULL(700, 525, 0.31), 0.6),
  k(20.62, at(2600, 0.84, 960, 640), 0.6),
  k(21.3, at(2600, 0.96, 960, 640), 4.2),
  k(25.72, at(760, 0.62, 960, 470), 0.55),
  k(26.9, at(1600, 0.82, 960, 500), 0.6),
  k(28.67, at(980, 1.08, 960, 470), 0.55),
  k(29.25, hf('cf_std', 1150, 1.3), 0.5),
  k(c(15), hf('cf_3899', 1150, 1.35), 0.5),
  k(c(16), hf('cf_day', 1150, 1.35), 0.5),
  k(34.35, FULL(960, 525, 0.42), 0.5),
  k(35.4, at(1230, 1.0, 960, 470), 0.55),
  k(36.95, at(1220, 0.62, 960, 500), 0.4),
  k(37.45, at(720, 1.05, 960, 470), 0.5),
  // S3 好价触发
  k(38.95, at(1010, 0.8, 960, 500, 880), 0.5),
  k(41.39, at(800, 1.1, 960, 470), 0.5),
  k(43.47, FULL(560, 525, 0.31), 0.6),
  k(49.07, FULL(-520, 525, 0.31), 0.55),
  k(52.16, at(745, 1.0, 960, 470), 0.6),
  k(53.2, at(580, 1.0, 960, 470), 0.4),
  k(54.2, at(900, 1.0, 960, 470), 0.45),
  // S4 次日巡检
  k(56.64, { ...at(1200, 0.42, 960, 520), ry: -24 }, 0.32),
  k(57.0, at(800, 0.95, 960, 480), 0.5),
  k(58.72, at(700, 1.05, 960, 470), 0.5),
  k(60.4, FULL(560, 525, 0.31), 0.55),
  k(65.24, at(720, 1.05, 960, 470), 0.55),
  k(65.85, hf('v1', 38420, 1.22), 0.5),
  k(c(30) + 0.1, hf('v2', 38420, 1.35), 0.5),
  k(c(31) + 0.3, at(735, 1.08, 960, 470), 0.5),
  k(69.84, FULL(560, 525, 0.31), 0.5),
  // S5 15 件
  k(71.6, FULL(960, 1750, 0.31), 0.5),
  k(74.32, at(700, 0.62, 960, 500), 0.6),
  k(76.7, at(1300, 0.85, 800, 470), 0.5),
  k(82.19, at(560, 0.95, 960, 470), 0.6),
  k(c(38) + 0.1, hf('b15a', 9365, 1.2), 0.5),
  k(c(39) + 0.1, hf('b15b', 9365, 1.4), 0.5),
  k(c(40) - 0.4, at(800, 0.85, 960, 470), 0.5),
  k(88.27, at(1100, 0.55, 960, 520), 0.5),
  k(90.67, at(830, 0.95, 960, 470), 0.5),
  k(91.9, FULL(960, 590, 0.25), 0.5),
  k(96.19, at(700, 1.0, 960, 470), 0.6),
  k(98.6, at(860, 0.95, 960, 470), 0.45),
  k(100.4, at(1050, 0.66, 960, 500), 0.5),
  // S6 结果
  k(101.47, at(1180, 0.6, 960, 520, 760), 0.6),
  k(102.8, at(1870, 1.0, 960, 480), 0.5),
  k(103.7, at(790, 1.0, 960, 480), 0.45),
  k(104.3, FULL(-560, 525, 0.31), 0.55),
  // S7 收尾
  k(125.03, FULL(960, 525, 0.31), 0.6),
  k(127.35, FULL(960, 1750, 0.31), 0.55),
];
const camAt = (t: number) => track<Cam & Record<string, number>>(CAM as never, t, ['fx', 'fy', 'cx', 'cy', 'z', 'ry', 'rx']);

type SK = { S: number };
const sk = (t: number, S: number, d = 0.55): KF<SK> => ({ t, S, d });
const SCROLL: KF<SK>[] = [
  sk(0, 0), sk(28.67, 1150), sk(34.35, 2751), sk(38.95, 3300, 0.5), sk(41.39, 4620, 0.5),
  sk(52.16, 6420), sk(54.2, 7050, 0.45), sk(56.64, 33290, 0.5), sk(58.72, 38150, 0.5), sk(65.24, 38420, 0.4),
  sk(74.32, 9365, 0.01), sk(76.7, 8840, 0.45), sk(78.0, 9540, 0.5), sk(79.2, 9770, 0.45), sk(80.1, 10430, 0.45), sk(80.9, 10610, 0.4), sk(81.6, 10770, 0.4),
  sk(82.19, 9365, 0.6), sk(88.27, 12750, 1.0), sk(90.67, 14950, 0.5), sk(96.19, 20620, 0.6), sk(98.6, 20950, 0.45), sk(100.4, 21700, 0.5),
  sk(101.47, 45150, 0.6), sk(103.7, 56400, 0.4), sk(125.03, 60300, 0.01),
];
const scrollAt = (t: number) => track<SK>(SCROLL, t, ['S']).S;

const revealAt = (t: number) => {
  if (t < 25.95) return -10;
  if (t < 26.05) return 300;
  if (t < 27.4) return mix(300, 1480, q(t, 26.05, 27.4));
  if (t < 28.67) return 1480;
  if (t < 34.35) return 2450;
  if (t < 39.2) return 3890;
  if (t < 41.39) return mix(4100, 4800, clamp((t - 39.6) / 1.4));
  if (t < 56.64) return 7900;
  return 1e9;
};

const R = (x: number, y: number, w: number, h: number) => ({ x, y, w, h });
const MAIN_EXTRA: ScreenExtra = {
  typing: { text: '帮我盯一下影石 Luna Ultra的价格，有好价格的时候喊我', a: c(11), b: c(12) + 1.3, send: 25.72 },
  fly: { k: 'u1', a: 25.72, dur: 0.3 },
  brushes: [
    { k: 'cf_std', at: 29.0 }, { k: 'cf_3899', at: c(15) + 0.25 }, { k: 'cf_day', at: c(16) + 0.1 },
    { k: 'cfg_quiet', at: 37.75 },
    { k: 'gd_trig', at: 41.75 }, { k: 'gd_3399', at: 42.6 },
    { k: 'bk_cut', at: 52.7 }, { k: 'sh_shop', at: 53.55 }, { k: 'pa_path', at: 54.6 },
    { k: 'tsk', at: 57.5 }, { k: 'v1', at: 65.8 }, { k: 'v2', at: c(31) - 0.2 }, { k: 'v3', at: c(32) + 0.1 },
    { k: 'b15a', at: 83.3 }, { k: 'b15b', at: 86.0 }, { k: 'rules', at: 88.8 },
    { k: 'ambt', at: 97.8 }, { k: 'ab', at: 99.8 }, { k: 'bg', at: 103.25 },
  ],
  spots: [
    { rects: [R(60, 1040, 1230, 440)], a: 27.45, b: 28.6 },
    { rects: [R(860, 3953, 430, 128)], a: 39.4, b: 41.3 },
    { rects: [R(60, 38440, 1230, 180)], a: 59.0, b: 60.4 },
    { rects: [R(80, 9790, 1180, 120)], a: 76.95, b: 77.95 },
    { rects: [R(80, 10495, 1180, 120)], a: 78.2, b: 79.15 },
    { rects: [R(80, 10722, 1180, 70)], a: 79.45, b: 80.05 },
    { rects: [R(80, 11382, 1180, 70)], a: 80.35, b: 80.85 },
    { rects: [R(80, 11566, 1180, 120)], a: 81.1, b: 81.55 },
    { rects: [R(80, 11722, 1180, 190)], a: 81.8, b: 82.2 },
    { rects: [R(60, 15180, 1230, 490)], a: 91.0, b: 91.95 },
    { rects: [R(60, 21180, 1230, 560)], a: 98.9, b: 100.4 },
  ],
  clips: [
    { from: 34.85, src: 'media/sheet.mp4', startFrom: 0.2, len: 0.6 },
    { from: 36.95, src: 'media/sheet.mp4', startFrom: 1.5, len: 0.5 },
  ],
  stills: [{ a: 35.45, b: 36.95, src: 'media/sheet-open.png' }],
};
const SHEET_SPOT = { a: 35.6, b: 36.95 };

// ---------- 通用小件 ----------
function Pill({ text, x, y, size = 56, t, a, b = 1e9, dark = true, from = 'up', style, children }: {
  text?: string; x: number; y: number; size?: number; t: number; a: number; b?: number; dark?: boolean; from?: 'up' | 'grow' | 'left'; style?: React.CSSProperties; children?: React.ReactNode;
}) {
  if (t < a || t > b + 0.4) return null;
  const v = settle(t, a, 0.6), o = 1 - p(t, b, b + 0.35);
  const tr = from === 'grow' ? `scale(${mix(1.25, 1, v)})` : from === 'left' ? `translateX(${(1 - v) * -60}px)` : `translateY(${(1 - v) * 36}px)`;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) ${tr} scale(${mix(1, 0.92, 1 - o)})`, opacity: Math.min(v * 2, 1) * o,
    background: dark ? K.ink : '#fff', color: dark ? '#fff' : K.ink, borderRadius: 999, padding: `${size * 0.34}px ${size * 0.62}px`,
    fontFamily: K.body, fontWeight: 900, fontSize: size, lineHeight: 1.1, whiteSpace: 'nowrap', boxShadow: dark ? K.capsuleShadow : K.shadow, zIndex: 60, display: 'flex', alignItems: 'center', gap: size * 0.3, ...style }}>
    {children}{text}
  </div>;
}

function Card({ k: key, scale, x, y, t, a, b = 1e9, pad = 22, children, origin, exit = 'sink', zoom }: {
  k: CropKey; scale: number; x: number; y: number; t: number; a: number; b?: number; pad?: number; children?: React.ReactNode;
  origin?: { x: number; y: number; s: number }; exit?: 'sink' | 'up' | 'left' | 'right'; zoom?: [number, number][];
}) {
  if (t < a || t > b + 0.5) return null;
  const { w, h } = cropSize(key);
  const v = settle(t, a, 0.7), o = p(t, b, b + 0.45);
  const W = w * scale + pad * 2, H = h * scale + pad * 2;
  let dx = 0, dy = 0, sc = 1;
  if (origin) { dx = (origin.x - x) * (1 - v); dy = (origin.y - y) * (1 - v); sc = mix(origin.s / scale, 1, v); }
  else { dy = (1 - v) * 40; }
  if (exit === 'sink') sc *= mix(1, 0.9, o);
  if (exit === 'up') dy -= o * 700;
  if (exit === 'left') dx -= o * 1400;
  if (exit === 'right') dx += o * 1400;
  const zm = zoom ? track<{ z: number }>(zoom.map(([tt, z]) => ({ t: tt, z, d: 0.5 })), t, ['z']).z : 1;
  return <div style={{ position: 'absolute', left: x, top: y, width: W, height: H, transform: `translate(${dx}px,${dy}px) scale(${sc}) translate(${W / 2}px,${H / 2}px) scale(${zm}) translate(${-W / 2}px,${-H / 2}px)`, transformOrigin: '0 0',
    background: '#fff', borderRadius: 30, boxShadow: '0 22px 40px rgba(0,0,0,0.16)', opacity: (origin ? 1 : Math.min(1, v * 2.5)) * (exit === 'sink' ? 1 - o : 1), overflow: 'hidden', zIndex: 40 }}>
    <div style={{ position: 'absolute', left: pad, top: pad }}><LongCrop k={key} scale={scale} /></div>
    <div style={{ position: 'absolute', left: pad, top: pad, width: w * scale, height: h * scale }}>{children}</div>
  </div>;
}
// 卡片内的高亮：长图坐标换成卡片坐标
const inCard = (key: CropKey, scale: number, r: readonly number[]) => { const [x0, y0] = C[key]; return [(r[0] - x0) * scale, (r[1] - y0) * scale, r[2] * scale, r[3] * scale]; };
const rectInCard = (key: CropKey, scale: number, r: { x: number; y: number; w: number; h: number }) => { const [x0, y0] = C[key]; return { x: (r.x - x0) * scale, y: (r.y - y0) * scale, w: r.w * scale, h: r.h * scale }; };

function Big({ text, x, y, size, t, a, b = 1e9, color = K.ink, strike, style }: { text: string; x: number; y: number; size: number; t: number; a: number; b?: number; color?: string; strike?: number; style?: React.CSSProperties }) {
  if (t < a || t > b + 0.4) return null;
  const v = settle(t, a, 0.55), o = 1 - p(t, b, b + 0.35);
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${mix(1.3, 1, v)})`, opacity: Math.min(1, v * 2) * o,
    fontFamily: K.body, fontWeight: 900, fontSize: size, color, whiteSpace: 'nowrap', lineHeight: 1, zIndex: 55, ...style }}>
    {text}
    {strike !== undefined && strike > 0 && <div style={{ position: 'absolute', left: -size * 0.08, top: '52%', height: Math.max(6, size * 0.07), width: `${clamp(strike) * 112}%`, background: K.ink, borderRadius: 6 }} />}
  </div>;
}

// 双十一清单：两行一条（名称 + 规格）、右侧分类签，底部交代还有几件（Fred v1 反馈：右边空、整体空）
const LIST: [string, string, string][] = [
  ['影石 Luna Ultra', '标准版 · 全景相机', '数码'], ['三星 T7 Shield 移动硬盘', '2TB · 黑色', '数码'], ['索尼 WH-1000XM5 耳机', '黑色 · 国行', '数码'],
  ['海飞丝 去屑洗发露', '丝质柔滑 · 500g', '洗护'], ['维达 超韧抽纸', '3 层 · 24 包', '日用'], ['伊利 金典纯牛奶', '250mL × 12 盒', '日用'], ['多趣酷思 咖啡胶囊', '美式浓黑 · 16 粒', '日用'],
];
function ShoppingList({ t, a, x, y, scale = 1, struck = 0, rowsAt, focusRow = -1, opacity = 1 }: { t: number; a: number; x: number; y: number; scale?: number; struck?: number; rowsAt: number; focusRow?: number; opacity?: number }) {
  const v = settle(t, a, 0.6);
  const gray = clamp(struck) > 0.5;
  return <div style={{ position: 'absolute', left: x, top: y, width: 900, transform: `translate(-50%,-50%) scale(${scale * mix(0.9, 1, v)})`, opacity: Math.min(1, v * 2) * opacity,
    background: '#fff', borderRadius: 40, boxShadow: '0 26px 48px rgba(0,0,0,0.15)', padding: '40px 50px 30px', boxSizing: 'border-box', zIndex: 30 }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ fontFamily: K.body, fontWeight: 900, fontSize: 56, color: K.ink, display: 'flex', alignItems: 'center', gap: 16 }}>
        <span>双十一想买</span><span style={{ fontSize: 30, color: '#fff', background: K.ink, borderRadius: 999, padding: '5px 18px' }}>清单</span>
      </div>
      <span style={{ fontFamily: K.body, fontWeight: 600, fontSize: 30, color: K.muted }}>不急，等好价</span>
    </div>
    <div style={{ marginTop: 22 }}>
      {LIST.map(([name, spec, tag], i) => {
        const rv = settle(t, rowsAt + i * 0.18, 0.4);
        const on = focusRow === i;
        return <div key={name} style={{ position: 'relative', height: 86, display: 'flex', alignItems: 'center', gap: 22, opacity: rv, transform: `translateX(${(1 - rv) * 30}px)`,
          borderTop: i ? '2px solid #f0f0f3' : 'none' }}>
          {on && <div style={{ position: 'absolute', left: -18, right: -18, top: 6, bottom: 6, borderRadius: 18, background: 'rgba(133,84,232,0.13)' }} />}
          <span style={{ position: 'relative', width: 34, height: 34, borderRadius: 10, border: `4px solid ${gray ? '#a3a3ab' : K.ink}`, boxSizing: 'border-box', background: on ? K.ink : 'transparent', flexShrink: 0 }} />
          <div style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'baseline', gap: 16, whiteSpace: 'nowrap' }}>
            <span style={{ fontFamily: K.body, fontWeight: 900, fontSize: 38, color: gray ? '#9a9aa2' : K.ink }}>{name}</span>
            <span style={{ fontFamily: K.body, fontWeight: 600, fontSize: 26, color: gray ? '#b5b5bc' : K.muted }}>{spec}</span>
          </div>
          <span style={{ position: 'relative', fontFamily: K.body, fontWeight: 900, fontSize: 26, color: gray ? '#a3a3ab' : K.ink, background: '#f1f1f4', borderRadius: 999, padding: '6px 20px' }}>{tag}</span>
        </div>;
      })}
    </div>
    <div style={{ marginTop: 6, paddingTop: 16, borderTop: '2px dashed #e2e2e6', display: 'flex', justifyContent: 'space-between', fontFamily: K.body, fontWeight: 600, fontSize: 28, color: K.muted,
      opacity: settle(t, rowsAt + LIST.length * 0.18, 0.4) }}>
      <span>还有洗衣液、防晒、刀头……</span><span style={{ fontWeight: 900, color: gray ? '#a3a3ab' : K.ink }}>共 16 件</span>
    </div>
  </div>;
}

function Ripple({ t, a, x, y, r0 }: { t: number; a: number; x: number; y: number; r0: number }) {
  return <>{[0, 0.18].map((d, i) => {
    const v = clamp((t - a - d) / 0.9);
    if (v <= 0 || v >= 1) return null;
    return <div key={i} style={{ position: 'absolute', left: x, top: y, width: r0 * 2, height: r0 * 2, borderRadius: '50%', transform: `translate(-50%,-50%) scale(${1 + v * 1.1})`,
      border: `${8 * (1 - v)}px solid rgba(60,140,255,${0.5 * (1 - v)})`, zIndex: 20 }} />;
  })}</>;
}

// 群聊式提问气泡（替换 v1 的三个白胶囊）
const ASK: [string, number, number, string][] = [['Muse 怎么装？', 540, 735, '#8554E8'], ['Agent 怎么配？', 960, 820, '#19191c'], ['到底怎么用？', 1380, 735, '#6c6c72']];
function AskBubble({ t, a, b, text, x, y, color, flip }: { t: number; a: number; b: number; text: string; x: number; y: number; color: string; flip?: boolean }) {
  if (t < a || t > b + 0.4) return null;
  const v = settle(t, a, 0.5), o = 1 - p(t, b, b + 0.35);
  const typing = t < a + 0.32;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) translateY(${(1 - v) * 30}px) scale(${mix(0.7, 1, v)})`, transformOrigin: flip ? '100% 100%' : '0 100%',
    opacity: Math.min(1, v * 2) * o, display: 'flex', alignItems: 'flex-end', gap: 16, flexDirection: flip ? 'row-reverse' : 'row', zIndex: 40 }}>
    <svg width="68" height="68" viewBox="0 0 68 68" style={{ flexShrink: 0 }}><circle cx="34" cy="34" r="34" fill={color} /><circle cx="34" cy="27" r="11" fill="#fff" /><path d="M14 56c3-11 11-16 20-16s17 5 20 16" fill="#fff" /></svg>
    <div style={{ background: '#f1f1f4', borderRadius: 36, [flip ? 'borderBottomRightRadius' : 'borderBottomLeftRadius']: 8, padding: '20px 32px', fontFamily: K.body, fontWeight: 900, fontSize: 46,
      color: K.ink, whiteSpace: 'nowrap', minWidth: 120, minHeight: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 22px rgba(0,0,0,0.08)' }}>
      {typing ? <span style={{ display: 'flex', gap: 10 }}>{[0, 1, 2].map((i) => <span key={i} style={{ width: 13, height: 13, borderRadius: 7, background: '#8a8a92', opacity: 0.35 + 0.65 * Math.abs(Math.sin((t - a) * 9 - i * 0.8)) }} />)}</span> : text}
    </div>
  </div>;
}

// 平台：京东/天猫/拼多多用手写字母，抖音保持中文
const STORES: [string, string | null, number[]][] = [['JD', '#e1251b', [3999, 3949, 3999]], ['TM', '#ff0036', [3959, 3399, 3951]], ['PDD', '#e02e24', [3349, 3599, 3349]], ['抖音', null, [3999, 3399, 3399]]];

// ---------- 开场 0–17.78 ----------
function Opening({ t }: { t: number }) {
  if (t > 17.0) return null;
  const pa = 2.3, logoA = c(4) + 0.05, listA = c(5) + 0.1, oldA = c(6), nowA = c(8);
  // Muse. 大字（v1 效果）→ Personal Agent
  const museUp = settle(t, pa, 0.6);
  const outA = 1 - p(t, logoA - 0.1, logoA + 0.3);
  const listX = mix(960, 620, settle(t, oldA, 0.6));
  const listOut = p(t, nowA + 0.15, nowA + 0.45);
  
  return <>
    {t < logoA + 0.4 && <>
      <div style={{ position: 'absolute', left: 960, top: mix(470, 300, museUp), transform: `translate(-50%,-50%) scale(${mix(1.25, 1, settle(t, 0.1, 0.45)) * mix(1, 0.62, museUp)})`,
        opacity: Math.min(1, settle(t, 0.1, 0.45) * 2) * outA, fontFamily: K.body, fontWeight: 900, fontSize: 170, color: K.ink, letterSpacing: -2, whiteSpace: 'nowrap' }}>
        Muse<span style={{ color: K.accent }}>.</span>
      </div>
      <Pill text="Personal Agent" x={960} y={500} size={104} t={t} a={pa} b={logoA - 0.05} from="grow" />
      {ASK.map(([s, x, y, col], i) => <AskBubble key={s} text={s} x={x} y={y} color={col} flip={i === 2} t={t} a={c(3) + 0.3 + i * 0.42} b={logoA - 0.05} />)}
    </>}
    {/* 豆包 logo 弹入 + 水波（122 v5） */}
    <Pill text="很多事，豆包就能干" x={960} y={500} size={88} t={t} a={logoA + 0.1} b={listA - 0.05} from="grow" />
    {/* 双十一清单 */}
    {t >= listA && <ShoppingList t={t} a={listA} x={listX} y={520} scale={mix(1, 0.9, settle(t, oldA, 0.6))} rowsAt={listA + 0.3}
      focusRow={t >= c(7) && t < nowA ? Math.min(6, Math.floor((t - c(7)) / 0.22)) : -1} struck={p(t, nowA, nowA + 0.4)} opacity={1 - listOut} />}
    {/* 以前：每天自己打开好几个购物软件 */}
    <Pill text="以前" x={1440} y={190} size={46} dark={false} t={t} a={oldA + 0.2} b={nowA} style={{ color: '#8a8a92' }} />
    {STORES.map(([name, color, prices], i) => {
      const a = oldA + 0.45 + i * 0.3;
      if (t < a) return null;
      const v = settle(t, a, 0.5), out = p(t, nowA + 0.15, nowA + 0.45);
      const tick = t >= c(7) ? Math.floor((t - c(7)) * 7 + i) % prices.length : 0;
      const dead = p(t, nowA, nowA + 0.35);
      const gray = dead > 0.5;
      return <div key={name} style={{ position: 'absolute', left: 1440, top: 290 + i * 136, width: 500, height: 112, transform: `translate(-50%,0) translateX(${(1 - v) * 60}px) scale(${1 - out * 0.1})`, opacity: Math.min(1, v * 2) * (1 - out),
        background: '#fff', borderRadius: 28, boxShadow: K.shadow, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 36px', boxSizing: 'border-box', zIndex: 30,
        fontFamily: K.body, fontWeight: 900, fontSize: 46, color: gray ? '#a3a3ab' : K.ink }}>
        {color ? <span style={{ fontFamily: 'Fred Hand', fontWeight: 700, fontSize: 82, lineHeight: 1, color: gray ? '#b5b5bc' : color, WebkitTextStroke: `3px ${gray ? '#b5b5bc' : color}`, transform: 'rotate(-6deg) translateY(4px)', display: 'inline-block' }}>{name}</span>
          : <span>{name}</span>}
        <span style={{ fontVariantNumeric: 'tabular-nums' }}>¥{prices[tick]}</span>
        {dead > 0 && <div style={{ position: 'absolute', left: 24, top: 53, height: 6, width: (500 - 48) * dead, background: '#9a9aa2', borderRadius: 4 }} />}
      </div>;
    })}
    <Pill text="一个个查、一个个比" x={1440} y={880} size={44} t={t} a={c(7) + 0.1} b={nowA} />
    {/* 现在：交给豆包 */}
    <Pill x={960} y={500} size={72} t={t} a={nowA + 0.3} b={16.1} from="grow">
      <span>现在交给豆包盯</span>
    </Pill>
  </>;
}

// ---------- 主画面 ----------
export const Ep123: React.FC = () => {
  const t = useT();
  const cam = camAt(t);
  const S = scrollAt(t);
  const showMain = t >= 16.1 && t <= 106.0;
  const sheetSpot = Math.min(p(t, SHEET_SPOT.a, SHEET_SPOT.a + 0.35), 1 - p(t, SHEET_SPOT.b - 0.3, SHEET_SPOT.b));
  const tri = t >= 91.9 && t < 96.6;
  const triV = settle(t, 92.05, 0.6) * (1 - q(t, 96.0, 96.45));
  const TRI_SPOT = [R(60, 15300, 1230, 160), R(60, 15460, 1230, 90), R(60, 15550, 1230, 140)];
  // 浮出卡片的起点：取当时手机里同一块内容的画布位置
  const originOf = (key: CropKey, when: number) => { const cm = camAt(when); const Sx = scrollAt(when); const [x0, y0] = C[key]; const pt = toCanvas(cm, x0, longToScreen(y0, Sx)); return { x: pt.x, y: pt.y, s: cm.z }; };

  return <Frame>
    <AbsoluteFill style={{ background: '#fff' }} />
    <Opening t={t} />
    {/* 三屏对照（T05f）：两侧手机 */}
    {tri && [-1, 1].map((side) => {
      const cm = { ...camAt(t), cx: 960 + side * 480 * triV };
      const g = side === -1 ? 0 : 2;
      return <div key={side} style={{ position: 'absolute', inset: 0, perspective: 2400, zIndex: 12, opacity: Math.min(1, triV * 3) }}>
        <div style={placeStyle(cm)}><PhoneShell><Screen t={t} S={S} revealY={1e9} extra={{ spots: [{ rects: [TRI_SPOT[g]], a: 92.4, b: 96.1 }] }} /></PhoneShell></div>
      </div>;
    })}
    {showMain && <div style={{ position: 'absolute', inset: 0, perspective: 2400, zIndex: 14 }}>
      <div style={placeStyle(cam)}>
        <PhoneShell>
          <Screen t={t} S={S} revealY={revealAt(t)} extra={tri ? { spots: [{ rects: [TRI_SPOT[1]], a: 92.4, b: 96.1 }] } : MAIN_EXTRA} />
          {sheetSpot > 0 && <Spotlight rects={[R(70, 1080, 1180, 280)]} amount={sheetSpot} pad={10} radius={24} feather={10} />}
        </PhoneShell>
      </div>
    </div>}

    {/* S2：影石 Luna Ultra 胶囊 */}
    <Pill text="影石 Luna Ultra" x={1390} y={470} size={64} t={t} a={18.55} b={20.55} from="left" />
    <Pill text="最想买的一台相机" x={1390} y={590} size={40} dark={false} t={t} a={18.9} b={20.55} from="left" />

    {/* S3：3399 */}
    <Card k="shop" scale={0.66} x={968} y={205} t={t} a={43.75} b={49.0} origin={{ x: 560, y: 600, s: 0.2 }} />
    <Big text="¥3399" x={1400} y={470} size={190} t={t} a={45.55} b={49.0} />
    <div style={{ position: 'absolute', left: 1400, top: 610, transform: 'translateX(-50%)', fontFamily: K.body, fontWeight: 600, fontSize: 34, color: K.muted, whiteSpace: 'nowrap',
      opacity: settle(t, 45.8, 0.5) * (1 - p(t, 49.0, 49.35)) * (t > 45.7 ? 1 : 0) }}>抖音 · 影石官方旗舰店 · 国补后</div>
    <Big text="提醒线 ¥3899" x={1250} y={750} size={58} color="#9a9aa2" t={t} a={c(22) + 0.05} b={49.0} strike={p(t, c(22) + 0.55, c(22) + 0.95)} />
    <Pill text="低了 500 元" x={1620} y={750} size={52} t={t} a={c(22) + 1.0} b={49.0} />
    {/* 对比图：从手机里浮出 */}
    <Card k="chart1" scale={0.84} x={423} y={58} pad={20} t={t} a={49.15} b={52.1} origin={{ x: 300, y: 300, s: 0.3 }}>
      <Spotlight rects={[rectInCard('chart1', 0.84, R(95, 5752, 1180, 66))]} amount={Math.min(p(t, 50.4, 50.75), 1 - p(t, 52.0, 52.2))} pad={6} radius={12} feather={6} />
      <Brush r={inCard('chart1', 0.84, HL.ch_line)} prog={p(t, 51.25, 51.7)} />
    </Card>

    {/* S4：第二天 08:23 */}
    <Pill text="第二天早上 08:23 · 自动巡检" x={960} y={150} size={44} t={t} a={56.9} b={58.6} />
    <Card k="fake" scale={0.66} x={968} y={205} t={t} a={60.55} b={65.1} origin={{ x: 560, y: 600, s: 0.2 }} exit="right" />
    <div style={{ position: 'absolute', left: 1400, top: 400, transform: 'translateX(-50%)', fontFamily: K.body, fontWeight: 600, fontSize: 36, color: K.muted, whiteSpace: 'nowrap',
      opacity: settle(t, 61.0, 0.5) * (1 - p(t, 65.1, 65.4)) * (t > 60.9 && t < 65.6 ? 1 : 0) }}>某篇文章写着：</div>
    <Big text="¥2889" x={1400} y={540} size={190} t={t} a={61.2} b={65.1} />
    {t > 62.5 && t < 65.2 && (() => {
      const v = q(t, 62.6, 63.5), x = mix(1820, 1500, v), y = mix(960, 600, v);
      return <Cursor x={x} y={y} scale={1.5} press={0} style={{ zIndex: 70, opacity: 1 - p(t, 64.8, 65.15) }} />;
    })()}
    <Big text="¥2889" x={1400} y={470} size={170} color="#9a9aa2" t={t} a={70.0} b={71.5} strike={p(t, 70.25, 70.65)} />
    <Pill text="Luna Pro 蹭词 · 已排除" x={1400} y={680} size={50} t={t} a={70.6} b={71.5} />

    {/* S5：1 件 → 15 件 */}
    {t > 71.75 && t < 74.7 && (() => {
      const n = t < 72.9 ? 1 : Math.min(15, 1 + Math.floor((t - 72.9) / 0.045));
      const v = settle(t, 71.8, 0.5), o = p(t, 74.3, 74.65);
      return <div style={{ position: 'absolute', left: 960, top: 470, transform: `translate(-50%,-50%) scale(${mix(1.3, 1, v) * (1 - o * 0.3)}) scale(${t > 72.9 && t < 73.6 ? 1 + 0.06 * Math.sin((t - 72.9) * 9) : 1})`,
        opacity: Math.min(1, v * 2) * (1 - o), fontFamily: K.body, fontWeight: 900, fontSize: 240, color: K.ink, whiteSpace: 'nowrap', display: 'flex', alignItems: 'baseline', gap: 24 }}>
        <span style={{ fontVariantNumeric: 'tabular-nums', minWidth: 300, textAlign: 'right' }}>{n}</span><span style={{ fontSize: 120 }}>件</span>
      </div>;
    })()}
    {(['硬盘', '耳机', '洗发水', '抽纸', '牛奶', '咖啡胶囊'] as const).map((s, i) => {
      const a = [77.0, 78.25, 79.5, 80.4, 81.15, 81.85][i];
      if (t < a || t > 82.8) return null;
      const v = settle(t, a, 0.45), o = q(t, 82.19, 82.7);
      return <div key={s} style={{ position: 'absolute', left: mix(1660, 960, o), top: mix(240 + i * 100, 500, o), width: 330, height: 84, transform: `translate(-50%,0) translateX(${(1 - v) * -90}px) scale(${1 - o * 0.6})`,
        opacity: Math.min(1, v * 2) * (1 - o), background: K.ink, color: '#fff', borderRadius: 999, boxShadow: K.capsuleShadow, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: K.body, fontWeight: 900, fontSize: 44, zIndex: 50 }}>{s}</div>;
    })}
    {/* 三个子 Agent 的组名 */}
    {[['数码组', '1–5'], ['洗护组', '6–10'], ['日用组', '11–15']].map(([g, r], i) => <Pill key={g} x={960 + (i - 1) * 480 * triV} y={168} size={46} t={t} a={[92.3, 93.7, 94.6][i]} b={96.0}>
      <span>{g}</span><span style={{ fontSize: 32, color: K.accentDark }}>{r}</span>
    </Pill>)}
    <Pill text="三个子 Agent 同时查" x={960} y={168} size={46} dark={false} t={t} a={91.95} b={92.25} />
    <Pill text="7 处歧义 · 先问我" x={960} y={150} size={46} t={t} a={97.95} b={101.3} />

    {/* S6：表格 → 图 → 吉列 / 索尼 */}
    <ResultCards t={t} xlsOrigin={originOf('xls', 104.3)} />

    {/* S7 */}
    <Ending t={t} />

    <SmileySubtitle cues={SUBS as never} />
    <Audio src={staticFile('media/voice.wav')} />
    <Sounds />
  </Frame>;
};

// ---------- 表格（第二版盯价表主表，01_输入素材/购物盯价表_第二版_20261015.xlsx，单元格按原文压缩）与距离提醒价的图 ----------
type Row = [string, string, string, string, string, boolean?];
const GROUPS: [string, Row[]][] = [
  ['数码产品（1–5）', [
    ['三星 T7 Shield 2TB 黑', '京东自营', '≈¥2379', '裸价，人人可享', '≤¥2300'],
    ['闪迪 Extreme PRO SD 256G', '闪迪京东自营旗舰店', '¥549–589', '挂牌裸价；9 月 ¥359 为贴息活动', '≤¥380'],
    ['罗技 MX Master 3S 石墨黑', '京东 / 天猫官方旗舰店', '≈¥369', '无附加券（10-03 报价）', '≤¥360'],
    ['AirPods Pro 2 USB-C', '京东 Apple 型号页', '≈¥1079', '未注明需 PLUS / 国补，下单需核实', '≤¥999'],
    ['索尼 WH-1000XM5 黑', '京东自营 / 天猫', '≈¥1301.1', '满减 + 95 折 + 首购礼金 + 国补', '≤¥1300'],
  ]],
  ['洗护用品（6–10）', [
    ['海飞丝 丝质柔滑 500g', '京东自营', '实时价未取到', '自营 2 瓶折 ¥34.95/瓶（已过期）', '≤¥25'],
    ['潘婷 乳液修护 500g', '宝洁京东自营', '≈¥34.8', '京东直标，未注券', '≤¥25'],
    ['多芬 深层营润 1kg', '京东百亿补贴', '¥25.9', '百补人人可抢，需蹲名额', '≤¥26', true],
    ['碧柔 水活防晒 50g', '京东自营', '实时价未取到', '2 支装折 ¥45.95/支', '≤¥35'],
    ['汰渍 洗衣液 3kg', '宝洁京东自营', '¥35.9', '秒杀，人人可抢', '≤¥30'],
  ]],
  ['日常消耗品（11–15）', [
    ['维达 超韧 110 抽 × 24 包', '维达京东自营', '≈¥31.91', '拍 4 件满 99 打 9 折，折 ¥28.72', '≤¥28'],
    ['洁柔 黑 Face 27 卷', '天猫旗舰店百补', '¥45', '百补频道下单', '≤¥40'],
    ['金典 纯牛奶 250mL × 12', '京东商城', '¥44.89', 'PLUS 价 ¥28.92 需会员', '≤¥25'],
    ['多趣酷思 美式浓黑 16 粒', '京东百亿补贴', '¥40', '3 盒装折 ¥39.63/盒', '≤¥35'],
    ['吉列 锋隐致顺 4 刀头', '京东百亿补贴', '¥56.8', '百补人人可享，需蹲名额', '≤¥60', true],
  ]],
];
const COLS: [string, number][] = [['商品（规格已确认）', 470], ['店铺', 330], ['当前到手价', 230], ['优惠条件', 500], ['建议提醒价', 170]];
const T_IN = 104.3, T_CHART = 107.3;
function ResultCards({ t, xlsOrigin }: { t: number; xlsOrigin: { x: number; y: number; s: number } }) {
  if (t < T_IN - 0.05 || t > 125.6) return null;
  // 同一张白卡：表格 → 图（T_CHART）→ 让到左边（112.2）
  const TB = { x: 60, y: 44, w: 1800, h: 900 };
  const s2 = 0.66, { w: cw, h: ch } = cropSize('chart2');
  const CB = { x: 960 - (cw * s2 + 40) / 2, y: 58, w: cw * s2 + 40, h: ch * s2 + 40 };
  const s3 = 0.5;
  const LB = { x: 90, y: 150, w: cw * s3 + 40, h: ch * s3 + 40 };
  const enter = settle(t, T_IN, 0.65);
  const m1 = settle(t, T_CHART, 0.6);
  const m2 = settle(t, 112.2, 0.6);
  const out = p(t, 125.03, 125.5);
  const box = (a: typeof TB, b: typeof TB, v: number) => ({ x: mix(a.x, b.x, v), y: mix(a.y, b.y, v), w: mix(a.w, b.w, v), h: mix(a.h, b.h, v) });
  let B = box(box(TB, CB, m1), LB, m2);
  const startBox = { x: xlsOrigin.x, y: xlsOrigin.y, w: 1230 * xlsOrigin.s, h: 140 * xlsOrigin.s };
  B = box(startBox, B, enter);
  const scale = mix(s2, s3, m2);
  const tableOp = 1 - q(t, T_CHART, T_CHART + 0.35);
  const chartOp = q(t, T_CHART + 0.1, T_CHART + 0.45);
  const spotRow = t < 116.79 ? R(90, 57562, 1185, 52) : R(90, 57665, 1185, 52);
  const spotAll = Math.min(p(t, 109.35, 109.7), 1 - p(t, 110.5, 110.71));
  const spotOne = p(t, 110.8, 111.15);
  let n = 0;
  return <>
    <div style={{ position: 'absolute', left: B.x, top: B.y, width: B.w, height: B.h, background: '#fff', borderRadius: 32, boxShadow: '0 24px 46px rgba(0,0,0,0.16)', overflow: 'hidden', zIndex: 40,
      opacity: Math.min(1, enter * 3) * (1 - out), transform: `scale(${1 - out * 0.1})` }}>
      {tableOp > 0 && <div style={{ position: 'absolute', left: 0, top: 0, width: TB.w, height: TB.h, opacity: tableOp, transformOrigin: '0 0', transform: `scale(${B.w / TB.w})` }}>
        <div style={{ position: 'absolute', left: 40, right: 40, top: 26, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: K.body, color: K.ink }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontWeight: 900, fontSize: 36 }}>
            <span style={{ width: 48, height: 48, borderRadius: 12, background: '#1f9d55', color: '#fff', fontSize: 28, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>X</span>
            购物盯价表_第二版_20261015.xlsx
          </div>
          <span style={{ fontWeight: 600, fontSize: 26, color: K.muted }}>15 件 · 规格已确认 · 查询时间 2026-10-15</span>
        </div>
        <div style={{ position: 'absolute', left: 40, top: 96, width: 1720, fontFamily: K.body, fontSize: 24 }}>
          <div style={{ display: 'flex', height: 46, alignItems: 'center', fontWeight: 900, color: '#fff', background: K.ink, borderRadius: 12, paddingLeft: 14 }}>
            {COLS.map(([h, w]) => <span key={h} style={{ width: w }}>{h}</span>)}
          </div>
          {GROUPS.map(([g, rows]) => <React.Fragment key={g}>
            <div style={{ height: 38, display: 'flex', alignItems: 'center', paddingLeft: 14, fontWeight: 900, fontSize: 22, color: K.accent, background: '#f6f3fd', marginTop: 4, borderRadius: 8,
              opacity: settle(t, T_IN + 0.3 + n * 0.05, 0.35) }}>{g}</div>
            {rows.map(([name, shop, now, cond, line, hit]) => {
              const i = n++;
              const v = settle(t, T_IN + 0.3 + i * 0.06, 0.35);
              return <div key={name} style={{ display: 'flex', height: 41, alignItems: 'center', paddingLeft: 14, color: K.ink, opacity: v, transform: `translateY(${(1 - v) * 10}px)`,
                borderBottom: '1px solid #ededf0', background: hit ? 'rgba(133,84,232,0.12)' : 'transparent', whiteSpace: 'nowrap' }}>
                <span style={{ width: COLS[0][1], fontWeight: 900 }}>{i + 1}. {name}</span>
                <span style={{ width: COLS[1][1], fontWeight: 600, color: '#3c3c42' }}>{shop}</span>
                <span style={{ width: COLS[2][1], fontWeight: 900, fontVariantNumeric: 'tabular-nums', color: now.startsWith('实时') ? K.faint : K.ink }}>{now}</span>
                <span style={{ width: COLS[3][1], fontWeight: 500, color: '#55555c', fontSize: 22 }}>{cond}</span>
                <span style={{ width: COLS[4][1], fontWeight: 900, display: 'flex', alignItems: 'center', gap: 8 }}>{line}{hit && <span style={{ fontSize: 18, color: '#fff', background: K.accent, borderRadius: 999, padding: '2px 10px' }}>已达标</span>}</span>
              </div>;
            })}
          </React.Fragment>)}
        </div>
      </div>}
      {chartOp > 0 && <div style={{ position: 'absolute', left: 20 * (B.w / CB.w), top: 20 * (B.w / CB.w), opacity: chartOp }}>
        <LongCrop k="chart2" scale={scale * (B.w / (cw * scale + 40))} />
        <div style={{ position: 'absolute', inset: 0 }}>
          {(() => { const sc = scale * (B.w / (cw * scale + 40)); return <>
            <Spotlight rects={[rectInCard('chart2', sc, R(90, 57555, 1185, 760))]} amount={spotAll} pad={4} radius={12} feather={6} />
            <Spotlight rects={[rectInCard('chart2', sc, spotRow)]} amount={spotOne} pad={4} radius={12} feather={6} />
          </>; })()}
        </div>
      </div>}
    </div>
    {/* 右侧：吉列、索尼原文 */}
    <Card k="gil" scale={0.72} x={800} y={330} t={t} a={112.35} b={116.7} exit="up" origin={{ x: 700, y: 500, s: 0.3 }} zoom={[[112.35, 1], [c(52), 1.14]]}>
      <Brush r={inCard('gil', 0.72, HL.gil568)} prog={p(t, 112.9, 113.3)} />
      <Brush r={inCard('gil', 0.72, HL.gilok)} prog={p(t, c(52) + 0.3, c(52) + 0.7)} />
    </Card>
    <Pill text="已低于提醒线 · 看到就值得入" x={1265} y={640} size={42} t={t} a={c(51) + 0.3} b={116.7} />
    <Card k="sony" scale={0.72} x={800} y={330} t={t} a={116.85} b={125.0} exit="sink" zoom={[[116.85, 1], [c(54), 1.1], [c(55), 1.0], [c(56), 1.12]]}>
      <Brush r={inCard('sony', 0.72, HL.sony1301)} prog={p(t, 117.3, 117.7)} />
      <Brush r={inCard('sony', 0.72, HL.sonystack)} prog={p(t, c(54) + 0.3, c(54) + 0.8)} />
      <Brush r={inCard('sony', 0.72, HL.sony1279)} prog={p(t, c(55) + 0.35, c(55) + 0.9)} />
    </Card>
    <Pill text="压线，但要叠好几个优惠" x={1265} y={640} size={42} t={t} a={c(54) + 0.9} b={c(55) - 0.1} dark={false} />
    <Pill text="¥1279 是海外版 · 已排除" x={1265} y={640} size={42} t={t} a={c(56) + 0.05} b={125.0} />
  </>;
}

// ---------- 收尾：手机当个人助理（Fred v4 反馈：卡通助理太幼稚，改用真实手机画面）----------
// 时间：125.1 登场挥手 → 交代一次（接过清单、点头）→ 每天自己盯（举放大镜、眼睛左右看）→ 分辨真假价（真价打勾、假价打叉、摇头）→ c(60) 退场给清单
const STEP_A = [127.5, 128.45, 129.6];
// 手机当主角：同一部手机三步各换一屏真实录屏（指令 → 08:23 自动触发 → 今日排除的假低价）
const ASSIST_S = [0, 33290, 40560];
function AssistantPhone({ t }: { t: number }) {
  const a0 = 125.15, endA = c(60) - 0.25;
  if (t < a0 || t > endA + 0.5) return null;
  const v = settle(t, a0, 0.6), out = q(t, endA, endA + 0.45);
  const step = t >= STEP_A[2] ? 2 : t >= STEP_A[1] ? 1 : 0;
  // 换屏：0.35s 快滚到下一处
  const S = track<{ S: number }>([{ t: a0, S: ASSIST_S[0], d: 0.01 }, { t: STEP_A[1], S: ASSIST_S[1], d: 0.35 }, { t: STEP_A[2], S: ASSIST_S[2], d: 0.35 }], t, ['S']).S;
  const ry = mix(18, 0, v) + Math.sin((t - a0) * 1.3) * 3 - (step === 0 ? 0 : 0);
  const z = 0.255 * mix(0.85, 1, v) * mix(1, 0.9, out);
  const cam: Cam = { fx: 660, fy: 1434, cx: 600 + (1 - v) * -260, cy: 575 + out * 60, z, ry: ry, rx: 0 };
  const spot = step === 0 ? [R(150, 80, 1140, 212)] : step === 1 ? [R(60, 33490, 1230, 500)] : [R(60, 40660, 1230, 320)];
  return <div style={{ position: 'absolute', inset: 0, perspective: 2400, zIndex: 44, opacity: Math.min(1, v * 2) * (1 - out) }}>
    <div style={placeStyle(cam)}>
      <PhoneShell><Screen t={t} S={S} revealY={1e9} extra={{ spots: [{ rects: spot, a: a0 + 0.4 + (step ? STEP_A[step] - a0 - 0.4 + 0.3 : 0), b: step === 2 ? endA : STEP_A[step + 1] }] }} /></PhoneShell>
    </div>
  </div>;
}

// 第三步的两张价签：真价打勾、假价打叉
function PriceTag({ t, a, mark, x, y, price, note, ok }: { t: number; a: number; mark: number; x: number; y: number; price: string; note: string; ok: boolean }) {
  const endA = c(60) - 0.25;
  if (t < a || t > endA + 0.5) return null;
  const v = settle(t, a, 0.5), m = settle(t, mark, 0.35), out = q(t, endA, endA + 0.45);
  const gray = !ok && m > 0.5;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) translateX(${(1 - v) * -40}px) rotate(${ok ? -3 : 3}deg)`, opacity: Math.min(1, v * 2) * (1 - out),
    background: '#fff', borderRadius: 26, boxShadow: '0 18px 34px rgba(0,0,0,0.14)', padding: '18px 30px 18px 34px', display: 'flex', alignItems: 'center', gap: 22, zIndex: 46, whiteSpace: 'nowrap' }}>
    <div>
      <div style={{ position: 'relative', fontFamily: K.body, fontWeight: 900, fontSize: 64, lineHeight: 1, color: gray ? '#a3a3ab' : K.ink, fontVariantNumeric: 'tabular-nums' }}>{price}
        {!ok && m > 0 && <div style={{ position: 'absolute', left: -6, top: '52%', height: 6, width: `${m * 106}%`, background: '#9a9aa2', borderRadius: 4 }} />}
      </div>
      <div style={{ fontFamily: K.body, fontWeight: 600, fontSize: 26, color: K.muted, marginTop: 8 }}>{note}</div>
    </div>
    <div style={{ width: 74, height: 74, borderRadius: 37, background: ok ? K.accent : '#9a9aa2', display: 'flex', alignItems: 'center', justifyContent: 'center',
      transform: `scale(${mix(1.8, 1, m)})`, opacity: m }}>
      <svg width="40" height="40" viewBox="0 0 24 24">{ok ? <path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        : <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" stroke="#fff" strokeWidth="3.4" fill="none" strokeLinecap="round" />}</svg>
    </div>
  </div>;
}

function Ending({ t }: { t: number }) {
  if (t < 125.1) return null;
  const merge = q(t, c(61) - 0.05, c(61) + 0.45);
  const stepOut = 1 - q(t, c(60) - 0.25, c(60) + 0.2);
  const STEPS = ['交代一次', '每天自己盯', '分辨真假价'];
  return <>
    <AssistantPhone t={t} />
    <Card k="u1" scale={0.39} x={770} y={385} pad={14} t={t} a={STEP_A[0] + 0.2} b={STEP_A[1] - 0.1} origin={{ x: 560, y: 260, s: 0.2 }} />
    <Card k="t0823" scale={0.37} x={768} y={330} pad={14} t={t} a={STEP_A[1] + 0.3} b={STEP_A[2] - 0.05} origin={{ x: 560, y: 300, s: 0.2 }} />
    <Pill text="我想要的个人助理" x={600} y={118} size={50} t={t} a={125.45} b={c(60) - 0.25} />
    {/* 右侧三步：当前一步黑底，做完的变浅 */}
    {STEPS.map((s, i) => {
      const a = STEP_A[i];
      if (t < a) return null;
      const v = settle(t, a, 0.5), done = i < 2 && t >= STEP_A[i + 1] ? settle(t, STEP_A[i + 1], 0.4) : 0;
      return <div key={s} style={{ position: 'absolute', left: 1250, top: 330 + i * 150, transform: `translateY(-50%) translateX(${(1 - v) * 60}px)`, opacity: Math.min(1, v * 2) * stepOut,
        display: 'flex', alignItems: 'center', gap: 22, zIndex: 50 }}>
        <span style={{ width: 70, height: 70, borderRadius: 35, background: done > 0.5 ? '#ececf0' : K.accent, color: done > 0.5 ? K.muted : '#fff', fontFamily: K.body, fontWeight: 900, fontSize: 38,
          display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
        <span style={{ background: done > 0.5 ? '#fff' : K.ink, color: done > 0.5 ? K.muted : '#fff', borderRadius: 999, padding: '20px 40px', fontFamily: K.body, fontWeight: 900, fontSize: 58,
          boxShadow: done > 0.5 ? K.shadow : K.capsuleShadow, whiteSpace: 'nowrap' }}>{s}</span>
      </div>;
    })}
    {/* 第二步：每天早上自己查 */}
    <PriceTag t={t} a={STEP_A[2] + 0.15} mark={130.1} x={975} y={430} price="¥3399" note="官方旗舰店 · 真好价" ok />
    <PriceTag t={t} a={STEP_A[2] + 0.55} mark={shakeAt} x={975} y={610} price="¥2889" note="Luna Pro 蹭词" ok={false} />
    {t >= c(60) && <ShoppingList t={t} a={c(60) + 0.05} x={960} y={500} rowsAt={c(60) + 0.2} scale={mix(0.95, 0.12, merge)} opacity={1 - q(t, c(61) + 0.25, c(61) + 0.5)} />}
    <Pill text="把清单丢给豆包试试" x={960} y={500} size={88} t={t} a={c(61) + 0.3} from="grow" />
  </>;
}
const shakeAt = 130.75;

// ---------- 音效（kit Sfx：齿轮、叮各 ≤2 处，keep 标出） ----------
function Sounds() {
  const L: [string, number, number?, number?, boolean?][] = [
    ['pop', 0.12, 0.35], ['woosh', 2.3, 0.45], ['message', c(3) + 0.62, 0.25], ['message', c(3) + 1.04, 0.25], ['message', c(3) + 1.46, 0.25],
    ['woosh', c(4) + 0.05, 0.5], ['pop', c(4) + 0.1, 0.3], ['slide', c(5) + 0.1, 0.4], ['whoosh-short', c(6), 0.4], ['pop', c(8) + 0.05, 0.4],
    ['woosh', 16.15, 0.5], ['whoosh-short', 18.5, 0.3], ['woosh', 20.62, 0.4], ['typing', c(11), 0.3, 200], ['message', 25.72, 0.5],
    ['whoosh-short', 28.67, 0.35], ['slide', 34.85, 0.4], ['slide', 36.95, 0.35], ['message', 39.4, 0.45],
    ['ding', 41.6, 0.45, 60, true], ['woosh', 43.5, 0.4], ['pop', 45.55, 0.4], ['pop', c(22) + 1.0, 0.35], ['woosh', 49.1, 0.45], ['woosh', 52.16, 0.4],
    ['woosh', 56.64, 0.5], ['pop', 56.9, 0.3], ['woosh', 60.45, 0.4], ['pop', 61.2, 0.35], ['woosh', 65.24, 0.35], ['pop', 70.0, 0.35], ['pop', 70.6, 0.3],
    ['pop', 71.8, 0.4], ['whoosh-short', 72.9, 0.4], ['woosh', 74.32, 0.4],
    ['pop', 77.0, 0.22], ['pop', 78.25, 0.22], ['pop', 79.5, 0.22], ['pop', 80.4, 0.22], ['pop', 81.15, 0.22], ['pop', 81.85, 0.22], ['whoosh-short', 82.2, 0.35],
    ['whoosh-short', 88.27, 0.35], ['woosh', 91.9, 0.45], ['pop', 92.3, 0.3], ['pop', 93.7, 0.3], ['pop', 94.6, 0.3], ['woosh', 96.19, 0.4], ['pop', 97.95, 0.3],
    ['message', 101.5, 0.45], ['woosh', 104.3, 0.45], ['slide', 107.3, 0.4], ['woosh', 112.2, 0.4], ['ding', c(52) + 0.3, 0.4, 60, true], ['slide', 116.85, 0.4], ['pop', c(56) + 0.05, 0.35],
    ['woosh', 125.15, 0.45], ['pop', 127.5, 0.35], ['pop', 128.45, 0.35], ['pop', 129.6, 0.35], ['pop', 130.1, 0.3], ['click', 130.75, 0.35], ['slide', c(60) + 0.05, 0.35], ['woosh', c(61) + 0.15, 0.45], ['pop', c(61) + 0.3, 0.4],
  ];
  return <>{L.map(([n, a, v, d, keep], i) => <Sfx key={i} name={n} at={a} volume={v ?? 0.4} duration={d ?? 60} keep={keep} />)}</>;
}
