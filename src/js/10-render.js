// ---------------- RENDER SETUP ----------------
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
let VW,VH,DPR,hw,hh,cx,cy,bgCan,shake=0,shX=0,shY=0;
function resize(){
  DPR=Math.min(2,window.devicePixelRatio||1);VW=innerWidth;VH=innerHeight;
  cv.width=VW*DPR;cv.height=VH*DPR;cv.style.width=VW+'px';cv.style.height=VH+'px';
  const side=VW>820?270:0;
  hw=Math.max(18,Math.min((VW-side-40)*0.92/16,(VH-150)/9.6));hh=hw*0.55;
  cx=(VW-side)/2;cy=VH*0.53+8*hh;
  buildBG();
}
function P(gx,gy,z){return[cx+(gx-gy)*hw+shX,cy-(gx+gy)*hh-z*hw+shY];}

// background: nebula, stars, planet — pre-rendered once per resize
let stars=[];
function buildBG(){
  bgCan=document.createElement('canvas');bgCan.width=VW*DPR;bgCan.height=VH*DPR;
  const g=bgCan.getContext('2d');g.scale(DPR,DPR);
  const lg=g.createLinearGradient(0,0,0,VH);lg.addColorStop(0,'#03040d');lg.addColorStop(1,'#070b1c');g.fillStyle=lg;g.fillRect(0,0,VW,VH);
  g.globalCompositeOperation='lighter';
  const neb=[[.18,.25,.45,'rgba(80,30,140,.22)'],[.8,.2,.35,'rgba(20,90,160,.18)'],[.65,.85,.5,'rgba(150,40,60,.14)'],[.3,.8,.3,'rgba(30,120,140,.12)']];
  for(const[x,y,r,c]of neb){const rg=g.createRadialGradient(x*VW,y*VH,0,x*VW,y*VH,r*Math.max(VW,VH));rg.addColorStop(0,c);rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(0,0,VW,VH);}
  for(let i=0;i<VW*VH/900;i++){const s=Math.random();g.fillStyle=`rgba(${200+55*Math.random()|0},${210+45*Math.random()|0},255,${.2+.6*s*s})`;g.fillRect(Math.random()*VW,Math.random()*VH,s>.97?2:1,s>.97?2:1);}
  g.globalCompositeOperation='source-over';
  // planet
  const px=VW*.12,py=VH*.2,pr=Math.min(VW,VH)*.13;
  const pg=g.createRadialGradient(px-pr*.4,py-pr*.4,pr*.1,px,py,pr);pg.addColorStop(0,'#3b5f8a');pg.addColorStop(.6,'#1a2c4a');pg.addColorStop(1,'#060a14');
  g.fillStyle=pg;g.beginPath();g.arc(px,py,pr,0,7);g.fill();
  g.strokeStyle='rgba(140,190,255,.25)';g.lineWidth=2;g.beginPath();g.ellipse(px,py,pr*1.7,pr*.35,-.35,0,7);g.stroke();
  g.strokeStyle='rgba(120,200,255,.35)';g.lineWidth=1.5;g.beginPath();g.arc(px,py,pr,Math.PI*1.05,Math.PI*1.75);g.stroke();
  stars=[];for(let i=0;i<60;i++)stars.push({x:Math.random()*VW,y:Math.random()*VH,p:Math.random()*7,s:Math.random()*1.5+.5});
}

