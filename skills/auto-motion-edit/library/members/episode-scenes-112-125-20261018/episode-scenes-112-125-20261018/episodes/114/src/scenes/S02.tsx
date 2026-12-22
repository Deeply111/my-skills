// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S02 B-roll（v2）：Fred 卡在门口 → 推门进到满是剪刀、音频、图片工具的房间。全屏正常速度播放 + 浅色角标，保留原声（0.25，待听）。
// 首：S01 铺满的黑幕中间，从胶囊形状开出圆角窗口露出 B-roll，0.5s 扩到全屏。
// 末：全屏 → 居中圆角卡（0.4s）→ 卡继续收成 S03 的黑胶囊（同位置同尺寸，交给“今天给我 5 分钟”）。
import React from 'react';
import { Audio, OffthreadVideo, staticFile } from 'remotion';
import { S, clamp, mix, p, q } from '../kit/theme';
import { Box, Brand, Fonts, Sfx, abs, between, useT } from '../kit/ui';
import { Stage } from '../lib/shell';
import { segSec } from '../lib/shell';
import { S03_PILL } from '../components/v2a-handoff';

const ID = 'S02';
const FULL: Box = { x: 0, y: 0, w: 1920, h: 1080 };
const SEED: Box = { x: 960 - 330, y: 540 - 70, w: 660, h: 140 };   // 胶囊形状的开口
const CARD: Box = { x: 960 - 600, y: 450 - 337.5, w: 1200, h: 675 };

export const S02: React.FC = () => {
  const t = useT();
  const end = segSec(ID);
  const open = p(t, 0.02, 0.5);
  const shrinkAt = end - 0.72, pillAt = end - 0.32;
  const shrink = q(t, shrinkAt, shrinkAt + 0.4);
  const toPill = q(t, pillAt, end - 0.02);

  let box = between(SEED, FULL, open);
  let r = mix(70, 0, open);
  if (shrink > 0) { box = between(FULL, CARD, shrink); r = mix(0, 36, shrink); }
  if (toPill > 0) { box = between(CARD, S03_PILL, toPill); r = mix(36, S03_PILL.h / 2, toPill); }
  const vid: Box = shrink <= 0 ? FULL : toPill <= 0 ? box : CARD;
  const ink = toPill;                         // 卡片被黑色填满，成为胶囊
  const bgBlack = 1 - open;                   // 开窗前的黑幕
  const brand = clamp(open * 1.4 - 0.4);   // B-roll 全屏：白字角标；收卡时（底变白）换成浅底版，接 S03

  return <div style={{ position: 'absolute', inset: 0, background: '#fff', overflow: 'hidden' }}>
    <Fonts />
    <Stage>
      <div style={{ position: 'absolute', inset: 0, background: S.dark, opacity: bgBlack }} />
      <div style={{
        ...abs(box), borderRadius: r, overflow: 'hidden', background: S.dark,
        boxShadow: shrink > 0 ? (toPill > 0.5 ? S.capsuleShadow : S.shadow) : undefined,
      }}>
        {/* 视频始终按全屏几何铺放，窗口只是开口：开窗/收卡时画面不缩放跳动 */}
        <div style={{ position: 'absolute', left: vid.x - box.x, top: vid.y - box.y, width: vid.w, height: vid.h }}>
          <OffthreadVideo muted src={staticFile('broll/S02.mp4')} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        </div>
        <div style={{ position: 'absolute', inset: 0, background: S.dark, opacity: ink }} />
      </div>
      <div style={{ opacity: brand * (1 - shrink) }}><Brand dark /></div>
      {shrink > 0 && <div style={{ opacity: shrink }}><Brand /></div>}
    </Stage>
    <Audio src={staticFile('broll/S02.mp4')} volume={0.25} />
    <Sfx name="woosh" at={0.02} volume={0.4} />
    <Sfx name="whoosh-short" at={shrinkAt} volume={0.4} />
  </div>;
};
