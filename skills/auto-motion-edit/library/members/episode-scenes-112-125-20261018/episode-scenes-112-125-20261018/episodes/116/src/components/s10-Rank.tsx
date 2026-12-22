// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S10/S11 共用：T15g RankReveal 的名次行（本期适配：行里放真实缩略图 + 编号名字 + 批次标签，不放分数）。
// S10 末态 = S11 首态：两段都用这里的 RankFace / RankHeader / StripCell 画，几何取 handoff.ts 的 RANK_* / STRIP_*。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, mix, textWidth } from '../kit/theme';
import { Box, Pill, Surface, abs, textBase } from '../kit/ui';
import { MonoText } from './s09-Hits';
import { RANK_HDR_W, RANK_ROW_H, RANK_X0 } from './handoff';

const OLD = (f: string) => `thumbs/old/${f}`;
export const OLD_THUMB: Record<string, string> = {
  '001': OLD('library-fred__001_Fred复刻_第120期_两张技术图标卡并列建立_05m17.00s-05m24.00s.jpg'),
  '002': OLD('library-fred__002_Fred复刻_第120期_黑色胶囊展开并强调关键词_06m48.50s-06m54.00s.jpg'),
  '006': OLD('library-fred__006_Fred复刻_第119期_手机横屏流程转为竖屏与窗口并列_00m57.00s-01m08.00s.jpg'),
  '007': OLD('library-fred__007_Fred复刻_第119期_单个手机展开成三种界面布局_01m10.00s-01m29.00s.jpg'),
  '009': OLD('library-fred__009_Fred复刻_第117期_提示词全貌与参数关键词聚焦_00m41.00s-00m55.00s.jpg'),
  '010': OLD('library-fred__010_Fred复刻_第117期_能力关键词逐项排成两行_01m11.00s-01m19.60s.jpg'),
  '012': OLD('library-fred__012_Fred复刻_第117期_案例窗口接三个人物与职责标签_02m47.00s-02m55.50s.jpg'),
  '013': OLD('library-fred__013_Fred复刻_第116期_能力标签从少到多建立_00m03.50s-00m11.00s.jpg'),
  '018': OLD('library-fred__018_Fred复刻_第114期_纵向胶囊清单逐项填入_00m04.00s-00m14.00s.jpg'),
  '019': OLD('library-fred__019_Fred复刻_第114期_三张图片卡转为能力分类_00m39.00s-00m52.00s.jpg'),
  '020': OLD('library-fred__020_Fred复刻_第114期_单张作品扩展为多格图片墙_03m34.00s-03m51.00s.jpg'),
  '026': OLD('library-fred__026_Fred复刻_第112期_工作流退后并突出Skill关键词_02m49.00s-02m57.00s.jpg'),
  '028': OLD('library-fred__028_Fred复刻_第111期_两种生成方式并列强调_00m29.00s-00m34.00s.jpg'),
  '031': OLD('library-fred__031_已有C02_逐行建立标题.jpg'),
  '034': OLD('library-fred__034_Fred复刻_第107期_编号需求逐行建立并强调关键词_00m32.00s-00m45.00s.jpg'),
  '038': OLD('library-fred__038_Fred复刻_第特别篇期_三层黑色短句概括现场观点_00m31.00s-00m42.00s.jpg'),
  '041': OLD('library-fred__041_Fred复刻_第106期_多列竖图滚动展示模型结果_01m56.00s-02m19.00s.jpg'),
  '042': OLD('library-fred__042_Fred复刻_第104期_三项业务词错位阶梯排列_00m16.00s-00m21.00s.jpg'),
  '044': OLD('library-fred__044_Fred复刻_第100期_多张参考卡片组成紧凑矩阵_00m01.00s-00m09.00s.jpg'),
  '057': OLD('library-fred__057_Fred复刻_第95期_四种能力放入四格媒体卡_00m02.00s-00m09.00s.jpg'),
  '062': OLD('library-fred__062_Fred复刻_第94期_人物与AI柱状图数值对照_03m37.00s-03m46.00s.jpg'),
  '064': OLD('library-fred__064_Fred复刻_第93期_需求关键词从模糊目录中突出_00m26.00s-00m35.00s.jpg'),
  '065': OLD('library-fred__065_Fred复刻_第91期_用不等号拆开效果与产品概念_00m38.00s-00m44.00s.jpg'),
  '074': OLD('library-fred__074_Fred复刻_第34期_失败现象用三种图片状态对比_00m28.00s-00m36.00s.jpg'),
  '075': OLD('library-fred__075_Fred复刻_第34期_虚线圆角舞台从标题切入案例_01m18.00s-01m34.00s.jpg'),
};
export const NEW_THUMB = (set: string, name: string) => `thumbs/new/${set}__${name}.jpg`;

export type RankItem = { id: string; name: string; thumb: string; batch: string };
const BOB = 'Fred 组件';   // 旧批次（Library 复刻那批）上屏统一叫“Fred 组件”（Fred 10-13）

/** “以前”：前五名全是同一批旧组件（Library 复刻，示意修复前老组件永远排前面） */
export const OLD5: RankItem[] = [
  { id: 'L81-B018', name: '纵向胶囊清单逐项填入', thumb: OLD_THUMB['018'], batch: BOB },
  { id: 'L81-B010', name: '能力关键词逐项排成两行', thumb: OLD_THUMB['010'], batch: BOB },
  { id: 'L81-B034', name: '编号需求逐行建立', thumb: OLD_THUMB['034'], batch: BOB },
  { id: 'L81-B042', name: '三项业务词错位阶梯排列', thumb: OLD_THUMB['042'], batch: BOB },
  { id: 'L81-B009', name: '提示词全貌与参数关键词聚焦', thumb: OLD_THUMB['009'], batch: BOB },
];
/** “现在”：真实检索“数据”的前五名（qc/real-queries.txt），批次交错 */
export const NOW5: RankItem[] = [
  { id: 'T15e', name: '折线走势', thumb: NEW_THUMB('fred-wave3-40', 'T15e-TrendLine'), batch: '第三轮' },
  { id: 'L81-B062', name: '人物与AI柱状图数值对照', thumb: OLD_THUMB['062'], batch: BOB },
  { id: 'T15b', name: '表格行聚焦', thumb: NEW_THUMB('fred-wave2-fix5', 'T15b-TableRowFocus'), batch: '第二轮' },
  { id: 'T15f', name: '占比环', thumb: NEW_THUMB('fred-wave3-40', 'T15f-DonutShare'), batch: '第三轮' },
  { id: 'T14e', name: '三个关键数字', thumb: NEW_THUMB('fred-wave3-40', 'T14e-StatTriplet'), batch: '第三轮' },
];

export const TAG_H = 58, TAG_FS = 32;
export const tagW = (s: string) => textWidth(s, TAG_FS) + 48;
/** 批次标签：新批次黑胶囊；Library 复刻（旧批次）白胶囊灰字 */
// 四个批次用深浅/描边区分（不加新颜色）：第三轮 = 黑底白字；第二轮 = 白底黑描边；第一轮 = 浅灰底黑字；Fred 组件（旧批次）= 白底灰字
const TAG_STYLE: Record<string, { bg: string; fg: string; border?: string; shadow: string }> = {
  '第三轮': { bg: S.dark, fg: '#fff', shadow: '10px 8px 14px #0004' },
  '第二轮': { bg: '#fff', fg: S.ink, border: `4px solid ${S.ink}`, shadow: S.shadow },
  '第一轮': { bg: '#dcdce0', fg: S.ink, shadow: S.shadow },
  [BOB]: { bg: '#fff', fg: S.muted, shadow: S.shadow },
};
export function BatchTag({ text, box, style }: { text: string; box: Box; style?: React.CSSProperties }) {
  const st = TAG_STYLE[text] ?? TAG_STYLE[BOB];
  return <div style={{ ...abs(box), borderRadius: box.h / 2, background: st.bg, border: st.border, boxSizing: 'border-box', boxShadow: st.shadow, display: 'flex', alignItems: 'center', justifyContent: 'center', ...style }}>
    <span style={{ ...textBase(TAG_FS, 900), color: st.fg }}>{text}</span>
  </div>;
}

// 行内版式（相对行框）
export const R_THUMB: Box = { x: 96, y: 9, w: 184, h: 104 };
export const R_TEXT_X = 308;
export const rowThumbAbs = (row: Box): Box => ({ x: row.x + R_THUMB.x, y: row.y + R_THUMB.y, w: R_THUMB.w, h: R_THUMB.h });

/** 名次行（白卡）：名次号、缩略图、编号+名字、右侧批次标签 */
export function RankFace({ item, rank, box, style, hideThumb = false }: { item: RankItem; rank: number; box: Box; style?: React.CSSProperties; hideThumb?: boolean }) {
  const tw = tagW(item.batch);
  return <Surface box={box} style={style}>
    <div style={{ position: 'absolute', left: 22, width: 60, top: 0, height: box.h, display: 'flex', alignItems: 'center', justifyContent: 'center', ...textBase(60, 900), lineHeight: 1, color: rank === 0 ? S.accent : S.faint }}>{rank + 1}</div>
    {!hideThumb && <Img src={staticFile(item.thumb)} style={{ ...abs(R_THUMB), objectFit: 'cover', borderRadius: 10, boxShadow: '0 2px 6px #0002' }} />}
    <div style={{ position: 'absolute', left: R_TEXT_X, top: 0, height: box.h, display: 'flex', alignItems: 'center', gap: 16 }}>
      <MonoText text={item.id} size={34} color={S.muted} />
      <span style={{ ...textBase(40, 900), color: S.ink }}>{item.name}</span>
    </div>
    <BatchTag text={item.batch} box={{ x: box.w - 26 - tw, y: (box.h - TAG_H) / 2, w: tw, h: TAG_H }} />
  </Surface>;
}

/** 左侧黑胶囊表头：“以前”/“现在”，flip 0→1 时文字从 a 翻到 b */
export function RankHeader({ top, a, b, flip, scale = 1, caption, captionOpacity = 0 }: { top: number; a: string; b: string; flip: number; scale?: number; caption?: string; captionOpacity?: number }) {
  const box: Box = { x: RANK_X0, y: top, w: RANK_HDR_W, h: RANK_ROW_H };
  const txt = flip < 0.5 ? a : b;
  const sy = Math.abs(Math.cos(flip * Math.PI));
  return <>
    <Pill box={box} style={{ transform: `scale(${scale}) scaleY(${mix(1, sy, 1)})` }}>
      <span style={{ ...textBase(56, 400, S.display), color: '#fff' }}>{txt}</span>
    </Pill>
    {caption && <div style={{ position: 'absolute', left: RANK_X0, width: RANK_HDR_W, top: top + RANK_ROW_H + 22, textAlign: 'center', ...textBase(30, 600), color: S.muted, opacity: captionOpacity }}>{caption}</div>}
  </>;
}

/** 成片小条的一格 */
export function StripCell({ src, box, style }: { src: string; box: Box; style?: React.CSSProperties }) {
  return <div style={{ ...abs(box), borderRadius: 12, overflow: 'hidden', boxShadow: S.shadow, background: '#fff', ...style }}>
    <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
  </div>;
}

/** 成片条左侧的黑胶囊“成片”（S10 末 / S11 首共用） */
import { RANK_X0 as _X0, STRIP_H as _SH, STRIP_Y as _SY } from './handoff';
export const STRIP_LABEL: Box = { x: _X0, y: _SY + (_SH - 64) / 2, w: RANK_HDR_W, h: 64 };
export function StripLabel({ style }: { style?: React.CSSProperties }) {
  return <Pill box={STRIP_LABEL} style={style}><span style={{ ...textBase(36, 400, S.display), color: '#fff' }}>成片</span></Pill>;
}
