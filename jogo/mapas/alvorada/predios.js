// Construções de Alvorada Branca: iglu de blocos, casa de pedra clara com telhado de neve, pele, pingente e tocha azul. As peças básicas vêm de ../miragem/pecas.js.
import { criarPecas, lin, mist, vezes } from '../miragem/pecas.js';
import { sorteio } from './planta.js';
export { lin, mist, vezes };
export const NEVE = 0, PEDRA = 1, MADEIRA = 2, LISO = 3, LUZ = 4;
export const C = {
  pedra: ['#a9b5c4', '#b3b6bf', '#9fb0c4', '#b9bcc2', '#a4adba'].map(lin), pedraC: lin('#c3ccd8'), pedraE: lin('#74849a'), pe: lin('#66788f'),
  gelo: lin('#8fbbd6'), geloC: lin('#b4d6e6'), geloE: lin('#5d8fb3'), neve: lin('#dde7f0'), neveS: lin('#bccddf'),
  madeira: ['#7a5b48', '#6b5145', '#856650', '#735244'].map(lin), madeiraE: lin('#4b3a35'), madeiraC: lin('#a07f60'), ferro: lin('#525a68'), aco: lin('#97a3b2'), escuro: lin('#2c3040'), carvao: lin('#33343c'),
  pele: ['#8c6b52', '#a98a6b', '#6d5546', '#b9a58c'].map(lin), osso: lin('#d9cfbb'), peixe: lin('#8ba0ae'), rocha: [lin('#69788c'), lin('#9aa8b9')],
  telha: ['#8a5a45', '#5d6f86', '#7a5b48', '#9a6a4c'].map(lin), vermelho: lin('#a3463f'), azul: lin('#3f6391'), ouro: lin('#c79c56'), porta: ['#9a4c3e', '#3f6a8a', '#a8743f', '#4c6f6a'].map(lin),
  quente: [1.0, 0.52, 0.18], quenteC: [1.0, 0.74, 0.38], brasa: [0.95, 0.3, 0.07], chama: [0.32, 0.72, 1.0], chamaC: [0.75, 0.95, 1.0], chamaE: [0.1, 0.35, 0.85],
};

export function criarPredios(THREE) {
  const K = criarPecas(THREE), { em, local, forma, matriz, bloco, caixa, vara, tubo, bola, bolinha, chapa, geometria } = K, S = Math.PI, fumaca = [], brilhos = [], flamulas = [];
  const mundo = (it, x, z) => { const c = Math.cos(it.r || 0), s = Math.sin(it.r || 0); return [it.x + x * c + z * s, it.z - x * s + z * c]; };
  const solta = (it, x, y, z, e = 1) => { const [a, b] = mundo(it, x, z); fumaca.push([a, y, b, e]); };
  const brilho = (it, x, z, r, azul = 0) => { const [a, b] = mundo(it, x, z); brilhos.push([a, b, r, azul]); }; // mancha de luz no chão
  const pe = (y, a) => mist(mist(a, C.pe, 0.5), a, y / 1.6);
  const pingente = geometria([-0.87, 0, 0.5, 0.87, 0, 0.5, 0, 1, 0, 0, 0, -1], [0, 1, 2, 1, 3, 2, 3, 0, 2]), cristal = tubo(5, 0.72, false), bico = tubo(5, 0.02, false);
  function pingentes(x0, x1, y, z, k = 0, passo = 0.42) { const n = Math.max(2, Math.round((x1 - x0) / passo)); for (let i = 0; i <= n; i++) { const h = 0.16 + 0.34 * Math.abs(Math.sin(i * 2.3 + k * 1.7)); forma(pingente, matriz(x0 + (x1 - x0) * i / n, y, z, 0, 0.065, -h, 0.065), (a, b) => mist(C.neve, C.gelo, b), LISO); } }
  function gelo(x, y, z, r, h, giro = 0, inc = 0, cor = C.gelo) { local(x, y, z, giro, () => { forma(cristal, matriz(0, 0, 0, 0, r, h * 0.74, r), (a, b) => mist(C.geloE, cor, 0.25 + b), LISO); forma(bico, matriz(0, h * 0.74, 0, 0, r * 0.72, h * 0.26, r * 0.72), (a, b) => mist(cor, C.neve, b), LISO); }, 1, inc); }
  const cristais = (r, e, n) => { for (let k = 0; k < n; k++) { const a = r + k * 2.4; gelo(k ? Math.sin(a) * e * 0.42 : 0, -0.1, k ? Math.cos(a) * e * 0.42 : 0, e * (k ? 0.17 : 0.24), e * (k ? 0.55 + 0.4 * ((k * 7) % 5) / 5 : 1.5), a, k ? 0.42 : 0.08, k % 2 ? C.gelo : C.geloC); } forma(bola, matriz(0, 0, 0, 0, e * 0.72, e * 0.16, e * 0.66), C.neve, NEVE); };
  const monte = (x, z, e, alto = 0.5) => { forma(bola, matriz(x, 0, z, 0, e, e * alto, e * 0.86), (a, b) => mist(C.neveS, C.neve, b * 1.4), NEVE); forma(bolinha, matriz(x + e * 0.6, 0, z + e * 0.3, 0, e * 0.6, e * alto * 0.62, e * 0.55), (a, b) => mist(C.neveS, C.neve, b * 1.4), NEVE); };
  const fogo = (x, y, z, e, azul = false) => { const [a, b] = azul ? [C.chamaC, C.chamaE] : [C.quenteC, C.brasa]; for (let k = 0; k < 5; k++) { const g = k * 1.4, d = k ? 0.22 * e : 0, h = e * (k ? 0.7 : 1.25); forma(bico, matriz(x + Math.sin(g) * d, y, z + Math.cos(g) * d, g, 0.2 * e, h, 0.2 * e), (p, q) => mist(a, b, q * 1.15), LUZ); } };
  function lanterna(x, y, z, e = 1) { caixa(x, y, z, 0.24 * e, 0.3 * e, 0.24 * e, C.quenteC, LUZ); for (const s of [-1, 1]) for (const t of [-1, 1]) caixa(x + s * 0.12 * e, y - 0.02, z + t * 0.12 * e, 0.05 * e, 0.36 * e, 0.05 * e, C.madeiraE, MADEIRA); forma(tubo(4, 0.25, false), matriz(x, y + 0.32 * e, z, S / 4, 0.26 * e, 0.16 * e, 0.26 * e), C.neve, LISO); caixa(x, y - 0.07 * e, z, 0.3 * e, 0.07 * e, 0.3 * e, C.madeiraE, MADEIRA); }
  function janela(x, y, z, w = 0.72, h = 0.7) { // acesa por dentro, moldura de madeira e neve no parapeito
    forma(chapa, matriz(x, y, z + 0.02, 0, w, h, 1), (a, b) => mist(C.quente, C.quenteC, 0.5 + b), LUZ); caixa(x, y - h / 2, z + 0.03, 0.06, h, 0.05, C.madeiraE); caixa(x, y - 0.03, z + 0.03, w, 0.06, 0.05, C.madeiraE);
    for (const s of [-1, 1]) caixa(x + s * (w / 2 + 0.05), y - h / 2 - 0.05, z + 0.04, 0.13, h + 0.12, 0.14, C.madeira[0]); caixa(x, y + h / 2, z + 0.05, w + 0.3, 0.13, 0.2, C.madeira[0]); caixa(x, y - h / 2 - 0.12, z + 0.08, w + 0.3, 0.1, 0.24, C.madeira[0]); caixa(x, y - h / 2 - 0.03, z + 0.09, w + 0.24, 0.09, 0.2, C.neve, LISO); caixa(x, y + h / 2 + 0.12, z + 0.05, w + 0.26, 0.08, 0.18, C.neve, LISO);
  }
  function pele(m, k) { forma(K.couro ??= geometria([-0.5, 0.42, 0, -0.3, 0.5, 0, 0.3, 0.5, 0, 0.5, 0.42, 0, 0.34, 0.1, 0, 0.44, -0.4, 0, 0.26, -0.3, 0, 0, -0.5, 0, -0.26, -0.3, 0, -0.44, -0.4, 0, -0.34, 0.1, 0, 0, 0.1, 0], [11, 1, 0, 11, 2, 1, 11, 3, 2, 11, 4, 3, 11, 5, 4, 11, 6, 5, 11, 7, 6, 11, 8, 7, 11, 9, 8, 11, 10, 9, 11, 0, 10]), m, (x, y) => mist(C.pele[(k + 1) % 4], C.pele[k % 4], Math.hypot(x, y) * 2.2), NEVE); }
  function porta(x, z, k, w = 1.05, h = 1.9) {
    bloco(x, 0, z + 0.04, w + 0.5, h + 0.2, 0.26, C.madeiraE, MADEIRA, 0.05); caixa(x, 0, z + 0.12, w, h, 0.1, C.porta[k % 4]); for (const s of [-1, 0, 1]) caixa(x + s * w * 0.32, 0, z + 0.14, 0.04, h, 0.1, vezes(C.porta[k % 4], 0.7), LISO); for (const y of [0.4, 1.4]) caixa(x, y, z + 0.16, w, 0.1, 0.06, C.ferro, LISO); forma(bolinha, matriz(x + 0.3, 0.95, z + 0.22, 0, 0.06), C.ouro, LISO);
    bloco(x, h + 0.16, z + 0.3, w + 0.9, 0.12, 0.8, C.madeira[1], MADEIRA, 0.03, 0, 0, 0.18); bloco(x, h + 0.24, z + 0.32, w + 0.84, 0.18, 0.74, C.neve, NEVE, 0.08, 0.05, 0, 0.18); pingentes(x - w / 2 - 0.3, x + w / 2 + 0.3, h + 0.12, z + 0.68, k); bloco(x, 0, z + 0.4, w + 0.5, 0.12, 0.56, C.pedraC, PEDRA, 0.04);
  }
  function chamine(it, x, y, z, h, e = 0.72) { bloco(x, y, z, e, h, e, C.pedraE, PEDRA, 0.06, 0.04); bloco(x, y + h, z, e * 1.2, 0.16, e * 1.2, C.pedraC, PEDRA, 0.04); caixa(x, y + h + 0.12, z, e * 0.6, 0.06, e * 0.6, C.brasa, LUZ); bloco(x, y + h * 0.99, z - e * 0.1, e * 1.1, 0.26, e * 0.5, C.neve, NEVE, 0.08); solta(it, x, y + h + 0.45, z, e * 1.1); }
  // Telhado de duas águas com a cumeeira em x: tábua por baixo, neve grossa por cima, beiral à mostra.
  function telhado(y, w, d, inc, cor, k = 0, neve = 0.3, cobre = 1) { // cobre: quanto da água a neve ainda tapa, a partir da cumeeira
    const p = (d / 2 + 0.45) / Math.cos(inc), alto = Math.tan(inc) * (d / 2 + 0.45);
    for (const s of [-1, 1]) local(0, y + alto / 2 - Math.tan(inc) * 0.45, s * (d / 4 + 0.22), 0, () => { bloco(0, 0, 0, w + 0.9, 0.14, p, cor, MADEIRA, 0.03); const l = (p - 0.22) * cobre; for (let j = 0; cobre < 1 && j < 3; j++) caixa(0, 0.1, s * (p / 2 - 0.12 - j * 0.42), w + 0.92, 0.09, 0.1, vezes(cor, 0.72)); bloco(0, 0.12, -s * (p - 0.06 - l) / 2, w + 0.72, neve, l, (a, b, c) => mist(C.neveS, C.neve, 0.35 + b * 2), NEVE, 0.13, 0.05); }, 1, s * inc);
    const topo = y + alto - Math.tan(inc) * 0.45; bloco(0, topo + 0.06, 0, w + 0.78, 0.36, 0.62, C.neve, NEVE, 0.16, 0.05);
    for (const s of [-1, 1]) { pingentes(-w / 2 - 0.35, w / 2 + 0.35, y - Math.tan(inc) * 0.45 + 0.05, s * (d / 2 + 0.42), k + s, 0.5); forma(K.empena ??= geometria([-0.5, 0, 0, 0.5, 0, 0, 0, 1, 0], [0, 1, 2]), matriz(s * w / 2, y - 0.04, 0, s * S / 2, d, Math.tan(inc) * d / 2 + 0.05, 1), cor, MADEIRA); for (const t of [-1, 1]) vara([s * (w / 2 + 0.42), y - 0.3, t * (d / 2 + 0.5)], [s * (w / 2 + 0.42), topo + 0.62, -t * 0.36], 0.075, C.madeiraE, MADEIRA, 4); }
    return topo;
  }
  function cone(x, y, z, r, h, n = 10) { // telhado redondo com neve escorrida em gomos
    forma(tubo(n, 0.06, false), matriz(x, y, z, 0, r, h, r), C.madeira[1], MADEIRA); forma(tubo(n, 0.05, false), matriz(x, y + 0.16, z, 0, r * 0.94, h + 0.12, r * 0.94), (a, b) => mist(C.neveS, C.neve, 0.4 + b), NEVE); for (let k = 0; k < n; k++) { const a = (k + 0.5) / n * 6.2832; forma(pingente, matriz(x + Math.sin(a) * r * 0.95, y + 0.04, z + Math.cos(a) * r * 0.95, 0, 0.07, -0.2 - 0.25 * Math.abs(Math.sin(k * 2.1)), 0.07), C.gelo, LISO); } forma(bolinha, matriz(x, y + h + 0.28, z, 0, 0.16), C.ouro, LISO); }

  // ---- Iglu ---- cada fiada é de blocos soltos sobre um miolo azul, para a junta aparecer
  function cupula(x, y, z, r, alto, k, aneis = 6) {
    const s = sorteio(500 + k), pos = [], nor = [], cor = [], ind = [], P = (a, b, q) => [Math.sin(a) * Math.cos(b) * r * q, Math.sin(b) * alto * q, Math.cos(a) * Math.cos(b) * r * q]; let n0 = 0;
    forma(K.miolo ??= new THREE.SphereGeometry(1, 16, 5, 0, 6.2832, 0, S / 2), matriz(x, y, z, 0, r * 0.985, alto * 0.985, r * 0.985), C.geloE, LISO);
    for (let j = 0; j < aneis; j++) { const b0 = j / aneis * 1.4, b1 = (j + 1) / aneis * 1.4, n = Math.max(5, Math.round(15 * Math.cos((b0 + b1) / 2) * Math.min(1.15, r / 2.2))), g = s() * 6;
      for (let i = 0; i < n; i++) { const a0 = g + i / n * 6.2832, a1 = g + (i + 1) / n * 6.2832, f = 0.05 / Math.max(0.5, r * Math.cos(b0)), e = 0.028, q = 1.015 + s() * 0.02, t = mist(C.geloC, C.neve, 0.25 + s() * 0.75), m = [(a0 + a1) / 2, (b0 + b1) / 2], v = [[a0 + f, b0 + e], [a1 - f, b0 + e], [m[0], b0 + e], [a1 - f, b1 - e], [a0 + f, b1 - e], [m[0], b1 - e]];
        for (const [a, b] of v) { pos.push(...P(a, b, q)); nor.push(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)); cor.push(vezes(t, 0.86 + 0.14 * b)); } ind.push(n0, n0 + 2, n0 + 5, n0, n0 + 5, n0 + 4, n0 + 2, n0 + 1, n0 + 3, n0 + 2, n0 + 3, n0 + 5); n0 += 6; } }
    let i = 0; forma(geometria(pos, ind, nor), matriz(x, y, z), () => cor[i++], NEVE); forma(bola, matriz(x, y + alto * 0.94, z, 0, r * 0.3, alto * 0.13, r * 0.3), C.neve, NEVE);
  }
  const arcoGeo = (aneis) => K[`tunel${aneis}`] ??= (() => { const pos = [], ind = [], nor = []; for (let j = 0; j < aneis; j++) for (let i = 0; i < 7; i++) { const k = pos.length / 3, d = (j % 2) * 0.5, a0 = Math.max(0, (i - d) / 6.5) * S, a1 = Math.min(1, (i + 1 - d) / 6.5) * S; if (a1 - a0 < 0.1) continue; for (const [a, z] of [[a0 + 0.05, j + 0.05], [a1 - 0.05, j + 0.05], [a1 - 0.05, j + 0.95], [a0 + 0.05, j + 0.95]]) { pos.push(Math.cos(a) * 1.02, Math.sin(a) * 1.02, z / aneis); nor.push(Math.cos(a), Math.sin(a), 0); } ind.push(k, k + 1, k + 2, k, k + 2, k + 3); } return geometria(pos, ind, nor); })();
  const meiaCana = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true, -S / 2, S).rotateX(-S / 2).translate(0, 0, 0.5), meiaLua = geometria([0, 0, 0, ...Array.from({ length: 11 }, (_, k) => [Math.cos(k / 10 * S), Math.sin(k / 10 * S), 0]).flat()], Array.from({ length: 10 }, (_, k) => [0, k + 1, k + 2]).flat(), new Array(12).fill([0, 0, 1]).flat());
  function iglu(it, k, id) {
    const { w, d } = it, r = w / 2 - 0.1, alto = r * 0.92, zc = -d / 2 + r, zf = d / 2 - 0.05, lt = zf - zc - r * 0.75, rt = Math.min(0.95, r * 0.46), q = sorteio(700 + k * 3);
    em(id, it.x, 0, it.z, it.r, () => {
      forma(tubo(16, 0.93, true), matriz(0, -0.05, zc, 0, r * 1.12, 0.24, r * 1.12), C.neve, NEVE); cupula(0, 0.1, zc, r, alto, k, r > 2.4 ? 7 : 6);
      const z0 = zf - lt; forma(meiaCana, matriz(0, 0.35, z0, 0, rt * 0.98, rt * 1.0, lt), C.geloE, LISO); for (const s of [-1, 1]) caixa(s * rt * 0.9, 0, z0 + lt / 2, rt * 0.22, 0.4, lt, C.geloC, NEVE); let i = 0; forma(arcoGeo(3), matriz(0, 0.35, z0, 0, rt, rt, lt), () => mist(C.geloC, C.neve, ((Math.floor(i++ / 4) * 37) % 10) / 10), NEVE);
      forma(meiaLua, matriz(0, 0.35, zf + 0.01, 0, rt * 0.84, rt * 0.86, 1), (a, b) => mist(C.quenteC, C.quente, b), LUZ); caixa(0, 0, zf - 0.03, rt * 1.68, 0.36, 0.05, C.quenteC, LUZ); const c = [C.pele[k % 4], C.porta[k % 4]][k % 2]; for (const s of [-1, 1]) caixa(s * rt * 0.52, 0, zf + 0.03, rt * 0.5, rt * 0.95, 0.06, c, NEVE, 0, 0, s * 0.16); for (let j = 0; j < 7; j++) { const a = (j + 0.5) / 7 * S; bloco(Math.cos(a) * rt * 0.98, 0.35 + Math.sin(a) * rt * 0.98 - 0.13, zf + 0.02, 0.34, 0.3, 0.26, C.neve, NEVE, 0.08, 0.02, 0, 0, a - S / 2); }
      brilho(it, 0, zf + 0.9, 1.7); lanterna(rt + 0.42, 0.62, zf - 0.05, 0.95); caixa(rt + 0.42, 0, zf - 0.05, 0.1, 0.58, 0.1, C.madeiraE); solta(it, 0, 0.3 + alto, zc, 0.8);
      const m = Math.sin(0.5) * alto; if (k % 3 < 2) for (const s of [-1, 1]) local(0, 0, zc, s * 1.25, () => { forma(tubo(8), matriz(0, m + 0.15, r * 0.86, 0, 0.32, 0.12, 0.32, S / 2), C.madeira[0], MADEIRA); forma(tubo(8), matriz(0, m + 0.15, r * 0.91, 0, 0.23, 0.12, 0.23, S / 2), C.quenteC, LUZ); });
      else { vara([r * 0.55, 0.4, zc - r * 0.4], [r * 0.62, alto + 1.5, zc - r * 0.46], 0.05, C.madeiraE); flamulas.push([...mundo(it, r * 0.62, zc - r * 0.46), alto + 1.45, k]); }
      if (r > 2.4) { cupula(-r * 0.92, 0.05, zc + r * 0.62, r * 0.48, r * 0.46, k + 40, 4); } if (q() < 0.5) monte(-r * 0.95, zc - r * 0.5, 0.7);
    });
  }

  // ---- Casa ---- frente em +z, centro no chão
  function casa(it, k, id) {
    if (it.t === 'iglu') return iglu(it, k, id);
    const q = sorteio(900 + k * 13), { w: W, d: D, h, t } = it, w = W - 0.5, d = D - 0.5, cor = C.pedra[(k * 3 + 1) % 5], mad = C.madeira[k % 4], lado = q() < 0.5 ? -1 : 1;
    em(id, it.x, 0, it.z, it.r, () => {
      bloco(0, -0.2, 0, w + 0.22, 0.75, d + 0.22, C.pedraE, PEDRA, 0.1); if (t !== 2) bloco(0, -0.2, 0, w, h + 0.2, d, (a, b) => pe(b, cor), t === 3 ? MADEIRA : PEDRA, 0.08); const px = t !== 2 && w > 4 ? lado * w * 0.2 : 0;
      porta(px, d / 2 - 0.02, k); brilho(it, px, d / 2 + 1, 1.8); lanterna(px + lado * 0.98, 1.45, d / 2 + 0.3, 0.9); caixa(px + lado * 0.98, 1.88, d / 2 + 0.14, 0.07, 0.07, 0.4, C.madeiraE);
      if (t !== 2) { for (const s of [-1, 1]) for (const e of [-1, 1]) caixa(s * (w / 2 - 0.05), 0.4, e * (d / 2 - 0.05), 0.3, h - 0.4, 0.3, C.madeiraE); caixa(0, h - 0.22, 0, w + 0.16, 0.24, d + 0.16, C.madeiraE); if (w > 4) janela(-lado * w * 0.25, 1.55, d / 2); local(0, 0, 0, S, () => { janela(w * 0.24, 1.55, d / 2); janela(-w * 0.24, 1.55, d / 2); }); for (const s of [-1, 1]) local(0, 0, 0, s * S / 2, () => (k + s) % 3 ? janela(0, 1.55, w / 2) : pele(matriz(0, 1.5, w / 2 + 0.05, 0, 1.3, 1.6, 1), k)); }
      if (t === 0) { const topo = telhado(h, w, d, 0.62, C.telha[k % 4], k, 0.3, [0.7, 1, 0.8][k % 3]); chamine(it, lado * w * 0.27, topo - 1.1, -d * 0.12, 1.7); }
      else if (t === 1) local(0, 0, 0, S / 2, () => { telhado(h, d, w, 0.56, C.telha[(k + 1) % 4], k, 0.3, [0.76, 0.68, 1][k % 3]); local(0, 0, 0, 0, () => chamine({ ...it, r: it.r + S / 2 }, d * 0.18, h + 0.5, lado * w * 0.2, 1.6)); for (const s of [-1, 1]) local(0, 0, 0, s * S / 2, () => janela(0, h + 0.62, d / 2, 0.6, 0.6)); });
      else if (t === 2) { const r = Math.min(w, d) / 2; forma(tubo(14, 0.96, true), matriz(0, -0.1, 0, 0, r, h + 0.7, r), (a, b) => mist(C.pe, C.geloC, 0.2 + b), PEDRA); for (const y of [0.55, h + 0.3]) forma(tubo(14, 1, true), matriz(0, y, 0, 0, r * 1.05, 0.24, r * 1.05), C.madeiraE, MADEIRA); for (const a of [1.2, -1.2, 2.5, -2.5]) local(0, 0, 0, a, () => janela(0, 1.7, r * 0.96, 0.62, 0.66)); cone(0, h + 0.5, 0, r + 0.42, r * 1.15, 12); chamine(it, r * 0.5, h + 0.8, -r * 0.4, 1.5, 0.6); }
      else if (t === 3) { // casa comprida: teto curvo de varas com neve
        const r = d / 2 + 0.25, a = r * 0.78; local(0, h - 0.05, 0, S / 2, () => { forma(meiaCana, matriz(0, 0, -w / 2 - 0.3, 0, r, a, w + 0.6), mad, MADEIRA); forma(meiaCana, matriz(0, 0.2, -w / 2 - 0.12, 0, r * 0.94, a, w + 0.24), (x, y) => mist(C.neveS, C.neve, 0.3 + y), NEVE); for (let j = 0; j < 4; j++) forma(meiaCana, matriz(0, 0.04, -w / 2 - 0.3 + j * (w + 0.4) / 3, 0, r + 0.1, a + 0.24, 0.2), C.madeiraE, MADEIRA); for (const s of [-1, 1]) { forma(meiaLua, matriz(0, 0, s * (w / 2 + 0.02), s > 0 ? 0 : S, r, a, 1), mad, MADEIRA); forma(meiaLua, matriz(0, 0.3, s * (w / 2 + 0.05), s > 0 ? 0 : S, r * 0.36, a * 0.42, 1), C.quenteC, LUZ); } });
        for (const s of [-1, 1]) pingentes(-w / 2, w / 2, h, s * r, k, 0.5); chamine(it, lado * w * 0.28, h + a * 0.75, 0, 1.2); }
      else { // teto reto carregado de neve, com ameias de gelo e a fogueira do terraço
        bloco(0, h, 0, w + 0.3, 0.3, d + 0.3, C.pedraC, PEDRA, 0.06); bloco(0, h + 0.26, 0, w - 0.1, 0.26, d - 0.1, C.neve, NEVE, 0.12, 0.05); for (const s of [-1, 1]) for (const e of [-1, 1]) bloco(s * w / 2, h + 0.28, e * d / 2, 0.62, 0.8, 0.62, C.gelo, PEDRA, 0.08, 0.06); for (let j = 1; j < 4; j++) for (const s of [-1, 1]) bloco((j / 4 - 0.5) * w, h + 0.28, s * d / 2, 0.55, 0.46, 0.4, C.geloC, PEDRA, 0.07); for (const s of [-1, 1]) pingentes(-w / 2, w / 2, h + 0.04, s * (d / 2 + 0.13), k, 0.5);
        const x = -lado * w * 0.2; forma(tubo(7), matriz(x, h + 0.46, -0.2, 0, 0.55, 0.18, 0.55), C.pedraE, PEDRA); fogo(x, h + 0.62, -0.2, 0.6); solta(it, x, h + 1.3, -0.2, 0.7); for (const e of [-0.9, 0.9]) vara([x + e, h + 0.4, -0.9], [x + e * 0.92, h + 2, -0.9], 0.05, C.madeiraE); vara([x - 0.9, h + 1.95, -0.9], [x + 0.9, h + 1.95, -0.9], 0.04, C.madeiraE); pele(matriz(x, h + 1.3, -0.86, 0, 1.35, 1.25, 1), k + 1); bloco(lado * w * 0.27, h + 0.45, d * 0.14, 0.9, 0.42, 0.7, C.madeira[2], MADEIRA, 0.05); }
      if (k % 2) monte(-lado * (w / 2 + 0.1), -d * 0.2, 0.62);
    });
  }
  return { ...K, K, pingentes, gelo, cristais, monte, fogo, lanterna, janela, pele, porta, chamine, telhado, cone, cupula, casa, flamulas, meiaCana, meiaLua, fumaca, brilhos, solta, brilho, pe };
}
