// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S11 / S12 共用：Claude Code 命令行欢迎界面（画在 TermWindow 里）、Codex CLI 真实截图窗、两个住户收成同一个终端的两个标签页。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S } from '../kit/theme';
import { Box, textBase } from '../kit/ui';
import { TermWindow } from './shared';
import { MonoText, termBar } from './s08-bkit';
import { PageView } from './v2b-kit';

/** S11 末态 = S12 首态：大终端（两个标签页）。按这个设计尺寸画，S12 整体缩放挪到右边。 */
export const BT: Box = { x: 320, y: 178, w: 1280, h: 724 };

/** Claude Code 欢迎框 + 输入行（坐标相对终端内容区左上） */
export function ClaudeWelcome({ t, top = 26, fs = 30 }: { t: number; top?: number; fs?: number }) {
  const blink = Math.floor(t * 2) % 2 === 0;
  return <div style={{ position: 'absolute', left: fs, right: fs, top }}>
    <div style={{ border: '2px solid #7c7c84', borderRadius: 14, padding: `${fs * 0.6}px ${fs * 0.8}px`, display: 'flex', flexDirection: 'column', gap: fs * 0.3 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Img src={staticFile('media/claude-mark.png')} style={{ width: fs * 1.4, height: fs * 1.4, objectFit: 'contain' }} />
        <MonoText text="Welcome to Claude Code!" size={fs} color="#fff" />
      </div>
      <MonoText text="/help for help, /status for your setup" size={fs * 0.8} color="#8d8d93" />
      <MonoText text="cwd: ~/Downloads" size={fs * 0.8} color="#8d8d93" />
    </div>
    <div style={{ marginTop: fs * 0.8, border: '2px solid #4a4a50', borderRadius: 14, padding: `${fs * 0.45}px ${fs * 0.8}px`, display: 'flex', alignItems: 'center' }}>
      <MonoText text="> " size={fs} color="#fff" />
      <span style={{ display: 'inline-block', width: fs * 0.58, height: fs * 1.05, background: blink ? '#fff' : 'transparent' }} />
    </div>
  </div>;
}

/** Codex CLI：openai/codex README 顶部那张真实终端截图（裁出终端窗口） */
export const CODEX_CROP = { fx: 1276, fy: 502, w: 992 };
export function CodexCliShot({ box, style }: { box: Box; style?: React.CSSProperties }) {
  const s = box.w / CODEX_CROP.w;
  return <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: 22, overflow: 'hidden', boxShadow: S.windowShadow, background: '#16161a', ...style }}>
    <PageView src="media/gh-codex-readme-install.png" srcW={3200} srcH={2000} view={{ box: { x: 0, y: 0, w: box.w, h: box.h }, fx: CODEX_CROP.fx, fy: CODEX_CROP.fy, s, r: 0 }} shadow="none" bg="#16161a" />
  </div>;
}

/** 终端标题栏点亮“终端”图标 */
export function TermIconBadge({ box, on = 1 }: { box: Box; on?: number }) {
  const bar = termBar(box);
  const sz = bar * 0.62;
  return <Img src={staticFile('media/icon-Terminal.png')} style={{ position: 'absolute', left: box.w / 2 - 120, top: -bar + (bar - sz) / 2, width: sz, height: sz, opacity: on, transform: `scale(${0.6 + 0.4 * on})` }} />;
}

export const TAB_H = 64;
export const tabBox = (i: number): Box => ({ x: BT.x + 24 + i * 250, y: BT.y + termBar(BT) + 10, w: 236, h: TAB_H - 14 });
/** 两个标签页的大终端（codex / claude，当前在 claude） */
export function TabbedTerm({ t, box = BT }: { t: number; box?: Box }) {
  return <TermWindow box={box} lines={[]} t={t} title="终端">
    <TermIconBadge box={box} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: TAB_H, background: '#18181a', display: 'flex', alignItems: 'center', gap: 14, paddingLeft: 24 }}>
      {[{ logo: 'media/x6-logo-codex.png', name: 'codex' }, { logo: 'media/claude-mark.png', name: 'claude' }].map((tab, i) => (
        <div key={i} style={{ width: 236, height: TAB_H - 14, borderRadius: 12, background: i === 1 ? '#2e2e33' : 'transparent', border: i === 1 ? 'none' : '2px solid #2e2e33', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <Img src={staticFile(tab.logo)} style={{ width: 34, height: 34, objectFit: 'contain' }} />
          <span style={{ ...textBase(30, 600, `"${S.mono}"`), color: i === 1 ? '#fff' : '#8d8d93' }}>{tab.name}</span>
        </div>
      ))}
    </div>
    <ClaudeWelcome t={t} top={TAB_H + 30} />
  </TermWindow>;
}
