// Planta de Cinzal: só contas, sem three.js, para poder testar fora do navegador.
// Leste = +x, sul = +z, 1 unidade = 1 quadradinho. Três blocos de rocha separados por dois canais de lava e ligados por seis pontes de metal.
import { sorteio, ruido, suave, distSeg } from '../capital/planta.js';
import { PARADOS } from './moradores.js';
export { sorteio, ruido };

export const TAM = 80;
export const MARGEM = 24; // terra de cinza que aparece além da borda, onde não se pisa
export const MURO = { a: 7, b: 73, vao: 2.15 };
export const LAVA = -0.85; // nível da lava
export const LARGURA = 1.7; // meia largura da lava; a mureta fica entre isto e BEIRA
export const BEIRA = 3.05; // daqui para dentro não se pisa
export const CANAIS = [ // nascem nas cascatas do paredão e saem por baixo da muralha
  [[50, 12], [49, 17], [45, 25], [37, 32], [27, 37], [21, 45], [19, 54], [15.5, 64], [14, 74], [10, 88], [5, 106]],
  [[63, 12], [62.4, 18], [59, 28], [57, 37], [53.5, 46], [54, 56], [52.4, 66], [50, 74], [51, 90], [55, 106]],
].map((p) => suave(p));
export function distCanal(x, z) {
  let m = 99;
  for (const s of CANAIS) for (let i = 0; i < s.length - 1; i++) m = Math.min(m, distSeg(x, z, s[i], s[i + 1]));
  return m;
}
export const PAREDAO = { x0: 45, x1: 71, z: 12.6 }; // rocha do fundo, de onde a lava cai
const ponte = (nome, canal, z) => { // atravessa o canal bem de frente
  const s = CANAIS[canal]; let k = 1; while (s[k][1] < z) k++;
  const [a, b] = [s[k - 1], s[k]], t = (z - a[1]) / (b[1] - a[1]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l;
  return { nome, x: a[0] + (b[0] - a[0]) * t, z, nx, nz, l: 4.3, w: 2 };
};
export const PONTES = [ponte('Ponte de Cima', 0, 18.5), ponte('Ponte do Norte', 0, 29), ponte('Ponte do Oeste', 0, 46.5), ponte('Ponte da Cascata', 1, 20), ponte('Ponte do Leste', 1, 37), ponte('Ponte da Forja', 1, 57)];
const [pc, pn, po, pk, pl, pf] = PONTES, passa2 = (p, s = 1) => [[p.x - s * p.nx * 4.6, p.z - s * p.nz * 4.6], [p.x + s * p.nx * 4.6, p.z + s * p.nz * 4.6]];

export const LARGO = [[35.5, 40.5], [43, 37.5], [49.5, 41], [49, 49], [42.5, 52.5], [36, 49.5]]; // chão da praça, em seis lados tortos
export const BRASEIRO = { x: 42.5, z: 43.5, l: 3.4 };
export const FORJA = { x: 65, z: 48.5, w: 11, d: 10 };
export const ALTAR = { x: 19, z: 17, l: 9 };
export const QUARTEL = { x: 67.4, z: 26, w: 7, d: 7.6 };
export const PATIOS = [{ x0: 58, x1: 71, z0: 54, z1: 61 }, { x0: 13, x1: 25, z0: 22, z1: 26 }];
export const RUAS = [
  { id: 'norte', l: 5, p: [[34, -24], [37, -10], [38, 0], [38, 9], [37, 18], ...passa2(pn), [43, 39]] },
  { id: 'sul', l: 5, p: [[28, 104], [30, 90], [31, 78], [31, 70], [33, 62], [38, 52]] },
  { id: 'leste', l: 5, p: [[47, 43], ...passa2(pl), [68, 37], [78, 37], [90, 36], [104, 33]] },
  { id: 'oeste', l: 5, p: [[-24, 50], [-10, 48], [0, 46.5], [9, 46.5], ...passa2(po), [30, 47], [37, 45.5]] },
  { id: 'cima', l: 4, p: [[37, 16], ...passa2(pc), ...passa2(pk), [66.5, 24.5 - 3], [62.6, 28], [63, 36]] },
  { id: 'altar', l: 4, p: [[37, 18], [30, 23], [20, 24], [12.5, 31], [12, 45]] },
  { id: 'fornalha', l: 3.6, p: [[63, 38], [58.6, 44], [58.4, 52], [61, 57]] },
  { id: 'carvao', l: 5, p: [[33, 62], [41, 61], ...passa2(pf), [66, 58]] },
  { id: 'chamines', l: 3.6, p: [[32.5, 64], [26, 60], [24.5, 53], [28, 47]] },
  { id: 'fundos', l: 3.4, p: [[35, 62], [38.6, 65.6], [47, 65.8]] },
  { id: 'poente', l: 3.4, p: [[11.6, 47], [12.6, 56]] },
  { id: 'nascente', l: 3, p: [[62, 59], [61.4, 64.4], [69, 64.6]] },
  { id: 'meio', l: 3.6, p: [[53, 21], [52, 30], [46.5, 39]] },
].map((r) => ({ ...r, s: suave(r.p) }));

function poligono(x, z, p) { // distância até a borda, negativa por dentro
  let c = false, m = 99;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; m = Math.min(m, distSeg(x, z, a, b)); if ((a[1] > z) !== (b[1] > z) && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c; }
  return c ? -m : m;
}
export function beiraDaRua(x, z) { // negativo = em cima da calçada
  let m = poligono(x, z, LARGO);
  for (const r of PATIOS) m = Math.min(m, Math.max(r.x0 - x, x - r.x1, r.z0 - z, z - r.z1));
  for (const r of RUAS) for (let i = 0; i < r.s.length - 1; i++) {
    const a = r.s[i], b = r.s[i + 1], w = r.l / 2 + m;
    if (x < Math.min(a[0], b[0]) - w || x > Math.max(a[0], b[0]) + w || z < Math.min(a[1], b[1]) - w || z > Math.max(a[1], b[1]) + w) continue;
    m = Math.min(m, distSeg(x, z, a, b) - r.l / 2);
  }
  return m;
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
export function relevo(x, z) { // chão sem as pontes
  const d = distCanal(x, z);
  if (d < 2.5 && z > 11) return -3;
  if (fora(x, z) < 1.6) return 0;
  const longe = s01(Math.min(beiraDaRua(x, z) - 0.4, fora(x, z) - 1.6, z > 11 ? d - 3.4 : 9) / 5), p = pico(x, z);
  return longe * (0.9 * ruido(x / 6, z / 6) + 0.35 * ruido(x / 2.3 + 9, z / 2.3) + Math.min(5, p * 0.3) * (0.3 + ruido(x / 9 + 7, z / 9)));
}
export const naPonte = (p, x, z) => { const dx = x - p.x, dz = z - p.z; return [dx * p.nx + dz * p.nz, dz * p.nx - dx * p.nz]; }; // ao longo e de lado
export const arco = (p, u) => 0.12 + 0.5 * (1 - (u / p.l) ** 2);
export function altura(x, z) {
  for (const p of PONTES) { const [u, v] = naPonte(p, x, z); if (Math.abs(u) < p.l && Math.abs(v) <= p.w + 0.3) return arco(p, u); }
  if (z > 5 && z < 75 && distCanal(x, z) < 4) return 0.06; // beirada de pedra
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j; // mesma divisão de triângulos da malha do chão
  const a = relevo(i, j), b = relevo(i + 1, j), c = relevo(i, j + 1), e = relevo(i + 1, j + 1);
  return u + v <= 1 ? a + (b - a) * u + (c - a) * v : e + (c - e) * (1 - u) + (b - e) * (1 - v);
}

// ---- Ocupação em meio quadradinho: 1 prédio, 2 miúdo, 3 reservado ----
const F = 2, N = TAM * F, S = Math.PI;
export const ocup = new Uint8Array(N * N);
function varre({ x, z, w, d, r = 0 }, folga, faz) {
  const c = Math.cos(r), s = Math.sin(r), a = w / 2 + folga, b = d / 2 + folga, R = Math.hypot(a, b);
  for (let j = Math.floor((z - R) * F); j <= (z + R) * F; j++) for (let i = Math.floor((x - R) * F); i <= (x + R) * F; i++) {
    const dx = (i + 0.5) / F - x, dz = (j + 0.5) / F - z;
    if (Math.abs(dx * c - dz * s) <= a && Math.abs(dx * s + dz * c) <= b && faz(i, j) === false) return false;
  }
  return true;
}
const marca = (it, v = 1) => varre(it, 0, (i, j) => { if (i >= 0 && j >= 0 && i < N && j < N) ocup[j * N + i] = v; });
export const PLACAS = [['fuligem', 40, 12], ['fuligem', 35, 0], ['fumarolas', 68, 34], ['fumarolas', 77, 34], ['brasa', 34, 65], ['brasa', 28, 78], ['cratera', 14, 43], ['cratera', 2, 44]].map(([id, x, z]) => ({ id, x, z }));
export const portais = [ // chega: onde se nasce no mapa de fora. volta: onde nasce, na cidade, quem vem de lá
  { x: 38, z: 1, para: 'fuligem', chega: { x: 40, z: 73 }, volta: { x: 38, z: 3 } }, { x: 78, z: 37, para: 'fumarolas', chega: { x: 6, z: 40 }, volta: { x: 75, z: 37 } },
  { x: 31, z: 78, para: 'brasa', chega: { x: 40, z: 6 }, volta: { x: 31, z: 75 } }, { x: 1, z: 46, para: 'cratera', chega: { x: 73, z: 40 }, volta: { x: 4, z: 46 } },
];
const reserva = (x, z, l) => marca({ x: x + 0.5, z: z + 0.5, w: l, d: l }, 3);
for (const m of PARADOS) { reserva(m.x, m.z, 2.4); marca({ x: m.x + 0.5, z: m.z + 3, w: 2.4, d: 5 }, 3); } // casa logo ao sul taparia o morador
for (const p of PLACAS) marca({ x: p.x + 0.5, z: p.z + 2, w: 2.8, d: 4.6 }, 3);
marca({ x: QUARTEL.x, z: QUARTEL.z + 6.2, w: 6, d: 4.6 }, 3);
marca({ x: BRASEIRO.x, z: BRASEIRO.z, w: BRASEIRO.l, d: BRASEIRO.l, r: S / 4 });
marca(FORJA); marca({ x: ALTAR.x, z: ALTAR.z, w: ALTAR.l, d: ALTAR.l }); marca(QUARTEL);
marca({ x: (PAREDAO.x0 + PAREDAO.x1) / 2, z: 10.6, w: PAREDAO.x1 - PAREDAO.x0, d: 5 });

const rnd = sorteio(5081);
function cabe(it, rua) {
  return varre(it, 0.1, (i, j) => {
    const x = (i + 0.5) / F, z = (j + 0.5) / F;
    return i >= 0 && j >= 0 && i < N && j < N && !ocup[j * N + i] && fora(x, z) < -1.35 && distCanal(x, z) > 3.3 && beiraDaRua(x, z) > rua;
  });
}
// bancas do Mercado do Carvão, dos dois lados da rua
export const BANCAS = [];
{ const r = RUAS.find((q) => q.id === 'carvao');
  for (const lado of [1, -1]) { let anda = 2; for (let i = 0; i < r.s.length - 1; i++) { const a = r.s[i], b = r.s[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); anda += l; if (anda < 3.6 || a[0] > 50) continue; const nx = -(b[1] - a[1]) / l * lado, nz = (b[0] - a[0]) / l * lado, it = { x: a[0] + nx * 2.9, z: a[1] + nz * 2.9, w: 2.9, d: 1.6, r: Math.atan2(-nx, -nz), tipo: BANCAS.length % 5 }; if (cabe(it, -0.6)) { marca(it); BANCAS.push(it); anda = 0; } } } }
// casas coladas nas ruas, viradas para elas. w: largura, d: fundo, t: tipo de telhado
export const casas = [];
const MOLDES = [[4.6, 4.2], [5.8, 4.4], [3.8, 4], [6.6, 4.6], [4.2, 5], [5.2, 3.8]];
function fileira(id, recuo = 0) {
  const r = RUAS.find((q) => q.id === id);
  for (const lado of [1, -1]) for (let i = 0; i < r.s.length - 1; i++) for (const k of [0, 0.5]) {
    const a = r.s[i], b = r.s[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * lado, nz = (b[0] - a[0]) / l * lado, q = Math.floor(rnd() * 6);
    for (const m of [MOLDES[q], MOLDES[(q + 1) % 6], MOLDES[2]]) {
      const d = r.l / 2 + 0.45 + recuo + m[1] / 2, it = { x: a[0] + (b[0] - a[0]) * k + nx * d, z: a[1] + (b[1] - a[1]) * k + nz * d, w: m[0], d: m[1], r: Math.atan2(-nx, -nz), h: 2.7 + rnd() * 1.1, t: casas.length % 5 };
      if (cabe(it, 0.2)) { marca(it); casas.push(it); break; }
    }
  }
}
for (const id of ['norte', 'oeste', 'sul', 'altar', 'meio', 'cima', 'chamines', 'leste', 'fundos', 'poente', 'nascente', 'fornalha', 'carvao']) fileira(id);
for (let a = 0; a < 6.28; a += 0.08) { const it = { x: 42.6 + Math.sin(a) * 11, z: 45 + Math.cos(a) * 11, w: 4.4, d: 4, r: a + S, h: 3, t: casas.length % 5 }; if (cabe(it, 0.3)) { marca(it); casas.push(it); } }
const CURTOS = [...MOLDES, [3.6, 3.4], [4.2, 3.4], [3.4, 3.8], [5, 3.4]];
for (let t = 0; t < 24000; t++) { // quintais: o que ainda couber, virado para a rua mais perto
  const x = 9 + rnd() * 62, z = 9 + rnd() * 62, b = beiraDaRua(x, z); if (b < 1.9) continue;
  const m = t < 9000 ? MOLDES[t % 6] : CURTOS[t % 10], it = { x, z, w: m[0], d: m[1], r: Math.atan2(beiraDaRua(x - 0.3, z) - beiraDaRua(x + 0.3, z), beiraDaRua(x, z - 0.3) - beiraDaRua(x, z + 0.3)), h: 2.6 + rnd(), t: casas.length % 5 };
  if (cabe(it, 0.2)) { marca(it); casas.push(it); }
}
for (let k = 0; k < ocup.length; k++) if (ocup[k] === 3) ocup[k] = 0;
for (const p of PLACAS) reserva(p.x, p.z, 0.9);

// ---- Miúdos: cada um ocupa um quadradinho ----
export const miudos = [];
const livreMiudo = (x, z, folga) => {
  for (let j = Math.floor((z - folga) * F); j <= (z + folga) * F; j++) for (let i = Math.floor((x - folga) * F); i <= (x + folga) * F; i++)
    if (i < 0 || j < 0 || i >= N || j >= N || ocup[j * N + i]) return false;
  return true;
};
function miudo(t, x, z, o = {}) {
  x = Math.floor(x) + 0.5; z = Math.floor(z) + 0.5;
  if (!livreMiudo(x, z, 0.4) || Math.abs(fora(x, z)) < 1.5 || distCanal(x, z) < 3.5 || PLACAS.some((p) => Math.abs(p.x + 0.5 - x) < 1.8 && z > p.z && z < p.z + 4) || PARADOS.some((m) => m.x + 0.5 === x && m.z + 0.5 === z)) return false;
  marca({ x, z, w: 0.9, d: 0.9 }, 2);
  miudos.push({ t, x, z, r: rnd() * 6.28, v: rnd(), ...o });
  return true;
}
for (const [x, z] of [[36, 41], [43, 38], [49, 41], [48, 49], [42, 51], [36, 49]]) miudo('poste', x, z, { r: 0 }); // quinas do largo
for (const [x, z, r] of [[38, 49, S], [46, 49, S], [47, 44, -S / 2]]) miudo('banco', x, z, { r });
for (const [x, z] of [[14, 23], [24, 23]]) miudo('pira', x, z);
for (const [x, z] of [[63, 32], [70, 31]]) miudo('estandarte', x, z, { r: 0 });
for (const [t, x, z] of [['carvao', 59, 55], ['carvao', 60, 55], ['lingotes', 70, 56], ['carvao', 70, 60], ['bigorna', 64, 58], ['bigorna', 67, 59], ['lingotes', 58, 60], ['barris', 70, 58], ['trilho', 66, 56]]) miudo(t, x, z, { r: 0 });
for (const g of PORTOES) for (const s of [-1, 1]) { const deitado = g.x === 7 || g.x === 73, d = g.x === 7 || g.z === 7 ? 3 : -3; miudo('estandarte', g.x + (deitado ? d : s * 3.6), g.z + (deitado ? s * 3.6 : d), { r: deitado ? S / 2 : 0 }); }
for (const r of RUAS) { // lanternas ao longo das ruas
  let c = 0;
  for (let i = 3; i < r.s.length - 2; i += 6) { const a = r.s[i], b = r.s[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), lado = c++ % 2 ? 1 : -1, x = a[0] - (b[1] - a[1]) / l * lado * (r.l / 2 + 0.4), z = a[1] + (b[0] - a[0]) / l * lado * (r.l / 2 + 0.4); if (dentro(x, z) && beiraDaRua(x, z) > 0) miudo('poste', x, z, { r: Math.atan2(b[0] - a[0], b[1] - a[1]) + (lado > 0 ? 0 : S) }); }
}
const JUNTO = ['barris', 'caixas', 'carvao', 'lingotes', 'canos', 'barris', 'caixas', 'entulho'];
for (let z = 1; z < TAM - 1; z++) for (let x = 1; x < TAM - 1; x++) {
  const cx = x + 0.5, cz = z + 0.5, b = beiraDaRua(cx, cz), q = rnd(), den = dentro(cx, cz);
  if (b < 0.35 || !livreMiudo(cx, cz, 0.45)) continue;
  if (den) { const junto = !livreMiudo(cx, cz, 0.95); if (junto ? q < 0.24 : q < 0.13) miudo(junto ? JUNTO[Math.floor(rnd() * JUNTO.length)] : ['tanque', 'canos', 'entulho', 'caixas', 'colunas'][Math.floor(rnd() * 5)], cx, cz); }
  else if (b > 1.4 && livreMiudo(cx, cz, 1.4) && !portais.some((p) => Math.abs(cx - p.x) < 4.5 && Math.abs(cz - p.z - 2) < 4)) { if (q < 0.05) miudo('colunas', cx, cz); else if (q < 0.1) miudo('rocha', cx, cz); }
}
export const GRELHAS = []; // respiros no chão das ruas: só desenho, pisa por cima
for (const r of RUAS) for (let i = 5; i < r.s.length - 3; i += 19) { const [x, z] = r.s[i], [a, b] = r.s[i + 1]; if (dentro(x, z) && fora(x, z) < -3 && distCanal(x, z) > 4.6 && Math.hypot(x - BRASEIRO.x, z - BRASEIRO.z) > 4) GRELHAS.push({ x, z, r: Math.atan2(a - x, b - z) }); }
export const VULCOES = [{ x: -12, z: 29, l: 9, h: 7.5 }, { x: -15, z: 62, l: 7, h: 5.5 }, { x: 93, z: 14, l: 7.5, h: 6 }, { x: 94, z: 58, l: 6, h: 4.6 }, { x: 14, z: -13, l: 7, h: 5.6 }, { x: 62, z: -13, l: 9, h: 7 }, { x: 74, z: 94, l: 6.5, h: 5 }];
export const longe = []; // além da borda, só para olhar
for (let z = -MARGEM; z < TAM + MARGEM; z += 4.2) for (let x = -MARGEM; x < TAM + MARGEM; x += 4.2) {
  const cx = x + rnd() * 3.4, cz = z + rnd() * 3.4, p = pico(cx, cz), v = rnd();
  if (p < 1.6 || p > 20 || v > 0.32 || beiraDaRua(cx, cz) < 2.4 || distCanal(cx, cz) < 4.5 || VULCOES.some((q) => Math.hypot(q.x - cx, q.z - cz) < q.l + 1)) continue;
  longe.push({ t: v < 0.18 ? 'colunas' : 'rocha', x: cx, z: cz, r: rnd() * 6.28, v: rnd() });
}

// ---- Onde pisa ----
const passa = new Uint8Array(TAM * TAM);
for (let z = 0; z < TAM; z++) for (let x = 0; x < TAM; x++) {
  const cx = x + 0.5, cz = z + 0.5, f = fora(cx, cz);
  let ok = true, cheio = 0;
  for (let j = 0; j < F; j++) for (let i = 0; i < F; i++) { const o = ocup[(z * F + j) * N + x * F + i]; cheio += o > 1 ? 4 : o; }
  if (cheio >= 2) ok = false;
  if (cz > 10 && distCanal(cx, cz) < BEIRA + 0.15) ok = PONTES.some((p) => { const [u, v] = naPonte(p, cx, cz); return Math.abs(u) < p.l + 0.6 && Math.abs(v) < p.w - 0.3; });
  if (Math.abs(f) < 1.35) ok = PORTOES.some((g) => (g.x === 7 || g.x === 73 ? Math.abs(cz - g.z) < MURO.vao && Math.abs(cx - g.x) < 2 : Math.abs(cx - g.x) < MURO.vao && Math.abs(cz - g.z) < 2));
  if (Math.abs(f) < 2.9 && PORTOES.some((g) => { const d = g.x === 7 || g.x === 73, u = d ? cz - g.z : cx - g.x, v = d ? cx - g.x : cz - g.z; return Math.abs(v) < 2.3 && Math.abs(u) > MURO.vao && Math.abs(u) < 6.2; })) ok = false; // torres do portão
  for (const a of [7, 73]) for (const b of [7, 73]) if (Math.max(Math.abs(cx - a), Math.abs(cz - b)) < 2.6) ok = false; // torres dos cantos
  passa[z * TAM + x] = ok ? 1 : 0;
}
export const inicio = { x: 41, z: 48 };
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
  ['Largo do Braseiro', 41, 47], ['Portão Norte', 38, 10], ['Portão Leste', 69, 37], ['Portão Sul', 31, 69], ['Portão Oeste', 10, 46],
  ...PONTES.map((p) => [p.nome, Math.floor(p.x), Math.floor(p.z)]),
  ['Altar da Montanha', 19, 24], ['Quartel', 65, 33], ['Pé da Cascata', 55, 21], ['Beco da Fornalha', 58, 46], ['Pátio da Forja', 64, 60], ['Rua do Carvão', 42, 61], ['Vila das Chaminés', 25, 57], ['Rua dos Fundos', 43, 65], ['Vila do Poente', 12, 53], ['Vila do Nascente', 65, 64],
  ['Estrada do Norte', 38, 3], ['Estrada do Leste', 76, 37], ['Estrada do Sul', 31, 76], ['Estrada do Oeste', 4, 46],
].map(([nome, x, z]) => {
  let m = null;
  for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (livre(x + i, z + j)) { const d = i * i + j * j; if (!m || d < m.d) m = { d, x: x + i, z: z + j }; }
  return { nome, x: m.x, z: m.z };
});
