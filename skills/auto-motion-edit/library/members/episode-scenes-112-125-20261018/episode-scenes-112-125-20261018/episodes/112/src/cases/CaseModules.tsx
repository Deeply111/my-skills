// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
import React from 'react';

const ease=(t:number,start:number,duration:number)=>{
  const p=Math.max(0,Math.min(1,(t-start)/duration));
  return p*p*(3-2*p);
};
const mix=(a:number,b:number,p:number)=>a+(b-a)*p;
const purple='#9255ee',light='#D6BEFF';

function Wave({t,x,y,w}:{t:number;x:number;y:number;w:number}){
  return <div style={{position:'absolute',left:x,top:y,width:w,height:125,display:'flex',alignItems:'center',justifyContent:'center',gap:9}}>
    {Array.from({length:23},(_,i)=><div key={i} style={{width:9,borderRadius:10,background:purple,height:18+(1+Math.sin(t*5+i*.84))*37*(.3+.7*Math.sin(i*2.6)**2)}}/>)}
  </div>;
}
function CaseIllustration({index,t}:{index:number;t:number}){
  return <div style={{position:'absolute',inset:0,background:'#fcfcfe',color:'#141518'}}>
    <div style={{height:62,background:'#121416',color:'white',fontSize:34,fontWeight:900,lineHeight:'62px',textAlign:'center'}}>{index===0?'FredTalk':'音频 → SRT'}</div>
    <div style={{position:'absolute',left:22,top:23,display:'flex',gap:8}}>{[purple,'#9397a1','#636872'].map(c=><span key={c} style={{width:10,height:10,borderRadius:10,background:c}}/>)}</div>
    {index===0?<>
      <div style={{position:'absolute',left:44,top:96,width:492,height:148,background:'#f0e9ff',borderRadius:20}}><Wave t={t} x={58} y={10} w={385}/><span style={{position:'absolute',left:30,top:62,width:22,height:22,background:'#eb4699',borderRadius:30,boxShadow:'0 0 0 7px #f8c6df'}}/></div>
      <div style={{position:'absolute',left:44,top:265,width:492,fontSize:28,fontWeight:700,textAlign:'center',color:'#777a86'}}>语音输入 · 文字整理</div>
    </>:<>
      <div style={{position:'absolute',left:30,top:109,width:222,height:122,background:'#f0e9ff',borderRadius:18}}><div style={{transform:'scale(.51)',transformOrigin:'0 0'}}><Wave t={t} x={20} y={46} w={398}/></div></div>
      <svg style={{position:'absolute',left:270,top:143,width:64,height:65}} viewBox="0 0 64 65"><path d="M5 32h49M39 16l17 16-17 17" fill="none" stroke={purple} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/></svg>
      <div style={{position:'absolute',left:355,top:86,width:184,height:200,background:'white',border:'3px solid #d8c5fb',borderRadius:18,boxSizing:'border-box',padding:'15px 18px'}}>
        <div style={{fontSize:35,fontWeight:900,color:purple}}>SRT</div>
        <div style={{fontSize:15,fontWeight:600,color:'#8b8b99',marginTop:8}}>00:00 → 00:02</div>
        {[1,.75,1,.55].map((n,i)=><div key={i} style={{width:`${n*100}%`,height:10,marginTop:12,borderRadius:8,background:i===2?'#c49cfb':'#d8d9e2'}}/>)}
      </div>
    </>}
  </div>;
}

// Adapt the actual R6CapabilityMerge media-over-label carriers and its
// 0.38-second upward entry, using two cases and the current dark backdrop.
// The source's final product capsule is outside this local usage scope.
export function CaseModules({t}:{t:number}){
  const leave=ease(t,4.02,.48);
  const title=ease(t,.26,.38)*(1-leave);
  return <>
    <div style={{position:'absolute',left:220,top:175,width:1480,fontSize:104,fontWeight:900,color:'white',textAlign:'center',opacity:title,textShadow:'3px 5px 12px #0006'}}>两个实际案例</div>
    {['Fred 语音工具','音频转字幕'].map((word,i)=>{
      const enter=ease(t,[.7,1.25][i],.38);
      const alpha=enter*(1-leave);
      const x=300+i*740,y=350+(1-enter)*45-leave*24;
      return <React.Fragment key={word}>
        <div style={{position:'absolute',left:x,top:y,width:580,height:320,borderRadius:30,background:'#121416',boxShadow:'16px 20px 32px #0005',overflow:'hidden',opacity:alpha}}><CaseIllustration index={i} t={t}/></div>
        <div style={{position:'absolute',left:x-30,top:714-leave*24,width:640,fontSize:72,fontWeight:900,textAlign:'center',whiteSpace:'nowrap',color:'white',opacity:alpha,textShadow:'3px 5px 12px #0006'}}>{word}</div>
        <div style={{position:'absolute',left:x+200,top:815-leave*24,width:180,height:10,borderRadius:10,background:light,opacity:alpha}}/>
      </React.Fragment>;
    })}
  </>;
}
