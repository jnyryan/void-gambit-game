'use strict';
// ====================================================================
// ENGINE START — compact legal chess move generator + alpha-beta AI
// Board: index = rank*8 + file, rank 0 = rank 1 (white side). '' = empty.
// ====================================================================
const N_OFF=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];
const K_OFF=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
const B_DIR=[[1,1],[1,-1],[-1,1],[-1,-1]], R_DIR=[[1,0],[-1,0],[0,1],[0,-1]];
const col=p=>p?(p<'a'?'w':'b'):null;
const other=c=>c==='w'?'b':'w';

function initState(){
  const b=Array(64).fill(''), back='RNBQKBNR';
  for(let f=0;f<8;f++){b[f]=back[f];b[8+f]='P';b[48+f]='p';b[56+f]=back[f].toLowerCase();}
  return {b,turn:'w',castle:{K:1,Q:1,k:1,q:1},ep:-1,half:0,full:1};
}
function attacked(b,sq,by){
  const x=sq&7,y=sq>>3,w=by==='w';
  const py=y-(w?1:-1),P=w?'P':'p';
  if(py>=0&&py<8){if(x>0&&b[py*8+x-1]===P)return true;if(x<7&&b[py*8+x+1]===P)return true;}
  const Nn=w?'N':'n',Kk=w?'K':'k',Bb=w?'B':'b',Rr=w?'R':'r',Qq=w?'Q':'q';
  for(const[dx,dy]of N_OFF){const nx=x+dx,ny=y+dy;if(nx>=0&&nx<8&&ny>=0&&ny<8&&b[ny*8+nx]===Nn)return true;}
  for(const[dx,dy]of K_OFF){const nx=x+dx,ny=y+dy;if(nx>=0&&nx<8&&ny>=0&&ny<8&&b[ny*8+nx]===Kk)return true;}
  for(const[dx,dy]of B_DIR){let nx=x+dx,ny=y+dy;while(nx>=0&&nx<8&&ny>=0&&ny<8){const p=b[ny*8+nx];if(p){if(p===Bb||p===Qq)return true;break;}nx+=dx;ny+=dy;}}
  for(const[dx,dy]of R_DIR){let nx=x+dx,ny=y+dy;while(nx>=0&&nx<8&&ny>=0&&ny<8){const p=b[ny*8+nx];if(p){if(p===Rr||p===Qq)return true;break;}nx+=dx;ny+=dy;}}
  return false;
}
const kingSq=(b,c)=>b.indexOf(c==='w'?'K':'k');
const inCheck=s=>attacked(s.b,kingSq(s.b,s.turn),other(s.turn));

function genMoves(s,capsOnly=false){
  const b=s.b,me=s.turn,them=other(me),mv=[];
  for(let sq=0;sq<64;sq++){
    const p=b[sq];if(!p||col(p)!==me)continue;
    const x=sq&7,y=sq>>3,t=p.toUpperCase();
    const add=(to,ex)=>{const m={from:sq,to,piece:p,cap:b[to]||null};if(ex)Object.assign(m,ex);if(!capsOnly||m.cap||m.promo)mv.push(m);};
    if(t==='P'){
      const dy=me==='w'?1:-1,start=me==='w'?1:6,last=me==='w'?7:0,ny=y+dy;
      if(ny<0||ny>7)continue;
      const one=ny*8+x;
      if(!b[one]){
        if(ny===last){for(const pr of 'QRBN')add(one,{promo:pr});}
        else{add(one);const two=(y+2*dy)*8+x;if(y===start&&!b[two])add(two,{dbl:1});}
      }
      for(const dx of[-1,1]){
        const nx=x+dx;if(nx<0||nx>7)continue;const to=ny*8+nx;
        if(b[to]&&col(b[to])===them){if(ny===last){for(const pr of 'QRBN')add(to,{promo:pr});}else add(to);}
        else if(to===s.ep)add(to,{epSq:y*8+nx,cap:me==='w'?'p':'P'});
      }
    }else if(t==='N'||t==='K'){
      for(const[dx,dy]of(t==='N'?N_OFF:K_OFF)){const nx=x+dx,ny=y+dy;if(nx<0||nx>7||ny<0||ny>7)continue;const to=ny*8+nx;if(!b[to]||col(b[to])===them)add(to);}
      if(t==='K'&&!capsOnly){
        const home=me==='w'?4:60,R=me==='w'?'R':'r',cr=s.castle;
        if(sq===home&&!attacked(b,home,them)){
          if((me==='w'?cr.K:cr.k)&&!b[home+1]&&!b[home+2]&&b[home+3]===R&&!attacked(b,home+1,them)&&!attacked(b,home+2,them))add(home+2,{castle:'K'});
          if((me==='w'?cr.Q:cr.q)&&!b[home-1]&&!b[home-2]&&!b[home-3]&&b[home-4]===R&&!attacked(b,home-1,them)&&!attacked(b,home-2,them))add(home-2,{castle:'Q'});
        }
      }
    }else{
      const dirs=t==='B'?B_DIR:t==='R'?R_DIR:B_DIR.concat(R_DIR);
      for(const[dx,dy]of dirs){let nx=x+dx,ny=y+dy;while(nx>=0&&nx<8&&ny>=0&&ny<8){const to=ny*8+nx;if(!b[to])add(to);else{if(col(b[to])===them)add(to);break;}nx+=dx;ny+=dy;}}
    }
  }
  return mv.filter(m=>{const ns=makeMove(s,m);return !attacked(ns.b,kingSq(ns.b,me),them);});
}
function makeMove(s,m){
  const b=s.b.slice(),me=s.turn;
  b[m.from]='';
  b[m.to]=m.promo?(me==='w'?m.promo:m.promo.toLowerCase()):m.piece;
  if(m.epSq!==undefined)b[m.epSq]='';
  if(m.castle){const h=me==='w'?4:60,R=me==='w'?'R':'r';if(m.castle==='K'){b[h+3]='';b[h+1]=R;}else{b[h-4]='';b[h-1]=R;}}
  const c={K:s.castle.K,Q:s.castle.Q,k:s.castle.k,q:s.castle.q};
  if(m.piece==='K'){c.K=c.Q=0;}if(m.piece==='k'){c.k=c.q=0;}
  for(const q of[m.from,m.to]){if(q===0)c.Q=0;if(q===7)c.K=0;if(q===56)c.q=0;if(q===63)c.k=0;}
  return {b,turn:other(me),castle:c,ep:m.dbl?(m.from+m.to)>>1:-1,
    half:(m.piece==='P'||m.piece==='p'||m.cap)?0:s.half+1,full:s.full+(me==='b'?1:0)};
}
const posKey=s=>s.b.join(',')+s.turn+s.castle.K+s.castle.Q+s.castle.k+s.castle.q+s.ep;

const VAL={P:100,N:320,B:330,R:500,Q:900,K:0};
const PST={ // rank 8 first (white's perspective)
P:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
N:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
B:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
R:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
Q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
K:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20],
E:[-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50]};
function evaluate(s){
  const b=s.b;let sc=0,npm=0,mw=0,mb=0;
  for(let i=0;i<64;i++){const p=b[i];if(!p)continue;const t=p.toUpperCase();if(t!=='P'&&t!=='K')npm+=VAL[t];if(p<'a')mw+=VAL[t];else mb+=VAL[t];}
  const end=npm<=1400;
  for(let i=0;i<64;i++){
    const p=b[i];if(!p)continue;const t=p.toUpperCase(),w=p<'a';
    const idx=w?(7-(i>>3))*8+(i&7):i;
    const v=VAL[t]+(t==='K'&&end?PST.E[idx]:PST[t][idx]);
    sc+=w?v:-v;
  }
  if(end&&Math.abs(mw-mb)>=300){ // drive the losing king to the edge so games finish
    const win=mw>mb?'w':'b',wk=kingSq(b,win),lk=kingSq(b,other(win));
    const lx=lk&7,ly=lk>>3,cd=Math.max(3-lx,lx-4)+Math.max(3-ly,ly-4);
    const kd=Math.abs((wk&7)-lx)+Math.abs((wk>>3)-ly);
    const bonus=cd*12+(14-kd)*6;sc+=win==='w'?bonus:-bonus;
  }
  return s.turn==='w'?sc:-sc;
}
const INF=1e9,MATE=100000,ABORT={};
let nodes=0,deadline=0,gameKeys=new Set();
function orderMoves(ms){
  for(const m of ms)m.o=(m.cap?10000+10*VAL[m.cap.toUpperCase()]-VAL[m.piece.toUpperCase()]:0)+(m.promo?8000+VAL[m.promo]:0);
  ms.sort((a,b)=>b.o-a.o);return ms;
}
function qs(s,alpha,beta,d){
  if((++nodes&1023)===0&&performance.now()>deadline)throw ABORT;
  const stand=evaluate(s);if(stand>=beta)return stand;if(stand>alpha)alpha=stand;if(d>5)return stand;
  for(const m of orderMoves(genMoves(s,true))){const v=-qs(makeMove(s,m),-beta,-alpha,d+1);if(v>=beta)return v;if(v>alpha)alpha=v;}
  return alpha;
}
function search(s,depth,alpha,beta,ply,path){
  if((++nodes&1023)===0&&performance.now()>deadline)throw ABORT;
  const k=posKey(s);
  if(ply>0&&(gameKeys.has(k)||path.includes(k)))return 0;
  if(s.half>=100)return 0;
  if(depth<=0)return qs(s,alpha,beta,0);
  const ms=genMoves(s);
  if(!ms.length)return inCheck(s)?-MATE+ply:0;
  orderMoves(ms);path.push(k);let best=-INF;
  for(const m of ms){const v=-search(makeMove(s,m),depth-1,-beta,-alpha,ply+1,path);if(v>best)best=v;if(v>alpha)alpha=v;if(alpha>=beta)break;}
  path.pop();return best;
}
function bestMove(s,ms,noise=14){
  const legal=orderMoves(genMoves(s));if(legal.length<=1)return legal[0];
  for(const m of legal)m.n=Math.random()*noise;
  deadline=performance.now()+ms;nodes=0;let best=legal[0],order=legal.slice();
  for(let d=1;d<=7;d++){
    try{
      let alpha=-INF,bd=null,bv=-INF;
      for(const m of order){const v=-search(makeMove(s,m),d-1,-INF,-(alpha-noise),1,[])+m.n;if(v>bv){bv=v;bd=m;}if(v>alpha)alpha=v;}
      best=bd;order=[bd].concat(order.filter(x=>x!==bd));
      if(bv>MATE-500)break;
    }catch(e){if(e!==ABORT)throw e;break;}
  }
  return best;
}
function toSAN(s,m,legal){
  const sqn=i=>'abcdefgh'[i&7]+((i>>3)+1);let str;
  if(m.castle)str=m.castle==='K'?'O-O':'O-O-O';
  else{
    const t=m.piece.toUpperCase();
    if(t==='P'){str=(m.cap?'abcdefgh'[m.from&7]+'x':'')+sqn(m.to)+(m.promo?'='+m.promo:'');}
    else{
      str=t;const amb=legal.filter(o=>o.from!==m.from&&o.piece===m.piece&&o.to===m.to);
      if(amb.length){if(amb.every(o=>(o.from&7)!==(m.from&7)))str+='abcdefgh'[m.from&7];else if(amb.every(o=>(o.from>>3)!==(m.from>>3)))str+=(m.from>>3)+1;else str+=sqn(m.from);}
      str+=(m.cap?'x':'')+sqn(m.to);
    }
  }
  const ns=makeMove(s,m);if(inCheck(ns))str+=genMoves(ns).length?'+':'#';
  return str;
}
function insufficient(b){
  const rest=b.filter(p=>p&&p.toUpperCase()!=='K');
  return rest.length===0||(rest.length===1&&'NBnb'.includes(rest[0]));
}
// ENGINE END
// ====================================================================

