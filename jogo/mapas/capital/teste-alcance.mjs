// node jogo/mapas/capital/teste-alcance.mjs
import * as P from './planta.js';
let ruins = 0;
const falha = (t) => { ruins++; console.log('FALHA', t); };
if (!P.anda(P.inicio.x, P.inicio.z)) falha('início bloqueado');
const d = P.busca(P.inicio.x, P.inicio.z);
for (const p of P.pontos) {
  const n = d[p.z * P.TAM + p.x];
  console.log(p.nome.padEnd(24), `(${p.x}, ${p.z})`.padEnd(10), n < 0 ? 'NÃO CHEGA' : n + ' passos', P.area(p.x + 0.5, p.z + 0.5));
  if (n < 0 || !P.anda(p.x, p.z)) falha(p.nome);
}
for (const a of P.pontos) { const da = P.busca(a.x, a.z); for (const b of P.pontos) if (da[b.z * P.TAM + b.x] < 0) falha(a.nome + ' -> ' + b.nome); }
let livres = 0, degrau = 0, agua = 0;
for (let z = 0; z < P.TAM; z++) for (let x = 0; x < P.TAM; x++) if (P.anda(x, z)) {
  livres++;
  if (d[z * P.TAM + x] < 0) falha(`ilha em ${x},${z}`);
  if (P.altura(x + 0.5, z + 0.5) < -0.3) { agua++; falha(`pisa na água em ${x},${z}`); }
  for (const [i, j] of [[1, 0], [0, 1]]) if (P.anda(x + i, z + j)) degrau = Math.max(degrau, Math.abs(P.altura(x + 0.5, z + 0.5) - P.altura(x + i + 0.5, z + j + 0.5)));
}
if (degrau > 0.8) falha('degrau alto demais: ' + degrau);
const bordas = { norte: 0, sul: 0, leste: 0, oeste: 0 };
for (let i = 0; i < P.TAM; i++) { bordas.norte += P.anda(i, 0); bordas.sul += P.anda(i, 79); bordas.leste += P.anda(79, i); bordas.oeste += P.anda(0, i); }
console.log({ livres, 'maior degrau': +degrau.toFixed(2), bordas, predios: P.itens.length, miudos: P.miudos.length, mata: P.mata.length });
if (process.argv[2] === 'mapa') for (let z = 0; z < P.TAM; z++) { let s = ''; for (let x = 0; x < P.TAM; x++) s += P.anda(x, z) ? (P.beiraDaRua(x + .5, z + .5) < 0 ? ':' : ' ') : Math.abs(x + .5 - P.canalX(z + .5)) < 3 ? '~' : P.ocup[(z * 2) * 160 + x * 2] === 2 ? '.' : '#'; console.log(s); }
console.log(ruins ? `${ruins} FALHAS` : 'TUDO ALCANÇÁVEL'); process.exit(ruins ? 1 : 0);
