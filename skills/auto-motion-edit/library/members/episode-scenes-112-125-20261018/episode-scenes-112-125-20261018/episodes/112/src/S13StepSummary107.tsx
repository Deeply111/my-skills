// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {RecordingV7} from './middle/RecordingScene';
import {EpisodeContent as MiddleContent} from './middle/index';

const smooth = (t: number, start: number, end: number) => {
  const p = Math.max(0, Math.min(1, (t - start) / (end - start)));
  return p * p * (3 - 2 * p);
};

// Adapted from 107-02 R6SupportFlow/r6SupportState: three centered rows,
// 0.09s stagger, 0.60s eased rise/fade, final row accent, then media handoff.
// Only the completed S13 carrier parks; its recorded demonstration clock stays.
export function S13StepSummary107({t}: {t: number}) {
  return <>{['转写音频', '整理字幕', '保存文件'].map((text, i) => {
    const start = 13.44 + i * .09;
    const enter = smooth(t, start, start + .60);
    return <div key={text} style={{
      position: 'absolute', left: 190, top: 393 + i * 151 + (1 - enter) * 24,
      width: 1540, height: 144, opacity: enter, fontFamily: 'RuiZi',
      fontWeight: 700, fontSynthesis: 'none', letterSpacing: 0,
      fontSize: 119, lineHeight: 1.2, textAlign: 'center',
      color: i === 2 ? '#D6BEFF' : '#fff', textShadow: '6px 8px 5px #0003',
    }}>{text}</div>;
  })}</>;
}

export function S13SummaryContent({t}: {t: number}) {
  const parking = smooth(t, 13.40, 13.80);
  const handoff = smooth(t, 928 / 60, 944 / 60);
  return <AbsoluteFill style={{background: 'white'}}>
    <AbsoluteFill style={{opacity: 1 - handoff}}>
      <RecordingV7 t={t} completionParking={parking}/>
      {t >= 13.40 && <S13StepSummary107 t={t}/>}
      {t >= 12.65 && <Img src={staticFile('middle/assets/brand-dark-cropped.png')}
        style={{position: 'absolute', left: 1554.5, top: 41, width: 335, height: 75, zIndex: 500}}/>}
    </AbsoluteFill>
    {handoff > 0 && <AbsoluteFill style={{opacity: handoff}}>
      <MiddleContent sid="S14" t={0}/>
      <Img src={staticFile('middle/assets/fredtalk-ai-corner.png')}
        style={{position: 'absolute', left: 1549.5, top: 36, width: 345.5, height: 85, zIndex: 500}}/>
    </AbsoluteFill>}
  </AbsoluteFill>;
}
