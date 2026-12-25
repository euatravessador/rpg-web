// node jogo/mapas/campo/teste-alcance.mjs [mapa]
import * as P from './planta.js';
import * as C from '../capital/planta.js';
let ruins = 0;
const falha = (t) => { ruins++; console.log('FALHA', t); };
const d = P.busca(P.inicio.x, P.inicio.z), passos = (p) => d[p.z * P.TAM + p.x];
if (!P.anda(P.inicio.x, P.inicio.z)) falha('início bloqueado');
if (Math.hypot(P.inicio.x - P.PORTAL.x, P.inicio.z - P.PORTAL.z) < 2) falha('nasce em cima do portal');
for (const p of [{ nome: 'Portal', ...P.PORTAL }, ...P.pontos]) { console.log(p.nome.padEnd(22), `(${p.x}, ${p.z})`.padEnd(10), passos(p), 'passos'); if (!P.anda(p.x, p.z) || passos(p) < 0) falha(p.nome); }
let antes = 0;
for (const q of P.ZONAS) { // todas as covas ligadas e as áreas em ordem de distância
  const c = P.covas.filter((k) => k.especie === q.id), l = c.map(passos), perto = Math.min(...l), n = c.reduce((s, k) => s + k.quantos, 0);
  console.log(q.id.padEnd(18), n, 'bichos, a mais perto a', perto, 'passos; média', Math.round(l.reduce((a, b) => a + b) / l.length));
  c.forEach((k, i) => { if (l[i] < 0 || !P.anda(k.x, k.z)) falha(`cova ${q.id} ${k.x},${k.z}`); });
  if (perto <= antes) falha('fora de ordem: ' + q.id);
  if (q.id !== 'boitata' && (n < 5 || n > 8)) falha('quantidade de ' + q.id);
  antes = perto;
}
let visao = 0; // maior visão com que nenhum lugar tem 4 bichos vendo o jogador ao mesmo tempo
const livres = [];
for (let z = 0; z < P.TAM; z++) for (let x = 0; x < P.TAM; x++) if (P.anda(x, z)) {
  livres.push([x + 0.5, z + 0.5]);
  if (passos({ x, z }) < 0) falha(`ilha em ${x},${z}`);
  if (P.altura(x + 0.5, z + 0.5) < P.AGUA + 0.1) falha(`pisa na água em ${x},${z}`);
  for (const [i, j] of [[1, 0], [0, 1]]) if (P.anda(x + i, z + j) && Math.abs(P.altura(x + 0.5, z + 0.5) - P.altura(x + i + 0.5, z + j + 0.5)) > 0.6) falha(`degrau em ${x},${z}`);
}
for (visao = 5; visao < 12; visao += 0.25) if (livres.some(([x, z]) => P.covas.filter((c) => Math.hypot(c.x + 0.5 - x, c.z + 0.5 - z) <= visao).length > 3)) break;
console.log('até 3 bichos por vez com visão de até', visao - 0.25, '| livres', livres.length, '| coisas', P.coisas.length, '| mata', P.mata.length);
if (visao < 7.25) falha('covas juntas demais');
// lado da cidade, e as duas chegadas batendo com os dois mapas
for (const p of C.portais) if (p.chega.x !== P.inicio.x || p.chega.z !== P.inicio.z) falha('chegada no campo');
const dc = C.busca(C.inicio.x, C.inicio.z);
for (const p of C.portais) for (const [n, q] of [['portal', p], ['volta do portal', C.VOLTA_SUL]]) { const k = dc[q.z * C.TAM + q.x]; console.log('capital:', n, q.x, q.z, k, 'passos'); if (k < 0) falha('capital ' + n); }
if (process.argv[2] === 'mapa') for (let z = 0; z < P.TAM; z++) { let s = ''; for (let x = 0; x < P.TAM; x++) s += P.covas.some((c) => c.x === x && c.z === z) ? 'X' : P.anda(x, z) ? (P.beiraDaTrilha(x + .5, z + .5) < 0 ? ':' : ' ') : P.naAgua(x + .5, z + .5) < 0.35 ? '~' : '#'; console.log(s); }
console.log(ruins ? `${ruins} FALHAS` : 'TUDO ALCANÇÁVEL'); process.exit(ruins ? 1 : 0);
