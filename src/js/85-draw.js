// ---------------- DRAW ----------------
function poly(pts){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();}
function drawBoard(){
  const Z=-.28;
  // slab sides
  const f1=[P(0,0,0),P(8,0,0),P(8,0,Z),P(0,0,Z)],f2=[P(0,0,0),P(0,8,0),P(0,8,Z),P(0,0,Z)];
  ctx.fillStyle='#1d3358';poly(f1);ctx.fill();ctx.fillStyle='#132440';poly(f2);ctx.fill();ctx.strokeStyle='rgba(120,210,255,.35)';ctx.lineWidth=1;poly(f1);ctx.stroke();poly(f2);ctx.stroke();
  ctx.globalCompositeOperation='lighter';
  for(let i=0;i<16;i++){const on=((T*4+i)|0)%16<2;const q=i<8?P(i+.5,0,Z*.5):P(0,i-8+.5,Z*.5);
    ctx.fillStyle=on?'rgba(120,230,255,.9)':'rgba(60,120,180,.35)';ctx.fillRect(q[0]-1.5,q[1]-1.5,3,3);}
  ctx.globalCompositeOperation='source-over';
  const scan=(T*1.3)%14-3;
  const chkSq=S&&inCheck(S)?kingSq(S.b,S.turn):-1;
  for(let gy=0;gy<8;gy++)for(let gx=0;gx<8;gx++){
    const sq=gy*8+gx,light=(gx+gy)%2===1;
    const sc=Math.max(0,1-Math.abs(gx+gy-scan*1.2)/1.6);
    let fill=light?`rgba(${38+sc*30},${66+sc*50},${112+sc*60},.82)`:`rgba(${9+sc*20},${17+sc*35},${38+sc*50},.88)`;
    if(lastMove&&(sq===lastMove.from||sq===lastMove.to))fill=light?'rgba(150,120,50,.75)':'rgba(110,85,30,.8)';
    if(sq===selected)fill='rgba(60,190,255,.75)';
    if(sq===chkSq)fill=`rgba(255,${50+40*Math.sin(T*8)|0},40,.8)`;
    poly([P(gx,gy,0),P(gx+1,gy,0),P(gx+1,gy+1,0),P(gx,gy+1,0)]);ctx.fillStyle=fill;ctx.fill();
    ctx.strokeStyle='rgba(110,200,255,.16)';ctx.lineWidth=1;ctx.stroke();
  }
  if(selected>=0){ctx.globalCompositeOperation='lighter';for(const m of legalCache)if(m.from===selected){const[x,y]=ctr(m.to),p=P(x,y,0);ctx.fillStyle=m.cap?'rgba(255,90,60,.6)':'rgba(120,230,255,.55)';ctx.beginPath();ctx.ellipse(p[0],p[1],hw*.18*(1+.15*Math.sin(T*6)),hh*.18*(1+.15*Math.sin(T*6)),0,0,7);ctx.fill();}ctx.globalCompositeOperation='source-over';}
  ctx.save();ctx.shadowColor='#3cc8ff';ctx.shadowBlur=14;ctx.strokeStyle='rgba(120,220,255,.75)';ctx.lineWidth=1.5;poly([P(0,0,0),P(8,0,0),P(8,8,0),P(0,8,0)]);ctx.stroke();ctx.restore();
  ctx.font=`${Math.max(9,hw*.28)}px ui-monospace,monospace`;ctx.fillStyle='rgba(140,190,230,.6)';ctx.textAlign='center';ctx.textBaseline='middle';
  for(let i=0;i<8;i++){let p=P(i+.5,-.45,Z);ctx.fillText('abcdefgh'[i],p[0],p[1]);p=P(-.45,i+.5,Z);ctx.fillText(String(i+1),p[0],p[1]);}
}
function L(e,lx,ly,z){const c=Math.cos(e.h),s=Math.sin(e.h);return P(e.gx+lx*c-ly*s,e.gy+lx*s+ly*c,z);}
function drawEnt(e){
  const sd=SIDE[e.c];ctx.globalAlpha=e.alpha;
  const sp=P(e.gx,e.gy,0),onB=e.gx>0&&e.gx<8&&e.gy>0&&e.gy<8,hz=Math.max(0,e.z-.32);
  if(onB){const k=1+hz*.25;ctx.fillStyle=`rgba(0,0,0,${.38/(1+hz*.8)})`;ctx.beginPath();ctx.ellipse(sp[0],sp[1],hw*.36*k,hh*.36*k,0,0,7);ctx.fill();}
  if(hz>.4&&onB){const tp=P(e.gx,e.gy,e.z-.05);ctx.strokeStyle=`rgba(${sd.glow},.18)`;ctx.lineWidth=1;ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(sp[0],sp[1]);ctx.lineTo(tp[0],tp[1]);ctx.stroke();ctx.setLineDash([]);}
  ctx.globalCompositeOperation='lighter';
  const pg=ctx.createRadialGradient(sp[0],sp[1],0,sp[0],sp[1],hw*.5);pg.addColorStop(0,`rgba(${sd.glow},.18)`);pg.addColorStop(1,`rgba(${sd.glow},0)`);
  if(hz<.5){ctx.fillStyle=pg;ctx.beginPath();ctx.ellipse(sp[0],sp[1],hw*.5,hh*.5,0,0,7);ctx.fill();}
  if(e.warp&&e.tw){
    const w=e.tw,u=Math.min(1,(gt-w.t0)/w.dur),f=Math.pow(1-u,1.5),dx=w.x0-w.x1,dy=w.y0-w.y1,dl=Math.hypot(dx,dy)||1,len=.25+3.5*f;
    for(const[,ox,oy]of squadOf(e)){
      const c=Math.cos(e.h),n=Math.sin(e.h),sx=e.gx+ox*c-oy*n,sy=e.gy+ox*n+oy*c;
      const a=P(sx,sy,e.z),b=P(sx+dx/dl*len,sy+dy/dl*len,e.z+.25*f);
      const g=ctx.createLinearGradient(a[0],a[1],b[0],b[1]);g.addColorStop(0,`rgba(255,255,255,${.9*f+.1})`);g.addColorStop(.25,`rgba(${sd.eng},${.7*f})`);g.addColorStop(1,`rgba(${sd.eng},0)`);
      ctx.strokeStyle=g;ctx.lineWidth=1+hw*.07*f;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
    }
    ctx.lineCap='butt';
  }
  ctx.globalCompositeOperation='source-over';
  // escorts on orbit: full drones, banking along their path; ones behind the ship draw first
  const orb=[];squadOf(e).forEach(([type,ox,oy])=>{const o=SHIP[type].orbit;if(!o)return;const c=Math.cos(e.h),n=Math.sin(e.h);
    for(let k=0;k<o.n;k++){const a=T*1.1+k*6.283/o.n,lx=ox+Math.cos(a)*o.r,ly=oy+Math.sin(a)*o.r*.85,wx=e.gx+lx*c-ly*n,wy=e.gy+lx*n+ly*c;
      orb.push({e:Object.assign({},e,{gx:wx,gy:wy,h:e.h+a+Math.PI/2,moving:true,aim:null,z:e.z+.06+Math.sin(a*2)*.04}),k});}});
  const back=orb.filter(o=>o.e.gx+o.e.gy>e.gx+e.gy),front=orb.filter(o=>o.e.gx+o.e.gy<=e.gx+e.gy);
  back.forEach(o=>drawShip(o.e,['drone',0,0],7+o.k));
  squadOf(e).forEach((s3,i)=>drawShip(e,s3,i));
  front.forEach(o=>drawShip(o.e,['drone',0,0],7+o.k));
  function drawShip(e,[type,ox,oy],i){
    const sh=SHIP[type],z=e.z+Math.sin(T*2.2+e.ph+i*1.9)*.035+(i?.04:0),hulls=sh.hulls||[sh.poly],pts=hulls[0];
    const th=sh.thick||.045,sd=sh.pal?Object.assign({},SIDE[e.c],sh.pal):SIDE[e.c];
    if(sh.aura){const ac=L(e,ox-.05,oy,z-.05),ar=hw*.62;const ag=ctx.createRadialGradient(ac[0],ac[1],ar*.2,ac[0],ac[1],ar);ag.addColorStop(0,'rgba(0,4,12,.55)');ag.addColorStop(.75,'rgba(0,8,24,.35)');ag.addColorStop(.92,`rgba(${sd.glow},${.1+.08*Math.sin(T*1.3)})`);ag.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=ag;ctx.beginPath();ctx.ellipse(ac[0],ac[1],ar,ar*.62,0,0,7);ctx.fill();}
    if(sh.rings)for(const[rx,ry,ro,ri,segs]of sh.rings)for(let sg=0;sg<(segs||1);sg++){
      const a0=segs?T*.35+sg*6.283/segs:0,span=segs?6.283/segs*.72:6.283,N=segs?10:28;
      const circ=(r,zz)=>{const o=[];for(let k=0;k<(segs?N+1:N);k++){const a=a0+k/N*span;o.push(L(e,rx+ox+Math.cos(a)*r,ry+oy+Math.sin(a)*r,zz));}return o;};
      for(const[zz,fill]of[[z-th,sd.hull2],[z,sd.hull]]){const A=circ(ro,zz),B=circ(ri,zz).reverse();
        if(segs){ctx.beginPath();A.concat(B).forEach((q,k)=>k?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(zz===z){ctx.strokeStyle=sd.edge;ctx.lineWidth=.9;ctx.stroke();}continue;}ctx.beginPath();A.forEach((q,k)=>k?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();B.forEach((q,k)=>k?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();ctx.fillStyle=fill;ctx.fill('evenodd');if(zz===z){ctx.strokeStyle=sd.edge;ctx.lineWidth=.9;ctx.stroke();}}
      if(sg>0)continue;ctx.globalCompositeOperation='lighter';for(let k=0;k<6;k++){const a=T*1.6+k*1.047,q=L(e,rx+ox+Math.cos(a)*(ro+ri)/2,ry+oy+Math.sin(a)*(ro+ri)/2,z+.01);ctx.fillStyle=`rgba(${sd.eng},.9)`;ctx.beginPath();ctx.arc(q[0],q[1],Math.max(1,hw*.018),0,7);ctx.fill();}ctx.globalCompositeOperation='source-over';
    }
    if(sh.sails){ctx.globalCompositeOperation='lighter';for(const h of sh.sails){poly(h.map(p=>L(e,p[0]+ox,p[1]+oy,z+.01)));ctx.fillStyle=`rgba(${sd.glow},${.2+.06*Math.sin(T*3)})`;ctx.fill();ctx.strokeStyle=`rgba(${sd.eng},.7)`;ctx.lineWidth=1;ctx.stroke();}ctx.globalCompositeOperation='source-over';}
    for(const h of hulls){poly(h.map(p=>L(e,p[0]+ox,p[1]+oy,z-th)));ctx.fillStyle=sd.hull2;ctx.fill();}
    const a=L(e,pts[0][0]+ox,oy,z),b=L(e,-.2+ox,oy,z);const gr=ctx.createLinearGradient(a[0],a[1],b[0],b[1]);gr.addColorStop(0,sd.hull);gr.addColorStop(1,sd.hull2);
    for(const h of hulls){poly(h.map(p=>L(e,p[0]+ox,p[1]+oy,z)));ctx.fillStyle=gr;ctx.fill();ctx.strokeStyle=sd.edge;ctx.lineWidth=type==='drone'?.8:1.1;ctx.stroke();}
    if(sh.glass){ctx.globalCompositeOperation='lighter';sh.glass.forEach((h,k)=>{poly(h.map(p=>L(e,p[0]+ox,p[1]+oy,z+.01)));ctx.fillStyle=`rgba(${sd.glow},${.18+.14*Math.sin(T*2.5+k*1.6)})`;ctx.fill();ctx.strokeStyle=`rgba(${sd.eng},.55)`;ctx.lineWidth=.8;ctx.stroke();});ctx.globalCompositeOperation='source-over';}
    if(sh.det)sh.det.forEach((h,k)=>{const dz=z+.012+(sh.stack?k*.04:0);if(sh.stack){poly(h.map(p=>L(e,p[0]+ox,p[1]+oy,dz-.035)));ctx.fillStyle=sd.hull2;ctx.fill();}poly(h.map(p=>L(e,p[0]+ox,p[1]+oy,dz)));ctx.fillStyle=sh.stack?sd.hull:sd.hull2;ctx.fill();ctx.strokeStyle=sh.trim?`rgba(${sh.trim},.9)`:sd.edge;ctx.globalAlpha=e.alpha*(sh.trim?1:.6);ctx.lineWidth=.8;ctx.stroke();ctx.globalAlpha=e.alpha;});
    // spine & cockpit
    const n=pts[0][0];const s1=L(e,n*.7+ox,oy,z+.005),s2=L(e,-n*.6+ox,oy,z+.005);
    ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(s1[0],s1[1]);ctx.lineTo(s2[0],s2[1]);ctx.stroke();
    const ck=L(e,n*.45+ox,oy,z+.01);ctx.fillStyle=`rgba(${sd.eng},.95)`;ctx.beginPath();ctx.arc(ck[0],ck[1],Math.max(1,hw*.025),0,7);ctx.fill();
    const barrel=(x0,y0,ang,len,w)=>{const c4=Math.cos(ang),n4=Math.sin(ang),A=L(e,x0+ox,y0+oy,z+.02),B=L(e,x0+ox+c4*len,y0+oy+n4*len,z+.02);ctx.lineCap='butt';ctx.strokeStyle=sd.edge;ctx.lineWidth=hw*w+1.6;ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.stroke();ctx.strokeStyle=sd.hull2;ctx.lineWidth=hw*w;ctx.stroke();};
    if(sh.bars)for(const[bx,by,ba,bl,bw]of sh.bars)barrel(bx,by,ba,bl,bw||.03);
    if(sh.guns)for(const[gx2,gy2,gr,gl,gn]of sh.guns){
      let ang=0;if(e.aim&&e.aim.alive){const c5=Math.cos(e.h),n5=Math.sin(e.h),wx=e.gx+(gx2+ox)*c5-(gy2+oy)*n5,wy=e.gy+(gx2+ox)*n5+(gy2+oy)*c5;ang=Math.atan2(e.aim.gy-wy,e.aim.gx-wx)-e.h;}
      for(let k=0;k<gn;k++){const off=(k-(gn-1)/2)*gr*.7;barrel(gx2-Math.sin(ang)*off,gy2+Math.cos(ang)*off,ang,gl,.034);}
      const gp=[];for(let k=0;k<14;k++){const a=k/14*6.283;gp.push(L(e,gx2+ox+Math.cos(a)*gr,gy2+oy+Math.sin(a)*gr,z+.03));}
      poly(gp);ctx.fillStyle=sd.hull;ctx.fill();ctx.strokeStyle=sd.edge;ctx.lineWidth=1;ctx.stroke();
      const gc=L(e,gx2+ox,gy2+oy,z+.035);ctx.fillStyle=sd.hull2;ctx.beginPath();ctx.arc(gc[0],gc[1],hw*gr*.35,0,7);ctx.fill();}
    if(sh.tur){for(const[tx,ty]of sh.tur){const tp=L(e,tx+ox,ty+oy,z+.01);ctx.fillStyle=sd.hull2;ctx.strokeStyle=sd.edge;ctx.lineWidth=.8;ctx.beginPath();ctx.arc(tp[0],tp[1],hw*.03,0,7);ctx.fill();ctx.stroke();
      let ang;if(e.aim&&e.aim.alive){const q=P(e.aim.gx,e.aim.gy,e.aim.z);ang=Math.atan2(q[1]-tp[1],q[0]-tp[0]);}else{const f=L(e,tx+ox+.2,ty+oy,z+.01);ang=Math.atan2(f[1]-tp[1],f[0]-tp[0]);}
      ctx.beginPath();ctx.moveTo(tp[0],tp[1]);ctx.lineTo(tp[0]+Math.cos(ang)*hw*.07,tp[1]+Math.sin(ang)*hw*.07);ctx.stroke();}}
    ctx.globalCompositeOperation='lighter';
    if(sh.blink)sh.blink.forEach(([bx,by],k)=>{if((T*1.2+k*.33)%1<.1){const bp=L(e,bx+ox,by+oy,z+.02),br=hw*.05;const bg=ctx.createRadialGradient(bp[0],bp[1],0,bp[0],bp[1],br);bg.addColorStop(0,'rgba(255,255,255,1)');bg.addColorStop(.4,`rgba(${sd.eng},.8)`);bg.addColorStop(1,`rgba(${sd.eng},0)`);ctx.fillStyle=bg;ctx.beginPath();ctx.arc(bp[0],bp[1],br,0,7);ctx.fill();}});
    if(sh.eye){const[ex2,ey2,er]=sh.eye,ep=L(e,ex2+ox,ey2+oy,z+.03),hb=Math.pow(Math.max(0,Math.sin(T*2.1)),10)+Math.pow(Math.max(0,Math.sin(T*2.1-.5)),12)*.6,r=hw*er*(1+hb*.9);
      const eg=ctx.createRadialGradient(ep[0],ep[1],0,ep[0],ep[1],r*2.1);eg.addColorStop(0,'rgba(230,250,255,.95)');eg.addColorStop(.35,`rgba(${sd.eng},.8)`);eg.addColorStop(.6,`rgba(${sd.glow},${.25+hb*.45})`);eg.addColorStop(1,`rgba(${sd.glow},0)`);ctx.fillStyle=eg;ctx.beginPath();ctx.arc(ep[0],ep[1],r*2.1,0,7);ctx.fill();}
    if(sh.core)for(const[cx2,cy2,cr]of sh.core){const cp=L(e,cx2+ox,cy2+oy,z+.02),r=hw*cr*(1+.25*Math.sin(T*5+cx2*20));const cg=ctx.createRadialGradient(cp[0],cp[1],0,cp[0],cp[1],r*1.8);cg.addColorStop(0,'rgba(255,255,230,.95)');cg.addColorStop(.3,`rgba(${sd.glow},.85)`);cg.addColorStop(1,`rgba(${sd.glow},0)`);ctx.fillStyle=cg;ctx.beginPath();ctx.arc(cp[0],cp[1],r*1.8,0,7);ctx.fill();}
    for(const[p1,p2]of(sh.arcs||(sh.arc?[sh.arc]:[]))){if(!e.charge&&Math.random()<.22)continue;const ec=e.c==='w'?'150,220,255':sd.glow,A=L(e,p1[0]+ox,p1[1]+oy,z+.02),B=L(e,p2[0]+ox,p2[1]+oy,z+.02);for(let k=0;k<2;k++){ctx.strokeStyle=k?'rgba(240,250,255,.9)':`rgba(${ec},.5)`;ctx.lineWidth=k?1:4;ctx.beginPath();ctx.moveTo(A[0],A[1]);for(let j=1;j<8;j++){const t=j/8;ctx.lineTo(A[0]+(B[0]-A[0])*t+rnd(-1,1)*hw*.04,A[1]+(B[1]-A[1])*t+rnd(-1,1)*hw*.04);}ctx.lineTo(B[0],B[1]);ctx.stroke();}}
    for(const[ex,ey]of sh.eng){const ep=L(e,ex+ox,ey+oy,z),r=hw*(type==='drone'?.04:.06)*(e.moving?1.8:1)*(.85+.3*Math.random());
      const eg=ctx.createRadialGradient(ep[0],ep[1],0,ep[0],ep[1],r);eg.addColorStop(0,'rgba(255,255,255,.95)');eg.addColorStop(.35,`rgba(${sd.eng},.8)`);eg.addColorStop(1,`rgba(${sd.eng},0)`);
      ctx.fillStyle=eg;ctx.beginPath();ctx.arc(ep[0],ep[1],r,0,7);ctx.fill();}
    ctx.globalCompositeOperation='source-over';
  }
  const shieldA=e.shield+(e.t==='K'?.12:0);
  if(shieldA>0.02){const c=P(e.gx,e.gy,e.z+.05);ctx.globalCompositeOperation='lighter';
    const col=e.t==='K'&&S&&inCheck(S)&&kingSq(S.b,S.turn)===sqEnt.indexOf(e)?'255,80,60':sd.glow;
    const rg=ctx.createRadialGradient(c[0],c[1],hw*.2,c[0],c[1],hw*.55);rg.addColorStop(0,`rgba(${col},0)`);rg.addColorStop(.85,`rgba(${col},${.35*Math.min(1,shieldA)})`);rg.addColorStop(1,`rgba(${col},0)`);
    ctx.fillStyle=rg;ctx.beginPath();ctx.ellipse(c[0],c[1],hw*.55,hw*.42,0,0,7);ctx.fill();ctx.globalCompositeOperation='source-over';}
  if(glyphs){const g=P(e.gx,e.gy,e.z+.5+Math.sin(T*1.5+e.ph)*.03);ctx.font=`${hw*.38}px "Segoe UI Symbol","DejaVu Sans",serif`;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.globalAlpha=e.alpha*(mayhem?.45:.85);ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.strokeText(GLYPH[e.t],g[0],g[1]);ctx.fillStyle=sd.tint;ctx.fillText(GLYPH[e.t],g[0],g[1]);}
  ctx.globalAlpha=1;
}
function drawFX(){
  ctx.globalCompositeOperation='source-over';
  for(const p of parts)if(p.k==='smoke'){const q=P(p.x,p.y,p.z),a=p.life/p.max;ctx.fillStyle=`rgba(${p.c},${.32*a})`;ctx.beginPath();ctx.arc(q[0],q[1],p.sz*hw*(1.6-a),0,7);ctx.fill();}
  for(const p of parts)if(p.k==='debris'){const q=P(p.x,p.y,p.z),a=Math.min(1,p.life/p.max*2);ctx.save();ctx.translate(q[0],q[1]);ctx.rotate(p.r);ctx.fillStyle=`rgba(${p.c},${a})`;ctx.fillRect(-p.sz,-p.sz*.5,p.sz*2,p.sz);ctx.fillStyle=`rgba(255,160,80,${a*.8})`;ctx.fillRect(-p.sz*.3,-p.sz*.3,p.sz*.6,p.sz*.6);ctx.restore();}
  ctx.globalCompositeOperation='lighter';
  for(const r of rings){const a=r.life/r.max,k=1-a,c=P(r.x,r.y,r.z);ctx.strokeStyle=`rgba(${r.c},${a*.8})`;ctx.lineWidth=2+3*a;ctx.beginPath();ctx.ellipse(c[0],c[1],r.r*k*hw,r.r*k*hh,0,0,7);ctx.stroke();}
  for(const p of parts){if(p.k!=='spark'&&p.k!=='trail')continue;const q=P(p.x,p.y,p.z),a=p.life/p.max;
    if(p.k==='trail'){ctx.fillStyle=`rgba(${p.c},${.7*a})`;ctx.fillRect(q[0]-1.5,q[1]-1.5,3,3);continue;}
    const q2=P(p.x-p.vx*.06,p.y-p.vy*.06,p.z-p.vz*.06);ctx.strokeStyle=`rgba(${p.c},${a})`;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(q[0],q[1]);ctx.lineTo(q2[0],q2[1]);ctx.stroke();}
  for(const b of bullets){const q=P(b.x,b.y,b.z),q2=P(b.x-b.vx*.025,b.y-b.vy*.025,b.z-b.vz*.025);ctx.strokeStyle=`rgba(${b.c},.95)`;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(q[0],q[1]);ctx.lineTo(q2[0],q2[1]);ctx.stroke();}
  for(const b of beams){const a=b.life/b.max,p=P(...b.p0),q=P(...b.p1);
    if(b.bolt){const dx=q[0]-p[0],dy=q[1]-p[1],ln=Math.hypot(dx,dy)||1,nx=-dy/ln,ny=dx/ln,pts=[p];
      for(let j=1;j<12;j++){const t=j/12,o=rnd(-1,1)*hw*.14*Math.sin(Math.PI*t);pts.push([p[0]+dx*t+nx*o,p[1]+dy*t+ny*o]);}pts.push(q);
      for(let k=0;k<2;k++){ctx.strokeStyle=k?`rgba(255,245,235,${a})`:`rgba(${b.c},${.45*a})`;ctx.lineWidth=k?1.6:7;ctx.beginPath();pts.forEach((pt,i)=>i?ctx.lineTo(pt[0],pt[1]):ctx.moveTo(pt[0],pt[1]));ctx.stroke();}
      continue;}
    ctx.strokeStyle=`rgba(${b.c},${.3*a})`;ctx.lineWidth=b.w*3.5;ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();
    ctx.strokeStyle=`rgba(255,255,255,${.9*a})`;ctx.lineWidth=b.w*.6;ctx.stroke();}
  for(const m of missiles){const q=P(m.x,m.y,m.z),r=hw*.14;const g=ctx.createRadialGradient(q[0],q[1],0,q[0],q[1],r);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,`rgba(${m.col},.9)`);g.addColorStop(1,`rgba(${m.col},0)`);ctx.fillStyle=g;ctx.beginPath();ctx.arc(q[0],q[1],r,0,7);ctx.fill();}
  for(const f of flashes){const a=f.life/f.max,q=P(f.x,f.y,f.z),r=f.r*hw*(1.4-a*.6);const g=ctx.createRadialGradient(q[0],q[1],0,q[0],q[1],r);g.addColorStop(0,`rgba(${f.c},${a})`);g.addColorStop(.4,`rgba(${f.c},${a*.5})`);g.addColorStop(1,`rgba(${f.c},0)`);ctx.fillStyle=g;ctx.beginPath();ctx.arc(q[0],q[1],r,0,7);ctx.fill();}
  ctx.globalCompositeOperation='source-over';
}
function draw(){
  ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.drawImage(bgCan,shX*.3,shY*.3,VW,VH);
  ctx.globalCompositeOperation='lighter';
  for(const s of stars){const a=.3+.7*Math.abs(Math.sin(T*.8+s.p));ctx.fillStyle=`rgba(200,225,255,${a*.6})`;ctx.fillRect(s.x,s.y,s.s,s.s);}
  // distant battle flashes on the horizon
  if(Math.random()<.04*chaos){const x=rnd(0,VW),y=rnd(0,VH*.35),r=rnd(4,14),g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,220,180,.8)');g.addColorStop(1,'rgba(255,120,60,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();}
  ctx.globalCompositeOperation='source-over';
  drawBoard();
  ents.slice().sort((a,b)=>(b.gx+b.gy-b.z*1.5)-(a.gx+a.gy-a.z*1.5)).forEach(drawEnt);
  drawFX();
  if(whiteout>.01){ctx.fillStyle=`rgba(255,244,225,${whiteout})`;ctx.fillRect(0,0,VW,VH);}
}
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;update(dt);draw();requestAnimationFrame(frame);}

