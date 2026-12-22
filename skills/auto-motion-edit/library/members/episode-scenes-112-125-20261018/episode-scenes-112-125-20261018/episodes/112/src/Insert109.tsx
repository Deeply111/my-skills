// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
import React from 'react';
import {AbsoluteFill,OffthreadVideo,Img,staticFile,useCurrentFrame} from 'remotion';
import {SmileySubtitle} from './middle/SmileySubtitle';
import cues from './insert109-cues.json';
export function Insert109(){const t=useCurrentFrame()/60;return <AbsoluteFill style={{background:'black'}}><OffthreadVideo src={staticFile('insert109/source.mp4')} muted style={{width:1920,height:1080,objectFit:'cover'}}/><Img src={staticFile('media/assets/brand-dark-cropped.png')} style={{position:'absolute',left:1554.5,top:41,width:335,height:75,zIndex:500}}/><SmileySubtitle cues={cues} timeSeconds={t}/></AbsoluteFill>}
