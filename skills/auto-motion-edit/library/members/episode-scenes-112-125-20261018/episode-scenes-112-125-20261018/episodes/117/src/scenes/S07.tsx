// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S07：shared UseCard + v2b PageView/viewAt（截图镜头）+ kit Spotlight（MarkBox）+ T09l LinkCarry 的复制键 → 勾 + T09m 的 return 键帽 + shared TermWindow。
// 首帧 = S06 末态（白画布 + TERM_MAIN 空提示符）→ 终端整窗缩小退到下方 → 三张 UseCard 依次落下（USE_CARDS）
// → “第一，装工具”：卡 1 变黑、长成浅色浏览器窗口，里面是 Claude Code 官方 Quickstart 真实截图，窗口长开时镜头已经对准“Step 1: Install Claude Code”和安装命令框
// → “就是一行命令”：局部蒙版只亮命令框 → “复制”：光标点复制键（变勾）→ “粘贴”：终端从下方压上来，命令粘进提示符 → “回车”：return 键帽按下，出安装输出和绿色 ✓
// → “就装好了”：终端实心缩进卡 1，网页窗口整张缩成卡 1 大小，黑面从左扫满、换回“第一 装工具”，卡 1 打勾。
// 末态（跨组交接 A→B，严格）：三张卡在 USE_CARDS，卡 1 done=1、active=0，卡 2、3 默认（UseCard 现为黑卡）；画面上没有其他东西。
import React from 'react';
import { S, clamp, mix, p, q, springAt } from '../kit/theme';
import { Box, ClickRing, Cursor, Frame, MacWindow, Sfx, between, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { TERM_MAIN, USE_CARDS } from '../components/handoff';
import { TLine, TermWindow, UseCard } from '../components/shared';
import { MarkBox, PageView, toScreen, viewAt } from '../components/v2b-kit';
import { FS, KeyCap, MAIN_POSE, Pose, Posed, cursorPath, keyDown, poseMix, rich, tipToCursor } from '../components/s01-Term';
import { CheckIcon, INSTALL_CMD } from '../components/s02-Install';

const ID = 'S07';
const WIN: Box = { x: 120, y: 140, w: 1680, h: 760 };
const BAR = 64;
const SRC = { w: 3200, h: 2000 };
const CODE = { x: 854, y: 1608, w: 1440, h: 104 };     // 截图里的安装命令框（实测）
const COPY = { x: 2172, y: 1657 };                      // 复制键中心（实测）
const BELOW: Pose = { cx: 960, cy: 772, k: 0.25 };
const TERM7_FS = 30;

export const S07: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue(ID, n);
  const END = segSec(ID);

  // —— 终端退到下方 ——
  const sh = q(t, 0.18, 0.72);
  const OUT = c(3) + 0.04;
  const termOut = q(t, OUT, OUT + 0.3);
  const pose = poseMix(MAIN_POSE, BELOW, sh);
  // —— 三张卡落下 ——
  const DROP = [c(1) + 0.35, c(1) + 0.6, c(1) + 0.85];
  // —— 卡 1 → 浏览器窗口 ——
  const ACT = c(3);
  const GROW = ACT + 0.22, grow = q(t, GROW, GROW + 0.5);
  const SHRINK = c(7) + 0.1, shrink = q(t, SHRINK, SHRINK + 0.36);
  // 卡 1 选中时是抬起放大的黑卡（UseCard active：上移 14、放大 1.05），窗口从这个形状长出来
  const U0 = USE_CARDS[0];
  const LIFTED: Box = { x: U0.x - U0.w * 0.025, y: U0.y - U0.h * 0.025 - 14, w: U0.w * 1.05, h: U0.h * 1.05 };
  const win = shrink > 0 ? between(WIN, U0, shrink) : between(LIFTED, WIN, grow);
  const f = win.w / WIN.w;
  const RISE = c(6) + 0.25;
  // 卡 1 长开时直接就是推近后的镜头（一次到位，不再二次慢推）
  const view0 = viewAt(t, { box: { x: 0, y: 0, w: WIN.w, h: WIN.h - BAR }, fx: 1574, fy: 1405, s: 1.05, r: 0 }, [
    { t: RISE, dur: 0.4, to: { fy: 1575 } },
  ]);
  const view = { ...view0, box: { x: 0, y: 0, w: win.w, h: win.h - BAR * f }, s: view0.s * f };
  const MARK = c(5) + 0.12;
  // —— 复制 ——
  const CLICK = c(6) + 0.06;
  const copied = p(t, CLICK, CLICK + 0.3);
  const cs = toScreen(view0, COPY.x, COPY.y);
  const copyAt = { x: WIN.x + cs.x, y: WIN.y + BAR + cs.y };
  // 光标先沿命令行划过（指着“就是一行命令”），再去点复制键
  const HOV = c(5) + 0.9;
  const hs = toScreen(view0, 1150, 1660);
  const hov = { x: WIN.x + hs.x, y: WIN.y + BAR + hs.y + 12 };
  const tip = cursorPath(t, [{ t: 0, x: 1420, y: 1000 }, { t: HOV, x: hov.x, y: hov.y, dur: 0.5 }, { t: HOV + 0.75, x: hov.x + 480, y: hov.y, dur: 0.6 },
    { t: CLICK, x: copyAt.x, y: copyAt.y, dur: 0.5 }, { t: CLICK + 0.7, x: 1250, y: 640, dur: 0.4 }]);
  const curOn = clamp((t - (HOV - 0.55)) / 0.12) * (1 - clamp((t - SHRINK + 0.15) / 0.12));
  // —— 终端压上来、粘贴、回车 ——
  const TBOX: Box = { x: 300, y: 694, w: 1320, h: 200 };
  const rise = p(t, RISE, RISE + 0.32);
  const PASTE = RISE + 0.26, ENTER = PASTE + 0.18;
  const term2 = { ...TBOX, y: mix(1120, TBOX.y, rise) };
  // 收回时终端实心整窗缩小、飞进卡 1 中心（不做半透明）
  const tq = q(t, SHRINK - 0.1, SHRINK + 0.18);
  const c1 = { x: USE_CARDS[0].x + USE_CARDS[0].w / 2, y: USE_CARDS[0].y + USE_CARDS[0].h / 2 };
  const tcx = TBOX.x + TBOX.w / 2, tcy = TBOX.y + TBOX.h / 2;
  const lines: TLine[] = [{ text: t >= PASTE ? INSTALL_CMD : '', kind: 'cmd' }];
  if (t >= ENTER + 0.1) lines.push({ text: 'Installing Claude Code native build...', kind: 'out' });
  if (t >= ENTER + 0.26) lines.push({ text: rich(<span>✓ Claude Code installed</span>), kind: 'ok' });
  const retIn = p(t, PASTE - 0.12, PASTE + 0.05) * (1 - q(t, ENTER + 0.35, ENTER + 0.43));
  // —— 卡 1 打勾 ——
  const DONE = SHRINK + 0.36;
  const done = t >= DONE ? springAt(t, DONE, 0.3) : 0;
  // 黑卡 ↔ 白窗口：黑面用横向擦出/擦入（实心，不做半透明溶解）
  const darkIn = grow < 1 && shrink <= 0 ? 1 - clamp(grow / 0.6) : 0;          // 长开：黑面向右退
  const darkBack = clamp((shrink - 0.35) / 0.35);                               // 收回：黑面从左扫满
  const cardText = clamp((shrink - 0.72) / 0.22);

  const cp = tipToCursor(tip.x, tip.y);
  const showWin = t >= GROW && t < DONE;
  return <Frame>
    {/* 三张卡（卡 1 长成窗口期间先不画卡 1） */}
    {USE_CARDS.map((b, i) => {
      if (t < DROP[i]) return null;
      if (i === 0 && showWin) return null;
      const d = springAt(t, DROP[i], 0.55);
      return <div key={i} style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - Math.min(1, d)) * -160}px)`, opacity: clamp((t - DROP[i]) / 0.08) }}>
        <UseCard box={b} i={i} active={i === 0 && t >= ACT && t < DONE ? 1 : 0} done={i === 0 ? done : 0} />
      </div>;
    })}

    {/* 小终端：退到下方，讲“装工具”时沉出画面 */}
    {termOut < 1 && <Posed pose={{ ...pose, cy: pose.cy + termOut * 420 }}>
      <TermWindow box={TERM_MAIN} t={t} fontSize={FS} lines={[{ text: '', kind: 'cmd' }]} />
    </Posed>}

    {/* 卡 1 ↔ 浏览器窗口（Claude Code 官方 Quickstart 真实截图） */}
    {showWin && <MacWindow box={win} light bar={BAR * f * (shrink > 0 ? 1 - shrink : 1)} radius={mix(S.radius, 30, shrink > 0 ? 1 - shrink : grow)} title={f > 0.6 ? 'Quickstart - Claude Code Docs' : undefined} shadow={grow < 1 || shrink > 0 ? S.capsuleShadow : undefined}>
      <div style={{ position: 'absolute', inset: 0 }}>
        <PageView src="media/claude-quickstart-install.png" srcW={SRC.w} srcH={SRC.h} view={view} shadow="none">
          <MarkBox t={t} at={MARK} until={SHRINK - 0.3} x={CODE.x} y={CODE.y} w={CODE.w} h={CODE.h} s={view.s} pad={12} />
          {copied > 0 && <div style={{ position: 'absolute', left: COPY.x - 25, top: COPY.y - 24, width: 50, height: 48, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CheckIcon size={40} color={S.accent} draw={copied} />
          </div>}
        </PageView>
      </div>
      {/* 卡 1 的黑底：长开时褪掉 */}
      {darkIn > 0 && <div style={{ position: 'absolute', left: 0, top: -BAR * f, right: 0, bottom: 0, background: S.dark, clipPath: `inset(0 0 0 ${(1 - darkIn) * 100}%)` }} />}
      {darkBack > 0 && <div style={{ position: 'absolute', left: 0, top: -BAR * f, right: 0, bottom: 0, background: S.dark, clipPath: `inset(0 ${(1 - darkBack) * 100}% 0 0)` }} />}
    </MacWindow>}

    {/* 终端从下方压上来 */}
    {/* 收回后半段：同一张白卡里换成卡 1 的字（白卡叠白卡，只换内容，不发灰） */}
    {showWin && cardText > 0 && <div style={{ position: 'absolute', inset: 0, opacity: cardText }}><UseCard box={win} i={0} /></div>}{/* 黑卡叠黑卡，只换字 */}

    {t >= RISE && tq < 1 && <div style={{ position: 'absolute', inset: 0, transformOrigin: `${tcx}px ${tcy}px`,
      transform: tq > 0 ? `translate(${(c1.x - tcx) * tq}px, ${(c1.y - tcy) * tq}px) scale(${mix(1, 0.04, tq)})` : undefined }}>
      <TermWindow box={term2} t={t} fontSize={TERM7_FS} lines={lines} caret={t < ENTER || t > ENTER + 0.3} />
    </div>}
    {retIn > 0 && <KeyCap box={{ x: 1650, y: 740, w: 200, h: 104 }} label="return" down={keyDown(t, ENTER, ENTER + 0.18)} dark={keyDown(t, ENTER, ENTER + 0.18)}
      style={{ opacity: retIn, transform: `translateY(${(1 - retIn) * 24}px)` }} />}

    {curOn > 0 && <Cursor x={cp.x} y={cp.y} press={clamp(1 - Math.abs(t - CLICK) / 0.12)} style={{ opacity: curOn }} />}
    <ClickRing x={copyAt.x} y={copyAt.y} t={t} at={CLICK} />

    <Sfx name="slide" at={0.18} volume={0.35} />
    {DROP.map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.4} />)}
    <Sfx name="woosh" at={GROW} volume={0.45} />
    <Sfx name="whoosh-short" at={MARK} volume={0.35} />
    <Sfx name="click" at={CLICK} volume={0.45} />
    <Sfx name="whoosh-short" at={RISE} volume={0.4} />
    <Sfx name="click" at={ENTER} volume={0.45} />
    <Sfx name="slide" at={SHRINK} volume={0.4} />
    <Sfx name="pop" at={DONE} volume={0.45} />
  </Frame>;
};
