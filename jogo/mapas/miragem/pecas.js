// Peças de Miragem: massa de malhas, casas de barro, palmeiras, camelos e miudezas. Tudo por código, sem modelo de fora.
import { sorteio, altura, casas, FERRARIA } from './planta.js';

const canal = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export const lin = (h) => [1, 3, 5].map((i) => canal(parseInt(h.slice(i, i + 2), 16) / 255));
export const mist = (a, b, t) => { t = Math.min(1, Math.max(0, t)); return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t); };
export const vezes = (a, k) => a.map((v) => v * k);
export const REBOCO = 0, PEDRA = 1, MADEIRA = 2, LISO = 3;
// Paleta de areia desbotada, com turquesa e terracota de tempero
const cinza = (c, k) => { const m = (c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15); return c.map((v) => v + (m - v) * k); }; // tira cor, para o boneco ser o mais vivo da tela
export const C = {
  barro: ['#ded1ba', '#d3bf9f', '#cfae92', '#d9c5a4', '#c8b496', '#e2d9c8', '#c99f86', '#d1bda6'].map(lin),
  base: lin('#a98a68'), teto: lin('#c2a988'), pedra: lin('#cbb797'), pedraC: lin('#dccbae'), pedraE: lin('#a8906f'), escuro: lin('#59453a'), sombra: lin('#6f5847'),
  turquesa: lin('#5f9c9c'), turqC: lin('#8dbab3'), terracota: lin('#b06f55'), anil: lin('#5f7b9b'), ouro: lin('#cfa758'), creme: lin('#e6dcc8'), vinho: lin('#96565a'), oliva: lin('#8f9468'), laranja: lin('#cb8b5b'), roxo: lin('#806a8b'),
  madeira: lin('#8a694d'), madeiraE: lin('#664c3a'), madeiraC: lin('#ad8c69'), ferro: lin('#5b544f'), luz: [1.3, 1.02, 0.62], folha: lin('#77855a'), folhaC: lin('#b0b37f'), couro: lin('#a5754f'),
};
for (const k of Object.keys(C)) if (k !== 'luz') C[k] = k === 'barro' ? C[k].map((c) => cinza(c, 0.22)) : cinza(C[k], 0.2);
export const PANOS = [C.terracota, C.turquesa, C.ouro, C.vinho, C.anil, C.laranja, C.oliva, C.roxo].map((c) => mist(cinza(c, 0.12), C.creme, 0.12));

export function criarPecas(THREE) {
  const massas = new Map();
  const massa = (id) => { if (!massas.has(id)) massas.set(id, { pos: [], nor: [], uv: [], cor: [], tipo: [], vento: [], ind: [] }); return massas.get(id); };
  const base = new THREE.Matrix4(), T = new THREE.Matrix4(), NM = new THREE.Matrix3(), V = new THREE.Vector3(), W = new THREE.Vector3(), EU = new THREE.Euler();
  let id = '', chao = 0; // a massa que recebe e a altura do pé, para a sujeira de baixo
  const matriz = (x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(EU.set(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
  function em(massaId, x, y, z, ry, faz) { const a = id, b = chao; id = massaId; chao = y; local(x, y, z, ry, faz); id = a; chao = b; } // desenha com a origem noutro lugar
  function local(x, y, z, ry, faz, e = 1, rx = 0, rz = 0) { const antes = base.clone(); base.multiply(matriz(x, y, z, ry, e, e, e, rx, rz)); faz(); base.copy(antes); }
  // cor: [r,g,b] ou (x, y, z da peça) => cor. vento: (x, y) => quanto balança, só nas massas de pano.
  function forma(geo, m, cor, tipo = REBOCO, vento = null) {
    const a = massa(id), p = geo.attributes.position, n = geo.attributes.normal, b = a.pos.length / 3, esc = tipo === PEDRA ? 1 / 5.5 : tipo === MADEIRA ? 1 / 3 : 1 / 7;
    T.multiplyMatrices(base, m); NM.getNormalMatrix(T);
    for (let i = 0; i < p.count; i++) {
      V.fromBufferAttribute(p, i).applyMatrix4(T); W.fromBufferAttribute(n, i).applyMatrix3(NM).normalize();
      const c = typeof cor === 'function' ? cor(p.getX(i), p.getY(i), p.getZ(i)) : cor, pe = 0.8 + 0.2 * Math.min(1, Math.max(0, V.y - chao) / 1.1);
      a.pos.push(V.x, V.y, V.z); if (vento) a.nor.push(-0.25, 0.85, 0.46); else a.nor.push(W.x, W.y, W.z);
      a.cor.push(c[0] * pe, c[1] * pe * (0.97 + 0.03 * pe), c[2] * pe * (0.94 + 0.06 * pe)); a.tipo.push(tipo); a.vento.push(vento ? vento(p.getX(i), p.getY(i), p.getZ(i)) : 0);
      const ax = Math.abs(W.x), ay = Math.abs(W.y), az = Math.abs(W.z), uv = tipo === LISO ? [(V.x + V.z) * 0.7, V.y + (V.x - V.z) * 0.35] : ay > ax && ay > az ? [V.x, V.z] : ax > az ? [V.z, V.y] : [V.x, V.y]; a.uv.push(uv[0] * esc, uv[1] * esc);
    }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) a.ind.push(b + geo.index.getX(i)); else for (let i = 0; i < p.count; i++) a.ind.push(b + i);
  }

  // ---- Formas ----
  const guarda = new Map(), feita = (k, f) => { if (!guarda.has(k)) guarda.set(k, f()); return guarda.get(k); };
  function geometria(pos, ind, nor) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (ind) g.setIndex(ind);
    if (nor) g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); else g.computeVertexNormals(); return g;
  }
  // Bloco de quina chanfrada, 30 triângulos, sem fundo. rec: quanto o topo encolhe de cada lado.
  const blocoGeo = (w, h, d, r, rec) => feita(`b${[w, h, d, r, rec].map((v) => v.toFixed(2))}`, () => {
    const pos = [], nor = [], ind = [], at = {}, k3 = (sx, sy, sz, e) => at[[sx, sy, sz, e]]; r = Math.min(r, w / 3, h / 2, d / 3);
    for (const sx of [-1, 1]) for (const sy of [0, 1]) for (const sz of [-1, 1]) for (const e of [0, 1, 2]) {
      if (!sy && e === 1) continue; at[[sx, sy, sz, e]] = pos.length / 3; const enc = sy ? rec : 0;
      pos.push(sx * (w / 2 - enc - (e === 0 ? 0 : r)), sy ? h - (e === 1 ? 0 : r) : 0, sz * (d / 2 - enc - (e === 2 ? 0 : r))); nor.push(e === 0 ? sx : 0, e === 1 ? 1 : 0, e === 2 ? sz : 0);
    }
    const A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), tri = (a, b, c) => { A.fromArray(pos, a * 3); B.fromArray(pos, b * 3).sub(A); D.fromArray(pos, c * 3).sub(A); B.cross(D); const s = [a, b, c].reduce((q, i) => q + nor[i * 3] * B.x + nor[i * 3 + 1] * B.y + nor[i * 3 + 2] * B.z, 0); ind.push(...(s > 0 ? [a, b, c] : [a, c, b])); }, quad = (a, b, c, e) => { tri(a, b, c); tri(a, c, e); };
    for (const s of [-1, 1]) { quad(k3(s, 0, -1, 0), k3(s, 0, 1, 0), k3(s, 1, 1, 0), k3(s, 1, -1, 0)); quad(k3(-1, 0, s, 2), k3(1, 0, s, 2), k3(1, 1, s, 2), k3(-1, 1, s, 2)); quad(k3(s, 1, -1, 0), k3(s, 1, 1, 0), k3(s, 1, 1, 1), k3(s, 1, -1, 1)); quad(k3(-1, 1, s, 2), k3(1, 1, s, 2), k3(1, 1, s, 1), k3(-1, 1, s, 1)); for (const t of [-1, 1]) { quad(k3(s, 0, t, 0), k3(s, 1, t, 0), k3(s, 1, t, 2), k3(s, 0, t, 2)); tri(k3(s, 1, t, 0), k3(s, 1, t, 1), k3(s, 1, t, 2)); } }
    quad(k3(-1, 1, -1, 1), k3(-1, 1, 1, 1), k3(1, 1, 1, 1), k3(1, 1, -1, 1));
    return geometria(pos, ind, nor);
  });
  const bloco = (x, y, z, w, h, d, cor, tipo = REBOCO, r = 0.08, rec = 0, ry = 0, rx = 0, rz = 0) => forma(blocoGeo(w, h, d, r, rec), matriz(x, y, z, ry, 1, 1, 1, rx, rz), cor, tipo);
  const cubo = (() => { const g = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0); g.setIndex([...g.index.array].filter((_, i) => i < 18 || i >= 24)); return g; })(); // sem fundo
  const caixa = (x, y, z, w, h, d, cor, tipo = MADEIRA, ry = 0, rx = 0, rz = 0) => forma(cubo, matriz(x, y, z, ry, w, h, d, rx, rz), cor, tipo);
  const chapa = new THREE.PlaneGeometry(1, 1), deitada = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const tubo = (n, topo = 1, tampa = true) => feita(`t${n},${topo},${tampa}`, () => { const g = new THREE.CylinderGeometry(topo, 1, 1, n, 1, true).translate(0, 0.5, 0); if (!tampa) return g; const p = [...g.attributes.position.array], q = [...g.attributes.normal.array], i = [...g.index.array], b = p.length / 3; for (let k = 0; k < n; k++) { const a = k / n * 6.2832; p.push(Math.sin(a) * topo, 1, Math.cos(a) * topo); q.push(0, 1, 0); if (k > 1) i.push(b, b + k - 1, b + k); } return geometria(p, i, q); });
  const CIMA = new THREE.Vector3(0, 1, 0);
  function vara(a, b, r, cor, tipo = MADEIRA, n = 5, topo = 1, tampa = false) { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(); forma(tubo(n, topo, tampa), new THREE.Matrix4().compose(new THREE.Vector3(...a), new THREE.Quaternion().setFromUnitVectors(CIMA, d.divideScalar(l)), new THREE.Vector3(r, l, r)), cor, tipo); }
  const lisa = (det) => { // esfera facetada com normais macias
    const p = new THREE.IcosahedronGeometry(1, det).attributes.position, at = new Map(), pos = [], ind = [];
    for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((q) => q.toFixed(3)).join(); if (!at.has(k)) { at.set(k, pos.length / 3); pos.push(p.getX(i), p.getY(i), p.getZ(i)); } ind.push(at.get(k)); }
    return geometria(pos, ind, pos.slice());
  };
  const bola = lisa(1), bolinha = lisa(0);
  const torno = (perfil, n = 10) => feita(`l${perfil},${n}`, () => new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), n));
  const CUPULA = [[1.02, 0], [1.05, 0.16], [1, 0.4], [0.84, 0.72], [0.58, 0.98], [0.28, 1.17], [0.07, 1.34], [0, 1.36]];
  const JARRO = [[0.2, 0], [0.42, 0.22], [0.46, 0.44], [0.32, 0.7], [0.17, 0.8], [0.25, 0.92], [0.16, 0.9]];

  // Arco: contorno do vão com largura w, pé-direito h e ponta de mouro. moldura e = largura da faixa em volta, saindo p da parede.
  const arco = (w, h) => { const q = [[-w / 2, 0], [-w / 2, h * 0.64]]; for (const t of [0.35, 0.68, 0.9]) q.push([-w / 2 * Math.cos(t * 1.45), h * 0.64 + h * 0.31 * Math.sin(t * 1.45)]); q.push([0, h]); return [...q, ...q.slice(0, -1).reverse().map(([a, b]) => [-a, b])]; };
  const vao = (w, h) => feita(`v${w},${h}`, () => { const q = arco(w, h), ind = []; for (let i = 1; i < q.length - 1; i++) ind.push(0, i + 1, i); return geometria(q.flatMap(([a, b]) => [a, b, 0]), ind, q.flatMap(() => [0, 0, 1])); });
  const moldura = (w, h, e, p) => feita(`m${w},${h},${e},${p}`, () => {
    const a = arco(w, h), b = arco(w + 2 * e, h + e), pos = [], ind = [], f = (...v) => { const k = pos.length / 3; pos.push(...v.flat()); ind.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    for (let i = 0; i < a.length - 1; i++) { const [m, n, o, q] = [a[i], a[i + 1], b[i + 1], b[i]]; f([...m, p], [...n, p], [...o, p], [...q, p]); f([...q, p], [...o, p], [...o, 0], [...q, 0]); }
    return geometria(pos, ind);
  });
  function arcada(x, y, z, w, h, { e = 0.16, p = 0.12, cor = C.creme, fundo = C.escuro } = {}) { forma(vao(w, h), matriz(x, y, z + 0.02), fundo, LISO); forma(moldura(w, h, e, p), matriz(x, y, z), cor, REBOCO); }

  // Pano esticado: listras ao longo de x, barriga no meio. solto = quanto balança no meio e na barra.
  const toldoGeo = (n, barriga, m) => feita(`p${n},${barriga},${m}`, () => { const pos = [], ind = [], nor = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const k = pos.length / 3; for (const [a, b] of [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]]) { const u = a / n - 0.5, v = b / m - 0.5; pos.push(u, -barriga * (1 - 4 * v * v) * (1 - 1.6 * u * u), v); nor.push(0, 1, 0); } ind.push(k, k + 1, k + 2, k, k + 2, k + 3); } return geometria(pos, ind, nor); });
  function toldo(m, listras, cores, barriga = 0.1, solto = 0) { let i = 0; const n = solto ? 8 : 4; forma(toldoGeo(listras, barriga, n), m, () => cores[Math.floor(i++ / (4 * n)) % cores.length], LISO, solto ? (x, y, z) => solto * (1 - 4 * z * z) : null); }
  // Tapete: tramado em quadradinhos de cor. Deitado ou pendurado, conforme a matriz.
  const tramaGeo = feita('trama', () => { const pos = [], ind = [], nor = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) { const k = pos.length / 3; for (const [a, b] of [[0, 0], [0, 1], [1, 1], [1, 0]]) { pos.push((i + a) / 5 - 0.5, 0, (j + b) / 7 - 0.5); nor.push(0, 1, 0); } ind.push(k, k + 1, k + 2, k, k + 2, k + 3); } return geometria(pos, ind, nor); });
  function tapete(m, k) {
    const a = PANOS[k % 8], b = PANOS[(k * 3 + 2) % 8], c = [C.creme, C.ouro, C.turqC][k % 3]; let i = 0;
    forma(tramaGeo, m, () => { const q = Math.floor(i++ / 4), u = Math.abs(Math.floor(q / 7) - 2), v = Math.abs((q % 7) - 3); return v === 3 ? c : u === 2 ? b : u + v === (k % 2 ? 2 : 1) ? c : u + v === 0 ? b : a; }, LISO);
  }

  // ---- Coisas ----
  const folhaGeo = feita('fronde', () => { // folha de palmeira: talo em arco e folíolos soltos dos dois lados
    const pos = [], ind = [], nor = [], n = 7, y = (t) => 0.42 * t - 1.02 * t * t, w = (t) => 0.34 * Math.sin(Math.PI * (0.1 + 0.86 * t));
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const t = i / n, u = (i + 1) / n, k = pos.length / 3; pos.push(0, y(t), t, 0, y(u), u, s * w((t + u) / 2 + 0.05), y(u) - 0.13, u + 0.1); nor.push(0, 1, 0.2, 0, 1, 0.2, s * 0.5, 0.8, 0.2); ind.push(...(s > 0 ? [k, k + 1, k + 2] : [k, k + 2, k + 1])); }
    return geometria(pos, ind, nor);
  });
  function palmeira(x, y, z, h, r, porte = 1) { // porte: tamanho da copa
    const giro = r * 1.7, cai = 0.12 + 0.1 * Math.abs(Math.sin(r * 5)); let p = [x, y, z];
    for (let k = 0; k < 6; k++) { const t = (k + 1) / 6, q = [x + Math.sin(giro) * cai * h * t * t, y + h * t, z + Math.cos(giro) * cai * h * t * t]; vara(p, q, (0.2 - 0.013 * k) * Math.sqrt(porte), k % 2 ? C.madeira : C.madeiraC, MADEIRA, 6, 0.8); p = q; }
    for (let k = 0; k < 11; k++) { const e = porte * (k < 6 ? 1.75 : 1.4) * (0.92 + 0.16 * ((k * 7) % 5) / 5), i = k < 6 ? 0.12 : -0.42; forma(folhaGeo, matriz(p[0], p[1] + 0.02 * k, p[2], r + k * (k < 6 ? 1.047 : 1.257), e, e, e, i), (a, b, c) => mist(C.folha, C.folhaC, c * 0.9 + (k < 6 ? 0 : 0.18)), LISO); }
    if (r % 1 < 0.6) for (const s of [0, 2.4]) forma(bolinha, matriz(p[0] + Math.sin(s + r) * 0.24 * porte, p[1] - 0.2 * porte, p[2] + Math.cos(s + r) * 0.24 * porte, 0, 0.13 * porte, 0.24 * porte, 0.13 * porte), C.laranja, LISO);
  }
  const jarro = (x, y, z, e, cor, faixa = null) => forma(torno(JARRO, 8), matriz(x, y, z, x * 3, e), faixa ? (a, b) => (b > 0.35 && b < 0.6 ? faixa : cor) : cor, LISO);
  const cesto = (x, y, z, e, dentro) => { forma(tubo(8, 1.2, false), matriz(x, y, z, 0, 0.3 * e, 0.34 * e, 0.3 * e), (a, b) => (b > 0.5 ? C.madeiraC : C.couro), MADEIRA); forma(bola, matriz(x, y + 0.3 * e, z, 0, 0.34 * e, 0.15 * e, 0.34 * e), dentro, LISO); };
  function agave(x, y, z, e) { for (let k = 0; k < 9; k++) forma(feita('ponta', () => tubo(3, 0.04, false)), matriz(x, y, z, k * 2.4, 0.09 * e, e * (0.72 - 0.02 * k), 0.05 * e, 0.3 + 0.085 * k), (a, b) => mist(lin('#75835f'), lin('#b9b98d'), b), LISO); }
  const vaso = (x, y, z, e, cor) => { forma(torno([[0.3, 0], [0.42, 0.5], [0.5, 0.52], [0.5, 0.64], [0.4, 0.64], [0.38, 0.52], [0, 0.52]], 8), matriz(x, y, z, 0, e), (a, b) => (b > 0.51 && Math.hypot(a, 0) < 0.41 && b < 0.6 ? C.base : cor), REBOCO); };
  function lampiao(x, y, z, r) {
    bloco(x, y, z, 0.42, 0.3, 0.42, C.pedraC, PEDRA, 0.05); vara([x, y + 0.25, z], [x, y + 2.75, z], 0.07, C.madeiraE); vara([x, y + 2.6, z], [x + 0.62, y + 2.72, z], 0.045, C.madeiraE); vara([x, y + 2.2, z], [x + 0.36, y + 2.66, z], 0.035, C.madeiraE);
    const q = x + 0.56; vara([q, y + 2.7, z], [q, y + 2.5, z], 0.015, C.ferro, LISO, 3); forma(tubo(6, 0.1, false), matriz(q, y + 2.36, z, 0, 0.17, 0.18, 0.17), C.turquesa, LISO); forma(tubo(6, 1.15, false), matriz(q, y + 2.08, z, 0, 0.13, 0.28, 0.13), C.luz, LISO); forma(tubo(6, 1, true), matriz(q, y + 2.02, z, 0, 0.17, 0.06, 0.17), C.turquesa, LISO);
  }
  function camelo(c, y) {
    const pelo = [lin('#c2a077'), lin('#b28f6a'), lin('#cfb48d')][c.cor], E = vezes(pelo, 0.8), P1 = PANOS[(c.cor * 3) % 8], P2 = PANOS[(c.cor * 3 + 1) % 8], b = c.deita ? 0.62 : 1.38;
    em(`baixo:${c.x < 40 ? 0 : 1}${c.z < 40 ? 0 : 1}`, c.x, y, c.z, c.r, () => {
      const O = (X, Y, Z, a, h, d, cor = pelo, rx = 0) => forma(a < 0.2 ? bolinha : bola, matriz(X, Y, Z, 0, a, h, d, rx), cor, LISO);
      O(0, b, 0, 0.46, 0.44, 0.86); O(0, b + 0.05, 0.55, 0.36, 0.4, 0.42); O(0, b + 0.52, -0.08, 0.27, 0.4, 0.38); O(0, b - 0.02, -0.62, 0.38, 0.4, 0.36);
      const nuca = [[0, b + 0.05, 0.8], [0, b - 0.02, 1.12], [0, b + 0.3, 1.36], [0, b + 0.78, 1.44]]; for (let k = 0; k < 3; k++) vara(nuca[k], nuca[k + 1], 0.22 - 0.045 * k, pelo, LISO, 7, 0.82);
      O(0, b + 0.86, 1.5, 0.16, 0.17, 0.22); O(0, b + 0.77, 1.76, 0.115, 0.115, 0.2); O(0, b + 0.74, 1.9, 0.085, 0.07, 0.07, E); for (const s of [-1, 1]) { O(s * 0.12, b + 1.02, 1.4, 0.04, 0.09, 0.05, E); O(s * 0.135, b + 0.9, 1.6, 0.032, 0.035, 0.04, C.escuro); }
      if (c.deita) for (const s of [-1, 1]) { O(s * 0.36, 0.2, 0.55, 0.13, 0.15, 0.42, E); O(s * 0.42, 0.24, -0.5, 0.17, 0.22, 0.44, E); }
      else for (const s of [-1, 1]) for (const [k, t] of [[0.55, 0.05], [-0.62, -0.1]]) { vara([s * 0.24, b - 0.15, k], [s * 0.25, 0.68, k + t], 0.15, pelo, LISO, 6, 0.6); vara([s * 0.25, 0.7, k + t], [s * 0.25, 0.08, k], 0.085, E, LISO, 6, 0.85); O(s * 0.25, 0.07, k + 0.04, 0.12, 0.08, 0.15, C.sombra); }
      vara([0, b + 0.1, -0.95], [0, b - 0.5, -1.05], 0.04, E, LISO, 4, 0.8);
      forma(bola, matriz(0, b + 0.13, -0.08, 0, 0.49, 0.42, 0.52), (X, Y, Z) => (Math.abs(Z) > 0.72 ? C.ouro : Math.abs(Z) > 0.3 ? P1 : P2), LISO); O(0, b + 0.62, -0.08, 0.25, 0.36, 0.3, P2); // manta e sela
      for (const s of [-1, 1]) { bloco(s * 0.52, b - 0.32, -0.08, 0.26, 0.5, 0.56, PANOS[(c.cor * 3 + 4) % 8], LISO, 0.1); for (const k of [-0.42, 0, 0.42]) O(s * 0.45, b - 0.24, k * 1.1 - 0.08, 0.05, 0.1, 0.05, C.ouro); }
      vara([0, b + 0.84, 1.62], [0, b + 0.2, 1.05], 0.02, P1, LISO, 3);
    });
  }

  // ---- Casa de barro ---- desenhada com a frente em +z e o centro no chão
  function peitoril(w, h, d, cor, estilo, y0 = 0) {
    const e = 0.26, a = estilo === 1 ? 0.62 : 0.42;
    for (const s of [-1, 1]) { bloco(0, h + y0, s * (d / 2 - e / 2), w, a, e, cor, REBOCO, 0.07); bloco(s * (w / 2 - e / 2), h + y0, 0, e, a, d - 2 * e, cor, REBOCO, 0.07); }
    if (estilo === 0) for (const s of [-1, 1]) for (const t of [-1, 1]) bloco(s * (w / 2 - 0.2), h + y0, t * (d / 2 - 0.2), 0.44, a + 0.36, 0.44, cor, REBOCO, 0.1, 0.07);
    if (estilo === 2) for (const t of [-1, 1]) { const n = Math.max(3, Math.round(w / 0.95)); for (let k = 0; k < n; k++) caixa(-w / 2 + 0.24 + k * (w - 0.48) / (n - 1), h + y0 + a, t * (d / 2 - e / 2), 0.38, 0.26, e * 0.9, cor, REBOCO); }
    if (estilo === 3) for (const s of [-1, 1]) for (const t of [-1, 1]) { forma(tubo(4, 0.1, false), matriz(s * (w / 2 - 0.17), h + y0 + a - 0.04, t * (d / 2 - 0.17), Math.PI / 4, 0.24, 0.5, 0.24), cor, REBOCO); }
    forma(deitada, matriz(0, h + y0 + 0.03, 0, 0, w - 0.4, 1, d - 0.4), (x, y, z) => mist(C.teto, cor, 0.25 + 0.2 * (x + 0.5)), REBOCO);
  }
  function janela(x, y, z, t, cor, e = 1) { // t: 0 furo com verga, 1 arco com folhas pintadas, 2 treliça em balanço
    if (t === 2) {
      bloco(x, y - 0.25, z + 0.2, 1.1 * e, 1.5, 0.56, C.madeira, MADEIRA, 0.05); bloco(x, y + 1.22, z + 0.22, 1.28 * e, 0.12, 0.72, C.madeiraE, MADEIRA, 0.03); for (const s of [-0.36, 0.36]) caixa(x + s * e, y - 0.45, z + 0.14, 0.12, 0.24, 0.3, C.madeiraE);
      forma(chapa, matriz(x, y + 0.58, z + 0.487, 0, 0.88 * e, 0.98, 1), C.escuro, LISO); for (let k = -2; k <= 2; k++) { forma(chapa, matriz(x + k * 0.18 * e, y + 0.58, z + 0.5, 0, 0.05, 0.98, 1), C.madeiraC, LISO); forma(chapa, matriz(x, y + 0.58 + k * 0.21, z + 0.505, 0, 0.88 * e, 0.05, 1), C.madeiraC, LISO); }
    } else if (t === 1) {
      arcada(x, y, z, 0.62 * e, 1.12 * e, { e: 0.1, p: 0.07 }); for (const s of [-1, 1]) caixa(x + s * 0.5 * e, y + 0.06, z + 0.05, 0.34 * e, 0.84 * e, 0.05, cor, MADEIRA, -s * 0.35);
    } else { forma(chapa, matriz(x, y + 0.36, z + 0.02, 0, 0.5 * e, 0.68 * e, 1), C.escuro, LISO); caixa(x, y + 0.7, z + 0.03, 0.8 * e, 0.12, 0.14, C.madeira); caixa(x, y - 0.08, z + 0.05, 0.7 * e, 0.09, 0.2, C.creme, REBOCO); forma(chapa, matriz(x, y + 0.36, z + 0.03, 0, 0.05, 0.68 * e, 1), C.madeira, LISO); }
  }
  function cupula(x, y, z, r, cor) {
    const faixa = cor === C.creme ? C.turquesa : C.creme;
    forma(tubo(12, 0.98, false), matriz(x, y, z, 0, r * 1.08, 0.42, r * 1.08), C.barro[5], REBOCO); forma(tubo(12, 1, true), matriz(x, y + 0.36, z, 0, r * 1.14, 0.1, r * 1.14), faixa, REBOCO);
    forma(torno(CUPULA, 14), matriz(x, y + 0.42, z, 0, r, r * 0.82, r), (a, b) => mist(vezes(cor, 0.84), cor, b * 1.1), LISO);
    vara([x, y + 0.4 + r * 1.08, z], [x, y + 0.95 + r * 1.08, z], 0.05, C.ouro, LISO, 5, 0.4); forma(bolinha, matriz(x, y + 0.62 + r * 1.08, z, 0, 0.13), C.ouro, LISO);
  }
  function casa(q, k, idMassa) {
    const r = sorteio(300 + k * 17), giro = { s: 0, n: Math.PI, l: Math.PI / 2, o: -Math.PI / 2 }[q.f], lado = q.f === 'l' || q.f === 'o', w = (lado ? q.z1 - q.z0 : q.x1 - q.x0) - 0.06, d = (lado ? q.x1 - q.x0 : q.z1 - q.z0) - 0.06, h = q.h, cx = (q.x0 + q.x1) / 2, cz = (q.z0 + q.z1) / 2;
    const cal = C.barro[(k * 3 + 1) % 8], cal2 = mist(cal, C.barro[5], 0.45), pinta = [C.turquesa, C.terracota, C.anil, C.madeira, C.turqC][(k * 2) % 5], estilo = (k * 5 + 1) % 4, porta = q.p || (r() < 0.5 ? -1 : 1), mancha = (y, c = cal) => mist(mist(c, C.base, 0.42), c, y / 1.3);
    // quanto da face (0 frente, 1 direita, 2 fundo, 3 esquerda) está coberto por casa encostada: até essa altura nada se pendura nela
    const coberta = (g, x = 0) => { const a = giro + g * Math.PI / 2, dist = (g % 2 ? w : d) / 2 + 0.45, X = cx + Math.sin(a) * dist + Math.cos(a) * x, Z = cz + Math.cos(a) * dist - Math.sin(a) * x, v = [...casas, { ...FERRARIA, h: 4 }].find((o) => o !== q && X > o.x0 && X < o.x1 && Z > o.z0 && Z < o.z1); return v ? v.h + 0.6 : 0; };
    em(idMassa, cx, altura(cx, cz), cz, giro, () => {
      bloco(0, -0.25, 0, w, h + 0.25, d, (x, y) => mancha(y), REBOCO, 0.16, 0.05); peitoril(w - 0.04, h, d - 0.04, cal2, estilo);
      const n = Math.round(w / 0.85); const px = w > 4.6 ? porta * w * 0.2 : 0, tap = q.tapete ? -porta * w * 0.02 : null, temTapete = (s) => q.tapete && (s > 0 || k % 2 === 0) && h - 1.8 > (s > 0 ? 0 : coberta(2)); if (k % 3 !== 2) for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const x = (i + 0.5) * w / n - w / 2; if ((s < 0 && coberta(2, -x) > h - 0.8) || (temTapete(s) && Math.abs(x - tap) < 0.85)) continue; vara([x, h - 0.34, s * (d / 2 - 0.1)], [x, h - 0.36, s * (d / 2 + 0.26)], 0.075, C.madeira, MADEIRA, 6, 1, true); }
      else for (const s of [-1, 1]) for (let i = 0; i < n * 2; i++) forma(chapa, matriz((i + 0.5) * w / n / 2 - w / 2, h - 0.3, s * (d / 2 - 0.03), s > 0 ? 0 : Math.PI, 0.26, 0.26, 1, 0, Math.PI / 4), i % 2 ? pinta : C.creme, LISO); // friso de losangos
      for (let i = 0; i < 3; i++) { const s = r() < 0.5 ? -1 : 1, x = (r() - 0.5) * (w - 1.2), y = 0.35 + r() * (h - 1.4); for (let j = 0; j < 4; j++) forma(chapa, matriz(x + (j % 2) * 0.33 + (j > 1 ? 0.15 : 0), y + Math.floor(j / 2) * 0.19, s * (d / 2 - 0.02), s > 0 ? 0 : Math.PI, 0.29, 0.15, 1), vezes(C.barro[6], 0.86 + 0.08 * j), LISO); } // tijolo aparente
      // frente
      arcada(px, 0, d / 2, 1.02, 2.05, { e: 0.17, p: 0.14, cor: C.creme, fundo: C.escuro }); forma(vao(0.92, 1.94), matriz(px, 0, d / 2 + 0.05), pinta, MADEIRA); forma(chapa, matriz(px, 0.9, d / 2 + 0.06, 0, 0.05, 1.8, 1), C.escuro, LISO); for (const s of [-0.12, 0.12]) forma(bolinha, matriz(px + s, 0.95, d / 2 + 0.09, 0, 0.05), C.ouro, LISO); bloco(px, 0, d / 2 + 0.22, 1.5, 0.12, 0.44, C.pedraC, PEDRA, 0.04);
      for (const x of w > 4.6 && !q.treliça ? [-porta * w * 0.28] : []) janela(x, 1.0, d / 2, k % 2, pinta); if (h > 3.5) for (const x of w > 4.6 ? [-w * 0.32, w * 0.32] : [w * 0.3]) if (!(q.treliça && x * porta < 0) && !(q.toldo && x * porta > 0)) janela(x, h - 1.55, d / 2, (k + 1) % 2, pinta, 0.85);
      if (q.treliça && h > 3.5) janela(-porta * w * (w > 4.6 ? 0.3 : 0.27), h - 1.75, d / 2, 2, pinta); if (q.toldo) { const c = PANOS[(k * 3) % 8]; toldo(matriz(px, 2.62, d / 2 + 0.72, 0, 2.3, 1, 1.5, 0.3), 6, [c, C.creme], 0.05); for (const s of [-1.08, 1.08]) vara([px + s, 0, d / 2 + 1.38], [px + s, 2.42, d / 2 + 1.38], 0.05, C.madeira); }
      // fundos e lados
      const L = [[Math.PI, d / 2, w], [Math.PI / 2, w / 2, d], [-Math.PI / 2, w / 2, d]];
      L.forEach(([g, dist, larga], i) => local(0, 0, 0, g, () => { const m = larga > 4.4 ? [-larga * 0.31, larga * 0.31] : [i ? larga * 0.1 : larga * 0.3]; m.forEach((x, j) => { const y = (i + j + k) % 2 && h > 3.4 ? h - 1.6 : 1.15; if (coberta([2, 1, 3][i], x) < y - 0.3) janela(x, y, dist - 0.02, i === 0 && j === 0 && q.treliça ? 2 : (i + j + k) % 2, pinta, 0.9); }); }));
      for (const s of [1, -1]) if (temTapete(s)) tapete(matriz(tap, h - 0.36, s * (d / 2 + 0.03), s > 0 ? 0 : Math.PI, 1.1, 1, 1.5, Math.PI / 2), k + (s > 0 ? 0 : 3));
      // terraço
      if (q.a) {
        const [a0, a1, b0, b1, ha] = q.a, W2 = (a1 - a0) * w - 0.1, D2 = (b1 - b0) * d - 0.1, X = ((a0 + a1) / 2 - 0.5) * w, Z = ((b0 + b1) / 2 - 0.5) * d; // na planta, z menor é o fundo da casa
        local(X, h, Z, 0, () => { bloco(0, 0, 0, W2, ha, D2, (x, y) => mancha(y + 0.7, cal2), REBOCO, 0.14, 0.04); peitoril(W2 - 0.02, ha, D2 - 0.02, cal, (estilo + 1) % 4); arcada(W2 * 0.1, 0.05, D2 / 2, 0.85, 1.75, { e: 0.13, p: 0.1 }); forma(vao(0.75, 1.65), matriz(W2 * 0.1, 0.05, D2 / 2 + 0.04), pinta, MADEIRA); local(0, 0, 0, Math.PI, () => janela(0, 0.7, D2 / 2 - 0.02, 1, pinta, 0.95)); for (const s of [-1, 1]) local(0, 0, 0, s * Math.PI / 2, () => janela(0, 0.8, W2 / 2 - 0.02, 0, pinta, 0.9));
          if (q.ac) cupula(0, ha, 0, q.ac[0], [C.creme, C.turquesa, C.terracota][q.ac[1]]); else { jarro(-W2 * 0.25, ha, D2 * 0.2, 0.7, C.terracota); tapete(matriz(W2 * 0.12, ha + 0.06, 0, 0.1, 1.1, 1, 1.5), k + 5); } });
      }
      if (q.c) cupula(0, h, 0, Math.min(q.c[0], w / 2 - 0.5, d / 2 - 0.5), [C.creme, C.turquesa, C.terracota][q.c[1]]);
      // canto livre do terraço: tapete com almofadas, pérgula, varal ou alçapão com escada
      const fx = q.a ? (q.a[0] > 0 ? q.a[0] / 2 : (1 + q.a[1]) / 2) - 0.5 : 0, X = fx * w, larga = (q.a ? (q.a[0] > 0 ? q.a[0] : 1 - q.a[1]) : 1) * w - 0.7;
      if (q.sombra) { const c = PANOS[(k + 2) % 8], a = Math.min(larga, 3), e = Math.min(d - 1, 3); for (const s of [-1, 1]) for (const t of [-1, 1]) vara([X + s * a / 2, h, t * e / 2], [X + s * a / 2, h + 1.95, t * e / 2], 0.055, C.madeira); toldo(matriz(X, h + 1.97, 0, 0, a + 0.3, 1, e + 0.3), 8, [c, C.creme], 0.16); }
      const canto = !q.c && !q.sombra && larga > 1.4 ? k % 3 : -1;
      if (canto === 1) { // esteiras com fruta secando e o alçapão da escada
        for (const z of [-0.85, 0.75]) { caixa(X, h, z, Math.min(larga, 2.2), 0.08, 1.1, C.madeiraC, MADEIRA); for (let i = 0; i < 12; i++) forma(bolinha, matriz(X + (i % 4 - 1.5) * Math.min(larga, 2.2) * 0.23, h + 0.1, z + (Math.floor(i / 4) - 1) * 0.32, i, 0.13, 0.08, 0.13), [C.laranja, C.vinho][z > 0 ? 1 : 0], LISO); }
        if (w > 4.6 && !q.a) { bloco(-w * 0.3, h, d * 0.2, 1.1, 0.3, 1.1, cal2, REBOCO, 0.05); caixa(-w * 0.3, h + 0.3, d * 0.2, 0.86, 0.06, 0.86, C.madeira); }
      } else if (canto === 2) { // torre de vento, que refresca a casa por dentro
        const z = -d * 0.18; bloco(X, h, z, 1.25, 2.5, 1.25, (x, y) => mancha(y + 0.8, cal2), REBOCO, 0.08, 0.05); bloco(X, h + 2.45, z, 1.45, 0.2, 1.45, C.pedraC, REBOCO, 0.06);
        for (let g = 0; g < 4; g++) local(X, h, z, g * Math.PI / 2, () => { forma(chapa, matriz(0, 1.82, 0.61, 0, 0.94, 0.95, 1), C.escuro, LISO); for (const x of [-0.3, 0, 0.3]) caixa(x, 1.34, 0.6, 0.09, 0.96, 0.07, cal2, REBOCO); });
        vaso(X - 0.35, h, d * 0.26, 0.7, C.terracota); agave(X - 0.35, h + 0.4, d * 0.26, 0.8); vaso(X + 0.4, h, d * 0.3, 0.55, C.turquesa); agave(X + 0.4, h + 0.3, d * 0.3, 0.6);
      } else if (!q.c && !q.sombra) { tapete(matriz(X, h + 0.05, d * 0.12, 0.15, Math.min(larga, 1.7), 1, 2.1), k + 1); for (const [a, b] of [[-0.4, 0.9], [0.4, 0.95]]) if (larga > 1.4) bloco(X + a, h + 0.05, d * 0.12 - b, 0.5, 0.2, 0.36, PANOS[(k + (a > 0 ? 3 : 6)) % 8], LISO, 0.09); }
      if (q.varal) { const y = h + 1.75, z = -d / 2 + 0.8, a = Math.min(larga / 2, 2); for (const s of [-1, 1]) vara([X + s * a, h, z], [X + s * a, y + 0.1, z], 0.05, C.madeira); vara([X - a, y, z], [X + a, y, z], 0.015, C.madeiraE, LISO, 3); for (let i = 0; i < 4; i++) roupa.push({ m: base.clone().multiply(matriz(X - a + (i + 0.5) * a / 2, y, z, 0, a * 0.4, 0.8 + 0.3 * ((i * 2 + k) % 3) / 2, 1)), cor: [C.creme, C.turqC, C.terracota, C.ouro][(i + k) % 4], x: cx, z: cz }); }
      if (w > 4.2 && !q.c) { const s = q.a && q.a[0] === 0 ? 1 : -1; jarro(s * (w / 2 - 0.6), h, -d / 2 + 0.6, 0.85, [C.terracota, C.barro[6]][k % 2], C.creme); jarro(s * (w / 2 - 1.15), h, -d / 2 + 0.5, 0.55, C.barro[4]); }
      if (k % 4 === 1) { vara([-w / 2 - 0.22, 0, d * 0.05], [-w / 2 + 0.05, h + 0.95, d * 0.05], 0.045, C.madeiraC); vara([-w / 2 - 0.22, 0, d * 0.05 + 0.5], [-w / 2 + 0.05, h + 0.95, d * 0.05 + 0.5], 0.045, C.madeiraC); for (let i = 1; i < h * 2; i++) vara([-w / 2 - 0.22 + i * 0.135 / h, i * 0.48, d * 0.05], [-w / 2 - 0.22 + i * 0.135 / h, i * 0.48, d * 0.05 + 0.5], 0.03, C.madeiraC, MADEIRA, 4); }
    });
  }
  const roupa = []; // varais: viram pano ao vento no fim

  // Rocha de arenito: facetada, topo gasto e faixas deitadas
  const ROCHA = [lin('#a18a74'), lin('#d0bca2')];
  const corRocha = (y0, h) => (x, y, z) => vezes(mist(ROCHA[0], ROCHA[1], 0.25 + y * 0.6), 0.9 + 0.2 * Math.abs(Math.sin(y * h * 3.1 + 0.5 * Math.sin(x * 3) + y0)));
  const pedras = Array.from({ length: 5 }, (_, k) => { const g = lisa(1), p = g.attributes.position, r = sorteio(60 + k); for (let i = 0; i < p.count; i++) { const f = 0.78 + 0.42 * r(); p.setXYZ(i, p.getX(i) * f, Math.min(0.72, p.getY(i) * f * 1.05), p.getZ(i) * f); } const q = g.toNonIndexed(); q.computeVertexNormals(); return q; });
  const rocha = (x, y, z, r, e, alto = 0.85, k = 0) => forma(pedras[Math.floor(r * 10) % 5], matriz(x, y + e * alto * 0.25, z, r, e, e * alto, e * 0.88), corRocha(k, e * alto), LISO);
  function mesa(x, y, z, r, e) { // pilha de camadas gastas pelo vento
    const s = sorteio(Math.floor(r * 1e4)); let h = y - 0.6; const n = 3 + Math.floor(s() * 3);
    for (let k = 0; k < n; k++) { const a = e * (1.15 - 0.13 * k) * (0.88 + 0.26 * s()), t = 0.75 + s() * 0.9, topo = 0.9; const g = feita(`c${k % 3}`, () => { const q = new THREE.CylinderGeometry(topo, 1, 1, 9, 1).translate(0, 0.5, 0), p = q.attributes.position, m = sorteio(k + 5), fator = Array.from({ length: 9 }, () => 0.8 + 0.38 * m()); for (let i = 0; i < p.count; i++) { const an = Math.round(((Math.atan2(p.getX(i), p.getZ(i)) + 6.2832) % 6.2832) / 0.6981) % 9; p.setX(i, p.getX(i) * fator[an]); p.setZ(i, p.getZ(i) * fator[an]); } const u = q.toNonIndexed(); u.computeVertexNormals(); return u; });
      forma(g, matriz(x + (s() - 0.5) * 0.3 * e, h, z + (s() - 0.5) * 0.3 * e, r + k * 0.5, a, t, a * 0.82), (X, Y) => vezes(mist(ROCHA[0], ROCHA[1], 0.3 + 0.12 * k + 0.4 * Y), k % 2 ? 0.92 : 1.05), LISO); h += t * 0.96; }
  }
  return { massas, em, local, forma, matriz, bloco, caixa, vara, tubo, bola, bolinha, torno, chapa, deitada, arcada, vao, moldura, toldo, tapete, palmeira, jarro, cesto, agave, vaso, lampiao, camelo, casa, cupula, janela, peitoril, roupa, rocha, mesa, geometria, folhaGeo, usar(novo, y = 0) { id = novo; chao = y; } };
}
