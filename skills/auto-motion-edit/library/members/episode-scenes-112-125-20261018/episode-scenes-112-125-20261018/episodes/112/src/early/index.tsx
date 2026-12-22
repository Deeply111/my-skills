// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
import React,{useEffect,useState} from 'react';
import {AbsoluteFill,Composition,registerRoot,useCurrentFrame,useVideoConfig,delayRender,continueRender,cancelRender,Img,staticFile,OffthreadVideo,Sequence,Freeze} from 'remotion';
import data from './data.json';
import flash from './flash-data.json';
import media from './media-data.json';
import {SmileySubtitle} from './SmileySubtitle';
import {OpeningV4} from './OpeningV4';
import {Prerequisites} from './RevisedScenes';
import {QuestionsV6,DefinitionV6,MappingV6,ManualV6,AgentV6} from './RequestedScenes';
import {WebsiteV6} from './WebsiteScene';
const pages=data.pages;
let fonts:Promise<unknown>|undefined;
const smooth=(f:number,a:number,b:number)=>{const p=Math.max(0,Math.min(1,(f-a)/(b-a)));return p*p*(3-2*p)};
export function EpisodeContent({sid,t}:{sid:string;t:number}){
 const clip=(media as Record<string,{src:string;playbackRate:number}>)[sid];
 if(clip)return <OffthreadVideo src={staticFile(clip.src)} playbackRate={clip.playbackRate} muted style={{position:'absolute',inset:0,width:1920,height:1080,objectFit:'cover'}}/>;
 switch(sid){case 'S01':return <OpeningV4 t={t}/>;case 'S03':return <QuestionsV6 t={t}/>;case 'S04':return <DefinitionV6 t={t}/>;case 'S06':return <MappingV6 t={t}/>;case 'S07':return <ManualV6 t={t}/>;case 'S08':return <AgentV6 t={t}/>;case 'S09':return <Prerequisites t={t}/>;case 'S10':return <WebsiteV6 t={t}/>;default:return null;}
}
export function Scene({sid}:{sid:string}){
 const frame=useCurrentFrame(),t=frame/60,{width}=useVideoConfig(),page=pages.find(p=>p.stableId===sid)!;
 const [handle]=useState(()=>delayRender('Load exact project MiSans fonts'));
 useEffect(()=>{fonts??=Promise.all([['MiSans-Medium.otf','500'],['MiSans-Semibold.otf','600'],['MiSans-Heavy.otf','900'],['MiSans-Bold.otf','700']].map(async([f,w])=>{const font=new FontFace('MiSans',`url(${staticFile('fonts/'+f)})`,{weight:w});await font.load();document.fonts.add(font)}));fonts.then(()=>continueRender(handle)).catch(cancelRender)},[handle]);
 const previous=pages[pages.findIndex(p=>p.stableId===sid)-1];
 const blend=['S02','S04','S05','S06','S07','S09','S10'].includes(sid)&&frame<16;
 let dark=sid==='S02'||sid==='S05'||sid==='S03'||(sid==='S10'&&frame<223);
 if(sid==='S01'&&t>=2.05&&t<3.65){let n=0;const a=flash.pages.find(p=>{n+=p.durationInFrames;return Math.floor((t-2.05)*30)<n});dark=Boolean(a?.darkCorner);}
 const showBrand=sid!=='S10'||frame<223;
 return <AbsoluteFill style={{background:'white'}}><div style={{position:'absolute',width:1920,height:1080,left:0,top:0,transform:`scale(${width/1920})`,transformOrigin:'0 0',overflow:'hidden'}}>
  <EpisodeContent sid={sid} t={t}/>
  {blend&&previous&&<div style={{position:'absolute',inset:0,opacity:1-smooth(frame,0,16),pointerEvents:'none'}}><Freeze frame={previous.durationInFrames-1}><EpisodeContent sid={previous.stableId} t={(previous.durationInFrames-1)/60}/></Freeze></div>}
  {showBrand&&<Img src={staticFile(dark?'early/assets/brand-dark-cropped.png':'early/assets/fredtalk-ai-corner.png')} style={{position:'absolute',left:dark?1554.5:1549.5,top:dark?41:36,width:dark?335:345.5,height:dark?75:85,zIndex:500,opacity:sid==='S10'?1-smooth(frame,201,223):1}}/>}
  <SmileySubtitle cues={data.subtitles.cues} timeSeconds={page.startFrame/60+t}/>
 </div></AbsoluteFill>;
}
export function Film(){return <AbsoluteFill>{pages.map(p=><Sequence key={p.stableId} from={p.startFrame} durationInFrames={p.durationInFrames}><Scene sid={p.stableId}/></Sequence>)}</AbsoluteFill>}

