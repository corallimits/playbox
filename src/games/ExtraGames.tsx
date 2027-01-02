import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Play, ArrowLeft, ArrowRight, ArrowUp, ArrowDown } from 'lucide-react';

type Props = { id: string };
const palette = ['#f07870','#648bd8','#e9b84f','#65b68a','#a47bd8','#e58ab4'];
const rand = (n:number) => Math.floor(Math.random()*n);
const shuffle = <T,>(a:T[]) => [...a].sort(()=>Math.random()-.5);
const btn:React.CSSProperties={border:'1px solid #ffffff25',borderRadius:10,padding:'10px 14px',background:'#2b3a5d',color:'#fff',fontWeight:700};
const gridStyle:React.CSSProperties={display:'grid',gap:5,margin:'16px auto',width:'min(100%,420px)'};
const STORAGE_PREFIX='playbox:v1:';
function readBest(id:string):number {
 try { const current=window.localStorage.getItem(STORAGE_PREFIX+'best:'+id); const legacy=current??window.localStorage.getItem('playbox-best-'+id); const value=Number(legacy); return Number.isFinite(value)&&value>0?value:0; }
 catch { return 0; }
}
function writeBest(id:string,value:number):void {
 try { window.localStorage.setItem(STORAGE_PREFIX+'best:'+id,String(value)); } catch { /* Storage may be disabled or full; gameplay must continue. */ }
}
function Frame({children,score,bestScore,restart,tip,scoreLabel='SCORE',bestMode='max'}:{children:React.ReactNode;score?:number;bestScore?:number;restart:()=>void;tip:string;scoreLabel?:string;bestMode?:'max'|'min'}) {
 const storageId=tip.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+(bestMode==='min'?'-min-v2':'');
 const [best,setBest]=useState(()=>readBest(storageId));
 const recordScore=bestScore??score;
 useEffect(()=>{
  if(recordScore===undefined||recordScore<=0)return;
  const next=bestMode==='min'?(best>0?Math.min(best,recordScore):recordScore):Math.max(best,recordScore);
  if(next!==best){setBest(next);writeBest(storageId,next)}
 },[recordScore,best,bestMode,storageId]);
 const bestLabel=bestMode==='min'?'BEST '+scoreLabel:'BEST';
 return <div className="gamebox"><div className="scores"><span>{scoreLabel} <b>{score??0}</b></span><span>{bestLabel} <b>{bestMode==='min'&&best===0?'—':best}</b></span><button onClick={restart}><RotateCcw size={15}/> Restart</button></div>{children}<p className="tip">{tip}</p></div>;
}
function ColorSwitch(){
 const colors=['#ff6482','#70c8ff','#ffd166','#8ee0b2'];
 const [idx,S]=useState(0),[target,T]=useState(1),[score,Q]=useState(0),[over,O]=useState(false),[streak,H]=useState(0);
 function rotate(step:number){if(!over)S(v=>(v+step+4)%4)}
 function tap(){if(over)return;if(idx===target){const n=score+1;Q(n);H(n);T(v=>(v+1+rand(3))%4);S(v=>(v+1+rand(3))%4)}else O(true)}
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='ArrowLeft'||e.key==='a'){e.preventDefault();rotate(-1)}else if(e.key==='ArrowRight'||e.key==='d'){e.preventDefault();rotate(1)}else if(e.code==='Space'){e.preventDefault();tap()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[over,idx,target,score]);
 return <Frame score={score} restart={()=>{S(0);T(1);Q(0);H(0);O(false)}} tip="Rotate with left/right or A/D, then tap or press Space when your ring matches the target. The target changes after every correct match.">
 <div style={{display:'grid',placeItems:'center',gap:16,padding:25}}>
 <div style={{fontSize:12,color:'#aab4cf'}}>MATCH THIS COLOUR · STREAK {streak}</div>
 <div style={{width:42,height:42,borderRadius:50,background:colors[target],boxShadow:'0 0 30px '+colors[target]}}/>
 <button onClick={tap} disabled={over} style={{width:150,height:150,borderRadius:'50%',border:'13px solid '+colors[idx],background:'#17223c',color:'#fff',fontSize:30,fontWeight:900}}>TAP</button>
 <div style={{display:'flex',gap:8}}><button style={btn} onClick={()=>rotate(-1)} disabled={over}>Rotate left</button><button style={btn} onClick={()=>rotate(1)} disabled={over}>Rotate right</button></div>
 {over&&<b className="win">Wrong colour. Score: {score}</b>}
 </div></Frame>
}
function Helix(){
 const [floor,F]=useState(0),[angle,A]=useState(0),[score,Q]=useState(0),[dead,D]=useState(false),[best,B]=useState(()=>readBest('helix-jump'));
 const gap=(floor*3+1)%4;
 function rotate(step:number){if(!dead)A(v=>(v+step+4)%4)}
 function drop(){if(dead)return;if(angle===gap){const next=score+1;Q(next);if(next>best){B(next);writeBest('helix-jump',next)}F(v=>v+1)}else D(true)}
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A'){e.preventDefault();rotate(-1)}if(e.key==='ArrowRight'||e.key==='d'||e.key==='D'){e.preventDefault();rotate(1)}if(e.code==='Space'){e.preventDefault();drop()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)});
 return <Frame score={score} restart={()=>{F(0);A(0);Q(0);D(false)}} tip="Rotate with the buttons or left/right keys. Drop only when the highlighted gap is aligned with the ball. Each floor changes the gap position.">
 <div style={{textAlign:'center',padding:18}}>
 <div style={{display:'flex',justifyContent:'space-between',color:'#aab4cf',fontSize:12}}><b>FLOOR {floor+1}</b><b>BEST {best}</b></div>
 <div style={{margin:'18px auto',width:220,height:220,borderRadius:'50%',border:'22px dashed #6678a7',borderTopColor:gap===0?'#65d7ad':'#f0a85b',borderRightColor:gap===1?'#65d7ad':'#8a77e9',borderBottomColor:gap===2?'#65d7ad':'#6678a7',borderLeftColor:gap===3?'#65d7ad':'#6678a7',transform:'rotate('+angle*90+'deg)',display:'grid',placeItems:'center',transition:'transform .18s ease-out'}}>
 <div style={{width:58,height:58,borderRadius:'50%',background:'#f2d16b',boxShadow:'0 0 25px #f2d16b88',border:'3px solid #fff'}}/>
 </div>
 <div style={{display:'flex',justifyContent:'center',gap:9,flexWrap:'wrap'}}><button style={btn} onClick={()=>rotate(-1)} disabled={dead}>Rotate left</button><button style={btn} onClick={()=>rotate(1)} disabled={dead}>Rotate right</button><button className="action" onClick={drop} disabled={dead}>Drop</button></div>
 {dead&&<p className="win">Crash! You reached {score} floors. Restart to try again.</p>}
 </div></Frame>
}
function FruitSlice(){
 const make=()=>Array.from({length:3},(_,i)=>({id:i,x:18+rand(64),y:285+rand(35),vx:(rand(11)-5)*.12,vy:-4.5-rand(18)*.12,kind:rand(6)===0?'bomb':'fruit'}));
 const [items,I]=useState(make),[score,Q]=useState(0),[lives,L]=useState(3),[over,O]=useState(false);
 useEffect(()=>{if(over)return;const timer=window.setInterval(()=>I(old=>{
  const moved=old.map(v=>({...v,x:v.x+v.vx,y:v.y+v.vy,vy:v.vy+.17}));
  const missed=moved.filter(v=>v.y>325&&v.kind==='fruit').length;
  if(missed)L(n=>Math.max(0,n-missed));
  const keep=moved.filter(v=>v.y<=325);
  const count=score>=100?2:1;
  const spawn=Array.from({length:Math.max(0,count-(keep.length))},(_,i)=>({id:Date.now()+i+rand(9999),x:18+rand(64),y:305+rand(25),vx:(rand(11)-5)*.12,vy:-4.8-rand(20)*.12-(score>=60?.8:0),kind:rand(score>=80?4:6)===0?'bomb':'fruit'}));
  return [...keep,...spawn];
 }),32);return()=>window.clearInterval(timer)},[over,score]);
 useEffect(()=>{if(lives<=0)O(true)},[lives]);
 function sliceAt(e:React.PointerEvent<HTMLDivElement>){if(over)return;const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*300;const hit=items.find(v=>Math.hypot((v.x-x)*r.width/100,v.y-y)<24);if(!hit)return;if(hit.kind==='bomb'){O(true);return}I(v=>v.filter(t=>t.id!==hit.id));Q(v=>v+10)}
 return <Frame score={score} restart={()=>{I(make());Q(0);L(3);O(false)}} tip="Swipe through fruit as it launches and falls. Avoid bombs and missed fruit; waves become faster as your score rises.">
 <div onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);sliceAt(e)}} onPointerMove={e=>{if(e.buttons===1)sliceAt(e)}} style={{height:300,position:'relative',overflow:'hidden',borderRadius:14,background:'linear-gradient(#203a62,#111d35)',touchAction:'none',border:'1px solid #ffffff1c'}}>
 <div style={{position:'absolute',top:10,left:12,color:'#dbe5ff',fontWeight:800,fontSize:12,zIndex:2}}>LIVES {lives}</div>
 {items.map(v=><div key={v.id} style={{position:'absolute',left:v.x+'%',top:v.y,width:42,height:42,display:'grid',placeItems:'center',transform:'translate(-50%,-50%)',borderRadius:'50%',background:v.kind==='bomb'?'radial-gradient(circle at 35% 30%,#8994a9,#20283a 65%)':'radial-gradient(circle at 35% 30%,#fff0b5,#f07870 65%)',border:'2px solid #ffffff55',fontSize:22,boxShadow:'0 5px 14px #0005',pointerEvents:'none'}}>{v.kind==='bomb'?'✹':'✦'}</div>)}
 </div>{over&&<p className="win">{lives<=0?'Out of lives.':'Bomb hit.'} Final score: {score}</p>}</Frame>
}
function Tower(){
 const [width,W]=useState(72),[offset,X]=useState(14),[dir,D]=useState(1),[score,Q]=useState(0),[over,O]=useState(false);
 const [stack,S]=useState([{x:14,w:72}]);
 const speed=Math.min(4.8,1.5+score*.12);
 useEffect(()=>{if(over)return;const t=window.setInterval(()=>{X(x=>{const max=100-width,n=x+dir*speed;if(n<0||n>max){D(v=>-v);return Math.max(0,Math.min(max,n))}return n})},25);return()=>window.clearInterval(t)},[dir,width,over,speed]);
 function drop(){if(over)return;const previous=stack[stack.length-1],left=Math.max(offset,previous.x),right=Math.min(offset+width,previous.x+previous.w),overlap=right-left;if(overlap<8){O(true);return}const nextWidth=overlap;S(v=>[...v,{x:left,w:nextWidth}]);W(nextWidth);X(0);D(1);Q(v=>v+1)}
 return <Frame score={score} restart={()=>{W(72);X(14);D(1);Q(0);O(false);S([{x:14,w:72}])}} tip="Drop the moving block so it overlaps the block below. Overhang is trimmed and the block moves faster after each successful level.">
 <div style={{height:250,position:'relative',maxWidth:360,margin:'14px auto',borderBottom:'2px solid #647493',background:'linear-gradient(180deg,#18243d,#202d49)',borderRadius:12,overflow:'hidden'}}>
 {stack.map((p,i)=><div key={i} style={{position:'absolute',bottom:10+i*17,left:p.x+'%',width:p.w+'%',height:15,borderRadius:4,background:palette[i%palette.length],boxShadow:'inset 0 2px #ffffff45,0 3px 8px #0004'}}/> )}
 {!over&&<div style={{position:'absolute',bottom:10+stack.length*17,left:offset+'%',width:width+'%',height:15,borderRadius:4,background:'#b6a5ff',boxShadow:'0 0 16px #a997ff77'}}/>}
 <div style={{position:'absolute',top:10,left:12,color:'#b8c4df',fontSize:11}}>LEVEL {score+1} · SPEED {speed.toFixed(1)}</div>
 </div><div style={{textAlign:'center'}}><button className="action" onClick={drop} disabled={over}>Drop block</button>{over&&<p className="win">Tower toppled at level {score+1}. Try again.</p>}</div></Frame>
}
function Parking(){type Car={id:string;axis:'h'|'v';x:number;y:number;len:number;color:string};const initial:Car[]=[{id:'YOU',axis:'h',x:0,y:2,len:2,color:'#ef6868'},{id:'A',axis:'v',x:2,y:0,len:2,color:'#6ba5e8'},{id:'B',axis:'v',x:4,y:1,len:2,color:'#d8a65c'},{id:'C',axis:'h',x:1,y:5,len:2,color:'#8bc89b'},{id:'D',axis:'h',x:3,y:4,len:2,color:'#b28de8'},{id:'E',axis:'v',x:0,y:4,len:2,color:'#d887ad'}];const [cars,C]=useState(initial),[sel,S]=useState('YOU'),[moves,M]=useState(0),[won,W]=useState(false);function move(delta:number){if(won)return;const car=cars.find(c=>c.id===sel)!;const x=car.x+(car.axis==='h'?delta:0),y=car.y+(car.axis==='v'?delta:0);if(x<0||y<0||x+(car.axis==='h'?car.len:1)>6||y+(car.axis==='v'?car.len:1)>6)return;const occupied=(xx:number,yy:number)=>cars.some(c=>c.id!==sel&&xx>=c.x&&xx<c.x+(c.axis==='h'?c.len:1)&&yy>=c.y&&yy<c.y+(c.axis==='v'?c.len:1));for(let i=0;i<car.len;i++)if(occupied(x+(car.axis==='h'?i:0),y+(car.axis==='v'?i:0)))return;const next=cars.map(c=>c.id===sel?{...c,x,y}:c);C(next);M(v=>v+1);if(next[0].x>=4)W(true)}return <Frame score={moves} bestScore={won?moves:0} scoreLabel="MOVES" bestMode="min" restart={()=>{C(initial);S('YOU');M(0);W(false)}} tip="Select a vehicle, then slide it one square at a time. Clear the red car's lane to the right exit."><div style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:3,width:'min(100%,360px)',margin:'15px auto',padding:7,background:'#344565',borderRadius:12}}>{Array.from({length:36},(_,i)=>{const x=i%6,y=Math.floor(i/6),car=cars.find(c=>x>=c.x&&x<c.x+(c.axis==='h'?c.len:1)&&y>=c.y&&y<c.y+(c.axis==='v'?c.len:1));return <button key={i} onClick={()=>car&&S(car.id)} style={{height:48,padding:0,border:car?'2px solid '+(sel===car.id?'#fff':'#ffffff30'):'1px solid #ffffff09',borderRadius:5,background:car?car.color:'#1a2741',color:'#fff',fontSize:10}}>{car?.id=== 'YOU'?'EXIT':car?.id||''}</button>})}</div><div style={{display:'flex',justifyContent:'center',gap:8}}>{[-1,1].map(d=><button key={d} style={btn} onClick={()=>move(d)}>{d<0?'Slide back':'Slide forward'}</button>)}</div>{won&&<p className="win">Exit cleared in {moves} moves.</p>}</Frame>}
function OneLine(){const [path,P]=useState<number[]>([]),[done,D]=useState(false);const target=[0,1,2,7,12,11,10,5];function tap(n:number){if(done)return;if(path.length===0&&n!==0)return;if(n===0&&path.length===target.length&&path.every((v,i)=>v===target[i])){D(true);return}if(path.includes(n))return;const next=[...path,n];if(target[next.length-1]!==n){P([]);return}P(next)}return <Frame score={path.length} restart={()=>{P([]);D(false)}} tip="Trace the connected route through all marked dots without visiting a dot twice. Return to the start to finish."><div style={{...gridStyle,gridTemplateColumns:'repeat(5,1fr)',maxWidth:330}}>{Array.from({length:25},(_,i)=><button key={i} onClick={()=>tap(i)} style={{height:52,borderRadius:50,border:'2px solid '+(path.includes(i)?'#b9a6ff':'#657493'),background:path.includes(i)?'#8d78e8':'#202d49',color:'#fff'}}>{[0,1,2,7,12,11,10,5].includes(i)?'●':''}</button>)}</div>{done&&<p className="win">Route completed!</p>}</Frame>}
function FlyingBird(){
 const initial=()=>({y:108,vy:0,pipeX:330,gapTop:70,score:0,over:false});
 const [world,W]=useState(initial);
 useEffect(()=>{if(world.over)return;const t=window.setInterval(()=>W(v=>{
  if(v.over)return v;
  const vy=v.vy+.28,y=v.y+vy,speed=3+Math.min(2.2,v.score*.055),pipeX=v.pipeX-speed,gap= Math.max(64,88-v.score*.35);
  let score=v.score,gapTop=v.gapTop;
  if(pipeX+38<48&&v.pipeX+38>=48)score++;
  if(pipeX<-40){gapTop=28+rand(120);return {y,vy,pipeX:330,gapTop,score,over:y<0||y+24>230}}
  const hitX=pipeX<72&&pipeX+38>48,hitGap=y>=gapTop&&y+24<=gapTop+gap;
  return {y,vy,pipeX,gapTop,score,over:y<0||y+24>230||(hitX&&!hitGap)};
 }),30);return()=>window.clearInterval(t)},[world.over]);
 function flap(){if(world.over){W(initial());return}W(v=>({...v,vy:-4.8}))}
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.code==='Space'||e.key==='ArrowUp'){e.preventDefault();flap()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[world.over]);
 const gap=Math.max(64,88-world.score*.35);
 return <Frame score={world.score} restart={()=>W(initial())} tip="Tap, click, Space or Up to flap. Gravity pulls you down; time each flap to pass the moving pipes. Pipes get faster and gaps narrower as you score.">
 <div role="button" tabIndex={0} aria-label="Tap to flap" onPointerDown={flap} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();flap()}}} style={{height:230,position:'relative',overflow:'hidden',borderRadius:12,background:'linear-gradient(#5c9cc9,#c4e5d8)',cursor:'pointer',touchAction:'manipulation'}}>
 <div style={{position:'absolute',left:48,top:world.y,width:25,height:25,borderRadius:'50%',background:'#f5d66e',border:'3px solid #fff',boxShadow:'0 2px 7px #2347'}}/>
 <div style={{position:'absolute',left:world.pipeX,top:0,width:38,height:world.gapTop,background:'linear-gradient(90deg,#397d58,#69b67a)',border:'2px solid #286746',borderTop:0}}/>
 <div style={{position:'absolute',left:world.pipeX,top:world.gapTop+gap,bottom:0,width:38,background:'linear-gradient(90deg,#397d58,#69b67a)',border:'2px solid #286746',borderBottom:0}}/>
 <div style={{position:'absolute',top:8,left:0,right:0,textAlign:'center',fontWeight:800,color:'#16344a'}}>{world.score}</div>
 <div style={{position:'absolute',bottom:8,left:0,right:0,textAlign:'center',color:'#16344a',fontSize:11}}>TAP TO FLAP</div>
 </div>{world.over&&<p className="win">Flight ended. Score {world.score}. Tap the game or restart to try again.</p>}</Frame>
}
function Bubble(){
 const make=()=>Array.from({length:42},(_,i)=>Math.floor(i/7)<3?rand(4):-1);
 const [b,B]=useState(make),[score,Q]=useState(0),[shot,S]=useState(rand(4)),[over,O]=useState(false),[won,W]=useState(false),[shots,H]=useState(0);
 function fire(col:number){
  if(over||won)return;
  const next=[...b];let last=-1;
  for(let row=0;row<6;row++)if(next[row*7+col]>=0)last=row;
  const row=last+1;
  if(row>=6){if(next.every(v=>v>=0))O(true);return}
  const start=row*7+col,color=shot;next[start]=color;
  const stack=[start],group:number[]=[],seen=new Set<number>();
  while(stack.length){
   const k=stack.pop()!;
   if(k<0||k>=42||seen.has(k)||next[k]!==color)continue;
   seen.add(k);group.push(k);const x=k%7,y=Math.floor(k/7);
   if(x>0)stack.push(k-1);if(x<6)stack.push(k+1);if(y>0)stack.push(k-7);if(y<5)stack.push(k+7);
  }
  let gained=0;
  if(group.length>=3){
   group.forEach(k=>next[k]=-1);gained=group.length*10;
   // Bubbles not connected to the ceiling fall away after a match.
   const attached=new Set<number>(),queue:number[]=[];
   for(let x=0;x<7;x++)if(next[x]>=0){attached.add(x);queue.push(x)}
   while(queue.length){
    const k=queue.pop()!,x=k%7,y=Math.floor(k/7);
    for(const n of [x>0?k-1:-1,x<6?k+1:-1,y>0?k-7:-1,y<5?k+7:-1]){
     if(n>=0&&next[n]>=0&&!attached.has(n)){attached.add(n);queue.push(n)}
    }
   }
   let dropped=0;
   for(let k=0;k<42;k++)if(next[k]>=0&&!attached.has(k)){next[k]=-1;dropped++}
   gained+=dropped*15;
  }
  const remaining=next.filter(v=>v>=0).length,newShots=shots+1;
  B(next);Q(v=>v+gained);S(rand(4));H(newShots);
  if(remaining===0)W(true);
  else if(next.some((v,k)=>v>=0&&Math.floor(k/7)===5)||next.every(v=>v>=0))O(true);
 }
 const remaining=b.filter(v=>v>=0).length;
 return <Frame score={score} restart={()=>{B(make());Q(0);S(rand(4));O(false);W(false);H(0)}} tip="Choose a column to launch the next bubble upward. Match 3 or more connected bubbles of the same colour; unsupported bubbles then fall. Keep bubbles above the bottom row.">
 <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:5,width:'min(100%,390px)',margin:'14px auto',padding:8,borderRadius:12,background:'#17243e'}}>
 {b.map((v,i)=><button key={i} disabled={over||won} onClick={()=>fire(i%7)} aria-label={'Shoot into column '+(i%7+1)} style={{aspectRatio:'1',borderRadius:'50%',border:'2px solid #ffffff44',background:v<0?'transparent':palette[v],opacity:v<0?0:1}}/>)}
 </div>
 <div style={{display:'flex',justifyContent:'center',alignItems:'center',gap:12,flexWrap:'wrap'}}><span style={{color:'#aab4cf',fontSize:12}}>NEXT</span><span style={{width:28,height:28,borderRadius:'50%',background:palette[shot],border:'2px solid #fff'}}/><span style={{color:'#aab4cf',fontSize:12}}>LEFT {remaining}</span><span style={{color:'#aab4cf',fontSize:12}}>SHOTS {shots}</span></div>
 {won&&<p className="win">Board cleared. You win!</p>}{over&&<p className="win">Bubbles reached the bottom. Game over.</p>}
 </Frame>
}
function Knife(){
 const [hits,H]=useState(0),[rotation,R]=useState(0),[knives,K]=useState<number[]>([]),[over,O]=useState(false);
 useEffect(()=>{if(over)return;const t=window.setInterval(()=>R(v=>(v+1.4+Math.min(hits,20)*.12)%360),30);return()=>window.clearInterval(t)},[over,hits]);
 function throwKnife(){if(over)return;const impact=(270-rotation+360)%360;if(knives.some(v=>{const d=Math.abs(v-impact);return Math.min(d,360-d)<18})){O(true);return}K(v=>[...v,impact]);H(v=>v+1)}
 return <Frame score={hits} restart={()=>{H(0);R(0);K([]);O(false)}} tip="The target rotates continuously. Tap Throw when ready; knives stick at the impact point. Avoid existing blades as the target speeds up.">
 <div style={{display:'grid',placeItems:'center',padding:18}}>
 <div style={{width:210,height:210,borderRadius:'50%',background:'radial-gradient(circle,#c58b5d 0 68%,#70432f 69% 100%)',border:'9px solid #d49a65',position:'relative',transform:'rotate('+rotation+'deg)',boxShadow:'0 12px 28px #0005'}}>
 <div style={{position:'absolute',left:'50%',top:'50%',width:8,height:8,borderRadius:'50%',background:'#f7d6a2',transform:'translate(-50%,-50%)'}}/>
 {knives.map((a,i)=><span key={i} style={{position:'absolute',left:'50%',top:'50%',width:5,height:82,background:'linear-gradient(90deg,#aeb9c9,#fff,#9aa7bb)',transformOrigin:'top center',transform:'rotate('+a+'deg)',borderRadius:4,boxShadow:'0 2px 4px #0008'}}/>)}
 </div>
 <button className="action" onClick={throwKnife} disabled={over} style={{marginTop:20}}>Throw knife</button>
 {over&&<p className="win">Collision! {hits} successful throws. Restart to play again.</p>}
 </div></Frame>
}
function Sudoku(){
 const puzzle=[5,3,0,0,7,0,0,0,0,6,0,0,1,9,5,0,0,0,0,9,8,0,0,0,0,6,0,8,0,0,0,6,0,0,0,3,4,0,0,8,0,3,0,0,1,7,0,0,0,2,0,0,0,6,0,6,0,0,0,0,2,8,0,0,0,0,4,1,9,0,0,5,0,0,0,0,8,0,0,7,9];
 const [b,B]=useState(puzzle),[sel,S]=useState(0),[message,M]=useState('');
 function valid(board:number[]){
  for(let r=0;r<9;r++){const vals=board.slice(r*9,r*9+9).filter(Boolean);if(new Set(vals).size!==vals.length)return false}
  for(let col=0;col<9;col++){const vals=Array.from({length:9},(_,r)=>board[r*9+col]).filter(Boolean);if(new Set(vals).size!==vals.length)return false}
  for(let br=0;br<3;br++)for(let bc=0;bc<3;bc++){const vals:number[]=[];for(let r=0;r<3;r++)for(let col=0;col<3;col++){const v=board[(br*3+r)*9+bc*3+col];if(v)vals.push(v)}if(new Set(vals).size!==vals.length)return false}
  return true;
 }
 function canPlace(index:number,value:number){
  const row=Math.floor(index/9),col=index%9;
  for(let i=0;i<9;i++)if((i!==col&&b[row*9+i]===value)||(i!==row&&b[i*9+col]===value))return false;
  const br=Math.floor(row/3)*3,bc=Math.floor(col/3)*3;
  for(let r=br;r<br+3;r++)for(let x=bc;x<bc+3;x++){const i=r*9+x;if(i!==index&&b[i]===value)return false}
  return true;
 }
 const complete=b.every(Boolean)&&valid(b);
 function enter(value:number){
  if(puzzle[sel])return;
  if(!canPlace(sel,value)){M('That digit conflicts with this row, column or 3×3 box.');return}
  const next=[...b];next[sel]=value;B(next);M('');
 }
 return <Frame score={b.filter(Boolean).length-puzzle.filter(Boolean).length} restart={()=>{B(puzzle);S(0);M('')}} tip="Fill every empty cell with 1–9. Each row, column and 3×3 box must contain each digit once. Conflicting entries are rejected.">
 <div style={{...gridStyle,gridTemplateColumns:'repeat(9,1fr)',maxWidth:360,gap:2}}>{b.map((v,i)=><button key={i} onClick={()=>{S(i);M('')}} aria-label={'Cell '+(Math.floor(i/9)+1)+','+(i%9+1)+(v?', '+v:' empty')} style={{height:36,padding:0,border:'1px solid #657493',background:sel===i?'#6c5ab4':v?'#283653':'#18243b',color:puzzle[i]?'#fff':'#bce5ff',fontWeight:800,outline:sel===i?'2px solid #c5b7ff':'none'}}>{v||''}</button>)}</div>
 <div style={{display:'flex',justifyContent:'center',gap:5,flexWrap:'wrap'}}>{Array.from({length:9},(_,i)=><button key={i} style={btn} disabled={!!puzzle[sel]||complete} onClick={()=>enter(i+1)}>{i+1}</button>)}<button style={btn} disabled={!!puzzle[sel]||complete} onClick={()=>{const next=[...b];next[sel]=0;B(next);M('')}}>Erase</button></div>
 {message&&<p className="win" style={{background:'#e36c6c18',borderColor:'#e36c6c55',color:'#ffb2b2'}}>{message}</p>}
 {complete&&<p className="win">Puzzle solved correctly. Every row, column and box is valid.</p>}
 </Frame>
}
function BlockBlast(){
 const shapes=[[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2]]];
 const [b,B]=useState(Array(64).fill(false)),[score,Q]=useState(0),[shape,S]=useState(0),[dead,D]=useState(false);
 function canPlace(board:boolean[],shapeId:number){return Array.from({length:64},(_,i)=>{const x=i%8,y=Math.floor(i/8);return shapes[shapeId].every(([dx,dy])=>x+dx<8&&y+dy<8&&!board[(y+dy)*8+x+dx])}).some(Boolean)}
 function place(i:number){if(dead)return;const x=i%8,y=Math.floor(i/8),cells=shapes[shape];if(cells.some(([dx,dy])=>x+dx>7||y+dy>7||b[(y+dy)*8+x+dx]))return;const n=[...b];cells.forEach(([dx,dy])=>n[(y+dy)*8+x+dx]=true);
  const fullRows=Array.from({length:8},(_,r)=>r).filter(r=>n.slice(r*8,r*8+8).every(Boolean));
  const fullCols=Array.from({length:8},(_,c)=>c).filter(c=>Array.from({length:8},(_,r)=>n[r*8+c]).every(Boolean));
  for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(fullRows.includes(r)||fullCols.includes(c))n[r*8+c]=false;
  const next=(shape+1)%3;B(n);Q(v=>v+cells.length*10+(fullRows.length+fullCols.length)*100);S(next);if(!canPlace(n,next))D(true);
 }
 return <Frame score={score} restart={()=>{B(Array(64).fill(false));Q(0);S(0);D(false)}} tip="Place each block on the grid. Complete full rows or columns to clear them. The round ends when the next shape has no legal placement.">
 <div style={{...gridStyle,gridTemplateColumns:'repeat(8,1fr)',maxWidth:360}}>{b.map((v,i)=><button key={i} disabled={dead} onClick={()=>place(i)} aria-label={'Board cell '+(i+1)} style={{aspectRatio:'1',borderRadius:4,border:'1px solid #ffffff12',background:v?'#8b78e7':'#25324f'}}/>)}</div>
 <p style={{textAlign:'center',color:'#aab4cf'}}>Next shape: {['Square','Line','Column'][shape]}</p>{dead&&<p className="win">No room for the next block. Game over — score {score}.</p>}
 </Frame>
}
function WordSearch(){ const words=['CAT','SUN','MAP'],letters=['C','A','T','Q','R','S','U','N','P','M','A','P','D','E','F','G'];
 const [found,F]=useState<string[]>([]),[pick,P]=useState<number[]>([]);
 function choose(i:number){if(pick.includes(i))return;
  if(pick.length){const last=pick[pick.length-1],adjacent=Math.abs(Math.floor(last/4)-Math.floor(i/4))+Math.abs(last%4-i%4)===1;
   if(!adjacent){P([]);if(letters[i]===words.find(w=>!found.includes(w))?.[0])P([i]);return}}
  const next=[...pick,i],s=next.map(j=>letters[j]).join(''),word=words.find(w=>w===s&&!found.includes(w));
  if(word){F(v=>[...v,word]);P([])}else if(words.some(w=>w.startsWith(s)))P(next);else P(letters[i]===words.find(w=>!found.includes(w))?.[0]?[i]:[])
 }
 return <Frame score={found.length} restart={()=>{F([]);P([])}} tip="Find CAT, SUN and MAP by selecting neighbouring letters in sequence. Wrong paths reset automatically."><div style={{display:'flex',justifyContent:'center',gap:12,margin:12,color:'#b6c3df'}}>Find: {words.map(w=><b key={w} style={{color:found.includes(w)?'#82e0bd':'#fff',textDecoration:found.includes(w)?'line-through':'none'}}>{w}</b>)}</div><div style={{...gridStyle,gridTemplateColumns:'repeat(4,1fr)',maxWidth:300}}>{letters.map((v,i)=><button key={i} onClick={()=>choose(i)} style={{height:58,...btn,background:pick.includes(i)?'#7664d4':'#263654',fontSize:20}}>{v}</button>)}</div>{found.length===3&&<p className="win">All words found!</p>}</Frame>
}
function Mahjong(){
 const symbols=['竹','日','月','山','水','花','風','鳥'];
 const [tiles,T]=useState(()=>reshuffle([...symbols,...symbols])),[pick,P]=useState<number|null>(null),[score,Q]=useState(0);
 function open(i:number){return !!tiles[i]&&(i%4===0||!tiles[i-1]||i%4===3||!tiles[i+1])}
 function hasPair(board:string[]){for(let i=0;i<board.length;i++)if(board[i]&&openOn(board,i))for(let j=i+1;j<board.length;j++)if(board[i]===board[j]&&openOn(board,j))return true;return false}
 function openOn(board:string[],i:number){return !!board[i]&&(i%4===0||!board[i-1]||i%4===3||!board[i+1])}
 function reshuffle(board:string[]){const remaining=board.filter(Boolean);let next=board.slice();for(let attempt=0;attempt<1000;attempt++){const shuffled=shuffle(remaining);next=Array(16).fill('');let k=0;for(let i=0;i<16;i++)if(board[i])next[i]=shuffled[k++];if(hasPair(next))return next}return next}
 function choose(i:number){if(!open(i))return;if(pick===null){P(i);return}if(pick===i){P(null);return}if(open(pick)&&tiles[pick]===tiles[i]){const n=[...tiles];n[pick]='';n[i]='';T(n);Q(v=>v+1);P(null);return}P(i)}
 const remaining=tiles.filter(Boolean).length,stuck=remaining>0&&!hasPair(tiles);
 return <Frame score={score} restart={()=>{T(reshuffle([...symbols,...symbols]));P(null);Q(0)}} tip="A tile is playable when its left or right side is open. Match two identical playable tiles. If no pair is available, shuffle the remaining tiles.">
 <div style={{...gridStyle,gridTemplateColumns:'repeat(4,1fr)',maxWidth:340}}>{tiles.map((v,i)=><button key={i} disabled={!open(i)} onClick={()=>choose(i)} style={{height:72,...btn,background:pick===i?'#7965d2':'#e4d7b7',color:'#39415a',fontSize:22,opacity:v?(open(i)?1:.45):0.08,border:pick===i?'3px solid #fff':'1px solid #ffffff25'}}>{v}</button>)}</div>
 {stuck&&<div style={{textAlign:'center'}}><p className="win">No matching open pair remains.</p><button className="action" onClick={()=>{T(reshuffle(tiles));P(null)}}>Shuffle remaining tiles</button></div>}
 {remaining===0&&<p className="win">All tiles cleared!</p>}
 </Frame>
}
function Doodle(){
 const initial=()=>({x:50,y:210,vy:0,platforms:[{x:38,y:238,w:24},{x:12,y:178,w:20},{x:62,y:120,w:20},{x:28,y:62,w:20}],height:0,over:false});
 const [game,G]=useState(initial),[dir,D]=useState(0);
 useEffect(()=>{if(game.over)return;const t=window.setInterval(()=>G(v=>{
  if(v.over)return v;
  let x=v.x+dir*2.1,vy=v.vy+.34,y=v.y+vy,platforms=v.platforms.map(p=>({...p,y:p.y+Math.max(0.7,Math.abs(v.vy)*.08)})),height=v.height;
  if(x<0)x=100;if(x>100)x=0;
  const previous=v.y+24;
  for(const p of platforms)if(v.vy>0&&previous<=p.y&&y+24>=p.y&&x+5>=p.x&&x-5<=p.x+p.w){y=p.y-24;vy=-8.4}
  if(y<120){const shift=120-y;y=120;platforms=platforms.map(p=>({...p,y:p.y+shift}));height+=shift}
  platforms=platforms.filter(p=>p.y<300);
  while(platforms.length<5){const top=Math.min(...platforms.map(p=>p.y));platforms.push({x:rand(78),y:top-58-rand(28),w:17+rand(8)})}
  return {x,y,vy,platforms,height,over:y>275};
 }),30);return()=>window.clearInterval(t)},[game.over,dir]);
 useEffect(()=>{const down=(e:KeyboardEvent)=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();D(e.key==='ArrowLeft'?-1:1)}};const up=(e:KeyboardEvent)=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')D(0)};window.addEventListener('keydown',down);window.addEventListener('keyup',up);return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up)}},[]);
 return <Frame score={Math.floor(game.height/10)} restart={()=>{G(initial());D(0)}} tip="Hold left/right or use the on-screen controls to steer. Land on platforms to bounce automatically. Platforms scroll faster as you climb.">
 <div onPointerMove={e=>{if(e.buttons){const r=e.currentTarget.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*100;D(x<game.x?-1:1)}}} onPointerUp={()=>D(0)} style={{height:300,position:'relative',overflow:'hidden',borderRadius:12,background:'linear-gradient(#304b77,#17243e)',touchAction:'none'}}>
 <div style={{position:'absolute',top:10,left:12,color:'#dbe5ff',fontSize:12,fontWeight:800}}>HEIGHT {Math.floor(game.height/10)} m</div>
 {game.platforms.map((p,i)=><div key={i} style={{position:'absolute',left:p.x+'%',top:p.y,width:p.w+'%',height:8,borderRadius:8,background:'#81d5ae',boxShadow:'0 3px 8px #0004'}}/> )}
 <div style={{position:'absolute',left:game.x+'%',top:game.y,width:24,height:24,transform:'translateX(-50%)',borderRadius:'50%',background:'#f2d16b',border:'3px solid #fff',boxShadow:'0 0 12px #f2d16b88'}}/>
 {game.over&&<div style={{position:'absolute',inset:0,display:'grid',placeItems:'center',background:'#080e1dcc',color:'#fff',fontWeight:900}}>FALLEN — RESTART</div>}
 </div><div style={{display:'flex',justifyContent:'center',gap:10,marginTop:12}}><button style={btn} disabled={game.over} onPointerDown={()=>D(-1)} onPointerUp={()=>D(0)} onPointerLeave={()=>D(0)}>← Left</button><button style={btn} disabled={game.over} onPointerDown={()=>D(1)} onPointerUp={()=>D(0)} onPointerLeave={()=>D(0)}>Right →</button></div>
 </Frame>
}
function Match3(){
 const findMatches=(board:number[])=>{
  const found=new Set<number>();
  for(let r=0;r<6;r++)for(let col=0;col<6;col++){
   const k=r*6+col;
   if(col<4&&board[k]>=0&&board[k]===board[k+1]&&board[k]===board[k+2]){let end=col+2;while(end+1<6&&board[r*6+end+1]===board[k])end++;for(let x=col;x<=end;x++)found.add(r*6+x)}
   if(r<4&&board[k]>=0&&board[k]===board[k+6]&&board[k]===board[k+12]){let end=r+2;while(end+1<6&&board[(end+1)*6+col]===board[k])end++;for(let y=r;y<=end;y++)found.add(y*6+col)}
  }
  return found;
 };
 const hasMove=(board:number[])=>{
  for(let i=0;i<36;i++)for(const j of [i%6<5?i+1:-1,i<30?i+6:-1])if(j>=0){const next=[...board];[next[i],next[j]]=[next[j],next[i]];if(findMatches(next).size)return true}
  return false;
 };
 const make=()=>{for(let tries=0;tries<200;tries++){const board=Array.from({length:36},()=>rand(5));if(!findMatches(board).size&&hasMove(board))return board}return [0,0,2,4,0,2,3,1,0,4,3,3,3,0,3,1,2,1,0,2,4,4,0,3,3,1,2,2,3,4,3,0,3,1,2,2]};
 const [b,B]=useState(make),[sel,S]=useState<number|null>(null),[score,Q]=useState(0),[moves,M]=useState(0),[notice,N]=useState(''),[status,Z]=useState<'playing'|'won'|'lost'>('playing');
 function choose(i:number){
  if(status!=='playing')return;
  if(sel===null){S(i);return}
  if(sel===i){S(null);return}
  if(Math.abs(Math.floor(sel/6)-Math.floor(i/6))+Math.abs(sel%6-i%6)!==1){S(i);return}
  const next=[...b];[next[sel],next[i]]=[next[i],next[sel]];
  let cleared=findMatches(next);
  if(!cleared.size){S(null);N('No match formed. Try a different adjacent gem.');return}
  let gained=0,rounds=0;
  while(cleared.size&&rounds<20){
   gained+=cleared.size*10;cleared.forEach(k=>next[k]=-1);
   for(let col=0;col<6;col++){const remaining:number[]=[];for(let row=5;row>=0;row--)if(next[row*6+col]>=0)remaining.push(next[row*6+col]);for(let row=5;row>=0;row--)next[row*6+col]=remaining[5-row]??rand(5)}
   cleared=findMatches(next);rounds++;
  }
  const newScore=score+gained,newMoves=moves+1;
  if(!hasMove(next)){B(make());N('No legal swaps remained, so the board was refreshed.')}else{B(next);N('')}
  Q(newScore);M(newMoves);S(null);
  if(newScore>=300)Z('won');else if(newMoves>=25)Z('lost');
 }
 return <Frame score={score} restart={()=>{B(make());S(null);Q(0);M(0);N('');Z('playing')}} tip="Swap adjacent gems to make a line of 3 or more. Matches clear, gems fall and cascades score bonus points. Reach 300 points within 25 valid swaps.">
 <div style={{display:'flex',justifyContent:'space-between',maxWidth:360,margin:'0 auto',color:'#b9c5df',fontSize:12}}><b>SWAPS {moves}/25</b><b>TARGET 300</b></div>
 <div style={{...gridStyle,gridTemplateColumns:'repeat(6,1fr)',maxWidth:360}}>{b.map((v,i)=><button key={i} disabled={status!=='playing'} onClick={()=>choose(i)} aria-label={'Gem '+(i+1)} style={{aspectRatio:'1',borderRadius:10,border:sel===i?'3px solid white':'1px solid #ffffff20',background:palette[v],fontSize:20}}>◆</button>)}</div>
 {notice&&<p className="tip">{notice}</p>}
 {status==='won'&&<p className="win">Target reached! You scored {score} points in {moves} swaps.</p>}
 {status==='lost'&&<p className="win">Out of swaps. Final score: {score}. Restart to try again.</p>}
 </Frame>
}
function WaterSort(){
 const make=()=>{
  // Reverse-scramble a solved board. Each inverse step leaves its source
  // empty or showing the same colour, so the corresponding forward pour
  // is legal. Reversing these steps gives a guaranteed solution.
  let tubes:number[][]=[0,1,2,3].map(v=>Array(4).fill(v)).concat([[]]);
  let previous:[number,number]|null=null;
  for(let step=0;step<64;step++){
   const candidates:[number,number][]=[];
   for(let from=0;from<5;from++){
    const source=tubes[from];if(!source.length)continue;
    const color=source[source.length-1];let run=1;
    for(let i=source.length-2;i>=0&&source[i]===color;i--)run++;
    if(source.length>1&&run===1)continue;
    for(let to=0;to<5;to++){
     if(from===to||tubes[to].length>=4)continue;
     if(previous&&previous[0]===to&&previous[1]===from)continue;
     candidates.push([from,to]);
    }
   }
   if(!candidates.length)break;
   const [from,to]=candidates[rand(candidates.length)],next=tubes.map(tube=>[...tube]);
   next[to].push(next[from].pop()!);tubes=next;previous=[from,to];
  }
  return tubes;
 };
 const [t,T]=useState(make),[sel,S]=useState<number|null>(null),[moves,M]=useState(0),[history,H]=useState<number[][][]>([]),[message,N]=useState('');
 const won=t.every(tube=>!tube.length||(tube.length===4&&tube.every(v=>v===tube[0])));
 function choose(i:number){
  if(won)return;
  if(sel===null){if(t[i].length){S(i);N('')}return}
  if(sel===i){S(null);return}
  const next=t.map(tube=>[...tube]),color=next[sel][next[sel].length-1];
  if(color!==undefined&&next[i].length<4&&(!next[i].length||next[i][next[i].length-1]===color)){
   H(old=>[...old,t.map(tube=>[...tube])]);next[sel].pop();next[i].push(color);T(next);M(v=>v+1);N('');
  }else N('Pour onto the same colour or an empty tube with room.');
  S(null);
 }
 function undo(){if(!history.length)return;T(history[history.length-1].map(tube=>[...tube]));H(v=>v.slice(0,-1));M(v=>Math.max(0,v-1));S(null);N('Move undone.')}
 return <Frame score={moves} bestScore={won?moves:0} scoreLabel="MOVES" bestMode="min" restart={()=>{T(make());S(null);M(0);H([]);N('')}} tip="Tap a tube, then a destination. Pour one top ball onto the same colour or into an empty tube. Sort all four colours; undo a move if you need to recover.">
 <div style={{display:'flex',justifyContent:'center',gap:10,flexWrap:'wrap',padding:22}}>{t.map((tube,i)=><button key={i} aria-label={'Tube '+(i+1)+(sel===i?', selected':'')} data-count={tube.length} data-top-color={tube[tube.length-1]??''} onClick={()=>choose(i)} style={{width:48,height:150,display:'flex',flexDirection:'column-reverse',gap:3,padding:4,border:'2px solid '+(sel===i?'#fff':'#8b9bb8'),borderTop:0,borderRadius:'0 0 12px 12px',background:'#17243d'}}>{tube.map((v,j)=><span key={j} style={{height:32,borderRadius:5,background:palette[v]}}/>)}</button>)}</div>
 <div style={{display:'flex',justifyContent:'center',gap:8}}><button style={btn} onClick={undo} disabled={!history.length}>Undo move</button><span style={{color:'#aab4cf',alignSelf:'center',fontSize:12}}>UNDO {history.length}</span></div>
 {message&&<p className="tip" role="status">{message}</p>}{won&&<p className="win">All water sorted! Puzzle complete in {moves} moves.</p>}
 </Frame>
}
function Merge(){
 const initial=()=>{const a=Array(16).fill(0);a[5]=2;a[6]=2;return a};
 const [b,B]=useState(initial),[sel,S]=useState<number|null>(null),[score,Q]=useState(0);
 const over=b.every(Boolean)&&!b.some((v,i)=>v>0&&((i%4<3&&b[i+1]===v)||(i<12&&b[i+4]===v)));
 function addTile(){if(over)return;const empty=b.map((v,i)=>v===0?i:-1).filter(i=>i>=0);if(!empty.length)return;const n=[...b];n[empty[rand(empty.length)]]=Math.random()<.9?2:4;B(n)}
 function choose(i:number){if(over)return;if(!b[i]){S(null);return}if(sel===null){S(i);return}if(sel===i){S(null);return}
  const adjacent=Math.abs(Math.floor(sel/4)-Math.floor(i/4))+Math.abs(sel%4-i%4)===1;  if(adjacent&&b[sel]===b[i]){const n=[...b],value=n[sel]*2;n[sel]=value;n[i]=0;B(n);Q(v=>v+value);S(null)}else S(i)
 }
 return <Frame score={score} restart={()=>{B(initial());S(null);Q(0)}} tip="Select a numbered tile, then an adjacent tile with the same value. They merge into a doubled tile. Add new tiles to keep playing."><div style={{...gridStyle,gridTemplateColumns:'repeat(4,1fr)',maxWidth:340}}>{b.map((v,i)=><button key={i} onClick={()=>choose(i)} aria-label={'Cell '+(i+1)+(v?', '+v:' empty')} style={{height:65,...btn,background:sel===i?'#a18be8':v?'#7968ba':'#1c2944',border:sel===i?'2px solid #fff':'1px solid #ffffff25',fontSize:20}}>{v||''}</button>)}</div><div style={{textAlign:'center'}}><button className="action" onClick={addTile} disabled={over||b.every(Boolean)}>Add tile</button></div>{over&&<p className="win">No adjacent matching tiles remain. Game over — score {score}.</p>}</Frame>
}
function Runner(){
 const [lane,L]=useState(1),[obs,O]=useState({step:3,lane:rand(3)}),[score,Q]=useState(0),[dead,D]=useState(false);
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(dead)return;if(e.key==='ArrowLeft'||e.key==='a'){e.preventDefault();L(v=>Math.max(0,v-1))}if(e.key==='ArrowRight'||e.key==='d'){e.preventDefault();L(v=>Math.min(2,v+1))}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[dead]);
 useEffect(()=>{if(dead)return;const t=window.setInterval(()=>O(v=>{if(v.step>0)return {...v,step:v.step-1};if(lane===v.lane){D(true);return v}Q(s=>s+1);return {step:3,lane:rand(3)}}),Math.max(190,520-score*9));return()=>window.clearInterval(t)},[dead,lane,score]);
 return <Frame score={score} restart={()=>{L(1);O({step:3,lane:rand(3)});Q(0);D(false)}} tip="Switch lanes with left/right keys, A/D, or the lane buttons. Avoid the approaching barrier; obstacles arrive faster as your score rises.">
 <div style={{height:220,display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8,padding:10,background:'#1a2946',borderRadius:12}}>
 {[0,1,2].map(i=><div key={i} onClick={()=>!dead&&L(i)} role="button" tabIndex={0} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();L(i)}}} style={{position:'relative',borderRadius:8,background:'#273a5b',border:lane===i?'2px solid #a997ff':'1px solid #ffffff14',cursor:'pointer'}}>
 {obs.lane===i&&<div style={{position:'absolute',top:[18,78,145,184][obs.step],left:5,right:5,height:26,background:'#ed6b72',borderRadius:5,boxShadow:'0 3px 10px #0005'}}/>}
 {lane===i&&<div style={{position:'absolute',bottom:14,left:'35%',width:'30%',height:28,borderRadius:7,background:'#85d7b2',boxShadow:'0 0 12px #85d7b288'}}/>}
 </div>)}</div><div style={{display:'flex',justifyContent:'center',gap:8,marginTop:10}}>{[0,1,2].map(i=><button key={i} style={btn} onClick={()=>L(i)} disabled={dead}>Lane {i+1}</button>)}</div>{dead&&<p className="win">You crashed. Score {score}. Restart to race again.</p>}</Frame>
}
function Brick(){
 const initial=()=>({x:50,y:155,vx:1.8,vy:-2.2,paddle:50,bricks:Array(18).fill(true),score:0,over:false,won:false});
 const [w,W]=useState(initial);
 useEffect(()=>{if(w.over||w.won)return;const t=window.setInterval(()=>W(v=>{
  if(v.over||v.won)return v;
  let x=v.x+v.vx,y=v.y+v.vy,vx=v.vx,vy=v.vy,bricks=[...v.bricks],score=v.score;
  if(x<2){x=2;vx=Math.abs(vx)}else if(x>98){x=98;vx=-Math.abs(vx)}
  if(y<3){y=3;vy=Math.abs(vy)}
  const paddleTop=205,paddleHalf=10;
  if(vy>0&&y>=paddleTop-2&&y<=paddleTop+13&&Math.abs(x-v.paddle)<=paddleHalf){y=paddleTop-2;vy=-Math.abs(vy);vx=Math.max(-4,Math.min(4,vx+(x-v.paddle)*.08))}
  if(y>228)return {...v,x,y,over:true};
  const col=Math.max(0,Math.min(5,Math.floor(x/100*6))),row=Math.floor((y-10)/21),brickTop=10+row*21;
  if(row>=0&&row<3&&y>=brickTop-2&&y<=brickTop+19&&bricks[row*6+col]){bricks[row*6+col]=false;score+=10;vy=-vy}
  const won=bricks.every(z=>!z),speed=Math.min(4.8,Math.hypot(vx,vy)+.015);
  const scale=speed/Math.max(.001,Math.hypot(vx,vy));vx*=scale;vy*=scale;
  return {...v,x,y,vx,vy,bricks,score,over:false,won};
 }),20);return()=>window.clearInterval(t)},[w.over,w.won]);
 function reset(){W(initial())}
 function move(d:number){W(v=>({...v,paddle:Math.max(10,Math.min(90,v.paddle+d))}))}
 function pointPaddle(e:React.PointerEvent<HTMLDivElement>){const r=e.currentTarget.getBoundingClientRect();W(v=>({...v,paddle:Math.max(10,Math.min(90,(e.clientX-r.left)/r.width*100))}))}
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-8:8)}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[]);
 return <Frame score={w.score} restart={reset} tip="Move the paddle with arrow keys, buttons, or drag on the playfield. The ball accelerates slightly after every brick. Clear all 18 bricks to win.">
 <div onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);pointPaddle(e)}} onPointerMove={e=>{if(e.buttons===1)pointPaddle(e)}} style={{height:230,position:'relative',background:'#17243e',borderRadius:12,overflow:'hidden',touchAction:'none'}}>
 <div style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:4,padding:10}}>{w.bricks.map((on,i)=><div key={i} style={{height:17,borderRadius:3,background:on?palette[i%palette.length]:'transparent',boxShadow:on?'inset 0 2px #ffffff55,0 2px 5px #0003':'none'}}/>)}</div>
 <div style={{position:'absolute',left:w.x+'%',top:w.y,width:12,height:12,transform:'translate(-50%,-50%)',borderRadius:'50%',background:'#fff',boxShadow:'0 0 10px #ffffff99'}}/>
 <div style={{position:'absolute',bottom:10,left:w.paddle+'%',width:62,height:10,transform:'translateX(-50%)',borderRadius:8,background:'#a997ff',boxShadow:'0 0 12px #a997ff77'}}/>
 <div style={{position:'absolute',top:4,right:9,color:'#dce5ff',fontSize:10}}>BRICKS {w.bricks.filter(Boolean).length}</div>
 </div><div style={{display:'flex',justifyContent:'center',gap:10,marginTop:12}}><button style={btn} onClick={()=>move(-9)} aria-label="Move paddle left"><ArrowLeft/></button><button style={btn} onClick={()=>move(9)} aria-label="Move paddle right"><ArrowRight/></button></div>
 {w.over&&<p className="win">Ball lost. Score {w.score}. Restart to try again.</p>}{w.won&&<p className="win">All bricks cleared. You win!</p>}
 </Frame>
}
function Paper(){
 const initial=()=>{
  const land=Array(100).fill(false),botLand=Array(100).fill(false);
  for(let y=3;y<=5;y++)for(let x=3;x<=5;x++)land[y*10+x]=true;
  for(let y=0;y<=1;y++)for(let x=0;x<=1;x++)botLand[y*10+x]=true;
  return {pos:44,trail:[] as number[],land,botPos:11,botTrail:[] as number[],botLand,score:0,over:false};
 };
 const [g,G]=useState(initial);
 function step(d:number){
  G(v=>{
   if(v.over)return v;
   const x=v.pos%10,y=Math.floor(v.pos/10),nx=x+(d===-1?-1:d===1?1:0),ny=y+(d===-10?-1:d===10?1:0);
   if(nx<0||nx>9||ny<0||ny>9)return v;
   const n=ny*10+nx;
   if(v.trail.includes(n)||v.botTrail.includes(n)||n===v.botPos)return {...v,over:true};
   const inside=v.land[n],trail=inside?[]:[...v.trail,n],land=[...v.land];
   let score=v.score;
   if(inside&&v.trail.length){
    v.trail.forEach(k=>land[k]=true);
    const seen=new Set<number>(),stack:number[]=[];
    for(let i=0;i<100;i++)if((i%10===0||i%10===9||Math.floor(i/10)===0||Math.floor(i/10)===9)&&!land[i]&&!v.botLand[i]){seen.add(i);stack.push(i)}
    while(stack.length){const k=stack.pop()!,cx=k%10,cy=Math.floor(k/10);for(const m of [cx>0?k-1:-1,cx<9?k+1:-1,cy>0?k-10:-1,cy<9?k+10:-1])if(m>=0&&!land[m]&&!v.botLand[m]&&!seen.has(m)){seen.add(m);stack.push(m)}}
    let captured=0;for(let i=0;i<100;i++)if(!seen.has(i)&&!v.botLand[i]&&!land[i]){land[i]=true;captured++}
    score+=captured*10;
   }
   const dirs=[-10,1,10,-1].sort(()=>Math.random()-.5);
   const options=dirs.map(delta=>v.botPos+delta).filter(p=>p>=0&&p<100&&Math.abs((p%10)-(v.botPos%10))<=1&&Math.abs(Math.floor(p/10)-Math.floor(v.botPos/10))<=1);
   const safe=options.filter(p=>!v.botTrail.includes(p)&&p!==n&&!trail.includes(p)&&!land[p]);
   const botNext=safe[0]??options.find(p=>!v.botTrail.includes(p)&&p!==n&&!trail.includes(p))??v.botPos;
   if(botNext===n||trail.includes(botNext))return {...v,pos:n,trail,land,score,over:true};
   const botLand=[...v.botLand],botTrail=botLand[botNext]?[]:[...v.botTrail,botNext];
   if(botLand[botNext]&&v.botTrail.length)v.botTrail.forEach(k=>botLand[k]=true);
   return {...v,pos:n,trail,land,score,botPos:botNext,botTrail,botLand};
  });
 }
 useEffect(()=>{const key=(e:KeyboardEvent)=>{const d=e.key==='ArrowUp'?-10:e.key==='ArrowDown'?10:e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;if(d){e.preventDefault();step(d)}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)});
 return <Frame score={g.score} restart={()=>G(initial())} tip="Move with arrow keys or the controls. Leave your territory to draw a trail, then reconnect to claim enclosed space. Avoid your own trail and the rival's moving trail.">
 <div style={{...gridStyle,gridTemplateColumns:'repeat(10,1fr)',maxWidth:350,touchAction:'none'}}>
 {g.land.map((v,i)=><button key={i} aria-label={'Cell '+(i+1)} onClick={()=>{const d=i===g.pos-10?-10:i===g.pos+10?10:i===g.pos-1&&Math.floor(i/10)===Math.floor(g.pos/10)?-1:i===g.pos+1&&Math.floor(i/10)===Math.floor(g.pos/10)?1:0;if(d)step(d)}} style={{aspectRatio:'1',padding:0,border:'1px solid #ffffff0b',background:i===g.pos?'#fff':i===g.botPos?'#ff6868':g.trail.includes(i)?'#f2a85d':g.botTrail.includes(i)?'#d45b68':g.botLand[i]?'#74404e':v?'#70c9aa':'#293653'}}/>)}
 </div>
 <div style={{display:'flex',justifyContent:'center',gap:8,flexWrap:'wrap'}}>{[[-10,'Up'],[-1,'Left'],[1,'Right'],[10,'Down']].map(([d,l])=><button key={String(d)} style={btn} disabled={g.over} onClick={()=>step(Number(d))}>{String(l)}</button>)}</div>
 <p style={{textAlign:'center',fontSize:12,color:'#aab4cf'}}>You: green · Rival: red · Your trail: orange · Rival trail: pink</p>
 {g.over&&<p className="win">Trail collision. Territory score: {g.score}. Restart to challenge the rival again.</p>}
 </Frame>
}
function DrawSave(){
 const [points,P]=useState<[number,number][]>([]),[active,A]=useState(false),[ticks,T]=useState(0),[ball,B]=useState({x:50,y:45,vy:0}),[status,S]=useState<'ready'|'playing'|'won'|'lost'>('ready');
 useEffect(()=>{if(status!=='playing')return;const timer=window.setInterval(()=>{B(v=>{const vy=v.vy+0.22,y=v.y+vy;let nextY=y,nextVy=vy;for(let i=1;i<points.length;i++){const [x1,y1]=points[i-1],[x2,y2]=points[i],minX=Math.min(x1,x2)-4,maxX=Math.max(x1,x2)+4;if(y>=Math.min(y1,y2)-3&&y<=Math.max(y1,y2)+5&&v.x>=minX&&v.x<=maxX){nextY=Math.min(y1,y2)-5;nextVy=-Math.max(2,Math.abs(vy)*.72)}}if(nextY>86){S('lost')}return {x:v.x,y:nextY,vy:nextVy}});T(v=>{if(v>=45){S('won');return v}return v+1})},100);return()=>window.clearInterval(timer)},[status,points]);
 function point(e:React.PointerEvent<HTMLDivElement>){const r=e.currentTarget.getBoundingClientRect();P(v=>[...v,[Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)),Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100))]])}
 function start(e:React.PointerEvent<HTMLDivElement>){e.currentTarget.setPointerCapture(e.pointerId);P([]);T(0);B({x:50,y:45,vy:0});S('playing');point(e);A(true)}
 return <Frame score={status==='won'?1:0} restart={()=>{P([]);A(false);T(0);B({x:50,y:45,vy:0});S('ready')}} tip="Draw a barrier beneath the character, then protect it from the falling spikes for 4.5 seconds.">
 <div onPointerDown={start} onPointerMove={e=>{if(active&&e.buttons===1)point(e)}} onPointerUp={()=>A(false)} style={{height:270,position:'relative',borderRadius:12,background:'linear-gradient(#d8e9f4,#93b9d2)',overflow:'hidden',touchAction:'none'}}>
 <div style={{position:'absolute',left:ball.x+'%',top:ball.y+'%',fontSize:32,transform:'translate(-50%,-50%)',color:'#24364a'}}>●</div>
 <div style={{position:'absolute',bottom:6,left:0,right:0,textAlign:'center',color:'#9e3d4d',fontSize:22}}>▲ ▲ ▲ ▲ ▲</div>
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}><polyline points={points.map(p=>p[0]+','+p[1]).join(' ')} fill="none" stroke="#34465e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
 </div>{status==='ready'&&<p className="tip">Draw anywhere in the arena to start the test.</p>}{status==='won'&&<p className="win">Protected successfully!</p>}{status==='lost'&&<p className="win">The character hit the hazard. Try a stronger barrier.</p>} </Frame>
}
function Clicker(){
 const load=():{coins:number;power:number;cost:number}|null=>{try{const v=JSON.parse(window.localStorage.getItem('playbox:idle-clicker:v1')||'null');if(v?.version===1&&Number.isSafeInteger(v.coins)&&v.coins>=0&&Number.isSafeInteger(v.power)&&v.power>=1&&v.power<=1000000&&Number.isSafeInteger(v.cost)&&v.cost>=1)return {coins:v.coins,power:v.power,cost:v.cost}}catch{}return null};
 const saved=load(),[coins,C]=useState<number>(()=>saved?.coins??0),[power,P]=useState<number>(()=>saved?.power??1),[cost,K]=useState<number>(()=>saved?.cost??10);
 useEffect(()=>{try{window.localStorage.setItem('playbox:idle-clicker:v1',JSON.stringify({version:1,coins,power,cost}))}catch{/* Storage is optional; never block clicks or upgrades. */}},[coins,power,cost]);
 return <Frame score={coins} restart={()=>{C(0);P(1);K(10)}} tip="Tap the core to earn coins. Buy upgrades to increase the value of every tap. Your coins and upgrades are saved on this device."><div style={{display:'grid',placeItems:'center',padding:25,gap:18}}><button onClick={()=>C(v=>v+power)} style={{width:150,height:150,borderRadius:'50%',border:'8px solid #d6c5ff',background:'radial-gradient(circle,#bba8ff,#6453b6)',fontSize:34,color:'#fff',boxShadow:'0 0 35px #a997ff66'}}>+{power}</button><b style={{fontSize:22,color:'#f2d68b'}}>{coins} coins</b><button style={btn} disabled={coins<cost} onClick={()=>{C(v=>v-cost);P(v=>v+1);K(v=>Math.ceil(v*1.7))}}>Upgrade tap — {cost}</button></div></Frame>
}
export default function ExtraGame({id}:Props){switch(id){case 'color-switch':return <ColorSwitch/>;case 'helix-jump':return <Helix/>;case 'fruit-slice':return <FruitSlice/>;case 'tower-stack':return <Tower/>;case 'parking-jam':return <Parking/>;case 'one-line':return <OneLine/>;case 'flying-bird':return <FlyingBird/>;case 'bubble-shooter':return <Bubble/>;case 'knife-hit':return <Knife/>;case 'sudoku':return <Sudoku/>;case 'block-blast':return <BlockBlast/>;case 'word-search':return <WordSearch/>;case 'mahjong':return <Mahjong/>;case 'doodle-jump':return <Doodle/>;case 'match-3':return <Match3/>;case 'water-sort':return <WaterSort/>;case 'merge-numbers':return <Merge/>;case 'endless-runner':return <Runner/>;case 'brick-breaker':return <Brick/>;case 'paper-io':return <Paper/>;case 'draw-to-save':return <DrawSave/>;case 'idle-clicker':return <Clicker/>;default:return null}}