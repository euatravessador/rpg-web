// Planta do Campo dos Ipês: só contas, sem three.js, para poder testar fora do navegador.
// Leste = +x, sul = +z, 1 unidade = 1 quadradinho. Portais, covas e pontos são quadradinhos (inteiros), como na capital.
import { sorteio, ruido, suave, distSeg } from '../capital/planta.js';
export { ruido, sorteio };

export const TAM = 80;
export const MARGEM = 24; // paisagem que aparece além da borda, onde não se pisa
export const AGUA = -0.42;
export const PORTAL = { x: 40, z: 3 };
export const inicio = { x: 40, z: 6 };
export const RUINA = { x: 68, z: 66.5, r: 9.6 }; // roda de pedra do chefe; a entrada fica a oeste

// tom: multiplica o verde do chão. terra: quanto o solo aparece. capim: tufos por quadradinho e altura.
export const ZONAS = [
  { id: 'tatu-bolota', nome: 'Campo dos Ipês', x: 40, z: 18, rx: 19, rz: 15, tom: [1.04, 1.07, 0.98], terra: 0, capim: [1.0, 0.36], covas: [[28, 9], [52, 10], [46, 19], [31, 19], [25, 28], [39, 28], [48, 29]] },
  { id: 'sapo-lanterna', nome: 'Vereda dos Buritis', x: 67, z: 20, rx: 13, rz: 15, tom: [0.74, 0.93, 0.88], terra: 0, capim: [1.6, 0.5], covas: [[61, 7], [72, 8], [58, 17], [67, 17], [76, 18], [56, 26]] },
  { id: 'carcara-ligeiro', nome: 'Pouso do Carcará', x: 10, z: 20, rx: 13, rz: 19, tom: [1.42, 1.13, 1.1], terra: 0.48, capim: [0.9, 0.42], covas: [[16, 8], [5, 12], [16, 18], [6, 23], [16, 28], [5, 33]] },
  { id: 'lobo-guara', nome: 'Campo Dourado', x: 56, z: 46, rx: 24, rz: 10, tom: [1.68, 1.22, 0.86], terra: 0.06, capim: [2.3, 0.72], covas: [[45, 43], [55, 39], [65, 41], [75, 39], [52, 49], [62, 51], [73, 49], [42, 53]] },
  { id: 'capim-vivo', nome: 'Capinzal', x: 13, z: 62, rx: 16, rz: 16, tom: [0.84, 1.04, 0.68], terra: 0, capim: [2.7, 0.92], covas: [[24, 50], [13, 51], [4, 57], [15, 62], [25, 60], [6, 68], [17, 73]] },
  { id: 'calango-de-pedra', nome: 'Lajedo', x: 41, z: 69, rx: 13, rz: 11, tom: [1.5, 1.08, 1.05], terra: 0.86, capim: [0.35, 0.36], covas: [[36, 62], [28, 71], [38, 73], [46, 64], [49, 75]] },
  { id: 'boitata', nome: 'Ruína do Boitatá', x: 68, z: 66.5, rx: 12, rz: 10, tom: [0.82, 0.68, 0.74], terra: 0.8, capim: [0.22, 0.3], covas: [[65, 66]] },
];
export const covas = ZONAS.flatMap((q) => q.covas.map(([x, z]) => ({ especie: q.id, x, z, raio: { boitata: 4, 'lobo-guara': 1 }[q.id] || 2, quantos: 1 }))); // lobo é bravo e enxerga 6,5: com raio 1, nunca vêm 4 juntos

// Quanto cada zona manda em (x, z): 0 a 1, com beira torta.
const pesos = (x, z) => {
  const a = x + (ruido(x / 6, z / 6 + 30) - 0.5) * 7, b = z + (ruido(x / 6 + 30, z / 6) - 0.5) * 7;
  return ZONAS.map((q) => Math.exp(-(((a - q.x) / q.rx) ** 4) - ((b - q.z) / q.rz) ** 4));
};
export function solo(x, z) { // cor, terra e capim misturados; dono = zona mais forte; divisa = 1 na fronteira
  const p = pesos(x, z), o = { tom: [1, 1, 1], terra: 0.05, densidade: 0.9, alto: 0.4, dono: null, divisa: 0 };
  let s = 0, m = 0, m2 = 0;
  p.forEach((v, i) => { s += v; if (v > m) { m2 = m; m = v; o.dono = ZONAS[i]; } else if (v > m2) m2 = v; });
  if (m < 0.25) o.dono = null;
  o.divisa = m < 0.45 || m2 / (m || 1) > 0.5 ? 1 : 0;
  const t = 1 / Math.max(1, s), mix = (base, f) => base * (1 - s * t) + p.reduce((q, v, i) => q + v * t * f(ZONAS[i]), 0);
  o.tom = [0, 1, 2].map((k) => mix(1, (q) => q.tom[k])); o.terra = mix(0.05, (q) => q.terra);
  o.densidade = mix(0.9, (q) => q.capim[0]); o.alto = mix(0.4, (q) => q.capim[1]);
  return o;
}

export const TRILHAS = [
  { l: 2.9, p: [[40, -24], [40, 0], [40, 12], [37, 22], [36, 33], [36, 42], [38, 50], [40, 58], [45, 65], [52, 67], [60, 66.5]] },
  { l: 2.2, p: [[39.5, 14], [50, 16], [60, 21], [70, 19]] },
  { l: 2.2, p: [[37, 22], [27, 21], [15, 23], [12, 33], [12, 47], [13, 57]] },
  { l: 2.2, p: [[38, 50], [27, 54], [13, 57], [10, 66]] },
  { l: 2, p: [[37.5, 47], [48, 46], [60, 45], [71, 44]] },
].map((t) => ({ ...t, s: suave(t.p) }));
export function beiraDaTrilha(x, z) { // negativo = em cima da trilha
  let m = 99;
  for (const t of TRILHAS) for (let i = 0; i < t.s.length - 1; i++) m = Math.min(m, distSeg(x, z, t.s[i], t.s[i + 1]) - t.l / 2);
  return m;
}

// Riacho de leste a oeste, com uma lagoa na vereda
export const riachoZ = (x) => 36 + 3 * Math.sin(x / 13) - 0.1 * (x - 36);
export const riachoL = (x) => 1.7 + 3.3 * Math.exp(-(((x - 67) / 6.5) ** 2));
export const naAgua = (x, z) => Math.abs(z - riachoZ(x)) - riachoL(x) + (ruido(x / 2.3, z / 2.3) - 0.5) * 0.7; // negativo = dentro
export const PONTES = [{ nome: 'Ponte do Riacho', x: 36, l: 3, r: 4.2 }, { nome: 'Pinguela', x: 12, l: 2, r: 4 }];
export const arco = (p, d) => 0.12 + 0.62 * (1 - (d / p.r) ** 2);

const s01 = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
export const fora = (x, z) => Math.max(0, -x, x - TAM, -z, z - TAM);
export const daRuina = (x, z) => Math.hypot(x - RUINA.x, z - RUINA.z);
export function relevo(x, z) {
  const a = naAgua(x, z), morro = 3.8 * (ruido(x / 12 + 3, z / 12 + 8) - 0.3) + 0.7 * (ruido(x / 4.5, z / 4.5) - 0.5);
  const plano = s01((a - 1.2) / 6) * s01((Math.hypot(x - 40, z - 3) - 5) / 8) * s01((daRuina(x, z) - RUINA.r - 1) / 5) * (z < 0 && Math.abs(x - 40) < 14 ? s01((Math.abs(x - 40) - 9) / 5) : 1);
  const trilha = 0.55 + 0.45 * s01(beiraDaTrilha(x, z) / 4), p = fora(x, z);
  return -1.25 * s01((0.75 - a) / 1.7) + plano * (Math.max(-0.25, morro) * trilha + Math.min(6, p * 0.35) * (0.4 + ruido(x / 9 + 7, z / 9)));
}
export function altura(x, z) {
  for (const p of PONTES) { const d = Math.abs(z - riachoZ(p.x)); if (d < p.r && Math.abs(x - p.x) <= p.l / 2 + 0.35) return arco(p, d); }
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j; // mesma divisão de triângulos da malha
  const a = relevo(i, j), b = relevo(i + 1, j), c = relevo(i, j + 1), e = relevo(i + 1, j + 1);
  return u + v <= 1 ? a + (b - a) * u + (c - a) * v : e + (c - e) * (1 - u) + (b - e) * (1 - v);
}

// ---- Onde pisa e o que tem em cada lugar ----
const passa = new Uint8Array(TAM * TAM).fill(1);
const rnd = sorteio(4021);
export const coisas = []; // { t, x, z, r, v, e }
const livre = (x, z) => x >= 0 && z >= 0 && x < TAM && z < TAM && passa[z * TAM + x] === 1;
const fecha = (cx, cz, r) => { for (let z = 0; z < TAM; z++) for (let x = 0; x < TAM; x++) if (Math.hypot(x + 0.5 - cx, z + 0.5 - cz) <= r) passa[z * TAM + x] = 0; };
const longeDeCova = (x, z, d) => covas.every((c) => Math.hypot(c.x + 0.5 - x, c.z + 0.5 - z) > d);
// r: raio que a coisa fecha (0 = só enfeite). Recusa trilha, água, cova, portal e vizinho colado.
function poe(t, x, z, { fecho = 0.4, folga = 1.6, trilha = 0.7, ...o } = {}) {
  x = Math.floor(x) + 0.5; z = Math.floor(z) + 0.5;
  if (beiraDaTrilha(x, z) < trilha + fecho || naAgua(x, z) < 0.9 + fecho * 0.5 || !longeDeCova(x, z, 2.2 + fecho) || Math.hypot(x - 40, z - 5) < 5) return false;
  if (daRuina(x, z) < RUINA.r + 1.4 + fecho && !o.ruina) return false;
  if (coisas.some((c) => Math.hypot(c.x - x, c.z - z) < folga + (c.fecho || 0))) return false;
  coisas.push({ t, x, z, r: rnd() * 6.28, v: rnd(), fecho, ...o });
  if (fecho) fecha(x, z, fecho);
  return true;
}
for (let z = 0; z < TAM; z++) for (let x = 0; x < TAM; x++) { // água, pontes e beira do mapa
  const cx = x + 0.5, cz = z + 0.5, p = PONTES.find((q) => Math.abs(cz - riachoZ(q.x)) < q.r + 0.6 && Math.abs(cx - q.x) < q.l / 2 + 1.1);
  if (p) passa[z * TAM + x] = Math.abs(cx - p.x) <= p.l / 2 ? 1 : 0;
  else if (altura(cx, cz) < AGUA + 0.12 || naAgua(cx, cz) < 0.35) passa[z * TAM + x] = 0;
  if (Math.min(x, z, TAM - 1 - x, TAM - 1 - z) < 1 + 1.4 * ruido(x / 3, z / 3) && !(z < 4 && Math.abs(cx - 40.5) < 2)) passa[z * TAM + x] = 0;
}
// ruína: a roda fecha tudo, menos a entrada de 4 quadradinhos
export const naEntrada = (x, z) => x < RUINA.x && Math.abs(z - 66.5) < 2.1;
for (let z = 0; z < TAM; z++) for (let x = 0; x < TAM; x++) if (Math.abs(daRuina(x + 0.5, z + 0.5) - RUINA.r) < 1 && !naEntrada(x + 0.5, z + 0.5)) passa[z * TAM + x] = 0;
export const COLUNAS = Array.from({ length: 6 }, (_, k) => { const a = 0.52 + (k * Math.PI) / 3; return { x: RUINA.x + Math.sin(a) * 6.6, z: RUINA.z + Math.cos(a) * 6.6, v: [1, 0.35, 0.8, 0.55, 1, 0.45][k] }; });
for (const c of COLUNAS) fecha(c.x, c.z, 0.75);
fecha(RUINA.x, RUINA.z, 1.2); // fogueira do centro
// aviso antes da entrada: braseiros, estacas com pano vermelho, ossada e troncos queimados
for (const [t, x, z] of [['braseiro', 55.5, 63.5], ['braseiro', 55.5, 69.5], ['estaca', 52.5, 63.5], ['estaca', 52.5, 70.5], ['ossada', 50.5, 71.5], ['queimada', 55.5, 60.5], ['queimada', 56.5, 73.5], ['queimada', 49.5, 61.5]])
  if (!poe(t, x, z, { fecho: t === 'ossada' ? 1 : 0.45, folga: 1, ruina: true, trilha: 0.1 })) throw new Error('campo: sem lugar para ' + t);

// peças grandes que dão a cara de cada área
const marcos = { 'tatu-bolota': [['toca', 9, 0.8]], 'sapo-lanterna': [['buriti', 20, 0.4]], 'carcara-ligeiro': [['poleiro', 6, 1.3], ['seca', 9, 0.4]], 'lobo-guara': [['cupim', 13, 0.45], ['lobeira', 10, 0.5]], 'capim-vivo': [['moita', 15, 0.8]], 'calango-de-pedra': [['laje', 9, 1.5], ['mandacaru', 9, 0.4]] };
const sorteiaEm = (q) => [q.x + (rnd() * 2 - 1) * q.rx, q.z + (rnd() * 2 - 1) * q.rz];
for (const q of ZONAS) for (const [t, n, fecho] of marcos[q.id] || []) for (let k = 0, i = 0; k < n && i < 600; i++) {
  const [x, z] = sorteiaEm(q);
  if (x < 3 || z < 3 || x > 77 || z > 77 || solo(x, z).dono !== q) continue;
  if (t === 'buriti' && naAgua(x, z) > 6 && rnd() < 0.8) continue; // buriti gosta de água
  if (poe(t, x, z, { fecho, folga: t === 'buriti' ? 2 : 2.6 })) k++;
}
// árvores: poucas no meio das áreas, mais nas divisas, e fechadas na beira do mapa
const ARVORES = { 'tatu-bolota': ['ipe', 'ipe', 'ipe', 'arvore'], 'sapo-lanterna': ['buriti', 'arvore'], 'carcara-ligeiro': ['seca', 'pequi', 'pedra'], 'lobo-guara': ['pequi', 'ipe-rosa'], 'capim-vivo': ['arvore', 'ipe-branco', 'arvore'], 'calango-de-pedra': ['pedra', 'mandacaru', 'pequi'], boitata: ['queimada', 'pedra'] };
export const quemNasce = (x, z, v) => { const l = ARVORES[solo(x, z).dono?.id] || ['arvore', 'pequi', 'ipe']; return l[Math.floor(v * l.length)]; };
for (let i = 0; i < 5200; i++) {
  const x = 1 + rnd() * 78, z = 1 + rnd() * 78, s = solo(x, z), b = !livre(Math.floor(x), Math.floor(z));
  if (b) { if (naAgua(x, z) > 1.4 && daRuina(x, z) > RUINA.r + 1.6) poe(quemNasce(x, z, rnd()), x, z, { folga: 1.7 }); continue; }
  if (rnd() < (s.divisa ? 0.4 : 0.05)) poe(rnd() < 0.8 ? quemNasce(x, z, rnd()) : rnd() < 0.5 ? 'pedra' : 'arbusto', x, z, { folga: s.divisa ? 2.1 : 3.2 });
  else if (rnd() < 0.08) poe(['arbusto', 'pedrinha', 'pedrinha', 'arbusto'][i % 4], x, z, { fecho: 0, folga: 1.1 });
}
export const mata = []; // além da borda, só para olhar
for (let z = -MARGEM; z < TAM + MARGEM; z += 2.7) for (let x = -MARGEM; x < TAM + MARGEM; x += 2.7) {
  const cx = x + rnd() * 2, cz = z + rnd() * 2, p = fora(cx, cz);
  if (p < 0.7 || p > 18 || naAgua(cx, cz) < 1.5 || beiraDaTrilha(cx, cz) < 1.5 || (cz < 0 && cz > -11 && Math.abs(cx - 40) < 24)) continue;
  if (rnd() < 0.42) mata.push({ x: cx, z: cz, r: rnd() * 6.28, v: rnd(), t: quemNasce(cx, cz, rnd()) });
}

export function busca(x, z) { // em largura, 8 lados, sem cortar quina
  const d = new Int32Array(TAM * TAM).fill(-1), fila = [[x, z]];
  d[z * TAM + x] = 0;
  for (let q = 0; q < fila.length; q++) {
    const [a, b] = fila[q];
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      if ((!i && !j) || !livre(a + i, b + j) || !livre(a + i, b) || !livre(a, b + j)) continue;
      const k = (b + j) * TAM + a + i;
      if (d[k] < 0) { d[k] = d[b * TAM + a] + 1; fila.push([a + i, b + j]); }
    }
  }
  return d;
}
{ const d = busca(inicio.x, inicio.z); for (let k = 0; k < d.length; k++) if (d[k] < 0) passa[k] = 0; } // ilha vira bloqueado
export const anda = (x, z) => livre(Math.floor(x), Math.floor(z));
export const pontos = [
  { nome: 'Entrada do Campo', ...inicio }, ...PONTES.map((p) => ({ nome: p.nome, x: p.x, z: Math.floor(riachoZ(p.x)) })),
  ...ZONAS.map((q) => ({ nome: q.nome, x: q.covas[0][0], z: q.covas[0][1] })), { nome: 'Porta da Ruína', x: 58, z: 66 },
];
