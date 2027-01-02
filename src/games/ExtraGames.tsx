import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Play, ArrowLeft, ArrowRight, ArrowUp, ArrowDown } from 'lucide-react';

type Props = { id: string };
const palette = ['#f07870','#648bd8','#e9b84f','#65b68a','#a47bd8','#e58ab4'];
const rand = (n:number) => Math.floor(Math.random()*n);
const shuffle = <T,>(a:T[]) => [...a].sort(()=>Math.random()-.5);
const btn:React.CSSProperties={border:'1px solid #ffffff25',borderRadius:10,padding:'10px 14px',background:'#2b3a5d',color:'#fff',fontWeight:700};
const gridStyle:React.CSSProperties={display:'grid',gap:5,margin:'16px auto',width:'min(100%,420px)'};
function Frame({children,score,restart,tip}:{children:React.ReactNode;score?:number;restart:()=>void;tip:string}) {
 return <div className="gamebox"><div className="scores"><span>SCORE <b>{score??0}</b></span><button onClick={restart}><RotateCcw size={15}/> Restart</button></div>{children}<p className="tip">{tip}</p></div>;
}
function ColorSwitch(){const colors=['#ff6482','#70c8ff','#ffd166','#8ee0b2'];const [idx,S]=useState(0),[target,T]=useState(1),[score,Q]=useState(0),[over,O]=useState(false);function tap(){if(over)return;if(idx===target){Q(v=>v+1);T(rand(4));S(rand(4))}else O(true)}return <Frame score={score} restart={()=>{S(0);T(1);Q(0);O(false)}} tip="Rotate your ring until it matches the target, then tap to score."><div style={{display:'grid',placeItems:'center',gap:16,padding:25}}><div style={{fontSize:12,color:'#aab4cf'}}>MATCH THIS COLOUR</div><div style={{width:42,height:42,borderRadius:50,background:colors[target],boxShadow:'0 0 30px '+colors[target]}}/><button onClick={tap} style={{width:150,height:150,borderRadius:'50%',border:'13px solid '+colors[idx],background:'#17223c',color:'#fff',fontSize:30,fontWeight:900}}>TAP</button><div style={{display:'flex',gap:8}}><button style={btn} onClick={()=>S(v=>(v+3)%4)}>Rotate left</button><button style={btn} onClick={()=>S(v=>(v+1)%4)}>Rotate right</button></div>{over&&<b className="win">Wrong colour. Score: {score}</b>}</div></Frame>}
function Helix(){const [floor,F]=useState(0),[angle,A]=useState(0),[score,Q]=useState(0),[dead,D]=useState(false);function drop(){if(dead)return;const safe=(angle+floor)%4!==0;if(safe){F(v=>v+1);Q(v=>v+1)}else D(true)}return <Frame score={score} restart={()=>{F(0);A(0);Q(0);D(false)}} tip="Rotate the tower to line up a gap, then drop through. Avoid the solid segment."><div style={{textAlign:'center',padding:18}}><div style={{fontSize:13,color:'#aab4cf'}}>FLOOR {floor+1}</div><div style={{margin:'18px auto',width:220,height:220,borderRadius:'50%',border:'22px dashed #6678a7',borderTopColor:'#f0a85b',borderRightColor:'#8a77e9',transform:'rotate('+angle*90+'deg)',display:'grid',placeItems:'center',transition:'transform .2s'}}><div style={{width:58,height:58,borderRadius:'50%',background:'#f2d16b',boxShadow:'0 0 25px #f2d16b55'}}/></div><div style={{display:'flex',justifyContent:'center',gap:9}}><button style={btn} onClick={()=>A(v=>(v+3)%4)}>Rotate left</button><button style={btn} onClick={()=>A(v=>(v+1)%4)}>Rotate right</button><button className="action" onClick={drop}>Drop</button></div>{dead&&<p className="win">Crash! You reached {score} floors.</p>}</div></Frame>}
function FruitSlice(){const [items,I]=useState<string[]>(()=>Array.from({length:9},()=>['●','◆','✦'][rand(3)])),[score,Q]=useState(0),[miss,M]=useState(0),[over,O]=useState(false);function hit(i:number){if(over)return;const v=items[i];if(v==='✦'){O(true);return}Q(s=>s+1);const a=[...items];a[i]=['●','◆','✦'][rand(3)];I(a)}return <Frame score={score} restart={()=>{I(Array.from({length:9},()=>['●','◆','✦'][rand(3)]));Q(0);M(0);O(false)}} tip="Tap fruit to slice it. Avoid the dark hazard. Three misses end the round."><div style={{...gridStyle,gridTemplateColumns:'repeat(3,1fr)'}}>{items.map((v,i)=><button key={i} onClick={()=>hit(i)} style={{...btn,height:90,fontSize:36,color:v==='✦'?'#333':'#ffd6a4',background:v==='✦'?'#e3a0a0':'#293a5a'}}>{v}</button>)}</div>{over&&<p className="win">Hazard hit. Final score {score}.</p>}</Frame>}
function Tower(){
 const [width,W]=useState(72),[offset,X]=useState(14),[dir,D]=useState(1),[score,Q]=useState(0),[over,O]=useState(false);
 const [stack,S]=useState([{x:14,w:72}]);
 useEffect(()=>{if(over)return;const t=window.setInterval(()=>{X(x=>{const max=100-width,n=x+dir*1.5;if(n<0||n>max){D(-dir);return Math.max(0,Math.min(max,n))}return n})},35);return()=>window.clearInterval(t)},[dir,width,over]);
 function drop(){if(over)return;const previous=stack[stack.length-1];const left=Math.max(offset,previous.x),right=Math.min(offset+width,previous.x+previous.w),overlap=right-left;if(overlap<8){O(true);return}const nextWidth=overlap;S(v=>[...v,{x:left,w:nextWidth}]);W(nextWidth);X(0);D(1);Q(v=>v+1)}
 return <Frame score={score} restart={()=>{W(72);X(14);D(1);Q(0);O(false);S([{x:14,w:72}])}} tip="Drop the moving block so it overlaps the block below. Overhang is trimmed; a miss ends the run.">
 <div style={{height:250,position:'relative',maxWidth:360,margin:'14px auto',borderBottom:'2px solid #647493',background:'linear-gradient(180deg,#18243d,#202d49)',borderRadius:12,overflow:'hidden'}}>
 {stack.map((p,i)=><div key={i} style={{position:'absolute',bottom:10+i*17,left:p.x+'%',width:p.w+'%',height:15,borderRadius:4,background:palette[i%palette.length],boxShadow:'inset 0 2px #ffffff45,0 3px 8px #0004'}}/>)}
 {!over&&<div style={{position:'absolute',bottom:10+stack.length*17,left:offset+'%',width:width+'%',height:15,borderRadius:4,background:'#b6a5ff',boxShadow:'0 0 16px #a997ff77'}}/>}
 <div style={{position:'absolute',top:10,left:12,color:'#b8c4df',fontSize:11}}>LEVEL {score+1}</div>
 </div><div style={{textAlign:'center'}}><button className="action" onClick={drop} disabled={over}>Drop block</button>{over&&<p className="win">Tower toppled at level {score+1}. Try again.</p>}</div></Frame>
}
function Parking(){type Car={id:string;axis:'h'|'v';x:number;y:number;len:number;color:string};const initial:Car[]=[{id:'YOU',axis:'h',x:0,y:2,len:2,color:'#ef6868'},{id:'A',axis:'v',x:2,y:0,len:2,color:'#6ba5e8'},{id:'B',axis:'v',x:4,y:1,len:2,color:'#d8a65c'},{id:'C',axis:'h',x:1,y:5,len:2,color:'#8bc89b'},{id:'D',axis:'h',x:3,y:4,len:2,color:'#b28de8'},{id:'E',axis:'v',x:0,y:4,len:2,color:'#d887ad'}];const [cars,C]=useState(initial),[sel,S]=useState('YOU'),[moves,M]=useState(0),[won,W]=useState(false);function move(delta:number){if(won)return;const car=cars.find(c=>c.id===sel)!;const x=car.x+(car.axis==='h'?delta:0),y=car.y+(car.axis==='v'?delta:0);if(x<0||y<0||x+(car.axis==='h'?car.len:1)>6||y+(car.axis==='v'?car.len:1)>6)return;const occupied=(xx:number,yy:number)=>cars.some(c=>c.id!==sel&&xx>=c.x&&xx<c.x+(c.axis==='h'?c.len:1)&&yy>=c.y&&yy<c.y+(c.axis==='v'?c.len:1));for(let i=0;i<car.len;i++)if(occupied(x+(car.axis==='h'?i:0),y+(car.axis==='v'?i:0)))return;const next=cars.map(c=>c.id===sel?{...c,x,y}:c);C(next);M(v=>v+1);if(next[0].x>=4)W(true)}return <Frame score={moves} restart={()=>{C(initial);S('YOU');M(0);W(false)}} tip="Select a vehicle, then slide it one square at a time. Clear the red car's lane to the right exit."><div style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:3,width:'min(100%,360px)',margin:'15px auto',padding:7,background:'#344565',borderRadius:12}}>{Array.from({length:36},(_,i)=>{const x=i%6,y=Math.floor(i/6),car=cars.find(c=>x>=c.x&&x<c.x+(c.axis==='h'?c.len:1)&&y>=c.y&&y<c.y+(c.axis==='v'?c.len:1));return <button key={i} onClick={()=>car&&S(car.id)} style={{height:48,padding:0,border:car?'2px solid '+(sel===car.id?'#fff':'#ffffff30'):'1px solid #ffffff09',borderRadius:5,background:car?car.color:'#1a2741',color:'#fff',fontSize:10}}>{car?.id=== 'YOU'?'EXIT':car?.id||''}</button>})}</div><div style={{display:'flex',justifyContent:'center',gap:8}}>{[-1,1].map(d=><button key={d} style={btn} onClick={()=>move(d)}>{d<0?'Slide back':'Slide forward'}</button>)}</div>{won&&<p className="win">Exit cleared in {moves} moves.</p>}</Frame>}
function OneLine(){const [path,P]=useState<number[]>([]),[done,D]=useState(false);const target=[0,1,2,7,12,11,10,5];function tap(n:number){if(done)return;if(path.length===0&&n!==0)return;if(n===0&&path.length===target.length&&path.every((v,i)=>v===target[i])){D(true);return}if(path.includes(n))return;const next=[...path,n];if(target[next.length-1]!==n){P([]);return}P(next)}return <Frame score={path.length} restart={()=>{P([]);D(false)}} tip="Trace the connected route through all marked dots without visiting a dot twice. Return to the start to finish."><div style={{...gridStyle,gridTemplateColumns:'repeat(5,1fr)',maxWidth:330}}>{Array.from({length:25},(_,i)=><button key={i} onClick={()=>tap(i)} style={{height:52,borderRadius:50,border:'2px solid '+(path.includes(i)?'#b9a6ff':'#657493'),background:path.includes(i)?'#8d78e8':'#202d49',color:'#fff'}}>{[0,1,2,7,12,11,10,5].includes(i)?'●':''}</button>)}</div>{done&&<p className="win">Route completed!</p>}</Frame>}
function FlyingBird(){
 const [world,W]=useState({y:108,pipeX:330,gapTop:70,score:0,over:false});
 useEffect(()=>{if(world.over)return;const t=window.setInterval(()=>W(v=>{if(v.over)return v;const y=v.y+3.1,pipeX=v.pipeX-3.2;let score=v.score,gapTop=v.gapTop;if(pipeX< -42){score++;gapTop=35+rand(105);return {y,pipeX:330,gapTop,score,over:y<0||y>212}}const hitX=pipeX<82&&pipeX+38>48,hitGap=y>=gapTop&&y+24<=gapTop+88;return {y,pipeX,gapTop,score,over:y<0||y+24>230||(hitX&&!hitGap)}}),40);return()=>window.clearInterval(t)},[world.over]);
 function flap(){if(world.over){W({y:108,pipeX:330,gapTop:70,score:0,over:false});return}W(v=>({...v,y:Math.max(0,v.y-34)}))}
 return <Frame score={world.score} restart={()=>W({y:108,pipeX:330,gapTop:70,score:0,over:false})} tip="Tap or click to flap. Stay inside each gap and avoid the pipes and screen edges.">
 <div role="button" tabIndex={0} aria-label="Tap to flap" onClick={flap} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();flap()}}} style={{height:230,position:'relative',overflow:'hidden',borderRadius:12,background:'linear-gradient(#5c9cc9,#c4e5d8)',cursor:'pointer',touchAction:'manipulation'}}>
 <div style={{position:'absolute',left:48,top:world.y,width:25,height:25,borderRadius:'50%',background:'#f5d66e',border:'3px solid #fff',boxShadow:'0 2px 7px #2347'}}> </div>
 <div style={{position:'absolute',left:world.pipeX,top:0,width:38,height:world.gapTop,background:'linear-gradient(90deg,#397d58,#69b67a)',border:'2px solid #286746',borderTop:0}}/>
 <div style={{position:'absolute',left:world.pipeX,top:world.gapTop+88,bottom:0,width:38,background:'linear-gradient(90deg,#397d58,#69b67a)',border:'2px solid #286746',borderBottom:0}}/>
 <div style={{position:'absolute',top:8,left:0,right:0,textAlign:'center',fontWeight:800,color:'#16344a'}}> {world.score} </div>
 <div style={{position:'absolute',bottom:8,left:0,right:0,textAlign:'center',color:'#16344a',fontSize:11}}>TAP TO FLAP</div>
 </div>{world.over&&<p className="win">Flight ended. Score {world.score}. Tap the game or restart to try again.</p>}</Frame>
}
function Bubble(){const make=()=>Array.from({length:42},()=>rand(4));const [b,B]=useState(make),[score,Q]=useState(0);function pop(i:number){const color=b[i];if(color<0)return;const stack=[i],same:number[]=[],seen=new Set<number>();while(stack.length){const k=stack.pop()!;if(seen.has(k)||b[k]!==color)continue;seen.add(k);same.push(k);const x=k%7,y=Math.floor(k/7);if(x>0)stack.push(k-1);if(x<6)stack.push(k+1);if(y>0)stack.push(k-7);if(y<5)stack.push(k+7)}if(same.length<3)return;const n=[...b];same.forEach(j=>n[j]=-1);B(n);Q(s=>s+same.length*10)}return <Frame score={score} restart={()=>{B(make());Q(0)}} tip="Tap a connected group of three or more matching bubbles to pop them. Larger groups score more."><div style={{...gridStyle,gridTemplateColumns:'repeat(7,1fr)'}}>{b.map((v,i)=><button key={i} onClick={()=>pop(i)} style={{aspectRatio:'1',borderRadius:'50%',border:'2px solid #ffffff44',background:v<0?'transparent':palette[v],opacity:v<0?0:1}} disabled={v<0}/>)}</div></Frame>}
function Knife(){const [hits,H]=useState(0),[angle,A]=useState<number[]>([]),[over,O]=useState(false);function throwKnife(){if(over)return;const a=rand(12)*30;if(angle.some(v=>Math.abs(v-a)<25)){O(true);return}A(v=>[...v,a]);H(v=>v+1)}return <Frame score={hits} restart={()=>{H(0);A([]);O(false)}} tip="Throw knives into the rotating target. Avoid hitting a knife already stuck in the wood."><div style={{display:'grid',placeItems:'center',padding:18}}><div style={{width:190,height:190,borderRadius:'50%',background:'radial-gradient(circle,#b97b4e 0 68%,#72432d 69% 100%)',border:'9px solid #d49a65',position:'relative'}}>{angle.map((a,i)=><span key={i} style={{position:'absolute',left:'50%',top:'50%',width:4,height:88,background:'#dbe5ef',transformOrigin:'top',transform:'rotate('+a+'deg)',borderRadius:4}}/> )}</div><button className="action" onClick={throwKnife} style={{marginTop:20}}>Throw knife</button>{over&&<p className="win">Collision! {hits} successful throws.</p>}</div></Frame>}
function Sudoku(){
 const puzzle=[5,3,0,0,7,0,0,0,0,6,0,0,1,9,5,0,0,0,0,9,8,0,0,0,0,6,0,8,0,0,0,6,0,0,0,3,4,0,0,8,0,3,0,0,1,7,0,0,0,2,0,0,0,6,0,6,0,0,0,0,2,8,0,0,0,0,4,1,9,0,0,5,0,0,0,0,8,0,0,7,9];
 const [b,B]=useState(puzzle),[sel,S]=useState(0);
 function valid(board:number[]){
  for(let r=0;r<9;r++){const vals=board.slice(r*9,r*9+9).filter(Boolean);if(new Set(vals).size!==vals.length)return false}
  for(let c=0;c<9;c++){const vals=Array.from({length:9},(_,r)=>board[r*9+c]).filter(Boolean);if(new Set(vals).size!==vals.length)return false}
  for(let br=0;br<3;br++)for(let bc=0;bc<3;bc++){const vals:number[]=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++){const v=board[(br*3+r)*9+bc*3+c];if(v)vals.push(v)}if(new Set(vals).size!==vals.length)return false}
  return true;
 }
 const complete=b.every(Boolean)&&valid(b),errors=!valid(b);
 return <Frame score={b.filter(Boolean).length-puzzle.filter(Boolean).length} restart={()=>{B(puzzle);S(0)}} tip="Select an empty cell and enter a digit. Rows, columns and 3×3 boxes must contain 1–9 without repeats.">
 <div style={{...gridStyle,gridTemplateColumns:'repeat(9,1fr)',maxWidth:360,gap:2}}>{b.map((v,i)=><button key={i} onClick={()=>S(i)} aria-label={'Cell '+(Math.floor(i/9)+1)+','+(i%9+1)+(v?', '+v:' empty')} style={{height:36,padding:0,border:'1px solid #657493',background:sel===i?'#6c5ab4':v?'#283653':'#18243b',color:puzzle[i]?'#fff':'#bce5ff',fontWeight:800,outline:sel===i?'2px solid #c5b7ff':'none'}}>{v||''}</button>)}</div>
 <div style={{display:'flex',justifyContent:'center',gap:5,flexWrap:'wrap'}}>{Array.from({length:9},(_,i)=><button key={i} style={btn} onClick={()=>{if(!puzzle[sel]){const n=[...b];n[sel]=i+1;B(n)}}}>{i+1}</button>)}<button style={btn} onClick={()=>{if(!puzzle[sel]){const n=[...b];n[sel]=0;B(n)}}}>Erase</button></div>
 {errors&&<p className="win" style={{background:'#e36c6c18',borderColor:'#e36c6c55',color:'#ffb2b2'}}>There is a duplicate in a row, column or box.</p>}
 {complete&&<p className="win">Puzzle solved correctly. Well done!</p>}
 </Frame>
}
function BlockBlast(){const [b,B]=useState(Array(64).fill(false)),[score,Q]=useState(0),[shape,S]=useState(0);function place(i:number){const x=i%8,y=Math.floor(i/8),cells=shape===0?[[0,0],[1,0],[0,1],[1,1]]:shape===1?[[0,0],[1,0],[2,0]]:[[0,0],[0,1],[0,2]];if(cells.some(([dx,dy])=>x+dx>7||y+dy>7||b[(y+dy)*8+x+dx]))return;const n=[...b];cells.forEach(([dx,dy])=>n[(y+dy)*8+x+dx]=true);for(let r=0;r<8;r++)if(n.slice(r*8,r*8+8).every(Boolean))n.fill(false,r*8,r*8+8);for(let c=0;c<8;c++)if(Array.from({length:8},(_,r)=>n[r*8+c]).every(Boolean))for(let r=0;r<8;r++)n[r*8+c]=false;B(n);Q(v=>v+cells.length*10);S((shape+1)%3)}return <Frame score={score} restart={()=>{B(Array(64).fill(false));Q(0);S(0)}} tip="Place the next block on the board. Complete full rows or columns to clear them."><div style={{...gridStyle,gridTemplateColumns:'repeat(8,1fr)',maxWidth:360}}>{b.map((v,i)=><button key={i} onClick={()=>place(i)} style={{aspectRatio:'1',borderRadius:4,border:'1px solid #ffffff12',background:v?'#8b78e7':'#25324f'}}/>)}</div><p style={{textAlign:'center',color:'#aab4cf'}}>Next shape: {['Square','Line','Column'][shape]}</p></Frame>}
function WordSearch(){
 const words=['CAT','SUN','MAP'];
 const letters=['C','A','T','Q','R','S','U','N','P','M','A','P','D','E','F','G'];
 const [found,F]=useState<string[]>([]),[pick,P]=useState<number[]>([]);
 function choose(i:number){
  if(pick.includes(i))return;
  if(pick.length){
   const last=pick[pick.length-1],adjacent=Math.abs(Math.floor(last/4)-Math.floor(i/4))+Math.abs(last%4-i%4)===1;
   if(!adjacent){P([]);if(letters[i]===words.find(w=>!found.includes(w))?.[0])P([i]);return}
  }
  const next=[...pick,i],s=next.map(j=>letters[j]).join('');
  const word=words.find(w=>w===s&&!found.includes(w));
  if(word){F(v=>[...v,word]);P([])}
  else if(words.some(w=>w.startsWith(s)))P(next);
  else P(letters[i]===words.find(w=>!found.includes(w))?.[0]?[i]:[]);
 }
 return <Frame score={found.length} restart={()=>{F([]);P([])}} tip="Find CAT, SUN and MAP by selecting neighbouring letters in sequence. Wrong paths reset automatically."><div style={{display:'flex',justifyContent:'center',gap:12,margin:12,color:'#b6c3df'}}>Find: {words.map(w=><b key={w} style={{color:found.includes(w)?'#82e0bd':'#fff',textDecoration:found.includes(w)?'line-through':'none'}}>{w}</b>)}</div><div style={{...gridStyle,gridTemplateColumns:'repeat(4,1fr)',maxWidth:300}}>{letters.map((v,i)=><button key={i} onClick={()=>choose(i)} style={{height:58,...btn,background:pick.includes(i)?'#7664d4':'#263654',fontSize:20}}>{v}</button>)}</div>{found.length===3&&<p className="win">All words found!</p>}</Frame>
}
function Mahjong(){const symbols=['竹','日','月','山','水','花','風','鳥'];const [tiles,T]=useState(()=>shuffle([...symbols,...symbols])),[pick,P]=useState<number|null>(null),[score,Q]=useState(0);function choose(i:number){if(pick===null){P(i);return}if(pick===i){P(null);return}if(tiles[pick]===tiles[i]){const n=[...tiles];n[pick]='';n[i]='';T(n);Q(v=>v+1)}P(null)}return <Frame score={score} restart={()=>{T(shuffle([...symbols,...symbols]));P(null);Q(0)}} tip="Match identical open tiles. Clear all pairs to finish the board."><div style={{...gridStyle,gridTemplateColumns:'repeat(4,1fr)',maxWidth:340}}>{tiles.map((v,i)=><button key={i} disabled={!v} onClick={()=>choose(i)} style={{height:72,...btn,background:pick===i?'#7965d2':'#e4d7b7',color:'#39415a',fontSize:22,opacity:v?1:0.08}}>{v}</button>)}</div>{score===8&&<p className="win">All tiles cleared!</p>}</Frame>}
function Doodle(){const [height,H]=useState(0),[over,O]=useState(false);function jump(){if(over)return;H(v=>v+Math.max(1,rand(4)+1));if(height>45)O(true)}return <Frame score={height} restart={()=>{H(0);O(false)}} tip="Tap Bounce to jump between platforms. Keep climbing; missing a platform ends the run."><div style={{height:250,position:'relative',background:'linear-gradient(#273a60,#17243e)',borderRadius:12,overflow:'hidden'}}><div style={{position:'absolute',bottom:30,left:'20%',right:'20%',height:9,background:'#81d5ae',borderRadius:8}}/><div style={{position:'absolute',bottom:50+height*3,left:'50%',fontSize:28,transition:'bottom .2s'}}>●</div><div style={{position:'absolute',top:12,left:12,color:'#b5c2dd'}}>HEIGHT {height*10} m</div></div><div style={{textAlign:'center',marginTop:12}}><button className="action" onClick={jump}>Bounce</button></div>{over&&<p className="win">You fell. Height: {height*10} m.</p>}</Frame>}
function Match3(){
 const make=()=>Array.from({length:36},()=>rand(5));
 const [b,B]=useState(make),[sel,S]=useState<number|null>(null),[score,Q]=useState(0);
 function findMatches(board:number[]){
  const found=new Set<number>();
  for(let r=0;r<6;r++)for(let c=0;c<6;c++){
   const k=r*6+c;
   if(c<4&&board[k]>=0&&board[k]===board[k+1]&&board[k]===board[k+2]){
    let end=c+2;while(end+1<6&&board[r*6+end+1]===board[k])end++;
    for(let x=c;x<=end;x++)found.add(r*6+x);
   }
   if(r<4&&board[k]>=0&&board[k]===board[k+6]&&board[k]===board[k+12]){
    let end=r+2;while(end+1<6&&board[(end+1)*6+c]===board[k])end++;
    for(let y=r;y<=end;y++)found.add(y*6+c);
   }
  }
  return found;
 }
 function choose(i:number){
  if(sel===null){S(i);return}
  if(sel===i){S(null);return}
  if(Math.abs(Math.floor(sel/6)-Math.floor(i/6))+Math.abs(sel%6-i%6)!==1){S(i);return}
  const n=[...b];[n[sel],n[i]]=[n[i],n[sel]];
  let cleared=findMatches(n);
  if(!cleared.size){S(null);return}
  let gained=0,rounds=0;
  while(cleared.size&&rounds<20){
   gained+=cleared.size*10;cleared.forEach(k=>n[k]=-1);
   for(let c=0;c<6;c++){
    const remaining:number[]=[];
    for(let r=5;r>=0;r--)if(n[r*6+c]>=0)remaining.push(n[r*6+c]);
    for(let r=5;r>=0;r--)n[r*6+c]=remaining[5-r]??rand(5);
   }
   cleared=findMatches(n);rounds++;
  }
  B(n);Q(v=>v+gained);S(null);
 }
 return <Frame score={score} restart={()=>{B(make());S(null);Q(0)}} tip="Select a gem, then an adjacent gem to swap. Only swaps that create a match score; cleared gems fall and new gems refill the board."><div style={{...gridStyle,gridTemplateColumns:'repeat(6,1fr)',maxWidth:360}}>{b.map((v,i)=><button key={i} onClick={()=>choose(i)} aria-label={'Gem '+(i+1)} style={{aspectRatio:'1',borderRadius:10,border:sel===i?'3px solid white':'1px solid #ffffff20',background:palette[v],fontSize:20}}>◆</button>)}</div></Frame>
}
function WaterSort(){const make=()=>{const a=shuffle(palette.slice(0,4).flatMap((_,i)=>Array(4).fill(i)));return [a.slice(0,4),a.slice(4,8),a.slice(8,12),a.slice(12,16),[]]};const [t,T]=useState(make),[sel,S]=useState<number|null>(null),[moves,M]=useState(0);function choose(i:number){if(sel===null){if(t[i].length)S(i);return}if(sel===i){S(null);return}const n=t.map(x=>[...x]),v=n[sel][n[sel].length-1];if(v!==undefined&&n[i].length<4&&(!n[i].length||n[i][n[i].length-1]===v)){n[sel].pop();n[i].push(v);T(n);M(m=>m+1)}S(null)}const won=t.every(x=>!x.length||(x.length===4&&x.every(v=>v===x[0])));return <Frame score={moves} restart={()=>{T(make());S(null);M(0)}} tip="Move the top layer between tubes. You can pour onto the same colour or into an empty tube."><div style={{display:'flex',justifyContent:'center',gap:10,flexWrap:'wrap',padding:22}}>{t.map((tube,i)=><button key={i} onClick={()=>choose(i)} style={{width:48,height:150,display:'flex',flexDirection:'column-reverse',gap:3,padding:4,border:'2px solid '+(sel===i?'#fff':'#8b9bb8'),borderTop:0,borderRadius:'0 0 12px 12px',background:'#17243d'}}>{tube.map((v,j)=><span key={j} style={{height:32,borderRadius:5,background:palette[v]}}/>)}</button>)}</div>{won&&<p className="win">All water sorted!</p>}</Frame>}
function Merge(){
 const initial=()=>{const a=Array(16).fill(0);a[5]=2;a[10]=2;return a};
 const [b,B]=useState(initial),[sel,S]=useState<number|null>(null),[score,Q]=useState(0);
 function addTile(){
  const empty=b.map((v,i)=>v===0?i:-1).filter(i=>i>=0);if(!empty.length)return;
  const n=[...b];n[empty[rand(empty.length)]]=Math.random()<.9?2:4;B(n);
 }
 function choose(i:number){
  if(!b[i]){S(null);return}
  if(sel===null){S(i);return}
  if(sel===i){S(null);return}
  const adjacent=Math.abs(Math.floor(sel/4)-Math.floor(i/4))+Math.abs(sel%4-i%4)===1;
  if(adjacent&&b[sel]===b[i]){
   const n=[...b],value=n[sel]*2;n[sel]=value;n[i]=0;B(n);Q(v=>v+value);S(null);
  }else S(i);
 }
 return <Frame score={score} restart={()=>{B(initial());S(null);Q(0)}} tip="Select a numbered tile, then an adjacent tile with the same value. They merge into a doubled tile. Add new tiles to keep playing."><div style={{...gridStyle,gridTemplateColumns:'repeat(4,1fr)',maxWidth:340}}>{b.map((v,i)=><button key={i} onClick={()=>choose(i)} aria-label={'Cell '+(i+1)+(v?', '+v:' empty')} style={{height:65,...btn,background:sel===i?'#a18be8':v?'#7968ba':'#1c2944',border:sel===i?'2px solid #fff':'1px solid #ffffff25',fontSize:20}}>{v||''}</button>)}</div><div style={{textAlign:'center'}}><button className="action" onClick={addTile} disabled={b.every(Boolean)}>Add tile</button></div></Frame>
}
function Runner(){
 const [lane,L]=useState(1),[obs,O]=useState({step:2,lane:rand(3)}),[score,Q]=useState(0),[dead,D]=useState(false);
 useEffect(()=>{if(dead)return;const t=window.setInterval(()=>O(v=>{if(v.step>0)return {...v,step:v.step-1};if(lane===v.lane)D(true);else Q(s=>s+1);return {step:2,lane:rand(3)}}),520);return()=>window.clearInterval(t)},[dead,lane]);
 return <Frame score={score} restart={()=>{L(1);O({step:2,lane:rand(3)});Q(0);D(false)}} tip="Switch lanes to avoid the red barrier. The obstacle approaches in the lane shown; survive as long as possible.">
 <div style={{height:220,display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8,padding:10,background:'#1a2946',borderRadius:12}}>
 {[0,1,2].map(i=><div key={i} onClick={()=>!dead&&L(i)} role="button" tabIndex={0} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();L(i)}}} style={{position:'relative',borderRadius:8,background:'#273a5b',border:lane===i?'2px solid #a997ff':'1px solid #ffffff14',cursor:'pointer'}}>
 {obs.lane===i&&<div style={{position:'absolute',top:obs.step===2?12:obs.step===1?75:145,left:5,right:5,height:26,background:'#ed6b72',borderRadius:5,boxShadow:'0 3px 10px #0005'}}/>}
 {lane===i&&<div style={{position:'absolute',bottom:14,left:'35%',width:'30%',height:28,borderRadius:7,background:'#85d7b2',boxShadow:'0 0 12px #85d7b288'}}/>}
 </div>)}</div><div style={{display:'flex',justifyContent:'center',gap:8,marginTop:10}}>{[0,1,2].map(i=><button key={i} style={btn} onClick={()=>L(i)} disabled={dead}>Lane {i+1}</button>)}</div>{dead&&<p className="win">You crashed. Score {score}. Restart to race again.</p>}</Frame>
}
function Brick(){const [p,P]=useState(50),[ball,B]=useState(50),[score,Q]=useState(0),[miss,M]=useState(0);function hit(){Q(v=>v+1);B(rand(90)+5);if(score>10)M(v=>v+1)}return <Frame score={score} restart={()=>{P(50);B(50);Q(0);M(0)}} tip="Move the paddle under the ball and tap Bounce. Each hit breaks a brick."><div style={{height:210,position:'relative',background:'#17243e',borderRadius:12,overflow:'hidden'}}><div style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:4,padding:10}}>{Array.from({length:18},(_,i)=><div key={i} style={{height:16,borderRadius:3,background:i<18-score?'#e69b66':'transparent'}}/>)}</div><div style={{position:'absolute',left:ball+'%',top:110,width:13,height:13,borderRadius:'50%',background:'#fff'}}/><div style={{position:'absolute',bottom:12,left:p+'%',width:65,height:10,transform:'translateX(-50%)',borderRadius:8,background:'#a997ff'}}/></div><div style={{display:'flex',justifyContent:'center',gap:8,marginTop:10}}><button style={btn} onClick={()=>P(v=>Math.max(10,v-10))}><ArrowLeft/></button><button className="action" onClick={hit}>Bounce</button><button style={btn} onClick={()=>P(v=>Math.min(90,v+10))}><ArrowRight/></button></div></Frame>}
function Paper(){const [b,B]=useState(Array(100).fill(0)),[pos,P]=useState(44),[score,Q]=useState(0);function step(d:number){const n=pos+d;if(n<0||n>=100)return;const a=[...b];a[n]=1;B(a);P(n);Q(v=>v+1)}return <Frame score={score} restart={()=>{B(Array(100).fill(0));P(44);Q(0)}} tip="Expand your coloured territory one square at a time. Claim as much space as possible."><div style={{...gridStyle,gridTemplateColumns:'repeat(10,1fr)',maxWidth:350}}>{b.map((v,i)=><button key={i} onClick={()=>{if(Math.abs(i%10-pos%10)+Math.abs(Math.floor(i/10)-Math.floor(pos/10))===1){B(a=>a.map((x,k)=>k===i?1:x));P(i);Q(s=>s+1)}}} style={{aspectRatio:'1',padding:0,border:0,background:i===pos?'#fff':v?'#70c9aa':'#293653'}}/>)}</div><div style={{display:'flex',justifyContent:'center',gap:8}}><button style={btn} onClick={()=>step(-10)}>Up</button><button style={btn} onClick={()=>step(-1)}>Left</button><button style={btn} onClick={()=>step(1)}>Right</button><button style={btn} onClick={()=>step(10)}>Down</button></div></Frame>}
function DrawSave(){const [points,P]=useState<[number,number][]>([]),[saved,S]=useState(false);function point(e:React.PointerEvent<HTMLDivElement>){const r=e.currentTarget.getBoundingClientRect();P(v=>[...v,[Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)),Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100))]])}return <Frame score={saved?1:0} restart={()=>{P([]);S(false)}} tip="Draw a real barrier with your mouse or finger. Release to test your line against the falling hazard."><div style={{height:250,position:'relative',borderRadius:12,background:'linear-gradient(#d8e9f4,#93b9d2)',overflow:'hidden',touchAction:'none'}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);P([]);S(false);point(e)}} onPointerMove={e=>{if(e.buttons===1)point(e)}} onPointerUp={()=>S(points.length>2)}><div style={{position:'absolute',top:35,left:'45%',fontSize:34,color:'#24364a'}}>●</div><div style={{position:'absolute',bottom:8,left:0,right:0,textAlign:'center',color:'#9e3d4d'}}>▲ ▲ ▲ ▲ ▲</div><svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}><polyline points={points.map(p=>p[0]+','+p[1]).join(' ')} fill="none" stroke="#34465e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg></div>{saved&&<p className="win">Barrier drawn. The protection line is in place.</p>}</Frame>}
function Clicker(){const [coins,C]=useState(0),[power,P]=useState(1),[cost,K]=useState(10);return <Frame score={coins} restart={()=>{C(0);P(1);K(10)}} tip="Tap the core to earn coins. Buy upgrades to increase the value of every tap."><div style={{display:'grid',placeItems:'center',padding:25,gap:18}}><button onClick={()=>C(v=>v+power)} style={{width:150,height:150,borderRadius:'50%',border:'8px solid #d6c5ff',background:'radial-gradient(circle,#bba8ff,#6453b6)',fontSize:34,color:'#fff',boxShadow:'0 0 35px #a997ff66'}}>+{power}</button><b style={{fontSize:22,color:'#f2d68b'}}>{coins} coins</b><button style={btn} disabled={coins<cost} onClick={()=>{C(v=>v-cost);P(v=>v+1);K(v=>Math.ceil(v*1.7))}}>Upgrade tap — {cost}</button></div></Frame>}
export default function ExtraGame({id}:Props){switch(id){case 'color-switch':return <ColorSwitch/>;case 'helix-jump':return <Helix/>;case 'fruit-slice':return <FruitSlice/>;case 'tower-stack':return <Tower/>;case 'parking-jam':return <Parking/>;case 'one-line':return <OneLine/>;case 'flying-bird':return <FlyingBird/>;case 'bubble-shooter':return <Bubble/>;case 'knife-hit':return <Knife/>;case 'sudoku':return <Sudoku/>;case 'block-blast':return <BlockBlast/>;case 'word-search':return <WordSearch/>;case 'mahjong':return <Mahjong/>;case 'doodle-jump':return <Doodle/>;case 'match-3':return <Match3/>;case 'water-sort':return <WaterSort/>;case 'merge-numbers':return <Merge/>;case 'endless-runner':return <Runner/>;case 'brick-breaker':return <Brick/>;case 'paper-io':return <Paper/>;case 'draw-to-save':return <DrawSave/>;case 'idle-clicker':return <Clicker/>;default:return null}}
