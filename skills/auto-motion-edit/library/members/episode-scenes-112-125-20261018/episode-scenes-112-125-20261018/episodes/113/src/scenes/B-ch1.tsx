// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// B 组第一章（S06–S08）：开源和闭源。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, cameraTransform, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, Brand, ClickRing, Cursor, Frame, Sfx, Spotlight, abs, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { BlackPill, sinkStyle } from '../components/episode-kit/ep';
import { INSERT_LAST_CARD, MarkIcon } from '../components/episode-kit/g4';
import { ChapterFlip, HeaderStay, MarkPill, moveBox, sinkK, slam, wd } from '../components/episode-kit/chap';
import { JevCard, Seg } from '../components/e113';
import { Bar, ChefHat, DishGlyph, FileGlyph, LockDark, RecipeBook, ServerGlyph } from './B-icons';

// ============ S06 餐厅（闭源）============
// 动作来源：首帧 = INSERT 末帧大黑卡 → T12k ChapterFlip（121 A-S02 写法）；餐厅三件套沿 113 v1 a-restaurant（菜盘/后厨/菜单），
// 本期重做：卡片逐张加入、每步整组居中（episode-assembly 第 6 节）；“按份付钱”= T14 价签逐个弹出；“菜谱拿不到”= 光标去拿 + 锁抖动（T17d 报错抖动）+ 117 UseCard 叉胶囊；
// 相机推近后厨 = CAM 2D 推近（kit cameraTransform，0.6s 到位）。
const CW_PLATE = 500, CW_KITCHEN = 680, CW_MENU = 500, CARD_H = 560, CY0 = 190, GAP = 40;
const rowX = (ws: number[]) => { const tot = ws.reduce((a, b) => a + b, 0) + GAP * (ws.length - 1); let x = 960 - tot / 2; return ws.map((w) => { const r = x; x += w + GAP; return r; }); };
const P1 = rowX([CW_PLATE]), P2 = rowX([CW_PLATE, CW_KITCHEN]), P3 = rowX([CW_PLATE, CW_KITCHEN, CW_MENU]);
/** 后厨里菜谱的相对位置 */
const RECIPE_REL = { x: 432, y: 196, w: 206, h: 244 };
/** 推近焦点：后厨 + 菜单两张卡的中心（菜谱与价签都完整在画内，左右留 ≥40px） */
const KITCHEN_FOCUS = { x: (P3[1] + P3[2] + CW_MENU) / 2, y: 500, z: 1.22 };
const MENU_ITEMS = [['招牌菜', '¥38'], ['小炒', '¥26'], ['汤品', '¥18']];

function s06Times() {
  const c = (n: number) => cue('S06', n);
  return { C1: c(1), C2: c(2), C3: c(3), END: segSec('S06'), GOOD: wd('S06', 1, '好吃'), ORDER: wd('S06', 3, '点菜'), PAY: wd('S06', 3, '按份付钱'), RECIPE: wd('S06', 3, '菜谱') };
}
/** S06 画面主体（S07 首帧用它的末态） */
function Restaurant({ t, hideRecipe = false }: { t: number; hideRecipe?: boolean }) {
  const { C1, C2, C3, GOOD, ORDER, PAY, RECIPE } = s06Times();
  const ph2 = quintic(t, C2 - 0.05, C2 + 0.55), ph3 = quintic(t, C3 - 0.05, C3 + 0.55);
  const plateX = mix(mix(P1[0], P2[0], ph2), P3[0], ph3);
  const kitX = mix(P2[1], P3[1], ph3);
  const plateIn = settle(t, C1 + 0.1, 0.6), kitIn = settle(t, C2, 0.6), menuIn = settle(t, C3 + 0.05, 0.6);
  const push = quintic(t, RECIPE - 0.1, RECIPE + 0.5);
  const cam = cameraTransform(KITCHEN_FOCUS.x, KITCHEN_FOCUS.y, KITCHEN_FOCUS.z, push);
  // 光标：先点菜单第一行，再去拿菜谱
  const menuX = P3[2];
  const row0 = { x: menuX + 36, y: CY0 + 140, w: CW_MENU - 72, h: 100 };
  const curA = { x: row0.x + row0.w - 70, y: row0.y + 46 };
  const rec = { x: kitX + RECIPE_REL.x, y: CY0 + RECIPE_REL.y };
  const curB = { x: rec.x + 110, y: rec.y + 120 };
  const toRec = quintic(t, RECIPE + 0.05, RECIPE + 0.6);
  const curIn = p(t, ORDER - 0.35, ORDER - 0.1);
  const cx = mix(mix(menuX + CW_MENU + 60, curA.x, curIn), curB.x, toRec), cy = mix(mix(CY0 + CARD_H + 40, curA.y, curIn), curB.y, toRec);
  const shake = clamp((t - (RECIPE + 0.62)) / 0.5) * (1 - clamp((t - (RECIPE + 0.62)) / 0.5));
  const steam = clamp((t - (C1 + 0.4)) / 1.2) > 0 ? 0.5 + 0.5 * Math.sin(t * 3) : 0;
  return <div style={{ position: 'absolute', inset: 0, transformOrigin: '0 0', transform: cam }}>
    {/* 菜盘 */}
    {t >= C1 + 0.1 && <div style={{ ...abs({ x: plateX, y: CY0, w: CW_PLATE, h: CARD_H }), borderRadius: 36, background: '#fff', boxShadow: S.shadow,
      opacity: clamp(plateIn * 3) * (1 - push), transform: `translateY(${(1 - clamp(plateIn)) * 70}px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 70, ...center }}><DishGlyph w={290} steam={steam} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 352, textAlign: 'center', ...textBase(66, 900), color: S.ink }}>一盘好菜</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 452, ...center, gap: 14, opacity: p(t, GOOD, GOOD + 0.3) }}>
        <MarkIcon mark="good" r={26} t={t} at={GOOD} /><span style={{ ...textBase(42, 900), color: S.muted }}>很好吃</span>
      </div>
    </div>}
    {/* 后厨（别人的） */}
    {t >= C2 && <div style={{ ...abs({ x: kitX, y: CY0, w: CW_KITCHEN, h: CARD_H }), borderRadius: 36, background: S.dark, boxShadow: S.capsuleShadow, overflow: 'hidden',
      opacity: clamp(kitIn * 3), transform: `translateY(${(1 - clamp(kitIn)) * 70}px)` }}>
      {/* 遮阳棚 */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 60, display: 'flex' }}>
        {Array.from({ length: 10 }).map((_, i) => <div key={i} style={{ flex: 1, background: i % 2 ? '#fff' : '#2f2f35', borderRadius: '0 0 30px 30px' }} />)}
      </div>
      <div style={{ position: 'absolute', left: 54, top: 100 }}><span style={{ ...textBase(76, 900), color: '#fff' }}>后厨</span></div>
      <div style={{ position: 'absolute', left: 54, top: 196, opacity: p(t, C2 + 0.25, C2 + 0.55) }}><span style={{ ...textBase(44, 900), color: '#c9c9cf' }}>在别人那里</span></div>
      <div style={{ position: 'absolute', left: 70, top: 280 }}><ChefHat w={180} /></div>
      {!hideRecipe && <RecipeBook box={{ x: RECIPE_REL.x, y: RECIPE_REL.y, ...{ w: RECIPE_REL.w, h: RECIPE_REL.h } }} shake={shake} />}
    </div>}
    {/* 菜单 */}
    {t >= C3 + 0.05 && <div style={{ ...abs({ x: menuX, y: CY0, w: CW_MENU, h: CARD_H }), borderRadius: 36, background: '#fff', boxShadow: S.shadow,
      opacity: clamp(menuIn * 3), transform: `translateY(${(1 - clamp(menuIn)) * 70}px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', ...textBase(60, 900), color: S.ink }}>菜单</div>
      {MENU_ITEMS.map(([n, pr], i) => {
        const tag = settle(t, PAY + i * 0.16, 0.4);
        const picked = i === 0 ? p(t, ORDER, ORDER + 0.2) : 0;
        return <div key={i} style={{ position: 'absolute', left: 36, top: 140 + i * 124, width: CW_MENU - 72, height: 100, borderRadius: 22, background: picked > 0.5 ? S.dark : '#f3f3f5',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px' }}>
          <span style={{ ...textBase(46, 900), color: picked > 0.5 ? '#fff' : S.ink }}>{n}</span>
          {t >= PAY + i * 0.16 && <span style={{ ...textBase(44, 900), color: picked > 0.5 ? S.accentDark : S.accent, opacity: clamp(tag * 3), transform: `scale(${mix(1.5, 1, clamp(tag))})`, display: 'inline-block' }}>{pr}<span style={{ fontSize: 32, color: picked > 0.5 ? '#c9c9cf' : S.muted }}> / 份</span></span>}
        </div>;
      })}
    </div>}
    {t >= C3 + 0.05 && <ClickRing x={curA.x + 8} y={curA.y + 6} t={t} at={ORDER} />}
    {t >= ORDER - 0.35 && !hideRecipe && <Cursor x={cx} y={cy} press={clamp(1 - Math.abs(t - ORDER) / 0.12)} />}
    {/* 菜谱拿不到（后厨下沿居中） */}
    {!hideRecipe && <MarkPillAt t={t} at={RECIPE + 0.7} cx={kitX + CW_KITCHEN / 2} cy={CY0 + CARD_H - 62} text="菜谱拿不到" />}
  </div>;
}
function MarkPillAt({ t, at, cx, cy, text }: { t: number; at: number; cx: number; cy: number; text: string }) {
  return <MarkPill t={t} at={at} cx={cx} cy={cy} mark="bad" text={text} size={46} />;
}

export const S06: React.FC = () => {
  const t = useT();
  const { C1, END } = s06Times();
  const FLIP = 0.7, TITLE = 1.1, COLLAPSE = C1 - 0.35;
  const T = s06Times();
  return <Frame brand={false}>
    <ChapterFlip t={t} ch={1} fromBox={INSERT_LAST_CARD} flipAt={FLIP} titleAt={TITLE} collapseAt={COLLAPSE} />
    {t < 0.4 && <Img src={staticFile('media/insert-last.png')} style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, zIndex: 72, opacity: 1 - p(t, 0.04, 0.36) }} />}
    {t >= COLLAPSE + 0.5 && <HeaderStay t={t} ch={1} />}
    <Restaurant t={t} />
    <BlackPill t={t} cx={960} cy={110} text="闭源 = 去餐厅吃饭" keyWord="闭源" size={54} at={C1 + 0.15} out={T.RECIPE - 0.2} />
    {t < COLLAPSE + 0.1 ? <Brand dark /> : <Brand />}
    <Sfx name="woosh" at={0.02} volume={0.45} />
    <Sfx name="pop" at={FLIP} volume={0.35} />
    <Sfx name="slide" at={COLLAPSE} volume={0.35} />
    <Sfx name="pop" at={C1 + 0.1} volume={0.4} />
    <Sfx name="pop" at={T.GOOD} volume={0.3} />
    <Sfx name="whoosh-short" at={T.C2} volume={0.35} />
    <Sfx name="whoosh-short" at={T.C3} volume={0.35} />
    <Sfx name="click" at={T.ORDER} volume={0.45} />
    {[0, 1, 2].map((i) => <Sfx key={i} name="pop" at={T.PAY + i * 0.16} volume={0.3} />)}
    <Sfx name="whoosh-short" at={T.RECIPE - 0.1} volume={0.3} />
    <Sfx name="click" at={T.RECIPE + 0.6} volume={0.4} />
    <Sfx name="pop" at={T.RECIPE + 0.7} volume={0.4} />
  </Frame>;
};

// ============ S07 菜谱公开 → 模型下载到自己的机器 ============
// 动作来源：同一本菜谱（S06）从后厨飞出放大 → 锁梁抬起（113 v1 T04f KeyUnlock）→ T01f 黑胶囊章“公开”砸下；
// 菜谱翻成模型文件卡（T05 卡片翻面）→ 116 s08-FileRow 文件卡 + 下载进度 → 飞进“你的机器”（T09l 交给对象）→ 三枚用法黑胶囊逐个砸出（T01f）。
const BOOK: Box = { x: 725, y: 200, w: 470, h: 556 };
const FILEC: Box = { x: 200, y: 230, w: 600, h: 480 };
const MACH: Box = { x: 1120, y: 210, w: 600, h: 520 };
const MACH2: Box = { x: 660, y: 165, w: 600, h: 520 };
function s07Times() {
  const c = (n: number) => cue('S07', n);
  return { C1: c(1), C2: c(2), C3: c(3), END: segSec('S07'), PUB: wd('S07', 0, '公开') };
}
/** 菜谱在 S06 末态（相机推满）下的屏幕位置 */
function recipeScreenBox(): Box {
  const z = KITCHEN_FOCUS.z, fx = KITCHEN_FOCUS.x, fy = KITCHEN_FOCUS.y;
  const x = P3[1] + RECIPE_REL.x, y = CY0 + RECIPE_REL.y;
  return { x: 960 + (x - fx) * z, y: 540 + (y - fy) * z, w: RECIPE_REL.w * z, h: RECIPE_REL.h * z };
}
const USES = ['本地跑', '随便改', '不限次数'];
function S07View({ t }: { t: number }) {
  const { C1, C2, C3, PUB } = s07Times();
  const fly = quintic(t, 0.1, 0.65);
  const open = p(t, 0.7, 1.0);
  const toFile = quintic(t, C1 - 0.05, C1 + 0.5);
  const flip = clamp((t - (C1 - 0.05)) / 0.4);
  const bookBox = moveBox(moveBox(recipeScreenBox(), BOOK, fly), FILEC, toFile);
  const machIn = settle(t, C1 + 0.3, 0.6);
  const dl = p(t, C1 + 0.4, C2 - 0.1);
  const into = quintic(t, C2 - 0.05, C2 + 0.45);
  const recenter = quintic(t, C2 + 0.45, C2 + 1.0);
  const machBox = moveBox(MACH, MACH2, recenter);
  const slot: Box = { x: machBox.x + 70, y: machBox.y + 330, w: machBox.w - 140, h: 116 };
  const fileNow = moveBox(bookBox, slot, into);
  const running = t >= C2 + 0.45 ? 1 : 0;
  const stampE = slam(t, PUB, 0.26, 1.7);
  return <>
    {/* 下载连线 */}
    {t >= C1 + 0.2 && into < 1 && <div style={{ position: 'absolute', left: FILEC.x + FILEC.w + 30, top: FILEC.y + FILEC.h / 2 - 5, width: MACH.x - FILEC.x - FILEC.w - 60, height: 10, borderRadius: 5, background: '#e6e6ea', opacity: (1 - into) * p(t, C1 + 0.2, C1 + 0.5) }}>
      <div style={{ width: `${dl * 100}%`, height: '100%', borderRadius: 5, background: S.dark }} />
      <div style={{ position: 'absolute', left: '50%', top: -96, transform: 'translateX(-50%)', height: 72, padding: '0 30px', borderRadius: 36, background: S.dark, ...center, gap: 12, boxShadow: S.capsuleShadow }}>
        <svg width={36} height={36} viewBox="0 0 24 24"><path d="M12 4v12M6 11l6 6 6-6M5 20h14" stroke="#fff" strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <span style={{ ...textBase(40, 900), color: '#fff' }}>下载</span>
      </div>
    </div>}
    {/* 你的机器 */}
    {t >= C1 + 0.3 && <div style={{ ...abs(machBox), borderRadius: 36, background: '#fff', boxShadow: S.shadow, opacity: clamp(machIn * 3), transform: `translateY(${(1 - clamp(machIn)) * 70}px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 48, ...center }}><ServerGlyph w={220} running={running} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 246, textAlign: 'center', ...textBase(62, 900), color: S.ink }}>你的机器</div>
      {running > 0 && <div style={{ position: 'absolute', right: 28, top: 26, height: 56, padding: '0 20px', borderRadius: 28, background: '#f0f0f2', ...center, gap: 10, opacity: p(t, C2 + 0.45, C2 + 0.7) }}>
        <span style={{ width: 16, height: 16, borderRadius: 8, background: '#19191c' }} /><span style={{ ...textBase(32, 900), color: '#19191c' }}>运行中</span>
      </div>}
    </div>}
    {/* 菜谱 → 文件卡（同一对象） */}
    {(() => {
      const b = fileNow;
      const isFile = flip >= 0.5;
      const sx = Math.abs(Math.cos(flip * Math.PI));
      if (!isFile) return <div style={{ position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, transform: `scaleX(${t >= C1 - 0.05 ? sx : 1})`, zIndex: 20 }}>
        <RecipeBook box={{ x: 0, y: 0, w: b.w, h: b.h }} open={open} />
        {t >= PUB && <div style={{ position: 'absolute', right: -40, top: b.h * 0.56, transform: `rotate(-10deg) scale(${stampE.s})`, opacity: stampE.o, height: 92, padding: '0 34px', borderRadius: 46, background: S.dark, ...center, boxShadow: S.capsuleShadow }}>
          <span style={{ ...textBase(52, 900), color: S.accentDark }}>公开</span>
        </div>}
      </div>;
      const k = b.h / FILEC.h;
      const small = into > 0.5;
      return <div style={{ ...abs(b), borderRadius: 30 * Math.max(0.6, k), background: S.dark, boxShadow: S.capsuleShadow, transform: `scaleX(${sx})`, zIndex: 20, overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: small ? 'flex-start' : 'center', flexDirection: small ? 'row' : 'column', gap: small ? 18 : 16, paddingLeft: small ? 26 : 0 }}>
        <FileGlyph w={small ? 48 : 120} />
        <span style={{ ...textBase(small ? 44 : 70, 900), color: '#fff' }}>JEV-27B</span>
        {!small && <span style={{ ...textBase(40, 900), color: '#c9c9cf' }}>模型文件</span>}
        {!small && <Bar x={50} y={b.h - 56} w={b.w - 100} h={16} v={dl} color={S.accentDark} track="#3a3a40" />}
      </div>;
    })()}
    {/* 三枚用法 */}
    {USES.map((u, i) => {
      const at = C3 + 0.1 + i * 0.32;
      const size = 48, H = size * 1.9, w = textWidth(u, size) * 1.03 + H * 0.9, gap = 40;
      const ws = USES.map((s) => textWidth(s, size) * 1.03 + H * 0.9);
      const tot = ws.reduce((a, b2) => a + b2, 0) + gap * 2;
      const left = 960 - tot / 2 + ws.slice(0, i).reduce((a, b2) => a + b2, 0) + gap * i;
      const sl = slam(t, at, 0.26, 1.5);
      if (t < at) return null;
      return <div key={i} style={{ position: 'absolute', left, top: 730, width: w, height: H, borderRadius: H / 2, background: S.dark, boxShadow: S.capsuleShadow, ...center, transform: `scale(${sl.s})`, opacity: sl.o, zIndex: 30 }}>
        <span style={{ ...textBase(size, 900), color: '#fff' }}>{u}</span>
      </div>;
    })}
  </>;
}
export const S07: React.FC = () => {
  const t = useT();
  const { C1, C2, C3, END, PUB } = s07Times();
  const S6END = segSec('S06') - 1 / 60;
  const sink = quintic(t, 0.12, 0.6);
  return <Frame brand={false}>
    <HeaderStay t={t} ch={1} />
    {sink < 1 && <div style={{ ...sinkStyle(sink) }}><Restaurant t={S6END} hideRecipe /></div>}
    <S07View t={t} />
    <BlackPill t={t} cx={960} cy={112} text="开源 = 菜谱公开了" keyWord="开源" size={54} at={0.25} out={C1 - 0.2} />
    <Brand />
    <Sfx name="whoosh-short" at={0.1} volume={0.4} />
    <Sfx name="click" at={0.75} volume={0.4} />
    <Sfx name="pop" at={PUB} volume={0.5} />
    <Sfx name="woosh" at={C1 - 0.05} volume={0.4} />
    <Sfx name="whoosh-short" at={C2 - 0.05} volume={0.35} />
    {[0, 1, 2].map((i) => <Sfx key={i} name="pop" at={C3 + 0.1 + i * 0.32} volume={0.35} />)}
  </Frame>;
};

// ============ S08 JEV-27B 是谁做的 ============
// 动作来源：真实模型卡 = 108 大播放组件（deploy.mp4 1.0s 冻结帧，按源像素推近）+ INT02 局部蒙版聚焦（kit Spotlight）；
// 卡片收成谱系链右节点（T09l 对象接走）；左节点 = S01/S02 的 JEV 黑卡（官方，上锁）；“输出”= 答案标签沿线流动（T13d RequestTrip 的流动胶囊）；
// 底座 = T13a StackLayers 从下托起；段尾沉出（sinkStyle），只留章节头。
const CARDWIN: Box = { x: 440, y: 215, w: 1040, h: 669 };
const CARD_V = { fx: 646, fy: 520, s: 1.733 };
const NODE_R: Box = { x: 1180, y: 240, w: 640, h: 412 };
const NODE_L: Box = { x: 100, y: 240, w: 640, h: 412 };
const BASE: Box = { x: 1180, y: 700, w: 640, h: 130 };
/** 源像素矩形 → 卡窗内坐标 */
const inWin = (box: Box, v: { fx: number; fy: number; s: number }, r: Box): Box => ({ x: (r.x - v.fx) * v.s + box.w / 2, y: (r.y - v.fy) * v.s + box.h / 2, w: r.w * v.s, h: r.h * v.s });
const SRC_NAME: Box = { x: 410, y: 368, w: 132, h: 34 };
const SRC_OWNER: Box = { x: 410, y: 346, w: 76, h: 24 };
const SRC_QWEN: Box = { x: 640, y: 434, w: 200, h: 30 };
const CHIPS = ['常规', '物流配送', '需要复核', '售前咨询', '退款退换'];
export const S08: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S08', n);
  const C1 = c(1), C2 = c(2), C3 = c(3), END = segSec('S08');
  const S7END = segSec('S07') - 1 / 60;
  const prevSink = quintic(t, 0.02, 0.45);
  const winIn = settle(t, 0.08, 0.6);
  const shrink = quintic(t, C2 - 0.05, C2 + 0.55);
  const wbox = moveBox(CARDWIN, NODE_R, shrink);
  const v = { fx: CARD_V.fx, fy: CARD_V.fy, s: CARD_V.s * (wbox.w / CARDWIN.w) };
  const spotName = p(t, 0.3, 0.6) * (1 - p(t, C1 - 0.1, C1 + 0.1));
  const spotOwner = p(t, C1 + 0.05, C1 + 0.35) * (1 - p(t, C2 - 0.2, C2));
  const spotQwen = p(t, C3 + 0.1, C3 + 0.4);
  const leftIn = settle(t, C2 + 0.2, 0.6);
  const baseIn = settle(t, C3 + 0.05, 0.6);
  const lift = p(t, C3 + 0.05, C3 + 0.5);
  const sink = sinkK(t, END);
  const rects = spotName > 0 ? [inWin(wbox, v, SRC_NAME)] : spotOwner > 0 ? [inWin(wbox, v, SRC_OWNER)] : spotQwen > 0 ? [inWin(wbox, v, SRC_QWEN)] : [];
  const amt = Math.max(spotName, spotOwner, spotQwen);
  const lineX0 = NODE_L.x + NODE_L.w + 24, lineX1 = NODE_R.x - 24, lineY = NODE_L.y + NODE_L.h / 2;
  return <Frame brand={false}>
    <HeaderStay t={t} ch={1} />
    {prevSink < 1 && <div style={{ ...sinkStyle(prevSink) }}><S07View t={S7END} /></div>}
    <div style={{ ...sinkStyle(sink) }}>
      {/* 左：官方 JEV */}
      {t >= C2 + 0.2 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(leftIn * 3), transform: `translateY(${(1 - clamp(leftIn)) * 60}px)` }}>
        <JevCard box={NODE_L} label="官方 JEV" lock={1} sub="闭源" />
      </div>}
      {/* 连线 + 流动的输出标签 */}
      {t >= C2 + 0.3 && <>
        <div style={{ position: 'absolute', left: lineX0, top: lineY - 4, width: (lineX1 - lineX0) * p(t, C2 + 0.3, C2 + 0.7), height: 8, borderRadius: 4, background: S.dark }} />
        <div style={{ position: 'absolute', left: lineX1 - 24, top: lineY - 22, width: 0, height: 0, borderTop: '22px solid transparent', borderBottom: '22px solid transparent', borderLeft: `30px solid ${S.dark}`, opacity: p(t, C2 + 0.6, C2 + 0.75) }} />
        {[0].map(() => {
          // 一次只流过一枚输出标签（不重叠），依次换内容
          const per = 0.9, st = C2 + 0.5;
          if (t < st) return null;
          const i = Math.floor((t - st) / per) % CHIPS.length, ch = CHIPS[i];
          const u = ((t - st) % per) / per;
          const x = mix(lineX0 + 10, lineX1 - 190, u);
          return <div key={i} style={{ position: 'absolute', left: x, top: lineY - 86, height: 60, padding: '0 22px', borderRadius: 30, background: '#fff', boxShadow: '0 8px 18px rgba(0,0,0,0.16)', ...center, opacity: clamp(u * 6) * clamp((1 - u) * 6) }}>
            <span style={{ ...textBase(32, 900), color: S.ink }}>{ch}</span>
          </div>;
        })}
        <div style={{ position: 'absolute', left: (lineX0 + lineX1) / 2 - 220, width: 440, top: lineY + 34, textAlign: 'center', lineHeight: 1.3, opacity: p(t, C2 + 0.5, C2 + 0.8) }}>
          <span style={{ ...textBase(40, 900), color: S.ink, whiteSpace: 'normal' }}>拿它的<span style={{ color: S.accent }}>输出</span><br />来训练</span>
        </div>
      </>}
      {/* 底座（从下托起） */}
      {t >= C3 + 0.05 && <div style={{ ...abs(BASE), borderRadius: 28, background: S.dark, boxShadow: S.capsuleShadow, ...center, gap: 22, opacity: clamp(baseIn * 3), transform: `translateY(${(1 - clamp(baseIn)) * 80}px)` }}>
        <span style={{ ...textBase(36, 900), color: '#c9c9cf' }}>底座</span>
        <span style={{ ...textBase(44, 900), color: '#fff' }}>阿里千问 <span style={{ color: S.accentDark }}>Qwen3.8 · 27B</span></span>
      </div>}
      {/* 真实模型卡（大窗 → 右节点） */}
      {t >= 0.08 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(winIn * 3), transform: `translateY(${(1 - clamp(winIn)) * 80 - 22 * lift}px)` }}>
        <Seg src="media/deploy.mp4" at={0} until={END + 1} from={1.0} freeze box={wbox} view={v} radius={mix(28, 30, shrink)} shadow={S.shadow}>
          <Spotlight rects={rects} amount={amt} dim={0.55} pad={8} radius={10} />
        </Seg>
        {/* 卡上的说明 */}
        <BlackPillAt t={t} at={C1 + 0.25} out={C2 - 0.15} cx={960} cy={128} text="另一个团队做的：autotrust" keyWord="autotrust" />
        {shrink > 0.95 && <div style={{ position: 'absolute', left: NODE_R.x, width: NODE_R.w, top: NODE_R.y + 22, ...center, opacity: p(t, C2 + 0.5, C2 + 0.8), zIndex: 5 }}>
          <div style={{ height: 84, padding: '0 34px', borderRadius: 42, background: S.dark, boxShadow: S.capsuleShadow, ...center, gap: 14 }}>
            <span style={{ ...textBase(44, 900), color: '#fff' }}>开源 <span style={{ color: S.accentDark }}>JEV-27B</span></span>
            <span style={{ ...textBase(34, 900), color: '#c9c9cf' }}>· autotrust</span>
          </div>
        </div>}
      </div>}
    </div>
    <Brand />
    <Sfx name="whoosh-short" at={0.05} volume={0.4} />
    <Sfx name="pop" at={0.3} volume={0.3} />
    <Sfx name="pop" at={C1 + 0.25} volume={0.35} />
    <Sfx name="woosh" at={C2 - 0.05} volume={0.4} />
    <Sfx name="slide" at={C3 + 0.05} volume={0.35} />
    <Sfx name="whoosh-short" at={END - 0.4} volume={0.3} />
  </Frame>;
};
function BlackPillAt({ t, at, out, cx, cy, text, keyWord }: { t: number; at: number; out: number; cx: number; cy: number; text: string; keyWord: string }) {
  return <BlackPill t={t} cx={cx} cy={cy} text={text} keyWord={keyWord} size={50} at={at} out={out} />;
}
export { LockDark };
