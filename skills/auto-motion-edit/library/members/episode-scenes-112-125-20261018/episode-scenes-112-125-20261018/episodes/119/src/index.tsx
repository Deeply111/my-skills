// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 每段一个 Composition（带口播切片与字幕），<EP>-FULL 串起全片。把 EP114 换成本期编号。
import React from 'react';
import { Composition, Sequence, getInputProps, registerRoot } from 'remotion';
import { FPS, PAGES, SceneShell } from './lib/shell';
import { SCENES } from './scenes';
import timing from './timing.json';

// 预览可用 --props '{"fps":30}' 出 30fps（场景时间都按秒算；全片时间轴 timing.json 仍是 60fps 帧）
const OUT_FPS = Number((getInputProps() as { fps?: number }).fps) || FPS;
const k = (f: number) => Math.round(f * OUT_FPS / FPS);
const Seg = ({ id }: { id: string }) => { const C = SCENES[id]; return <SceneShell id={id}><C /></SceneShell>; };

function Full() {
  return <>{PAGES.map((p) => <Sequence key={p.stableId} from={k(p.globalStartFrame)} durationInFrames={k(p.globalStartFrame + p.frames) - k(p.globalStartFrame)} name={p.stableId}>
    <Seg id={p.stableId} />
  </Sequence>)}</>;
}

function Root() {
  return <>
    {PAGES.map((p) => <Composition key={p.stableId} id={p.stableId} component={() => <Seg id={p.stableId} />}
      durationInFrames={k(p.globalStartFrame + p.frames) - k(p.globalStartFrame)} fps={OUT_FPS} width={1920} height={1080} />)}
    <Composition id="EP119-FULL" component={Full} durationInFrames={k(timing.totalFrames)} fps={OUT_FPS} width={1920} height={1080} />
  </>;
}
registerRoot(Root);
