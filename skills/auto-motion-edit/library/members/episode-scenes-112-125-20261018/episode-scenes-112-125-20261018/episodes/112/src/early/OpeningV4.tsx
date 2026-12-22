// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
import React from 'react';
import {AbsoluteFill,Img,interpolate,staticFile} from 'remotion';
import {APIFlash,q} from './AdaptedScenes';
import x003 from './x003-cues.json';

const ink='#191b1e',purple='#a477f4';
const shadow='0 14px 28px #00000020, 0 3px 6px #0000000b';
const xy=(x:number,y:number,w:number,h:number):React.CSSProperties=>({position:'absolute',left:x,top:y,width:w,height:h});
const cue=(f:number,points:number[][],column=1)=>interpolate(f,points.map(p=>p[0]),points.map(p=>p[column]),{extrapolateLeft:'clamp',extrapolateRight:'clamp'});

// X003's measured two-stage shell: point -> circle -> wide capsule.
// Native first phrase is retimed to the opening sentence. No second phrase is used.
export function VibeCapsule({t}:{t:number}){
 const f=Math.min(96,t*80),word='Vibe Coding';
 const x=cue(f,x003.shell,1)*1.5,y=cue(f,x003.shell,2)*1.5;
 const w=cue(f,x003.shell,3)*1.5,h=cue(f,x003.shell,4)*1.5;
 return <AbsoluteFill style={{background:'white',fontFamily:'MiSans'}}>
  <div style={{...xy(x,y,w,h),borderRadius:cue(f,x003.radius),background:'black',boxShadow:'35px 18px 20px #0005'}}/>
  <div style={{...xy(340,357,1240,366),display:'flex',alignItems:'center',justifyContent:'center',fontSize:158,fontWeight:900,lineHeight:1,color:'#D6BEFF',whiteSpace:'nowrap',letterSpacing:-3}}>
   {Array.from(word).map((c,i)=><span key={i} style={{opacity:q(f,x003.letterStarts[Math.min(6,Math.floor(i*7/word.length))],x003.letterStarts[Math.min(6,Math.floor(i*7/word.length))]+7)}}>{c===' '?'\u00a0':c}</span>)}
  </div>
 </AbsoluteFill>;
}

function Capsule({x,y,w,h,label,style={}}:{x:number;y:number;w:number;h:number;label:React.ReactNode;style?:React.CSSProperties}){
 return <div style={{...xy(x,y,w,h),display:'grid',placeItems:'center',background:'linear-gradient(150deg,#232629,#101113)',borderRadius:h/2,boxShadow:shadow,fontSize:72,fontWeight:900,color:'white',...style}}>{label}</div>;
}
function Badge({label,x,y}:{label:string;x:number;y:number}){
 return <div style={{...xy(x,y,210,72),borderRadius:40,background:'linear-gradient(135deg,#b492ff,#8857ed)',border:'3px solid #d8c4ff',boxSizing:'border-box',boxShadow:'0 3px 10px #7040b533',display:'grid',placeItems:'center',color:'white',fontSize:43,fontWeight:900,zIndex:3}}>{label}</div>;
}
function Runner({phase,color='#08090a'}:{phase:number;color?:string}){
 const swing=Math.sin(phase)*26,library=Math.cos(phase*2)*3;
 return <svg width="100%" height="100%" viewBox="0 0 170 170">
  <g transform={`translate(0 ${library})`} stroke={color} strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round">
   <circle cx="96" cy="30" r="13" fill={color} stroke="none"/>
   <path d="m93 52-14 43" strokeWidth="18"/>
   <path d={`M90 58 66 ${67+swing*.4} 48 ${84+swing*.6} M91 58 108 ${75-swing*.4} 130 ${69-swing*.6}`}/>
   <path d={`M79 94 104 ${110+swing*.4} 126 ${143-swing*.8} M78 94 60 ${118-swing*.3} 39 ${145+swing*.4}`}/>
  </g>
 </svg>;
}
function ServiceWindow(){return <div style={{...xy(640,178,640,250),background:'white',borderRadius:26,boxShadow:shadow,overflow:'hidden'}}>
 <div style={{height:55,background:ink,display:'flex',alignItems:'center',gap:14,paddingLeft:27}}>{[purple,'#aaa','#666'].map((c,i)=><span key={i} style={{width:12,height:12,borderRadius:12,background:c}}/>)}</div>
 <div style={{...xy(33,93,385,111),background:'#f0f0f3',borderRadius:20,padding:'27px 30px',boxSizing:'border-box'}}><div style={{height:17,width:280,borderRadius:12,background:'#93949e'}}/><div style={{height:17,width:173,borderRadius:12,marginTop:20,background:'#93949e'}}/></div>
 <div style={{...xy(470,106,110,100),background:'linear-gradient(140deg,#be91ff,#9564ed)',borderRadius:18,display:'grid',placeItems:'center'}}><svg width="47" height="47" viewBox="0 0 47 47"><path d="m9 2 35 22L9 45Z" fill="white"/></svg></div>
 </div>}
function CapabilityIcon({x,kind,t,active}:{x:number;kind:'image'|'video';t:number;active:number}){
 const video=kind==='video',phase=(t-9.65)*Math.PI*4,moving=video?q(t,9.6,9.9):0;
 return <div style={{...xy(x,585,320,255),background:ink,borderRadius:27,boxShadow:shadow,opacity:.27+.73*active}}>
  {video?<><svg style={{position:'absolute',inset:0}} width="320" height="255" viewBox="0 0 320 255">
    <rect x="51" y="41" width="218" height="174" rx="8" stroke="white" strokeWidth="12" fill="none"/>
    {[56,96,136,176].map(y=><React.Fragment key={y}><rect x="56" y={y} width="21" height="25" fill="white"/><rect x="243" y={y} width="21" height="25" fill="white"/></React.Fragment>)}
    <path d="m126 81 75 45-75 47Z" fill="white" opacity={1-moving}/>
   </svg><div style={{...xy(89,42,146,172),opacity:moving}}><Runner phase={phase} color="white"/></div>
   <div style={{...xy(90,218,145,7),borderRadius:7,background:'#4e5055',opacity:moving}}><div style={{height:7,borderRadius:7,width:145*q(t,9.6,10.9),background:'#c7a3ff'}}/></div>
   </>:<svg width="320" height="255" viewBox="0 0 320 255"><circle cx="205" cy="68" r="22" fill="white"/><path d="m49 205 71-101 63 87 39-58 50 72Z" fill="white"/></svg>}
 </div>;
}
function ConnectedKey({t}:{t:number}){
 const join=q(t,8.28,8.75),active=q(t,9.02,9.38),keyReturn=q(t,7.82,8.16);
 const w=440+520*keyReturn*(1-join),h=155+183*keyReturn*(1-join)-20*join;
 const x=185+(960-w/2-185)*keyReturn,y=437-90*keyReturn*(1-join)+208*join;
 const burst=q(t,7.98,8.14)*(1-q(t,8.34,8.58));
 const burstSpread=.88+.12*q(t,7.98,8.14);
 return <AbsoluteFill style={{background:'white',fontFamily:'MiSans',color:ink}}>
  <div style={{position:'absolute',inset:0,transform:`scale(${1+.2*join})`,transformOrigin:'960px 500px'}}>
  <div style={{opacity:join,transform:`translateY(${(1-join)*-24}px)`}}><ServiceWindow/></div>
  <svg style={{position:'absolute',inset:0,width:1920,height:1080}} viewBox="0 0 1920 1080">
   <defs><marker id="api-cap-arrow" markerWidth="5" markerHeight="5" refX="4.2" refY="2.5" orient="auto"><path d="m0 0 5 2.5L0 5Z" fill={ink}/></marker></defs>
   <g opacity={join} stroke={ink} strokeWidth="6" fill="none" strokeLinecap="round"><path d="M960 428v209"/>
    <path d="M640 333 C480 333 470 438 470 560" strokeDasharray="14 16" markerEnd="url(#api-cap-arrow)"/>
    <path d="M1280 333 C1440 333 1460 438 1460 560" strokeDasharray="14 16" markerEnd="url(#api-cap-arrow)"/>
   </g>
   {/* Six outward rays measured against Fred's capsule reference, attached to its moving center. */}
   <g opacity={burst} transform={`translate(${x+w/2} ${y+h/2}) scale(${w/960*burstSpread} ${h/338*burstSpread})`} stroke="#b486fa" strokeWidth="44" strokeLinecap="round">
    {[[-634,-225,-550,-145],[-728,-8,-620,-8],[-634,225,-550,145],[634,-225,550,-145],[728,-8,620,-8],[634,225,550,145]].map(([x1,y1,x2,y2],i)=><line key={i} x1={x1} y1={y1} x2={x2} y2={y2}/>)}
   </g>
  </svg>
  <Capsule x={x} y={y} w={w} h={h} label={<div style={{display:"flex",justifyContent:"center",alignItems:"center"}}><span>API</span><span style={{display:"block",maxWidth:`${2.5*q(t,7.82,8.04)}em`,opacity:q(t,7.82,8.04),overflow:"hidden",whiteSpace:"nowrap"}}> Key</span></div>} style={{fontSize:72+82*keyReturn*(1-join)+10*join}}/>
  <div style={{opacity:join}}><CapabilityIcon x={310} kind="image" t={t} active={active}/><CapabilityIcon x={1300} kind="video" t={t} active={active}/></div>
  <div style={{opacity:active,transform:`translateY(${(1-active)*15}px)`}}><Badge label="生图" x={365} y={539}/><Badge label="生视频" x={1355} y={539}/></div>
  </div>
 </AbsoluteFill>;
}
export function OpeningV4({t}:{t:number}){
 if(t<2.05)return <VibeCapsule t={t}/>;
 if(t<3.65)return <APIFlash t={t-2.05}/>;
 if(t>=7.82)return <ConnectedKey t={t}/>;
 const apiEnter=q(t,3.65,4.02),service=q(t,6.05,6.5),leaveService=q(t,7.65,7.82),keyMove=q(t,5.9,6.4);
 return <AbsoluteFill style={{background:'white',fontFamily:'MiSans',color:ink,overflow:'hidden'}}>
  {t<3.95&&<div style={{position:'absolute',inset:0,opacity:1-q(t,3.65,3.95)}}><APIFlash t={1.599}/></div>}
  <Capsule x={740-555*keyMove} y={437} w={440} h={155} label="API" style={{opacity:apiEnter,transform:`translateX(${(1-apiEnter)*-50}px)`}}/>
  <div style={{opacity:service*(1-leaveService)}}>
   <svg style={{...xy(655,485,290,55)}} viewBox="0 0 290 55"><path d="M0 27h270m-20-17 20 17-20 17" fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/></svg>
   <div style={{...xy(990,385,690,260),background:'#fff',boxShadow:shadow,borderRadius:28,display:'grid',placeItems:'center'}}><Img src={staticFile('early/assets/deepseek.svg')} style={{width:540,height:150,objectFit:'contain'}}/></div>
  </div>
 </AbsoluteFill>;
}
