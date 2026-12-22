// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
import React,{useEffect,useState} from 'react';
import {AbsoluteFill,Composition,registerRoot,useCurrentFrame,delayRender,continueRender,cancelRender,Img,staticFile} from 'remotion';
import data from './data.json';
import {SmileySubtitle} from './SmileySubtitle';
import {WorkGridV7,VoiceProductV7,OrganizeProductV7} from './GridScenes';
import {CapabilitiesV8} from './CapabilitiesScene';
import {ServiceV8} from './ServiceScene';
let fonts:Promise<unknown>|undefined;
export function Scene({sid}:{sid:string}){
 const frame=useCurrentFrame(),t=frame/60,page=data.pages.find(p=>p.stableId===sid)!;
 const [handle]=useState(()=>delayRender('Load project MiSans'));
 useEffect(()=>{fonts??=Promise.all([['MiSans-Medium.otf','500'],['MiSans-Semibold.otf','600'],['MiSans-Heavy.otf','900'],['MiSans-Bold.otf','700']].map(async([f,w])=>{const font=new FontFace('MiSans',`url(${staticFile('fonts/'+f)})`,{weight:w});await font.load();document.fonts.add(font)}));fonts.then(()=>continueRender(handle)).catch(cancelRender)},[handle]);
 const dark=sid==='S17';const showBrand=sid!=='S17'||t<184/60;
 return <AbsoluteFill style={{background:'white'}}><EpisodeContent sid={sid} t={t}/>{showBrand&&<Img src={staticFile(dark?'middle/assets/brand-dark-cropped.png':'middle/assets/fredtalk-ai-corner.png')} style={{position:'absolute',left:dark?1554.5:1549.5,top:dark?41:36,width:dark?335:345.5,height:dark?75:85,zIndex:500}}/>}<SmileySubtitle cues={data.subtitles.cues} timeSeconds={page.startFrame/60+t}/></AbsoluteFill>;
}
export function EpisodeContent({sid,t}:{sid:string;t:number}){
 switch(sid){case 'S11':return <WorkGridV7 t={t}/>;case 'S16':return <CapabilitiesV8 t={t}/>;case 'S17':return <ServiceV8 t={t}/>;case 'S14':return <VoiceProductV7 t={t}/>;case 'S15':return <OrganizeProductV7 t={t}/>;default:return null;}
}

