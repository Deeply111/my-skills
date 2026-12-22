// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
import React,{useEffect,useState} from 'react';
import {AbsoluteFill,Composition,registerRoot,useCurrentFrame,delayRender,continueRender,cancelRender,Img,staticFile} from 'remotion';
import data from './data.json';
import {QuestionsV10} from './RequestedScenes';
import {SmileySubtitle} from './SmileySubtitle';
let fonts:Promise<unknown>|undefined;
export function S03CasesScene(){
  const frame=useCurrentFrame(),t=frame/60;
  const [handle]=useState(()=>delayRender('Load preserved MiSans fonts'));
  useEffect(()=>{fonts??=Promise.all([['MiSans-Medium.otf','500'],['MiSans-Semibold.otf','600'],['MiSans-Heavy.otf','900'],['MiSans-Bold.otf','700']].map(async([f,w])=>{const font=new FontFace('MiSans',`url(${staticFile('fonts/'+f)})`,{weight:w});await font.load();document.fonts.add(font)}));fonts.then(()=>continueRender(handle)).catch(cancelRender)},[handle]);
  return <AbsoluteFill>
    <QuestionsV10 t={t}/>
    <Img src={staticFile('cases/assets/brand-dark-cropped.png')} style={{position:'absolute',left:1554.5,top:41,width:335,height:75,zIndex:500}}/>
    <SmileySubtitle cues={data.subtitles.cues} timeSeconds={data.page.startFrame/60+t}/>
  </AbsoluteFill>;
}

