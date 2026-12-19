#!/usr/bin/env node
// Chess-rules check for src/js/00-engine.js. No dependencies.
//   node tests/perft.js            perft suites (legal move counts vs known values)
//   node tests/perft.js --games 2  also play N AI-vs-AI games and print them
const fs = require('fs'), path = require('path'), vm = require('vm');

const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', '00-engine.js'), 'utf8');
const ctx = { performance: require('perf_hooks').performance, console };
vm.createContext(ctx);
vm.runInContext(src + `
;this.E={initState,genMoves,makeMove,bestMove,toSAN,inCheck,posKey,insufficient,
  setKeys(k){gameKeys=k}};`, ctx);
const E = ctx.E;

function fen(f) {
  const [p, t, c, e] = f.split(' '), b = Array(64).fill('');
  let r = 7, x = 0;
  for (const ch of p) { if (ch === '/') { r--; x = 0; } else if (/\d/.test(ch)) x += +ch; else b[r * 8 + x++] = ch; }
  return { b, turn: t, castle: { K: +c.includes('K'), Q: +c.includes('Q'), k: +c.includes('k'), q: +c.includes('q') },
    ep: e === '-' ? -1 : (+e[1] - 1) * 8 + 'abcdefgh'.indexOf(e[0]), half: 0, full: 1 };
}
function perft(s, d) {
  if (d === 0) return 1;
  const ms = E.genMoves(s);
  if (d === 1) return ms.length;
  let n = 0; for (const m of ms) n += perft(E.makeMove(s, m), d - 1); return n;
}

// Standard positions (chessprogramming.org perft results)
const suites = [
  ['start', E.initState(), 4, 197281],
  ['kiwipete', fen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -'), 3, 97862],
  ['pos3 (en passant, pins)', fen('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -'), 4, 43238],
  ['pos4 (promotion, castling)', fen('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq -'), 3, 9467],
];
let fail = 0;
for (const [name, s, d, want] of suites) {
  const t = Date.now(), got = perft(s, d);
  if (got !== want) fail++;
  console.log(`${got === want ? 'ok  ' : 'FAIL'} ${name} depth ${d}: ${got} (want ${want}) ${Date.now() - t}ms`);
}

const gi = process.argv.indexOf('--games');
const games = gi > 0 ? +process.argv[gi + 1] || 1 : 0;
for (let g = 1; g <= games; g++) {
  let S = E.initState(); const keys = new Set([E.posKey(S)]); E.setKeys(keys);
  const rep = new Map(), san = []; let res, ply = 0;
  for (;;) {
    const legal = E.genMoves(S), chk = E.inCheck(S);
    if (!legal.length) { res = chk ? (S.turn === 'w' ? '0-1 checkmate' : '1-0 checkmate') : 'draw (stalemate)'; break; }
    if (S.half >= 100) { res = 'draw (50 moves)'; break; }
    if (E.insufficient(S.b)) { res = 'draw (material)'; break; }
    if (ply >= 300) { res = 'draw (armistice)'; break; }
    const m = E.bestMove(S, 300); san.push(E.toSAN(S, m, legal)); S = E.makeMove(S, m); ply++;
    const k = E.posKey(S); keys.add(k); rep.set(k, (rep.get(k) || 0) + 1);
    if (rep.get(k) >= 3) { res = 'draw (repetition)'; break; }
  }
  console.log(`\ngame ${g}: ${res} after ${ply} plies\n` + san.map((x, i) => i % 2 ? x : `${i / 2 + 1}. ${x}`).join(' '));
}
process.exit(fail ? 1 : 0);
