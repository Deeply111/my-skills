// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { Ep123, TOTAL } from './Ep123';

const Root = () => <>
  <Composition id="EP123-30" component={Ep123} fps={30} width={1920} height={1080} durationInFrames={Math.round(TOTAL * 30)} />
  <Composition id="EP123-4K60" component={Ep123} fps={60} width={3840} height={2160} durationInFrames={Math.round(TOTAL * 60)} />
</>;
registerRoot(Root);
