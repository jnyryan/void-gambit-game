// ---------------- STATE ----------------
let S,ents=[],sqEnt=[],gt=0,T=0,events=[],phase='warp',mode='auto',paused=false,glyphs=true,gameId=0,gameNo=0;
let speed=1.25,chaos=2,think=300,chaosT=1,lastMove=null,selected=-1,legalCache=[],overInfo=null,plies=0;
const score={w:0,b:0,d:0};
let missiles=[],beams=[],bullets=[],parts=[],rings=[],flashes=[],mayhem=null,whiteout=0;
const $=id=>document.getElementById(id);
const at=(d,fn)=>{const id=gameId;events.push({t:gt+d,fn:()=>{if(id===gameId)fn();}});};
const rnd=(a,b)=>a+Math.random()*(b-a);
const ctr=sq=>[(sq&7)+.5,(sq>>3)+.5];
const baseH=c=>c==='w'?Math.PI/2:-Math.PI/2;

function newEnt(sq,p){
  const [gx,gy]=ctr(sq);const c=col(p);
  return {id:Math.random(),t:p.toUpperCase(),c,gx,gy,z:.32,h:baseH(c),th:baseH(c),ph:Math.random()*6,alpha:1,shield:0,alive:true,tw:null,aim:null,moving:false,hit:0};
}
function newGame(m){
  gameId++;gameNo++;mode=m||mode;events=[];mayhem=null;whiteout=0;missiles=[];beams=[];bullets=[];parts=[];rings=[];flashes=[];
  S=initState();gameKeys=new Set([posKey(S)]);repCount.clear();lastMove=null;selected=-1;overInfo=null;plies=0;
  ents=[];sqEnt=Array(64).fill(null);
  for(let i=0;i<64;i++)if(S.b[i]){const e=newEnt(i,S.b[i]);ents.push(e);sqEnt[i]=e;
    // warp-in: start far behind own lines, streak in
    // drop out of hyperspace just behind own square; streak is drawn attached to the ship
    const tx=e.gx,ty=e.gy,d=e.c==='w'?-3.2:3.2,delay=rnd(0,.9)+(e.t==='P'?.5:0);
    e.gy+=d;e.z=.9;e.alpha=0;
    at(delay,()=>{e.alpha=1;e.gy=ty+d;e.z=.9;tween(e,tx,ty,.5,0,.9);e.warp=1;sfx('warp');});
  }
  $('log').innerHTML='';$('game').textContent=`Engagement #${gameNo} — ${mode==='auto'?'AI vs AI':'You (Azure) vs Crimson AI'}`;
  $('bAuto').classList.toggle('on',mode==='auto');$('bHuman').classList.toggle('on',mode==='human');
  banner('ENGAGE','#bfe8ff','Fleets warping in');phase='warp';status('Fleets dropping out of hyperspace…');
  at(2.4,()=>{phase='idle';nextTurn();});
}
function tween(e,x1,y1,dur,arc,z0){e.tw={x0:e.gx,y0:e.gy,x1,y1,t0:gt,dur,arc,z0:z0!=null?z0:e.z};e.moving=true;}
function status(t){$('status').textContent=t;}
let bannerTimer=0;
function banner(t,c,sub,dur=1.6){const b=$('banner');b.innerHTML=t+(sub?`<small>${sub}</small>`:'');b.style.color=c;b.style.opacity=1;bannerTimer=dur;}

