// ---------------- SOUND (synthesised, off by default) ----------------
let AC=null,master=null,noiseBuf=null,soundOn=false,sBudget=0;
function initAudio(){AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.5;master.connect(AC.destination);
  noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
function sfx(k,size=1){
  if(!soundOn||!AC||sBudget>12)return;sBudget++;const t=AC.currentTime,g=AC.createGain();g.connect(master);
  const osc=(type,f0,f1,dur,vol)=>{const o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);o.start(t);o.stop(t+dur);};
  const noise=(ft,f0,f1,dur,vol)=>{const s=AC.createBufferSource();s.buffer=noiseBuf;const f=AC.createBiquadFilter();f.type=ft;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);s.connect(f);f.connect(g);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.start(t,Math.random()*.5);s.stop(t+dur);};
  if(k==='laser')osc('sawtooth',1500,200,.11,.035);
  else if(k==='heavy')osc('square',600,60,.25,.05);
  else if(k==='pd')osc('square',2400,1800,.05,.02);
  else if(k==='missile')noise('bandpass',2500,500,.3,.06);
  else if(k==='thrust')noise('lowpass',300,1200,.45,.05);
  else if(k==='warp')osc('sine',200,1600,.35,.04);
  else if(k==='boom')noise('lowpass',900,60,.5+size*.4,Math.min(.5,.18*size));
}

