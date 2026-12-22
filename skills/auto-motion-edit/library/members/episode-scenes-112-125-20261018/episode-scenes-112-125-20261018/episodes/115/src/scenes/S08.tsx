// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S08 收束：动作来自 T06b-MythFlip（以为要做的事被划掉；v3 起胶囊改为图标方块 + 斜杠）与 T03e 链路依次串起；播放窗收回沿 T20m 反向（窗口收成卡）。场景为本期重写。
// 观众要看懂的变化：一条链接 → 一套图 → 一条视频，中间没有拍图、没有剪辑软件。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, quintic, settle, textWidth } from '../kit/theme';
import { Box, Frame, Sfx, between, center, textBase, useT } from '../kit/ui';
import { LinkChip, linkChipW } from '../components/mt';
import { PLAYER, img } from '../components/handoff';
import { PlayerBackdrop, PlayerFrame } from './S07';
import { cue } from '../lib/shell';

// 链路几何（S09 首态沿用）
export const CHAIN_Y = 420;
const LINK_SIZE = 44, LINK_TEXT = '商品链接';                         // v4：品牌意见，不出现 1688 角标
const LINK_W = linkChipW(LINK_TEXT, LINK_SIZE);
const ARROW = 80, GAP = 28, CARD = 260, CARD_OFF = 70, IMGS_W = CARD + CARD_OFF, VID_H = 400, VID_W = VID_H * 9 / 16;
const TOTAL = LINK_W + GAP + ARROW + GAP + IMGS_W + GAP + ARROW + GAP + VID_W;
const X0 = 960 - TOTAL / 2;
export const CHAIN = {
  link: { cx: X0 + LINK_W / 2, cy: CHAIN_Y },
  arrow1: X0 + LINK_W + GAP,
  imgs: X0 + LINK_W + GAP * 2 + ARROW,
  arrow2: X0 + LINK_W + GAP * 3 + ARROW + IMGS_W,
  video: { x: X0 + LINK_W + GAP * 4 + ARROW * 2 + IMGS_W, y: CHAIN_Y - VID_H / 2, w: VID_W, h: VID_H } as Box,
};
// v4：图标方块 + 紫色斜杠 → 大数字排版：上面一行灰色小图标 + 说明，下面一个大“0”落下（T14 数字落定）；两组之间一条灰色竖线
export const MYTHS = [{ text: '拍过的图', unit: '张', x: 700, icon: 'camera' }, { text: '打开剪辑软件', unit: '次', x: 1220, icon: 'edit' }] as const;
export const MYTH_Y = 760;

function CameraIcon({ c }: { c: string }) {
  return <svg width={56} height={56} viewBox="0 0 48 48" fill="none" stroke={c} strokeWidth={3.6} strokeLinejoin="round" strokeLinecap="round">
    <path d="M6 16a3 3 0 0 1 3-3h6l3-5h12l3 5h6a3 3 0 0 1 3 3v20a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" />
    <circle cx={24} cy={25} r={7.5} />
  </svg>;
}
function EditIcon({ c }: { c: string }) {
  return <svg width={58} height={56} viewBox="0 0 50 48" fill="none" stroke={c} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round">
    <rect x={4} y={9} width={24} height={8} rx={2.5} />
    <rect x={14} y={21} width={30} height={8} rx={2.5} />
    <rect x={8} y={33} width={18} height={8} rx={2.5} />
    <path d="M33 4v40" />
  </svg>;
}
/** at：说明行浮现；strike：大“0”落定（S09 首帧用 t=99 画同一末态） */
export function MythTile({ t, i, at, strike }: { t: number; i: 0 | 1; at: number; strike: number }) {
  const m = MYTHS[i];
  const e = settle(t, at, 0.5);
  if (t < at) return null;
  const z = settle(t, strike, 0.55);
  const labW = 56 + 16 + textWidth(m.text, 42);
  const numW = textWidth('0', 170) * 0.62 + 14 + textWidth(m.unit, 56);
  return <>
    <div style={{ position: 'absolute', left: m.x - labW / 2, top: MYTH_Y - 120, width: labW, height: 60, display: 'flex', alignItems: 'center', gap: 16, zIndex: 20,
      opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 18}px)` }}>
      {m.icon === 'camera' ? <CameraIcon c="#9a9da6" /> : <EditIcon c="#9a9da6" />}
      <span style={{ ...textBase(42, 900), color: '#7a7d86', whiteSpace: 'nowrap' }}>{m.text}</span>
    </div>
    {t >= strike && <div style={{ position: 'absolute', left: m.x - numW / 2 - 20, top: MYTH_Y - 60, width: numW + 40, height: 190, display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 14, zIndex: 20,
      opacity: clamp(z * 3), transform: `translateY(${(1 - clamp(z)) * -40}px) scale(${z > 1 ? z : mix(0.9, 1, clamp(z))})`, transformOrigin: '50% 80%' }}>
      <span style={{ ...textBase(170, 900), color: S.ink, lineHeight: 1 }}>0</span>
      <span style={{ ...textBase(56, 900), color: S.ink }}>{m.unit}</span>
    </div>}
    {i === 1 && <div style={{ position: 'absolute', left: 959, top: MYTH_Y - 110, width: 3, height: 230 * clamp(e), borderRadius: 2, background: '#d5d7dc', zIndex: 19 }} />}
  </>;
}

function Arrow({ x, e }: { x: number; e: number }) {
  return <svg width={ARROW} height={40} viewBox="0 0 80 40" style={{ position: 'absolute', left: x, top: CHAIN_Y - 20, opacity: e, zIndex: 5 }}>
    <path d={`M4 20 H${4 + 66 * e}`} stroke={S.faint} strokeWidth={6} strokeLinecap="round" />
    {e > 0.85 && <path d="M56 8 L72 20 L56 32" stroke={S.faint} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
  </svg>;
}
/** 链路（S09 首帧直接调用画同一状态） */
export function Chain({ t, linkAt = -9, a1 = -9, imgsAt = -9, a2 = -9 }: { t: number; linkAt?: number; a1?: number; imgsAt?: number; a2?: number }) {
  const le = p(t, linkAt, linkAt + 0.4), ie = p(t, imgsAt, imgsAt + 0.45);
  return <>
    {le > 0 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(le * 2.5), transform: `translateY(${(1 - le) * 30}px)` }}>
      <LinkChip cx={CHAIN.link.cx} cy={CHAIN.link.cy} size={LINK_SIZE} text={LINK_TEXT} />
    </div>}
    <Arrow x={CHAIN.arrow1} e={p(t, a1, a1 + 0.35)} />
    {ie > 0 && [['us-white', 0], ['de-sell', 1]].map(([k, i]) => <div key={k as string} style={{ position: 'absolute', left: CHAIN.imgs + (i as number) * CARD_OFF, top: CHAIN_Y - CARD / 2 + (i as number) * 16,
      width: CARD, height: CARD, borderRadius: 18, overflow: 'hidden', boxShadow: S.shadow, opacity: clamp(ie * 2.5), transform: `translateY(${(1 - ie) * 40}px) rotate(${(i as number) ? 4 : -4}deg)` }}>
      <Img src={staticFile(img(k as string))} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </div>)}
    <Arrow x={CHAIN.arrow2} e={p(t, a2, a2 + 0.35)} />
  </>;
}
export function ChainVideo({ box }: { box: Box }) {
  return <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: 18 * box.w / VID_W, overflow: 'hidden', boxShadow: S.shadow, zIndex: 6 }}>
    <Img src={staticFile('media/promo-last.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
  </div>;
}

export function S08() {
  const t = useT();
  const c = (n: number) => cue('S08', n);
  const shrink = quintic(t, 0, 0.7);
  const back = 1 - p(t, 0, 0.55);
  const vbox = between(PLAYER, CHAIN.video, shrink);
  const photo = c(0) + 1.65, edit = c(1) + 0.45;
  return <Frame brand={back < 0.3}>
    <PlayerBackdrop still="media/promo-last.jpg" amount={back} />
    <Chain t={t} linkAt={0.3} a1={0.75} imgsAt={0.9} a2={1.25} />
    {shrink < 1 ? <PlayerFrame box={vbox}><Img src={staticFile('media/promo-last.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></PlayerFrame>
      : <ChainVideo box={CHAIN.video} />}
    <MythTile t={t} i={0} at={photo} strike={photo + 0.55} />
    <MythTile t={t} i={1} at={edit} strike={edit + 0.7} />
    <Sfx name="whoosh-short" at={0} volume={0.45} />
    <Sfx name="pop" at={0.3} volume={0.35} />
    <Sfx name="pop" at={0.9} volume={0.3} />
    <Sfx name="pop" at={photo} volume={0.35} />
    <Sfx name="slide" at={photo + 0.55} volume={0.35} />
    <Sfx name="pop" at={edit} volume={0.35} />
    <Sfx name="slide" at={edit + 0.7} volume={0.35} />
  </Frame>;
}
