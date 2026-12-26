// Construções de Cinzal: bloco de basalto, chapa de metal, chaminé e brasa. As peças básicas vêm de ../miragem/pecas.js.
import { criarPecas, lin, mist, vezes } from '../miragem/pecas.js';
import { sorteio } from './planta.js';
export { lin, mist, vezes };
export const ROCHA = 0, PEDRA = 1, METAL = 2, LISO = 3, BRASA = 4;
export const C = {
  pedra: ['#8a8583', '#7d7a7c', '#8b8078', '#767477', '#857970', '#908b87'].map(lin), pedraC: lin('#a39d98'), pedraE: lin('#5b5757'), pe: lin('#4a4443'),
  metal: ['#7e8086', '#8a7a6c', '#6e7278', '#8d6b58', '#77787a'].map(lin), aco: lin('#a0a4aa'), ferro: lin('#55565b'), ferroE: lin('#3d3c40'), ferrugem: lin('#8f5a42'), latao: lin('#b08c56'),
  escuro: lin('#2b2726'), carvao: lin('#332f30'), madeira: lin('#6d5546'), pano: lin('#8b4336'), panoE: lin('#4a4245'), creme: lin('#c9bfb2'), agua: lin('#5f8a94'), rocha: [lin('#4d494b'), lin('#7f7875')],
  brasa: [1.0, 0.33, 0.07], brasaC: [1.0, 0.62, 0.2], brasaE: [0.62, 0.13, 0.03],
};

export function criarPredios(THREE) {
  const K = criarPecas(THREE), { em, local, forma, matriz, bloco, caixa, vara, tubo, bola, bolinha, chapa, deitada, geometria } = K, fumaca = [];
  const mundo = (it, x, z) => { const c = Math.cos(it.r || 0), s = Math.sin(it.r || 0); return [it.x + x * c + z * s, it.z - x * s + z * c]; };
  const solta = (it, x, y, z, e = 1) => { const [a, b] = mundo(it, x, z); fumaca.push([a, y, b, e]); };
  const pe = (y, a) => mist(mist(a, C.pe, 0.55), a, y / 1.7);
  function corrente(a, b, barriga = 0.4, e = 0.1) { // elos alternados
    const n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (e * 2.3))); let p = a;
    for (let k = 1; k <= n; k++) { const t = k / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - barriga * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; vara(p, q, e * (k % 2 ? 0.62 : 0.34), k % 2 ? C.ferro : C.aco, METAL, 4); p = q; }
  }
  function lanterna(x, y, z, e = 1) { caixa(x, y, z, 0.24 * e, 0.3 * e, 0.24 * e, C.brasaC, BRASA); for (const s of [-1, 1]) for (const t of [-1, 1]) caixa(x + s * 0.12 * e, y - 0.02, z + t * 0.12 * e, 0.05 * e, 0.36 * e, 0.05 * e, C.ferroE, METAL); forma(tubo(4, 0.2, false), matriz(x, y + 0.32 * e, z, Math.PI / 4, 0.25 * e, 0.17 * e, 0.25 * e), C.ferroE, METAL); caixa(x, y - 0.07 * e, z, 0.3 * e, 0.07 * e, 0.3 * e, C.ferroE, METAL); }
  function janela(x, y, z, w = 0.7, h = 0.62) { forma(chapa, matriz(x, y, z + 0.015, 0, w, h, 1), (a, b) => mist(C.brasaE, C.brasa, 0.75 - b), BRASA); for (let k = -1; k <= 1; k++) caixa(x + k * w * 0.27, y - h / 2, z + 0.03, 0.06, h, 0.05, C.ferroE, METAL); caixa(x, y + h / 2, z + 0.06, w + 0.36, 0.18, 0.26, C.pedraC, PEDRA); caixa(x, y - h / 2 - 0.13, z + 0.05, w + 0.24, 0.13, 0.2, C.pedraC, PEDRA); }
  function porta(x, z, w = 1.1, h = 1.95) {
    bloco(x, 0, z + 0.04, w + 0.7, h + 0.1, 0.24, C.pedraE, PEDRA, 0.05); bloco(x, h, z + 0.1, w + 1, 0.42, 0.44, C.pedraC, PEDRA, 0.07); caixa(x, 0, z + 0.12, w, h, 0.1, C.metal[1], METAL); caixa(x, 0, z + 0.16, 0.05, h, 0.06, C.escuro, LISO);
    for (const y of [0.35, 1.0, 1.65]) caixa(x, y * h / 1.95, z + 0.16, w, 0.13, 0.06, C.ferro, METAL); for (const s of [-1, 1]) forma(bolinha, matriz(x + s * 0.13, h * 0.52, z + 0.24, 0, 0.055), C.latao, LISO); bloco(x, 0, z + 0.36, w + 0.6, 0.14, 0.5, C.pedraC, PEDRA, 0.04);
  }
  function chamine(it, x, y, z, h, e = 0.8) { bloco(x, y, z, e, h, e, (a, b) => mist(C.pedra[1], C.pedraE, b / h), PEDRA, 0.06, e * 0.08); for (const t of [0.35, 0.8]) bloco(x, y + h * t, z, e * 1.02, 0.14, e * 1.02, C.ferrugem, METAL, 0.03); for (const s of [-1, 1]) caixa(x + s * e * 0.34, y + h, z, 0.12, 0.26, e * 0.7, C.ferroE, METAL); caixa(x, y + h - 0.02, z, e * 0.62, 0.1, e * 0.62, C.brasa, BRASA); bloco(x, y + h + 0.24, z, e * 1.12, 0.12, e * 1.12, C.ferro, METAL, 0.04); solta(it, x, y + h + 0.5, z, e); }
  function cano(pts, r, cor = C.metal[3]) { for (let k = 1; k < pts.length; k++) { vara(pts[k - 1], pts[k], r, cor, METAL, 7); if (k < pts.length - 1) forma(bola, matriz(...pts[k], 0, r * 1.25), C.ferro, METAL); } }
  function engrenagem(x, y, z, r, cor, gira = 0) { forma(tubo(14), matriz(x, y, z, 0, r, 0.18, r, Math.PI / 2), cor, METAL); for (let k = 0; k < 10; k++) { const a = k * 0.6283 + gira; caixa(x + Math.sin(a) * r, y + Math.cos(a) * r - 0.11, z + 0.09, 0.26, 0.24, 0.18, cor, METAL, 0, 0, -a); } forma(tubo(8), matriz(x, y, z + 0.12, 0, r * 0.32, 0.16, r * 0.32, Math.PI / 2), C.latao, METAL); }
  // telhas de chapa: água inclinada com nervuras. l: comprimento em x, p: caimento em z
  function agua(x, y, z, l, p, inc, cor) { local(x, y, z, 0, () => { bloco(0, 0, 0, l, 0.12, p, cor, METAL, 0.03); const n = Math.round(l / 0.9); for (let k = 0; k <= n; k++) caixa((k / n - 0.5) * (l - 0.12), 0.1, 0, 0.1, 0.09, p, vezes(cor, 1.18), METAL); }, 1, inc); }
  const meiaCana = new THREE.CylinderGeometry(1, 1, 1, 12, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), meiaLua = geometria([0, 0, 0, ...Array.from({ length: 13 }, (_, k) => [Math.cos(k / 12 * Math.PI), Math.sin(k / 12 * Math.PI), 0]).flat()], Array.from({ length: 12 }, (_, k) => [0, k + 1, k + 2]).flat(), new Array(14).fill([0, 0, 1]).flat());
  function abobada(x, y, z, r, alto, l, cor, luz = true) { // eixo em z
    forma(meiaCana, matriz(x, y, z, 0, r, alto, l), cor, METAL); const n = Math.max(2, Math.round(l / 1.3)); for (let k = 0; k <= n; k++) forma(meiaCana, matriz(x, y, z + (k / n - 0.5) * (l - 0.2), 0, r + 0.08, alto + 0.08, 0.2), C.ferro, METAL);
    for (const s of [-1, 1]) { forma(meiaLua, matriz(x, y, z + s * (l / 2 - 0.02), s > 0 ? 0 : Math.PI, r, alto, 1), C.pedraE, PEDRA); if (luz) forma(meiaLua, matriz(x, y + 0.12, z + s * (l / 2 + 0.01), s > 0 ? 0 : Math.PI, r * 0.55, alto * 0.55, 1), C.brasa, BRASA); }
  }

  function casa(it, k, id) {
    const r = sorteio(900 + k * 13), { w, d, h, t } = it, cor = C.pedra[(k * 5 + 2) % 6], met = C.metal[(k * 3 + 1) % 5], lado = r() < 0.5 ? -1 : 1;
    em(id, it.x, 0, it.z, it.r, () => {
      bloco(0, -0.3, 0, w, h + 0.3, d, (a, b) => pe(b, cor), PEDRA, 0.09, 0.1); bloco(0, -0.3, 0, w + 0.24, 0.8, d + 0.24, C.pedraE, PEDRA, 0.1); bloco(0, h - 0.12, 0, w + 0.2, 0.32, d + 0.2, C.pedraC, PEDRA, 0.07);
      if (k % 2) for (const s of [-1, 1]) for (const q of [-1, 1]) { caixa(s * (w / 2 - 0.16), 0.4, q * (d / 2 - 0.12), 0.42, h - 0.55, 0.3, met, METAL); }
      else for (const s of [-1, 1]) bloco(s * (w / 2 - 0.3), 0, d / 2, 0.62, h, 0.34, (a, b) => pe(b, C.pedra[(k + 1) % 6]), PEDRA, 0.06, 0.05); // contraforte
      const px = w > 4.4 ? lado * w * 0.18 : 0; porta(px, d / 2 - 0.02); if (w > 4.4) janela(-lado * w * 0.26, 1.55, d / 2 - 0.05); caixa(px + lado * 0.95, 1.95, d / 2 + 0.2, 0.08, 0.08, 0.42, C.ferroE, METAL); lanterna(px + lado * 0.95, 1.5, d / 2 + 0.36, 0.9);
      local(0, 0, 0, Math.PI, () => { janela(w * 0.22, 1.6, d / 2 - 0.05); janela(-w * 0.22, 1.6, d / 2 - 0.05); }); for (const s of [-1, 1]) local(0, 0, 0, s * Math.PI / 2, () => janela(0, 1.6, w / 2 - 0.05, 0.6, 0.6));
      const y = h + 0.2;
      if (t === 0) { bloco(0, y, 0, w - 0.3, 0.12, d - 0.3, met, METAL, 0.03); for (let q = 0; q < 4; q++) caixa((q / 3 - 0.5) * (w - 0.7), y + 0.1, 0, 0.16, 0.1, d - 0.35, C.ferro, METAL); bloco(-lado * w * 0.22, y + 0.1, -d * 0.18, 1.2, 0.5, 1, C.metal[(k + 2) % 5], METAL, 0.05); for (let q = 0; q < 3; q++) caixa(-lado * w * 0.22, y + 0.6, -d * 0.18 - 0.3 + q * 0.3, 1, 0.06, 0.14, C.brasa, BRASA); chamine(it, lado * w * 0.3, y, -d * 0.24, 1.7, 0.75); }
      else if (t === 1) { const a = 0.42, p = (d / 2 + 0.3) / Math.cos(a); for (const s of [-1, 1]) agua(0, y + Math.sin(a) * p / 2 - 0.04, s * (d / 4 + 0.13), w + 0.35, p, s * a, met); caixa(0, y + Math.tan(a) * (d / 2 + 0.28) - 0.04, 0, w + 0.5, 0.2, 0.34, C.ferro, METAL); for (const s of [-1, 1]) forma(K.empena ??= geometria([-0.5, 0, 0, 0.5, 0, 0, 0, 1, 0], [0, 1, 2]), matriz(s * w / 2, y - 0.02, 0, s * Math.PI / 2, d + 0.2, Math.tan(a) * (d / 2 + 0.1), 1), C.pedraE, PEDRA); chamine(it, lado * w * 0.28, y + 0.2, -d * 0.16, 2.1, 0.8); }
      else if (t === 2) { bloco(0, y, 0, w * 0.78, 0.55, d * 0.78, cor, PEDRA, 0.08); bloco(0, y + 0.55, 0, w * 0.5, 0.5, d * 0.5, C.pedraC, PEDRA, 0.08); caixa(0, y + 1.02, 0, w * 0.36, 0.06, d * 0.36, C.brasa, BRASA); for (let q = -1; q <= 1; q++) { caixa(q * w * 0.12, y + 1.04, 0, 0.08, 0.1, d * 0.4, C.ferroE, METAL); caixa(0, y + 1.04, q * d * 0.12, w * 0.4, 0.1, 0.08, C.ferroE, METAL); } for (const s of [-1, 1]) for (const q of [-1, 1]) bloco(s * (w / 2 - 0.35), y, q * (d / 2 - 0.35), 0.5, 0.75, 0.5, C.pedraE, PEDRA, 0.06, 0.08); }
      else if (t === 3) { abobada(0, y, 0, w / 2 - 0.12, Math.min(1.7, w * 0.36), d - 0.1, met); cano([[lado * (w / 2 + 0.22), 0.1, -d * 0.2], [lado * (w / 2 + 0.22), y + 0.55, -d * 0.2], [lado * w * 0.3, y + 1.3, -d * 0.2]], 0.15); chamine(it, -lado * w * 0.24, y + 0.7, -d * 0.24, 1.7, 0.66); }
      else { agua(0, y + 0.5, 0.05, w + 0.3, d / Math.cos(0.24) + 0.25, 0.24, met); bloco(0, y, -d / 2 + 0.25, w - 0.2, 0.95, 0.4, C.pedraE, PEDRA, 0.05); for (const s of [-1, 1]) forma(K.cunha ??= geometria([-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 0, 0, -0.5, 0, 0, -0.5, 1, 0], [0, 1, 2, 3, 4, 5]), matriz(s * w / 2, y, 0, Math.PI / 2, -d, 1.05, 1), C.pedraE, PEDRA); chamine(it, lado * w * 0.26, y, -d * 0.28, 2.3, 0.95); cano([[lado * w * 0.26, y + 1.9, -d * 0.28], [-lado * w * 0.24, y + 1.9, -d * 0.28], [-lado * w * 0.24, y + 0.6, -d * 0.28]], 0.13); }
    });
  }
  return { ...K, K, corrente, lanterna, janela, porta, chamine, cano, engrenagem, agua, abobada, casa, fumaca, solta, pe };
}
