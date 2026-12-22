// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
import React from 'react';
import {AbsoluteFill,Freeze,Img,staticFile,useCurrentFrame,interpolateColors} from 'remotion';
import data from '../scene-data.json';
import {EpisodeContent as EarlyContent} from './early/index';
import {box,smooth,Icon,Lines,Dark,Label,DocRow,Wave,RawText,Tasks,Model} from './middle/GridScenes';
import {CapabilityIcon,ApiCard,MapResult,WeatherRows} from './middle/CapabilitiesScene';
import {Window as EnvWindow,FileIcon} from './env/index';
import {Window as SummaryWindow,App,Service,Api,Tree} from './latest/SummaryScenes';
import {SmileySubtitle} from './middle/SmileySubtitle';

const INK='#101214',P='#853cff',PALE='#f1ebff',SHADOW='0 17px 30px #00000016,0 3px 8px #00000008';
const mix=(a:number,b:number,p:number)=>a+(b-a)*p;
type Bounds={x:number;y:number;w:number;h:number};
const blend=(a:Bounds,b:Bounds,p:number):Bounds=>({x:mix(a.x,b.x,p),y:mix(a.y,b.y,p),w:mix(a.w,b.w,p),h:mix(a.h,b.h,p)});
const Stage=({children}:{children:React.ReactNode})=><AbsoluteFill style={{background:'white',fontFamily:'MiSans',fontWeight:900,color:INK}}>{children}</AbsoluteFill>;

// Paths describe a real request or response, rather than separating storyboard pages.
function Connection({d,progress=1,opacity=1,color=P,id='request'}:{d:string;progress?:number;opacity?:number;color?:string;id?:string}){
 if(progress<=0 || opacity<=0) return null;
 return <svg style={{position:'absolute',inset:0,width:1920,height:1080,pointerEvents:'none',opacity}}>
  <defs><marker id={id} markerWidth="3" markerHeight="3" refX="2.8" refY="1.5" orient="auto"><path d="M0 0 3 1.5 0 3Z" fill={color}/></marker></defs>
  <path d={d} fill="none" stroke={color} strokeWidth="5" strokeLinecap="butt" pathLength="1" strokeDasharray="1" strokeDashoffset={1-progress} markerEnd={progress>.98?`url(#${id})`:undefined}/>
 </svg>;
}
function Travel({x1,y1,x2,y2,p,opacity=1}:{x1:number;y1:number;x2:number;y2:number;p:number;opacity?:number}){
 return <div style={{...box(mix(x1,x2,p)-9,mix(y1,y2,p)-9,18,18),borderRadius:20,background:P,opacity:opacity*Math.sin(Math.PI*p)}}/>;
}

export function WorkContinuous({t}:{t:number}){
 const entry=smooth(t,0,.45),focus=smooth(t,7.05,7.48),api=smooth(t,4.85,5.18);
 const request=blend({x:660,y:300,w:660,h:165},{x:120,y:220,w:590,h:165},focus);
 const engine=blend({x:1470,y:410,w:320,h:250},{x:825,y:410,w:400,h:270},focus);
 return <Stage>
  {t<.5&&<div style={{opacity:1-entry,transform:`scale(${1-.04*entry})`}}><Freeze frame={678}><EarlyContent sid="S10" t={678/60}/></Freeze></div>}
  <div style={{opacity:entry*(1-focus)}}><Dark x={120} y={340} w={430} h={390} title="你的任务" chrome/></div>
  <div style={{opacity:entry}}><Label {...request} title={focus<.5?'自动完成工作':'重复工作'} dark={focus>.5}/></div>
  <div style={{opacity:smooth(t,2.65,2.98)*(1-focus)}}><Label x={660} y={605} w={660} h={165} title="开发自己的工具" kind="code"/></div>
  <div style={{opacity:api}}><Dark {...engine} title="API" progress={.25+.75*smooth(t,8.8,9.3)}/></div>
  <Connection id="work-branch" d="M1345 382 H1380 Q1400 382 1400 402 V470 Q1400 490 1420 490 H1445" progress={api} opacity={1-focus}/>
  <Connection id="tool-branch" d="M1345 687 H1380 Q1400 687 1400 667 V600 Q1400 580 1420 580 H1445" progress={api} opacity={1-focus}/>
  {[0,1,2].map(i=><div key={i} style={{opacity:focus,transform:`translateY(${(1-focus)*18}px)`}}><DocRow x={120} y={415+i*160} w={590} h={155} n={i+1}/></div>)}
  <Connection id="work-batch" d="M735 545 H800" progress={focus}/>
  {[0,1,2].map(i=><div key={i} style={{opacity:smooth(t,9.25+i*.28,9.55+i*.28)}}><DocRow x={1360} y={315+i*170} w={430} h={155} check/></div>)}
  <Connection id="work-output" d="M1250 545 H1335" progress={smooth(t,8.85,9.15)}/>
 </Stage>;
}

// Replace RAW, VoiceText and ProductContinuous in NarrationScenes.tsx.
// Uses its existing React, Stage, box, blend, mix, smooth, Icon, Wave, INK, P, PALE, SHADOW.
const RAW='明天要写稿，还得做封面。\n哦对了，\n上期资料也没有整理。';
function VoiceText({t}:{t:number}){
 const a='明天要写稿，还得做封面。',b='\n哦对了，\n上期资料也没有整理。';
 const n1=Math.floor(a.length*smooth(t,12.45,14.45));
 const n2=Math.floor(b.length*smooth(t,14.82,16.65));
 return <div style={{...box(28,137,629,282),border:'3px solid #dbe0ed',borderRadius:22,background:'white',padding:'24px 29px',boxSizing:'border-box',fontSize:40,fontWeight:600,lineHeight:1.45,whiteSpace:'pre-wrap'}}>{a.slice(0,n1)+b.slice(0,n2)}<span style={{color:P,opacity:t>=12.45&&t<16.7?1:0}}>|</span></div>;
}
function ProductLink({x1,x2,y,p,reverse=false}:{x1:number;x2:number;y:number;p:number;reverse?:boolean}){
 // No round-cap path at zero length, and no marker detached from its line.
 if(p<=0)return null;
 const end=mix(x1,x2,p),dir=reverse?-1:1;
 return <svg style={{position:'absolute',inset:0,width:1920,height:1080,pointerEvents:'none'}}><path d={`M${x1} ${y}H${end}`} fill="none" stroke={P} strokeWidth={5} strokeLinecap="butt"/>{p>.98&&<path d={`M${end-dir*11} ${y-8}L${end} ${y}L${end-dir*11} ${y+8}`} fill="none" stroke={P} strokeWidth={5} strokeLinejoin="round"/>}</svg>;
}
// Source design: approved FredTalk voice/feature slots + original grid input/model/result.
// S14 and S15 share the same 1844-frame clock and persistent app.
export function ProductContinuous({t}:{t:number}){
 const focus=smooth(t,.32,.74)*(1-smooth(t,3.15,3.57));
 const add=smooth(t,6.92,7.3),voiceFocus=smooth(t,8.9,9.25)*(1-smooth(t,12.2,12.55));
 const compact=smooth(t,9.4,9.78),transcript=smooth(t,12.3,12.65);
 const intent=smooth(t,19.63,20.02);
 const shift=smooth(t,23.53,23.95)*(1-smooth(t,29.95,30.37));
 const model=smooth(t,23.95,24.3)*(1-smooth(t,29.7,30.05));
 const prompt=smooth(t,27.28,27.63)*(1-smooth(t,29.7,30.05));
 const result=smooth(t,28.05,28.85);
 const bounds=blend({x:190,y:204,w:1540,h:652},{x:90,y:204,w:1190,h:504},shift),s=bounds.w/1540;
 const leftX=mix(41,411,focus),leftW=698;
 const slot=Math.max(1-smooth(t,.32,.74),smooth(t,3.5,3.86)),slotOpacity=(1-focus)*slot;
 return <Stage>
 <div style={{...box(bounds.x,bounds.y,bounds.w,bounds.h)}}><div style={{width:1540,height:652,transform:`scale(${s})`,transformOrigin:'0 0'}}>
  <div style={{...box(0,0,1540,652),border:'5px solid '+INK,borderRadius:29,background:'white',boxShadow:SHADOW,boxSizing:'border-box',overflow:'hidden'}}>
   <div style={{height:110,background:INK,color:'white',fontSize:61,textAlign:'center',lineHeight:'110px'}}>FredTalk<div style={{...box(23,19,100,20),display:'flex',gap:14}}>{[P,'#aaadbd','#737987'].map(c=><div key={c} style={{width:15,height:15,background:c,borderRadius:20}}/>)}</div></div>
   <div style={{...box(leftX,152,leftW,449),border:`4px ${voiceFocus>.5?'solid':'dashed'} ${voiceFocus>.5?P:'#d0d5e1'}`,borderRadius:22,background:'white',transform:`scale(${1+.025*voiceFocus})`,transformOrigin:'center'}}>
    <div style={box(32,19,73,75)}><Icon kind="robot"/></div><div style={{...box(132,29,505,80),fontSize:53}}>语音转写</div>
    <div style={{opacity:1-transcript}}>
     <div style={{position:'absolute',inset:0,transform:`translateY(${-28*compact}px) scaleY(${1-.3*compact})`,transformOrigin:'28px 143px'}}><Wave t={t} x={28} y={143} w={629}/></div>
     <div style={{...box(90,mix(354,316,compact),516,66),color:compact>.5?INK:'#969aa9',fontSize:compact>.5?39:45,fontWeight:600,textAlign:'center',opacity:1-smooth(t,12.1,12.3)}}>{compact>.5?'我说什么，就转成什么':`00:${String(Math.floor(t)%60).padStart(2,'0')}`}</div>
    </div>
    <div style={{opacity:transcript,transform:`translateY(${12*(1-transcript)}px)`}}><VoiceText t={t}/></div>
    <div style={{...box(28,419,629*smooth(t,17.05,17.42),4),background:P,opacity:1-smooth(t,18.15,18.4)}}/>
   </div>
   <div style={{...box(784,152,706,449),border:`4px dashed ${add>0?'#bfa5e9':'#d0d5e1'}`,borderRadius:22,opacity:slotOpacity,transform:`translateX(${24*(1-slot)}px)`}}>
    <div style={{...box(280,156,160,160),fontSize:129,fontWeight:500,color:'#aaaeb9',textAlign:'center',opacity:1-add}}>+</div>
    <div style={{...box(78,mix(130,20,intent),550,132),border:'3px solid '+(intent>.5?P:'#d0d5e1'),borderRadius:22,background:'white',opacity:add*(.58+.42*intent),transform:`translateY(${24*(1-add)}px)`,display:'flex',gap:24,alignItems:'center',padding:'22px 30px',boxSizing:'border-box'}}><div style={{width:70,height:80,flexShrink:0}}><Icon kind="doc"/></div><span style={{fontSize:53}}>文字整理</span></div>
    {['写稿','做封面','整理资料'].map((label,i)=>{
     const planned=smooth(t,20.1+i*.32,20.42+i*.32),done=smooth(t,28.05+i*.24,28.35+i*.24);
     return <div key={label} style={{...box(35,168+i*84,628,72),border:'3px solid '+(done>.5?'#c4acef':'#dcdff1'),borderRadius:15,background:done>.5?PALE:'white',opacity:planned,transform:`translateY(${12*(1-planned)}px)`,display:'flex',alignItems:'center',gap:24,padding:'10px 22px',boxSizing:'border-box'}}><div style={{width:44,height:44,border:'3px solid '+P,borderRadius:9,background:done>.5?P:'white',padding:5,boxSizing:'border-box'}}>{done>0&&<div style={{opacity:done,width:'100%',height:'100%'}}><Icon kind="check" color="white"/></div>}</div><span style={{fontSize:40,color:done>.5?INK:'#747985'}}>{label}</span></div>;
    })}
   </div>
  </div>
 </div></div>
 <div style={{...box(1370,306,440,245),border:'4px solid '+INK,borderRadius:28,background:INK,boxShadow:SHADOW,opacity:model,transform:`translateY(${16*(1-model)}px)`,boxSizing:'border-box'}}><div style={{...box(35,40,70,70)}}><Icon kind="link" color="white"/></div><div style={{...box(124,47,286,80),fontSize:39,color:'white',whiteSpace:'nowrap'}}>文本模型 API</div><div style={{...box(35,171,362,22),borderRadius:15,background:'#41454b',overflow:'hidden'}}><div style={{height:22,width:362*smooth(t,24.55,28.75),background:P,borderRadius:15}}/></div></div>
 <div style={{...box(1370,610,440,170),border:'3px solid #a16aff',borderRadius:25,background:'white',boxShadow:SHADOW,padding:24,boxSizing:'border-box',fontSize:35,lineHeight:1.5,opacity:prompt,transform:`translateY(${16*(1-prompt)}px)`}}>按我的提示词<br/>整理为三项任务</div>
 {shift>.99&&model>0&&<ProductLink x1={1295} x2={1350} y={430} p={smooth(t,24.3,24.6)}/>}
 {model>0&&t>=27.63&&<svg style={{position:'absolute',inset:0,width:1920,height:1080,pointerEvents:'none',opacity:model}}><path d="M1590 594V568m-8 11 8-11 8 11" fill="none" stroke={P} strokeWidth={5} strokeLinejoin="round"/></svg>}
 {shift>.99&&model>0&&<ProductLink x1={1350} x2={1295} y={510} reverse p={smooth(t,28.05,28.35)}/>}
 </Stage>;
}

function CapabilityApp({bounds,levels}:{bounds:Bounds;levels:number[]}){
 const s=bounds.w/1540;
 return <div style={{...box(bounds.x,bounds.y,bounds.w,bounds.h),border:'4px solid '+INK,borderRadius:28,boxShadow:SHADOW,background:'white',overflow:'hidden',boxSizing:'border-box'}}>
  <div style={{height:100*s,background:INK,color:'white',fontSize:64*s,textAlign:'center',lineHeight:`${100*s}px`}}>我的应用</div>
  <div style={{display:'flex',gap:28*s,padding:36*s}}>{['地图','天气','支付'].map((title,i)=><div key={title} style={{width:468*s,height:bounds.h-165*s,border:`${3*s}px dashed #d1d7e4`,borderRadius:20*s,padding:22*s,boxSizing:'border-box'}}>
   <div style={{display:'flex',alignItems:'center',gap:18*s,marginBottom:28*s}}><div style={{width:90*s,height:90*s,padding:16*s,background:PALE,borderRadius:20*s,boxSizing:'border-box'}}><CapabilityIcon kind={['map','weather','payment'][i]}/></div><span style={{fontSize:53*s,whiteSpace:'nowrap'}}>{title}</span></div>
   <div style={{position:'relative',width:416,height:360,transform:`scale(${s})`,transformOrigin:'top left'}}>
    <div style={{opacity:1-levels[i]}}><Lines x={5} y={35} w={340} n={3}/></div>
    <div style={{opacity:levels[i],transform:`translateY(${20*(1-levels[i])}px)`}}>{i===0?<MapResult/>:i===1?<WeatherRows x={0} y={0} w={414} compact/>:<><div style={{...box(158,22,104,104),borderRadius:150,background:'#19191c',padding:24,boxSizing:'border-box'}}><Icon kind="check" color="white"/></div><div style={{...box(0,144,414,60),textAlign:'center',fontSize:52}}>支付成功</div></>}</div>
   </div>
  </div>)}</div>
 </div>;
}
export function CapabilitiesContinuous({t}:{t:number}){
 const setup=smooth(t,.35,.8),conclusion=smooth(t,13.48,13.88);
 const bounds=blend({x:190,y:204,w:1540,h:652},{x:75,y:230,w:1060,h:625},setup);
 const levels=[smooth(t,3.55,3.92),smooth(t,6.1,6.47),smooth(t,11.25,11.62)];
 const serviceTimes=[1.65,1.82,5.05,8.33,10.35];
 return <Stage>
  <CapabilityApp bounds={bounds} levels={levels}/>
  {['高德地图 API','百度地图 API','天气 API','微信支付 API','支付宝 API'].map((title,i)=>{const p=smooth(t,serviceTimes[i],serviceTimes[i]+.32);return <div key={title} style={{opacity:p,transform:`translateX(${35*(1-p)}px)`}}><ApiCard x={1290} y={175+i*135} w={540} h={113} title={title} logo={['amap','baidu',undefined,'wechat','alipay'][i]} compact/></div>;})}
  {serviceTimes.map((at,i)=><Connection key={i} id={'cap-'+i} d={`M1260 ${231.5+i*135} H1160`} progress={smooth(t,at+.2,at+.52)}/>)}
  <div style={{...box(235,130,715,78),borderRadius:55,background:INK,color:'white',fontSize:47,textAlign:'center',lineHeight:'78px',opacity:conclusion,transform:`translateY(${20*(1-conclusion)}px)`}}>现成能力，不用从头开发</div>
 </Stage>;
}

export function EnvContinuous({t}:{t:number}){
 const file=smooth(t,3.08,3.44),open=smooth(t,6.18,6.6),editor=smooth(t,9.36,9.78);
 const project=blend({x:240,y:245,w:700,h:570},{x:170,y:230,w:470,h:600},open);
 const doc={x:700,y:230,w:1050,h:600};
 const token=blend({x:1040,y:570,w:650,h:110},{x:780,y:430,w:870,h:110},open);
 const text=interpolateColors(editor,[0,1],[INK,'#ffffff']);
 return <Stage>
  <EnvWindow {...project} title="项目"><div style={{...box(24,110,project.w-48,335),fontSize:34,fontWeight:600}}>
   {['src/','README.md','.env'].map(v=><div key={v} style={{height:83,display:'flex',alignItems:'center',gap:18,paddingLeft:18,borderRadius:12,background:v==='.env'?PALE:'transparent',opacity:v==='.env'?file:1,transform:v==='.env'?`translateY(${12*(1-file)}px)`:undefined}}>{v==='src/'?<span style={{fontSize:43,color:'#8a8a92'}}>▰</span>:<FileIcon/>}{v}</div>)}
  </div></EnvWindow>
  <div style={{...box(1070,380,580,100),background:P,color:'white',borderRadius:26,fontSize:48,display:'grid',placeItems:'center',opacity:1-open}}>Key 放在哪里？</div>
  <div style={{opacity:open,transform:`translateX(${20*(1-open)}px)`}}><EnvWindow {...doc} title=""><div style={{...box(0,72,doc.w,doc.h-72),background:interpolateColors(editor,[0,1],['#ffffff','#1b1b1b'])}}/>
   <div style={{...box(150,15,800,42),color:'white',fontSize:30,fontWeight:700}}><span style={{opacity:1-editor}}>.env</span><span style={{position:'absolute',left:0,opacity:editor}}>代码编辑器 · .env</span></div>
   <div style={{...box(80,340,850,70),fontSize:37,fontWeight:600,color:text,opacity:smooth(t,7.2,7.52)}}>普通文本配置文件</div>
  </EnvWindow></div>
  <div style={{...box(token.x,token.y,token.w,token.h),border:'3px solid '+interpolateColors(editor,[0,1],['#dadce5','#676376']),borderRadius:20,background:interpolateColors(editor,[0,1],['#ffffff','#29262f']),fontFamily:'monospace',fontSize:33,fontWeight:600,display:'flex',alignItems:'center',padding:'0 25px',boxSizing:'border-box',color:text}}><span style={{color:interpolateColors(editor,[0,1],[P,'#D6BEFF'])}}>API_KEY</span>=your_key_here</div>
  <div style={{...box(680,540,36,45),opacity:smooth(t,5.9,6.1)*(1-smooth(t,6.6,6.8)),transform:`translateX(${-90*(1-open)}px)`}}><svg viewBox="0 0 36 45"><path d="M3 2 30 26 19 28 25 40 18 43 12 30 3 37Z" fill={INK} stroke="white" strokeWidth="2"/></svg></div>
 </Stage>;
}

// S25 and S26 continue the same app → interface → service system, then build the tool.
// C1/C2/C3/C6/C9 from Fred's selected summary grid. Shared S25/S26 clock.
// App's sidebar, input card and result columns are adapted in-place within SummaryWindow.
// C1/C2/C3/C6/C9 from Fred's selected summary grid. Shared S25/S26 clock.
// App's sidebar, input card and result columns are adapted in-place within SummaryWindow.
function SummaryApp({bounds,demand,built}:{bounds:Bounds;demand:number;built:number}){
 const side=210,contentWidth=bounds.w-side-55;
 const resultLayout=smooth(bounds.w,1100,1480);
 const inputWidth=mix(contentWidth,(contentWidth-28)/2,resultLayout);
 const resultX=side+25+inputWidth+28;
 const resultWidth=Math.max(0,bounds.w-resultX-30);
 const showResult=resultWidth>=440&&built>0;
 return <SummaryWindow {...bounds} title="FredTalk">
  <div style={{...box(0,70,side,bounds.h-70),borderRight:'2px solid #eceef3',background:'#fafbfc',padding:'27px 16px',boxSizing:'border-box'}}>
   {['对话','文字整理','工具'].map((name,i)=><div key={name} style={{height:72,marginBottom:15,borderRadius:14,background:i===1?PALE:'transparent',color:i===1?P:'#606974',fontSize:26,whiteSpace:'nowrap',fontWeight:i===1?700:500,display:'flex',alignItems:'center',gap:17,paddingLeft:16}}><span style={{fontSize:30}}>{['⊙','⊕','▦'][i]}</span>{name}</div>)}
  </div>
  <div style={{...box(side+25,108,contentWidth,50),fontSize:36,fontWeight:700,overflow:'hidden'}}>
   <div style={{opacity:1-demand,transform:`translateY(${-18*demand}px)`}}>有什么想做的？</div>
   <div style={{position:'absolute',left:0,top:0,opacity:demand,transform:`translateY(${18*(1-demand)}px)`}}>把文字整理成任务</div>
  </div>
  <div style={{...box(side+25,183,inputWidth,260),background:'#fafbfe',border:'2px solid #e1e3e9',borderRadius:20,padding:23,boxSizing:'border-box',overflow:'hidden'}}>
   {demand<1&&<div style={{opacity:1-demand}}><Lines x={23} y={30} w={Math.max(100,inputWidth-46)} n={3}/></div>}
   <div style={{fontSize:32,lineHeight:1.55,fontWeight:500,whiteSpace:'pre-line',opacity:demand,transform:`translateY(${12*(1-demand)}px)`}}>{RAW}</div>
  </div>
  <div style={{...box(side+25,468,210,65),borderRadius:15,background:P,color:'white',fontSize:33,textAlign:'center',lineHeight:'65px',opacity:demand,transform:`scale(${1-.06*Math.sin(Math.PI*built)})`}}>整理</div>
  {showResult&&<div style={{...box(resultX,183,resultWidth,260),border:'2px solid #e1e3e9',borderRadius:20,background:'#fafbfe',padding:'14px 20px',boxSizing:'border-box',overflow:'hidden'}}>
   {['写稿','做封面','整理上期资料'].map((title,i)=>{const p=smooth(built,i*.2,i*.2+.45);return <div key={title} style={{display:'flex',gap:16,alignItems:'center',margin:'21px 0',fontSize:32,fontWeight:700,whiteSpace:'nowrap',opacity:p,transform:`translateY(${14*(1-p)}px)`}}><span style={{border:'3px solid '+P,width:26,height:26,borderRadius:5,flexShrink:0}}/>{title}</div>;})}
  </div>}
 </SummaryWindow>;
}

export function SummaryContinuous({t}:{t:number}){
 // Absolute cue times minus S25 start (260.883333s); S26 uses +673/60.
 const key=smooth(t,4.64,5.02),env=smooth(t,6.80,7.22);
 const demand=smooth(t,11.42,11.84),select=smooth(t,12.82,13.18);
 const agent=smooth(t,14.90,15.32),complete=smooth(t,20.25,20.70);
 const built=smooth(t,20.77,21.62),configOut=smooth(t,11.18,11.50);
 const appBounds=blend({x:120,y:300,w:890,h:540},{x:120,y:250,w:920,h:600},demand);
 const finalBounds=blend(appBounds,{x:190,y:210,w:1540,h:650},complete);
 const serviceBounds=blend({x:1430,y:300,w:370,h:540},{x:1430,y:250,w:370,h:600},demand);
 const codexBounds={x:1290,y:250,w:510,h:600};
 const apiX=mix(1145,1160,demand),apiY=mix(517.5,497.5,demand),axis=apiY+52.5;
 const call=smooth(t,.32,.66),response=smooth(t,1.0,1.34),configVisibility=key*(1-configOut);
 return <Stage>
  <SummaryApp bounds={finalBounds} demand={demand} built={built}/>
  {agent<1&&<div style={{opacity:1-agent,transform:`translateX(${24*agent}px)`}}>
   <Service {...serviceBounds}/>
   {select>0&&<div style={{...box(serviceBounds.x+18,serviceBounds.y+176,serviceBounds.w-36,64),border:'3px solid '+P,borderRadius:12,boxSizing:'border-box',opacity:select,background:'#853cff08'}}/>}
  </div>}
  {agent<1&&<div style={{opacity:1-agent,transform:`translateY(${14*agent}px)`}}><Api x={apiX} y={apiY}/></div>}
  {call>0&&agent<1&&<Connection id="summary-call" d={`M${appBounds.x+appBounds.w+22} ${axis}H${apiX-20}`} progress={call} opacity={1-agent}/>}
  {response>0&&agent<1&&<Connection id="summary-service" d={`M${apiX+170} ${axis}H${serviceBounds.x-23}`} progress={response} opacity={1-agent}/>}
  {t>1.55&&t<1.95&&<Travel x1={appBounds.x+appBounds.w+22} y1={axis} x2={serviceBounds.x-23} y2={axis} p={smooth(t,1.55,1.95)}/>}
  {configVisibility>0&&<div style={{...box(mix(1010,1020,env),135,mix(500,780,env),145),border:'2px solid #cdb4ff',borderRadius:22,background:'white',boxShadow:SHADOW,padding:'12px 24px',boxSizing:'border-box',opacity:configVisibility,transform:`translateY(${16*(1-key)-15*configOut}px)`,overflow:'hidden'}}>
   <div style={{position:'relative',height:43,fontSize:34,fontWeight:700,overflow:'hidden'}}>
    <span style={{position:'absolute',left:0,top:-45*env,whiteSpace:'nowrap',opacity:1-env}}>API Key · 通行证</span>
    <span style={{position:'absolute',left:0,top:45*(1-env),whiteSpace:'nowrap',opacity:env}}>.env · 项目配置文件</span>
   </div>
   <div style={{fontFamily:'monospace',fontSize:30,background:PALE,borderRadius:12,marginTop:9,whiteSpace:'nowrap',position:'relative',height:59,overflow:'hidden'}}>
    <span style={{position:'absolute',left:12,top:12-62*env,opacity:1-env}}>your_key_here</span>
    <span style={{position:'absolute',left:12,top:12+62*(1-env),opacity:env}}><span style={{color:P}}>API_KEY</span>=your_key_here</span>
   </div>
   {env>0&&<div style={{position:'absolute',right:24,top:20,fontSize:24,color:'#58616d',whiteSpace:'nowrap',opacity:smooth(t,8.35,8.70)}}>✓ 配置已保存</div>}
  </div>}
  {agent>0&&complete<1&&<div style={{opacity:agent*(1-complete),transform:`translateX(${24*(1-agent)+24*complete}px)`}}>
   <SummaryWindow {...codexBounds} title="Codex 开发助手"><div style={{padding:'24px 28px',fontSize:31,lineHeight:1.55,fontWeight:600,boxSizing:'border-box'}}>
    <div style={{background:PALE,borderRadius:15,padding:'16px 20px'}}>把文字整理成任务</div>
    <div style={{padding:'16px 20px',marginTop:19,border:'2px solid #ddd',borderRadius:15,fontSize:29}}>文字整理 API<br/><span style={{fontFamily:'monospace',fontSize:24}}>POST /v1/generate</span></div>
    {['读取 .env 配置','生成调用代码','完成工具接入'].map((s,i)=>{const p=smooth(t,17.02+i*.72,17.38+i*.72);return <div key={s} style={{padding:'8px 16px',marginTop:12,opacity:p,transform:`translateY(${12*(1-p)}px)`,color:i===2?'#19191c':INK,fontSize:30}}>✓ {s}</div>;})}
   </div></SummaryWindow>
  </div>}
  {agent>0&&complete<1&&<Connection id="summary-codex" d="M1065 550 H1265" progress={agent} opacity={1-complete}/>}
 </Stage>;
}

export function DirectedScene({sid}:{sid:string}){
 const t=useCurrentFrame()/60;const page=data.pages.find(p=>p.stableId===sid)!;
 const content=sid==='S11'?<WorkContinuous t={t}/>:sid==='S14'||sid==='S15'?<ProductContinuous t={t+(sid==='S15'?1160/60:0)}/>:sid==='S16'?<CapabilitiesContinuous t={t}/>:sid==='S19'?<EnvContinuous t={t}/>:<SummaryContinuous t={t+(sid==='S26'?673/60:0)}/>;
 return <AbsoluteFill>{content}<Img src={staticFile('middle/assets/fredtalk-ai-corner.png')} style={{...box(1549.5,36,345.5,85),zIndex:500}}/><SmileySubtitle cues={data.subtitles.cues} timeSeconds={page.startFrame/60+t}/></AbsoluteFill>;
}
