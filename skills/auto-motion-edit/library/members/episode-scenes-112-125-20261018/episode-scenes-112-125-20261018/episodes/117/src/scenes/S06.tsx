// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S06：T09m Keycap（键帽依次按下、帽面翻黑）+ N030 搜索框的弹出节奏（聚焦搜索条弹出 → 打字 → 结果行选中）+ shared TermWindow。
// 首帧 = S05 末态的卡 H_S05_MAC（卡里是 Mac 桌面）→ 卡扩到全屏 → “系统自带”：程序坞里终端图标抬起，上方黑胶囊“系统自带”，
// “不用另外装”胶囊补全 → “Command 加空格”：⌘、空格两颗键帽依次按下 → 聚焦搜索条弹出、打出“终端”、结果行“终端”选中
// （推近程序坞时，访达窗口向右滑出画面让位，不与胶囊、键帽、搜索条、角标叠压）
// → “回车”：return 键帽按下 → 终端窗口从结果行图标处放大到 TERM_MAIN，提示符光标闪；菜单栏、程序坞退出画面，桌面退成白画布。
// 末态（交给 S07）：白画布 + TERM_MAIN 终端（空提示符）。
import React from 'react';
import { S, cameraTransform, clamp, mix, p, q, quintic, springAt, textWidth, typed } from '../kit/theme';
import { Box, Frame, Sfx, abs, between, center, textBase, useT } from '../kit/ui';
import { cue } from '../lib/shell';
import { H_S05_MAC, TERM_MAIN } from '../components/handoff';
import { TermWindow } from '../components/shared';
import { FS, KeyCap, Posed, TC, keyDown } from '../components/s01-Term';
import { MacDesktop, SpotlightSearch, TERM_ICON_I, dockIcon, resultIconCenter } from '../components/s06-Mac';

const ID = 'S06';
const FULL: Box = { x: 0, y: 0, w: 1920, h: 1080 };
const TAG_FS = 48, TAG_H = 96;

export const S06: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue(ID, n);

  // —— 卡扩到全屏 ——
  const ex = q(t, 0.02, 0.5);
  const card = between(H_S05_MAC, FULL, ex);
  // —— 系统自带 ——
  const LIFT = c(1);
  const off = q(t, c(3) - 0.15, c(3) + 0.15);
  const lift = Math.min(1.08, springAt(t, LIFT, 0.6)) * (1 - off);
  const tag = p(t, LIFT + 0.12, LIFT + 0.45) * (1 - off);
  const more = p(t, c(2), c(2) + 0.35);
  const tagW = mix(textWidth('系统自带', TAG_FS), textWidth('系统自带，不用另外装', TAG_FS), more) + 88;
  const ic = dockIcon(TERM_ICON_I);
  // —— 键帽 ——
  const K1 = c(3) + 0.35, K2 = c(3) + 0.85, KUP = c(4) - 0.45;
  const keysIn = p(t, c(3) - 0.05, c(3) + 0.3);
  const keysOut = q(t, KUP, KUP + 0.3);
  const KH = 190, KY = 400;
  const kCmd: Box = { x: 960 - (236 + 90 + 520) / 2, y: KY, w: 236, h: KH };
  const kSp: Box = { x: kCmd.x + 236 + 90, y: KY, w: 520, h: KH };
  // —— 聚焦搜索 ——
  const POP = KUP;
  const pop = Math.min(1.04, springAt(t, POP, 0.45));
  const TY0 = c(4) + 0.05, TY1 = c(4) + 0.32;
  const text = typed('终端', t, TY0, TY1);
  const res = p(t, TY1, TY1 + 0.2);
  const ENTER = c(5) + 0.05;
  const retIn = p(t, c(5) - 0.3, c(5) - 0.1);
  const OPEN = ENTER + 0.14;
  const searchOut = q(t, OPEN, OPEN + 0.18);
  // —— 终端窗口从结果图标放大 ——
  const op = q(t, OPEN, OPEN + 0.5);
  const from = resultIconCenter();
  const k0 = 92 / TERM_MAIN.w;
  const pose = { cx: mix(from.x, TC.x, op), cy: mix(from.y, TC.y, op), k: mix(k0, 1, op) };
  // —— 桌面退场 ——
  const CHROME = c(6) + 0.4;
  const chrome = 1 - q(t, CHROME, CHROME + 0.5);

  // —— 镜头：“系统自带”时推近程序坞 ——
  const push = quintic(t, LIFT - 0.15, LIFT + 0.45) * (1 - quintic(t, c(3) - 0.25, c(3) + 0.3));
  return <Frame>
    <div style={{ position: 'absolute', inset: 0, transformOrigin: '0 0', transform: push > 0 ? cameraTransform(960, 700, 1.45, push) : undefined }}>
    {/* 桌面卡 → 全屏 */}
    <div style={{ ...abs(card), borderRadius: mix(S.radius, 0, ex), overflow: 'hidden', boxShadow: ex < 1 ? S.shadow : 'none' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${card.w / 1920}, ${card.h / 1080})`, transformOrigin: '0 0' }}>
        <MacDesktop lift={lift} running={clamp((t - OPEN) / 0.2)} chrome={chrome} finderOut={q(t, LIFT - 0.2, LIFT + 0.25)} />
      </div>
    </div>

    {/* “系统自带，不用另外装” */}
    {tag > 0 && <div style={{ ...abs({ x: ic.x - tagW / 2, y: ic.y - ic.s / 2 - 70 - TAG_H, w: tagW, h: TAG_H }), borderRadius: TAG_H / 2, background: S.dark, boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center', paddingLeft: 44, overflow: 'hidden',
      opacity: clamp(tag * 2), transform: `translateY(${(1 - tag) * 20}px) scale(${mix(0.8, 1, tag)})` }}>
      <span style={{ ...textBase(TAG_FS, 900), color: '#fff' }}>系统自带<span style={{ opacity: more }}>，不用<span style={{ color: S.accentDark }}>另外装</span></span></span>
    </div>}
    </div>

    {/* ⌘ + 空格 */}
    {keysIn > 0 && keysOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(keysIn * 1.6) * (1 - keysOut), transform: `translateY(${(1 - keysIn) * 40 + keysOut * 180}px)` }}>
      <KeyCap box={kCmd} label="⌘" sub="command" down={keyDown(t, K1, KUP)} dark={keyDown(t, K1, KUP)} />
      <div style={{ ...abs({ x: kCmd.x + 236, y: KY, w: 90, h: KH }), ...center }}><span style={{ ...textBase(60, 500), color: S.faint }}>+</span></div>
      <KeyCap box={kSp} label="空格" sub="space" down={keyDown(t, K2, KUP)} dark={keyDown(t, K2, KUP)} />
    </div>}

    {/* 聚焦搜索 */}
    {t >= POP && searchOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - searchOut }}>
      <SpotlightSearch pop={pop} text={text} res={res} sel={res} caret={t < TY1 + 0.1 || Math.floor(t * 2) % 2 === 0} />
    </div>}
    {retIn > 0 && searchOut < 1 && <KeyCap box={{ x: 1530, y: 420, w: 220, h: 116 }} label="return" down={keyDown(t, ENTER, ENTER + 0.18)} dark={keyDown(t, ENTER, ENTER + 0.18)}
      style={{ opacity: retIn * (1 - searchOut), transform: `translateY(${(1 - retIn) * 30}px)` }} />}

    {/* 黑窗口出来了 */}
    {t >= OPEN && <Posed pose={pose}>
      <TermWindow box={TERM_MAIN} t={t} fontSize={FS} lines={[{ text: '', kind: 'cmd' }]} />
    </Posed>}

    <Sfx name="woosh" at={0.02} volume={0.4} />
    <Sfx name="pop" at={LIFT + 0.12} volume={0.45} />
    <Sfx name="click" at={K1} volume={0.45} />
    <Sfx name="click" at={K2} volume={0.45} />
    <Sfx name="whoosh-short" at={POP} volume={0.4} />
    <Sfx name="typing" at={TY0} duration={Math.round((TY1 - TY0) * 60) + 4} volume={0.4} />
    <Sfx name="click" at={ENTER} volume={0.45} />
    <Sfx name="woosh" at={OPEN} volume={0.45} />
    <Sfx name="slide" at={CHROME} volume={0.35} />
  </Frame>;
};
