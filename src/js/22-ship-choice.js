// Which design each piece uses. Other designs live in 21-ship-designs.js (see docs/design-notes.md).
let kVariant='flagship2';
let wqVariant='eclipse',nVariant='lancer';
let rVariant='castleship';
const isEcl=e=>e.c==='w'&&e.t==='Q'&&wqVariant==='eclipse';
let qVariant='crescent';
const isCres=e=>e.c==='b'&&e.t==='Q'&&qVariant==='crescent';
const squadOf=e=>(e.t==='Q'?(e.c==='b'?QVAR[qVariant]:WQVAR[wqVariant]):e.t==='N'?NVAR[nVariant]:e.t==='R'?RVAR[rVariant]:e.t==='K'?KVAR[kVariant]:null)||SQUAD[e.t];
const GLYPH={P:'♟',N:'♞',B:'♝',R:'♜',Q:'♛',K:'♚'};
const NAME={P:'Drone wing',N:'Lancer',B:'Bombers',R:'Castleship',Q:'Dreadnought',K:'Flagship'};

