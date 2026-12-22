// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { Ep122, T } from './Ep122';

const Root = () => <>
  <Composition id="EP122-30" component={Ep122} fps={30} width={1920} height={1080} durationInFrames={Math.round(T.total * 30)} defaultProps={{ mix: 'B' as const, intro: 'C' as const }} />
  {/* 4K60 正式出片用这个：逻辑 1920×1080@60，渲染加 --scale=2 → 3840×2160（EP122-4K60 直接 3840 时录屏段不缩放，勿用） */}
  <Composition id="EP122-1080x60" component={Ep122} fps={60} width={1920} height={1080} durationInFrames={Math.round(T.total * 60)} defaultProps={{ mix: 'B' as const, intro: 'C' as const }} />
  <Composition id="EP122-4K60" component={Ep122} fps={60} width={3840} height={2160} durationInFrames={Math.round(T.total * 60)} defaultProps={{ mix: 'B' as const, intro: 'C' as const }} />
</>;
registerRoot(Root);
