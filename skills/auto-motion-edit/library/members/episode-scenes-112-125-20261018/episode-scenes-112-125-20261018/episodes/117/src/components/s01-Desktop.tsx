// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S01 / S02 共用：两张桌面版卡（Codex 真实截图、Claude 官方图标与字标）+ 问句黑胶囊 + 小黑框位置（S01 末态 = S02 首态）。
// 动作来源：T20b PainContrast 的反差节奏（旧的费劲 vs 新的轻松，卡片压上来）。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, mix } from '../kit/theme';
import { Box, abs, center, textBase } from '../kit/ui';
import { Pose } from './s01-Term';

/** 两张桌面版卡：同尺寸、同结构、顶对齐、左右对称；末态与问句胶囊整组中心约 y 476 */
export const APP_CARDS: Box[] = [{ x: 125, y: 140, w: 820, h: 500 }, { x: 975, y: 140, w: 820, h: 500 }];
const BAND = 104;
/** 小黑框：TERM_MAIN 整窗缩到 0.26（约 364×187） */
export const SMALL_K = 0.26;
export const SMALL_POSE: Pose = { cx: 90 + 182, cy: 712 + 94, k: SMALL_K };
/** S01 末：小黑框被光标甩出画面左侧（画外，S02 从这里把它拉回来） */
export const EDGE_POSE: Pose = { cx: -320, cy: 806, k: SMALL_K };
/** S01 末：问句胶囊（水平居中） */
export const ASK_TEXT = '谁还碰这个黑框框？';
export const ASK_FS = 76;
export const ASK_PILL: Box = { x: 960 - 420, y: 676, w: 840, h: 136 };

/** 两张卡同一结构：白卡 + 官方图标（大）+ 名字 + 底部黑条“xx 桌面版” */
const FACE = [
  { icon: 'media/x6-logo-codex.png', name: 'Codex', label: 'Codex 桌面版', round: 0 },
  { icon: 'media/claude-app-icon.png', name: 'Claude', label: 'Claude Code 桌面版', round: 40 },
];
export function AppCard({ i, box, press = 0, style }: { i: number; box: Box; press?: number; style?: React.CSSProperties }) {
  const f = FACE[i];
  return <div style={{ ...abs(box), borderRadius: S.radius, overflow: 'hidden', background: '#fff', boxShadow: S.shadow, transform: `scale(${mix(1, 0.965, press)})`, ...style }}>
    <div style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: BAND, ...center, flexDirection: 'column', gap: 22 }}>
      <Img src={staticFile(f.icon)} style={{ width: 180, height: 180, objectFit: 'contain', borderRadius: f.round }} />
      <span style={{ ...textBase(88, 900), color: S.ink }}>{f.name}</span>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: BAND, background: S.dark, ...center, gap: 16 }}>
      <Img src={staticFile(f.icon)} style={{ width: 60, height: 60, borderRadius: f.round / 3, objectFit: 'contain' }} />
      <span style={{ ...textBase(50, 900), color: '#fff' }}>{f.label}</span>
    </div>
  </div>;
}

export function AskPill({ box, style, children }: { box: Box; style?: React.CSSProperties; children?: React.ReactNode }) {
  return <div style={{ ...abs(box), borderRadius: box.h / 2, background: S.dark, boxShadow: S.capsuleShadow, ...center, ...style }}>
    {children ?? <span style={{ ...textBase(ASK_FS, 400, S.display), color: '#fff' }}>谁还碰这个<span style={{ color: S.accentDark }}>黑框框</span>？</span>}
  </div>;
}
