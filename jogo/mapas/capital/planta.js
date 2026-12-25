// Planta da capital: só contas, sem three.js, para poder testar fora do navegador.
// Leste = +x, sul = +z, 1 unidade = 1 quadradinho.

export const TAM = 80;
export const MARGEM = 24; // paisagem que aparece além da borda, onde não se pisa
export const PRACA = { x: 42.5, z: 42.5, r: 10.5, fonte: 3 };
export const ALTO = { x0: 55, x1: 73, z0: 8, z1: 25, h: 2.4 }; // terraço do castelo
export const ESCADA = { x0: 60, x1: 66, z0: 26, z1: 31 };
export const AGUA = -0.6;
export const PONTES = [
  { nome: 'Ponte do Moinho', z: 23.5, l: 5 },
  { nome: 'Ponte Grande', z: 46.5, l: 5 },
  { nome: 'Ponte dos Barqueiros', z: 63.5, l: 3 },
];

export function sorteio(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function sal(x, z) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
export function ruido(x, z) {
  const i = Math.floor(x), j = Math.floor(z);
  let u = x - i, v = z - j;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return (sal(i, j) * (1 - u) + sal(i + 1, j) * u) * (1 - v) + (sal(i, j + 1) * (1 - u) + sal(i + 1, j + 1) * u) * v;
}

export const canalX = (z) => 21.5 + 1.7 * Math.sin((z - 8) / 10.5) - 0.02 * (z - 40);

export function suave(pontos) { // Catmull-Rom, um ponto a cada ~1 unidade
  const s = [];
  for (let i = 0; i < pontos.length - 1; i++) {
    const a = pontos[Math.max(0, i - 1)], b = pontos[i], c = pontos[i + 1], d = pontos[Math.min(pontos.length - 1, i + 2)];
    const n = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1])));
    for (let k = 0; k < n; k++) {
      const t = k / n, f = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t);
      s.push([f(0), f(1)]);
    }
  }
  s.push(pontos[pontos.length - 1]);
  return s;
}

export const RUAS = [
  { id: 'norte', l: 5, p: [[38, -24], [38, 0], [38, 9], [40, 20], [42.5, 34]] },
  { id: 'sul', l: 5, p: [[29, 104], [31, 80], [31, 71], [33, 63], [38.5, 56], [42.5, 50]] },
  { id: 'leste', l: 5, p: [[104, 34], [80, 37], [71, 37], [61, 38], [50, 42]] },
  { id: 'oeste', l: 5, p: [[-24, 50], [0, 47], [8, 46.5], [17, 46.5], [27, 46.5], [35, 43.5]] },
  { id: 'castelo', l: 5, p: [[63, 31], [63, 38]] },
  { id: 'patio', l: 5, p: [[63, 26], [63, 19]] },
  { id: 'feira', l: 5.5, p: [[61, 39], [60.5, 46], [57, 53], [50.5, 58.5], [43, 61], [33, 62.5]] },
  { id: 'igreja', l: 4, p: [[36, 36], [32.5, 30], [28, 24.5], [21, 23.5], [15, 23.5]] },
  { id: 'margem', l: 2.8, p: [23.5, 29, 34, 40, 46.5, 52, 58, 63.5].map((z) => [canalX(z) - 5.3, z]) },
  { id: 'barqueiros', l: 3.4, p: [[13.5, 63.5], [21, 63.5], [32, 63]] },
  { id: 'artesaos', l: 3.4, p: [[40, 15], [47, 15.5], [50.5, 21], [50, 29], [47, 36]] },
].map((r) => ({ ...r, s: suave(r.p) }));

export function distSeg(x, z, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  let t = ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1);
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
}
// Distância até a beira da rua mais próxima (negativo = em cima da rua).
export function beiraDaRua(x, z) {
  let m = Math.min(Math.hypot(x - PRACA.x, z - PRACA.z) - PRACA.r, Math.hypot(x - 31.5, z - 29.5) - 4);
  for (const r of RUAS) for (let i = 0; i < r.s.length - 1; i++) {
    const a = r.s[i], b = r.s[i + 1];
    const w = r.l / 2 + m;
    if (x < Math.min(a[0], b[0]) - w || x > Math.max(a[0], b[0]) + w || z < Math.min(a[1], b[1]) - w || z > Math.max(a[1], b[1]) + w) continue;
    m = Math.min(m, distSeg(x, z, a, b) - r.l / 2);
  }
  return m;
}

// ---- Muralha: seis cantos, portões fora do meio ----
const CANTOS = [[17, 7], [73, 7], [73, 60], [60, 73], [7, 73], [7, 17]];
const PORTOES = [
  { nome: 'Portão Norte', x: 38, z: 7, lado: 0 },
  { nome: 'Portão Leste', x: 73, z: 37, lado: 1 },
  { nome: 'Portão Sul', x: 31, z: 73, lado: 3 },
  { nome: 'Portão Oeste', x: 7, z: 46.5, lado: 4 },
];
export const MURO = { cantos: CANTOS, portoes: PORTOES, vao: 2.15 };
export function distMuro(x, z) {
  let m = 99;
  for (let i = 0; i < 6; i++) m = Math.min(m, distSeg(x, z, CANTOS[i], CANTOS[(i + 1) % 6]));
  return m;
}
export function dentro(x, z) {
  let c = false;
  for (let i = 0, j = 5; i < 6; j = i++) {
    const a = CANTOS[i], b = CANTOS[j];
    if ((a[1] > z) !== (b[1] > z) && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
}

// ---- Alturas ----
const pico = (x, z) => Math.max(0, -x, x - TAM, -z, z - TAM);
export function relevo(x, z) { // chão de terra, sem pontes nem escada
  if (x >= ALTO.x0 && x < ALTO.x1 && z >= ALTO.z0 && z <= ALTO.z1) return ALTO.h;
  const d = Math.abs(x - canalX(z));
  if (d < 2.95) return -1.6;
  if (dentro(x, z) || distMuro(x, z) < 2.5) return 0;
  const longe = Math.min(1, Math.max(0, Math.min(beiraDaRua(x, z), distMuro(x, z) - 2, d - 3.2)) / 3);
  const morro = pico(x, z);
  return longe * (0.55 * ruido(x / 5, z / 5) + Math.min(6, morro * 0.33) * (0.5 + ruido(x / 9 + 7, z / 9)));
}
export const arcoPonte = (d) => 0.95 * (1 - (d / 4.6) ** 2);
export function altura(x, z) {
  for (const p of PONTES) {
    const d = Math.abs(x - canalX(p.z));
    if (d < 4.6 && Math.abs(z - p.z) <= p.l / 2 + 0.5) return arcoPonte(d);
  }
  if (x >= ESCADA.x0 && x <= ESCADA.x1 && z > ALTO.z1 && z < ESCADA.z1)
    return ALTO.h * Math.min(1, (ESCADA.z1 - z) / (ESCADA.z1 - ESCADA.z0));
  const dc = Math.abs(x - canalX(z));
  if (dc > 2 && dc < 4.2 && dentro(x, z)) return 0.06; // cais
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j;
  // mesma divisão de triângulos da malha do chão
  const a = relevo(i, j), b = relevo(i + 1, j), c = relevo(i, j + 1), e = relevo(i + 1, j + 1);
  return u + v <= 1 ? a + (b - a) * u + (c - a) * v : e + (c - e) * (1 - u) + (b - e) * (1 - v);
}

// ---- Peças ---- meia largura (x), fundo (-z) e frente (+z) de cada modelo, em escala 1
export const MODELOS = {
  home_A: { hx: 0.4, f: 0.47, t: 0.39 }, home_B: { hx: 0.44, f: 0.54, t: 0.56 },
  church: { hx: 0.51, f: 0.56, t: 0.6 }, tavern: { hx: 0.59, f: 0.7, t: 0.63 },
  market: { hx: 0.9, f: 0.71, t: 0.6 }, castle: { hx: 0.99, f: 1.13, t: 1.13 },
  barracks: { hx: 0.72, f: 0.72, t: 0.85 }, blacksmith: { hx: 0.66, f: 0.56, t: 0.69 },
  tower_A: { hx: 0.48, f: 0.53, t: 0.58 }, tower_B: { hx: 0.48, f: 0.53, t: 0.58 },
  well: { hx: 0.34, f: 0.38, t: 0.38 }, watermill: { hx: 0.53, f: 0.37, t: 0.87 },
  windmill: { hx: 0.57, f: 0.38, t: 0.42 }, barraca: { hx: 1.35, f: 0.75, t: 0.75 },
};

const F = 2; // ocupação em meio quadradinho
const N = TAM * F;
export const ocup = new Uint8Array(N * N); // 1 prédio, 2 miúdo
const caixa = (it, folga = 0) => {
  const m = MODELOS[it.m], c = Math.cos(it.r), s = Math.sin(it.r);
  return { c, s, x0: -m.hx * it.e - folga, x1: m.hx * it.e + folga, z0: -m.f * it.e - folga, z1: m.t * it.e + folga };
};
function varre(it, folga, faz) {
  const b = caixa(it, folga), R = Math.max(-b.x0, b.x1, -b.z0, b.z1) * 1.5;
  for (let j = Math.floor((it.z - R) * F); j <= (it.z + R) * F; j++) for (let i = Math.floor((it.x - R) * F); i <= (it.x + R) * F; i++) {
    const dx = (i + 0.5) / F - it.x, dz = (j + 0.5) / F - it.z;
    const u = dx * b.c - dz * b.s, v = dx * b.s + dz * b.c;
    if (u >= b.x0 && u <= b.x1 && v >= b.z0 && v <= b.z1 && faz(i, j) === false) return false;
  }
  return true;
}
const noAlto = (x, z) => dentro(x, z) && x >= ALTO.x0 - 1 && z <= ALTO.z1 + 1;
function cabe(it, rua = 0.15) {
  return varre(it, 0.12, (i, j) => {
    if (i < 0 || j < 0 || i >= N || j >= N || ocup[j * N + i]) return false;
    const x = (i + 0.5) / F, z = (j + 0.5) / F;
    if (noAlto(x, z) || (x > ESCADA.x0 - 1.5 && x < ESCADA.x1 + 1.5 && z < ESCADA.z1 + 1)) return false;
    if (!dentro(x, z) || distMuro(x, z) < 1.25 || Math.abs(x - canalX(z)) < 4.1) return false;
    return beiraDaRua(x, z) > rua;
  });
}
export const itens = [];
function poe(it, marca = 1) {
  varre(it, 0, (i, j) => { if (i >= 0 && j >= 0 && i < N && j < N) ocup[j * N + i] = marca; });
  itens.push(it);
  return it;
}

const rnd = sorteio(2207);
const S = Math.PI;
// marcos da cidade: r = giro; 0 olha para o sul
poe({ m: 'castle', x: 63.5, z: 14, r: 0, e: 4, cor: 0 });
poe({ m: 'church', x: 31.3, z: 20.2, r: 0, e: 5.6, cor: 0 });
poe({ m: 'tavern', x: 31.2, z: 52.6, r: 2.25, e: 5, cor: 1 });
poe({ m: 'blacksmith', x: 67.6, z: 43.8, r: S, e: 4.6, cor: 5 });
poe({ m: 'barracks', x: 69, z: 29.9, r: 0, e: 3.9, cor: 0 });
poe({ m: 'watermill', x: canalX(33) + 5.1, z: 33, r: 0, e: 4.6, cor: 3 });
poe({ m: 'windmill', x: 60.8, z: 63.2, r: -S * 0.75, e: 6, cor: 1 });
poe({ m: 'market', x: 44.2, z: 67.2, r: S * 0.98, e: 4.2, cor: 4 });
poe({ m: 'well', x: 54.4, z: 31.4, r: 0.4, e: 3.4, cor: 1 });
poe({ m: 'well', x: 26.2, z: 57.8, r: 0.9, e: 3.4, cor: 3 });
poe({ m: 'well', x: 49.5, z: 48.6 + 3.6, r: 2.2, e: 0.01, cor: 0 }, 0); itens.pop();

// feira em curva: barracas dos dois lados da rua
export const TOLDOS = 6;
{
  const f = RUAS.find((r) => r.id === 'feira');
  for (const lado of [1, -1]) {
    let anda = 0;
    for (let i = 4; i < f.s.length - 9; i++) {
      const a = f.s[i], b = f.s[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      anda += l;
      if (anda < 3.35) continue;
      const tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l, nx = -tz * lado, nz = tx * lado;
      const it = { m: 'barraca', x: a[0] + nx * (f.l / 2 + 0.55), z: a[1] + nz * (f.l / 2 + 0.55), r: Math.atan2(-nx, -nz), e: 1, cor: itens.length % TOLDOS };
      if (cabe(it, -0.5)) { poe(it); anda = 0; }
    }
  }
}

// casas coladas nas ruas
const CORES = { norte: [1, 4, 0], sul: [4, 1, 2], leste: [0, 1, 4], oeste: [3, 1, 4], castelo: [0], feira: [1, 3, 4, 0], igreja: [0, 4], margem: [3, 1, 0], barqueiros: [3, 1, 4], artesaos: [4, 1, 5] };
function casas(id, recuo, passo = 0.5) {
  const r = RUAS.find((q) => q.id === id);
  for (const lado of [1, -1]) for (let i = 0; i < r.s.length - 1; i++) for (let k = 0; k < 1; k += passo) {
    const a = r.s[i], b = r.s[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k;
    const nx = (-(b[1] - a[1]) / l) * lado, nz = ((b[0] - a[0]) / l) * lado;
    const m = rnd() < 0.5 ? 'home_A' : 'home_B', e = m === 'home_A' ? 5.7 + rnd() * 0.5 : 4.8 + rnd() * 0.5;
    for (const tenta of [m, m === 'home_A' ? 'home_B' : 'home_A']) {
      const ee = tenta === m ? e : tenta === 'home_A' ? 5.6 : 4.8;
      const d = r.l / 2 + 0.3 + recuo + MODELOS[tenta].t * ee;
      const it = { m: tenta, x: x + nx * d, z: z + nz * d, r: Math.atan2(-nx, -nz), e: ee, cor: CORES[id][itens.length % CORES[id].length] };
      if (cabe(it)) { poe(it); break; }
    }
  }
}
for (const id of ['norte', 'sul', 'leste', 'oeste', 'artesaos', 'margem', 'igreja', 'barqueiros']) casas(id, 0);
casas('feira', 1.9);
for (let a = 0; a < 6.28; a += 0.05) { // em volta da praça
  const m = MODELOS.home_B, d = PRACA.r + 0.4 + m.t * 5;
  const it = { m: 'home_B', x: PRACA.x + Math.sin(a) * d, z: PRACA.z + Math.cos(a) * d, r: a + S, e: 5, cor: [1, 0, 4][Math.floor(rnd() * 3)] };
  if (cabe(it)) poe(it);
}

// segunda fileira: casas de quintal, viradas para a rua mais próxima
for (let t = 0, postas = 0; t < 6000 && postas < 24; t++) {
  const x = 9 + rnd() * 62, z = 9 + rnd() * 62, b = beiraDaRua(x, z);
  if (b < 2.4 || b > 9) continue;
  const g = Math.atan2(beiraDaRua(x - 0.3, z) - beiraDaRua(x + 0.3, z), beiraDaRua(x, z - 0.3) - beiraDaRua(x, z + 0.3));
  const m = rnd() < 0.6 ? 'home_A' : 'home_B';
  const it = { m, x, z, r: g, e: m === 'home_A' ? 5.7 : 4.9, cor: [1, 0, 3, 4, 2][postas % 5] };
  if (cabe(it)) { poe(it); postas++; }
}

// ---- Miúdos: cada um ocupa um quadradinho ----
export const miudos = [];
const livreMiudo = (x, z, folga) => {
  for (let j = Math.floor((z - folga) * F); j <= (z + folga) * F; j++) for (let i = Math.floor((x - folga) * F); i <= (x + folga) * F; i++)
    if (i < 0 || j < 0 || i >= N || j >= N || ocup[j * N + i]) return false;
  return true;
};
const solo = (x, z) => Math.abs(x - canalX(z)) > 4 && distMuro(x, z) > 1.5 && !(noAlto(x, z) && (x < ALTO.x0 + 1.2 || z > ALTO.z1 - 1.2)) && !(x > 59 && x < 67 && z > 24 && z < 32);
function miudo(t, x, z, o = {}) {
  x = Math.floor(x) + 0.5; z = Math.floor(z) + 0.5;
  if (!livreMiudo(x, z, 0.4) || !solo(x, z)) return false;
  const i = Math.floor(x) * F, j = Math.floor(z) * F;
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) ocup[(j + b) * N + i + a] = 2;
  miudos.push({ t, x, z, r: rnd() * 6.28, v: rnd(), ...o });
  return true;
}
// praça: canteiros, bancos e postes em anéis, deixando as avenidas livres
for (let k = 0; k < 16; k++) {
  const a = (k / 16) * 2 * S + 0.2, x = PRACA.x + Math.sin(a) * 9.4, z = PRACA.z + Math.cos(a) * 9.4;
  let avenida = false;
  for (const r of RUAS) for (let i = 0; i < r.s.length - 1; i++) if (distSeg(x, z, r.s[i], r.s[i + 1]) < r.l / 2 + 0.1) avenida = true;
  if (!avenida) miudo(['poste', 'canteiro', 'banco', 'canteiro'][k % 4], x, z, { r: a + S });
}
for (const [dx, dz] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) for (const [a, b] of [[0, 0], [Math.sign(dx), 0], [0, Math.sign(dz)]])
  miudo(a || b ? 'canteiro' : 'arvoreta', PRACA.x + dx * 0.98 + a, PRACA.z + dz * 0.98 + b, { r: 0 });
// pátio do castelo
for (const z of [20, 22, 24]) for (const x of [58, 68]) miudo(z === 22 ? 'estandarte' : 'topiaria', x, z, { r: 0 });
for (let x = 56; x < 72; x += 1) if (Math.abs(x - 63) > 6) { miudo('canteiro', x, 22.5, { r: 0 }); if (x % 4 === 0) miudo('arvore', x, 10, {}); }
miudo('arvore', 57, 17); miudo('arvore', 70, 17); miudo('arvore', 57, 12); miudo('arvore', 70, 13);
// postes e bandeiras ao longo das ruas
for (const r of RUAS) {
  if (r.id === 'patio' || r.id === 'castelo') continue;
  let c = 0;
  for (let i = 3; i < r.s.length - 2; i += 4) {
    const a = r.s[i], b = r.s[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), lado = c++ % 2 ? 1 : -1;
    const x = a[0] - ((b[1] - a[1]) / l) * lado * (r.l / 2 + 0.35), z = a[1] + ((b[0] - a[0]) / l) * lado * (r.l / 2 + 0.35);
    if (x > 1 && z > 1 && x < 79 && z < 79 && beiraDaRua(x, z) > 0) miudo(dentro(x, z) && c % 3 === 0 ? 'estandarte' : 'poste', x, z, { r: Math.atan2(b[0] - a[0], b[1] - a[1]) });
  }
}
for (const g of PORTOES) for (const s of [-1, 1]) {
  const eixoX = g.lado === 0 || g.lado === 3, d = g.lado === 0 || g.lado === 4 ? 2.5 : -2.5;
  miudo('estandarte', g.x + (eixoX ? s * 3.8 : d), g.z + (eixoX ? d : s * 3.8), { r: eixoX ? 0 : S / 2 });
}
// quintais e jardins: percorre tudo que sobrou
const JUNTO = ['barril', 'caixote', 'caixas', 'canteiro', 'canteiro', 'arbusto', 'lenha', 'sacos', 'balde', 'canteiro', 'arbusto'];
for (let z = 1; z < TAM - 1; z++) for (let x = 1; x < TAM - 1; x++) {
  const cx = x + 0.5, cz = z + 0.5, den = dentro(cx, cz), b = beiraDaRua(cx, cz);
  if (b < 0.45 || !livreMiudo(cx, cz, 0.45) || !solo(cx, cz)) continue;
  const aberto = livreMiudo(cx, cz, 1.4), mata = ruido(cx / 6 + 3, cz / 6);
  const q = rnd();
  if (den) {
    if (noAlto(cx, cz)) { if (q < 0.1) miudo('arbusto', cx, cz); continue; }
    if (aberto && b > 1.3 && q < 0.34) miudo('arvore', cx, cz);
    else if (!livreMiudo(cx, cz, 0.95) && q < 0.36) miudo(JUNTO[Math.floor(rnd() * JUNTO.length)], cx, cz);
    else if (q < 0.1) miudo(rnd() < 0.7 ? 'arbusto' : 'pedra', cx, cz);
  } else if (b > 1.2 && aberto && q < (mata > 0.55 ? 0.34 : 0.06)) miudo('arvore', cx, cz);
  else if (q > 0.97) miudo(rnd() < 0.5 ? 'pedra' : 'arbusto', cx, cz);
}
// mata além da borda, só para olhar
export const mata = [];
for (let z = -MARGEM; z < TAM + MARGEM; z += 2.6) for (let x = -MARGEM; x < TAM + MARGEM; x += 2.6) {
  const cx = x + rnd() * 2, cz = z + rnd() * 2, p = pico(cx, cz);
  if (p < 0.8 || p > 17 || beiraDaRua(cx, cz) < 1.6 || Math.abs(cx - canalX(cz)) < 4.5) continue;
  if (rnd() < 0.2 + 0.018 * p) mata.push({ x: cx, z: cz, r: rnd() * 6.28, v: rnd() });
}

// ---- Onde pisa ----
const passa = new Uint8Array(TAM * TAM);
const naTorre = [];
for (const c of CANTOS) naTorre.push([c[0], c[1], 2.6]);
for (const g of PORTOES) for (const s of [-5.6, 5.6]) naTorre.push(g.lado === 0 || g.lado === 3 ? [g.x + s, g.z, 2] : [g.x, g.z + s, 2]);
export const TORRES = naTorre.map((t) => ({ x: t[0], z: t[1], canto: t[2] > 2.1 }));
for (let z = 0; z < TAM; z++) for (let x = 0; x < TAM; x++) {
  const cx = x + 0.5, cz = z + 0.5;
  let ok = true;
  let cheio = 0;
  for (let j = 0; j < F; j++) for (let i = 0; i < F; i++) { const o = ocup[(z * F + j) * N + x * F + i]; if (o === 1) cheio++; else if (o === 2) cheio += 4; }
  if (cheio >= 2) ok = false;
  if (Math.hypot(cx - PRACA.x, cz - PRACA.z) < PRACA.fonte + 0.35) ok = false;
  if (Math.abs(cx - canalX(cz)) < (dentro(cx, cz) ? 3 : 4)) ok = PONTES.some((p) => Math.abs(cz - p.z) <= p.l / 2);
  if (PONTES.some((p) => Math.abs(cx - canalX(p.z)) < 4 && Math.abs(Math.abs(cz - p.z) - p.l / 2 - 0.5) < 0.1)) ok = false; // parapeito
  if (distMuro(cx, cz) < 1.35 && !PORTOES.some((g) => (g.lado % 2 === 0 && g.lado !== 4 || g.lado === 3 ? Math.abs(cx - g.x) < MURO.vao && Math.abs(cz - g.z) < 2 : Math.abs(cz - g.z) < MURO.vao && Math.abs(cx - g.x) < 2))) ok = false;
  for (const t of naTorre) if (Math.hypot(cx - t[0], cz - t[1]) < t[2]) ok = false;
  const borda = dentro(cx, cz) && ((cx > ALTO.x0 - 1.01 && cx < ALTO.x0 + 0.2 && cz < ALTO.z1 + 1) || (cz > ALTO.z1 && cz < ALTO.z1 + 1 && cx > ALTO.x0 - 1));
  const naEscada = cx > ESCADA.x0 && cx < ESCADA.x1;
  if (borda && !naEscada) ok = false;
  if (cz > ALTO.z1 && cz < ESCADA.z1 && (Math.abs(cx - ESCADA.x0 + 0.5) < 0.1 || Math.abs(cx - ESCADA.x1 - 0.5) < 0.1)) ok = false;
  passa[z * TAM + x] = ok ? 1 : 0;
}
export const inicio = { x: 42, z: 48 };
const livre = (x, z) => x >= 0 && z >= 0 && x < TAM && z < TAM && passa[z * TAM + x] === 1;
// Busca em largura, 8 lados, sem cortar quina.
export function busca(x, z) {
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
// Placas de aviso, uma por dentro e outra por fora de cada portão. Cada uma ocupa o seu quadradinho.
export const PLACAS = [['serra', 40, 11], ['serra', 36, 0], ['costa', 67, 35], ['costa', 76, 35], ['campo', 32, 64], ['campo', 28, 78], ['mata', 13, 44], ['mata', 3, 44]].map(([id, x, z]) => ({ id, x, z }));
for (const p of PLACAS) passa[p.z * TAM + p.x] = 0;
{ // cantinho isolado vira bloqueado: tudo em que se pisa é alcançável
  const d = busca(inicio.x, inicio.z);
  for (let k = 0; k < d.length; k++) if (d[k] < 0) passa[k] = 0;
}
export const anda = (x, z) => livre(Math.floor(x), Math.floor(z));
export const area = (x, z) => (dentro(x, z) || distMuro(x, z) < 1.6 ? 'segura' : 'risco');

const alvos = [
  ['Praça da Fonte', 42, 47], ['Portão Norte', 38, 9], ['Portão Sul', 31, 70], ['Portão Leste', 70, 37], ['Portão Oeste', 10, 46],
  ['Ponte do Moinho', Math.floor(canalX(23.5)), 23], ['Ponte Grande', Math.floor(canalX(46.5)), 46], ['Ponte dos Barqueiros', Math.floor(canalX(63.5)), 63],
  ['Feira', 57, 52], ['Fim da Feira', 45, 60], ['Largo da Igreja', 31, 28], ['Pátio do Castelo', 63, 21], ['Escadaria do Castelo', 63, 33],
  ['Taverna', 34, 49], ['Ferreiro', 67, 39], ['Quartel', 69, 35], ['Moinho de Vento', 57, 59], ['Rua dos Artesãos', 50, 24],
  ['Beira do Canal', 13, 34], ['Praça Leste', 49, 40], ['Estrada do Sul', 31, 77], ['Estrada do Norte', 38, 3],
];
export const pontos = alvos.map(([nome, x, z]) => {
  let m = null;
  for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) if (livre(x + i, z + j)) {
    const d = i * i + j * j;
    if (!m || d < m.d) m = { d, x: x + i, z: z + j };
  }
  return { nome, x: m.x, z: m.z };
});

// Portais, um do lado de fora de cada portão. chega: onde se nasce no campo. volta: onde nasce, na cidade, quem vem de lá.
export const portais = [
  { x: 31, z: 78, para: 'campo', chega: { x: 40, z: 6 }, volta: { x: 31, z: 75 } }, { x: 78, z: 37, para: 'costa', chega: { x: 6, z: 40 }, volta: { x: 75, z: 37 } },
  { x: 1, z: 46, para: 'mata', chega: { x: 73, z: 40 }, volta: { x: 4, z: 46 } }, { x: 38, z: 1, para: 'serra', chega: { x: 40, z: 73 }, volta: { x: 38, z: 3 } },
];
