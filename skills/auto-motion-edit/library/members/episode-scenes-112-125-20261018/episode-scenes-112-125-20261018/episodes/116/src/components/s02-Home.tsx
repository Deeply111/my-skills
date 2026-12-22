// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// s02-Home：Fred 抖音主页作品墙录屏（108 大播放窗 + v2c Plate 镜头）。S02 用；S03 开头用 frozen 版本接着往后退。
// 录屏本身已是三列大封面，1x 就能读清封面大字。Fred 10-13：滚动要多一些——整个口播期间匀速一直滚（约 2.5 倍速滚完整段作品墙），
// 胶囊出现时整窗盖一层黑色半透明毛玻璃（rgba(0,0,0,.45) + 背景模糊），白胶囊在其上，背后录屏继续滚动。
import React from 'react';
import { S, accentOn, clamp, mix, p, springAt } from '../kit/theme';
import { textBase } from '../kit/ui';
import { Plate, Shot, W0, markV } from './v2c-kit';
import { cue, segSec } from '../lib/shell';

export const HOME_SRC = 'media/homepage-scroll.mp4';
export const HOME_W = 1920, HOME_H = 1080;
/** S02 里录屏开始播放的段内秒（窗口压上来的同时）、匀速滚动倍率、S02 末帧对应的录屏源时间（S03 首帧冻结在这里） */
export const HOME_PLAY = cue('S02', 1) - 0.24;
export const HOME_RATE = 10.75 / (segSec('S02') - HOME_PLAY);
// 按帧精确算：Shot 从 round(HOME_PLAY×60) 帧开始，S02 末帧是段内第 frames-1 帧
export const HOME_END_SRC = Math.floor((Math.round(segSec("S02") * 60) - 1 - Math.round(HOME_PLAY * 60)) * HOME_RATE) / 60;

/** 黑色半透明毛玻璃：盖在整个录屏窗上（108 大播放窗几何），v=0..1 */
function Frost({ v }: { v: number }) {
  if (v <= 0) return null;
  return <div style={{ position: 'absolute', left: W0.x, top: W0.y, width: W0.w, height: W0.h, borderRadius: 24, background: `rgba(0,0,0,${0.45 * v})`,
    backdropFilter: `blur(${10 * v}px)`, WebkitBackdropFilter: `blur(${10 * v}px)` }} />;
}

const PILL_FS = 80, PILL_H = 124, PILL_CY = 470;   // Fred 10-13：毛玻璃上的胶囊居中
const MAIN = ['用 ', 'Codex', ' 做了三四十期'];
const MORE = '，蛮好用';
const units = (s: string) => Array.from(s).reduce((w, ch) => w + (/[\u0000-ÿ]/.test(ch) ? 0.6 : 1), 0);

/** 胶囊文字：中文锐字真言，拉丁用 MiSans Heavy（同字号同基线） */
export function Mixed({ text, size, color }: { text: string; size: number; color: string }) {
  const runs = text.match(/[\u0000-\u00ff]+|[^\u0000-\u00ff]+/g) ?? [text];
  // 包一层 inline-flex：外层容器有 gap 时不会插进分段之间（返修：议程胶囊“优化整体  Skill”多出的空隙）
  return <span style={{ display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap' }}>{runs.map((r, i) => /^[\u0000-\u00ff]+$/.test(r)
    ? <span key={i} style={{ ...textBase(size, 900), color, lineHeight: 1, whiteSpace: 'pre' }}>{r}</span>
    : <span key={i} style={{ ...textBase(size, 400, S.display), color, lineHeight: 1 }}>{r}</span>)}</span>;
}

/** 主页窗口 + 胶囊。frozen：直接给终态（S03 开头用）。时间都是段内秒。 */
export function HomeGroup({ t, playAt = 0, markAt = 0, pillAt = 0, moreAt = 0, press = 1, frozen = false }: {
  t: number; playAt?: number; markAt?: number; pillAt?: number; moreAt?: number; press?: number; frozen?: boolean;
}) {
  const mv = frozen ? 1 : markV(t, markAt);
  const plate = frozen
    ? <Plate src={HOME_SRC} srcW={HOME_W} srcH={HOME_H} from={HOME_END_SRC} freezeAt={0} cam={{ x: 0.5, y: 0.5, z: 1 }} />
    : <Shot from={playAt} to={99}>
      <Plate src={HOME_SRC} srcW={HOME_W} srcH={HOME_H} from={0} rate={HOME_RATE} cam={{ x: 0.5, y: 0.5, z: 1 }}
        transform={`scale(${mix(1.12, 1, press)})`} />
    </Shot>;

  // 胶囊：落下 + 末尾横向长出“，蛮好用”
  const land = frozen ? 1 : springAt(t, pillAt, 0.6);
  const more = frozen ? 1 : p(t, moreAt, moreAt + 0.45);
  const moreW = units(MORE) * PILL_FS * 1.15;           // 估宽留余量：长满后按真实字宽排，不裁字
  const showPill = frozen || t >= pillAt;
  // 返修：胶囊宽度按真实文字自适应（inline-flex + 左右内边距），以 x=960 居中，长出“，蛮好用”后仍完整在画内
  return <>
    {plate}
    <Frost v={mv} />
    {showPill && <div style={{
      position: 'absolute', left: 960, top: mix(PILL_CY - 120, PILL_CY, clamp(land)) - PILL_H / 2 + (land - clamp(land)) * 30, height: PILL_H, borderRadius: PILL_H / 2,
      background: '#fff', boxShadow: '0 18px 40px rgba(0,0,0,0.45)', overflow: 'hidden', opacity: frozen ? 1 : clamp((t - pillAt) / 0.1),
      transform: `translateX(-50%) scale(${mix(0.8, 1, clamp(land))})`, display: 'inline-flex', alignItems: 'center', padding: '0 76px', whiteSpace: 'nowrap',
    }}>
      <Mixed text={MAIN[0]} size={PILL_FS} color={S.ink} />
      <Mixed text={MAIN[1]} size={PILL_FS} color={accentOn(false)} />
      <Mixed text={MAIN[2]} size={PILL_FS} color={S.ink} />
      <span style={{ display: 'inline-flex', overflow: 'hidden', maxWidth: moreW * more, opacity: clamp(more * 1.6) }}><Mixed text={MORE} size={PILL_FS} color={S.ink} /></span>
    </div>}
  </>;
}

/** 屏幕上需要的几何（给关键帧说明用） */
export const HOME_PILL_CY = PILL_CY;
