// Planta de Alvorada Branca: só contas, sem three.js, para poder testar fora do navegador.
// Leste = +x, sul = +z, 1 unidade = 1 quadradinho. Uma avenida em ferradura contorna o lago congelado e termina na escadaria do Grande Salão.
import { sorteio, ruido, suave } from '../capital/planta.js';
import { maisPerto } from '../cinzal/perto.js';
import { PARADOS } from './moradores.js';
export { sorteio, ruido };

export const TAM = 80;
export const MARGEM = 24; // neve que aparece além da borda, onde não se pisa
export const MURO = { a: 7, b: 73, vao: 2.15 };
export const GELO = -0.22; // nível do lago
export const LAGO = { x: 41, z: 38.5 };
export const raioLago = (a) => { const s = Math.sin(a) / 13, c = Math.cos(a) / 8.3; return (1 + 0.07 * Math.sin(3 * a + 1.2) + 0.045 * Math.sin(5 * a + 0.4)) / Math.sqrt(s * s + c * c); }; // a: 0 olha para o sul, cresce para o leste
export function distLago(x, z) { const dx = x - LAGO.x, dz = z - LAGO.z; return Math.sqrt(dx * dx + dz * dz) - raioLago(Math.atan2(dx, dz)); } // negativo = no gelo
const margem = (a, d) => [LAGO.x + Math.sin(a) * (raioLago(a) + d), LAGO.z + Math.cos(a) * (raioLago(a) + d)];

export const ALTO = { x0: 47, x1: 72, z0: 8, z1: 20, h: 2.6 }; // terraço do salão; a parede ocupa a linha z1 e a coluna x0 - 1
export const ESCADA = { x0: 54, x1: 62, z0: 21, z1: 27 };
export const SALAO = { x: 59, z: 12.4, w: 16, d: 7.6 };
export const FORJA = { x: 66.8, z: 43.6, w: 7, d: 7 };
export const PEDRAS = { x: 18, z: 15.5, r: 4.6 }; // círculo de pedras
export const BARCO = { x: 48.4, z: 35.6, w: 3, d: 8.6, r: 1.15 };
export const FUROS = [[35, 36], [33, 40], [45, 42]]; // buracos de pesca

const curva = []; for (let k = 0; k <= 9; k++) curva.push(margem(-2.5 + k * 0.5, 4.2));
export const RUAS = [
  { id: 'norte', l: 5, p: [[34, -24], [37, -10], [38, 0], [38, 9], [35.5, 18], curva[0]] },
  { id: 'ferradura', l: 5, p: [...curva, [58.2, 28.4]] },
  { id: 'salao', l: 7, p: [[58, 28], [58, 18]] },
  { id: 'sul', l: 5, p: [[28, 104], [30, 90], [31, 78], [31, 70], [32.5, 62], [37, 52]] },
  { id: 'leste', l: 5, p: [[58, 37.5], [68, 37], [78, 37], [90, 36], [104, 33]] },
  { id: 'oeste', l: 5, p: [[-24, 50], [-10, 48], [0, 46.5], [9, 46.5], [18, 46.3], [25, 43]] },
  { id: 'pedras', l: 3.6, p: [curva[0], [24, 24.5], [18, 23], [18, 18]] },
  { id: 'iglus', l: 3.4, p: [[18, 23], [12.4, 29], [13, 37], [14, 45]] },
  { id: 'poente', l: 3.4, p: [[21, 47], [19, 55], [14, 60], [14.6, 67]] },
  { id: 'peixes', l: 5, p: [[32.5, 62], [42, 64], [54, 62.4], [61, 63.4]] },
  { id: 'nascente', l: 3.6, p: [[56, 48.6], [61, 54], [61.6, 62], [66, 67]] },
  { id: 'cais', l: 3.4, p: [[45, 52], [46, 63]] },
].map((r) => ({ ...r, s: suave(r.p) }));
const ateRua = maisPerto(RUAS.flatMap((r) => r.s.slice(1).map((b, i) => [r.s[i], b, r.l / 2])));
export function beiraDaRua(x, z) { // negativo = em cima da calçada
  return Math.min(ateRua(x, z), Math.max(ALTO.x0 + 2 - x, x - 70, 15 - z, z - ALTO.z1), Math.sqrt((x - PEDRAS.x) ** 2 + (z - PEDRAS.z) ** 2) - 6);
}
export const fora = (x, z) => Math.max(Math.abs(x - 40), Math.abs(z - 40)) - 33; // distância do meio da muralha: negativo = dentro
export const dentro = (x, z) => fora(x, z) < 0;
export const PORTOES = [
  { nome: 'Portão Norte', x: 38, z: 7, r: Math.PI }, { nome: 'Portão Leste', x: 73, z: 37, r: Math.PI / 2 },
  { nome: 'Portão Sul', x: 31, z: 73, r: 0 }, { nome: 'Portão Oeste', x: 7, z: 46.5, r: -Math.PI / 2 },
];

// ---- Alturas ----
const s01 = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
export const pico = (x, z) => Math.max(0, -x, x - TAM, -z, z - TAM);
export function relevo(x, z) { // chão sem a escada
  if (x >= ALTO.x0 && x <= ALTO.x1 && z >= ALTO.z0 && z <= ALTO.z1) return ALTO.h;
  const f = fora(x, z); if (f < 1.6) return GELO * s01(0.5 - distLago(x, z));
  const p = pico(x, z), longe = s01(Math.min(beiraDaRua(x, z) - 0.4, f - 1.6) / 5);
  return longe * (1.3 * ruido(x / 8, z / 5.5) + 0.25 * ruido(x / 2.5 + 9, z / 2.5) + Math.min(6, p * 0.34) * (0.35 + ruido(x / 10 + 7, z / 10)));
}
const naEscada = (x, z) => x >= ESCADA.x0 && x <= ESCADA.x1 && z > ALTO.z1 && z < ESCADA.z1;
export function altura(x, z) {
  if (naEscada(x, z)) return ALTO.h * Math.min(1, (ESCADA.z1 - z) / 6);
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j; // mesma divisão de triângulos da malha do chão
  const a = relevo(i, j), b = relevo(i + 1, j), c = relevo(i, j + 1), e = relevo(i + 1, j + 1);
  return u + v <= 1 ? a + (b - a) * u + (c - a) * v : e + (c - e) * (1 - u) + (b - e) * (1 - v);
}

// ---- Ocupação em meio quadradinho: 1 prédio, 2 miúdo, 3 reservado ----
const F = 2, N = TAM * F, S = Math.PI;
export const ocup = new Uint8Array(N * N);
function varre({ x, z, w, d, r = 0 }, folga, faz) {
  const c = Math.cos(r), s = Math.sin(r), a = w / 2 + folga, b = d / 2 + folga, R = Math.sqrt(a * a + b * b);
  for (let j = Math.floor((z - R) * F); j <= (z + R) * F; j++) for (let i = Math.floor((x - R) * F); i <= (x + R) * F; i++) {
    const dx = (i + 0.5) / F - x, dz = (j + 0.5) / F - z;
    if (Math.abs(dx * c - dz * s) <= a && Math.abs(dx * s + dz * c) <= b && faz(i, j) === false) return false;
  }
  return true;
}
const marca = (it, v = 1) => varre(it, 0, (i, j) => { if (i >= 0 && j >= 0 && i < N && j < N) ocup[j * N + i] = v; });
const VAGAS = [[40, 12], [35, 0], [68, 34], [77, 34], [34, 66], [28, 78], [14, 43], [2, 44]].map(([x, z]) => ({ x, z })); // chão sem casa nem enfeite perto dos portões
export const portais = [ // chega: onde se nasce no mapa de fora. volta: onde nasce, na cidade, quem vem de lá
  { x: 38, z: 1, para: 'nevasca', chega: { x: 40, z: 73 }, volta: { x: 38, z: 3 } }, { x: 78, z: 37, para: 'geleira', chega: { x: 6, z: 40 }, volta: { x: 75, z: 37 } },
  { x: 31, z: 78, para: 'trincheira', chega: { x: 40, z: 6 }, volta: { x: 31, z: 75 } }, { x: 1, z: 46, para: 'abismo', chega: { x: 73, z: 40 }, volta: { x: 4, z: 46 } },
];
for (const m of PARADOS) { marca({ x: m.x + 0.5, z: m.z + 0.5, w: 2.4, d: 2.4 }, 3); marca({ x: m.x + 0.5, z: m.z + 3, w: 2.4, d: 5 }, 3); } // casa logo ao sul taparia o morador
for (const p of VAGAS) marca({ x: p.x + 0.5, z: p.z + 2, w: 2.8, d: 4.6 }, 3);
marca({ x: 59.5, z: 14, w: 26.5, d: 13.4 }, 3); marca({ x: 58, z: 25.4, w: 13, d: 9 }, 3); marca({ x: 66, z: 49.4, w: 8, d: 4.6 }, 3); marca(SALAO); marca(FORJA); marca(BARCO);
for (const [x, z] of FUROS) marca({ x: x + 0.5, z: z + 0.5, w: 0.9, d: 0.9 });
export const MONOLITOS = Array.from({ length: 7 }, (_, k) => { const a = 0.72 + (k + 0.5) * (6.2832 - 1.44) / 7; return { x: PEDRAS.x + Math.sin(a) * PEDRAS.r, z: PEDRAS.z + Math.cos(a) * PEDRAS.r, a }; }); // abertura para o sul
for (const q of MONOLITOS) marca({ ...q, w: 1.5, d: 1.5 }); marca({ x: PEDRAS.x, z: PEDRAS.z, w: 2.2, d: 2.2 });

const rnd = sorteio(6047);
function cabe(it, rua) {
  return varre(it, 0.1, (i, j) => {
    const x = (i + 0.5) / F, z = (j + 0.5) / F;
    return i >= 0 && j >= 0 && i < N && j < N && !ocup[j * N + i] && fora(x, z) < -1.35 && distLago(x, z) > 1 && beiraDaRua(x, z) > rua;
  });
}
// bancas da Rua dos Peixes
export const BANCAS = [];
{ const r = RUAS.find((q) => q.id === 'peixes');
  for (const lado of [1, -1]) { let anda = 1.6; for (let i = 1; i < r.s.length - 1; i++) { const a = r.s[i], b = r.s[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); anda += l; if (anda < 3.7 || a[0] < 37) continue; const nx = -(b[1] - a[1]) / l * lado, nz = (b[0] - a[0]) / l * lado, it = { x: a[0] + nx * 2.9, z: a[1] + nz * 2.9, w: 2.9, d: 1.6, r: Math.atan2(-nx, -nz), tipo: BANCAS.length % 5 }; if (cabe(it, -0.6)) { marca(it); BANCAS.push(it); anda = 0; } } } }
// casas e iglus colados nas ruas, virados para elas. Iglu: a frente do vão é o túnel.
export const casas = [];
const MOLDES = [[4.8, 4.2], [5.8, 4.4], [4, 4], [6.8, 4.4], [4.4, 4.8], [5.2, 3.8]], IGLUS = [[4.6, 5.8], [3.8, 4.8], [5.6, 6.8], [3.8, 4.8]];
function tenta(x, z, nx, nz, moldes, iglu, rua) { // (nx, nz) aponta da rua para a casa
  for (const m of moldes) {
    const d = 0.35 + m[1] / 2, it = { x: x + nx * d, z: z + nz * d, w: m[0], d: m[1], r: Math.atan2(-nx, -nz), h: 2.7 + rnd() * 0.9, t: iglu ? 'iglu' : casas.filter((c) => c.t !== 'iglu').length % 5 };
    if (cabe(it, rua)) { marca(it); casas.push(it); return; }
  }
}
function fileira(id, parte) { // parte: quanto da rua é de iglus
  const r = RUAS.find((q) => q.id === id);
  for (const lado of [1, -1]) for (let i = 0; i < r.s.length - 1; i++) for (const k of [0, 0.5]) {
    const a = r.s[i], b = r.s[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * lado, nz = (b[0] - a[0]) / l * lado, q = Math.floor(rnd() * 6), iglu = rnd() < parte;
    tenta(a[0] + (b[0] - a[0]) * k + nx * r.l / 2, a[1] + (b[1] - a[1]) * k + nz * r.l / 2, nx, nz, iglu ? [IGLUS[q % 4], IGLUS[1]] : [MOLDES[q], MOLDES[(q + 1) % 6], MOLDES[2]], iglu, 0.2);
  }
}
for (const [id, parte] of [['norte', 0.2], ['iglus', 0.85], ['pedras', 0.7], ['oeste', 0.35], ['ferradura', 0.12], ['leste', 0], ['sul', 0.3], ['peixes', 0.15], ['poente', 0.8], ['nascente', 0.4], ['cais', 0.3]]) fileira(id, parte);
for (let t = 0; t < 22000; t++) { // quintais: o que ainda couber, virado para a rua mais perto
  const x = 9 + rnd() * 62, z = 9 + rnd() * 62, b = beiraDaRua(x, z); if (b < 1.9) continue;
  const iglu = (x < 32) === (t % 5 > 0), m = (iglu ? IGLUS : MOLDES)[t % (iglu ? 4 : 6)], r = Math.atan2(beiraDaRua(x - 0.3, z) - beiraDaRua(x + 0.3, z), beiraDaRua(x, z - 0.3) - beiraDaRua(x, z + 0.3));
  const e = t > 11000 && !iglu ? 0.84 : 1, it = { x, z, w: m[0] * e, d: m[1] * e, r, h: 2.6 + rnd() * 0.7, t: iglu ? 'iglu' : casas.length % 5 };
  if (cabe(it, 0.2)) { marca(it); casas.push(it); }
}
for (let k = 0; k < ocup.length; k++) if (ocup[k] === 3) ocup[k] = 0;
for (const p of VAGAS) marca({ x: p.x + 0.5, z: p.z + 0.5, w: 0.9, d: 0.9 }, 2);

// ---- Miúdos: cada um ocupa um quadradinho ----
export const miudos = [];
const livreMiudo = (x, z, folga) => {
  for (let j = Math.floor((z - folga) * F); j <= (z + folga) * F; j++) for (let i = Math.floor((x - folga) * F); i <= (x + folga) * F; i++)
    if (i < 0 || j < 0 || i >= N || j >= N || ocup[j * N + i]) return false;
  return true;
};
const noAlto = (x, z) => dentro(x, z) && x > ALTO.x0 - 1 && z < ALTO.z1 + 1;
function miudo(t, x, z, o = {}) {
  x = Math.floor(x) + 0.5; z = Math.floor(z) + 0.5;
  if (!livreMiudo(x, z, 0.4) || Math.abs(fora(x, z)) < 1.5 || (naEscada(x, z) || naEscada(x - 1, z) || naEscada(x + 1, z)) || VAGAS.some((p) => Math.abs(p.x + 0.5 - x) < 1.8 && z > p.z && z < p.z + 4) || PARADOS.some((m) => m.x + 0.5 === x && m.z + 0.5 === z)) return false;
  marca({ x, z, w: 0.9, d: 0.9 }, 2);
  miudos.push({ t, x, z, r: rnd() * 6.28, v: rnd(), ...o });
  return true;
}
// marginal do lago: estátuas, tochas azuis e bancos, com vãos para descer ao gelo
for (let k = 0; k < 22; k++) { const a = -2.75 + k * 0.262, [x, z] = margem(a, 1.05); if (Math.abs(a) < 0.3) continue; miudo(['tocha', 'banco', 'monte', 'tocha', 'poste', 'banco'][k % 6], x, z, { r: a }); }
for (const [x, z, v] of [[30, 51, 0.1], [53, 51, 0.6], [24, 31, 0.4], [60, 33, 0.8]]) miudo('estatua', x, z, { v, r: Math.atan2(LAGO.x - x, LAGO.z - z) });
for (const x of [50, 53, 63, 66]) miudo('tocha', x, 18.5, { r: 0 }); for (const x of [51, 65]) miudo('estatua', x, 19, { r: 0, v: x === 51 ? 0.1 : 0.6 });
for (const x of [53, 62]) miudo('tocha', x, 28, { r: 0 });
for (const [t, x, z] of [['treno', 28, 48], ['treno', 56, 34], ['bigorna', 65, 48], ['lenha', 69, 48], ['barris', 62, 42], ['fogueira', 67, 50], ['fogueira', 40, 58], ['fogueira', 15, 53], ['fogueira', 16, 33], ['varal', 40, 60], ['varal', 57, 60], ['varal', 48, 59], ['boneco', 25, 48], ['boneco', 39, 46]]) miudo(t, x, z);
for (const [x, z] of FUROS) { miudo('pesca', x + 1, z, { r: -S / 2 }); }
for (const g of PORTOES) for (const s of [-1, 1]) { const deitado = g.x === 7 || g.x === 73, d = g.x === 7 || g.z === 7 ? 3 : -3; miudo('estandarte', g.x + (deitado ? d : s * 3.6), g.z + (deitado ? s * 3.6 : d), { r: deitado ? S / 2 : 0 }); }
for (const r of RUAS) { // lampiões ao longo das ruas
  let c = 0;
  for (let i = 3; i < r.s.length - 2; i += 6) { const a = r.s[i], b = r.s[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), lado = c++ % 2 ? 1 : -1, x = a[0] - (b[1] - a[1]) / l * lado * (r.l / 2 + 0.4), z = a[1] + (b[0] - a[0]) / l * lado * (r.l / 2 + 0.4); if (dentro(x, z) && beiraDaRua(x, z) > 0 && distLago(x, z) > 1.5) miudo(c % 3 ? 'poste' : 'tocha', x, z, { r: Math.atan2(b[0] - a[0], b[1] - a[1]) + (lado > 0 ? 0 : S) }); }
}
const JUNTO = ['barris', 'lenha', 'monte', 'caixas', 'peles', 'treno', 'lenha', 'varal', 'monte'], SOLTO = ['monte', 'cristais', 'rocha', 'monte'];
for (let z = 1; z < TAM - 1; z++) for (let x = 1; x < TAM - 1; x++) {
  const cx = x + 0.5, cz = z + 0.5, b = beiraDaRua(cx, cz), q = rnd(), den = dentro(cx, cz);
  if (b < 0.35 || !livreMiudo(cx, cz, 0.45) || distLago(cx, cz) < 1.6 || noAlto(cx, cz)) continue;
  if (den) { const junto = !livreMiudo(cx, cz, 0.95); if (junto ? q < 0.24 : q < 0.14) miudo(junto ? JUNTO[Math.floor(rnd() * JUNTO.length)] : SOLTO[Math.floor(rnd() * SOLTO.length)], cx, cz); }
  else if (b > 1.4 && livreMiudo(cx, cz, 1.4) && !portais.some((p) => Math.abs(cx - p.x) < 4.5 && Math.abs(cz - p.z - 2) < 4)) { if (q < 0.05) miudo('cristais', cx, cz); else if (q < 0.09) miudo('rocha', cx, cz); else if (q < 0.115) miudo('lanca', cx, cz); }
}
export const MONTANHAS = [{ x: -14, z: 28, l: 10, h: 11 }, { x: -15, z: 66, l: 9, h: 8 }, { x: 96, z: 16, l: 9.5, h: 10 }, { x: 95, z: 60, l: 9, h: 8 }, { x: 12, z: -14, l: 10, h: 10 }, { x: 62, z: -15, l: 11, h: 12 }, { x: 76, z: 95, l: 8, h: 6 }, { x: 4, z: 94, l: 8, h: 6 }];
export const PAREDES = [[[45, -5], [58, -6.5], [72, -4], [85, -6]], [[86, -4], [87.5, 10], [85.5, 24]], [[-6, 5], [-7, 16], [-5.5, 24]], [[86, 48], [87.5, 60], [86, 76]]]; // paredões de gelo além da borda
const ateParede = maisPerto(PAREDES.flatMap((p) => p.slice(1).map((b, i) => [p[i], b, 1.6])));
export const longe = []; // além da borda, só para olhar
for (let z = -MARGEM; z < TAM + MARGEM; z += 4.4) for (let x = -MARGEM; x < TAM + MARGEM; x += 4.4) {
  const cx = x + rnd() * 3.4, cz = z + rnd() * 3.4, p = pico(cx, cz), v = rnd();
  if (p < 1.6 || p > 20 || v > 0.3 || beiraDaRua(cx, cz) < 2.6 || ateParede(cx, cz) < 2 || MONTANHAS.some((q) => Math.hypot(q.x - cx, q.z - cz) < q.l + 1)) continue;
  longe.push({ t: v < 0.12 ? 'cristais' : v < 0.2 ? 'iglu' : 'rocha', x: cx, z: cz, r: rnd() * 6.28, v: rnd() });
}

// ---- Onde pisa ----
const passa = new Uint8Array(TAM * TAM);
for (const p of VAGAS) marca({ x: p.x + 0.5, z: p.z + 0.5, w: 0.9, d: 0.9 }, 0);
for (let z = 0; z < TAM; z++) for (let x = 0; x < TAM; x++) {
  const cx = x + 0.5, cz = z + 0.5, f = fora(cx, cz), sobe = naEscada(cx, cz);
  let ok = true, cheio = 0;
  for (let j = 0; j < F; j++) for (let i = 0; i < F; i++) { const o = ocup[(z * F + j) * N + x * F + i]; cheio += o > 1 ? 4 : o; }
  if (cheio >= 2) ok = false;
  if (dentro(cx, cz) && !sobe && ((z === ALTO.z1 && x >= ALTO.x0 - 1) || (x === ALTO.x0 - 1 && z <= ALTO.z1) || ((x === ESCADA.x0 - 1 || x === ESCADA.x1) && z >= ALTO.z1 && z < ESCADA.z1))) ok = false; // parede e corrimão
  if (Math.abs(f) < 1.35) ok = PORTOES.some((g) => (g.x === 7 || g.x === 73 ? Math.abs(cz - g.z) < MURO.vao && Math.abs(cx - g.x) < 2 : Math.abs(cx - g.x) < MURO.vao && Math.abs(cz - g.z) < 2));
  if (Math.abs(f) < 2.9 && PORTOES.some((g) => { const d = g.x === 7 || g.x === 73, u = d ? cz - g.z : cx - g.x, v = d ? cx - g.x : cz - g.z; return Math.abs(v) < 2.3 && Math.abs(u) > MURO.vao && Math.abs(u) < 6.2; })) ok = false; // torres do portão
  for (const a of [7, 73]) for (const b of [7, 73]) if (Math.max(Math.abs(cx - a), Math.abs(cz - b)) < 2.6) ok = false; // torres dos cantos
  passa[z * TAM + x] = ok ? 1 : 0;
}
export const inicio = { x: 41, z: 52 };
const livre = (x, z) => x >= 0 && z >= 0 && x < TAM && z < TAM && passa[z * TAM + x] === 1;
export function busca(x, z) { // em largura, 8 lados, sem cortar quina
  const d = new Int32Array(TAM * TAM).fill(-1), fila = [[x, z]];
  if (!livre(x, z)) return d;
  d[z * TAM + x] = 0;
  for (const [a, b] of fila) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    if ((!i && !j) || !livre(a + i, b + j) || !livre(a + i, b) || !livre(a, b + j)) continue;
    const k = (b + j) * TAM + a + i;
    if (d[k] < 0) { d[k] = d[b * TAM + a] + 1; fila.push([a + i, b + j]); }
  }
  return d;
}
{ // cantinho isolado vira bloqueado: tudo em que se pisa é alcançável
  const d = busca(inicio.x, inicio.z);
  for (let k = 0; k < d.length; k++) if (d[k] < 0) passa[k] = 0;
}
export const anda = (x, z) => livre(Math.floor(x), Math.floor(z));
export const area = (x, z) => (fora(x, z) < 1.6 ? 'segura' : 'risco');

export const pontos = [
  ['Margem do Lago', 41, 50], ['Lago Congelado', 40, 40], ['Portão Norte', 38, 10], ['Portão Leste', 69, 37], ['Portão Sul', 31, 69], ['Portão Oeste', 10, 46],
  ['Escadaria do Salão', 58, 29], ['Pátio do Salão', 59, 18], ['Círculo das Pedras', 18, 21], ['Vila dos Iglus', 13, 34], ['Margem do Poente', 24, 38], ['Margem do Nascente', 58, 43], ['Rua Leste', 63, 37],
  ['Forja do Gelo', 61, 48], ['Rua dos Peixes', 47, 63], ['Fim dos Peixes', 58, 62], ['Vila do Poente', 16, 57], ['Canto do Poente', 14, 65], ['Vila do Nascente', 61, 58], ['Canto do Nascente', 65, 66], ['Largo do Sul', 33, 60],
  ['Estrada do Norte', 38, 3], ['Estrada do Leste', 76, 37], ['Estrada do Sul', 31, 76], ['Estrada do Oeste', 4, 46],
].map(([nome, x, z]) => {
  let m = null;
  for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (livre(x + i, z + j)) { const d = i * i + j * j; if (!m || d < m.d) m = { d, x: x + i, z: z + j }; }
  return { nome, x: m.x, z: m.z };
});
