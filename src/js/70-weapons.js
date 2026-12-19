// ---------------- WEAPONS & FX ----------------
function shipPos(e){ // random ship in squadron, world coords
  const sq=squadOf(e),s=sq[Math.random()*sq.length|0],c=Math.cos(e.h),n=Math.sin(e.h);
  return[e.gx+s[1]*c-s[2]*n,e.gy+s[1]*n+s[2]*c,e.z+.03];
}
function volley(a,v,o){
  for(let i=0;i<o.n;i++){
    const p0=shipPos(a),p1=[v.gx+rnd(-.12,.12),v.gy+rnd(-.12,.12),v.z+.05];
    const side=Math.random()<.5?-1:1,dx=p1[0]-p0[0],dy=p1[1]-p0[1];
    const c=[(p0[0]+p1[0])/2-dy*.5*side,(p0[1]+p1[1])/2+dx*.5*side,Math.max(p0[2],p1[2])+rnd(.8,1.6)];
    missiles.push({p0,p1,c,t:0,dur:rnd(.55,.85)+Math.hypot(dx,dy)*.05,v,a,intercept:o.intercept,killAt:rnd(.55,.85),col:SIDE[a.c].eng,pdT:0,dmg:o.dmg});
    sfx('missile');
  }
}
function laser(a,v,heavy,shieldOnly){
  const p0=shipPos(a),p1=[v.gx+rnd(-.1,.1),v.gy+rnd(-.1,.1),v.z+.06];
  beam(p0,p1,SIDE[a.c].las,heavy?.22:.1,heavy?4:2);
  burst(p1[0],p1[1],p1[2],heavy?14:7,SIDE[a.c].las,2);
  if(shieldOnly||!v.dying)v.shield=Math.max(v.shield,.6);
  sfx(heavy?'heavy':'laser');
}
function lightning(a,v,shieldOnly){ // Crescent's prong-arc bolt
  const c=Math.cos(a.h),n=Math.sin(a.h),p0=[a.gx+.44*c,a.gy+.44*n,a.z+.02],p1=[v.gx+rnd(-.08,.08),v.gy+rnd(-.08,.08),v.z+.05];
  beams.push({p0,p1,c:SIDE[a.c].glow,life:.3,max:.3,w:3,bolt:1});
  burst(p1[0],p1[1],p1[2],16,'255,220,200',2);flash(p1[0],p1[1],p1[2],.3,SIDE[a.c].glow);
  if(shieldOnly||!v.dying)v.shield=Math.max(v.shield,.7);shake+=1.5;sfx('heavy');
}
function railBeam(a,v,shieldOnly,dmg){ // Eclipse: charge between the spires, then one huge beam down the rails
  a.charge=1;const tip=()=>{const c=Math.cos(a.h),n=Math.sin(a.h);return[a.gx+.44*c,a.gy+.44*n,a.z+.02];};
  for(let i=0;i<10;i++)at(i*.04,()=>{const t=tip(),r=rnd(.15,.3),q=rnd(0,6.283);parts.push({x:t[0]+Math.cos(q)*r,y:t[1]+Math.sin(q)*r,z:t[2]+rnd(-.1,.1),vx:-Math.cos(q)*r*2.5,vy:-Math.sin(q)*r*2.5,vz:0,life:.4,max:.4,c:'200,240,255',k:'spark',sz:1});});
  at(.42,()=>{a.charge=0;if(!v.alive)return;const p0=tip(),p1=[v.gx,v.gy,v.z+.05];
    beams.push({p0,p1,c:'140,220,255',life:.5,max:.5,w:7});beams.push({p0,p1,c:'255,255,255',life:.3,max:.3,w:3});
    flash(p0[0],p0[1],p0[2],.4,'180,235,255');flash(p1[0],p1[1],p1[2],.6,'160,225,255');burst(p1[0],p1[1],p1[2],30,'200,240,255',2.5);ring(p1[0],p1[1],.8,'140,220,255',p1[2]);
    if(shieldOnly||!v.dying)v.shield=Math.max(v.shield,.9);if(dmg)damage(v,dmg);shake+=4;sfx('heavy');sfx('boom',.6);});
}
function beam(p0,p1,c,life,w){beams.push({p0,p1,c,life,max:life,w});}
function flash(x,y,z,r,c){flashes.push({x,y,z,r:r*1.3,c,life:.45,max:.45});}
function ring(x,y,r,c,z=0){rings.push({x,y,z,r,c,life:.7,max:.7});}
function burst(x,y,z,n,c,spd){
  for(let i=0;i<n;i++){const a=Math.random()*6.283,s=rnd(.3,1)*spd;parts.push({x,y,z,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:rnd(-1,1)*s*.7,life:rnd(.2,.5),max:.5,c,k:'spark',sz:1});}
}
function explode(x,y,z,size,c){
  flash(x,y,z,size*.9,'255,240,210');flash(x,y,z,size*.6,c);ring(x,y,size*1.1,c,z);
  burst(x,y,z,Math.round(45*size),'255,210,140',2.2*size);burst(x,y,z,Math.round(20*size),c,1.4*size);
  for(let i=0;i<10*size;i++){const a=Math.random()*6.283,s=rnd(.15,.6)*size;parts.push({x,y,z,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:rnd(0,.9)*size,life:rnd(1,1.8),max:1.8,c:'150,160,175',k:'debris',sz:rnd(2,4.5),r:Math.random()*6,vr:rnd(-8,8)});}
  for(let i=0;i<8*size;i++)parts.push({x:x+rnd(-.15,.15),y:y+rnd(-.15,.15),z,vx:rnd(-.2,.2),vy:rnd(-.2,.2),vz:rnd(.05,.3),life:rnd(.9,1.6),max:1.6,c:'90,80,90',k:'smoke',sz:rnd(.12,.25)*size});
  shake=Math.min(16,shake+size*7);sfx('boom',size);
}
function ambient(){
  const live=ents.filter(e=>e.alive&&!e.dying&&!e.moving&&e.alpha>0.9);if(live.length<2)return;
  const a=live[Math.random()*live.length|0],v=nearestEnemy(a,5.5);if(!v||v.moving)return;
  a.th=Math.atan2(v.gy-a.gy,v.gx-a.gx);a.aim=v;
  const r=Math.random();
  if(r<.45)volley(a,v,{n:1+(Math.random()*3|0),intercept:1});
  else if(r<.8){if(isCres(a))lightning(a,v,true);else if(isEcl(a))railBeam(a,v,true);else for(let i=0;i<3;i++)at(i*.09,()=>laser(a,v,false,true));}
  else{for(let i=0;i<14;i++)at(i*.03,()=>{const p=shipPos(a),q=[v.gx+rnd(-.35,.35),v.gy+rnd(-.35,.35),v.z+rnd(0,.25)];bullets.push({x:p[0],y:p[1],z:p[2],vx:(q[0]-p[0])/.35,vy:(q[1]-p[1])/.35,vz:(q[2]-p[2])/.35,life:.35,c:SIDE[a.c].eng});});v.shield=.7;sfx('pd');}
  at(1.2,()=>{a.aim=null;if(!a.moving&&!overInfo)a.th=baseH(a.c);});
}

