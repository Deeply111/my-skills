// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S02 第一章开章 + 发生了什么（13.9s，8 句）
// 动作来源：首帧 = S01 末帧黑卡 OPEN_CARD → T12k ChapterFlip（00→01 翻页、章名上推、收成左上章节头）；
// c1–c2 = 108 大播放窗（直播舞台远景）+ 上方黑胶囊逐个加入、整排居中（BlackPill 117）；
// c3 = 发布会式揭示（T20g 产品名擦开）+ 官方配图；c4 = 窗口缩成时间线 2026 节点（对象连续），c5–c7 = 横向时间线（全片唯一）+ T14 数字落定。
// 交接：首 = OPEN_CARD（#000，圆角 36，白底）；末 = 时间线停稳（S03 首帧原样接住并沉出）。
import React from 'react';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, Brand, Frame, Sfx, abs, between, textBase, useT } from '../kit/ui';
import { segSec } from '../lib/shell';
import { viewAt } from '../components/episode-kit/ep';
import { SourceTag } from '../components/episode-kit/g4';
import { ChapterFlip, Clip, HeaderStay, wd } from '../components/episode-kit/chap';
import { OPEN_CARD, OPEN_CARD_RADIUS } from '../components/handoff';
import { FULL, NodeImage, S02Timeline, S02_WIN, nodeBox, s02T } from './B-common';

export const S02: React.FC = () => {
  const t = useT();
  const END = segSec('S02');
  const T = s02T();
  const FLIP = 0.4, TITLE = 0.65, COLLAPSE = 1.95;
  const WIN_IN = COLLAPSE + 0.3;
  const SPACEX = wd('S02', 2, 'SpaceX') - 0.1;
  const REVEAL = T.C3 + 0.05;

  // 开头接缝：OPEN_CARD（#000、圆角 36）原样起步，0.3s 内交给 ChapterFlip 的黑窗
  const g0 = q(t, 0.02, 0.42);
  const sb = between(OPEN_CARD, FULL, g0);
  const sr = mix(OPEN_CARD_RADIUS, 0, g0);
  const clip = t < 0.45 ? `inset(${sb.y}px ${1920 - sb.x - sb.w}px ${1080 - sb.y - sb.h}px ${sb.x}px round ${sr}px)` : undefined;

  // 视频窗 → 时间线 2026 节点
  const wi = settle(t, WIN_IN, 0.6);
  const sh = quintic(t, T.SHRINK, T.SHRINK + 0.6);
  const wbox: Box = between(S02_WIN, nodeBox(2026), sh);
  const wr = mix(24, 24, sh);

  // c1–c2：窗内大字（Fred 10-16：不用漂浮小胶囊，直接在素材上排大字）+ 镜头换焦
  const L1 = p(t, WIN_IN + 0.15, WIN_IN + 0.55), L2 = p(t, SPACEX, SPACEX + 0.4);
  const txtOut = q(t, T.C3 - 0.2, T.C3);
  const camV = viewAt(t, { fx: 1260, fy: 600, s: S02_WIN.w / 1200 }, [{ t: SPACEX - 0.1, to: { fx: 1250, fy: 560, s: S02_WIN.w / 1015 } }]);

  // c3 产品名揭示（压在官方配图的夜空上）
  const rv = p(t, REVEAL, REVEAL + 0.5), rvOut = q(t, T.SHRINK - 0.1, T.SHRINK + 0.15);
  const NS = 120;
  const imgZoom = mix(1.08, 1, settle(t, T.C3, 0.7));

  const videoOn = t >= WIN_IN && t < T.SHRINK;
  return <Frame brand={false}>
    {/* 章节翻页（首帧裁成 OPEN_CARD 的圆角） */}
    <div style={{ position: 'absolute', inset: 0, zIndex: 70, clipPath: clip }}>
      <ChapterFlip t={t} ch={1} fromBox={OPEN_CARD} flipAt={FLIP} titleAt={TITLE} collapseAt={COLLAPSE} />
    </div>
    {t < 0.35 && <div style={{ ...abs(sb), borderRadius: sr, background: '#000', zIndex: 71, opacity: 1 - p(t, 0.02, 0.3) }} />}
    {t >= COLLAPSE + 0.5 && <HeaderStay t={t} ch={1} />}

    {/* c1–c3 大窗 → c4 缩成 2026 节点 */}
    {t >= WIN_IN && <div style={{ position: 'absolute', inset: 0, opacity: clamp(wi * 3), transform: `translateY(${(1 - clamp(wi)) * 120}px)`, zIndex: 24 }}>
      {videoOn && <Clip src="media/clips/kn-ramp.mp4" at={WIN_IN} until={T.C3} from={0.4} box={S02_WIN} radius={24} view={camV}>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 330, background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,0.78))', opacity: 1 - txtOut }} />
        <div style={{ position: 'absolute', left: 64, bottom: 50, opacity: L1 * (1 - txtOut), transform: `translateY(${(1 - L1) * 30}px)` }}>
          <div style={{ ...textBase(40, 600), color: 'rgba(255,255,255,0.78)' }}>北京时间 · 早上</div>
          <div style={{ ...textBase(104, 900), color: '#fff', lineHeight: 1.05 }}>10 月 16 日</div>
        </div>
        <div style={{ position: 'absolute', right: 64, bottom: 50, textAlign: 'right', opacity: L2 * (1 - txtOut), transform: `translateY(${(1 - L2) * 30}px)` }}>
          <div style={{ ...textBase(40, 600), color: 'rgba(255,255,255,0.78)' }}>火箭测试基地 · 得州</div>
          <div style={{ ...textBase(104, 900), color: S.accentDark, lineHeight: 1.05 }}>SpaceX</div>
        </div>
      </Clip>}
      {t >= T.C3 && <NodeImage box={wbox} radius={wr} label="新一代发布" labelO={p(t, T.SHRINK + 0.5, T.SHRINK + 0.8)} zoom={imgZoom}>
        {rvOut < 1 && <div style={{ position: 'absolute', left: 0, right: 0, top: 54, textAlign: 'center', clipPath: `inset(0 ${50 * (1 - rv)}% 0 ${50 * (1 - rv)}%)`, opacity: 1 - rvOut }}>
          <span style={{ ...textBase(NS, 900), color: '#fff', letterSpacing: 2, textShadow: '0 8px 24px rgba(0,0,0,0.5)' }}>Tesla <span style={{ color: S.accentDark }}>Roadster</span></span>
        </div>}
      </NodeImage>}
    </div>}
    {/* c4 起：时间线 */}
    <S02Timeline t={t} />

    {/* 角标：首帧无角标（与 S01 末帧一致）→ 0.2s 起黑窗深色版 → 视频窗关闭 → 回白底浅色版 */}
    {t >= 0.2 && t < COLLAPSE + 0.15 && <Brand dark />}
    {t >= T.SHRINK + 0.3 && <Brand />}
    {videoOn && <SourceTag t={t} at={WIN_IN + 0.2} out={T.C3 - 0.2} text="Tesla 发布会直播" />}
    {t >= T.C3 && t < T.SHRINK + 0.2 && <SourceTag t={t} at={T.C3} out={T.SHRINK} text="Tesla 官方" />}

    <Sfx name="woosh" at={0.02} volume={0.45} />
    <Sfx name="pop" at={FLIP} volume={0.35} />
    <Sfx name="slide" at={COLLAPSE} volume={0.35} />
    <Sfx name="whoosh-short" at={WIN_IN} volume={0.4} />
    <Sfx name="pop" at={WIN_IN + 0.15} volume={0.35} />
    <Sfx name="woosh" at={SPACEX - 0.1} volume={0.35} />
    <Sfx name="whoosh-short" at={REVEAL} volume={0.4} />
    <Sfx name="slide" at={T.SHRINK} volume={0.4} />
    <Sfx name="whoosh-short" at={T.AXIS} volume={0.3} />
    <Sfx name="pop" at={T.C5 + 0.05} volume={0.35} />
    <Sfx name="pop" at={wd('S02', 6, '2020')} volume={0.35} />
    <Sfx name="whoosh-short" at={T.STRIKE} volume={0.3} />
    <Sfx name="pop" at={T.NINE} volume={0.4} />
    <Sfx name="pop" at={T.ZERO} volume={0.45} />
  </Frame>;
};
