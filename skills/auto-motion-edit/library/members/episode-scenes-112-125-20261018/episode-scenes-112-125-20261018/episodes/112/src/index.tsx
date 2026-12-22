// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
import React,{useEffect,useState} from 'react';
import {AbsoluteFill,Composition,registerRoot,Img,staticFile,Freeze,useCurrentFrame,useVideoConfig,delayRender,continueRender,cancelRender} from 'remotion';
import data from '../scene-data.json';
import {S03CasesScene} from './cases/index';
import {EpisodeContent as EarlyContent} from './early/index';
import {Scene as MiddleScene} from './middle/index';
import {RecordingV7} from './middle/RecordingScene';
import {Scene as EnvScene} from './env/index';
import {Scene as MediaScene} from './media/index';
import {SmileySubtitle} from './middle/SmileySubtitle';
import middleData from './middle/data.json';
import {LatestScene} from './latest/index';
import {Insert109} from './Insert109';
import {S13SummaryContent} from './S13StepSummary107';
import {DirectedScene} from './NarrationScenes';
const smooth=(f:number,a:number,b:number)=>{const p=Math.max(0,Math.min(1,(f-a)/(b-a)));return p*p*(3-2*p)};
let fonts:Promise<unknown>|undefined;
function S09(){const f=useCurrentFrame(),t=f/60;const page=data.pages.find(p=>p.stableId==='S09')!;return <AbsoluteFill style={{background:'white'}}><EarlyContent sid="S09" t={t}/>{f<16&&<div style={{position:'absolute',inset:0,opacity:1-smooth(f,0,16)}}><Freeze frame={670}><EarlyContent sid="S08" t={670/60}/></Freeze></div>}<Img src={staticFile('early/assets/fredtalk-ai-corner.png')} style={{position:'absolute',left:1549.5,top:36,width:345.5,height:85,zIndex:500}}/><SmileySubtitle cues={middleData.subtitles.cues} timeSeconds={page.startFrame/60+t}/></AbsoluteFill>}
function S04(){const f=useCurrentFrame(),t=f/60;const page=data.pages.find(p=>p.stableId==='S04')!;return <AbsoluteFill style={{background:'white'}}><EarlyContent sid="S04" t={t}/>{f<16&&<div style={{position:'absolute',inset:0,opacity:1-smooth(f,0,16)}}><Freeze frame={361}><Insert109/></Freeze></div>}<Img src={staticFile('early/assets/fredtalk-ai-corner.png')} style={{position:'absolute',left:1549.5,top:36,width:345.5,height:85,zIndex:500}}/><SmileySubtitle cues={middleData.subtitles.cues} timeSeconds={page.startFrame/60+t}/></AbsoluteFill>}
function S13(){const f=useCurrentFrame(),t=f/60;const page=data.pages.find(p=>p.stableId==='S13')!;return <AbsoluteFill style={{background:'white'}}><S13SummaryContent t={t}/><SmileySubtitle cues={middleData.subtitles.cues} timeSeconds={page.startFrame/60+t}/></AbsoluteFill>}
export function Scene({sid}:{sid:string}){
 const {width}=useVideoConfig();const [handle]=useState(()=>delayRender('Exact project fonts'));
 useEffect(()=>{fonts??=Promise.all([['MiSans-Medium.otf','500'],['MiSans-Semibold.otf','600'],['MiSans-Heavy.otf','900'],['MiSans-Bold.otf','700'],['RuiZi.ttf','700']].map(async([file,weight])=>{const font=new FontFace(file==='RuiZi.ttf'?'RuiZi':'MiSans',`url(${staticFile('fonts/'+file)})`,{weight});await font.load();document.fonts.add(font)}));fonts.then(()=>continueRender(handle)).catch(cancelRender)},[handle]);
 return <AbsoluteFill style={{background:'white'}}><div style={{position:'absolute',left:0,top:0,width:1920,height:1080,transform:`scale(${width/1920})`,transformOrigin:'0 0',overflow:'hidden'}}>{['S11','S14','S15','S16','S19','S25','S26'].includes(sid)?<DirectedScene sid={sid}/>:sid==='INSERT109'?<Insert109/>:sid==='S04'?<S04/>:['S11','S21','S23','S25','S26'].includes(sid)?<LatestScene sid={sid}/>:sid==='S03'?<S03CasesScene/>:sid==='S09'?<S09/>:sid==='S13'?<S13/>:['S12','S18'].includes(sid)?<MediaScene sid={sid}/>:['S19','S20'].includes(sid)?<EnvScene sid={sid}/>:<MiddleScene sid={sid}/>}</div></AbsoluteFill>;
}
registerRoot(()=> <>{data.pages.map(p=><Composition key={p.stableId} id={p.stableId} component={Scene} defaultProps={{sid:p.stableId}} durationInFrames={p.durationInFrames} fps={60} width={3840} height={2160}/>)}</>);
