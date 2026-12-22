// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
import React from 'react';
import {AbsoluteFill,Easing,interpolate,Sequence,staticFile} from 'remotion';
import {FullscreenVideoWindow} from './FullscreenVideoWindow';
type Clip={width:number;titleSize:number;labelSize:number;label:string;title:string};
const layer:React.CSSProperties={position:'absolute'};
const curve=Easing.bezier(0.65,0,0.2,1);
const phase=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{easing:curve,extrapolateLeft:'clamp',extrapolateRight:'clamp'});
const titleStyle:React.CSSProperties={fontFamily:'MiSans',fontSynthesis:'none',fontWeight:600,whiteSpace:'nowrap',lineHeight:1.15,letterSpacing:0};
const labelStyle:React.CSSProperties={fontFamily:'MiSans',fontSynthesis:'none',fontWeight:500,whiteSpace:'nowrap',lineHeight:1.15,letterSpacing:0};
const Title:React.FC<{text:string}>=({text})=><>{text.split(/([A-Za-z]+)/).map((part,i)=><span key={i} style={{fontWeight:/[A-Za-z]/.test(part)?600:700,letterSpacing:/[\u4e00-\u9fff]/.test(part)?'0.012em':0}}>{part}</span>)}</>;
export const ChapterReveal:React.FC<{clip:Clip;f:number}>=({clip,f})=>{
 const open=phase(f,3,30);const travel=phase(f,36,68);const top=482;const h=clip.titleSize*1.15;
 const badgeWidth=clip.labelSize*3.4+24;const badgeHeight=clip.labelSize*1.15+12;
 const barWidth=clip.width+(badgeWidth-clip.width)*travel;
 const barHeight=h*open+(badgeHeight-h)*travel;
 const barTop=top+h*(1-open)+(344-top)*travel;
 const barLeft=(1920-barWidth)/2;
 const text= <><div style={{...layer,left:0,top:350,width:1920,textAlign:'center',...labelStyle,fontSize:clip.labelSize}}>{clip.label}</div>
 <div style={{...layer,left:(1920-clip.width)/2,top,width:clip.width,height:h,clipPath:`inset(${100*(1-open)}% 0 0 0)`,...titleStyle,fontSize:clip.titleSize,textAlign:'center'}}><Title text={clip.title}/></div></>;
 return <><div style={{color:'#fff'}}>{text}</div>
 <div style={{...layer,left:barLeft,top:barTop,width:barWidth,height:barHeight,background:'#e6e6e6',overflow:'hidden'}}>
 <div style={{...layer,left:-barLeft,top:-barTop,width:1920,height:1080,color:'#000'}}>{text}</div>
 </div></>;
};

export function WebsiteV6({t}:{t:number}){
 const frame=Math.round(t*60);
 const handoff=phase(frame,201,223);
 return <AbsoluteFill style={{background:frame<201?'black':'white'}}>
  
  <Sequence from={201}><div style={{position:'absolute',inset:0,transform:`scale(${.97+.03*handoff})`,transformOrigin:'50% 50%'}}><FullscreenVideoWindow src={staticFile('early/assets/doubao-generation.mp4')} videoProps={{startFrom:132,muted:true}}/></div></Sequence>
  {frame<223&&<AbsoluteFill style={{background:'black',opacity:1-handoff}}><ChapterReveal f={Math.min(119,frame)} clip={{width:1460,titleSize:136,labelSize:82,label:'Part.02',title:'什么时候会用到 API'}}/></AbsoluteFill>}
 </AbsoluteFill>;
}
