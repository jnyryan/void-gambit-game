// ---------------- UPDATE ----------------
function update(dt){
  sBudget=Math.max(0,sBudget-dt*25);
  if(bannerTimer>0){bannerTimer-=dt;if(bannerTimer<=0)$('banner').style.opacity=0;}
  if(paused)return;
  const d=dt*speed;gt+=d;T+=d;
  events.sort((a,b)=>a.t-b.t);
  while(events.length&&events[0].t<=gt)events.shift().fn();
  if(chaos>0&&phase!=='warp'&&!mayhem){chaosT-=d;if(chaosT<=0){chaosT=rnd(.5,1.5)*1.8/chaos;ambient();}}
  for(const e of ents){
    if(e.fly)flyUpdate(e,d);
    if(e.tw){const w=e.tw,u=Math.min(1,(gt-w.t0)/w.dur),k=e.warp?1-Math.pow(1-u,4):u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
      e.gx=w.x0+(w.x1-w.x0)*k;e.gy=w.y0+(w.y1-w.y0)*k;e.z=w.z0+(.32-w.z0)*k+w.arc*Math.sin(Math.PI*u);
      if(Math.hypot(w.x1-w.x0,w.y1-w.y0)>.01)e.th=Math.atan2(w.y1-w.y0,w.x1-w.x0);
      if(u>=1){e.tw=null;e.moving=false;if(!e.aim)e.th=baseH(e.c);if(e.warp){e.warp=0;flash(e.gx,e.gy,e.z,.45,SIDE[e.c].glow);ring(e.gx,e.gy,.7,SIDE[e.c].glow,e.z);}}
      else if(!e.warp&&Math.random()<.9){const p=shipPos(e);parts.push({x:p[0],y:p[1],z:p[2],vx:0,vy:0,vz:0,life:.35,max:.35,c:SIDE[e.c].eng,k:'trail',sz:2});}
    }
    let dh=e.th-e.h;while(dh>Math.PI)dh-=6.283;while(dh<-Math.PI)dh+=6.283;e.h+=dh*Math.min(1,d*6);
    e.shield=Math.max(0,e.shield-d*1.4);
  }
  ents=ents.filter(e=>e.alive);
  // missiles
  for(const m of missiles){
    m.t+=d/m.dur;if(m.v.alive&&m.v.fly)m.p1=[m.v.gx,m.v.gy,m.v.z+.05];const p=bez(m,Math.min(1,m.t));m.x=p[0];m.y=p[1];m.z=p[2];
    parts.push({x:m.x,y:m.y,z:m.z,vx:rnd(-.05,.05),vy:rnd(-.05,.05),vz:.03,life:.8,max:.8,c:'180,190,215',k:'smoke',sz:.055});parts.push({x:m.x,y:m.y,z:m.z,vx:0,vy:0,vz:0,life:.25,max:.25,c:m.col,k:'trail',sz:2});
    if(m.intercept&&m.t>m.killAt-.3&&m.v.alive){ // point defence tracers from target
      m.pdT-=d;if(m.pdT<=0){m.pdT=.025;const s=shipPos(m.v),tt=.12;bullets.push({x:s[0],y:s[1],z:s[2],vx:(m.x-s[0])/tt+rnd(-.6,.6),vy:(m.y-s[1])/tt+rnd(-.6,.6),vz:(m.z-s[2])/tt,life:tt,c:'255,240,150'});m.v.aim=m.a;if(Math.random()<.3)sfx('pd');}
    }
    if(m.intercept&&m.t>=m.killAt){m.dead=1;flash(m.x,m.y,m.z,.25,'255,220,150');burst(m.x,m.y,m.z,14,'255,200,120',1.2);sfx('boom',.3);}
    else if(m.t>=1){m.dead=1;flash(m.x,m.y,m.z,.35,m.col);burst(m.x,m.y,m.z,18,'255,200,120',1.5);if(m.v.alive)m.v.shield=Math.max(m.v.shield,.8);if(m.dmg)damage(m.v,m.dmg);shake+=1.5;sfx('boom',.4);}
  }
  missiles=missiles.filter(m=>!m.dead);
  for(const b of beams)b.life-=d;beams=beams.filter(b=>b.life>0);
  for(const b of bullets){b.x+=b.vx*d;b.y+=b.vy*d;b.z+=b.vz*d;b.life-=d;if(b.life<=0&&b.end)b.end();}bullets=bullets.filter(b=>b.life>0);
  for(const p of parts){p.x+=p.vx*d;p.y+=p.vy*d;p.z+=p.vz*d;const dr=p.k==='spark'?.9:.97;p.vx*=Math.pow(dr,d*60);p.vy*=Math.pow(dr,d*60);p.vz*=Math.pow(dr,d*60);
    if(p.k==='debris'){p.vz-=1.2*d;if(p.z<0){p.z=0;p.vz*=-.3;p.vx*=.6;p.vy*=.6;}p.r+=p.vr*d;}p.life-=d;}
  parts=parts.filter(p=>p.life>0);if(parts.length>3200)parts.splice(0,parts.length-3200);
  for(const r of rings)r.life-=d;rings=rings.filter(r=>r.life>0);
  for(const f of flashes)f.life-=d;flashes=flashes.filter(f=>f.life>0);
  shake*=Math.pow(.02,dt);whiteout*=Math.pow(.05,dt);if(mayhem&&!mayhem.over&&gt-mayhem.t>45)for(const e of ents)if(e.c===mayhem.lose)damage(e,99);shX=(Math.random()-.5)*shake;shY=(Math.random()-.5)*shake;
}
function bez(m,t){const u=1-t;return[0,1,2].map(i=>u*u*m.p0[i]+2*u*t*m.c[i]+t*t*m.p1[i]);}

