function logMove(prev,san){
  const L=$('log');
  if(prev.turn==='w'){const d=document.createElement('div');d.innerHTML=`<span>${prev.full}.</span><span class="az">${san}</span><span></span>`;L.appendChild(d);}
  else{let d=L.lastElementChild;if(!d){d=document.createElement('div');d.innerHTML=`<span>${prev.full}.</span><span>…</span><span></span>`;L.appendChild(d);}d.children[2].textContent=san;d.children[2].className='cr';}
  L.scrollTop=L.scrollHeight;
}

// ---------------- MOVE ANIMATION ----------------
function animateMove(prev,m,done){
  const att=sqEnt[m.from],vSq=m.epSq!==undefined?m.epSq:m.to,vic=m.cap?sqEnt[vSq]:null;
  sqEnt[m.from]=null;if(vic)sqEnt[vSq]=null;sqEnt[m.to]=att;
  let rook=null,rTo=null;
  if(m.castle){const h=prev.turn==='w'?4:60,rf=m.castle==='K'?h+3:h-4;rTo=m.castle==='K'?h+1:h-1;rook=sqEnt[rf];sqEnt[rf]=null;sqEnt[rTo]=rook;}
  const [tx,ty]=ctr(m.to);let t0=0;
  if(vic){t0=combat(att,vic);}
  else{ // flak while repositioning
    if(Math.random()<.6*chaos/2){const en=nearestEnemy(att,4);if(en)at(.15,()=>volley(en,att,{n:1+(Math.random()*2|0),intercept:1}));}
  }
  const dist=Math.hypot(tx-att.gx,ty-att.gy);
  const dur=.55+dist*.09,arc=att.t==='N'?.9:.2+dist*.03;
  at(t0,()=>{tween(att,tx,ty,dur,arc);sfx('thrust');
    if(rook){const[rx,ry]=ctr(rTo);tween(rook,rx,ry,dur,.35);}});
  at(t0+dur+.05,()=>{
    if(m.promo){att.t=m.promo;flash(tx,ty,.5,1.2,'255,255,220');ring(tx,ty,1.4,'255,240,180');burst(tx,ty,.5,40,'255,240,200',3);banner('PROMOTED','#fff4c8',`Drone wing refits into ${NAME[m.promo]}`,1.3);sfx('warp');}
    done();
  });
}
function nearestEnemy(e,maxD){let best=null,bd=maxD;for(const o of ents){if(!o.alive||o.c===e.c||o.dying)continue;const d=Math.hypot(o.gx-e.gx,o.gy-e.gy);if(d<bd){bd=d;best=o;}}return best;}
// a capture: attacker unloads its loadout, victim's PD fights back, victim explodes
function combat(a,v){
  a.th=Math.atan2(v.gy-a.gy,v.gx-a.gx);v.th=Math.atan2(a.gy-v.gy,a.gx-v.gx);a.aim=v;v.aim=a;v.dying=true;
  const L=isEcl(a)?{m:2,l:0,rail:2}:isCres(a)?{m:3,l:0,bolt:5}:{P:{m:2,l:3},N:{m:2,l:6},B:{m:6,l:0},R:{m:4,l:3,heavy:1},Q:{m:8,l:5,heavy:1},K:{m:4,l:4,heavy:1}}[a.t];
  for(let i=0;i<L.m;i++)at(.15+i*.12,()=>volley(a,v,{n:1,intercept:Math.random()<.35}));
  for(let i=0;i<L.l;i++)at(.1+i*.14,()=>laser(a,v,L.heavy&&i%2===0));
  for(let i=0;i<(L.bolt||0);i++)at(.15+i*.2,()=>lightning(a,v));
  for(let i=0;i<(L.rail||0);i++)at(.1+i*.7,()=>railBeam(a,v));
  for(let i=0;i<3;i++)at(.3+i*.25,()=>laser(v,a,false,true)); // return fire splashes on shields
  // allies of the attacker join in for fun
  for(const o of ents){if(o!==a&&o.alive&&o.c===a.c&&!o.dying&&Math.hypot(o.gx-v.gx,o.gy-v.gy)<2.3&&Math.random()<.6)at(rnd(.2,.8),()=>laser(o,v,false));}
  const tEnd=.35+Math.max(L.m*.12,L.l*.14,(L.bolt||0)*.2,(L.rail||0)*.7)+.35;
  at(tEnd,()=>{explode(v.gx,v.gy,v.z,v.t==='Q'||v.t==='R'?1.6:v.t==='P'?.9:1.2,SIDE[v.c].glow);v.alive=false;a.aim=null;});
  return tEnd+.15;
}

