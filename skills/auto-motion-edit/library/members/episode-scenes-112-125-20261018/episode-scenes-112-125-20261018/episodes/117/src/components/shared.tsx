// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 117 全片共享绘制件（主会话写，三组共用，改动先报告）：
// TermWindow（Mac 终端窗口：沿 kit MacWindow 深窗 + T17b TerminalRun 的等宽输出行）、UseCard、BenefitPill、BrollSlot（人物动画占位，开窗/收卡沿 116 s04 BrollWindow）。
import React from 'react';
import { Img, OffthreadVideo, staticFile } from 'remotion';
import { S, clamp, mix, q } from '../kit/theme';
import { Box, Brand, MacWindow, abs, between, center, textBase } from '../kit/ui';

export const PROMPT = 'yeong@MacBook ~ %';
export type TLine = { text: React.ReactNode; kind?: 'cmd' | 'out' | 'ok' | 'err' | 'dim' | 'prompt' };
const COLOR: Record<string, string> = { cmd: '#fff', out: '#c9c9cf', ok: '#ffffff', err: '#a3a3ab', dim: '#7c7c84', prompt: '#fff' };

/**
 * Mac 终端窗口。lines：已经出现的行（作者按时间自己切片/打字）。cmd 行自动加提示符。
 * caret：最后一行后面是否显示闪烁光标。scroll：输出向上滚的像素（满屏滚动时用）。fontSize 默认 30（≥24 可读）。
 */
export function TermWindow({ box, lines, t = 0, caret = true, scroll = 0, fontSize = 30, title = 'yeong — -zsh — 终端', style, children }: {
  box: Box; lines: TLine[]; t?: number; caret?: boolean; scroll?: number; fontSize?: number; title?: string; style?: React.CSSProperties; children?: React.ReactNode;
}) {
  const lh = fontSize * 1.42;
  const blink = Math.floor(t * 2) % 2 === 0;
  return <MacWindow box={box} title={title} bar={Math.max(44, Math.min(70, box.h * 0.085))} radius={Math.max(16, Math.min(30, box.w * 0.02))} style={style}>
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', padding: `${fontSize * 0.7}px ${fontSize * 1.0}px` }}>
      <div style={{ transform: `translateY(${-scroll}px)` }}>
        {lines.map((l, i) => {
          const last = i === lines.length - 1;
          const isCmd = l.kind === 'cmd' || l.kind === 'prompt';
          return <div key={i} style={{ ...textBase(fontSize, 600, `${S.mono}, ${S.body}`), lineHeight: `${lh}px`, color: COLOR[l.kind ?? 'out'], whiteSpace: 'pre' }}>
            {isCmd && <span style={{ color: S.accentDark }}>{PROMPT} </span>}{l.text}
            {last && caret && <span style={{ display: 'inline-block', width: fontSize * 0.58, height: fontSize * 1.05, marginLeft: 4, verticalAlign: 'middle', background: blink ? '#fff' : 'transparent' }} />}
          </div>;
        })}
      </div>
    </div>
    {children}
  </MacWindow>;
}

/** 三件事卡（Fred 10-13：白卡并排显得单薄 → 改黑卡）：黑底白字 + 紫色编号；active 抬起放大一点（不加框）；done 右上紫勾；dim 退淡 */
export function UseCard({ box, i, active = 0, done = 0, dim = 0, icon }: { box: Box; i: number; active?: number; done?: number; dim?: number; icon?: React.ReactNode }) {
  const lift = 1 + 0.05 * active;
  return <div style={{ ...abs(box), borderRadius: S.radius, background: S.dark, color: '#fff', boxShadow: S.capsuleShadow, ...center, flexDirection: 'column', gap: 22, transform: `translateY(${-14 * active}px) scale(${lift})`, opacity: 1 - 0.5 * dim }}>
    <div style={{ ...textBase(34, 900), color: S.accentDark }}>{['第一', '第二', '第三'][i]}</div>
    {icon && <div style={{ height: 96, ...center }}>{icon}</div>}
    <div style={{ ...textBase(60, 900) }}>{['装工具', '跑项目', '连远程电脑'][i]}</div>
    {done > 0 && <div style={{ position: 'absolute', right: 22, top: 22, width: 64, height: 64, borderRadius: 32, background: S.accent, ...center, transform: `scale(${done})` }}>
      <svg width="36" height="36" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>}
  </div>;
}

/** 三个好处胶囊：黑胶囊 + 编号；active=1 时放大一点、编号紫；done 时文字前出勾；dim 退灰 */
export function BenefitPill({ box, i, done = 0, dim = 0 }: { box: Box; i: number; done?: number; dim?: number }) {
  return <div style={{ ...abs(box), borderRadius: box.h / 2, background: S.dark, color: '#fff', boxShadow: S.capsuleShadow, ...center, gap: 18, opacity: 1 - 0.55 * dim }}>
    <span style={{ ...textBase(40, 900), color: S.accentDark }}>{i + 1}</span>
    <span style={{ ...textBase(46, 900) }}>{['轻，而且快', '只有命令行', '节约 Token'][i]}</span>
    {done > 0 && <svg width={40 * done} height="40" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke={S.accentDark} strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
  </div>;
}

const FULL: Box = { x: 0, y: 0, w: 1920, h: 1080 };
/** Fred 10-13 交来的人物动画（2K 30fps，14.4s，全屏正常速度从 0 秒播，原声 0.25）；没有文件的 id 画占位 */
const BROLL: Record<string, string> = { B02: 'broll/B02.mp4', B03: 'broll/B03.mp4' };
/**
 * Fred 人物动画 B-roll 槽（S05=B02、S15=B03）。视频还没生成：没有 video 时画占位（深色画面 + “人物动画待生成” + 故事要点）。
 * 开窗：第 0 帧纯黑幕，从 openFrom 形状开圆角窗，0.5s 扩到全屏；收卡：全屏整张缩成 closeTo。角标：全程深色背景版（白字），收卡时换回浅色版。
 * overlays：Fred 说“准确的命令、回复文字由后期加上”——按口播时间叠加在人物动画上的字（{at,end,text}）。
 */
const BROLL_SEC = 14.4;
export function BrollSlot({ t, id, beats, openFrom, closeTo, closeAt = 1e9, closeDur = 0.45, overlays = [], swapTo }: {
  t: number; id: string; beats: string[]; openFrom: Box; closeTo?: Box; closeAt?: number; closeDur?: number;
  overlays?: { at: number; end: number; text: string; y?: number }[]; swapTo?: (w: number, h: number) => React.ReactNode;
}) {
  const open = q(t, 0, 0.5);
  const close = closeTo ? q(t, closeAt, closeAt + closeDur) : 0;
  const e0 = clamp(t / 0.12);
  const seed: Box = { x: openFrom.x + openFrom.w * (1 - e0) / 2, y: openFrom.y + openFrom.h * (1 - e0) / 2, w: openFrom.w * e0, h: openFrom.h * e0 };
  const win = between(seed, FULL, open);
  const card = closeTo ? between(FULL, closeTo, close) : FULL;
  const closing = close > 0;
  const B = closing ? card : win;
  const R = closing ? mix(0, S.radius, close) : mix(Math.min(seed.w, seed.h) / 2, 0, open);
  const inner: Box = closing ? { x: 0, y: 0, w: card.w, h: card.h } : { x: -win.x, y: -win.y, w: 1920, h: 1080 };
  const k = inner.w / 1920;
  const swap = swapTo ? q(t, closeAt + closeDur * 0.35, closeAt + closeDur) : 0;
  // 117 录音版：人物动画原片 14.4s；段比它长时略放慢铺满到收卡结束，不出现末尾空帧（S05 14.88s → 0.97x）
  const span = closeTo && closeAt < 1e8 ? closeAt + closeDur : 0;
  const rate = span > BROLL_SEC ? BROLL_SEC / span : 1;
  return <>
    <div style={{ position: 'absolute', inset: 0, background: open < 1 ? S.dark : '#fff' }} />
    <div style={{ ...abs(B), borderRadius: R, overflow: 'hidden', boxShadow: closing ? S.shadow : 'none' }}>
      <div style={{ position: 'absolute', left: inner.x, top: inner.y, width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: '0 0', background: 'linear-gradient(135deg,#2a2a30,#121214)' }}>
        {BROLL[id] ? <OffthreadVideo src={staticFile(BROLL[id])} volume={0.25} playbackRate={rate} style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, objectFit: 'cover' }} /> : <>
        <div style={{ position: 'absolute', left: 140, top: 150, ...textBase(44, 900), color: S.accentDark }}>Fred 人物动画 {id} · 待生成</div>
        {beats.map((b, i) => <div key={i} style={{ position: 'absolute', left: 140, top: 250 + i * 76, ...textBase(38, 500), color: i <= Math.floor(t / (closeAt < 1e8 ? closeAt : 14) * beats.length) ? '#fff' : '#5c5c63' }}>{i + 1}. {b}</div>)}
        </>}
        {overlays.filter((o) => t >= o.at && t < o.end).map((o, i) => {
          const a = q(t, o.at, o.at + 0.35);
          return <div key={i} style={{ position: 'absolute', left: 960, top: (o.y ?? 760), transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * a})`, opacity: a, padding: '22px 46px', borderRadius: 60, background: '#fff', color: S.ink, ...textBase(56, 900), boxShadow: S.capsuleShadow }}>{o.text}</div>;
        })}
      </div>
      {swapTo && swap > 0 && <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${100 * (1 - swap)}% 0 0)` }}>{swapTo(card.w, card.h)}</div>}
    </div>
    <div style={{ position: 'absolute', inset: 0, zIndex: 100, opacity: 1 - close }}><Brand dark /></div>
    <div style={{ position: 'absolute', inset: 0, zIndex: 100, opacity: close }}><Brand /></div>
  </>;
}

/** 官方图标（public/media/icon-*.png 从 macOS 系统应用取；claude 与 codex 图标是官方 logo） */
export const ICON = { terminal: 'media/icon-Terminal.png', finder: 'media/icon-Finder.png', activity: 'media/icon-Activity-Monitor.png', claude: 'media/claude-app-icon.png', codex: 'media/x6-logo-codex.png' } as const;
export const Icon = ({ name, size, style }: { name: keyof typeof ICON; size: number; style?: React.CSSProperties }) =>
  <Img src={staticFile(ICON[name])} style={{ width: size, height: size, objectFit: 'contain', ...style }} />;
