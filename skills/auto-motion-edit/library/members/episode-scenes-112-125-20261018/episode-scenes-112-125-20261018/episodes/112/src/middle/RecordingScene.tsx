// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
import React from 'react';
import {AbsoluteFill,Freeze,interpolate,staticFile} from 'remotion';
import {FullscreenVideoWindow} from './FullscreenVideoWindow';
import {box,smooth} from './GridScenes';
import x003 from './x003-cues.json';
const cue=(f:number,points:number[][],col=1)=>interpolate(f,points.map(v=>v[0]),points.map(v=>v[col]),{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
export function sourceFrame(t:number){if(t<1.7)return 18+Math.floor(t*60);if(t<2)return 120;if(t<4.2)return 120;if(t<7.9)return Math.floor((t-4.2+2)*60);if(t<9)return 342;if(t<11.8)return Math.min(509,Math.floor((t-9+5.7)*60));return 509;}
// X003 point -> circle -> wide capsule and original first-phrase letter entry cues.
export function CompletionCapsuleV7({t}:{t:number}){
 const f=Math.min(96,Math.max(0,t*80)),word='Codex自动完成';
 return <><div style={{...box(cue(f,x003.shell,1)*1.5,cue(f,x003.shell,2)*1.5,cue(f,x003.shell,3)*1.5,cue(f,x003.shell,4)*1.5),borderRadius:cue(f,x003.radius),background:'black',boxShadow:'35px 18px 20px #0005'}}/>
 <div style={{...box(300,357,1320,366),display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'MiSans',fontSize:143,fontWeight:900,lineHeight:1,color:'#D6BEFF',whiteSpace:'nowrap',letterSpacing:-2}}>{Array.from(word).map((c,i)=><span key={i} style={{visibility:f>=x003.letterStarts[Math.min(6,Math.floor(i*7/word.length))]?'visible':'hidden'}}>{c}</span>)}</div></>;
}
export function RecordingV7({t,completionParking=0}:{t:number;completionParking?:number}){const overlay=smooth(t,12.15,12.65);return <AbsoluteFill style={{background:'white'}}><div style={{position:'absolute',inset:0,filter:`blur(${overlay*8}px)`}}><Freeze frame={sourceFrame(t)}><FullscreenVideoWindow src={staticFile('middle/assets/s13-recording.mp4')} frameSrc={staticFile(`source-frames-r4/S13/${String(sourceFrame(t)).padStart(6,'0')}.png`)} videoProps={{muted:true}}/></Freeze></div><AbsoluteFill style={{background:'black',opacity:overlay*.58}}/>{t>=12.2&&<div style={{position:'absolute',inset:0,transform:`translateY(${-282*completionParking}px) scale(${1-.5*completionParking})`,transformOrigin:'960px 540px'}}><CompletionCapsuleV7 t={t-12.2}/></div>}</AbsoluteFill>}
