// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
import React from 'react';
import {AbsoluteFill,Img,staticFile,interpolate,interpolateColors} from 'remotion';
import x006 from './x006-cues.json';
import {CaseModules} from './CaseModules';

const ink='#181b1e',purple='#8c55f5',pale='#eee7ff';
const shadow='0 15px 30px #00000019, 0 3px 7px #0000000b';
const at=(x:number,y:number,w:number,h:number):React.CSSProperties=>({position:'absolute',left:x,top:y,width:w,height:h});
const q=(t:number,a:number,b:number)=>{const p=Math.max(0,Math.min(1,(t-a)/(b-a)));return p*p*(3-2*p)};
const mix=(a:number,b:number,p:number)=>a+(b-a)*p;
const curve=(f:number,key:string)=>{const points=(x006.curves as Record<string,number[][]>)[key];return interpolate(f,points.map(p=>p[0]),points.map(p=>p[1]),{extrapolateLeft:'clamp',extrapolateRight:'clamp'})};
const Stage:React.FC<React.PropsWithChildren>=({children})=><AbsoluteFill style={{background:'white',fontFamily:'MiSans',color:ink,overflow:'hidden'}}>{children}</AbsoluteFill>;

// Adapt RebuiltX006's numbered rows, letter opacity curves and defocused backdrop.
// The backdrop is the actual preceding animation's last frame, not a new workspace.
export function QuestionsV10({t}:{t:number}){
 const dim=q(t,0,.5),labels=['API 到底是什么','API 啥时候会用','API 到底怎么用'];
 const starts=[4.62,6.06,7.34],nativeStarts=[48,71,96];
 return <AbsoluteFill style={{fontFamily:'MiSans',background:ink}}>
  <Img src={staticFile('cases/assets/B01-last-frame.png')} style={{position:'absolute',inset:0,width:1920,height:1080,filter:`blur(${dim*13}px)`}}/>
  <AbsoluteFill style={{background:'black',opacity:dim*.74}}/>
  <CaseModules t={t}/>
  {labels.map((label,i)=>{const f=Math.min(135,nativeStarts[i]+(t-starts[i])*48);return <React.Fragment key={i}>
   <div style={{...at(230,222+i*225,230,185),fontSize:150,fontWeight:900,lineHeight:1.15,color:'#D6BEFF',textShadow:'5px 5px 5px #0008',opacity:t<starts[i]?0:dim*curve(f,`row${i}char0`)}}>{i+1}、</div>
   <div style={{...at(488,228+i*225,1210,185),fontSize:144,fontWeight:900,lineHeight:1.15,color:'white',letterSpacing:-1,whiteSpace:'nowrap',textShadow:'5px 5px 5px #0008'}}>{Array.from(label).map((c,j)=>{const n=i===2?6:4,idx=Math.min(n-1,Math.floor(j/label.length*n));return <span key={j} style={{opacity:t<starts[i]?0:dim*curve(f,`row${i}char${idx}`)}}>{c===' '?'\u00a0':c}</span>})}</div>
  </React.Fragment>})}
 </AbsoluteFill>;
}

function Shell({x,y,w,h,title,children,opacity=1,scale=1,chrome=true,dotColor}:{x:number;y:number;w:number;h:number;title?:string;children?:React.ReactNode;opacity?:number;scale?:number;chrome?:boolean;dotColor?:string}){
 return <div style={{...at(x,y,w,h),background:'linear-gradient(145deg,#24272a,#101214)',borderRadius:28,boxShadow:shadow,overflow:'hidden',opacity,transform:`scale(${scale})`,transformOrigin:'50% 50%',border:'3px solid #111',boxSizing:'border-box'}}>
  {chrome&&<div style={{position:'absolute',left:22,top:21,display:'flex',gap:12}}>{(dotColor?[dotColor,dotColor,dotColor]:[purple,'#acadb8','#727782']).map((c,i)=><span key={i} style={{width:14,height:14,borderRadius:20,background:c}}/>)}</div>}
  {title&&<div style={{position:'absolute',left:12,right:12,top:66,fontSize:43,fontWeight:900,textAlign:'center',lineHeight:1.2,color:'white'}}>{title}</div>}
  {children}
 </div>;
}
function Bars({x,y,w=190,h=22,color='#c7c9d2',rows=2}:{x:number;y:number;w?:number;h?:number;color?:string;rows?:number}){return <div style={{...at(x,y,w,rows*(h+18)),display:'grid',gap:18}}>{Array.from({length:rows},(_,i)=><div key={i} style={{width:i%2?w*.64:w,height:h,borderRadius:h/2,background:color}}/>)}</div>}
function Glyph({kind,color=purple,stroke=7}:{kind:string;color?:string;stroke?:number}){
 return <svg width="100%" height="100%" viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
  {kind==='doc'?<><path d="M25 10h35l18 18v62H25Z"/><path d="M60 10v20h18M38 45h26M38 58h26M38 72h17"/></>:
   kind==='key'?<><circle cx="63" cy="32" r="20"/><path d="m49 47-32 32v12h15V79h13V67h12"/></>:
   kind==='settings'?<><path d="M10 25h80M10 50h80M10 75h80"/><circle cx="37" cy="25" r="9" fill="white"/><circle cx="67" cy="50" r="9" fill="white"/><circle cx="31" cy="75" r="9" fill="white"/></>:
   kind==='code'?<><path d="m32 26-23 24 23 24m36-48 23 24-23 24M59 18 41 82"/></>:
   kind==='target'?<><circle cx="48" cy="54" r="33"/><circle cx="48" cy="54" r="16"/><path d="m48 54 37-36m-1-5v18h-18"/></>:
   kind==='chef'?<><path d="M26 44C1 44 4 13 28 16c6-19 35-19 42 0 26-6 35 28 7 30v39H26Z" fill={color} stroke="none"/></>:
   kind==='cloche'?<><path d="M11 77h79M16 67c0-45 68-45 68 0Z" fill={color} stroke="none"/><circle cx="50" cy="23" r="7" fill={color}/></>:
   kind==='burger'?<><path d="M8 43c0-35 84-35 84 0Z" fill="#ffae53" stroke="none"/><path d="M8 51h84" stroke="#76a84a" strokeWidth="12"/><path d="M8 63h84" stroke="#9b502c" strokeWidth="12"/><path d="M9 74h82c0 20-82 20-82 0" fill="#ffa44b" stroke="none"/></>:
   kind==='bowl'?<><path d="M8 43h84c-3 58-80 58-84 0Z" fill="#ffad54" stroke="none"/><ellipse cx="50" cy="44" rx="40" ry="12" fill="#f8df87" stroke="none"/><path d="m30 44 8-18m8 18 9-15m9 18 10-17" stroke="#c47735" strokeWidth="4"/><path d="m70 28 13-19m-3 21 12-18" stroke="#7ca659" strokeWidth="4"/></>:
   kind==='salad'?<><path d="M8 50h84c-3 49-80 49-84 0Z" fill="#9ec75c" stroke="none"/>{[25,45,65,80].map((x,i)=><ellipse key={i} cx={x} cy={43-i%2*12} rx="15" ry="20" fill={i%2?'#5daa45':'#91bc46'} stroke="none" transform={`rotate(${i%2?24:-20} ${x} ${43-i%2*12})`}/>)}<circle cx="36" cy="51" r="9" fill="#f28358" stroke="none"/><circle cx="67" cy="48" r="8" fill="#ed9c53" stroke="none"/></>:
   kind==='drink'?<><path d="m23 25 8 65h39l8-65Z" fill="#b48bff" stroke="none"/><path d="m54 39 9-32h17" stroke={purple}/><path d="M25 42h49" stroke="#8a5cdf"/></>:
   kind==='robot'?<><rect x="12" y="25" width="76" height="57" rx="22" fill="white" stroke="white"/><path d="M50 25V10" stroke="white"/><circle cx="50" cy="9" r="5" fill="white"/><rect x="22" y="36" width="56" height="32" rx="12" fill="#211c2c" stroke="none"/><circle cx="36" cy="51" r="5" fill="#c5a3ff" stroke="none"/><circle cx="65" cy="51" r="5" fill="#c5a3ff" stroke="none"/></>:
   <><rect x="13" y="15" width="75" height="72" rx="12" fill={purple} stroke="none"/><path d="m24 72 20-30 16 24 12-15 9 21" fill="white" stroke="none"/><circle cx="70" cy="32" r="6" fill="white" stroke="none"/></>}
 </svg>;
}
function PurpleLabel({x,y,w=260,label}:{x:number;y:number;w?:number;label:string}){return <div style={{...at(x,y,w,82),borderRadius:46,background:'linear-gradient(140deg,#ab83ff,#7540ed)',border:'4px solid #d5c0ff',boxSizing:'border-box',boxShadow:'0 5px 14px #6b39c92a',fontSize:45,fontWeight:900,color:'white',display:'grid',placeItems:'center'}}>{label}</div>}
function Rays({x,y,scale=1,opacity=1}:{x:number;y:number;scale?:number;opacity?:number}){return <svg style={{position:'absolute',inset:0,width:1920,height:1080}}><g transform={`translate(${x} ${y}) scale(${scale})`} stroke="#b486fa" strokeWidth="26" strokeLinecap="round" opacity={opacity}>{[[-470,-140,-414,-83],[-510,0,-444,0],[-470,140,-414,83],[470,-140,414,-83],[510,0,444,0],[470,140,414,83]].map(([x1,y1,x2,y2],i)=><line key={i} x1={x1} y1={y1} x2={x2} y2={y2}/>)}</g></svg>}
function Pointer({d,color=ink,opacity=1,dashed=false,width=6,head=6}:{d:string;color?:string;opacity?:number;dashed?:boolean;width?:number;head?:number}){const id='arrow-'+color.replace('#','')+'-'+head;return <svg style={{position:'absolute',inset:0,width:1920,height:1080}}><defs><marker id={id} markerWidth={head} markerHeight={head} refX={head*.8667} refY={head/2} orient="auto"><path d={`M0 0 ${head} ${head/2} 0 ${head}Z`} fill={color}/></marker></defs><path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed?'14 16':undefined} opacity={opacity} markerEnd={`url(#${id})`}/></svg>}
function AppBody({x=16,y=162,w=395,h=300,order=false}:{x?:number;y?:number;w?:number;h?:number;order?:boolean}){return <div style={{...at(x,y,w,h),borderRadius:23,background:'#fcfcfd',boxShadow:'inset 0 0 5px #0001'}}><div style={{...at(38,44,96,94),borderRadius:20,background:order?pale:purple}}>{order&&<Glyph kind="cloche"/>}</div><Bars x={168} y={60} w={178} h={22}/>{!order&&[0,1,2].map(i=><div key={i} style={{...at(38+i*111,177,82,80),background:i%2?pale:'#dedee9',borderRadius:13}}/> )}</div>}
function DefinitionCard({x,kind,opacity}:{x:number;kind:number;opacity:number}){return <Shell x={x} y={330} w={430} h={480} title={['Application','Programming','Interface'][kind]} opacity={opacity}>
 {kind===0?<AppBody/>:kind===1?<div style={{...at(14,164,396,300),borderRadius:23,background:'#fcfcfd',padding:20,boxSizing:'border-box'}}><div style={{position:'relative',height:'100%',background:'#111416',borderRadius:17}}>{[0,1,2,3,4].map((i)=><React.Fragment key={i}><div style={{...at(22,26+i*46,27,14),background:'#676a72',borderRadius:9}}/><div style={{...at(60+i%2*22,26+i*46,[152,215,172,250,120][i],14),background:i%3===0?'#a8aab5':purple,borderRadius:9}}/></React.Fragment>)}</div></div>:<div style={{...at(14,164,396,300),borderRadius:23,background:'#fcfcfd'}}>{[0,1].map(i=><div key={i} style={{...at(25,38+i*123,346,99),borderRadius:19,background:'#f0eef7'}}>{[0,1,2].map(j=><span key={j} style={{...at(i?202+j*36:28+j*36,44,14,14),borderRadius:10,background:'#9c9da9'}}/>)}<svg style={{...at(i?27:226,18,92,65)}} viewBox="0 0 90 65"><path d={i?'M78 32H14m19-20L13 32l20 20':'M10 32h65M55 12l21 20-21 20'} fill="none" stroke={i?'#92959e':purple} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"/></svg></div>)}</div>}
 </Shell>}
export function DefinitionV6({t}:{t:number}){
 const enter=q(t,.14,.55),join=q(t,4.35,5.1),merge=q(t,5.05,5.4);
 const focus=t<2.35?-1:t<3.0?0:t<3.7?1:2;
 const focusAlpha=(i:number)=>i===0?1-.72*q(t,3.0,3.22):i===1?1-.72*q(t,2.35,2.57)+.72*q(t,3.0,3.22)-.72*q(t,3.7,3.92):1-.72*q(t,2.35,2.57)+.72*q(t,3.7,3.92);
 const badgeAlphaFor=(i:number)=>q(t,[2.32,3.0,3.7][i],[2.52,3.22,3.92][i])*(i<2?1-q(t,[3.0,3.7][i],[3.22,3.92][i]):1);
 const badgeAlpha=q(t,2.32,2.52),wordAlpha=merge;
 return <Stage>
  <div style={{opacity:enter*(1-join)}}>{[0,1,2].map(i=><DefinitionCard key={i} x={245+500*i} kind={i} opacity={focusAlpha(i)}/>)}</div>
  {[0,1,2].map(i=>{const cx=460+i*500,all=join>0,visible=badgeAlphaFor(i)*(1-join)+join;const px=mix(mix(cx,800+i*160,join),[876.77, 998.704, 1081.934][i],merge),py=mix(mix(213,540,join),530.2,merge);return <React.Fragment key={i}>
   <Pointer d={`M${cx-92} 218 C${cx-174} 218 ${cx-174} 264 ${cx-174} 314`} dashed opacity={visible*(1-join)}/>
   <div style={{...at(px-76,py-76,152,152),color:'white',fontSize:104+60*merge,lineHeight:1.1,fontWeight:900,display:'grid',placeItems:'center',opacity:visible,zIndex:3}}><div style={{position:'absolute',inset:0,borderRadius:35,background:'linear-gradient(145deg,#a579ff,#7a45f0)',boxShadow:shadow,opacity:1-merge}}/><span style={{position:'relative'}}>{'API'[i]}</span></div>
  </React.Fragment>})}
  <div style={{...at(620,410,680,260),borderRadius:140,background:'linear-gradient(145deg,#24272a,#101214)',boxShadow:shadow,opacity:q(t,4.45,4.75)}}><div style={{fontSize:164,fontWeight:900,color:'white',textAlign:'center',marginTop:30,opacity:0,lineHeight:1.1}}>API</div><div style={{...at(208,215,264,18),background:'#b486fa',borderRadius:12,opacity:wordAlpha}}/></div>
  <Rays x={960} y={540} scale={.85} opacity={q(t,5.05,5.4)*(1-q(t,6.0,6.3))}/>
  <div style={{...at(200,747,1520,130),fontSize:84,fontWeight:900,textAlign:'center',opacity:q(t,5.38,5.75)}}>应用程序编程接口</div>
 </Stage>;
}

function Menu({x,y,w=630,h=550,selection=0,request=0}:{x:number;y:number;w?:number;h?:number;selection?:number;request?:number}){
 const foods=['bowl','burger','salad','drink'];
 const travel=q(request,.2,1),fields=q(request,.45,.95),heading=q(request,.15,.7);
 return <div style={{...at(x,y,w,h),background:'white',border:'2px solid #e7e7ec',boxSizing:'border-box',borderRadius:28,boxShadow:shadow}}>
  <div style={{opacity:1-heading}}><PurpleLabel x={(w-330)/2} y={-42} w={330} label="菜单 · API"/></div>
  <div style={{opacity:heading}}><PurpleLabel x={(w-330)/2} y={-42} w={330} label="请求"/></div>
  {foods.map((food,i)=>{const chosen=i===1||i===3,idx=i===1?0:1,rowY=mix(63+i*112,63+idx*203,chosen?travel:0),rowH=mix(94,181,chosen?travel:0);
   return <div key={food} style={{...at(31,rowY,w-62,rowH),borderRadius:15,background:'#f7f7fa',opacity:chosen?1:1-q(request,0,.3),transform:chosen?undefined:`translateX(${-25*request}px)`}}>
    <div style={{...at(18,15,76,70),background:pale,borderRadius:12}}><Glyph kind={food}/></div>
    <div style={{opacity:1-fields}}><Bars x={116} y={19} w={250} h={18}/></div>
    {chosen&&<div style={{opacity:fields}}><Bars x={116} y={19} w={146} h={18}/></div>}
    <div style={{...at(w-143,24,51,51),borderRadius:12,border:'3px solid #d7d9e3',background:'white',opacity:1-q(request,.2,.65),overflow:'hidden'}}>
     {chosen&&<div style={{position:'absolute',inset:0,background:purple,opacity:selection}}><svg width="51" height="51" viewBox="0 0 51 51"><path d="m10 27 11 10 22-26" stroke="white" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg></div>}
    </div>
    {chosen&&<div style={{opacity:fields,transform:`translateX(${(1-fields)*24}px)`}}>
     {['内容','参数'].map((label,j)=><React.Fragment key={label}><div style={{...at(289,14+j*62,100,49),background:pale,borderRadius:10,fontSize:30,color:purple,fontWeight:900,display:'grid',placeItems:'center'}}>{label}</div><div style={{...at(404,14+j*62,139,49),background:'white',border:'3px solid #dadbe3',borderRadius:10}}/></React.Fragment>)}
    </div>}
   </div>;
  })}
 </div>;
}
export function MappingV6({t}:{t:number}){
 const spread=q(t,1.3,2.1),menu=q(t,5.95,6.45),request=q(t,10.05,10.6),send=q(t,11.05,11.55),returned=q(t,11.65,12.05);
 const lx=mix(710,135,spread)-menu*35,lw=500-menu*115,ly=300+menu*95;
 return <Stage>
  <div style={{opacity:1-returned*.76}}><Shell x={lx} y={ly} w={lw} h={480-menu*80} title="你的程序" opacity={q(t,.1,.5)}><div style={{transform:`scale(${lw/500})`,transformOrigin:'0 0'}}><div style={{opacity:1-q(t,1.45,1.75)}}><AppBody x={24} y={170} w={445} h={280}/></div><div style={{opacity:q(t,1.45,1.75)}}><AppBody x={24} y={170} w={445} h={280} order/></div></div></Shell></div>
  <div style={{opacity:q(t,3.08,3.5)*(1-returned*.76)}}><Shell x={1285+menu*165} y={300+menu*95} w={500-menu*115} h={480-menu*80} title="能力服务"><div style={{...at(95-menu*13,185,135,135),borderRadius:24,background:purple}}><Glyph kind="chef" color="white"/></div><Bars x={255-menu*22} y={211} w={150-menu*45} h={24} color="#9b9da8" rows={3}/></Shell><div style={{...at(1285+menu*165,817,500-menu*115,68),fontSize:43,fontWeight:600,textAlign:'center',color:'#777985'}}>厨房</div></div>
  <div style={{...at(lx,817,lw,68),fontSize:43,fontWeight:600,textAlign:'center',color:'#777985',opacity:spread*(1-menu)}}>点菜的人</div>
  <div style={{opacity:menu*(1-q(t,11.45,11.65))}}><Menu x={mix(620,620,request)} y={255} w={680} h={590} selection={q(t,7.35,7.65)} request={request}/></div>
  <Pointer d="M500 558 C560 558 560 450 610 450" color={purple} opacity={menu*(1-send)} dashed/>
  <Pointer d="M1312 548H1435" color={interpolateColors(send,[0,1],['#c1c2ca',ink])} width={6+9*send} opacity={menu*(.25+.75*send)*(1-returned)}/>
  <Pointer d="M1635 380V175H290V380" color={purple} opacity={returned*(1-q(t,12.0,12.3))} width={7}/>
  <div style={{opacity:returned}}>
   <PurpleLabel x={815} y={268} w={290} label="返回结果"/>
   {['burger','drink'].map((kind,i)=><div key={kind} style={{...at(590+i*410,390,350,380),transform:`scale(${.82+.18*returned})`,transformOrigin:'50% 70%'}}><Glyph kind={kind}/></div>)}
  </div>
  <div style={{...at(610,865,710,55),fontSize:37,fontWeight:600,textAlign:'center',color:'#737581',opacity:menu}}><span style={{position:'absolute',inset:0,opacity:1-request}}>规定你能用什么能力</span><span style={{position:'absolute',inset:0,opacity:request}}>提交内容与参数，拿到结果</span></div>
 </Stage>;
}

function FlowCard({x,y,title,kind,w=295,h=255}:{x:number;y:number;title:string;kind:string;w?:number;h?:number}){return <Shell x={x} y={y} w={w} h={h} title={undefined} chrome={false}>
 <div style={{position:'absolute',left:22,top:24,fontSize:39,fontWeight:900,color:'white'}}>{title}</div>
 <div style={{...at(8,82,w-22,h-95),background:'#fbfbfd',borderRadius:18}}><div style={{...at(17,24,75,75)}}><Glyph kind={kind} stroke={10}/></div><Bars x={113} y={33} w={w-158} h={15} rows={3}/></div>
 </Shell>}
function Era({now=false,opacity=1}:{now?:boolean;opacity?:number}){return <div style={{...at(90,now?685:255,190,91),borderRadius:23,background:now?purple:ink,color:'white',fontSize:55,fontWeight:900,display:'grid',placeItems:'center',boxShadow:shadow,opacity}}>{now?'现在':'以前'}</div>}
function BeforeRow({progress,opacity=1}:{progress:number;opacity?:number}){return <div style={{opacity}}>
 <Era/>{['文档','认证','参数','代码'].map((s,i)=><React.Fragment key={i}><div style={{opacity:q(progress,[.1,1.0,1.75,2.3][i],[.4,1.3,2.05,2.7][i])}}><FlowCard x={350+i*360} y={177} title={s} kind={['doc','key','settings','code'][i]}/>{i<3&&<Pointer d={`M${660+i*360} 308h35`} width={5} head={3.5}/>}</div></React.Fragment>)}
 <div style={{...at(1536,128,218,78),background:'#ff5e7a',borderRadius:16,color:'white',fontSize:39,fontWeight:900,display:'grid',placeItems:'center',boxShadow:shadow,opacity:q(progress,2.7,3.1)}}>⚠ 错误</div>
 </div>}
function SmallProgram(){return <Shell dotColor="#f45d73" x={350} y={610} w={218} h={250}><div style={{transform:'scale(.46)',transformOrigin:'0 0'}}><AppBody x={16} y={100} w={425} h={414}/></div></Shell>}
function Agent({x,w}:{x:number;w:number}){return <div style={{...at(x,642,w,190),background:ink,borderRadius:27,boxShadow:shadow,color:'white',display:'flex',alignItems:'center',gap:20,padding:'22px 25px',boxSizing:'border-box'}}><div style={{width:104,height:115,flexShrink:0}}><Glyph kind="robot"/></div><div style={{fontSize:39+18*q(w,330,560),fontWeight:900,lineHeight:1.2}}>Codex<br/>Agent</div></div>}
export function ManualV6({t}:{t:number}){return <Stage>
 <div style={{opacity:1-q(t,2.62,2.86)}}><Shell dotColor="#f45d73" x={350} y={177} w={295} h={255}><div style={{transform:'scale(.6)',transformOrigin:'0 0'}}><AppBody x={16} y={76} w={452} h={330}/></div></Shell><Pointer d="M680 308h555" color="#9d9fa9" dashed head={3.5}/><div style={{...at(1270,177,460,255),borderRadius:23,border:'4px dashed #b8bac5'}}/></div>
 <BeforeRow progress={Math.max(0,t-2.76)}/>
 <div style={{opacity:.22}}><Era now/><SmallProgram/><Pointer d="M590 733h625" color={purple} dashed head={3.5}/><div style={{...at(1270,645,460,188),borderRadius:23,border:'4px dashed #a477f4'}}/></div>
 </Stage>}
function ResultWindow({x,y,w=340,h=245,ok=0}:{x:number;y:number;w?:number;h?:number;ok?:number}){
 return <Shell x={x} y={y} w={w} h={h} dotColor="#f45d73">
  <div style={{...at(13,57,w-32,h-72),background:'#fbfbfd',borderRadius:16}}>
   <div style={{...at(20,16,113,105),background:pale,borderRadius:12}}><Glyph kind="image"/></div>
   <svg style={{...at(158,37,67,62)}} viewBox="0 0 67 62"><rect x="3" y="3" width="61" height="56" rx="10" stroke={purple} strokeWidth="7" fill="none"/><path d="m24 17 24 14-24 14Z" fill={purple}/></svg>
   <div style={{...at(13,136,w-58,29),background:ink,borderRadius:8}}><span style={{...at(15,7,90,15),background:purple,borderRadius:8}}/></div>
  </div>
  <div style={{position:'absolute',right:-2,top:4,width:72,height:72,borderRadius:40,background:purple,opacity:ok,display:'grid',placeItems:'center'}}><svg width="55" height="55" viewBox="0 0 55 55"><path d="m11 28 11 12 24-27" stroke="white" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg></div>
 </Shell>
}
export function AgentV6({t}:{t:number}){
 const active=q(t,0,.55),agent=q(t,2.5,2.95),goal=q(t,5.3,5.7),output=q(t,7.85,8.35),outputCards=q(t,8.30,8.52),call=q(t,9.18,9.48),result=q(t,9.68,9.98),ok=q(t,10.14,10.48);
 return <Stage>
  <BeforeRow progress={3.4166666667} opacity={1-.76*active}/>
  <div style={{opacity:.22+.78*active}}><Era now/><SmallProgram/>
   <Pointer d={`M590 733h${mix(625,50,agent)}`} color={purple} dashed={agent===0} head={3.5}/>
   <div style={{...at(1270,645,460,188),borderRadius:23,border:'4px dashed #a477f4',opacity:1-agent}}/>
   <div style={{opacity:agent}}><Agent x={650} w={mix(560,330,output)}/></div>
   <div style={{opacity:goal*(1-q(t,7.6,8.05))}}>{['处理什么','得到什么'].map((s,i)=><div key={s} style={{...at(1250+i*280,632,250,216),border:'4px solid #ad83ff',borderRadius:24,background:'white',boxShadow:shadow,padding:18,boxSizing:'border-box'}}><div style={{fontSize:38,fontWeight:900,color:purple}}>{s}</div><div style={{...at(20,85,61,64)}}><Glyph kind={i?'image':'doc'} stroke={10}/></div><Bars x={96} y={100} w={125} h={16}/></div>)}</div>
   <div style={{transform:`translateY(${(1-outputCards)*14}px)`,opacity:outputCards*(1-q(t,8.88,9.14))}}><Pointer d="M1000 729 C1040 729 1015 657 1072 657" color={purple} dashed head={3.5}/><Pointer d="M1000 750 C1000 900 1020 900 1100 900 H1395 Q1415 900 1415 880 V790 Q1415 775 1430 775 H1435" color={purple} dashed head={3.5}/><FlowCard x={1095} y={610} title="查文档" kind="doc" w={280} h={251}/><FlowCard x={1450} y={610} title="写调用代码" kind="code" w={370} h={251}/></div>
   <div style={{opacity:call,transform:`translateY(${(1-call)*14}px)`}}>
    <Pointer d="M1000 733H1070" color={purple} head={3.5}/>
    <Pointer d="M510 445V493Q510 523 540 523H1190V625" color="#878992" dashed width={5} head={3.5}/>
    <Pointer d="M1600 445V492Q1600 523 1570 523H1265V625" color="#878992" dashed width={5} head={3.5}/>
    <div style={{...at(1100,642,280,190),background:ink,borderRadius:27,boxShadow:shadow,color:'white',textAlign:'center',paddingTop:20,boxSizing:'border-box'}}><div style={{fontSize:39,fontWeight:900}}>调用</div><div style={{fontSize:77,fontWeight:900,lineHeight:1.05}}>API</div><div style={{...at(75,156,130,12),background:'#D6BEFF',borderRadius:10}}/></div>
   </div>
   <div style={{opacity:result,transform:`translateY(${(1-result)*14}px)`}}><Pointer d="M1397 733H1450" color={purple} head={3.5}/><ResultWindow x={1480} y={610} w={340} ok={ok}/><div style={{...at(1690,508,126,69),background:purple,borderRadius:25,color:'white',fontSize:43,fontWeight:900,display:'grid',placeItems:'center',opacity:ok}}>OK</div></div>
  </div>
 </Stage>;
}
