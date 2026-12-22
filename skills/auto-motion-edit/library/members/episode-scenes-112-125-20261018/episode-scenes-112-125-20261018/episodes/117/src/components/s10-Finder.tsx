// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// Finder 窗口（S08 解压后的项目文件夹、S10/S11 “点鼠标”那条路）：浅色窗 + 侧栏 + 文件列表。
// 行的出现沿 T17c FileTree 的“下面各行被连续推开”的逐行长出；选中行沿 T17c 的黑条反白。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix } from '../kit/theme';
import { Box, MacWindow, textBase } from '../kit/ui';
import { FileIcon } from './s08-bkit';

export const FINDER_BAR = 64;
export const FINDER_SIDE = ['最近使用', '桌面', '文稿', '下载', '应用程序'];
export type FRow = { name: string; folder?: boolean };

export const finderGeo = (box: Box, rh = 58, sr = 58) => {
  const sw = Math.round(box.w * 0.27);
  const listX = box.x + sw;
  const sideItem = (i: number): Box => ({ x: box.x + 14, y: box.y + FINDER_BAR + 70 + i * sr, w: sw - 28, h: sr - 8 });
  const row = (i: number): Box => ({ x: listX + 18, y: box.y + FINDER_BAR + 62 + i * rh, w: box.w - sw - 36, h: rh });
  return { sw, listX, sideItem, row };
};

export function FinderWindow({ box, title, rows, rowIn, active = 3, hover = -1, hoverAmt = 0, selected = -1, selAmt = 0, rh = 58, fs = 34, dim = 0, children, showSide = true, sideRh = 58, sideFs = 30 }: {
  box: Box; title: string; rows: FRow[]; rowIn?: (i: number) => number; active?: number; hover?: number; hoverAmt?: number;
  selected?: number; selAmt?: number; rh?: number; fs?: number; dim?: number; children?: React.ReactNode; showSide?: boolean; sideRh?: number; sideFs?: number;
}) {
  const g = finderGeo(box, rh, sideRh);
  const vis = (i: number) => (rowIn ? clamp(rowIn(i)) : 1);
  // 行位置：前面各行的已长出份额之和（T17c）
  const ys: number[] = [];
  let acc = 0;
  rows.forEach((_, i) => { ys.push(acc); acc += vis(i); });
  return <MacWindow box={box} light bar={FINDER_BAR} radius={24} title="">
    {/* 标题：文件夹图标 + 名字 */}
    <div style={{ position: 'absolute', left: 0, right: 0, top: -FINDER_BAR, height: FINDER_BAR, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
      <FileIcon folder size={30} color="#19191c" />
      <span style={{ ...textBase(30, 600), color: S.ink }}>{title}</span>
    </div>
    {showSide && <div style={{ position: 'absolute', left: 0, top: 0, width: g.sw, bottom: 0, background: '#f6f6f8' }}>
      <div style={{ position: 'absolute', left: 26, top: 22, ...textBase(24, 600), color: S.faint }}>个人收藏</div>
      {FINDER_SIDE.map((s, i) => {
        const b = g.sideItem(i);
        const on = i === active;
        return <div key={s} style={{ position: 'absolute', left: b.x - box.x, top: b.y - box.y - FINDER_BAR, width: b.w, height: b.h, borderRadius: 12,
          background: on ? 'rgba(25,25,28,0.10)' : i === hover ? `rgba(25,25,28,${0.06 * hoverAmt})` : 'transparent', display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 14 }}>
          {i === 0 ? <Img src={staticFile('media/icon-Finder.png')} style={{ width: sideFs, height: sideFs }} /> : <FileIcon folder size={sideFs * 0.93} color={on ? S.accent : '#8a8a92'} />}
          <span style={{ ...textBase(sideFs, on ? 900 : 500), color: S.ink }}>{s}</span>
        </div>;
      })}
    </div>}
    <div style={{ position: 'absolute', left: showSide ? g.sw : 0, top: 0, right: 0, bottom: 0, opacity: 1 - 0.6 * dim }}>
      <div style={{ position: 'absolute', left: 36, top: 18, ...textBase(24, 600), color: S.faint }}>名称</div>
      <div style={{ position: 'absolute', left: 18, right: 18, top: 56, height: 2, background: 'rgba(25,25,28,0.07)' }} />
      {rows.map((r, i) => {
        const v = vis(i);
        if (v <= 0) return null;
        const y = 62 + ys[i] * rh;
        const sel = i === selected ? selAmt : 0;
        return <div key={i} style={{ position: 'absolute', left: 18, right: 18, top: y, height: rh, display: 'flex', alignItems: 'center', gap: 16, paddingLeft: 18,
          opacity: clamp((v - 0.4) / 0.6), transform: `translateX(${(1 - v) * -16}px)`, borderRadius: rh / 2,
          background: sel > 0 ? `rgba(25,25,28,${mix(0, 1, sel)})` : undefined }}>
          <FileIcon folder={!!r.folder} size={fs * 1.05} color={sel > 0.5 ? '#fff' : r.folder ? '#19191c' : '#3a3a40'} />
          <span style={{ ...textBase(fs, 500), color: sel > 0.5 ? '#fff' : S.ink }}>{r.name}</span>
        </div>;
      })}
    </div>
    {children}
  </MacWindow>;
}
