// Os primeiros sete monstros; os outros da região do mato estão em bichos-mato.js. Cada `montar(c, estado, i, t)` desenha um quadro; i = quadro, t = i / quadros.
import * as THREE from 'three';
import { V, TAU, mt, em, tomba, sen, LADOS, pata, CONTORNO } from './bicho.js';
import { NOVOS } from './bichos-mato.js';

// ---------------------------------------------------------------- Tatu-Bolota: a casca é uma bolota, com o cabinho no rabo
const tatu = {
  id: 'tatu-bolota', passo: 1.5, ritmo: [1.1, 2.4], sombra: 0.62, contorno: CONTORNO,
  cores: { copa: '#a3714a', copa2: '#7f5438', noz: '#d69a55', faixa: '#f0d9a8', pele: '#e3b795', barriga: '#f3dcc0', dentro: '#e79a90', nariz: '#c9655f', folha: '#8fae5a', unha: '#f4ead6' },
  tintas: { e: '#3b2620', b: '#fffaf0', i: '#8a5636' }, olhos: { aberto: ['.eee.', 'ebbee', 'ebbee', 'eeeee', 'eiiie', '.eee.'], fechado: ['e..e', '.ee.'] },
  montar(c, est, i, t) {
    const casca = (M, r, pts, op) => c.tubo(M, pts, r, (u, v) => {
      if (op.barriga && u > 0.57 && u < 0.93) return 'barriga';
      if (v < 0.44) return (Math.floor(u * 22) + Math.floor(v * 16)) % 2 ? 'copa' : 'copa2';
      if (v < 0.76) return Math.floor((v - 0.44) / 0.053) % 2 ? 'noz' : 'faixa';
      return 'noz';
    }, { nu: 44, nv: 38, tipo: 'couro', e0: 0.42, e1: op.e1, semente: 2 });
    const cabinho = (M) => { c.tubo(M, [[0, 0, 0], [0, 3, -5], [0, 8, -7]], (v) => 2.1 - v * 0.7, 'copa2'); c.lamina(M, [[0, 6, -6], [3, 9, -9], [8, 9, -11]], 3, 0.6, 'folha'); };
    if (est === 'ataque' && i > 0 && i < 5) { // bolota rolando
      const z = [0, -3, 5, 15, 8, 0][i], y = [0, 0, 7, 3, 4, 0][i], M = mt(0, 14 + y, z, [0, 0.4, 2.2, 4.2, 5.6, 0][i]);
      casca(M, 13.6, [[0, 0, -14.5], [0, 0, 0], [0, 0, 14]], { e1: 0.42 }); cabinho(em(M, 0, 0, -14)); return;
    }
    const anda = est === 'andando', enc = est === 'ataque' ? 2.5 : 0, cai = est === 'cai', resp = est === 'parado' ? sen(t) * 0.5 : anda ? Math.abs(sen(t)) * 1.4 - 0.4 : 0;
    const C = mt(0, 17 + resp - enc, 0, anda ? sen(t * 2) * 0.03 : 0);
    casca(C, (v) => [13 + Math.sin(v * 3) * 1.2, 12.5 + Math.sin(v * 3) * 1.6], [[0, -2, -15], [0, 0.5, 0], [0, -1.5, 12]], { e1: 0.22, barriga: true });
    cabinho(em(C, 0, 1, -14, 0, anda ? sen(t) * 0.35 : 0));
    const H = em(C, 0, 0.5 - enc * 0.5, 12, cai ? -0.3 : 0.12 + (est === 'parado' ? sen(t + 0.2) * 0.05 : 0), 0, anda ? sen(t) * 0.06 : 0);
    c.bola(H, 0, 2, 2, 8.2, 7.6, 7.4, 'pele', { tipo: 'pele' });
    c.tubo(H, [[0, 0, 6], [0, -1.6, 11], [0, -2.2, 14.5]], (v) => 5 - v * 2.6, 'pele', { tipo: 'pele' }); c.bola(H, 0, -1.4, 15, 2, 1.7, 1.5, 'nariz', { tipo: 'pele' });
    c.lamina(H, [[-2.6, 8, 5], [0, 9.6, 3], [0, 11, -2]], 4.6, 1.6, 'noz', { tipo: 'couro' }); // viseira da casca
    for (const s of LADOS) {
      const O = em(H, s * 5.6, 7, -0.5, -0.25, s * 0.5, -s * (0.42 + (cai ? 0.5 : est === 'parado' && i === 2 ? 0.22 : 0)));
      c.bola(O, 0, 6, 0, 3.7, 7, 1.5, 'pele', { tipo: 'pele' }); c.bola(O, 0, 5.8, 0.9, 2.1, 5.2, 1.1, 'dentro', { tipo: 'pele' });
      for (const f of [1, -1]) {
        const [dz, dy] = anda ? pata(t + (s * f > 0 ? 0 : 0.5), 4, 3.4) : cai ? [sen(i / 3 + f * 0.2) * 2, 2] : [0, 0], x = s * 7.6, z = f > 0 ? 6.5 : -7.5;
        c.perna(null, [x, 9, z], [x, 2.6 + dy, z + dz], 4, 3.2, 0, 'pele', { tipo: 'pele' }); c.bola(null, x, 2 + dy, z + dz + 1.4, 3.4, 2.2, 4, 'pele', { tipo: 'pele' });
        for (const k of [-1, 0, 1]) c.bola(null, x + k * 1.9, 1.3 + dy, z + dz + 5, 0.9, 1, 1.4, 'unha', { nu: 8, nv: 6 });
      }
    }
    c.par(H, [5.1, 3.4, 7.6], [0.55, 0.15, 0.8], cai ? 'fechado' : 'aberto');
    if (cai) c.raiz = mt(0, [2, 14, 26, 31, 30][i], 0, 0, 0, [0.2, 1.1, 2.2, 2.95, 3.14][i]); // cai de casca para baixo, patas para cima
  },
};

// ---------------------------------------------------------------- Sapo-Lanterna: o papo é uma lanterna de papel
const sapo = {
  id: 'sapo-lanterna', passo: 1.9, ritmo: [1, 2], sombra: 0.66, contorno: CONTORNO, vivos: ['luz', 'gomo', 'luzA', 'gomoA'],
  cores: { pele: '#7fa87e', escuro: '#557f6b', barriga: '#e6e2bb', pinta: '#d98a52', olho: '#94b987', boca: '#4c6354',
    luz: ['#9a5a2c', '#c98a44', '#e0a552', '#edbd6a', '#f3cd82', '#f8dea2'], gomo: ['#94502a', '#b97838', '#cf9146', '#dba656', '#e5b768', '#eec987'],
    luzA: ['#c0702c', '#f0b04a', '#fbd068', '#ffe38a', '#fff0ae', '#fffbe0'], gomoA: ['#b8622a', '#e89a3e', '#f3b552', '#fbca68', '#ffdb84', '#fff0b8'] },
  tintas: { e: '#33302e', b: '#fffdf2', i: '#e9b04c', c: '#4c6354' }, olhos: { aberto: ['.iiii.', 'iieeii', 'ibbeei', 'ibeeei', 'iieeii', '.iiii.'], fechado: ['c...c', '.ccc.'], meio: ['cccccc', 'ieeeei', 'iieeii', '.iiii.'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', salto = est === 'andando' ? [0, 3, 10, 12, 6, 0][i] : at ? [0, 0, 6, 5, 0, 0][i] : 0;
    const achata = est === 'andando' ? [-2, 1, 1.5, 0.5, 0, -2.5][i] : at ? [-2, -3, 1, 1, 0, 0][i] : est === 'parado' ? sen(t) * 0.5 : 0;
    const papo = est === 'parado' ? [8, 10.2, 11.6, 9.8][i] : at ? [10, 12.5, 15.5, 16.5, 12, 9][i] : cai ? [9, 7, 5, 4, 4][i] : 8, aceso = (at && i > 0 && i < 5) || (est === 'parado' && i === 2), g = aceso ? 'A' : '';
    const B = mt(0, 14 + achata, -2, est === 'andando' ? [0.1, -0.35, -0.2, 0, 0.15, 0.15][i] : at ? [0.1, 0.2, -0.3, -0.2, 0, 0][i] : 0);
    c.bola(B, 0, 0, -2, 14.5, 11.5 + achata * 0.5, 14, (u, v) => (v > 0.66 ? 'barriga' : 'pele'), { nv: 20, tipo: 'couro' });
    const H = em(B, 0, 8, 5);
    c.bola(H, 0, 0, 0, 14.5, 8.6, 11.5, (u, v) => { const f = Math.cos(u * TAU); return f > -0.1 && v > 0.55 && v < 0.6 ? 'boca' : f > -0.1 && v >= 0.6 ? 'barriga' : 'pele'; }, { nu: 28, nv: 24, tipo: 'couro' });
    c.bola(H, 0, -7 - papo * 0.35, 6 + papo * 0.36, papo * 1.08, papo, papo * 0.92, (u, v) => (Math.floor(v * 9) % 2 ? 'gomo' : 'luz') + g, { nu: 24, nv: 27, tipo: 'pele', tom: aceso ? 0.35 : 0 });
    for (const [x, y, z, r] of [[4, 11, -7, 2.6], [-5, 10.6, -9, 3], [9.5, 6, -5, 2.2], [-10, 6, -4, 2], [1, 9, -14, 2.4], [-1, 8, 1, 1.8]]) c.bola(B, x, y, z, r, r * 0.7, r, 'pinta');
    for (const s of LADOS) {
      const O = em(H, s * 8.2, 8, 2.5);
      c.bola(O, 0, 0, 0, 5.8, 5.8, 5.6, 'olho', { tipo: 'couro' }); c.olho(O, [s * 0.9, 0.8, 5.4], [s * 0.3, 0.1, 0.9], cai ? 'fechado' : at && i < 2 ? 'meio' : 'aberto', s);
      const est2 = salto > 4 || cai, px = est2 ? 13 : 15, pz = est2 ? -14 : -1, py = est2 ? salto * 0.1 : 0; // perna de trás dobra no chão e estica no ar
      c.bola(null, s * 12.6, 9 + salto * 0.15 + achata, est2 ? -10 : -7, 5.4, 7.2, 8.4, 'pele', { tipo: 'couro' });
      c.perna(null, [s * 13, 6, est2 ? -13 : -10], [s * px, 1.8 + py, pz], 3.2, 2.2, 0, 'escuro', { tipo: 'couro' });
      for (const k of [-1, 0, 1]) c.tubo(null, [[s * px, 1.6 + py, pz], [s * (px + 1.5 + k * 2.6), 1.2 + py, pz + 6 - Math.abs(k)]], (v) => 1.4 + v * 0.5, 'pele', { nu: 8, nv: 6 });
      c.perna(null, [s * 9, 11 + achata, 5], [s * 10.5, 1.8 + (salto > 4 ? 2 : 0), salto > 4 ? 11 : 8], 3, 2.1, -1, 'escuro', { tipo: 'couro' });
      for (const k of [-1, 0, 1]) c.tubo(null, [[s * 10.5, 1.4 + (salto > 4 ? 2 : 0), salto > 4 ? 11 : 8], [s * 10.5 + k * 2.6, 1.1 + (salto > 4 ? 1.6 : 0), (salto > 4 ? 16 : 12.5)]], 1.4, 'pele', { nu: 8, nv: 6 });
    }
    c.raiz = cai ? mt(0, [1, 12, 22, 25, 24.5][i], 0, 0, 0, -[0.2, 1.1, 2.3, 3, 3.14][i]) : mt(0, salto, at ? [0, -3, 4, 8, 4, 0][i] : 0);
  },
};

// ---------------------------------------------------------------- Carcará-Ligeiro: topete, cara laranja e botas de pena
const carcara = {
  id: 'carcara-ligeiro', passo: 2.2, ritmo: [1.2, 2.4], sombra: 0.5, contorno: CONTORNO,
  cores: { asa: '#6f5546', ponta: '#4b3a3a', peito: '#efe2c8', risca: '#a98a6c', capuz: '#4a4048', cara: '#e58a4a', bico: '#aebcc6', gancho: '#6d7a88', perna: '#e8b64e', cauda: '#e9dcc4' },
  tintas: { c: '#38282a', e: '#38282a', i: '#f3cf62', b: '#fffdf2' }, olhos: { aberto: ['....cc', '.ccccc', 'cceebb', 'cieebb', '.ieeei', '..iii.'], fechado: ['c..c', '.cc.'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando', salto = an ? [0, 5, 10, 9, 4, 0][i] : at ? [0, 3, 8, 3, 0, 0][i] : 0;
    const incl = at ? [-0.2, -0.35, 0.1, 0.75, 0.45, 0.1][i] : an ? [0.25, 0.05, 0, 0.1, 0.2, 0.3][i] : 0.05 + sen(t) * 0.02, abre = at ? [0.2, 0.9, 1.35, 1.1, 0.5, 0.1][i] : an ? [0.05, 0.45, 0.7, 0.5, 0.25, 0.05][i] : cai ? [0.3, 0.7, 0.9, 0.9, 0.8][i] : 0;
    const baixa = an && (i === 0 || i === 5) ? -2.5 : at && i === 0 ? -2 : est === 'parado' ? sen(t) * 0.4 : 0, C = mt(0, 25 + baixa, 0, incl);
    c.bola(C, 0, 7, 0, 10, 12.5, 10.5, (u, v) => (Math.cos(u * TAU) > 0.1 ? (v > 0.42 && Math.floor(v * 22) % 3 === 0 ? 'risca' : 'peito') : 'asa'), { nu: 28, nv: 24 });
    for (const k of [-1.2, 0, 1.2]) c.lamina(C, [[k * 2, 0, -7], [k * 3.2, -5, -14], [k * 4, -9, -20]], 3.6, 1, (u, v) => (v > 0.62 ? 'ponta' : Math.floor(v * 12) % 3 ? 'cauda' : 'risca'), { nv: 14 });
    const vira = est === 'parado' ? [0, 0, 0.35, 0.35][i] : 0, H = em(C, 0, 20, 3, -incl * (at ? 0.25 : 0.8), vira, vira * 0.5);
    c.tubo(C, [[0, 12, 1], [0, 20, 3]], (v) => 8 - v * 1.5, 'peito', { e0: 0, e1: 0 });
    c.bola(H, 0, 4, 1, 8.8, 8.4, 9, (u, v) => (Math.cos(u * TAU) > 0.35 && v > 0.38 && v < 0.72 ? 'cara' : 'peito'), { nu: 28, nv: 18 });
    c.bola(H, 0, 5, 0, 9.5, 8.8, 9.6, (u, v) => (v < 0.4 + 0.12 * -Math.cos(u * TAU) ? 'capuz' : null), { nu: 24, nv: 20, tipo: 'cabelo' });
    for (const [x, y, z, w] of [[0, 14, -14, 3], [3, 11, -14.5, 2.8], [-3, 11, -14.5, 2.8], [0, 8, -14, 3]]) c.lamina(H, [[x * 0.6, y - 4, -3], [x, y - 1, -9], [x * 1.4, y + 2.5, z]], w, 1.5, 'capuz', { tipo: 'cabelo' });
    const abreBico = at && i > 1 && i < 4 ? 1.8 : 0;
    c.tubo(H, [[0, 3.6, 8], [0, 3.4, 14], [0, -0.8, 17.4]], (v) => [3.6 - v * 2.4, 3.8 - v * 2.6], (u, v) => (v < 0.32 ? 'cara' : v < 0.72 ? 'bico' : 'gancho'), { tipo: 'couro' });
    c.tubo(H, [[0, 1, 8], [0, 0.2 - abreBico, 13.5]], (v) => 2.5 - v * 1.2, 'gancho', { tipo: 'couro' });
    c.par(H, [6, 5, 7.4], [0.62, 0.05, 0.78], cai ? 'fechado' : 'aberto');
    const no = cai ? 0 : salto > 4 ? 1 : 0;
    for (const s of LADOS) {
      const A = em(C, s * 9, 13, -1, 0.12, 0, s * abre);
      c.bola(A, s * 0.8, -7, -1.5, 3, 10.5, 8.5, 'asa', { tom: 0.05 });
      for (const [k, z] of [[0, 2.5], [1, -1.5], [2, -5.5], [3, -9]]) c.lamina(A, [[s * 1, -8 - k, z * 0.7], [s * 1.6, -15 - k, z - 1], [s * 1.2, -20 - k * 1.2, z - 3]], 3.2, 1.2, (u, v) => (v > 0.55 ? 'ponta' : 'asa'));
      const pz = no ? -5 : an ? 1 : 0, py = no ? 5 : 1.4 - salto * (salto <= 4 ? 1 : 0) * 0;
      c.tubo(null, [[s * 4.5, 24 + baixa, 0], [s * 4.8, 13, no ? 2 : 1]], (v) => 5 - v * 2.2, 'peito'); // calção de penas
      c.perna(null, [s * 4.8, 15, 1], [s * 5, py, pz], 1.8, 1.6, -1, 'perna', { tipo: 'couro' });
      for (const [a, l] of [[-0.5, 6], [0, 7], [0.5, 6], [Math.PI, 4]]) c.tubo(null, [[s * 5, py, pz], [s * 5 + Math.sin(a) * l, py - (no ? 2.5 : 0.4), pz + Math.cos(a) * l]], (v) => 1.6 - v * 0.6, 'perna', { nu: 8, nv: 6 });
    }
    c.raiz = cai ? tomba([0.25, 0.9, 1.45, 1.62, 1.57][i], 9, [2, 5, 0, 0, 0][i]) : mt(0, salto, at ? [0, -3, 4, 8, 4, 0][i] : 0);
  },
};

// ---------------------------------------------------------------- Lobo-Guará: pernas de pau, orelhão e a flor da lobeira
const lobo = {
  id: 'lobo-guara', passo: 3.6, ritmo: [1, 2], sombra: 0.72, contorno: CONTORNO,
  cores: { pelo: '#d9814a', claro: '#f0b27c', branco: '#f6ead8', meia: '#4f4048', crina: '#574650', dentro: '#f2cdb4', nariz: '#41343a', flor: '#9b86c9', miolo: '#f0cc5a', boca: '#c0605a' },
  tintas: { c: '#3a2a2c', e: '#3a2a2c', i: '#f2c75a', b: '#fffdf2' }, olhos: { aberto: ['.ccc..', 'cibbc.', 'ciebec', 'cieeic', '.iiic.'], fechado: ['c..c', '.cc.'], bravo: ['....cc', '..cccc', 'ccieeb', '.iieei', '..iii.'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando', sobe = an ? Math.abs(sen(t)) * 2.4 - 1 : at ? [-6, -8, 4, 2, 0, 0][i] : est === 'parado' ? sen(t) * 0.5 : 0;
    const C = mt(0, 39 + sobe, 0, at ? [0.05, 0.12, -0.32, 0.05, 0, 0][i] : 0);
    c.tubo(C, [[0, 0.5, -15], [0, 0, -4], [0, 0.5, 6], [0, 1, 13]], (v) => [6.6 + v * 1.4, 7 + v * 2], (u, v) => (u > 0.62 && u < 0.88 ? 'claro' : 'pelo'), { nu: 24, nv: 16, e0: 0.25, e1: 0.25 });
    const nk = at ? [-2, -4, 3, 9, 4, 0][i] : 0, baixo = at ? [-5, -7, 0, -9, -4, 0][i] : cai ? -3 : 0, meneio = est === 'parado' ? sen(t + 0.25) * 0.6 : an ? sen(t * 2) * 1 : 0;
    const p0 = [0, 3, 9], p1 = [0, 10 + baixo * 0.4, 13 + nk * 0.5], p2 = [0, 17 + baixo + meneio, 16 + nk];
    c.tubo(C, [p0, p1, p2], (v) => 7.6 - v * 1.8, (u, v) => (u > 0.55 && u < 0.95 && v > 0.3 ? 'branco' : 'pelo'), { nu: 24, dorso: () => V(0, 0.5, -1) });
    c.tubo(C, [[0, 7.5, -3], [0, 12 + baixo * 0.3, 6], [0, 20 + baixo + meneio, 10.5 + nk]], (v) => [2.6 + Math.sin(v * 3) * 1.2, 3.4], 'crina', { tipo: 'cabelo', dorso: () => V(0, 1, -0.6) });
    const H = em(C, 0, 20 + baixo + meneio, 18 + nk, at ? [0.1, -0.1, -0.25, 0.2, 0.1, 0][i] : 0.06, est === 'parado' ? [0, 0, -0.3, -0.3][i] : 0), ab = at ? [0, 0.1, 0.55, 0.15, 0, 0][i] : 0;
    c.bola(H, 0, 1, 0, 8.6, 7.8, 8.4, (u, v) => (v > 0.62 ? 'branco' : 'pelo'), { nv: 18 });
    c.tubo(H, [[0, 0, 4], [0, -1.4, 11], [0, -1.8, 16.5]], (v) => [5 - v * 2.6, 4.2 - v * 1.8], (u) => (u > 0.55 && u < 0.95 ? 'branco' : 'pelo'), { nu: 20 }); c.bola(H, 0, -0.4, 17, 2, 1.7, 1.6, 'nariz', { tipo: 'couro' });
    if (ab) { const J = em(H, 0, -2.6, 4, ab); c.tubo(J, [[0, 0, 0], [0, -0.6, 10.5]], (v) => [3.4 - v * 1.2, 1.5], (u) => (u < 0.5 ? 'boca' : 'branco'), { nu: 16 }); }
    for (const s of LADOS) {
      const O = em(H, s * 5.4, 5.5, -2, -0.12, s * 0.35, -s * (0.36 + (cai ? 0.4 : at && i < 4 ? 0.25 : est === 'parado' && i === 1 ? 0.16 : 0)));
      c.tubo(O, [[0, -1, 0], [0, 7, 0], [0, 16.5, 0]], (v) => [Math.sin(Math.min(1, v * 1.15 + 0.22) * Math.PI * 0.94) * 5.2 + 0.4, 1.8 - v], 'pelo', { nv: 16, e0: 0 });
      c.tubo(O, [[0, 1, 1.3], [0, 7, 1.5], [0, 13.5, 0.9]], (v) => [Math.sin(Math.min(1, v * 1.1 + 0.2) * Math.PI * 0.94) * 3.3 + 0.2, 0.9], 'dentro', { nv: 14 });
    }
    const F = em(H, 6.4, 8, 3.4, 0.5, 0.5); for (let k = 0; k < 5; k++) { const a = k * TAU / 5; c.bola(F, Math.sin(a) * 2.5, Math.cos(a) * 2.5, 0, 1.9, 1.9, 0.9, 'flor', { nu: 8, nv: 8 }); } c.bola(F, 0, 0, 0.8, 1.3, 1.3, 1, 'miolo', { nu: 8, nv: 6 });
    c.par(H, [4.9, 2.6, 7], [0.55, 0.1, 0.82], cai ? 'fechado' : at ? 'bravo' : 'aberto');
    const rb = an ? sen(t) * 3 : est === 'parado' ? sen(t) * 2.4 : 0, rh = at ? 6 : 0;
    c.tubo(C, [[0, 3, -14], [rb * 0.4, 0 + rh * 0.5, -21], [rb, -9 + rh, -27], [rb * 1.4, -18 + rh * 1.6, -27]], (v) => 2.2 + Math.sin(Math.min(1, v * 1.1) * 2.6) * 3.4, (u, v) => (v > 0.66 ? 'branco' : 'pelo'), { nv: 18, tipo: 'pano', dorso: () => V(0, 1, -0.3), e1: 0.3 });
    for (const s of LADOS) for (const f of [1, -1]) {
      const fase = t + (s * f > 0 ? 0 : 0.5), [dz, dy] = an ? pata(fase, 10, 7) : at ? (f > 0 ? [[2, 0], [0, 0], [16, 14], [12, 0], [5, 0], [0, 0]][i] : [[0, 0], [1, 0], [-8, 0], [-4, 0], [0, 0], [0, 0]][i]) : cai ? [f * [0, 3, 6, 5, 5][i] + s * 2, 0] : [0, 0];
      const x = s * 4.9, z0 = f > 0 ? 9.5 : -11.5, q = V(x, 0, z0).applyMatrix4(C);
      c.perna(null, [x, q.y + 1, q.z], [x + s * 0.4, 2.4 + dy, z0 + dz], f > 0 ? 4 : 4.8, 2.1, f > 0 ? 1 + dy * 0.6 : -3 + dy * 0.4, (u, v) => (v < 0.26 ? 'pelo' : 'meia'), { nv: 16 });
      c.bola(null, x + s * 0.4, 1.9 + dy, z0 + dz + 1.6, 2.8, 2, 3.9, 'meia', { nu: 12, nv: 8 });
    }
    c.raiz = cai ? tomba([0.2, 0.8, 1.4, 1.62, 1.57][i], 7, [0, 1, 0, 0, 0][i]) : mt(0, at ? [0, 0, 5, 0, 0, 0][i] : 0, at ? [0, -4, 2, 8, 4, 0][i] : 0);
  },
};

// ---------------------------------------------------------------- Capim-Vivo: touceira de capim-dourado que espia e chicoteia
const capim = {
  id: 'capim-vivo', passo: 1.2, ritmo: [0.9, 1.8], sombra: 0.7, contorno: CONTORNO, fundoOlho: 9,
  cores: { verde: '#93b160', claro: '#b5c878', escuro: '#64864f', ouro: '#e3bd62', sombra: '#4d5f48', raiz: '#a07a58', flor: '#f3e6c4', miolo: '#df9a4c', seco: '#b99f62' },
  tintas: { e: '#352c26', i: '#fff1b0', b: '#fffdf2', a: '#f0c95c' }, olhos: { aberto: ['.aaaaa.', 'aiiiiia', 'aibbeea', 'aibeeea', 'aieeeea', 'aiiiiia', '.aaaaa.'], fechado: ['a.....a', '.aaaaa.'], bravo: ['.....aa', '..aaaaa', 'aaaibbe', 'aiiibee', 'aiiieee', '.aiiiia'], pisca: ['aaaaaaa', 'iiiiiii'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando', murcha = cai ? [0.05, 0.3, 0.65, 0.95, 1][i] : 0, pulo = an ? Math.abs(sen(t)) * 2.5 : 0;
    const vento = an ? sen(t) * 0.16 : at ? [-0.1, -0.2, 0.1, 0.3, 0.15, 0][i] : 0, sobe = 1 - murcha * 0.72, C = mt(0, 3 + pulo, 0);
    c.bola(C, 0, 9 * sobe, 0, 13, 12 * sobe, 12, 'escuro');
    for (let k = 0; k < 46; k++) {
      const a = k * 2.39996, anel = Math.sqrt((k + 0.5) / 46), fora = Math.sin(a) * anel, fr = Math.cos(a) * anel, na_cara = fr > 0.35 && Math.abs(fora) < 0.85;
      const h = (na_cara ? 12 : 40 - anel * 15) * (0.85 + ((k * 37) % 11) / 34) * (1 - murcha * 0.8), ab = (na_cara ? 9 : 7 + anel * 13) * (1 + murcha * 1.2), on = sen(t + k * 0.13) * (est === 'parado' ? 1.3 : 0.8);
      const bx = fora * 9.5, bz = fr * 9 - (na_cara ? 0 : 2), by = na_cara ? 3 : 7 * sobe, dx = fora / (anel || 1) * ab + on + vento * 6 * (k % 2), dz = fr / (anel || 1) * ab + vento * h * 0.7;
      const m = murcha > 0.5 && k % 3 ? 'seco' : ['verde', 'claro', 'escuro', 'verde'][k % 4];
      c.lamina(C, [[bx, by, bz], [bx + dx * 0.35, by + h * 0.62, bz + dz * 0.35], [bx + dx, by + h * (k % 3 ? 1 : 0.82), bz + dz]], 2.9, 0.9, (u, v) => (v > 0.74 && k % 3 === 0 ? 'ouro' : m), { nv: 9, tom: anel * 0.12 - 0.05, dorso: () => V(fora || 0.1, 0.35, fr || 0.1) });
    }
    c.bola(C, 0, 14 * sobe, 8, 11, 8.5 * sobe + 0.5, 7, 'sombra', { tipo: 'pele', tom: -0.55 }); // o escuro de onde ele espia
    for (let k = 0; k < 13; k++) { // franja cai por cima do rosto
      const x = -12 + k * 2, ap = (1 - murcha), cai2 = 4.5 + Math.abs(x) * 0.7 + (k % 3) * 1.8, on = sen(t + k * 0.21) * 0.9;
      c.lamina(C, [[x * 0.35, (26 - Math.abs(x) * 0.3) * sobe, 3], [x * 0.85, (26.5 - Math.abs(x) * 0.5) * sobe, 11 - Math.abs(x) * 0.25], [x * 1.3 + on, (26 - cai2 - Math.abs(x) * 0.35) * sobe, 16 - Math.abs(x) * 0.42 + vento * 5]], 2.3, 0.8, murcha > 0.5 ? 'seco' : ['claro', 'verde', 'verde'][k % 3], { nv: 9, tom: 0.08, dorso: () => V(0.05, 0.5, 1) });
    }
    for (let k = 0; k < 26; k++) { // saia de folhas curtas esconde a bola de baixo
      const a = k / 26 * TAU, x = Math.sin(a), z = Math.cos(a), on = sen(t + k * 0.17) * 0.8;
      c.lamina(C, [[x * 10, 9 * sobe, z * 9], [x * 15, (11 + (k % 3)) * sobe, z * 14], [x * (17 + k % 2 * 3) + on, 2.5, z * (15 + k % 2 * 3)]], 3, 0.8, murcha > 0.5 ? 'seco' : ['verde', 'claro', 'escuro', 'verde'][k % 4], { nv: 9, dorso: () => V(x, 0.8, z) });
    }
    c.par(C, [4.9, 14.6 * sobe + (est === 'parado' ? [0, 0.7, 0.7, 0][i] : 0), 14.4], [0.3, 0.05, 0.95], cai ? (i > 1 ? 'fechado' : 'aberto') : at ? 'bravo' : est === 'parado' && i === 3 ? 'pisca' : 'aberto');
    for (const [x, y, z] of [[-6, 33, 3], [7, 29, -5]]) if (murcha < 0.6) { const F = em(C, x + vento * 8, y * sobe, z + vento * 10, 0.5); for (let k = 0; k < 6; k++) c.bola(F, Math.sin(k * TAU / 6) * 2.7, 0, Math.cos(k * TAU / 6) * 2.7, 1.8, 1, 1.8, 'flor', { nu: 8, nv: 6 }); c.bola(F, 0, 0.7, 0, 1.7, 1.2, 1.7, 'miolo', { nu: 8, nv: 6 }); }
    for (const s of LADOS) { // dois chicotes
      const q = s > 0 ? 0 : 0.25, m = est === 'parado' ? sen(t + q) * 2.5 : an ? sen(t + q * 2) * 4 : 0;
      const pts = at ? [[[14, 20, 0], [21, 30, -6], [20, 42, -10]], [[13, 26, -4], [16, 40, -12], [12, 52, -20]], [[14, 28, 6], [13, 42, 14], [9, 44, 28]], [[13, 18, 14], [9, 15, 28], [4, 4, 42]], [[14, 14, 12], [15, 8, 24], [12, 3, 34]], [[14, 18, 4], [20, 24, 6], [22, 30, 8]]][i]
        : cai ? [[14, 14 * sobe, 4], [22, 9 * sobe, 8], [30, 1, 10]] : [[14, 17, 1], [21 + m * 0.4, 25, 2], [23 + m, 35, 1 + m * 0.5]];
      c.tubo(C, [[8, 9, 0], ...pts].map(([x, y, z]) => [s * x, y, z]), (v) => [2.6 - v * 1.5, 1.9 - v], (u, v) => (v > 0.78 ? 'ouro' : murcha > 0.5 ? 'seco' : 'claro'), { nv: 20, dorso: () => V(0.2, 0.3, 1) });
      for (const f of [1, -1]) { const [dz, dy] = an ? pata(t + (s * f > 0 ? 0 : 0.5), 3, 3) : [0, 0]; c.tubo(null, [[s * 6, 6, f * 5], [s * 8.5, 3.5 + dy, f * 7 + dz], [s * 11, 1.4 + dy, f * 9.5 + dz]], (v) => 2.8 - v, 'raiz', { tipo: 'couro' }); }
    }
  },
};

// ---------------------------------------------------------------- Calango de Pedra: laje nas costas, musgo e papo coral
const calango = {
  id: 'calango-de-pedra', passo: 1.7, ritmo: [0.7, 1.5], sombra: 0.8, contorno: CONTORNO,
  cores: { couro: '#a89a86', escuro: '#7f7468', pedra: '#b9b3a6', pedra2: '#94908a', musgo: '#93a862', papo: '#e08d72', barriga: '#dccdb0', unha: '#5f5650', boca: '#c9786a' },
  tintas: { c: '#3f3632', e: '#3f3632', i: '#f0b548', b: '#fffdf2' }, olhos: { aberto: ['cccccc', 'iiebbi', 'iieebi', 'iieeei', '.iiii.'], fechado: ['c...c', '.ccc.'], bravo: ['....cc', '..cccc', 'cciebb', 'iiieeb', '.iiii.'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando', on = an ? sen(t) * 0.12 : 0, ergue = at ? [-0.05, -0.42, -0.5, 0.14, 0.06, 0][i] : 0, resp = est === 'parado' ? sen(t) * 0.6 : 0, chato = cai ? [0, 1, 2, 2, 2][i] : 0;
    const C = em(mt(0, 14 + resp - chato, -8), 0, 0, 0, ergue).multiply(mt(0, 0, 8, 0, on));
    c.tubo(C, [[0, -1, -16], [0, 0, -4], [0, 0, 8], [0, 1, 16]], (v) => [10 + Math.sin(v * 3) * 5, 8.4 + Math.sin(v * 3) * 2], (u) => (u > 0.58 && u < 0.92 ? 'barriga' : 'couro'), { nu: 24, nv: 16, tipo: 'couro', e0: 0.2, e1: 0.2 });
    const pedra = (M, x, y, z, a, b, d, g, mu) => { const P = em(M, x, y, z, 0.1 * g, g, 0.12 * g); const w = (q) => Math.sign(q) * Math.min(1, Math.abs(q) * 1.45);
      c.m.grade(24, 14, (u, v, r) => { const h = v * Math.PI, q = u * TAU + g, f = 1 / Math.max(...[0, 1, 2, 3, 4].map((n) => Math.cos(q - n * TAU / 5))) * 0.86; r.set(Math.sin(q) * Math.min(1, Math.sin(h) * 1.35) * a * f, w(Math.cos(h)) * b * (1 + 0.16 * Math.sin(q + g)), Math.cos(q) * Math.min(1, Math.sin(h) * 1.35) * d * f).applyMatrix4(P); }, { mat: (u, v) => (mu && v < 0.3 + 0.07 * Math.sin(u * 25) ? 'musgo' : g % 2 ? 'pedra' : 'pedra2'), tipo: 'pano', semente: g }); };
    pedra(C, 0, 10, 9, 8.5, 6.5, 6.5, 1); pedra(C, 0, 11.5, -1, 10, 8.5, 7, 2, true); pedra(C, 0, 9.5, -11.5, 8, 6.5, 6, 3);
    for (const s of LADOS) { pedra(C, s * 11, 6.5, 6, 5, 4.6, 5.4, 4 + (s > 0)); pedra(C, s * 11.6, 6, -5, 5.4, 5, 5.8, 5 - (s > 0), s > 0); }
    const rb = an ? sen(t + 0.3) * 9 : est === 'parado' ? sen(t) * 3 : at ? [2, 8, 0, -8, -4, 0][i] : 4, rp = [[0, -1, -13], [-rb * 0.3, -4, -23], [rb * 0.2, -7, -31], [rb, -7 + (at ? 3 : 0), -38]];
    c.tubo(C, rp, (v) => 7.6 - v * 5, (u, v) => (Math.floor(v * 10) % 3 === 1 ? 'escuro' : 'couro'), { nv: 20, tipo: 'couro' }); pedra(C, rb, -6, -40, 5.4, 5.2, 5.4, 1, true);
    const H = em(C, 0, 3.5 - chato * 0.8, 17, -ergue * 0.7 + (at ? [0, -0.2, -0.35, 0.15, 0.1, 0][i] : cai ? 0.15 : 0), -on * 1.6 + (est === 'parado' ? [0, 0.12, 0.12, 0][i] : 0)), ab = at && i > 0 && i < 4 ? 0.42 : 0;
    c.bola(H, 0, 1, 5, 10.6, 7.6, 11.5, (u, v) => (v > 0.6 ? 'barriga' : 'couro'), { nu: 24, nv: 16, tipo: 'couro' });
    c.bola(H, 0, 1.6, 12.5, 7.6, 5, 6.4, (u, v) => (v > 0.62 ? 'escuro' : 'couro'), { nu: 20, nv: 14, tipo: 'couro' });
    const J = em(H, 0, -2.6, 3, ab); c.bola(J, 0, -1.4, 7, 8, 3.2, 9, (u, v) => (v < 0.42 ? 'boca' : 'barriga'), { nu: 20, nv: 12, tipo: 'couro' }); // queixo
    c.bola(H, 0, -5.5, 2.5, 5.5, 5 + resp + (at ? 2 : 0), 5, 'papo', { tipo: 'couro' });
    pedra(H, 0, 7.6, 2, 6.4, 4.4, 5.6, 2, true); for (const s of LADOS) pedra(H, s * 6.8, 7.6, 7, 4, 2.4, 4.4, 3 + (s > 0)); // sobrancelhas de laje
    c.par(H, [7.4, 3.4, 13.2], [0.5, 0.2, 0.84], cai ? 'fechado' : at ? 'bravo' : 'aberto');
    for (const s of LADOS) for (const f of [1, -1]) {
      const [dz, dy] = an ? pata(t + (s * f > 0 ? 0 : 0.5), 5, 4) : at && f > 0 ? [[0, 0], [2, 12], [4, 15], [3, 0], [1, 0], [0, 0]][i] : [0, 0], q = V(s * 10, -2, f > 0 ? 9 : -10).applyMatrix4(C), x = s * (16 + chato * 1.3), z = (f > 0 ? 11 : -10) + dz;
      c.tubo(null, [[q.x, q.y, q.z], [s * (15.5 + chato), 9 + dy - chato, z - 1], [x, 2.6 + dy, z]], (v) => 5 - v * 1.2, 'couro', { tipo: 'couro' }); c.bola(null, x, 2.2 + dy, z + 1.5, 4.4, 2.5, 4.6, 'escuro', { tipo: 'couro', nu: 12, nv: 8 });
      for (const k of [-1, 0, 1]) c.bola(null, x + k * 2.5, 1.4 + dy, z + 5.6, 1.1, 1.2, 1.7, 'unha', { nu: 8, nv: 6 });
    }
    if (cai) c.raiz = mt(0, [3, 15, 25, 28, 27][i], 0, 0, 0, [0.15, 1.1, 2.3, 3.05, 2.95][i]); // vira de costas com o peso da pedra
  },
};

// ---------------------------------------------------------------- Boitatá: noite por fora, fogo por dentro, e os olhos que guardou
const boitata = {
  id: 'boitata', passo: 4.6, ritmo: [0.6, 1.4], sombra: 1.4, contorno: CONTORNO, telas: [-117, -140, 3, 3], fundoOlho: 14, vivos: ['brasa', 'fogo', 'chama', 'miolo', 'olhinho'],
  cores: { corpo: '#5f5a86', corpo2: '#4c4870', ventre: '#efb06a', ventre2: '#e2935a', boca: '#b84a4a', dente: '#f8ecd2', chifre: '#efdcb4', osso: '#7a6f9a',
    brasa: ['#8f3030', '#b84634', '#c9523a', '#d45f40', '#dc6c48', '#e68058'], fogo: ['#a8402e', '#cf5a38', '#e0713f', '#ea8548', '#f09a55', '#f5b36c'], chama: ['#cf6a34', '#ec9445', '#f3ab51', '#f8c164', '#fbd37c', '#ffe7a8'], miolo: ['#e0983e', '#f8c964', '#fcdc84', '#ffeaa4', '#fff3c2', '#fffbe6'], olhinho: ['#4f7f92', '#7fbcc4', '#9ad3d4', '#b8e6e0', '#d6f5ec', '#f6fffb'] },
  tintas: { c: '#2f2a48', e: '#3a2430', i: '#ffd65c', a: '#f79a3e', b: '#fffdf2' },
  olhos: {
    aberto: ['.........cccc', '......ccccccc', '...ccccccccaa', '.ccccccccciia', 'ccccceebiiiia', '.cciieebbiiia', '..aiieeebiiia', '..aiieeeiiia.', '...aiieeiiia.', '....aaiiiaa..', '......aaa....'],
    fechado: ['c........c', 'cc......cc', '.cccccccc.', '...cccc...'],
  },
  montar(c, est, i, t) {
    const gelo = this.gelo, cai = est === 'cai', at = est === 'ataque', an = est === 'andando', morre = cai ? [0, 0.25, 0.6, 0.95, 1][i] : 0, f0 = an ? t : 0.1 + (est === 'parado' ? sen(t) * 0.015 : 0);
    // cabeça: y, z, e quanto olha para baixo
    const [hy, hz, hx, giro] = at ? [[138, -6, 0, -0.1], [150, -26, 0, -0.35], [128, 22, 0, 0.1], [74, 66, 0, 0.3], [84, 52, 0, 0.2], [124, 16, 0, 0.05]][i]
      : cai ? [[142, -14, 6, -0.3], [118, -4, 16, 0.1], [66, 22, 30, 0.4], [21, 34, 38, 0.1], [18, 34, 38, 0.06]][i] : [136 + (est === 'parado' ? sen(t) * 2.5 : Math.abs(sen(t)) * 3), 8, an ? sen(t + 0.1) * 5 : sen(t) * 2, 0];
    const onda = (z) => { const q = Math.min(1, Math.max(0, -z / 26)); return Math.sin((z / 74 + f0) * TAU) * 38 * q * (0.75 + 0.25 * q); };
    const chao = [-104, -88, -72, -56, -40, -24, -8].map((z, k) => [onda(z), [4, 7, 10, 12.5, 14, 15.5, 18][k], z]), alto = Math.max(0, hy - 40) / 96;
    const pts = [...chao, [hx * 0.1, 18 + 26 * alto, 4 + alto * 6], [hx * 0.4, 18 + (hy - 18) * 0.45, (at ? hz * 0.3 : cai ? hz * 0.7 : -2) - alto * 9], [hx * 0.8, hy - 24 * alto - 3, hz - 14 - (1 - alto) * 10], [hx, hy - 2, hz - 4]];
    const eixo = (v) => { const k = Math.min(1, Math.max(0, (v - 0.52) / 0.16)) * alto; return V(0, 1 - k * 0.75, -k).normalize(); };
    const raio = (v) => 2.5 + Math.sin(Math.min(1, v * 1.75) * Math.PI / 2) * 14.5 - Math.max(0, v - 0.75) * 14;
    c.tubo(null, pts, raio, (u, v) => (u > 0.6 && u < 0.9 ? (Math.floor(v * 60) % 3 ? 'ventre' : 'ventre2') : u > 0.12 && u < 0.38 && Math.floor(v * 26) % 2 ? 'corpo2' : 'corpo'), { nu: 40, nv: 120, tipo: 'pele', dorso: eixo, e0: 0.05, e1: 0.02 });
    // fogo nas costas e olhos guardados nos lados: seguem o mesmo caminho do corpo
    const curva = new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'centripetal'), p = V(), d = V(), la = V(), up = V();
    const lingua = (M, base, dir, tras, alt, larg, k) => { // três camadas: brasa, chama e miolo
      const g = sen(t + k * 0.31) * 0.16, h = alt * (1 + sen(t + k * 0.37) * 0.16) * (1 - morre * 0.92); if (h < 3 && !gelo) return;
      const lado = V().crossVectors(dir, tras).normalize();
      if (gelo) { // espeto reto de seis faces: branco na raiz, azul na ponta
        for (const [gx, e] of [[0, 1], [k % 2 ? 1 : -1, 0.6]]) {
          const o = base.clone().addScaledVector(lado, gx * larg * 0.6), eixo2 = dir.clone().addScaledVector(tras, 0.35).addScaledVector(lado, gx * 0.35).normalize(), x = V().crossVectors(eixo2, tras).normalize(), y = V().crossVectors(x, eixo2).normalize(), H2 = alt * 1.12 * e * (1 - morre * 0.35), R2 = larg * 0.72 * (gx ? 0.7 : 1), giro2 = k * 0.7;
          let parte; for (let f = 0; f < 6; f++) parte = c.m.grade(2, 14, (u, v, r) => { const a0 = giro2 + f * TAU / 6, a1 = a0 + TAU / 6, w = R2 * (v < 0.22 ? 0.78 + v : 1.28 * (1 - v)), co = Math.cos(a0) + (Math.cos(a1) - Math.cos(a0)) * u, si = Math.sin(a0) + (Math.sin(a1) - Math.sin(a0)) * u; r.copy(o).addScaledVector(eixo2, v * H2).addScaledVector(x, co * w).addScaledVector(y, si * w); if (M) r.applyMatrix4(M); },
            { mat: (u, v) => { const q = v + (f % 2) * 0.06; return q < 0.28 ? 'neve' : q < 0.5 ? 'gelo' : q < 0.74 ? 'gelo2' : 'gelo3'; }, tipo: 'metal', tom: (f % 2) * 0.12 + (est === 'parado' && (k + i) % 4 === 0 ? 0.3 : 0), parte });
        }
        return;
      }
      for (const [gx, e, z] of M ? [[0, 1, 0], [1, 0.62, 0.6], [-1, 0.72, 0.4]] : [[0, 1, 0], [k % 2 ? 1 : -1, 0.7, 0.5]]) { // uma língua grande e as pequenas do lado; amarelo na raiz, brasa na ponta
        const o = base.clone().addScaledVector(lado, gx * larg * 0.75), q = g * (gx < 0 ? -1.6 : 1.3), H2 = h * e;
        c.tubo(M, [o, o.clone().addScaledVector(dir, H2 * 0.36).addScaledVector(tras, H2 * -0.06).addScaledVector(lado, gx * larg * 0.45), o.clone().addScaledVector(dir, H2 * 0.7).addScaledVector(tras, H2 * (0.3 + q)).addScaledVector(lado, gx * larg * 0.3), o.clone().addScaledVector(dir, H2 * 1.12).addScaledVector(tras, H2 * (0.36 - q * 1.2) + z).addScaledVector(lado, gx * larg * 0.9)],
          (v) => { const w = (0.62 + 0.38 * Math.sin(Math.min(1, v * 2.6) * Math.PI / 2)) * (1 - v ** 1.5) * larg * (gx ? 0.62 : 0.85); return [w * 0.62 + 0.2, w + 0.2]; },
          (u, v) => { const x = v + 0.09 * Math.sin(u * TAU * 3 + k * 1.7 + i * 2.1); return x < 0.24 ? 'miolo' : x < 0.52 ? 'chama' : x < 0.82 ? 'fogo' : 'brasa'; }, { nu: 14, nv: 22, tipo: 'pele', dorso: () => tras, e0: 0, e1: 0 });
      }
    };
    for (let k = 0; k < 17; k++) {
      const v = 0.05 + k * 0.053; curva.getPoint(v, p); curva.getTangent(v, d); la.crossVectors(d, eixo(v)).normalize(); up.crossVectors(la, d).normalize(); const r = raio(v);
      lingua(null, p.clone().addScaledVector(up, r * 0.75), up.clone(), d.clone().negate(), 13 + 13 * Math.sin(Math.min(1, v * 1.3) * 2.3) + (k % 2) * 6, 7.5, k);
      if (k % 2 && k > 2 && k < 16) for (const s of LADOS) { const q = p.clone().addScaledVector(la, s * r * 0.9).addScaledVector(up, r * 0.28); c.bola(null, q.x, q.y, q.z, 3.9, 3.9, 3.9, 'olhinho', { nu: 12, nv: 10, tipo: 'pele', tom: morre ? -0.5 : 0.1 + sen(t + k * 0.2) * 0.2 }); }
    }
    const H = mt(hx, hy + 3, hz + 2, giro, est === 'parado' ? sen(t + 0.25) * 0.06 : 0, cai ? [0, 0.1, 0.35, 0.3, 0.25][i] : 0), ab = at ? [0.1, 0.35, 0.75, 0.6, 0.25, 0.1][i] : cai ? 0.15 : 0.08;
    c.bola(H, 0, 4, 0, 21, 16, 20, 'corpo', { nu: 30, nv: 22, tipo: 'pele' });
    c.tubo(H, [[0, 2, 8], [0, 0, 22], [0, -2.5, 33]], (v) => [18 - v * 7, 10.5 - v * 4.5], (u) => (u > 0.56 && u < 0.94 ? 'boca' : 'corpo'), { nu: 28, nv: 16, tipo: 'pele', e1: 0.3 });
    const J = em(H, 0, -7, 2, ab); c.tubo(J, [[0, -1, 0], [0, -2, 16], [0, -1, 27]], (v) => [16.5 - v * 6, 5.5 - v * 1.5], (u) => (u < 0.5 ? 'boca' : 'ventre'), { nu: 28, nv: 14, tipo: 'couro', e1: 0.35 });
    if (gelo && at && i > 1 && i < 5) { // sopro de geada: jatos que abrem em leque, com cristais no meio
      const alc = [0, 0, 20, 50, 34][i];
      for (let k = 0; k < 9; k++) { const a = k * 2.4 + i, l = (k % 3 + 1) * 0.13 * alc, z = alc * (1 - (k % 3) * 0.12), p = [Math.sin(a) * l, 4 + Math.cos(a) * l * 0.55 + z * 0.1]; c.tubo(J, [[p[0] * 0.2, 2 + p[1] * 0.1, 14], [p[0] * 0.75, p[1] * 0.6 + 2, 16 + z * 0.55], [p[0] * 1.15, p[1] + 2, 18 + z]], (v) => (1.6 + Math.sin(Math.min(1, v * 1.15) * 2.7) * (3.4 + alc * 0.05)) * (1 - v ** 5), (u, v) => (v < 0.45 ? 'neve' : v < 0.78 ? 'gelo' : 'gelo2'), { nu: 10, nv: 14, tipo: 'pele', e0: 0, e1: 0 }); }
      for (let k = 0; k < i * 2; k++) { const a = k * 2.1 + 1, z = 20 + alc * (0.35 + (k % 4) * 0.2); lingua(J, V(Math.sin(a) * alc * 0.3, 6 + Math.cos(a) * alc * 0.2, z), V(Math.sin(a) * 0.4, 0.25 * Math.cos(a), 1).normalize(), V(0, 1, 0), 13, 3.6, k); }
    } else if (at && i > 1 && i < 5) { lingua(J, V(0, 2, 14), V(0, 0.25, 1).normalize(), V(0, 1, 0), [0, 0, 20, 44, 24][i], [0, 0, 6, 9, 6][i], i); }
    for (const s of LADOS) {
      c.tubo(H, [[s * 8.5, -3, 27], [s * 8.8, -10.5, 28]], (v) => 2.4 * (1 - v) + 0.3, 'dente', { nu: 8, nv: 8 }); // presa
      c.bola(H, s * 4.5, 4.6, 31, 1.7, 1.4, 1.6, 'corpo2', { nu: 8, nv: 6 });
      c.tubo(H, [[s * 4, 10, 18.5], [s * 12, 13.5, 15], [s * 21, 19, 3]], (v) => [3.6, 3], 'osso', { tipo: 'couro' }); // testa pesada
      c.tubo(H, [[s * 11, 16, 0], [s * 17, 27, -8], [s * 17, 40, -20]], (v) => 5 * (1 - v) + 0.5, (u, v) => (Math.floor(v * 9) % 3 === 0 ? 'osso' : 'chifre'), { nv: 18, tipo: 'couro', e0: 0 });
      for (const [k, a] of [[0, 0.35], [1, 0.95], [2, 1.55], [3, 2.15]]) lingua(H, V(s * Math.sin(a) * 17, 4 + Math.cos(a) * 13, -7), V(s * Math.sin(a), Math.cos(a) * 0.8 + 0.25, -0.35).normalize(), V(0, 0.45, -1).normalize(), 27 - k * 3, 8, k * 2 + (s > 0)); // juba
      c.olho(H, [s * 14, 5.5, 15], [s * 0.62, 0.15, 0.76], cai && i > 1 ? 'fechado' : 'aberto', s);
    }
    lingua(H, V(0, 16, -6), V(0, 0.95, -0.3).normalize(), V(0, 0.2, -1).normalize(), 36, 10, 5);
  },
};

// ---------------------------------------------------------------- Boiúna de Gelo: o corpo do Boitatá com espetos no lugar do fogo
const boiuna = {
  ...boitata, id: 'boiuna-de-gelo', gelo: true, vivos: ['corpo', 'corpo2', 'ventre', 'ventre2', 'osso', 'chifre', 'neve', 'gelo', 'gelo2', 'gelo3', 'olhinho'],
  cores: { ...boitata.cores, corpo: ['#26446f', '#345d92', '#3f6ea6', '#4b7fb8', '#5a90c6', '#8bb8dd'], corpo2: ['#223c63', '#2c5080', '#355f94', '#3f6da4', '#4b7cb2', '#74a4cf'],
    ventre: ['#6f8ba6', '#b4c8d8', '#cfdde7', '#e3ecf2', '#f3f7fa', '#ffffff'], ventre2: ['#6482a0', '#9fb8cc', '#b9cedd', '#cddde8', '#dce8f0', '#f0f6fa'], osso: ['#26446f', '#4f7fb2', '#6494c4', '#79a7d2', '#8fb9de', '#c3dff2'], chifre: ['#5b7fa5', '#a9c7dc', '#c6dcea', '#dcebf4', '#edf6fb', '#ffffff'],
    neve: ['#6f93b5', '#b9d3e4', '#d3e5f0', '#e6f1f8', '#f5fafd', '#ffffff'], gelo: ['#5686b2', '#93c0dd', '#aed3e9', '#c5e2f2', '#daeffa', '#ffffff'], gelo2: ['#34689f', '#5795c9', '#6daad9', '#84bce6', '#a0cff1', '#e6f7ff'], gelo3: ['#234d88', '#346fb0', '#4383c4', '#5395d3', '#6ca9e0', '#c4e6fb'], olhinho: ['#7a2434', '#b43848', '#cf4a56', '#e2606a', '#f08a8c', '#ffd6d2'], boca: '#6f4a70' },
  tintas: { ...boitata.tintas, c: '#1f2f52', e: '#3a0f1c', i: '#f0443e', a: '#b0283a' },
};

export const BICHOS = [tatu, sapo, carcara, lobo, capim, calango, boitata, boiuna, ...NOVOS];
