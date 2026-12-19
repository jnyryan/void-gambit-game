// ---------------- GAME FLOW ----------------
function nextTurn(){
  if(overInfo)return;
  const id=gameId;
  if(mode==='human'&&S.turn==='w'){phase='input';legalCache=genMoves(S);status('Your move, Commander — click a squadron');return;}
  phase='think';status(`${SIDE[S.turn].name} computing firing solution…`);
  setTimeout(()=>{if(id!==gameId)return;const m=bestMove(S,think);playMove(m);},40);
}
function playMove(m){
  const legal=genMoves(S),san=toSAN(S,m,legal),prev=S;
  S=makeMove(S,m);plies++;gameKeys.add(posKey(S));
  logMove(prev,san);lastMove=m;phase='anim';
  status(`${SIDE[prev.turn].name}: ${san}`);
  animateMove(prev,m,()=>afterMove(san));
}
const repCount=new Map();
function afterMove(san){
  const k=posKey(S);repCount.set(k,(repCount.get(k)||0)+1);
  const legal=genMoves(S),chk=inCheck(S),king=sqEnt[kingSq(S.b,S.turn)];
  if(chk&&king){king.shield=1.5;}
  let over=null;
  if(!legal.length)over=chk?{w:other(S.turn),why:'CHECKMATE'}:{w:null,why:'STALEMATE'};
  else if(S.half>=100)over={w:null,why:'50-MOVE TRUCE'};
  else if(repCount.get(k)>=3)over={w:null,why:'REPETITION — STANDOFF'};
  else if(insufficient(S.b))over={w:null,why:'MUTUAL ATTRITION'};
  else if(plies>=300)over={w:null,why:'ARMISTICE'};
  if(over){endGame(over,king);return;}
  if(chk)banner('CHECK',S.turn==='w'?'#ff9a7a':'#9fefff',`${SIDE[S.turn].name} flagship under fire`,1.2);
  at(.3,nextTurn);
}
function endGame(o,king){
  overInfo=o;phase='over';
  if(o.w){score[o.w]++;banner(o.why,SIDE[o.w].tint,`${SIDE[o.w].name} wins`,3);
    if(king)mayhemSequence(o.w,king);else if(mode==='auto')at(7,()=>newGame('auto'));
  }else{score.d++;banner(o.why,'#d8e6ff','Draw',6);status(`${o.why} — draw`);if(mode==='auto')at(7,()=>newGame('auto'));}
  $('sw').textContent=score.w;$('sb').textContent=score.b;$('sd').textContent=score.d;
}

