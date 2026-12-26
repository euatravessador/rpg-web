// node jogo/mapas/teste-alcance.mjs [id do mapa para desenhar]
// Confere os campos de cada cidade e a volta de cada um: tudo o que se pisa é alcançável e ninguém é cercado por 4 bravos.
import * as C from './capital/planta.js';
let ruins = 0;
const falha = (t) => { ruins++; console.log('  FALHA', t); };
const CIDADES = { capital: C, miragem: await import('./miragem/planta.js').then((m) => m.default || m, () => null), cinzal: await import('./cinzal/planta.js').then((m) => m.default || m, () => null), alvorada: await import('./alvorada/planta.js').then((m) => m.default || m, () => null) }; // cidade que ainda não existe: confere só os mapas dela
const FORA = { alvorada: ['nevasca', 'geleira', 'trincheira', 'abismo'], cinzal: ['fuligem', 'fumarolas', 'brasa', 'cratera'], miragem: ['dunas', 'rochedos', 'tumbas', 'piramides'] };
for (const [cidade, C] of Object.entries(CIDADES)) for (const ida of C?.portais || FORA[cidade].map((para) => ({ para }))) {
  const P = (await import(`./${ida.para}/planta.js`).catch(() => ({}))).default; if (!P) { console.log(`\n${ida.para}: ainda não existe`); continue; }
  const dc = C?.busca(C.inicio.x, C.inicio.z), d = P.busca(P.inicio.x, P.inicio.z), passos = (p) => d[p.z * P.TAM + p.x], volta = P.portais[0];
  const ok = (nome, p) => { if (!P.anda(p.x, p.z) || passos(p) < 0) falha(`${nome} ${p.x},${p.z}`); return passos(p); };
  console.log(`\n${P.D.nome} (${ida.para}): portal a ${ok('portal', P.PORTAL)} passos; ${P.pontos.map((p) => `${p.nome} ${ok(p.nome, p)}`).join(', ')}`);
  // os dois lados do portal combinam, ninguém nasce em cima dele, e na capital os dois pontos estão livres
  if (volta.para !== cidade) falha('volta para ' + volta.para);
  if (ida.chega) {
  if (ida.chega.x !== P.inicio.x || ida.chega.z !== P.inicio.z) falha('chegada no campo');
  if (volta.chega.x !== ida.volta.x || volta.chega.z !== ida.volta.z) falha(`volta: o mapa manda para ${volta.chega.x},${volta.chega.z} e a cidade espera ${ida.volta.x},${ida.volta.z}`);
  if (Math.hypot(P.inicio.x - P.PORTAL.x, P.inicio.z - P.PORTAL.z) < 2 || Math.hypot(ida.volta.x - ida.x, ida.volta.z - ida.z) < 2) falha('nasce em cima do portal');
  for (const q of [ida, ida.volta]) if (!C.anda(q.x, q.z) || dc[q.z * C.TAM + q.x] < 0) falha(`${cidade} ${q.x},${q.z}`);
  console.log(`  ${cidade}: portal (${ida.x}, ${ida.z}) a ${dc[ida.z * C.TAM + ida.x]} passos da praça, volta (${ida.volta.x}, ${ida.volta.z}) a ${dc[ida.volta.z * C.TAM + ida.volta.x]}`);
  }
  const n = {}; for (const t of P.TRILHAS) for (const [x, z] of t.s) if (P.D.GRANDES && x > 3 && z > 3 && x < 77 && z < 77 && !P.anda(x, z)) falha(`trilha tapada em ${x.toFixed(0)},${z.toFixed(0)}`);
  P.covas.forEach((k) => { (n[k.especie] ||= []).push(ok('cova ' + k.especie, k)); });
  for (const e in n) console.log('  ' + (e === 'null' ? 'a definir' : e).padEnd(18), n[e].length, 'bichos, de', Math.min(...n[e]), 'a', Math.max(...n[e]), 'passos');
  const total = P.covas.reduce((s, k) => s + k.quantos, 0); if (ida.para !== 'campo' && (total < 20 || total > 26)) falha('quantidade: ' + total);
  const livres = []; let longe = 0;
  for (let z = 0; z < P.TAM; z++) for (let x = 0; x < P.TAM; x++) if (P.anda(x, z)) {
    livres.push([x + 0.5, z + 0.5]); longe = Math.max(longe, Math.min(...P.covas.map((c) => Math.hypot(c.x - x, c.z - z))));
    if (passos({ x, z }) < 0) falha(`ilha em ${x},${z}`);
    if (P.altura(x + 0.5, z + 0.5) < P.AGUA + 0.1) falha(`pisa na água em ${x},${z}`);
    for (const [i, j] of [[1, 0], [0, 1]]) if (P.anda(x + i, z + j) && Math.abs(P.altura(x + 0.5, z + 0.5) - P.altura(x + i + 0.5, z + j + 0.5)) > 0.6) falha(`degrau em ${x},${z}`);
  }
  let visao = 5; while (visao < 14 && !livres.some(([x, z]) => P.covas.filter((c) => Math.hypot(c.x + 0.5 - x, c.z + 0.5 - z) <= visao).length > 3)) visao += 0.25;
  if (visao < 8) falha('covas juntas demais');
  console.log(`  ${total} bichos; no máximo 3 num raio de ${visao - 0.25}; lugar mais vazio a ${longe.toFixed(0)} do bicho mais perto; ${livres.length} quadradinhos livres, ${P.coisas.length} peças`);
  if (process.argv[2] === ida.para) for (let z = 0; z < P.TAM; z++) { let s = ''; for (let x = 0; x < P.TAM; x++) s += P.covas.some((c) => c.x === x && c.z === z) ? 'X' : P.anda(x, z) ? (P.beiraDaTrilha(x + .5, z + .5) < 0 ? ':' : ' ') : P.naAgua(x + .5, z + .5) < 0.35 ? '~' : '#'; console.log(s); }
}
console.log(ruins ? `\n${ruins} FALHAS` : '\nTUDO ALCANÇÁVEL'); process.exit(ruins ? 1 : 0);
