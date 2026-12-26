// node jogo/mapas/cinzal/teste-alcance.mjs [mapa]
import * as P from './planta.js';
import { PARADOS, PASSEANTES } from './moradores.js';
let ruins = 0;
const falha = (t) => { ruins++; console.log('FALHA', t); };
if (!P.anda(P.inicio.x, P.inicio.z)) falha('início bloqueado');
const parado = new Set(PARADOS.map((m) => m.z * P.TAM + m.x));
const busca = (x, z) => { // como no jogo: morador parado ocupa o quadradinho
  const d = new Int32Array(P.TAM ** 2).fill(-1), fila = [[x, z]], livre = (a, b) => P.anda(a, b) && !parado.has(b * P.TAM + a);
  d[z * P.TAM + x] = 0;
  for (const [a, b] of fila) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = (b + j) * P.TAM + a + i; if (livre(a + i, b + j) && livre(a + i, b) && livre(a, b + j) && d[k] < 0) { d[k] = d[b * P.TAM + a] + 1; fila.push([a + i, b + j]); } }
  return d;
};
const d = busca(P.inicio.x, P.inicio.z), em = (x, z) => d[z * P.TAM + x];
const mostra = (tipo, nome, x, z, n) => { console.log(tipo.padEnd(9), nome.padEnd(22), `(${x}, ${z})`.padEnd(10), n < 0 ? 'NÃO CHEGA' : n + ' passos', P.area(x + 0.5, z + 0.5)); if (n < 0) falha(nome); };
for (const p of P.pontos) mostra('ponto', p.nome, p.x, p.z, em(p.x, p.z));
for (const p of P.portais) { mostra('portal', p.para, p.x, p.z, em(p.x, p.z)); if (em(p.volta.x, p.volta.z) < 0) falha('volta de ' + p.para); if (Math.max(Math.abs(p.x - p.volta.x), Math.abs(p.z - p.volta.z)) < 2) falha('volta em cima do portal ' + p.para); }
for (const m of PARADOS) {
  let n = -1; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (em(m.x + i, m.z + j) >= 0 && (n < 0 || em(m.x + i, m.z + j) < n)) n = em(m.x + i, m.z + j);
  if (!P.anda(m.x, m.z)) falha(m.nome + ' dentro de um obstáculo'); mostra('morador', m.nome, m.x, m.z, n);
}
if (parado.size !== PARADOS.length) falha('dois moradores no mesmo lugar');
for (const m of PASSEANTES) for (const r of m.rota || [m.sai]) if (!P.pontos.some((p) => p.nome === r && P.area(p.x + 0.5, p.z + 0.5) === 'segura')) falha(`${m.nome}: ponto "${r}" não existe ou fica fora da cidade`);
let livres = 0, degrau = 0;
for (let z = 0; z < P.TAM; z++) for (let x = 0; x < P.TAM; x++) if (P.anda(x, z)) {
  livres++;
  if (z > 10 && P.distCanal(x + 0.5, z + 0.5) < P.BEIRA && P.altura(x + 0.5, z + 0.5) < 0.1) falha(`pisa na lava em ${x},${z}`);
  if (em(x, z) < 0 && !parado.has(z * P.TAM + x)) falha(`ilha em ${x},${z}`);
  for (const [i, j] of [[1, 0], [0, 1]]) if (P.anda(x + i, z + j)) { const e = Math.abs(P.altura(x + 0.5, z + 0.5) - P.altura(x + i + 0.5, z + j + 0.5)); if (e > 0.8) falha(`degrau de ${e.toFixed(2)} em ${x},${z}`); degrau = Math.max(degrau, e); }
}
console.log({ livres, 'maior degrau': +degrau.toFixed(2), casas: P.casas.length, miudos: P.miudos.length });
if (process.argv[2] === 'mapa') for (let z = 0; z < P.TAM; z++) { let s = ''; for (let x = 0; x < P.TAM; x++) s += parado.has(z * P.TAM + x) ? '@' : P.portais.some((p) => p.x === x && p.z === z) ? 'O' : P.anda(x, z) ? (P.beiraDaRua(x + 0.5, z + 0.5) < 0 ? ':' : ' ') : P.distCanal(x + 0.5, z + 0.5) < 2 && z > 11 ? '~' : P.ocup[z * 2 * 160 + x * 2] === 2 ? '.' : '#'; console.log(String(z).padStart(2), s); }
console.log(ruins ? `${ruins} FALHAS` : 'TUDO ALCANÇÁVEL'); process.exit(ruins ? 1 : 0);
