// ---------------- POST-CHECKMATE MAYHEM ----------------
// 1) the loser realises (~3s)  2) everyone launches off the board into free 3D flight
// 3) winners hunt down every loser; the flagship is shielded until it's the last one left  4) reactor breach + victory orbit
const HP={P:30,N:40,B:40,R:65,Q:80,K:90};
function triggerMayhem(){ // skip the chess: whoever leads on material wins the brawl
  if(mayhem||!S)return;
  gameId++;events=[];selected=-1;
  const mat=c=>ents.filter(e=>e.alive&&e.c===c).reduce((a,e)=>a+VAL[e.t]+1,0);
  const mw=mat('w'),mb=mat('b'),win=mw===mb?(Math.random()<.5?'w':'b'):mw>mb?'w':'b';
  const king=ents.find(e=>e.alive&&e.t==='K'&&e.c===other(win));if(!king)return;
  for(const e of ents){e.alpha=1;e.dying=false;if(e.tw){e.gx=e.tw.x1;e.gy=e.tw.y1;e.tw=null;}e.z=.32;e.moving=false;}
  missiles=[];overInfo={w:win,why:'MAYHEM'};phase='over';
  banner('MAYHEM',SIDE[win].tint,`${SIDE[win].name} goes loud`,2.4);
  mayhemSequence(win,king);
}
function mayhemSequence(win,king){
  const lose=other(win);
  status(`${SIDE[lose].name} flagship crippled — fleet in disarray…`);
  for(const e of ents)if(e.c===win){e.aim=king;e.th=Math.atan2(king.gy-e.gy,king.gx-e.gx);}
  for(let i=0;i<11;i++)at(.3+i*.25,()=>{for(const e of ents)if(e.c===lose&&e.alive){if(Math.random()<.5)e.shield=.6;if(Math.random()<.3)burst(e.gx,e.gy,e.z+.05,5,'255,170,80',.8);}sfx('pd');});
  at(1.3,()=>{status(`${SIDE[lose].name}: “…all wings, break formation!”`);for(const e of ents)if(e.c===lose&&e.alive&&e!==king)e.th=e.h+rnd(-2,2);});
  at(2.3,()=>{status(`${SIDE[win].name}: weapons hot`);for(const e of ents)if(e.c===win&&e.alive){e.shield=1;flash(e.gx,e.gy,e.z,.35,SIDE[win].glow);}sfx('warp');});
  at(3.3,()=>{
    banner('NO QUARTER',SIDE[win].tint,'All weapons free',2.2);status('Total war');shake+=8;sfx('boom',1);
    mayhem={win,lose,king,wking:ents.find(o=>o.alive&&o.t==='K'&&o.c===win),t:gt,lastStand:false,over:false};
    for(const e of ents){if(!e.alive)continue;const h=HP[e.t];
      e.tw=null;e.moving=true;e.aim=null;
      e.fly={vx:rnd(-.6,.6),vy:rnd(-.6,.6),vz:rnd(1.8,3.2),hp:h,max:h,tf:rnd(0,.6),tm:rnd(.4,1.8),tl:rnd(0,1),wt:0,wp:null};
      ring(e.gx,e.gy,.6,SIDE[e.c].glow,e.z);}
  });
}
function pickTarget(e){ // nearest-ish enemy; enemy flagship only once its fleet is gone
  const M=mayhem,foe=other(e.c),fk=foe===M.lose?M.king:M.wking,c=ents.filter(o=>o.alive&&o.c===foe&&o!==fk&&o.fly&&!o.fly.dead);
  if(!c.length)return fk&&fk.alive&&fk.fly&&!fk.fly.dead?fk:null;
  c.sort((a,b)=>Math.hypot(a.gx-e.gx,a.gy-e.gy,a.z-e.z)-Math.hypot(b.gx-e.gx,b.gy-e.gy,b.z-e.z));
  return c[Math.random()*Math.min(3,c.length)|0];
}
function nearestFlyer(e){let best=null,bd=1e9;for(const o of ents){if(!o.alive||o.c===e.c||!o.fly||o.fly.dead)continue;const d=Math.hypot(o.gx-e.gx,o.gy-e.gy,o.z-e.z);if(d<bd){bd=d;best=o;}}return best;}
function loserEvade(f,d){f.modeT=(f.modeT||rnd(2,4))-d;if(f.modeT<0){f.modeT=rnd(2,4);f.evade=Math.random()<.2;}return f.evade;}
function flyUpdate(e,d){
  const f=e.fly,M=mayhem,win=e.c===M.win;let tx,ty,tz;
  if(f.dead){ // crippled flagship tumbles and sinks
    f.vz-=.7*d;f.vx*=Math.pow(.3,d);f.vy*=Math.pow(.3,d);e.h+=d*2.5;e.th=e.h;
    e.gx+=f.vx*d;e.gy+=f.vy*d;e.z=Math.max(.1,e.z+f.vz*d);
    if(Math.random()<d*40)parts.push({x:e.gx+rnd(-.2,.2),y:e.gy+rnd(-.2,.2),z:e.z,vx:rnd(-.1,.1),vy:rnd(-.1,.1),vz:rnd(.1,.4),life:1.2,max:1.2,c:'80,70,80',k:'smoke',sz:.15});
    return;
  }
  if(M.over){const a=f.slot+T*.35;tx=4+Math.cos(a)*3.3;ty=4+Math.sin(a)*3.3;tz=2.1+Math.sin(T*1.3+f.slot)*.3;}
  else if(win||!loserEvade(f,d)){
    if(!f.tgt||!f.tgt.alive||(f.tgt.fly&&f.tgt.fly.dead)||Math.random()<d*.15)f.tgt=pickTarget(e);
    const t=f.tgt;
    if(t){f.ospd=f.ospd||rnd(.9,1.8)*(Math.random()<.5?-1:1);f.orb=(f.orb||rnd(0,6))+d*f.ospd;f.R=f.R||rnd(1.3,2.8);
      tx=t.gx+Math.cos(f.orb)*f.R;ty=t.gy+Math.sin(f.orb)*f.R;tz=Math.max(.5,t.z+Math.sin(f.orb*1.4)*.9+.2);}
    else{tx=e.gx;ty=e.gy;tz=e.z;}
  }else{
    f.wt-=d;if(f.wt<=0||!f.wp){f.wt=rnd(1,2.5);f.wp=[rnd(-1,9),rnd(-1,9),rnd(.5,3.3)];}
    [tx,ty,tz]=f.wp;
  }
  const ax=tx-e.gx,ay=ty-e.gy,az=tz-e.z,dist=Math.hypot(ax,ay,az)||1,acc=win?7:6,mx=win?3.6:3;
  f.vx+=ax/dist*acc*d;f.vy+=ay/dist*acc*d;f.vz+=az/dist*acc*d*.8;
  const dr=Math.pow(.55,d);f.vx*=dr;f.vy*=dr;f.vz*=dr;
  const sp=Math.hypot(f.vx,f.vy,f.vz);if(sp>mx){f.vx*=mx/sp;f.vy*=mx/sp;f.vz*=mx/sp;}
  const lo=-1.2,hi=9.2;
  if(e.gx<lo)f.vx+=(lo-e.gx)*10*d;if(e.gx>hi)f.vx-=(e.gx-hi)*10*d;if(e.gy<lo)f.vy+=(lo-e.gy)*10*d;if(e.gy>hi)f.vy-=(e.gy-hi)*10*d;
  if(e.z>3.6)f.vz-=(e.z-3.6)*10*d;
  e.gx+=f.vx*d;e.gy+=f.vy*d;e.z+=f.vz*d;if(e.z<.25){e.z=.25;f.vz=Math.abs(f.vz)*.5;}
  if(Math.hypot(f.vx,f.vy)>.15)e.th=Math.atan2(f.vy,f.vx);
  const p=shipPos(e);parts.push({x:p[0],y:p[1],z:p[2],vx:0,vy:0,vz:0,life:.45,max:.45,c:SIDE[e.c].eng,k:'trail',sz:2});
  if(e!==M.wking&&f.hp<f.max*.55&&Math.random()<d*14){parts.push({x:e.gx,y:e.gy,z:e.z,vx:rnd(-.1,.1),vy:rnd(-.1,.1),vz:rnd(0,.2),life:1,max:1,c:'70,65,75',k:'smoke',sz:.09});burst(e.gx,e.gy,e.z,2,'255,150,60',.6);}
  if(M.over)return;
  if(!f.tgt||!f.tgt.alive)f.tgt=pickTarget(e);const tgt=f.tgt;if(!tgt)return;
  const dd=Math.hypot(tgt.gx-e.gx,tgt.gy-e.gy,tgt.z-e.z);e.aim=tgt;
  f.tf-=d;if(f.tf<=0&&dd<5.5){f.tf=rnd(.035,.07);cannon(e,tgt,win);}
  f.tm-=d;if(f.tm<=0&&dd<7){f.tm=rnd(.9,2);volley(e,tgt,win?{n:1+(Math.random()*2|0),intercept:Math.random()<.3,dmg:2.5}:{n:1+(Math.random()*2|0),intercept:Math.random()<.3,dmg:2.5});}
  if('RQK'.includes(e.t)){f.tl-=d;if(f.tl<=0&&dd<6){f.tl=win?rnd(.5,1.1):rnd(1.5,3);if(isCres(e)){lightning(e,tgt);damage(tgt,2.2);}else if(isEcl(e)){f.tl+=1;railBeam(e,tgt,false,5);}else{laser(e,tgt,true);damage(tgt,1.4);}}}
}
function cannon(e,t,win){
  const p=shipPos(e),dd=Math.hypot(t.gx-p[0],t.gy-p[1],t.z-p[2]),tt=Math.max(.06,dd/10);
  const tv=t.fly||{vx:0,vy:0,vz:0},hit=Math.random()<(win?.44:.46),sp=hit?.05:.5;
  const q=[t.gx+tv.vx*tt+rnd(-sp,sp),t.gy+tv.vy*tt+rnd(-sp,sp),t.z+tv.vz*tt+rnd(-sp,sp)*.6];
  bullets.push({x:p[0],y:p[1],z:p[2],vx:(q[0]-p[0])/tt,vy:(q[1]-p[1])/tt,vz:(q[2]-p[2])/tt,life:tt,c:win?'255,235,150':SIDE[e.c].las,
    end:()=>{if(!t.alive)return;if(hit){damage(t,.35);burst(q[0],q[1],q[2],3,'255,220,140',.8);}
      else if(!win&&Math.random()<.35){t.shield=Math.max(t.shield,.5);burst(q[0],q[1],q[2],2,SIDE[e.c].las,.6);}}});
  if(Math.random()<.12)sfx('pd');
}
function damage(e,dmg){
  const M=mayhem;if(!M||!e.fly||!e.alive||e.fly.dead||M.over)return;
  if(e===M.wking||(e===M.king&&!M.lastStand)){e.shield=1;return;} // flagships shielded (loser's drops at last stand)
  e.fly.hp-=dmg;
  if(e.fly.hp<=0){if(e===M.king)finale(e);else kill(e);}
}
function kill(e){
  const M=mayhem;e.fly.dead=1;e.alive=false;
  explode(e.gx,e.gy,e.z,{P:1,N:1.2,B:1.2,R:1.7,Q:2}[e.t],SIDE[e.c].glow);
  const left=ents.filter(o=>o.alive&&o.c===M.lose&&o!==M.king).length,wl=ents.filter(o=>o.alive&&o.c===M.win).length;
  if(e.c===M.win){status(`${SIDE[M.win].name} ${wl} · ${SIDE[M.lose].name} ${left+1}`);return;}
  if(!left&&!M.lastStand){M.lastStand=true;M.king.shield=1.5;banner('LAST STAND',SIDE[M.lose].tint,'Flagship shields collapsing',1.6);status(`${SIDE[M.lose].name} flagship alone and exposed`);}
  else if(left)status(`${SIDE[M.win].name} ${wl} · ${SIDE[M.lose].name} ${left+1}`);
}
function finale(k){
  const M=mayhem;k.fly.dead=1;status(`${SIDE[M.lose].name} flagship — reactor breach`);
  for(let i=0;i<9;i++)at(i*.16,()=>explode(k.gx+rnd(-.35,.35),k.gy+rnd(-.35,.35),k.z+rnd(-.1,.3),.8,SIDE[k.c].glow));
  at(1.5,()=>{
    explode(k.gx,k.gy,k.z,3.5,'255,230,170');ring(k.gx,k.gy,4.5,'255,255,255',k.z);whiteout=.6;k.alive=false;M.over=true;
    banner('VICTORY',SIDE[M.win].tint,`${SIDE[M.lose].name} annihilated`,5);status(`${SIDE[M.win].name} holds the field`);
    ents.filter(e=>e.alive&&e.c===M.win).forEach((e,i,a)=>{e.fly.slot=i/a.length*6.283;e.aim=null;});
    if(mode==='auto')at(8,()=>newGame('auto'));
  });
}
