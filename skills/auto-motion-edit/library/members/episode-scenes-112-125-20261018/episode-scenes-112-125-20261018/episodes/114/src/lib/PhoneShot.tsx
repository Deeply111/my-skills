// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 手机竖屏录屏：竖屏载体居中，真实播放后停在当前帧并轻推近。
import React from 'react';
import { Freeze, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { S, mix } from '../kit/theme';
import { Cam, camAt } from './RecWindow';

export function PhoneShot({ src, srcW, srcH, from, rate = 1, freezeAt, cams = [], height = 1000 }: {
  src: string; srcW: number; srcH: number; from: number; rate?: number; freezeAt?: number; cams?: Cam[]; height?: number;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const bezel = 16;
  const sh = height - bezel * 2, sw = sh * srcW / srcH;
  const W = sw + bezel * 2, H = height;
  const c = camAt(t, { x: 0.5, y: 0.5, z: 1 }, cams);
  // 相机焦点（手机屏内归一化坐标）推到画面中心
  const fx = (960 - W / 2) + bezel + c.x * sw, fy = (540 - H / 2) + bezel + c.y * sh;
  const cx = mix(960, 960, 1), cy = 540;
  const tx = cx - c.z * fx, ty = cy - c.z * fy;
  const freezeFrame = freezeAt !== undefined ? Math.round(freezeAt * fps) : undefined;
  const frozen = freezeFrame !== undefined && frame >= freezeFrame;
  return <div style={{ position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${c.z})` }}>
    <div style={{ position: 'absolute', left: 960 - W / 2, top: 540 - H / 2, width: W, height: H, borderRadius: 72, background: S.ink, boxShadow: S.shadow }}>
      <div style={{ position: 'absolute', left: bezel, top: bezel, width: sw, height: sh, borderRadius: 58, overflow: 'hidden', background: '#000' }}>
        <Freeze frame={freezeFrame ?? 0} active={frozen}>
          <OffthreadVideo muted src={staticFile(src)} startFrom={Math.round(from * fps)} playbackRate={rate}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        </Freeze>
      </div>
    </div>
  </div>;
}
