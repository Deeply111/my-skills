// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
import React from 'react';
import flash from './flash-data.json';
import {AbsoluteFill,Img,staticFile,interpolate,Easing} from 'remotion';
// Each exported scene is adapted from a separately inspected approved component.
// The source symbol and exact source hash are recorded per scene in manifest.json.
export const ink='#19191c',purple='#8554E8',lightPurple='#D6BEFF';
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
export const q=(t:number,a:number,b:number)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)};
const mix=(a:number,b:number,p:number)=>a+(b-a)*p;
const box=(x:number,y:number,w:number,h?:number):React.CSSProperties=>({position:'absolute',left:x,top:y,width:w,height:h});
const shadow='0 18px 36px #0002';
const text=(x:number,y:number,w:number,size:number,color=ink):React.CSSProperties=>({...box(x,y,w),fontSize:size,color,fontWeight:600,lineHeight:1.18});
const Stage:React.FC<React.PropsWithChildren<{dark?:boolean}>>=({children,dark=false})=><AbsoluteFill style={{background:dark?'#111':'#fff',fontFamily:'MiSans',overflow:'hidden'}}>{children}</AbsoluteFill>;
const Window:React.FC<React.PropsWithChildren<{x:number;y:number;w:number;h:number;style?:React.CSSProperties}>>=({x,y,w,h,style,children})=><div style={{...box(x,y,w,h),background:'#202225',borderRadius:32,boxShadow:shadow,overflow:'hidden',...style}}><div style={{height:64,background:'#141416',display:'flex',gap:17,paddingLeft:32,alignItems:'center'}}>{[lightPurple,'#aaa','#eee'].map(c=><span key={c} style={{width:18,height:18,borderRadius:20,background:c}}/>)}</div>{children}</div>;
const Art:React.FC<{panel:'programmer'|'art';style?:React.CSSProperties}>=({panel,style})=><div style={{position:'relative',overflow:'hidden',...style}}><Img src={staticFile('early/assets/generated-programmer-artwork.png')} style={{position:'absolute',width:'200%',maxWidth:'none',height:'100%',left:panel==='programmer'?0:'-100%',objectFit:'fill'}}/></div>;
const Logo:React.FC<{name:string;style?:React.CSSProperties}>=({name,style})=><Img src={staticFile('early/assets/'+name)} style={{width:'100%',height:'100%',objectFit:'contain',...style}}/>;
const Pill:React.FC<{x:number;y:number;w:number;h:number;label:string;appear?:number;size?:number;dark?:boolean}>=({x,y,w,h,label,appear=1,size=90,dark=true})=><div style={{...box(x-w/2,y-h/2,w,h),borderRadius:h/2,background:dark?ink:'white',color:dark?'white':ink,boxShadow:shadow,display:'grid',placeItems:'center',fontSize:size,fontWeight:600,opacity:appear,transform:`scale(${mix(.78,1,appear)})`,whiteSpace:'nowrap'}}>{label}</div>;

// NMC01: exact approved page images. Native rapid sequence retained at API cue.
export function APIFlash({t}:{t:number}) {
 const pages=flash.pages;let cursor=0;const page=pages.find(p=>{cursor+=p.durationInFrames;return Math.floor(t*30)<cursor})??pages[pages.length-1];
 return <Img src={staticFile(page.src)} style={{width:1920,height:1080,objectFit:'cover'}}/>;
}
// N044: large input materials become attachments; input object lifts to foreground.
export function OpeningAttachments({t}:{t:number}){
 const attach=q(t,7.9,8.55),lift=q(t,8.25,9.1);
 if(t<2.05)return <Stage><div style={{...text(100,330,1720,200),textAlign:'center'}}>Vibe Coding</div><div style={{...text(180,595,1560,88,purple),textAlign:'center',opacity:q(t,.4,.8)}}>你一定听过 API</div></Stage>;
 return <Stage><div style={{...text(160,140,1600,135),textAlign:'center',opacity:1-lift}}>用上现成的能力</div>
  <div style={{...box(mix(490,265,lift),mix(700,380,lift),mix(1100,1390,lift),320),background:'white',borderRadius:35,boxShadow:'0 15px 50px #0003',padding:45,boxSizing:'border-box'}}><div style={{height:85}}/><div style={{fontSize:65,fontWeight:500}}>{t<6.3?'申请 API Key':'调用 DeepSeek · 生图 · 生视频'}</div><div style={{fontSize:36,color:purple,marginTop:30}}>输入需求，拿到结果</div></div>
  {[0,1].map(i=><div key={i} style={{...box(mix(275+i*820,mix(535,310,lift)+i*110,attach),mix(340,mix(735,420,lift),attach),mix(550,90,attach),mix(310,90,attach)),background:'#fff',borderRadius:24,boxShadow:shadow,overflow:'hidden',opacity:q(t,i===0?4.65:7.89,(i===0?4.65:7.89)+.32)}}>{i===0?<Logo name="deepseek.svg" style={{padding:35,boxSizing:'border-box'}}/>:<Art panel="art" style={{width:'100%',height:'100%'}}/>}</div>)}
 </Stage>;
}
// RebuiltX006: numbered three-line list on defocused workspace, reveal in cue order.
export function ThreeQuestions({t}:{t:number}){
 return <Stage dark><div style={{position:'absolute',inset:0,filter:'blur(16px)',opacity:.35}}><Window x={145} y={180} w={1630} h={670}><div style={{...text(100,170,1400,100,'white')}}>API · Vibe Coding</div></Window></div>{['API 到底是什么','什么时候会用到','到底该怎么用'].map((s,i)=><div key={s} style={{...box(210,210+i*235,1540),display:'flex',gap:60,fontSize:130,fontWeight:600,color:'white',opacity:q(t,[.6,5.85,7.14][i],[.9,6.25,7.54][i]),transform:`translateY(${(1-q(t,[.6,5.85,7.14][i],[.9,6.25,7.54][i]))*25}px)`}}><span style={{color:lightPurple}}>{i+1}、</span><span>{s}</span></div>)}</Stage>;
}
// X019: foreground dark rule window + header + three typewritten rows.
export function APIDefinition({t}:{t:number}){
 const enter=q(t,.35,.85),chinese=q(t,5.3,5.8);
 return <Stage><div style={{filter:'blur(15px)',opacity:.35}}><div style={{...text(90,120,1600,200)}}>API</div><div style={{...text(180,520,1600,100)}}>Application Programming Interface</div></div>
 <Window x={mix(1920,235,enter)} y={100} w={1450} h={800}>
 <div style={{...text(70,85,1310,105,'white'),textAlign:'center'}}>API</div>
 {['Application','Programming','Interface'].map((s,i)=>{const a=[2.25,3.1,4.0][i],count=Math.floor(clamp((t-a)/.58)*s.length);return <div key={s} style={{...box(170,260+i*145,1180),display:'flex',alignItems:'baseline',gap:66,color:'white',fontSize:86,fontWeight:500}}><span style={{color:lightPurple,fontSize:104,width:85}}>{'API'[i]}</span><span>{s.slice(0,count)}{t>=a&&t<a+.58&&<span style={{display:'inline-block',width:24,height:95,background:'#bbb',verticalAlign:'middle'}}/>}</span></div>})}
 </Window><div style={{...text(260,820,1400,64,lightPurple),textAlign:'center',opacity:chinese}}>应用程序编程接口</div></Stage>;
}
// EP99 Decisions: pair of concepts -> expanding matrix -> consolidated result.
export function RestaurantMapping({t}:{t:number}){
 const enter=q(t,.2,.6),turn=q(t,6.0,6.65),done=q(t,11.45,12.1);
 return <Stage><div style={{opacity:1-turn,transform:`translateY(${-1080*turn}px)`}}><div style={{...text(110,175,1700,112),textAlign:'center'}}>把餐厅换成软件</div><Pill x={545} y={510} w={590} h={210} label="你的程序" appear={enter}/><Pill x={1375} y={510} w={590} h={210} label="提供能力的服务" size={76} dark={false} appear={q(t,1.8,2.25)}/><div style={{...text(300,690,490,72),textAlign:'center'}}>点菜的人</div><div style={{...text(1130,690,490,72),textAlign:'center',opacity:q(t,2.8,3.2)}}>厨房</div></div>
 <div style={{opacity:turn,transform:`translateY(${1080*(1-turn)}px)`}}><div style={{...text(110,135,1700,104),textAlign:'center',opacity:1-done}}>API · 菜单和点单规则</div><div style={{transform:`translateX(${-2100*done}px)`}}>{['能用什么能力','怎样提交需求','如何拿到结果'].map((s,i)=>{const a=q(t,[6.5,9.7,10.9][i],[7.0,10.15,11.35][i]);return <div key={s} style={{...box(mix(825,180+i*570,a),mix(475,420,a),mix(24,520,a),mix(24,240,a)),borderRadius:32,background:ink,color:'white',display:'grid',placeItems:'center',fontSize:62,fontWeight:500,opacity:a,whiteSpace:'nowrap'}}>{s}</div>})}</div><div style={{opacity:done,transform:`translateX(${2100*(1-done)}px)`}}><Pill x={960} y={355} w={500} h={170} label="API"/><div style={{...text(90,550,1740,130),textAlign:'center'}}>按规则调用能力</div></div></div></Stage>;
}
// N008: product/actor on left, three questions in dark window, roles then outputs.
export function ProgrammerDocs({t}:{t:number}){
 const enter=q(t,.05,.4),roles=q(t,3.65,4.2);
 return <Stage><Art panel="programmer" style={{...box(90,200,710,690),opacity:enter}}/><Window x={mix(1920,885,q(t,.35,.8))} y={145} w={880} h={725} style={{opacity:1-roles}}>{['读文档','理解参数','写调用代码'].map((s,i)=><div key={s} style={{...text(60,160+i*155,760,105,i===0?'white':lightPurple),textAlign:'center',opacity:q(t,[.7,1.7,2.95][i],[1.05,2.05,3.3][i])}}>{s}</div>)}</Window><div style={{...text(900,215,830,110,purple),opacity:q(t,4.15,4.5)}}>程序员</div>{['官方文档','请求参数','调用代码'].map((s,i)=><div key={s} style={{...box(895,420+i*140,840,112),borderRadius:24,background:ink,color:'white',fontSize:68,display:'grid',placeItems:'center',opacity:q(t,4.0+i*.34,4.35+i*.34)}}>{s}</div>)}</Stage>;
}
// CodexFullWindowFlow: retained lift/dim/submit/return/reply relation, all visible
// message content is newly typeset explanatory content, not a platform capture.
export function CodexTask({t}:{t:number}){
 const lift=q(t,2.4,3.0),back=q(t,7.5,8.05),focus=lift*(1-back),reply=q(t,8.0,8.35);
 const prompt='把录音转成字幕，保存到本期文件夹';
 const shown=prompt.slice(0,Math.floor(clamp((t-5.2)/1.65)*prompt.length));
 return <Stage><div style={{position:'absolute',inset:0,filter:`blur(${focus*8}px)`}}><div style={{...box(120,100,1680,790),borderRadius:32,boxShadow:shadow,background:'white',overflow:'hidden'}}><div style={{height:80,background:'#151517',padding:'12px 36px',fontSize:47,color:'white',boxSizing:'border-box'}}>Codex</div><div style={{...text(85,145,1440,83)}}>把任务讲清楚</div><div style={{...text(85,270,1440,59,'#777')}}>你要处理什么？最后想得到什么？</div>{reply>0&&<div style={{...text(85,410,1470,68),opacity:reply,lineHeight:1.65}}><span style={{color:purple}}>查官方文档</span><br/>编写调用代码<br/>检查输出结果</div>}</div></div><AbsoluteFill style={{background:'black',opacity:focus*.25}}/>
 <div style={{...box(mix(320,185,focus),mix(735,440,focus)+back*90,mix(1280,1550,focus),200-back*90),borderRadius:32,background:'white',boxShadow:shadow,padding:38-back*18,boxSizing:'border-box',fontSize:57-back*13,fontWeight:500,color:shown?ink:'#999'}}>{t<7.8?(shown||'说清输入、需求与输出'):'任务已交给 Codex'}<span style={{position:'absolute',right:25,bottom:25,width:60,height:60,borderRadius:50,background:ink,color:'white',display:'grid',placeItems:'center'}}>↑</span></div></Stage>;
}
// SP017: staggered process rows exchange emphasis while old rows retreat.
export function ServicePrerequisites({t}:{t:number}){return <Stage dark>{['先开通服务','再配置 API Key','交给 Codex 调用'].map((s,i)=>{const enter=q(t,[.3,3.95,6.1][i],[.7,4.35,6.5][i]);const dim=i<2?q(t,[3.95,6.1][i],[4.35,6.5][i]):0;return <div key={s} style={{...text(190,170+i*230,1600,130,dim?'#888':'white'),opacity:enter,transform:`translateX(${(1-enter)*1450}px) skewX(-3deg)`,filter:`blur(${(1-enter)*9}px)`}}>{s}</div>})}</Stage>;}
// PhoneAndTypes X032: device moves aside to reveal two input categories.
export function OccasionalImage({t}:{t:number}){
 const shift=q(t,6.2,6.7),enter=q(t,.2,.55);return <Stage><div style={{...box(mix(650,200,shift),140,620,720),borderRadius:54,boxShadow:shadow,background:'#121214',padding:15,boxSizing:'border-box',opacity:enter}}><div style={{height:56,fontSize:32,color:'white',paddingLeft:22,boxSizing:'border-box'}}>生图作品</div><Art panel="art" style={{width:590,height:615,borderRadius:32}}/></div><div style={{...text(950,290,790,112),opacity:q(t,6.83,7.23)}}>偶尔生成一张</div><div style={{...text(950,500,790,112,purple),opacity:q(t,8.0,8.45)}}>打开豆包等网站</div><div style={{...text(950,710,790,76),opacity:q(t,9.5,9.9)}}>直接操作就可以</div></Stage>;
}
// EX08: two task groups unfold, rows establish, groups merge into next action.
export function TwoUseCases({t}:{t:number}){
 const enter=q(t,0,.4),unfold=q(t,2.5,3.0),merge=q(t,4.8,5.3),next=q(t,5.4,5.8);
 return <Stage>{['自动做工作','开发自己的工具'].map((s,i)=>{const x=i===0?mix(230,470,merge):mix(1020,990,merge),w=mix(670,460,merge),h=mix(230,530,unfold)*mix(1,.31,merge);return <div key={s} style={{...box(x,195+merge*95,w,h),background:ink,borderRadius:28,boxShadow:shadow,opacity:enter*(1-next),overflow:'hidden'}}><div style={{...box(25,mix(52,20,merge),w-50),color:lightPurple,textAlign:'center',fontSize:mix(i?78:93,54,merge),fontWeight:600}}>{s}</div>{(i?['接入现成能力','增加产品功能']:['重复处理','批量完成']).map((v,j)=><div key={v} style={{...text(30,230+j*140,w-60,68,'white'),textAlign:'center',opacity:q(t,2.75+j*.65,3.1+j*.65)*(1-merge)}}>{v}</div>)}</div>})}<div style={{...box(240,mix(700,260,next),1440,470),background:ink,borderRadius:32,boxShadow:shadow,display:'grid',placeItems:'center',textAlign:'center',opacity:next,transform:`scale(${mix(.94,1,next)})`}}><div><div style={{fontSize:115,fontWeight:600,color:lightPurple}}>调用 API</div><div style={{fontSize:68,fontWeight:500,color:'white',marginTop:44}}>{t>8.6?'让 AI 自动完成重复工作':'让现成能力进入你的工作与工具'}</div></div></div></Stage>;
}
// SP023: dark terminal-sized task window descends, tasks reveal in sequence.
export function TextToTasks({t}:{t:number}){
 const window=q(t,.9,1.4),tasks=q(t,3.9,4.45);return <Stage><div style={{...text(120,120,1680,95),textAlign:'center',opacity:1-q(t,.65,.9)}}>明天要写稿，还得做封面<br/>上期资料也没有整理</div><Window x={315} y={mix(-900,135,window)} w={1290} h={735}><div style={{...text(70,140,1150,70,lightPurple),textAlign:'center'}}>{t<4.2?'整理成清晰的任务':'转写 → 文本模型 API'}</div>{['写稿','做封面','整理上期资料'].map((s,i)=><div key={s} style={{...text(100,285+i*135,1090,90,'white'),textAlign:'center',opacity:q(t,[1.7,2.6,3.45][i],[2.1,3.0,3.85][i]),transform:`translateY(${(1-q(t,[1.7,2.6,3.45][i],[2.1,3.0,3.85][i]))*30}px)`}}>{s}</div>)}</Window><div style={{...text(200,890,1520,48,purple),textAlign:'center',opacity:q(t,7.8,8.2)}}>按照你的要求和提示词整理</div></Stage>;
}
// SP016: source tiles group at left, connect to processor, then a result appears.
export function ExternalCapabilities({t}:{t:number}){
 const move=q(t,12.8,13.6),result=q(t,14.0,14.45);const assets=['amap-light-surface.svg','baidu.png','wechatpay-logo.png','alipay.png'];
 return <Stage dark><svg width={1920} height={1080} style={{position:'absolute',inset:0}}>{[[350,270],[350,675],[760,270],[760,675]].map(([x,y],i)=><line key={i} x1={x} y1={y} x2={1140} y2={440} stroke="#ccc" strokeWidth={3} opacity={move}/>)}<line x1={1330} y1={440} x2={1550} y2={440} stroke="#ccc" strokeWidth={3} opacity={result}/></svg>{assets.map((name,i)=>{const start=[1.45,2.55,8.25,10.2][i],show=q(t,start,start+.4),xs=[220,1040,220,1040],ys=[190,190,530,530];return <div key={name} style={{...box(mix(xs[i],170+(i%2)*380,move),mix(ys[i],170+Math.floor(i/2)*400,move),mix(660,330,move),mix(240,225,move)),borderRadius:28,background:'white',boxShadow:shadow,opacity:show,overflow:'hidden'}}><Logo name={name} style={{padding:36,boxSizing:'border-box'}}/></div>})}<div style={{...text(190,430,1530,74,'white'),textAlign:'center',opacity:q(t,5.0,5.35)*(1-q(t,12.0,12.6))}}>天气也能通过 API 获取</div><div style={{...box(970,310,370,260),background:'#fff',borderRadius:35,boxShadow:shadow,display:'grid',placeItems:'center',opacity:q(t,13.5,13.85),fontSize:80,fontWeight:600}}>你的工具</div><div style={{...box(1460,310,310,260),background:'#fff',borderRadius:35,boxShadow:shadow,display:'grid',placeItems:'center',opacity:result,fontSize:60,fontWeight:500}}>功能就绪</div><div style={{...text(890,705,900,86,lightPurple),textAlign:'center',opacity:q(t,14.6,15.0)}}>用上别人做好的能力</div></Stage>;
}
// N030: query grows, types, shrinks into corner; two result objects establish.
export function FindService({t}:{t:number}){
 const grow=q(t,.25,.85),move=q(t,5.75,6.4);return <Stage><div style={{...box(mix(260,125,move),mix(345,160,move),mix(1400,570,move),mix(235,115,move)),borderRadius:60,background:'#eee',boxShadow:shadow,opacity:grow,padding:'35px 45px',boxSizing:'border-box',fontSize:mix(98,50,move),fontWeight:500}}>{'语音转写服务'.slice(0,Math.floor(clamp((t-3.0)/1.7)*6))}</div>{['开通服务','创建 API Key'].map((s,i)=>{const a=q(t,i?10.1:6.0,(i?10.1:6.0)+.45);return <div key={s} style={{...box(230+i*830,380,630,385),background:ink,borderRadius:38,boxShadow:shadow,color:'white',fontSize:88,fontWeight:600,display:'grid',placeItems:'center',opacity:a,transform:`translateY(${(1-a)*60}px)`}}>{s}</div>})}</Stage>;
}
// RebuiltN005: fixed check panel, individual rows verified with drawn ticks.
export function TestThenSkill({t}:{t:number}){
 const rows=['先用一小段录音','确认字幕和时间轴','生成自己的 Skill'];return <Stage><div style={{...box(130,120,1660,740),background:'black',borderRadius:55,boxShadow:shadow}}/>{rows.map((s,i)=><React.Fragment key={s}><div style={{...text(230,240+i*205,1430,104,'white'),opacity:q(t,[.1,3.15,7.0][i],[.45,3.55,7.4][i])}}><span style={{color:lightPurple}}>{i+1}.</span> {s}</div><svg width={110} height={95} viewBox="0 0 110 95" style={{position:'absolute',left:1580,top:255+i*205}}><path d="M10 45L38 70L95 10" pathLength={1} stroke={lightPurple} fill="none" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1-q(t,[1.8,4.95,8.8][i],[2.15,5.3,9.15][i])}/></svg></React.Fragment>)}</Stage>;
}
// SP020: three offset capsules expand from dots, labels replaced by meanings.
export function ThreeConcepts({t}:{t:number}){
 return <Stage>{['API','API Key','.env'].map((s,i)=>{const start=[.3,4.45,6.65][i],grow=q(t,start,start+.42),replace=q(t,start+1.05,start+1.5);const xs=[365,960,1555],ys=[280,490,705],meaning=['能力接口','你的通行证','配置文件'][i];return <div key={s} style={{...box(xs[i]-mix(70,285,grow),ys[i]-100,mix(140,570,grow),220),borderRadius:mix(110,72,grow),background:'black',boxShadow:shadow,opacity:grow,display:'grid',placeItems:'center',color:'white',fontWeight:600}}><div style={{position:'absolute',fontSize:100,opacity:(1-replace)*q(t,start+.35,start+.7),whiteSpace:'nowrap',filter:`blur(${replace*7}px)`}}>{s}</div><div style={{position:'absolute',fontSize:82,opacity:replace,filter:`blur(${(1-replace)*7}px)`}}>{meaning}</div></div>})}</Stage>;
}
// N032: question badge compresses, answer badge expands; actor arrives to hold result.
export function MakeYourTool({t}:{t:number}){
 const answer=q(t,3.65,4.2),actor=q(t,5.8,6.4),end=q(t,10.75,11.15),slogan=q(t,11.3,11.65);return <Stage><div style={{...text(140,135,1640,108),textAlign:'center',opacity:1-end}}>有现成的 API 吗？</div><div style={{...box(mix(710,240,actor),315,mix(360,630,answer),360),borderRadius:180,background:'black',boxShadow:shadow,display:'grid',placeItems:'center',color:lightPurple,fontSize:answer>0?105:200,fontWeight:600,opacity:1-end}}>{answer>.5?'开始做工具':'?'}</div><Art panel="programmer" style={{...box(mix(1920,1000,actor),260,730,650),opacity:actor*(1-end)}}/><div style={{...text(110,775,1700,74,purple),textAlign:'center',opacity:q(t,8.8,9.3)*(1-end)}}>让 Codex 帮你完成调用</div><div style={{...text(100,375,1720,178),textAlign:'center',opacity:slogan}}>开始做自己的工具</div><div style={{...text(100,625,1720,75,purple),textAlign:'center',opacity:slogan}}>FredTalk</div></Stage>;
}
