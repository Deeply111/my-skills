// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 走时间映射的段里，录屏 / 视频按帧播放，不经过 useT()。用 OldTime 包住：子树看到的是旧时间轴上的帧，
// 录屏内容、按录屏写的蒙版和打码位置都和旧版逐帧一致。子树里不再二次映射（WarpCtx 设为恒等）。
import React, { useContext } from 'react';
import { Freeze, useCurrentFrame, useVideoConfig } from 'remotion';
import { IDENTITY, WarpCtx } from './warp';

export function OldTime({ children }: { children: React.ReactNode }) {
  const w = useContext(WarpCtx);
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  if (w === IDENTITY) return <>{children}</>;
  return <WarpCtx.Provider value={IDENTITY}><Freeze frame={Math.max(0, Math.round(w.fwd(frame / fps) * fps))}>{children}</Freeze></WarpCtx.Provider>;
}
