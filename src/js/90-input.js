// ---------------- INPUT ----------------
cv.addEventListener('click',ev=>{
  if(phase!=='input')return;
  const a=(ev.clientX-cx)/hw,b=(cy-ev.clientY-.25*hw)/hh,gx=Math.floor((a+b)/2),gy=Math.floor((b-a)/2);
  if(gx<0||gx>7||gy<0||gy>7){selected=-1;return;}
  const sq=gy*8+gx;
  if(selected>=0){const m=legalCache.find(m=>m.from===selected&&m.to===sq&&(!m.promo||m.promo==='Q'));
    if(m){selected=-1;playMove(m);return;}}
  selected=(S.b[sq]&&col(S.b[sq])==='w'&&legalCache.some(m=>m.from===sq))?sq:-1;
});
$('bAuto').onclick=()=>newGame('auto');
$('bHuman').onclick=()=>newGame('human');
$('bMayhem').onclick=()=>triggerMayhem();
$('bPause').onclick=e=>{paused=!paused;e.target.textContent=paused?'▶ Resume':'⏸ Pause';e.target.classList.toggle('on',paused);};
$('bGlyph').onclick=e=>{glyphs=!glyphs;e.target.classList.toggle('on',glyphs);};
$('bSound').onclick=e=>{if(!AC)initAudio();soundOn=!soundOn;if(soundOn)AC.resume();e.target.textContent=soundOn?'🔊 Sound':'🔇 Sound';e.target.classList.toggle('on',soundOn);};
$('rSpeed').oninput=e=>speed=+e.target.value;
$('rChaos').oninput=e=>chaos=+e.target.value;
$('rThink').oninput=e=>think=+e.target.value;
addEventListener('resize',resize);
window.__vg={setK(v){kVariant=v},setR(v){rVariant=v},setWQ(v){wqVariant=v},setN(v){nVariant=v},setQV(v){qVariant=v},proj(x,y,z){return P(x,y,z)},pause(){paused=true},loadFen(f){const[p,t]=f.split(' ');const b=Array(64).fill('');let r=7,x=0;for(const ch of p){if(ch==='/'){r--;x=0;}else if(/\d/.test(ch))x+=+ch;else b[r*8+x++]=ch;}
  newGame(mode);events=[];S={b,turn:t,castle:{K:0,Q:0,k:0,q:0},ep:-1,half:0,full:1};gameKeys=new Set([posKey(S)]);ents=[];sqEnt=Array(64).fill(null);for(let i=0;i<64;i++)if(b[i]){const e=newEnt(i,b[i]);ents.push(e);sqEnt[i]=e;}phase='idle';nextTurn();},get mayhem(){return mayhem},get ents(){return ents},get fx(){return missiles.length+flashes.length*3},get S(){return S},get over(){return overInfo},get plies(){return plies},score,setSpeed:v=>speed=v};
resize();newGame('auto');requestAnimationFrame(frame);
