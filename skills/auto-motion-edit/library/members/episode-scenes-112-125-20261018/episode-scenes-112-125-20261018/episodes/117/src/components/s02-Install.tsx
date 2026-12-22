// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S02 小件：教程文章卡（T22a PostCard 的紫色荧光刷 + T09l LinkCarry 的复制键 → 勾）、
// 安装日志（T17b TerminalRun 的输出滚动）、等待胶囊（T09n WaitSkip 的“只翻钟面”）。S03 首帧用同一个日志状态接上。
import React from 'react';
import { S, clamp, mix } from '../kit/theme';
import { Box, abs, center, textBase } from '../kit/ui';
import { TLine } from './shared';
import { FS, LH, termBar } from './s01-Term';
import { TERM_MAIN } from './handoff';

export const INSTALL_CMD = 'curl -fsSL https://claude.ai/install.sh | bash';

// ---------- 教程文章卡 ----------
export const TUT_CARD: Box = { x: 150, y: 140, w: 1240, h: 670 };
const PADX = 70;
export const TUT_STEP3 = { x: TUT_CARD.x + PADX, y: TUT_CARD.y + 392, fs: 46 };
export const TUT_CODE: Box = { x: TUT_CARD.x + PADX, y: TUT_CARD.y + 486, w: 1100, h: 110 };
export const TUT_COPY = { x: TUT_CODE.x + TUT_CODE.w - 58, y: TUT_CODE.y + TUT_CODE.h / 2 };
const STEP3 = '③ 打开终端，输入这行命令：';

const CopyIcon = ({ size, color }: { size: number; color: string }) =>
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round"><rect x="8.5" y="8.5" width="12" height="12" rx="2.5" /><path d="M15.5 8.5V5.5a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3" /></svg>;
export const CheckIcon = ({ size, color, draw = 1 }: { size: number; color: string; draw?: number }) =>
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M4.5 12.5 L9.8 17.5 L19.5 6.8" fill="none" stroke={color} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={24} strokeDashoffset={24 * (1 - clamp(draw))} /></svg>;

/** brush：荧光刷进度；copied：复制键变勾进度 */
export function TutorialCard({ brush, copied, style }: { brush: number; copied: number; style?: React.CSSProperties }) {
  const b = TUT_CARD;
  const stepW = Array.from(STEP3).length * TUT_STEP3.fs;
  return <div style={{ ...abs(b), borderRadius: S.radius, background: '#fff', boxShadow: S.shadow, ...style }}>
    <div style={{ position: 'absolute', left: PADX, top: 58, ...textBase(62, 900) }}>AI 编程工具安装教程</div>
    <div style={{ position: 'absolute', left: PADX, top: 146, ...textBase(32, 500), color: S.muted }}>新手向 · 图文教程</div>
    <div style={{ position: 'absolute', left: PADX, top: 222, ...textBase(40, 500), color: S.faint }}>① 准备一台 Mac 电脑</div>
    <div style={{ position: 'absolute', left: PADX, top: 300, ...textBase(40, 500), color: S.faint }}>② 打开官网，找到安装命令</div>
    {/* 第 3 步：紫色荧光刷从左往右刷过（T22a：半透明正片叠底，不盖字） */}
    {brush > 0 && <div style={{ position: 'absolute', left: PADX - 6, top: 392 + TUT_STEP3.fs * 0.2, width: (stepW + 12) * brush, height: TUT_STEP3.fs * 0.86, borderRadius: 8, background: S.accent, opacity: 0.24, mixBlendMode: 'multiply' }} />}
    <div style={{ position: 'absolute', left: PADX, top: 392, ...textBase(TUT_STEP3.fs, 900) }}>{STEP3}</div>
    {/* 代码块 */}
    <div style={{ position: 'absolute', left: PADX, top: 486, width: TUT_CODE.w, height: TUT_CODE.h, borderRadius: 16, background: '#f6f6f8', display: 'flex', alignItems: 'center', paddingLeft: 34 }}>
      <span style={{ ...textBase(34, 600, S.mono), color: S.ink }}>{INSTALL_CMD}</span>
    </div>
    <div style={{ position: 'absolute', left: TUT_COPY.x - b.x - 28, top: TUT_COPY.y - b.y - 28, width: 56, height: 56, ...center }}>
      {copied < 0.5 ? <CopyIcon size={40} color={S.muted} /> : <CheckIcon size={44} color={S.accent} draw={(copied - 0.5) * 2} />}
    </div>
    {copied > 0.5 && <div style={{ position: 'absolute', left: TUT_COPY.x - b.x - 80, top: TUT_COPY.y - b.y - 108, width: 160, height: 60, borderRadius: 30, background: S.dark, ...center, opacity: clamp((copied - 0.5) * 3), transform: `translateY(${(1 - clamp((copied - 0.5) * 2)) * 12}px)` }}>
      <span style={{ ...textBase(30, 900), color: '#fff' }}>已复制</span>
    </div>}
  </div>;
}

// ---------- 安装日志（满屏英文往上滚） ----------
const FILES = ['bin/claude', 'lib/runtime.node', 'lib/ripgrep', 'lib/sharp.node', 'vendor/tree-sitter.wasm', 'vendor/yoga.wasm', 'share/completions/claude.zsh',
  'share/completions/claude.bash', 'lib/node_modules/undici', 'lib/node_modules/ws', 'lib/node_modules/zod', 'lib/node_modules/chalk', 'lib/node_modules/semver',
  'lib/node_modules/commander', 'lib/node_modules/ink', 'lib/node_modules/react', 'lib/node_modules/yaml', 'lib/node_modules/glob', 'lib/node_modules/minimatch',
  'lib/node_modules/node-fetch', 'lib/node_modules/strip-ansi', 'lib/node_modules/cli-spinners', 'lib/node_modules/diff', 'lib/node_modules/marked'];
export const LOG: TLine[] = [
  { text: 'Downloading Claude Code installer...' },
  { text: 'Fetching release manifest from claude.ai' },
  { text: 'Detected platform: darwin-arm64' },
  { text: 'Downloading claude (stable) ######################', kind: 'out' },
  { text: 'Verifying checksum... OK' },
  { text: 'Extracting archive to ~/.local/share/claude' },
  ...FILES.slice(0, 10).map((f) => ({ text: `  inflating: ${f}`, kind: 'dim' as const })),
  { text: 'npm WARN deprecated inflight: not supported, leaks memory', kind: 'dim' },
  ...FILES.slice(10).map((f) => ({ text: `  inflating: ${f}`, kind: 'dim' as const })),
  { text: 'npm WARN deprecated glob: versions prior to v9 are unsupported', kind: 'dim' },
  { text: 'Linking binaries into ~/.local/bin' },
  { text: 'Writing shell completions...' },
  { text: 'Checking PATH configuration...' },
  { text: 'Setting up native build for darwin-arm64' },
  ...FILES.slice(0, 14).map((f) => ({ text: `  verifying ${f}`, kind: 'dim' as const })),
  { text: 'Installing launcher...' },
];
export const LOG_A = 0.07;           // 回车后多久开始出日志（相对回车）
/** 日志出了多少行（小数，用于平滑滚动）：前段约 28 行/秒，fastEnd 后 6 行/秒 */
export function logCount(t: number, start: number, fastEnd: number) {
  if (t < start) return 0;
  const fast = (Math.min(t, fastEnd) - start) * 28;
  const slow = Math.max(0, t - fastEnd) * 6;
  return Math.min(LOG.length, fast + slow);
}
const ROWS_FIT = Math.floor((TERM_MAIN.h - termBar(TERM_MAIN) - FS * 0.7) / LH) - 1;
/** 终端行与滚动量：首行是粘进去的命令 */
export function installTerm(count: number, cmd: string): { lines: TLine[]; scroll: number } {
  const n = Math.floor(count);
  const lines: TLine[] = [{ text: cmd, kind: 'cmd' }, ...LOG.slice(0, n)];
  const scroll = Math.max(0, (1 + count - ROWS_FIT)) * LH;
  return { lines, scroll };
}

// ---------- 等待胶囊：钟面快速转（只翻钟面，不写具体时间） ----------
export const WAIT_PILL: Box = { x: 1236, y: 236, w: 396, h: 116 };
export function WaitPill({ t, at, box = WAIT_PILL, k = 1, style }: { t: number; at: number; box?: Box; k?: number; style?: React.CSSProperties }) {
  const run = Math.max(0, t - at);
  const m = run * 900, h = run * 75;
  const R = 34;
  return <div style={{ ...abs(box), borderRadius: box.h / 2, background: '#fff', boxShadow: S.capsuleShadow, ...center, gap: 22, transform: `scale(${k})`, ...style }}>
    <svg width={R * 2 + 6} height={R * 2 + 6} viewBox={`${-R - 3} ${-R - 3} ${R * 2 + 6} ${R * 2 + 6}`}>
      <circle r={R} fill="none" stroke={S.ink} strokeWidth={5} />
      {[0, 90, 180, 270].map((a) => <line key={a} x1={0} y1={-R + 6} x2={0} y2={-R + 12} stroke={S.ink} strokeWidth={4} strokeLinecap="round" transform={`rotate(${a})`} />)}
      <line x1={0} y1={0} x2={0} y2={-R * 0.5} stroke={S.ink} strokeWidth={6} strokeLinecap="round" transform={`rotate(${h})`} />
      <line x1={0} y1={0} x2={0} y2={-R * 0.78} stroke={S.accent} strokeWidth={4.5} strokeLinecap="round" transform={`rotate(${m})`} />
      <circle r={4.5} fill={S.ink} />
    </svg>
    <span style={{ ...textBase(48, 900), color: S.ink }}>要等多久<span style={{ color: S.accent }}>？</span></span>
  </div>;
}
export const mixBox = (a: Box, b: Box, v: number): Box => ({ x: mix(a.x, b.x, v), y: mix(a.y, b.y, v), w: mix(a.w, b.w, v), h: mix(a.h, b.h, v) });
