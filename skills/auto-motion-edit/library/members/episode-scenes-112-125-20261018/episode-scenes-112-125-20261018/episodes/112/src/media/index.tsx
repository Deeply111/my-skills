// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
import React,{useEffect,useState} from 'react';
import {AbsoluteFill,Composition,registerRoot,useCurrentFrame,delayRender,continueRender,cancelRender,Img,staticFile,Audio,OffthreadVideo} from 'remotion';
import data from './data.json';
import flash from './flash-data.json';
import media from './media-data.json';
import {SmileySubtitle} from './SmileySubtitle';
import {OpeningV4} from './OpeningV4';
import * as R from './RevisedScenes';
let fonts:Promise<unknown>|undefined;
export function Scene({sid}:{sid:string}){
 const frame=useCurrentFrame(),t=frame/60;
 const page=data.pages.find(p=>p.stableId===sid)!;
 const [handle]=useState(()=>delayRender('Load project MiSans'));
 useEffect(()=>{fonts??=Promise.all([['MiSans-Medium.otf','500'],['MiSans-Semibold.otf','600'],['MiSans-Heavy.otf','900']].map(async([f,w])=>{const font=new FontFace('MiSans',`url(${staticFile('fonts/'+f)})`,{weight:w});await font.load();document.fonts.add(font)}));fonts.then(()=>continueRender(handle)).catch(cancelRender)},[handle]);
 const isMedia=Object.keys(media).includes(sid);
 let dark=false;
 if(sid==='S01'&&t>=2.05&&t<3.65){let n=0;const a=flash.pages.find(p=>{n+=p.durationInFrames;return Math.floor((t-2.05)*30)<n});dark=Boolean(a?.darkCorner);}
 return <AbsoluteFill style={{background:'white'}}><EpisodeContent sid={sid} t={t}/>{<Img src={staticFile((isMedia||dark)?'media/assets/brand-dark-cropped.png':'media/assets/fredtalk-ai-corner.png')} style={{position:'absolute',left:(isMedia||dark)?1554.5:1549.5,top:(isMedia||dark)?41:36,width:(isMedia||dark)?335:345.5,height:(isMedia||dark)?75:85,zIndex:500}}/>}<SmileySubtitle cues={data.subtitles.cues} timeSeconds={page.startFrame/60+t}/></AbsoluteFill>;
}
export function EpisodeContent({sid,t}:{sid:string;t:number}){
 const clip=(media as Record<string,{src:string;playbackRate:number}>)[sid];
 if(clip)return <OffthreadVideo src={staticFile(clip.src)} playbackRate={clip.playbackRate} muted style={{position:'absolute',inset:0,width:1920,height:1080,objectFit:'cover'}}/>;
 switch(sid){
  case 'S01':return <OpeningV4 t={t}/>;
  case 'S03':return <R.Questions t={t}/>;
  case 'S04':return <R.Definition t={t}/>;
  case 'S06':return <R.Mapping t={t}/>;
  case 'S07':return <R.Programmer t={t}/>;
  case 'S08':return <R.Codex t={t}/>;
  case 'S09':return <R.Prerequisites t={t}/>;
  case 'S10':return <R.Website t={t}/>;
  case 'S11':return <R.UseCases t={t}/>;
  case 'S15':return <R.Organize t={t}/>;
  case 'S16':return <R.Capabilities t={t}/>;
  case 'S17':return <R.Search t={t}/>;
  case 'S24':return <R.Test t={t}/>;
  case 'S25':return <R.Concepts t={t}/>;
  case 'S26':return <R.Closing t={t}/>;
  default:return null;
 }
}
const ids=['S01','S02','S03','S04','S05','S06','S07','S08','S09','S10','S11','S12','S15','S16','S17','S18','S24','S25','S26'];

