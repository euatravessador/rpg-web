// Planta de Miragem: só contas, sem three.js, para poder testar fora do navegador.
// Leste = +x, sul = +z, 1 unidade = 1 quadradinho. Cidade de dois andares: a Rua Alta em cima do paredão, a Rua Baixa e o largo embaixo.
import { sorteio, ruido, suave, distSeg } from '../capital/planta.js';
import { PARADOS } from './moradores.js';
export { sorteio, ruido };

export const TAM = 80;
export const MARGEM = 24; // deserto que aparece além da borda, onde não se pisa
export const ALTO = 3; // altura da cidade de cima
export const MURO = { a: 7, b: 73, vao: 2.15 };
export const borda = (x) => (x <= 24 ? 33 : x <= 52 ? 30 : 27); // até que linha vai a cidade de cima
export const BECOS = [
  { nome: 'Beco dos Jarros', x0: 14, x1: 17, z1: 34 },
  { nome: 'Escadaria dos Toldos', x0: 36, x1: 40, z1: 31 },
  { nome: 'Beco dos Tapetes', x0: 60, x1: 63, z1: 28 },
].map((b) => ({ ...b, z0: b.z1 - 6 }));
export const LARGO = { x0: 30, x1: 53, z0: 31, z1: 50.5 };
export const ESPELHO = { x0: 34, x1: 50, z0: 36, z1: 41 }; // beirada de fora do espelho d'água
export const BICAS = [43, 45.5, 48]; // água que cai do paredão numa calha
export const MERCADO = { x0: 36, x1: 59, z0: 52.2, z1: 59.8 };
export const TEMPLO = { x0: 12, x1: 25, z0: 8.6, z1: 14.6 };
export const PALACIO = { x0: 51, x1: 69, z0: 8.6, z1: 14.8 };
const PISOS = [LARGO, { x0: 35, x1: 60, z0: 52, z1: 60 }, { x0: 11, x1: 26, z0: 14, z1: 21 }, { x0: 53, x1: 68, z0: 14, z1: 21 }];

export const RUAS = [
  { id: 'norte', l: 5, p: [[34, -24], [37, -10], [38, 0], [38, 8], [38, 18]] },
  { id: 'sul', l: 5, p: [[28, 104], [30, 90], [31, 78], [31, 70], [31, 58], [31, 49]] },
  { id: 'leste', l: 5, p: [[104, 33], [90, 36], [78, 37], [70, 37], [60, 37], [52, 37]] },
  { id: 'oeste', l: 5, p: [[-24, 50], [-10, 48], [0, 46.5], [9, 46.5], [20, 46.5], [31, 46.5]] },
  { id: 'alta', l: 5, p: [[11, 18.5], [25, 18.2], [38, 18.6], [52, 18.2], [69, 18.5]] },
  { id: 'jarros', l: 3, p: [[15.5, 20], [15.5, 33], [15.5, 45]] },
  { id: 'toldos', l: 4, p: [[38, 20], [38, 32]] },
  { id: 'tapetes', l: 3, p: [[61.5, 20], [61.5, 28], [61.5, 36]] },
  { id: 'ferreiro', l: 3.4, p: [[62, 38], [62.2, 46], [61.8, 54], [62, 64]] },
  { id: 'poco', l: 3.6, p: [[32, 63.6], [42, 63.8], [54, 63.4], [69, 64]] },
  { id: 'caravana', l: 3.6, p: [[30, 60.5], [24, 61], [19, 62.5]] },
].map((r) => ({ ...r, s: suave(r.p) }));

const caixa = (x, z, r) => Math.max(r.x0 - x, x - r.x1, r.z0 - z, z - r.z1);
export function beiraDaRua(x, z) { // negativo = em cima da calçada
  let m = 99;
  for (const r of PISOS) m = Math.min(m, caixa(x, z, r));
  for (const r of RUAS) for (let i = 0; i < r.s.length - 1; i++) {
    const a = r.s[i], b = r.s[i + 1], w = r.l / 2 + m;
    if (x < Math.min(a[0], b[0]) - w || x > Math.max(a[0], b[0]) + w || z < Math.min(a[1], b[1]) - w || z > Math.max(a[1], b[1]) + w) continue;
    m = Math.min(m, distSeg(x, z, a, b) - r.l / 2);
  }
  return m;
}
export const fora = (x, z) => Math.max(Math.abs(x - 40), Math.abs(z - 40)) - 33; // distância do meio da muralha: negativo = dentro
export const dentro = (x, z) => fora(x, z) < 0;

// ---- Alturas ----
export const PORTOES = [
  { nome: 'Portão Norte', x: 38, z: 7, r: Math.PI }, { nome: 'Portão Leste', x: 73, z: 37, r: Math.PI / 2 },
  { nome: 'Portão Sul', x: 31, z: 73, r: 0 }, { nome: 'Portão Oeste', x: 7, z: 46.5, r: -Math.PI / 2 },
];
const s01 = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
export const pico = (x, z) => Math.max(0, -x, x - TAM, -z, z - TAM);
const naRampa = (b, x, z) => x >= b.x0 && x <= b.x1 && z > b.z0 && z <= b.z1;
export function relevo(x, z) { // chão de terra, já com as rampas por baixo dos degraus
  if (dentro(x, z)) {
    for (const b of BECOS) if (naRampa(b, x, z)) return ALTO * (b.z1 - z) / 6;
    return z <= borda(x) ? ALTO : 0;
  }
  const base = ALTO * s01((32 - z) / 16) , longe = s01(Math.min(beiraDaRua(x, z) - 0.4, fora(x, z) - 1.6) / 5), p = pico(x, z);
  const u = (x * 0.42 + z * 0.9) / 11 + 1.1 * ruido(x / 15 + 3, z / 15), f = u - Math.floor(u); // dunas: subida mansa e queda curta
  return base + longe * ((1.15 + Math.min(3, p * 0.22)) * (f < 0.68 ? s01(f / 0.68) : s01((1 - f) / 0.32)) + Math.min(5, p * 0.24) * ruido(x / 10 + 7, z / 10));
}
export function altura(x, z) {
  for (const b of BECOS) if (x >= b.x0 && x <= b.x1 && z > b.z0 && z < b.z1) return ALTO * (b.z1 - z) / 6;
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j; // mesma divisão de triângulos da malha do chão
  const a = relevo(i, j), b = relevo(i + 1, j), c = relevo(i, j + 1), e = relevo(i + 1, j + 1);
  return u + v <= 1 ? a + (b - a) * u + (c - a) * v : e + (c - e) * (1 - u) + (b - e) * (1 - v);
}

// ---- Prédios ---- f: para onde olha a porta. a: segundo andar [de x, até x, de z, até z em fração, altura]. c: cúpula [raio, cor].
const S = Math.PI, [CR, TU, TE] = [0, 1, 2];
export const casas = [
  // de cima, encostadas na muralha
  { x0: 26, z0: 8.6, x1: 31, z1: 14.6, h: 3.4, f: 's', a: [0, 0.6, 0, 0.7, 2.4], toldo: 1 },
  { x0: 31, z0: 9.4, x1: 34.8, z1: 15, h: 4.4, f: 's', tapete: 1, treliça: 1 },
  { x0: 41.2, z0: 9, x1: 45.4, z1: 15, h: 4.8, f: 's', treliça: 1, tapete: 1 },
  { x0: 45.4, z0: 8.6, x1: 50, z1: 14.2, h: 3, f: 's', c: [1.5, CR], toldo: 1 },
  // de cima, na beira do paredão
  { x0: 9, z0: 22, x1: 13, z1: 26.4, h: 3.6, f: 'n', treliça: 1 },
  { x0: 9, z0: 26.4, x1: 13, z1: 31.6, h: 2.8, f: 's', c: [1.45, TU] },
  { x0: 18, z0: 22, x1: 23.6, z1: 26.6, h: 4.3, f: 'n', a: [0.45, 1, 0, 1, 2.2], treliça: 1 },
  { x0: 18.4, z0: 26.6, x1: 23.4, z1: 31.6, h: 3, f: 's', varal: 1, tapete: 1 },
  { x0: 25.2, z0: 22, x1: 30.2, z1: 28.6, h: 3.3, f: 'n', a: [0, 0.55, 0.3, 1, 2.6], ac: [1.05, TE], treliça: 1 },
  { x0: 30.2, z0: 21.6, x1: 34.8, z1: 28, h: 4.2, f: 'n', tapete: 1, sombra: 1 },
  { x0: 41.2, z0: 21.8, x1: 46, z1: 28.6, h: 3.8, f: 'n', a: [0.4, 1, 0.35, 1, 2.3], tapete: 1, treliça: 1 },
  { x0: 46, z0: 22.4, x1: 51, z1: 28.2, h: 3, f: 'n', c: [1.7, TU], tapete: 1 },
  { x0: 53, z0: 21.8, x1: 58.8, z1: 25.8, h: 3.7, f: 'n', sombra: 1, varal: 1 },
  { x0: 64.2, z0: 21.8, x1: 70.6, z1: 25.6, h: 3.2, f: 'n', a: [0.5, 1, 0, 1, 2.5], tapete: 1 },
  // de baixo, a oeste
  { x0: 9, z0: 36.6, x1: 13, z1: 43, h: 3.8, f: 's', treliça: 1, sombra: 1 },
  { x0: 18, z0: 37.4, x1: 23, z1: 43.2, h: 3, f: 's', a: [0, 0.62, 0, 0.6, 2.5], ac: [1.1, CR], toldo: 1 },
  { x0: 23, z0: 36.4, x1: 28.6, z1: 42.6, h: 4.4, f: 's', tapete: 1, treliça: 1, varal: 1 },
  { x0: 9, z0: 50, x1: 14.6, z1: 54.4, h: 3, f: 'n', sombra: 1 },
  { x0: 14.6, z0: 50.6, x1: 19.4, z1: 55.4, h: 4.1, f: 'n', a: [0.3, 1, 0.25, 1, 2.2], tapete: 1 },
  { x0: 20.6, z0: 50.2, x1: 27.4, z1: 55.2, h: 3.3, f: 'l', c: [1.75, TE], toldo: 1, treliça: 1 },
  // de baixo, a leste
  { x0: 53.6, z0: 28.6, x1: 59.6, z1: 33.4, h: 4.2, f: 's', treliça: 1, tapete: 1, toldo: 1 },
  { x0: 63.8, z0: 28.6, x1: 70.8, z1: 33.6, h: 3, f: 's', p: -1, a: [0, 0.5, 0, 0.9, 2.6], ac: [1.25, TU] },
  { x0: 54.2, z0: 40.4, x1: 59.6, z1: 45.6, h: 3.2, f: 'n', a: [0.35, 1, 0.3, 1, 2.4], treliça: 1, tapete: 1 },
  { x0: 54.6, z0: 45.6, x1: 59.8, z1: 50.4, h: 4, f: 'l', sombra: 1, varal: 1 },
  { x0: 65.4, z0: 47.4, x1: 71, z1: 52, h: 4.3, f: 'o', tapete: 1, treliça: 1 },
  { x0: 64.4, z0: 52, x1: 71, z1: 56.6, h: 2.9, f: 'o', c: [1.6, CR], toldo: 1 },
  { x0: 65, z0: 56.6, x1: 71, z1: 61.4, h: 3.5, f: 'o', a: [0, 0.55, 0.1, 1, 2.3], varal: 1 },
  // fileira do sul
  { x0: 35.6, z0: 66.2, x1: 40.6, z1: 71, h: 3.2, f: 'n', a: [0.45, 1, 0.3, 1, 2.3], tapete: 1 },
  { x0: 40.6, z0: 66.8, x1: 45, z1: 71, h: 4.2, f: 'n', sombra: 1, treliça: 1 },
  { x0: 50.4, z0: 66.4, x1: 55.6, z1: 71, h: 3, f: 'n', c: [1.55, TU] },
  { x0: 55.6, z0: 66, x1: 60, z1: 71, h: 4.4, f: 'n', treliça: 1, varal: 1 },
  { x0: 61.2, z0: 66.6, x1: 67, z1: 71, h: 3.3, f: 'n', a: [0, 0.5, 0.2, 1, 2.4], ac: [1, CR], sombra: 1 },
];
export const FERRARIA = { x0: 65, z0: 40.6, x1: 71, z1: 46.4 };
export const POCO = { x: 47.6, z: 68.4 };
export const TENDAS = [{ x: 13, z: 59.6, r: 0.25, cor: 0 }, { x: 12.6, z: 67.6, r: 1.2, cor: 1 }, { x: 22.6, z: 68.4, r: -0.2, cor: 2 }]; // 5 x 4
export const CAMELOS = [
  { x: 18, z: 59, r: 0.6, cor: 0 }, { x: 17, z: 65.4, r: -2.1, cor: 1, deita: true }, { x: 23.4, z: 64.2, r: 1.9, cor: 2 },
  { x: 25.4, z: 57.4, r: -0.5, cor: 1, deita: true }, { x: 66.4, z: 1.8, r: 2.4, cor: 2 }, { x: 24.4, z: 77, r: 1.2, cor: 0 },
];
// mercado: bancas dos dois lados do corredor. r = 0 olha para o sul
export const BANCAS = [];
for (let k = 0; k < 6; k++) for (const s of [0, 1]) { const x = 38.2 + k * 3.75; if (!(s === 0 && k === 1)) BANCAS.push({ x, z: s ? 59 : 53, r: s ? S : 0, tipo: (k * 2 + s * 5) % 6 }); }
export const OBELISCOS = [[14.6, 17], [22.4, 17]];

// ---- Ocupação em meio quadradinho: 1 prédio, 2 miúdo ----
const F = 2, N = TAM * F;
export const ocup = new Uint8Array(N * N);
const marca = (r, v = 1) => { for (let j = Math.floor(r.z0 * F + 0.4); j < r.z1 * F - 0.4; j++) for (let i = Math.floor(r.x0 * F + 0.4); i < r.x1 * F - 0.4; i++) ocup[j * N + i] = v; };
const emVolta = (x, z, a, b = a) => ({ x0: x - a, x1: x + a, z0: z - b, z1: z + b });
[...casas, FERRARIA, TEMPLO, PALACIO, ESPELHO].forEach((r) => marca(r));
marca({ x0: 41.5, x1: 49.5, z0: 31, z1: 32.6 }); // calha das bicas
marca(emVolta(POCO.x, POCO.z, 1.5));
for (const b of BANCAS) marca(emVolta(b.x, b.z, 1.5, 1));
for (const [x, z] of OBELISCOS) marca(emVolta(x, z, 1));
for (const t of TENDAS) marca(emVolta(t.x, t.z, 2.4, 2));
for (const c of CAMELOS) marca(emVolta(c.x, c.z, Math.abs(Math.sin(c.r)) > 0.7 ? 1.3 : 0.8, Math.abs(Math.sin(c.r)) > 0.7 ? 0.8 : 1.3));

const rnd = sorteio(4119);
export const miudos = [];
const livreMiudo = (x, z, folga) => {
  for (let j = Math.floor((z - folga) * F); j <= (z + folga) * F; j++) for (let i = Math.floor((x - folga) * F); i <= (x + folga) * F; i++)
    if (i < 0 || j < 0 || i >= N || j >= N || ocup[j * N + i]) return false;
  return true;
};
const noBeco = (x, z) => BECOS.some((b) => x > b.x0 - 1.2 && x < b.x1 + 1.2 && z > b.z0 - 2 && z < b.z1 + 2);
const naBeira = (x, z) => { const b = borda(x - 0.5), c = borda(x + 0.5); return z > Math.min(b, c) - 0.6 && z < Math.max(b, c) + 1; };
export const solo = (x, z) => Math.abs(fora(x, z)) > 1.5 && !noBeco(x, z) && !(dentro(x, z) && naBeira(x, z));
function miudo(t, x, z, o = {}) { // cada um ocupa um quadradinho
  x = Math.floor(x) + 0.5; z = Math.floor(z) + 0.5;
  if (!livreMiudo(x, z, 0.4) || !solo(x, z) || PARADOS.some((m) => m.x + 0.5 === x && m.z + 0.5 === z)) return false;
  marca(emVolta(x, z, 0.5), 2);
  miudos.push({ t, x, z, r: rnd() * 6.28, v: rnd(), ...o });
  return true;
}
// largo: palmeiras em vaso dos lados do espelho, lampiões e bancos
for (const x of [31, 32, 51, 52]) for (const z of [34, 43]) miudo(x === 31 || x === 52 ? 'palmeira-vaso' : 'vaso', x, z, { v: x / 60 });
for (const x of [37, 42, 47]) miudo('palmeira-vaso', x, 34, { v: (x % 7) / 7, baixa: true });
for (const [x, z] of [[33, 36], [50, 36], [33, 40], [50, 40]]) miudo('lampiao', x, z, { r: 0 });
for (const [x, r] of [[36, S], [39, S], [46, S], [49, S]]) miudo('banco', x, 42, { r });
miudo('palmeira-vaso', 35, 50, {}); miudo('vaso', 34, 50);
// templo e palácio
for (const x of [12, 25]) for (const z of [15, 20]) miudo(z === 15 ? 'estandarte' : 'palmeira-vaso', x, z, { r: 0, cor: 1 });
for (const x of [53, 57, 63, 67]) miudo('palmeira-vaso', x, 15.5, { v: x / 90 });
for (const x of [55, 65]) miudo('estandarte', x, 16, { r: 0, cor: 0 });
// portões
for (const g of PORTOES) for (const s of [-1, 1]) {
  const deitado = g.x === 7 || g.x === 73, d = g.x === 7 || g.z === 7 ? 3 : -3;
  miudo('estandarte', g.x + (deitado ? d : s * 3.4), g.z + (deitado ? s * 3.4 : d), { r: deitado ? S / 2 : 0, cor: s > 0 ? 0 : 1 });
}
// mercado: uma coluna em cada ponta do corredor já é da cobertura; aqui só o que fica em volta
for (const [x, z] of [[36, 56], [59, 57]]) miudo('jarros', x, z);
// caravançará: cocho, feno, palmeiras do poço dos camelos
for (const [t, x, z] of [['cocho', 20, 61], ['feno', 21, 58], ['feno', 15, 62.6], ['palmeira', 10, 64], ['palmeira', 27, 69], ['palmeira', 18, 70], ['fardos', 24, 60], ['fardos', 16, 69], ['jarros', 10, 57], ['palmeira', 27, 65.6], ['fardos', 19, 68]]) miudo(t, x, z);
// jardins secos entre as casas
for (const [x, z] of [[20, 35], [26, 34.6], [11, 35], [25, 35], [68, 35.6 - 8], [49, 71], [46, 71], [70, 65], [70, 63], [52, 23.6], [35, 66], [28, 57], [64, 40], [57, 52]]) miudo('palmeira', x, z);
// lampiões ao longo das ruas
for (const [x, z] of [[27, 16], [34, 21], [45, 16], [50, 21], [59, 21], [69, 21], [9, 21], [19, 21], [28, 44], [21, 49], [24, 49], [28, 53], [34, 61], [29, 66], [34, 70], [57, 40], [64, 50], [59, 61], [46, 65], [64, 65], [14, 35], [60, 40]]) miudo('lampiao', x, z, { r: 0 });
const VAGAS = [[36, 13], [35, 0], [68, 34], [77, 34], [33, 65], [28, 78], [12, 44], [2, 44]].map(([x, z]) => ({ x, z })); // chão sem casa nem enfeite perto dos portões
for (const p of VAGAS) marca(emVolta(p.x + 0.5, p.z + 0.5, 0.5), 2);
export const portais = [ // chega: onde se nasce no mapa de fora. volta: onde nasce, na cidade, quem vem de lá
  { x: 38, z: 1, para: 'dunas', chega: { x: 40, z: 73 }, volta: { x: 38, z: 3 } }, { x: 78, z: 37, para: 'rochedos', chega: { x: 6, z: 40 }, volta: { x: 75, z: 37 } },
  { x: 31, z: 78, para: 'tumbas', chega: { x: 40, z: 6 }, volta: { x: 31, z: 75 } }, { x: 1, z: 46, para: 'piramides', chega: { x: 73, z: 40 }, volta: { x: 4, z: 46 } },
];
// o que sobrou: encostado nas casas, potes e fardos; no descampado, pedra e planta seca
const JUNTO = ['jarros', 'cestos', 'jarros', 'fardos', 'vaso', 'cestos', 'agave', 'jarros', 'caixas'];
for (let z = 1; z < TAM - 1; z++) for (let x = 1; x < TAM - 1; x++) {
  const cx = x + 0.5, cz = z + 0.5, b = beiraDaRua(cx, cz), q = rnd(), den = dentro(cx, cz);
  if (b < 0.35 || !livreMiudo(cx, cz, 0.45) || !solo(cx, cz)) continue;
  if (den) { if (!livreMiudo(cx, cz, 0.95) ? q < (cx < 28 && cz > 55 ? 0.14 : 0.33) : q < 0.05) miudo(JUNTO[Math.floor(rnd() * JUNTO.length)], cx, cz); }
  else if (b > 1.4 && livreMiudo(cx, cz, 1.4) && !portais.some((p) => Math.abs(cx - p.x) < 5 && Math.abs(cz - p.z - 3) < 4)) { if (q < 0.035) miudo('rocha', cx, cz); else if (q < 0.085) miudo('agave', cx, cz); else if (q < 0.1) miudo('cacto', cx, cz); else if (q < 0.113) miudo('palmeira', cx, cz); }
}
export const PIRAMIDES = [{ x: -9, z: 33, l: 11, r: 0.35, i: 0.1 }, { x: -13, z: 62, l: 8, r: 0.8, i: -0.12 }, { x: -6, z: 13, l: 6, r: 0.1, i: 0.14 }]; // pontas que saem da areia, no rumo da saída proibida
// deserto além da borda, só para olhar
export const longe = [];
for (let z = -MARGEM; z < TAM + MARGEM; z += 4.4) for (let x = -MARGEM; x < TAM + MARGEM; x += 4.4) {
  const cx = x + rnd() * 3.4, cz = z + rnd() * 3.4, p = pico(cx, cz), v = rnd();
  if (p < 1.6 || p > 20 || beiraDaRua(cx, cz) < 2.6 || PIRAMIDES.some((q) => Math.hypot(q.x - cx, q.z - cz) < q.l * 0.75 + 2.5)) continue;
  if (v < 0.1) longe.push({ t: 'mesa', x: cx, z: cz, r: rnd() * 6.28, v: rnd() }); else if (v < 0.24) longe.push({ t: 'rocha', x: cx, z: cz, r: rnd() * 6.28, v: rnd() }); else if (v < 0.3) longe.push({ t: 'palmeira', x: cx, z: cz, r: rnd() * 6.28, v: rnd() });
}

// ---- Onde pisa ----
const passa = new Uint8Array(TAM * TAM);
for (const p of VAGAS) marca(emVolta(p.x + 0.5, p.z + 0.5, 0.5), 0);
for (let z = 0; z < TAM; z++) for (let x = 0; x < TAM; x++) {
  const cx = x + 0.5, cz = z + 0.5, f = fora(cx, cz), rampa = BECOS.find((b) => cx > b.x0 && cx < b.x1 && cz > b.z0 && cz < b.z1);
  let ok = true, cheio = 0;
  for (let j = 0; j < F; j++) for (let i = 0; i < F; i++) { const o = ocup[(z * F + j) * N + x * F + i]; cheio += o === 2 ? 4 : o; }
  if (cheio >= 2) ok = false;
  if (Math.abs(f) < 1.35) ok = PORTOES.some((g) => (g.x === 7 || g.x === 73 ? Math.abs(cz - g.z) < MURO.vao && Math.abs(cx - g.x) < 2 : Math.abs(cx - g.x) < MURO.vao && Math.abs(cz - g.z) < 2));
  if (Math.abs(f) < 2.9 && PORTOES.some((g) => { const u = g.x === 7 || g.x === 73 ? cz - g.z : cx - g.x, v = g.x === 7 || g.x === 73 ? cx - g.x : cz - g.z; return Math.abs(v) < 2.3 && Math.abs(u) > MURO.vao && Math.abs(u) < 6.2; })) ok = false; // torres do portão
  for (const a of [7, 73]) for (const b of [7, 73]) if (Math.max(Math.abs(cx - a), Math.abs(cz - b)) < 2.6) ok = false; // torres dos cantos
  if (f < 0 && !rampa) {
    if (naBeira(cx, cz) || (Math.abs(cx - 24.5) < 0.6 && cz > 30 && cz < 34) || (Math.abs(cx - 52.5) < 0.6 && cz > 27 && cz < 31)) { if (!BECOS.some((b) => cx > b.x0 && cx < b.x1)) ok = false; } // paredão e peitoril
    if (BECOS.some((b) => (Math.abs(cx - b.x0 + 0.5) < 0.1 || Math.abs(cx - b.x1 - 0.5) < 0.1) && cz > b.z0 - 0.1 && cz < b.z1)) ok = false; // paredes da escada
  }
  passa[z * TAM + x] = ok ? 1 : 0;
}
export const inicio = { x: 41, z: 45 };
const livre = (x, z) => x >= 0 && z >= 0 && x < TAM && z < TAM && passa[z * TAM + x] === 1;
export function busca(x, z) { // em largura, 8 lados, sem cortar quina
  const d = new Int32Array(TAM * TAM).fill(-1), fila = [[x, z]];
  if (!livre(x, z)) return d;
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
{ // cantinho isolado vira bloqueado: tudo em que se pisa é alcançável
  const d = busca(inicio.x, inicio.z);
  for (let k = 0; k < d.length; k++) if (d[k] < 0) passa[k] = 0;
}
export const anda = (x, z) => livre(Math.floor(x), Math.floor(z));
export const area = (x, z) => (fora(x, z) < 1.6 ? 'segura' : 'risco');

export const pontos = [
  ['Largo do Espelho', 41, 45], ['Portão Norte', 38, 10], ['Portão Leste', 69, 37], ['Portão Sul', 31, 69], ['Portão Oeste', 10, 46],
  ['Pátio do Templo', 18, 18], ['Pátio do Palácio', 60, 18], ['Rua Alta', 45, 18], ['Beco dos Jarros', 15, 36], ['Escadaria dos Toldos', 38, 33], ['Beco dos Tapetes', 61, 31],
  ['Rua Baixa', 22, 46], ['Mercado Coberto', 43, 56], ['Fim do Mercado', 56, 56], ['Entrada do Mercado', 34, 56], ['Ferraria', 62, 43], ['Rua do Ferreiro', 62, 55],
  ['Poço Velho', 47, 64], ['Rua do Poço', 58, 63], ['Caravançará', 21, 63], ['Largo Leste', 51, 46], ['Estrada do Norte', 38, 3], ['Estrada do Leste', 76, 37], ['Estrada do Sul', 31, 76], ['Estrada do Oeste', 4, 46],
].map(([nome, x, z]) => {
  let m = null;
  for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (livre(x + i, z + j)) { const d = i * i + j * j; if (!m || d < m.d) m = { d, x: x + i, z: z + j }; }
  return { nome, x: m.x, z: m.z };
});
