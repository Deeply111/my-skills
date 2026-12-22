// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S10 / S11 共用：左右两道（沿 T14a2 A/B 赛跑的两道布局）。左“点鼠标”= Finder 一步步演；右“打一行命令”= TermWindow。
// 步骤条五颗芯片在 S10 末尾收成一叠（沿 T05b2 BeforeNow 的“旧步骤收成一叠仍可读”）。S10 末态 = S11 首态，两段同一绘制件。
import React from 'react';
import { S, clamp, mix } from '../kit/theme';
import { Box, between, textBase } from '../kit/ui';
import { TermWindow } from './shared';
import { RLine, TagPill, TermLines, fitTransform, pillW } from './s08-bkit';
import { FinderWindow, FRow, finderGeo } from './s10-Finder';

// 两道不再五五开（Fred 10-13）：讲点鼠标时左道（Finder）占大头、右道缩成小卡；到 S11 讲命令时右道（终端）放大成主角、左道缩到一边。
// FB / TR 是两道各自的“设计尺寸”（主角时的样子），配角时整体等比缩小。bal：0=左道主角，1=右道主角。
export const FB: Box = { x: 110, y: 270, w: 1180, h: 500 };
export const TR: Box = { x: 710, y: 270, w: 1100, h: 500 };
export const FB_S: Box = { x: 110, y: 270, w: 560, h: 500 * 560 / 1180 };
export const TR_S: Box = { x: 1330, y: 270, w: 480, h: 500 * 480 / 1100 };
export const fbBox = (bal: number) => between(FB, FB_S, bal);
export const trBox = (bal: number) => between(TR_S, TR, bal);
export const LANE_RH = 66, LANE_FS = 40, LANE_SIDE = 66;
export const DESK: FRow[] = [{ name: '117_终端', folder: true }, { name: '剪辑工程', folder: true }, { name: '封面草稿.png' }];
export const DOWNLOADS: FRow[] = [{ name: '报价单.pdf' }, { name: '旅行照片.jpg' }, { name: '发票-10月.png' }, { name: '会议录音.m4a' }, { name: '安装包.dmg' }];
export const STEPS = ['截图', '找文件夹', '点进去', '再截图', '认字'];
const CHIP_W = 160, CHIP_GAP = 7.5, CHIP_Y = 795, CHIP_H = 66;
export const chipBox = (k: number, fold: number, bal = 0): Box => { const b = fbBox(bal); return { x: mix(b.x + k * (CHIP_W + CHIP_GAP), b.x + 10 + k * 46, fold), y: b.y + b.h + 25, w: CHIP_W, h: CHIP_H }; };
export const STEPS_PILL = '来回 5 步';
export const stepsPillBox = (bal = 0): Box => { const b = fbBox(bal); return { x: mix(b.x + 10 + 4 * 46 + CHIP_W + 30, b.x + 10, bal), y: b.y + b.h + 23 + 86 * bal, w: pillW(STEPS_PILL, 36), h: 70 }; };   // 配角时放到步骤叠下面，不压终端
export const ONE_PILL = '1 步';
export const onePillBox = (bal = 1): Box => { const b = trBox(bal); return { x: b.x + 20, y: b.y + b.h + 23, w: pillW(ONE_PILL, 36), h: 70 }; };

export type LanesState = {
  t: number;
  enter?: number;                 // 两道整体升起 0..1
  sideActive?: number; hover?: number; hoverAmt?: number;
  rows?: FRow[]; rowIn?: (i: number) => number; scan?: (i: number) => number;
  flash?: number; shutter?: number;
  chips?: number[]; fold?: number; stepsPill?: number; leftDim?: number;
  rightOn?: number; termLines?: RLine[]; hideTerm?: boolean; bal?: number; onePill?: number; termTitle?: string;
  children?: React.ReactNode;
};

function Header({ box, text, on }: { box: Box; text: string; on: number }) {
  const w = pillW(text, 38);
  return <TagPill box={{ x: box.x + box.w / 2 - w / 2, y: 172, w, h: 76 }} text={text} size={38} style={{ opacity: mix(0.3, 1, on) }} />;
}

export function Lanes(s: LanesState) {
  const { t, enter = 1, sideActive = 3, hover = -1, hoverAmt = 0, rows = DOWNLOADS, rowIn, scan, flash = 0, shutter = 0,
    chips = [1, 1, 1, 1, 1], fold = 1, stepsPill = 1, leftDim = 0, rightOn = 0, termLines, onePill = 0, termTitle, bal = 0 } = s;
  const fb = fbBox(bal), tr = trBox(bal);
  const g = finderGeo(FB, LANE_RH, LANE_SIDE);
  const nameX = (i: number) => g.row(i).x + 18 + LANE_FS * 1.05 + 16;
  return <div style={{ position: 'absolute', inset: 0, opacity: clamp(enter * 1.5), transform: `translateY(${(1 - enter) * 80}px)` }}>
    {/* 左：点鼠标 */}
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - 0.55 * leftDim, filter: leftDim > 0.01 ? `grayscale(${leftDim})` : undefined }}>
      <Header box={fb} text="点鼠标" on={1} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: fitTransform(FB, fb) }}>
      <FinderWindow box={FB} title={sideActive === 3 ? '下载' : '桌面'} rows={rows} rowIn={rowIn} active={sideActive} hover={hover} hoverAmt={hoverAmt} rh={LANE_RH} fs={LANE_FS} sideRh={LANE_SIDE} sideFs={36} />
      {/* 认字：每个文件名上扫过一道识别条 */}
      {scan && rows.map((r, i) => {
        const v = clamp(scan(i));
        if (v <= 0) return null;
        const b = g.row(i);
        const w = Array.from(r.name).reduce((a, ch) => a + (/[\u0000-ÿ]/.test(ch) ? 0.58 : 1) * LANE_FS, 0) + 16;
        return <div key={i} style={{ position: 'absolute', left: nameX(i) - 8, top: b.y + 9, width: w * v, height: LANE_RH - 18, borderRadius: 8, background: 'rgba(133,84,232,0.18)', borderRight: v < 1 ? `4px solid ${S.accent}` : undefined }} />;
      })}
      {/* 截图：白闪 + 快门角 */}
      {flash > 0 && <div style={{ position: 'absolute', left: FB.x, top: FB.y, width: FB.w, height: FB.h, borderRadius: 24, background: '#fff', opacity: flash }} />}
      {shutter > 0 && shutter < 1 && (() => {
        const o = 34 * (1 - shutter), L = 64;
        const x0 = FB.x - 14 - o, y0 = FB.y - 14 - o, x1 = FB.x + FB.w + 14 + o, y1 = FB.y + FB.h + 14 + o;
        const d = `M${x0} ${y0 + L} V${y0} H${x0 + L} M${x1 - L} ${y0} H${x1} V${y0 + L} M${x1} ${y1 - L} V${y1} H${x1 - L} M${x0 + L} ${y1} H${x0} V${y1 - L}`;
        return <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: Math.sin(Math.PI * shutter) }}><path d={d} fill="none" stroke={S.ink} strokeWidth={7} strokeLinecap="round" /></svg>;
      })()}
      {s.children}
      </div>
      {/* 步骤条 → 收成一叠 */}
      {chips.map((a, k) => {
        if (a <= 0) return null;
        const b = chipBox(k, fold, bal);
                return <div key={k} style={{ position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: b.h / 2, background: S.dark, boxShadow: '6px 8px 14px #0004',
          display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 10, transform: `scale(${mix(0.5, 1, clamp(a))})`, opacity: clamp(a * 3), zIndex: 10 + k }}>
          <span style={{ width: 44, height: 44, borderRadius: 22, background: S.accentDark, color: S.dark, ...textBase(26, 900), display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{k + 1}</span>
          <span style={{ ...textBase(24, 900), color: '#fff' }}>{STEPS[k]}</span>
        </div>;
      })}
      {stepsPill > 0 && <TagPill box={stepsPillBox(bal)} text={STEPS_PILL} size={36} hl="5 步" style={{ transform: `scale(${mix(0.5, 1, clamp(stepsPill)) * (stepsPill > 1 ? stepsPill : 1)})`, transformOrigin: 'left center', opacity: clamp(stepsPill * 4) }} />}
    </div>
    {/* 右：打一行命令 */}
    <Header box={tr} text="打一行命令" on={rightOn} />
    {!s.hideTerm && <div style={{ position: 'absolute', inset: 0, opacity: mix(0.28, 1, rightOn) }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: fitTransform(TR, tr) }}>
        <TermWindow box={TR} lines={[]} t={t} title={termTitle}><TermLines lines={termLines ?? [{ kind: 'cmd', text: '' }]} t={t} /></TermWindow>
      </div>
    </div>}
    {onePill > 0 && <TagPill box={onePillBox(bal)} text={ONE_PILL} size={36} hl="1 步" style={{ transform: `scale(${mix(0.5, 1, clamp(onePill)) * (onePill > 1 ? onePill : 1)})`, transformOrigin: 'left center', opacity: clamp(onePill * 4) }} />}
  </div>;
}
