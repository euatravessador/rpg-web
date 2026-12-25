// Mais sete monstros da região do mato (docs/features/regioes/design.md). Mesmo formato de bichos.js.
import { V, TAU, mt, em, tomba, sen, LADOS, pata, CONTORNO } from './bicho.js';

// ---------------------------------------------------------------- Gralha do Pinhão: gorducha, orgulhosa do pinhão que achou
const gralha = {
  id: 'gralha-do-pinhao', passo: 1.7, ritmo: [1.2, 2.4], sombra: 0.52, contorno: CONTORNO,
  cores: { azul: '#5d86bd', claro: '#86a9d2', fundo: '#43618f', preto: '#46465a', bico: '#77727f', pinhao: '#b4633c', casca: '#e2b27a', perna: '#4d4a56' },
  tintas: { e: '#2c2a38', b: '#fffdf2', i: '#f3cf6e', c: '#2c2a38' }, olhos: { aberto: ['.iiii.', 'iebeei', 'iebbei', 'ieeeei', '.iiii.'], fechado: ['i...i', '.iii.'], pisca: ['iiiiii', '.eeee.'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando', salto = an ? [0, 5, 10, 9, 4, 0][i] : at ? [0, 2, 9, 2, 0, 0][i] : 0;
    const incl = at ? [-0.25, -0.4, 0, 0.75, 0.4, 0.05][i] : an ? [0.2, 0, -0.1, 0.05, 0.15, 0.25][i] : 0, abre = at ? [0.3, 1, 1.5, 1.1, 0.5, 0.1][i] : an ? [0.05, 0.6, 1.1, 0.8, 0.3, 0.05][i] : cai ? [0.4, 0.9, 1.1, 1, 0.9][i] : 0;
    const achata = an ? [-1.6, 0.8, 1, 0, 0, -1.8][i] : est === 'parado' ? sen(t) * 0.6 : at && !i ? -1.5 : 0, C = mt(0, 18 + achata, 0, incl);
    c.bola(C, 0, 0, 0, 14 - achata * 0.4, 13.5 + achata, 14, (u, v) => (v > 0.55 && Math.cos(u * TAU) > 0.2 ? 'claro' : 'azul'), { nu: 26, nv: 18 });
    for (const k of [-1, 0, 1]) c.lamina(C, [[k * 3, 0, -11], [k * 4.5, 1, -19], [k * 6, 3.5, -26]], 4, 1.1, (u, v) => (v > 0.6 ? 'preto' : 'fundo'));
    const vira = est === 'parado' ? [0, 0, 0.4, 0.4][i] : 0, H = em(C, 0, 14, 4, -incl * 0.6, vira, vira * 0.45);
    c.bola(H, 0, 0, 0, 11.5, 10.5, 11, (u, v) => (v < 0.62 + 0.12 * Math.cos(u * TAU) ? 'preto' : 'azul'), { nu: 26, nv: 20 });
    for (const [x, y, z] of [[0, 21, 1], [3, 19, -5], [-3, 19, -5], [0, 17, -10]]) c.lamina(H, [[x * 0.5, 7, z * 0.3 + 3], [x * 0.8, 13, z * 0.5 + 3], [x * 1.3, y, z]], 3, 1.8, 'preto', { tipo: 'cabelo' }); // topete
    const B = em(H, 0, -1, 9.5); c.tubo(B, [[0, 0.8, 0], [0, 0.6, 5], [0, -0.6, 9.5]], (v) => [3.6 - v * 2, 3 - v * 1.7], 'bico', { tipo: 'couro' }); c.tubo(B, [[0, -1.6, 0], [0, -2.6, 7]], (v) => 2.2 - v * 1.2, 'bico', { tipo: 'couro' });
    if (!cai || i < 2) c.tubo(B, [[1.2, 4.6, 9.4], [0.3, -1.4, 9.8], [-1, -8.6, 9]], (v) => Math.sin(Math.min(1, v * 0.8 + 0.2) * Math.PI) ** 0.75 * 3.7 + 0.3, (u, v) => (v < 0.3 ? 'casca' : 'pinhao'), { nu: 14, nv: 14, tipo: 'couro' }); // pinhão pendurado na ponta do bico
    else c.tubo(null, [[-15, 2.6, 14], [-10, 2.8, 17], [-5, 2.4, 19]], (v) => Math.sin(Math.min(1, v * 0.86 + 0.14) * Math.PI) ** 0.7 * 3.3 + 0.4, (u, v) => (v < 0.24 ? 'casca' : 'pinhao'), { nu: 14, tipo: 'couro' });
    c.par(H, [6.6, 2.2, 8.6], [0.58, 0.15, 0.8], cai ? 'fechado' : est === 'parado' && i === 3 ? 'pisca' : 'aberto');
    for (const s of LADOS) {
      const A = em(C, s * 12, 5, -1, 0.15, 0, s * (0.12 + abre));
      c.bola(A, s * 0.6, -6, -2, 2.8, 8.6, 8.4, 'azul', { tom: 0.06 }); for (const [k, z] of [[0, 2], [1, -2.5], [2, -6.5]]) c.lamina(A, [[s * 1, -7 - k, z * 0.8], [s * 1.5, -12 - k, z - 1.5], [s, -16 - k * 1.3, z - 4]], 3.3, 1.2, (u, v) => (v > 0.55 ? 'preto' : 'fundo'));
      const ar = salto > 4 || cai, py = ar ? 3.4 : 1.2, pz = ar ? -2 : 1; c.perna(null, [s * 5, 8, 0], [s * 5.4, py, pz], 2, 1.4, -1, 'perna', { tipo: 'couro' });
      for (const [a, l] of [[-0.5, 5], [0, 6], [0.5, 5], [Math.PI, 3.5]]) c.tubo(null, [[s * 5.4, py, pz], [s * 5.4 + Math.sin(a) * l, py - 0.3, pz + Math.cos(a) * l]], (v) => 1.4 - v * 0.5, 'perna', { nu: 8, nv: 6 });
    }
    c.raiz = cai ? tomba([0.25, 0.9, 1.4, 1.65, 1.57][i], 12, [2, 5, 0, 0, 0][i]) : mt(0, salto, at ? [0, -2, 4, 9, 4, 0][i] : 0);
  },
};

// ---------------------------------------------------------------- Caranguejo-Baú: espia pela fresta da tampa
const caranguejo = {
  id: 'caranguejo-bau', passo: 1.5, ritmo: [1.1, 2.4], sombra: 0.72, contorno: CONTORNO, vivos: ['moeda'],
  cores: { tabua: '#a57a52', tabua2: '#8a6343', ferro: '#8f8d8c', dentro: '#51403c', casco: '#e0764f', claro: '#f3b487', ponta: '#8f4a3f', moeda: ['#a8702c', '#d6a040', '#e8bb54', '#f4d070', '#fbe08c', '#fff2c0'], olho: '#f6ecd6', alga: '#86a868' },
  tintas: { e: '#33262a', b: '#fffdf2' }, olhos: { aberto: ['.ee.', 'eebe', 'eeee', '.ee.'], fechado: ['e..e', '.ee.'], bravo: ['ee..', 'eeee', 'eebe', '.ee.'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando', gx = an ? sen(t) * 0.07 : 0, y0 = 7 + (an ? Math.abs(sen(t)) * 2 : est === 'parado' ? sen(t) * 0.5 : at ? [-1.5, 0, 3, 1, 0, 0][i] : [0, -1, -3, -5, -5][i]);
    const tampa = at ? [0.25, 0.75, 1.35, 1.3, 0.8, 0.45][i] : cai ? [0.7, 0.3, 0.06, 0.02, 0][i] : 0.42 + (est === 'parado' ? sen(t) * 0.07 : an ? sen(t * 2) * 0.06 : 0), sobe = cai ? [0, 0.5, 1, 1, 1][i] : 0;
    const C = mt(0, y0, -11, at ? [-0.05, -0.15, -0.1, 0.14, 0.05, 0][i] : 0, 0, gx), W = 34, D = 23, A = 13;
    const madeira = (f, u, v) => { const q = f === 'cima' || f === 'baixo' ? v : u, lado = f === 'frente' || f === 'tras'; return q < 0.07 || q > 0.93 || v < 0.1 ? 'ferro' : lado && Math.abs(u - 0.5) < 0.09 && v < 0.5 && f === 'frente' ? 'moeda' : Math.floor(v * 3.01) % 2 ? 'tabua2' : 'tabua'; };
    c.caixa(C, W, A, D, madeira, ['frente', 'tras', 'esq', 'dir', 'baixo']);
    c.caixa(em(C, 0, A - 3, 1), W - 2, 0.1, D - 2, (f, u, v) => (at && Math.hypot((u - 0.5) * 1.5, v - 0.5) < 0.46 ? 'moeda' : 'dentro'), ['cima'], { tom: at ? 0.1 : -0.4 });
    const T = em(C, 0, A, 0, -tampa); // tampa roda na dobradiça de trás
    c.m.grade(24, 24, (u, v, r) => { const a = v * Math.PI, x = (u - 0.5) * (W + 1); r.set(x, Math.sin(a) * 9.5, D / 2 - Math.cos(a) * (D / 2 + 0.6)).applyMatrix4(T); }, { mat: (u, v) => (u < 0.07 || u > 0.93 || v < 0.06 || v > 0.94 || Math.abs(u - 0.5) < 0.05 ? 'ferro' : Math.floor(v * 7) % 2 ? 'tabua2' : 'tabua'), tipo: 'pano' });
    for (const s of LADOS) c.m.grade(16, 6, (u, v, r) => { const a = u * Math.PI; r.set(s * (W / 2 + 0.4), Math.sin(a) * 9.5 * v, D / 2 - Math.cos(a) * (D / 2 + 0.6) * v).applyMatrix4(T); }, { mat: 'tabua2', tipo: 'pano' });
    c.caixa(T, W - 1, 0.1, D - 1, () => 'dentro', ['cima'], { tom: -0.5 });
    c.bola(T, 9, 9.4, 14, 3, 1.4, 3, 'alga'); c.lamina(T, [[9, 9, 15], [10, 7, 21], [10.5, 1, 24]], 2, 0.8, 'alga'); // alga grudada
    c.bola(C, 0, A - 2 - sobe * 5, D * 0.6, 11, 5.5, 8, 'casco', { tipo: 'couro' });
    for (const s of LADOS) {
      const ex = s * 5, ey = A + 6.5 + (at ? [0, 2, 4, 3, 1, 0][i] : 0) + (est === 'parado' ? sen(t + (s > 0 ? 0 : 0.3)) * 0.8 : 0) - sobe * 8, ez = D - 1 + (at ? 1 : 0);
      if (!cai || i < 3) { c.tubo(C, [[ex * 0.8, A - 1, ez - 3], [ex, ey - 1, ez]], 1.7, 'casco'); c.bola(C, ex, ey + 1, ez + 0.5, 3.8, 4, 3.8, 'olho', { tipo: 'pele' }); c.olho(C, [ex + s * 0.4, ey + 1.2, ez + 4], [s * 0.18, 0.15, 0.95], cai ? 'fechado' : at ? 'bravo' : 'aberto', s); }
      // garra: braço sai de dentro e se apoia na beira
      const g = at ? [[17, 10, 24], [18, 20, 20], [15, 24, 28], [8, 10, 46], [11, 9, 38], [17, 9, 27]][i] : cai ? [[19, 10, 24], [21, 6, 24], [21, 1, 24], [21, -1, 24], [21, -1, 24]][i] : [19 + (est === 'parado' ? sen(t + s * 0.1) * 0.8 : 0), 8 + (an ? sen(t + s * 0.25) * 1.5 : 0), 25];
      c.tubo(C, [[s * 9, A - 2, D - 6], [s * (g[0] * 0.55 + 8), Math.max(g[1], A) + 4, (g[2] + D) / 2 - 2], [s * g[0], g[1], g[2] - 3]], 2.8, 'casco', { tipo: 'couro' });
      const G = em(C, s * g[0], g[1], g[2], at ? 0 : 0.35, -s * 0.35), ab = at ? [0.2, 0.7, 0.9, 0.12, 0.1, 0.2][i] : 0.3 + (est === 'parado' ? sen(t) * 0.12 : 0);
      c.bola(G, 0, 0, 0, 6.6, 5.4, 6.6, 'casco', { tipo: 'couro' });
      c.tubo(em(G, 0, 1.5, 3, -ab), [[0, 1, 0], [0, 3, 6], [0, 0, 11.5]], (v) => [4 - v * 2.4, 3.2 - v * 2], (u, v) => (v > 0.6 ? 'ponta' : 'casco'), { tipo: 'couro', e1: 0.3 });
      c.tubo(em(G, 0, -1.5, 3, ab), [[0, -1, 0], [0, -2, 5.5], [0, 0.5, 10]], (v) => [3.2 - v * 1.8, 2.5 - v * 1.4], (u, v) => (v > 0.6 ? 'ponta' : 'claro'), { tipo: 'couro', e1: 0.3 });
      for (const k of [0, 1, 2]) { const [dz, dy] = an ? pata(t + k * 0.33 + (s > 0 ? 0 : 0.5), 3, 3.5) : [0, 0], z = -8 + k * 8, e = cai ? sobe : 0; // patinhas
        c.tubo(null, [[s * 13, y0 + 1, z * 0.8], [s * (21 - e * 5), y0 + 5 + dy - e * 2, z * 1.1 + dz * 0.5], [s * (25 - e * 10), 0.8 + dy, z * 1.35 + dz]], (v) => 2.6 - v * 1.6, (u, v) => (v > 0.72 ? 'ponta' : 'casco'), { nv: 14, tipo: 'couro' }); }
    }
    if (at) c.raiz = mt(0, 0, [0, -2, 2, 4, 2, 0][i]);
  },
};

// ---------------------------------------------------------------- Guará-Rubro: bailarino do mangue
const guara = {
  id: 'guara-rubro', passo: 2.6, ritmo: [0.9, 1.9], sombra: 0.5, contorno: CONTORNO,
  cores: { rubro: '#dc5f52', claro: '#ee8a76', fundo: '#b8434a', preto: '#54414e', bico: '#cf9a86', ponta: '#7d5a5a', perna: '#e5a08c', cara: '#f0b49c' },
  tintas: { e: '#3a262c', b: '#fffdf2', c: '#3a262c' }, olhos: { aberto: ['cccc', 'eebe', 'eeee', '.ee.'], fechado: ['c..c', '.cc.'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando', sobe = an ? Math.abs(sen(t)) * 1.6 : est === 'parado' ? sen(t) * 0.4 : 0, incl = at ? [-0.15, -0.3, 0.1, 0.5, 0.3, 0.05][i] : 0, abre = at ? [0.2, 0.7, 1.1, 0.8, 0.3, 0][i] : cai ? [0.3, 0.7, 0.8, 0.8, 0.7][i] : 0;
    const C = mt(0, 34 + sobe, 0, incl);
    c.tubo(C, [[0, -2.5, -15], [0, -0.5, -6], [0, 1, 3], [0, 4, 11]], (v) => [2.5 + Math.sin(Math.min(1, v * 0.9 + 0.12) * Math.PI) * 7.6, 2.5 + Math.sin(Math.min(1, v * 0.9 + 0.12) * Math.PI) * 7.8], (u) => (u > 0.6 && u < 0.9 ? 'claro' : 'rubro'), { nu: 22, nv: 18, e0: 0.2, e1: 0.3 });
    for (const k of [-1, 0, 1]) c.lamina(C, [[k * 2, -1, -12], [k * 3.4, -4, -18], [k * 4.5, -8, -23]], 3.2, 1, 'fundo');
    const h = at ? [[27, 7], [30, 0], [26, 14], [6, 25], [9, 22], [25, 11]][i] : cai ? [[24, 10], [20, 14], [16, 18], [14, 19], [14, 19]][i] : [27 + (est === 'parado' ? sen(t + 0.2) * 0.7 : 0), 10 + (an ? sen(t * 2) * 2 : 0)];
    c.tubo(C, [[0, 2, 8], [0, 9, 14 + (h[1] - 10) * 0.3], [0, 9 + (h[0] - 9) * 0.55, 8 + (h[1] - 10) * 0.6], [0, h[0] - 3, h[1] - 2]], (v) => 5 - v * 1.6, 'rubro', { nv: 18, dorso: () => V(0, 0.4, -1), e0: 0 });
    const H = em(C, 0, h[0], h[1], at ? [-0.1, -0.35, -0.05, 0.75, 0.5, 0.1][i] - incl : est === 'parado' ? [0.05, 0.05, 0.2, 0.2][i] : 0.05, est === 'parado' ? [0, 0, -0.35, -0.35][i] : 0);
    c.bola(H, 0, 0, 0, 7, 6.8, 7.6, (u, v) => (Math.cos(u * TAU) > 0.45 && v > 0.36 ? 'cara' : 'rubro'), { nu: 22, nv: 16 });
    for (const [x, y, z] of [[0, 9, -8], [2, 7, -11], [-2, 7, -11]]) c.lamina(H, [[x * 0.4, 4.6, -2], [x, 7, -5], [x * 1.6, y, z]], 1.9, 1, 'fundo');
    c.tubo(H, [[0, -0.6, 5], [0, -1, 12], [0, -4.5, 19], [0, -11.5, 23.5]], (v) => [2.9 - v * 2, 2.6 - v * 1.8], (u, v) => (v > 0.62 ? 'ponta' : 'bico'), { nv: 20, tipo: 'couro', dorso: () => V(0, 1, 0.3) });
    c.par(H, [4.7, 1.6, 5], [0.66, 0.1, 0.74], cai ? 'fechado' : 'aberto');
    for (const s of LADOS) {
      const A = em(C, s * 7, 4, 0, 0.1, 0, s * (0.06 + abre)); c.bola(A, s * 0.6, -3, -2, 2.6, 6.8, 10.5, 'rubro', { tom: 0.07 });
      for (const [k, z] of [[0, -3], [1, -7], [2, -10.5]]) c.lamina(A, [[s * 0.8, -4, z + 2], [s * 1.2, -6 - k * 0.5, z - 4], [s * 0.8, -8 - k * 0.6, z - 10]], 3, 1.1, (u, v) => (v > 0.6 ? 'preto' : 'fundo'));
      const um = est === 'parado' && s < 0, [dz, dy] = an ? pata(t + (s > 0 ? 0 : 0.5), 9, 10) : cai ? [s * 3, 1] : [0, 0], px = s * (um ? 2.5 : 3.8), py = um ? 15 : 1.4 + dy, pz = um ? 2 : dz; // descansa num pé só
      const joelho = um ? 9 : -2 + dy * 0.9; c.tubo(null, [[s * 4, 28 + sobe, 0], [s * 4.2, um ? 19 : 15 + dy * 0.7, joelho], [px, py, pz]], (v) => 2.1 - v * 0.5, 'perna', { nv: 14, tipo: 'couro' });
      c.tubo(null, [[s * 4, 31 + sobe, 0], [s * 4, 23 + sobe, 0]], (v) => 4 - v * 1.6, 'claro');
      for (const [a, l] of [[-0.5, 6], [0, 7], [0.5, 6], [Math.PI, 3.5]]) c.tubo(null, [[px, py, pz], [px + Math.sin(a) * l * (um ? 0.4 : 1), py - (um || dy > 3 ? 4 : 0.4), pz + Math.cos(a) * l * (um ? 0.4 : 1)]], (v) => 1.3 - v * 0.4, 'perna', { nu: 8, nv: 6 });
    }
    c.raiz = cai ? tomba([0.2, 0.8, 1.4, 1.62, 1.57][i], 8, [0, 3, 0, 0, 0][i]) : mt(0, at ? [0, 1, 4, 0, 0, 0][i] : 0, at ? [0, -4, 3, 7, 3, 0][i] : 0);
  },
};

// ---------------------------------------------------------------- Tartaruga-Coral: um recife ambulante de mau humor
const tartaruga = {
  id: 'tartaruga-coral', passo: 1.3, ritmo: [0.6, 1.4], sombra: 0.9, contorno: CONTORNO,
  cores: { casco: '#4f8b8c', placa: '#6fa9a2', borda: '#d9c896', pele: '#8fb596', mancha: '#6c9480', barriga: '#ece0bc', rosa: '#e88a98', laranja: '#eda05e', roxo: '#9c80bd', polpa: '#f8d6c8', estrela: '#e9b84e', boca: '#b9665f' },
  tintas: { c: '#33403f', e: '#33303a', i: '#f0c25a', b: '#fffdf2' }, olhos: { aberto: ['...ccc', '.ccccc', 'cceebb', 'ciieeb', '.iiii.'], fechado: ['c...c', '.ccc.'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando', guarda = cai ? [0.1, 0.45, 0.85, 1, 1][i] : 0, ergue = at ? [0.05, -0.32, -0.45, 0.2, 0.08, 0][i] : cai ? [-0.15, 0.1, -0.06, 0, 0][i] : an ? sen(t * 2) * 0.03 : 0;
    const y = 11 + (est === 'parado' ? sen(t) * 0.6 : an ? Math.abs(sen(t)) * 1.4 : 0) - guarda * 5, C = em(mt(0, y, -10), 0, 0, 0, ergue).multiply(mt(0, 0, 10, 0, 0, an ? sen(t) * 0.05 : 0));
    c.bola(C, 0, 0, 0, 19.5, 5.5, 20.5, (u, v) => (v > 0.55 ? 'barriga' : 'borda'), { nu: 28, nv: 12, tipo: 'pele' });
    c.m.grade(48, 20, (u, v, r) => { const a = v * Math.PI / 2, q = u * TAU, g = 1 + 0.025 * Math.cos(q * 8); r.set(Math.sin(q) * Math.sin(a) * 18.5 * g, 1 + Math.cos(a) * 16.5, Math.cos(q) * Math.sin(a) * 19.5 * g).applyMatrix4(C); }, { mat: (u, v) => { const k = v < 0.3 ? 0 : 1, b = k ? Math.abs(((u * 8) % 1) - 0.5) > 0.42 : false; return b || Math.abs(v - 0.3) < 0.035 || Math.abs(v - 0.72) < 0.03 ? 'casco' : 'placa'; }, tipo: 'pele' });
    const galho = (x, yy, z, alt, larg, cor, k) => { const w = (est === 'parado' ? sen(t + k * 0.2) : 0) * 0.5, tronco = [[x, yy, z], [x * 1.12 + w, yy + alt * 0.55, z * 1.05], [x * 1.18 + w * 1.6, yy + alt, z * 1.12]];
      c.tubo(C, tronco, (v) => larg * (1 - v * 0.25), (u, v) => (v > 0.86 ? 'polpa' : cor), { nu: 10, nv: 12, tipo: 'pele', e1: 0.2 });
      for (const s of LADOS) for (const f of [0.45]) c.tubo(C, [[x * 1.08, yy + alt * f, z * 1.05], [x * 1.1 + s * alt * 0.24, yy + alt * (f + 0.12), z * 1.05 + s * f * 2], [x * 1.12 + s * alt * 0.32 + w, yy + alt * (f + 0.38), z * 1.08 + s * f * 3]], larg * 0.72, (u, v) => (v > 0.82 ? 'polpa' : cor), { nu: 8, nv: 10, tipo: 'pele', e1: 0.25 }); };
    galho(0, 15, -3, 19, 2.5, 'rosa', 0); galho(9.5, 11, 5, 14, 2.1, 'laranja', 1); galho(-10, 11, -5, 15, 2.2, 'roxo', 2);
    for (const [x, yy, z, r, m] of [[-8.5, 12.5, 7, 4.2, 'laranja'], [8.5, 12.5, -8, 4.6, 'rosa'], [-2, 14, -12, 3.8, 'laranja'], [2, 16, 7, 3.4, 'roxo']]) { c.bola(C, x, yy, z, r, r * 0.8, r, m, { tipo: 'pele' }); c.bola(C, x * 1.05, yy + r * 0.55, z * 1.05, r * 0.45, r * 0.4, r * 0.45, 'polpa', { nu: 10, nv: 8 }); }
    for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + 0.3, S = em(C, 15.6, 8.5, 6.5, 0.2, 1.1, -0.9); c.tubo(S, [[0, 0, 0], [Math.sin(a) * 4.8, 0.4, Math.cos(a) * 4.8]], (v) => 1.8 - v * 1, 'estrela', { nu: 8, nv: 6 }); } // estrela-do-mar de carona
    const pz = 19 - guarda * 12 + (at ? [-3, -5, 0, 7, 3, 0][i] : 0), H = em(C, 0, 5 - guarda * 2 + (at ? [0, 3, 5, -1, 0, 0][i] : an ? sen(t * 2) * 0.8 : 0), pz + 5, -ergue * 0.7, est === 'parado' ? [0, 0.18, 0.18, 0][i] : 0), ab = at ? [0, 0.4, 0.6, 0.1, 0, 0][i] : 0;
    c.tubo(C, [[0, 1, 10], [0, 3 - guarda, pz + 1]], 6, 'mancha', { tipo: 'pele' });
    c.bola(H, 0, 2, 2, 10.5, 8.8, 10.5, (u, v) => (v < 0.5 && (Math.floor(u * 9) + Math.floor(v * 7)) % 3 === 0 ? 'mancha' : v > 0.68 ? 'barriga' : 'pele'), { nu: 27, nv: 21, tipo: 'pele' });
    c.tubo(H, [[0, 0.5, 8], [0, 0, 13], [0, -2.6, 16]], (v) => [7 - v * 4, 5 - v * 2.8], 'pele', { tipo: 'pele' }); c.bola(em(H, 0, -3, 3, ab), 0, -1.2, 5, 7, 2.8, 7.6, (u, v) => (v < 0.42 ? 'boca' : 'barriga'), { tipo: 'pele' });
    c.par(H, [7, 4, 9.6], [0.55, 0.15, 0.82], cai ? 'fechado' : 'aberto');
    c.tubo(C, [[0, -1, -17 + guarda * 5], [0, -3, -24 + guarda * 6]], (v) => 3 - v * 2.2, 'pele', { tipo: 'pele' });
    for (const s of LADOS) for (const f of [1, -1]) { // nadadeiras
      const [dz, dy] = an ? pata(t + (s * f > 0 ? 0 : 0.5), 6, 5) : at && f > 0 ? [[0, 0], [3, 10], [4, 13], [4, 0], [1, 0], [0, 0]][i] : [0, 0], l = (f > 0 ? 1 : 0.7) * (1 - guarda * 0.75), b = V(s * 14, 0, f * 12).applyMatrix4(C);
      c.tubo(null, [[b.x, b.y, b.z], [s * (14 + 9 * l), 5 + dy - guarda * 3, f * 13 + dz * 0.6], [s * (14 + 15 * l), 1.8 + dy, f * 11 + dz + (f > 0 ? 5 : -3) * l]], (v) => [(2 + Math.sin(Math.min(1, v + 0.25) * 2.8) * 4) * (f > 0 ? 1 : 0.85) * (1 - guarda * 0.4), 2.6 - v * 1.2], (u, v) => (v > 0.7 ? 'mancha' : 'pele'), { nu: 14, nv: 16, tipo: 'pele', e1: 0.4 });
    }
    if (cai) c.raiz = mt([0, 2, 4, 5, 5][i], [0, 7, 15, 17, 16][i], 0, 0, 0, [0.08, 0.65, 1.25, 1.42, 1.32][i]); // tomba de lado, encolhida no casco
  },
};

// ---------------------------------------------------------------- Aranha-Cipó: cabaça que ganhou pernas
const aranha = {
  id: 'aranha-cipo', junta: 15, passo: 2.2, ritmo: [1, 2.2], sombra: 0.85, contorno: CONTORNO, vivos: ['brilho'],
  cores: { cabaca: '#d9a352', faixa: '#b97e3f', verde: '#97a657', cipo: '#7d9152', cipo2: '#5f7446', folha: '#9dbb62', talo: '#7c6146', oco: '#4a3634', brilho: ['#5f8f4a', '#9ccf5e', '#b8e072', '#d2ee8c', '#e8f8ac', '#fbffdc'], flor: '#d98fb0' },
  tintas: { e: '#2e2a22', i: '#cdf07a', b: '#ffffee', c: '#3a2a28' }, olhos: { aberto: ['...iii', '.iiiii', 'iieebi', 'iieeei', '.iiii.'], fechado: ['i...i', '.iii.'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando', salto = at ? [0, 0, 16, 5, 0, 0][i] : 0, y = 21 + (an ? sen(t * 2) * 1.2 : est === 'parado' ? sen(t) * 0.9 : at ? [-7, -9, 2, -3, -5, 0][i] : 0), curva = cai ? [0.1, 0.4, 0.8, 1, 1][i] : 0;
    const C = mt(0, y, 0, at ? [0.1, -0.25, -0.45, 0.25, 0.1, 0][i] : 0, 0, an ? sen(t) * 0.05 : 0);
    c.m.grade(40, 26, (u, v, r) => { // cabaça deitada: bojo grande atrás, pescoço, bojo pequeno na frente
      const z = -22 + v * 38, q = u * TAU, bojo = Math.sqrt(Math.max(0, 1 - ((z + 9) / 13.2) ** 2)) * 13.5, cab = Math.sqrt(Math.max(0, 1 - ((z - 8) / 8.2) ** 2)) * 9.4, meio = z > -4 && z < 6 ? 6.6 : 0, R = Math.max(bojo, cab, meio) * 1;
      r.set(Math.sin(q) * R, Math.cos(q) * R + (z < 0 ? 2.5 * Math.min(1, -z / 8) : 0), z).applyMatrix4(C); }, { mat: (u, v) => (((u * 6) % 1) < 0.2 ? 'faixa' : v < 0.2 + 0.05 * Math.sin(u * 40) ? 'verde' : 'cabaca'), tipo: 'pele' });
    c.tubo(C, [[0, 3, -21], [0, 6, -26], [2, 11, -28]], (v) => 2.4 - v * 0.9, 'talo', { tipo: 'pele' }); c.lamina(C, [[1, 8, -27], [7, 14, -27], [14, 13, -25]], 4.4, 0.8, 'folha'); c.lamina(C, [[1, 9, -27], [-5, 15, -26], [-10, 18, -22]], 3.6, 0.8, 'folha');
    for (const [a, b] of [[0.3, -14], [-0.5, -7], [0.7, -3]]) { const F = em(C, Math.sin(a) * 13, 3 + Math.cos(a) * 12.6, b); for (let k = 0; k < 5; k++) c.bola(F, Math.sin(k * TAU / 5) * 1.9, 0, Math.cos(k * TAU / 5) * 1.9, 1.4, 0.9, 1.4, 'flor', { nu: 8, nv: 6 }); c.bola(F, 0, 0.7, 0, 1.1, 0.9, 1.1, 'cabaca', { nu: 8, nv: 6 }); }
    c.bola(C, 0, -0.4, 11.4, 7.6, 6.2, 5.6, 'oco', { tipo: 'pele', tom: -0.4 }); // buraco do rosto
    c.par(C, [3.9, 0.6, 16.4], [0.25, 0.1, 0.95], cai ? 'fechado' : 'aberto'); for (const s of LADOS) if (!cai) { c.bola(C, s * 6.4, 4.4, 14.2, 1.2, 1.2, 1.2, 'brilho', { nu: 8, nv: 6, tipo: 'pele' }); c.bola(C, s * 2, 5.7, 15, 1, 1, 1, 'brilho', { nu: 8, nv: 6, tipo: 'pele' }); }
    for (const s of LADOS) c.tubo(C, [[s * 2.6, -4.6, 14.6], [s * 3.2, -8, 17], [s * 1.6, -10.5, 16.4]], (v) => 1.8 - v * 1.4, 'talo', { nu: 8, tipo: 'pele' });
    for (const s of LADOS) for (let k = 0; k < 4; k++) {
      const ang = [0.78, 1.3, 1.85, 2.4][k], fase = t + (k % 2 ? 0.5 : 0) + (s > 0 ? 0 : 0.5), [dz, dy] = an ? pata(fase, 6, 7) : est === 'parado' ? [0, 0] : [0, 0], voa = at && (i === 2 || (i === 1 && k === 0)), alc = (35 - (k % 3 ? 0 : 1)) * (1 - curva * 0.62) * (voa ? 0.95 : 1);
      const px = s * Math.sin(ang) * alc, pz = Math.cos(ang) * alc + dz + (at ? (k < 1 ? [0, 4, 14, 14, 6, 0][i] : voa ? -6 : 0) : 0), py = 1 + dy + (cai ? -8 * curva : 0) + (at && k === 0 ? [0, 16, 14, 0, 0, 0][i] : 0), b = V(s * 6, 1, 6 - k * 3.6).applyMatrix4(C), alto = (cai ? 31 - curva * 25 : 31 + (at ? [-4, -6, 0, -4, 0, 0][i] : 0)) + dy * 0.6 + (est === 'parado' ? sen(t + k * 0.2) * 0.8 : 0);
      c.tubo(null, [[b.x, b.y, b.z], [px * 0.5 + s * 2, alto, pz * 0.52], [px * 0.86, alto * 0.62, pz * 0.86], [px, py, pz]], (v) => (2.2 - v * 1.2) * (1 + 0.1 * Math.sin(v * 25)), (u, v) => (v > 0.8 ? 'cipo2' : 'cipo'), { nu: 10, nv: 30, tipo: 'pele', dorso: () => V(Math.cos(ang) * s, 0.2, -Math.sin(ang)) });
      if (k % 2 === 0) c.lamina(null, [[px * 0.52 + s * 2, alto - 0.5, pz * 0.52], [px * 0.58 + s * 3, alto + 5, pz * 0.56 - 1], [px * 0.68 + s * 5, alto + 7, pz * 0.6 - 3]], 2.4, 0.7, 'folha');
    }
    c.raiz = cai ? mt(0, [0, 16, 30, 33, 32][i], 0, 0, 0, [0.15, 1.2, 2.4, 3.1, 3.0][i]) : mt(0, salto, at ? [0, -5, 8, 13, 6, 0][i] : 0); // vira de costas e encolhe as pernas
  },
};

// ---------------------------------------------------------------- Onça-Musgo: a mata cresceu nas costas dela
const onca = {
  id: 'onca-musgo', junta: 18, passo: 4, ritmo: [1, 2.1], sombra: 0.85, contorno: CONTORNO,
  cores: { pelo: '#e3ad5c', miolo: '#c98a44', mancha: '#5b4440', claro: '#f6e6c6', musgo: '#8aa556', musgo2: '#6c8a4c', nariz: '#c9706c', dentro: '#e9b598', flor: '#e597b2', flor2: '#f4ead0', botao: '#eec058', unha: '#f7efdc', boca: '#a9504e' },
  tintas: { c: '#38292a', e: '#38292a', i: '#a9c25a', b: '#fffdf2' }, olhos: { aberto: ['...ccc', 'cccccc', 'cieebb', 'ciieeb', '.ciii.'], fechado: ['c...c', '.ccc.'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando';
    // rosetas: anéis em grade desencontrada
    const roseta = (nu, nv, barriga) => (u, v) => { if (barriga && u > 0.6 && u < 0.9) return 'claro'; const l = Math.floor(v * nv), x = (u * nu + (l % 2) * 0.5) % 1 - 0.5, y = (v * nv) % 1 - 0.5, d = Math.hypot(x, y); return d < 0.17 ? 'miolo' : d < 0.36 && (l + Math.floor(u * nu)) % 5 !== 4 ? 'mancha' : 'pelo'; };
    const sobe = an ? [0, 1.5, 3, 1, -1.5, -1.5][i] : at ? [-6, -8, 6, 1, 0, 0][i] : est === 'parado' ? sen(t) * 0.6 : 0, C = mt(0, 25 + sobe, 0, an ? sen(t) * 0.1 : at ? [0.08, 0.16, -0.42, 0.1, 0.05, 0][i] : 0);
    c.tubo(C, [[0, 1, -20], [0, 0, -8], [0, -0.5, 4], [0, 1, 15]], (v) => [8.6 + Math.sin(v * 3) * 1.6 + v, 8.8 + Math.sin(v * 3) + v * 1.4], roseta(7, 5, true), { nu: 56, nv: 40, e0: 0.25, e1: 0.25 });
    // manta de musgo com flores
    c.tubo(C, [[0, 4, -17], [0, 5, -6], [0, 4.5, 5], [0, 6, 13]], (v) => [8.6 + Math.sin(v * 26) * 0.7, 7 + Math.sin(v * 19 + 1) * 0.8], (u, v) => (u < 0.02 + 0.045 * Math.sin(v * 30) || u > 0.48 + 0.045 * Math.sin(v * 27 + 1) ? null : v > 0.4 && v < 0.6 ? 'musgo2' : 'musgo'), { nu: 40, nv: 36, tipo: 'pele', e0: 0.3, e1: 0.3 });
    for (const [x, z, y, m, r] of [[5, 6, 12, 'flor', 2.5], [-5.5, 0, 12, 'flor2', 2.3], [4, -8, 12.6, 'flor2', 2.3], [-4, -13, 11.2, 'flor', 2.4], [-3.5, 10, 12.4, 'flor', 2.1]]) { const F = em(C, x, y, z, 0, 0, -x * 0.07); for (let k = 0; k < 5; k++) c.bola(F, Math.sin(k * TAU / 5) * r, 0, Math.cos(k * TAU / 5) * r, r * 0.72, 1, r * 0.72, m, { nu: 8, nv: 6 }); c.bola(F, 0, 0.8, 0, 1.4, 1.1, 1.4, 'botao', { nu: 8, nv: 6 }); }
    for (const [x, z, h] of [[0, 3, 8.5], [0.5, -7, 9]]) for (const k of [-1, 1]) c.lamina(C, [[x, 11, z], [x + k * 2, 11 + h * 0.6, z], [x + k * 4 + (est === 'parado' ? sen(t + z * 0.1) * 0.6 : 0), 11 + h, z - 2]], 1.6, 0.8, 'musgo'); // samambaia
    const nk = at ? [-2, -4, 3, 7, 3, 0][i] : an ? sen(t + 0.1) * 1.5 : 0, ny = at ? [-4, -5, 5, -3, -2, 0][i] : cai ? -3 : est === 'parado' ? sen(t + 0.2) * 0.5 : 0, H = em(C, 0, 10 + ny, 21 + nk, at ? [0, -0.1, 0.05, 0.1, 0.05, 0][i] : 0.03, est === 'parado' ? [0, 0, 0.25, 0.25][i] : 0), ab = at ? [0.1, 0.3, 0.75, 0.55, 0.1, 0][i] : 0;
    c.tubo(C, [[0, 2, 9], [0, 7 + ny * 0.6, 18 + nk]], (v) => 9.6 - v * 1.6, (u, v) => (u > 0.58 && u < 0.92 ? 'claro' : roseta(7, 2)(u, v)), { nu: 40, nv: 14, e1: 0 });
    c.bola(H, 0, 1, 0, 11, 9.6, 10, (u, v) => { const f = Math.cos(u * TAU); if (v > 0.68) return 'claro'; const l = Math.floor(v * 7), x = (u * 11 + (l % 2) * 0.5) % 1 - 0.5, y = (v * 7) % 1 - 0.5; return v > 0.1 && (v < 0.42 || f < 0.2) && Math.hypot(x, y) < 0.27 ? 'mancha' : 'pelo'; }, { nu: 56, nv: 36 });
    c.bola(H, 0, -2.4, 8, 6.4, 4.4, 5.6, (u, v) => (v < 0.22 ? 'pelo' : 'claro')); c.bola(H, 0, 0.6, 13, 2.5, 1.7, 1.5, 'nariz', { tipo: 'pele' });
    c.bola(em(H, 0, -5, 3, ab), 0, -0.6, 5.4, 5, 2.4, 5, (u, v) => (v < 0.42 ? 'boca' : 'claro')); if (ab > 0.2) for (const s of LADOS) c.tubo(H, [[s * 3, -4, 11.4], [s * 3, -8.4, 11.8]], (v) => 1.3 - v, 'unha', { nu: 8, nv: 6 });
    for (const s of LADOS) { const O = em(H, s * 8, 8.4, -1.5, -0.1, s * 0.3, -s * (0.35 + (at ? 0.45 : 0))); c.bola(O, 0, 1.4, 0, 4.4, 4.8, 2, (u, v) => (Math.cos(u * TAU) < 0 ? 'mancha' : 'pelo')); c.bola(O, 0, 1, 1.3, 2.7, 3, 1.3, 'dentro'); }
    c.par(H, [5.7, 2.8, 8.4], [0.5, 0.1, 0.85], cai ? 'fechado' : 'aberto');
    const rb = an ? sen(t) * 4 : est === 'parado' ? sen(t) * 5 : 0; c.tubo(C, [[0, 4, -19], [rb * 0.3, 2, -28], [rb * 0.7, 6, -35], [rb * 1.2, 15, -38]], (v) => 3 - v * 0.6, (u, v) => (v > 0.88 || Math.floor(v * 11) % 2 ? 'mancha' : 'pelo'), { nv: 30, dorso: () => V(0, 1, 0.3), e1: 0.1 });
    for (const s of LADOS) for (const f of [1, -1]) {
      const [dz, dy] = an ? pata(t + (f > 0 ? 0 : 0.45) + (s > 0 ? 0 : 0.14), 10, 7) : at ? (f > 0 ? [[2, 0], [1, 0], [s > 0 ? 17 : 11, s > 0 ? 25 : 15], [15, 0], [6, 0], [0, 0]][i] : [[0, 0], [1, 0], [-7, 0], [-4, 0], [0, 0], [0, 0]][i]) : cai ? [f * [0, 3, 6, 5, 5][i] + s * 2, 0] : [0, 0], x = s * 7, z0 = f > 0 ? 13 : -15, q = V(x, 0, z0).applyMatrix4(C);
      c.perna(null, [x, q.y + 1, q.z], [x + s * 0.6, 3.6 + dy, z0 + dz], f > 0 ? 5.6 : 6.6, 4, f > 0 ? 1 : -3, (u, v) => (v > 0.15 && Math.hypot((u * 3 + Math.floor(v * 4) * 0.5) % 1 - 0.5, (v * 4) % 1 - 0.5) < 0.27 ? 'mancha' : 'pelo'), { nu: 30, nv: 25 });
      c.bola(null, x + s * 0.6, 2.8 + dy, z0 + dz + 2, 4.8, 3, 5.6, 'pelo'); for (const k of [-1, 0, 1]) c.bola(null, x + s * 0.6 + k * 2.6, 1.8 + dy, z0 + dz + 7, 0.8, 0.9, 1.3, 'unha', { nu: 8, nv: 6 });
    }
    c.raiz = cai ? tomba([0.2, 0.8, 1.4, 1.62, 1.57][i], 9, [0, 2, 0, 0, 0][i]) : mt(0, at ? [0, 0, 7, 0, 0, 0][i] : 0, at ? [0, -4, 4, 8, 4, 0][i] : 0);
  },
};

// ---------------------------------------------------------------- Mapinguari: um olho só na cara e a boca na barriga
const mapinguari = {
  id: 'mapinguari', junta: 9, passo: 4.4, ritmo: [0.5, 1.2], sombra: 1.45, contorno: CONTORNO, telas: [-117, -140, 3, 3], fundoOlho: 10, vivos: ['iris'],
  cores: { pelo: '#a5674a', claro: '#c98a60', fundo: '#7b4a3e', juba: '#5f4244', pele: '#c9a187', boca: '#8c3a42', goela: '#4a2630', lingua: '#e08a86', dente: '#f7ecd2', garra: '#5a4b4c', olho: '#f8f0d8', iris: ['#a8702c', '#d99a3a', '#ecb44a', '#f8cc66', '#ffe08c', '#fff4c8'], musgo: '#8aa45a', labio: '#a5524e' },
  tintas: { c: '#33232a', e: '#33232a', i: '#f0b23e', a: '#d1762c', b: '#fffdf2' },
  olhos: { aberto: ['...aaaaa...', '..aiiiiia..', '.aiieeeiia.', 'aiieebbeiia', 'aiieebbeiia', 'aiieeeeeiia', '.aiieeeiia.', '..aiiiiia..', '...aaaaa...'], fechado: ['c.........c', 'cc.......cc', '.ccccccccc.', '...ccccc...'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando', resp = est === 'parado' ? sen(t) : 0, bal = an ? sen(t) : 0;
    const incl = at ? [-0.08, -0.22, -0.28, 0.42, 0.34, 0.08][i] : 0.06, abaixa = at ? [-3, 2, 5, -14, -11, -2][i] : an ? Math.abs(sen(t)) * 4 - 2 : resp * 1.2, bocao = at ? [0.5, 0.9, 1.1, 1, 0.6, 0.35][i] : est === 'parado' ? [0.25, 0.35, 0.45, 0.35][i] : cai ? 0.5 : 0.3;
    const C = mt(0, 48 + abaixa, -2, incl, bal * 0.1, bal * 0.06);
    const forma = (u, v, k = 1) => { const a = v * Math.PI, q = u * TAU, w = 41 + 7 * Math.cos(a * 1.0 + 0.5); return [Math.sin(q) * Math.sin(a) * (w + resp) * k, 34 + Math.cos(a) * 58 * k, Math.cos(q) * Math.sin(a) * (35 + resp + 4 * Math.sin(a)) * k]; };
    c.m.grade(40, 30, (u, v, r) => r.set(...forma(u, v)).applyMatrix4(C), { mat: (u, v) => (v > 0.4 ? 'pelo' : 'juba'), tipo: 'pano' });
    // tufos de pelo em fileiras, caindo; deixam a barriga livre
    const tufo = (M, p, n, desce, l, w, m) => { const d = desce.clone(); c.tubo(M, [p, p.clone().addScaledVector(d, l * 0.5).addScaledVector(n, w * 0.55), p.clone().addScaledVector(d, l).addScaledVector(n, w * 0.25)], (v) => { const k = Math.min(1, 0.75 + v) * (1 - v ** 2.4); return [w * k + 0.2, w * 0.45 * k + 0.2]; }, m, { nu: 8, nv: 8, tipo: 'pano', dorso: () => n, e0: 0, e1: 0 }); };
    for (let l = 0; l < 7; l++) { const v = 0.2 + l * 0.095, nq = [12, 16, 19, 20, 20, 18, 15][l]; for (let k = 0; k < nq; k++) {
      const u = (k + (l % 2) * 0.5) / nq, f = Math.cos(u * TAU); if (f > 0.55 && l > 1 && l < 6) continue;
      const p = V(...forma(u, v, 0.99)), n = p.clone().sub(V(0, 34, 0)).multiply(V(1, 0.5, 1)).normalize(), d = V(...forma(u, Math.min(0.98, v + 0.1))).sub(p).normalize(); tufo(C, p, n, d, 22 + ((k * 7 + l * 3) % 5) * 2.6, 5.6, l < 2 ? (k % 3 ? 'juba' : 'fundo') : (k * 5 + l) % 4 === 0 ? 'claro' : (k + l) % 5 === 0 ? 'fundo' : 'pelo'); } }
    // a boca da barriga
    const B = em(C, 0, 25, 27, 0.08), bw = 25, bh = 9 + bocao * 13;
    c.bola(B, 0, 0, 0, bw + 5, bh + 6, 13, 'labio', { nu: 28, nv: 20, tipo: 'pele' }); c.bola(B, 0, 0, 3.4, bw, bh, 11.6, (u, v) => (Math.cos(u * TAU) > 0.5 && v > 0.25 && v < 0.75 ? 'goela' : 'boca'), { nu: 28, nv: 20, tipo: 'pele' });
    c.tubo(B, [[0, -bh * 0.45, 8], [sen(t) * 1.5, -bh * 0.6, 17], [sen(t) * 3, -bh - 6 * bocao, 19]], (v) => [9 - v * 2.4, 3], 'lingua', { nu: 14, tipo: 'pele', dorso: () => V(0, 0.6, 1), e1: 0.4 });
    for (const cima of [1, -1]) for (let k = -3; k <= 3; k++) { const x = k * 6.9 + (cima < 0 ? 0 : 0), y = cima * bh * Math.sqrt(Math.max(0, 1 - (x / (bw + 1)) ** 2)) * 0.96, z = 3.4 + 11 * Math.sqrt(Math.max(0, 1 - (x / (bw + 2)) ** 2)) * 0.62, g = k % 2 ? 9.5 : 7; if (cima < 0 && Math.abs(k) < 2) continue; c.tubo(B, [[x, y + cima * 1.5, z + 1], [x * 0.96, y - cima * g * (0.55 + bocao * 0.45), z + 4.5]], (v) => (k % 2 ? 3.5 : 2.8) * (1 - v) + 0.3, 'dente', { nu: 10, nv: 8, tipo: 'pele', e0: 0, e1: 0 }); }
    // cabeça baixa entre os ombros, com um olho só
    const H = em(C, 0, 90 + (at ? [0, 3, 3, -6, -4, 0][i] : resp * 0.8), 22 + (at ? [0, -3, -2, 8, 6, 0][i] : 0), -incl * 0.8 + (cai ? -0.1 : 0), est === 'parado' ? sen(t + 0.25) * 0.09 : 0, -bal * 0.05);
    c.bola(H, 0, 0, 0, 21, 19, 18, (u, v) => (Math.cos(u * TAU) > 0.45 && v > 0.3 ? 'pele' : 'juba'), { nu: 30, nv: 20, tipo: 'pele' });
    c.bola(H, 0, 2.5, 10.5, 10.6, 10, 9.6, (u, v) => (cai && i > 1 ? 'pele' : 'olho'), { nu: 22, nv: 16, tipo: 'pele' }); c.olho(H, [0, 2.2, 20], [0, 0.05, 1], cai && i > 1 ? 'fechado' : 'aberto', 1);
    c.tubo(H, [[-13, 9.5, 12.5], [0, 10.4 - (at ? 2 : 0), 20.5], [13, 9.5, 12.5]], (v) => [4.6, 3.6], 'juba', { nu: 14, nv: 16, tipo: 'cabelo', dorso: () => V(0, 1, 0) }); // sobrancelha única
    c.bola(H, 0, -10.5, 14.5, 8, 5.2, 6.6, 'pele', { tipo: 'pele' }); for (const s of LADOS) c.bola(H, s * 2.8, -9, 20.4, 1.7, 1.4, 1.2, 'goela', { nu: 8, nv: 6 });
    for (let k = 0; k < 15; k++) { const a = -2.35 + k * 0.336, n = V(Math.sin(a), Math.cos(a) * 0.95, -0.12).normalize(); tufo(H, V(n.x * 15, n.y * 13, -1 - (k % 2) * 5), V(0, 0.1, 1), n.clone().add(V(0, -0.18, -0.35)).normalize(), 25 + (k % 3) * 4, 7, k % 3 ? 'juba' : 'fundo'); }
    for (const s of LADOS) { const O = em(H, s * 18, 7, -3, 0, s * 0.4, -s * 0.9); c.bola(O, 0, 4, 0, 4.6, 8, 2.6, 'juba'); c.bola(O, 0, 3.6, 1.7, 2.8, 5.4, 1.4, 'pele'); }
    c.bola(C, 17, 87, -4, 13, 5, 11, 'musgo', { tipo: 'pele' }); c.bola(C, -20, 84, -8, 11, 4.6, 10, 'musgo', { tipo: 'pele' }); // musgo nos ombros
    for (const s of LADOS) { // braços compridos até o chão, pancada com os dois
      const fase = an ? sen(t + (s > 0 ? 0.5 : 0)) : 0, m = at ? [[46, 40, 20], [34, 112, -14], [24, 140, 6], [17, 12, 68], [19, 9, 64], [40, 30, 30]][i] : cai ? [[52, 34, 12], [58, 44, 6], [62, 56, 0], [64, 54, -10], [64, 50, -12]][i] : [50 + resp, 18 + Math.max(0, fase) * 6 + resp, 10 + fase * 20];
      const o = V(s * 34, 70, 2).applyMatrix4(C), M = V(s * m[0], m[1], m[2]), cot = o.clone().lerp(M, 0.5).add(V(s * (at && i > 1 && i < 5 ? 12 : 15), at && i > 0 && i < 3 ? 2 : 5, -6)), eixo = M.clone().sub(o).normalize();
      c.tubo(null, [o, cot, M], (v) => 14.5 - Math.sin(v * 2.4) * 3 + v * 1, 'pelo', { nu: 18, nv: 16, dorso: () => V(s * 0.3, 0.25, 1) });
      const du = V().crossVectors(eixo, V(0, 0.3, 1)).normalize(), dv = V().crossVectors(du, eixo).normalize();
      for (let l = 0; l < 4; l++) for (let k = 0; k < 9; k++) { const v = 0.08 + l * 0.2, a = (k + l % 2 * 0.5) / 9 * TAU, p = o.clone().lerp(cot, Math.min(1, v * 2)); if (v > 0.5) p.copy(cot).lerp(M, v * 2 - 1); const n = du.clone().multiplyScalar(Math.cos(a)).addScaledVector(dv, Math.sin(a)); tufo(null, p.addScaledVector(n, 13), n, eixo, 21 + (k * 5 % 4) * 2, 5, (k + l * 2) % 4 === 0 ? 'claro' : (k + l) % 5 === 0 ? 'fundo' : 'pelo'); }
      c.bola(null, M.x, M.y, M.z, 12, 11, 12, 'pele', { tipo: 'pele' });
      const dir = at && i > 0 && i < 3 ? V(0, 0.8, 0.6) : at && i > 2 && i < 5 ? V(0, -0.35, 1) : V(0, -0.75, 0.65); dir.normalize();
      for (const k of [-1, 0, 1]) { const g = V(M.x + k * 6.4, M.y, M.z).addScaledVector(dir, 7); c.tubo(null, [g, g.clone().addScaledVector(dir, 8).add(V(0, 2, 1)), g.clone().addScaledVector(dir, 15).add(V(0, -2.5, 0))], (v) => 3.7 * (1 - v) + 0.4, 'garra', { nu: 10, tipo: 'pele', dorso: () => V(1, 0.1, 0.1), e0: 0 }); }
      // pernas curtas e grossas
      const [dz, dy] = an ? pata(t + (s > 0 ? 0 : 0.5), 13, 9) : [0, 0], q = V(s * 20, 2, 0).applyMatrix4(C);
      c.tubo(null, [[q.x, q.y + 4, q.z], [s * 25, 22 + dy, 5 + dz * 0.6], [s * 25, 6 + dy, 1 + dz]], (v) => 18 - v * 6, 'pelo', { nu: 18, nv: 12, dorso: () => V(0, 0, 1) });
      for (let k = 0; k < 11; k++) { const a = k / 11 * TAU, n = V(Math.sin(a), 0, Math.cos(a)); tufo(null, V(s * 25 + n.x * 12, 26 + dy, 3 + dz * 0.8 + n.z * 12), n, V(0, -1, 0), 19 + k % 3 * 2, 5.2, k % 3 ? 'pelo' : 'fundo'); }
      c.bola(null, s * 26, 5 + dy, 8 + dz, 13, 6, 17, 'pele', { tipo: 'pele' }); for (const k of [-1, 0, 1]) c.tubo(null, [[s * 26 + k * 7, 5 + dy, 21 + dz], [s * 26 + k * 7.6, 1.6 + dy, 30 + dz]], (v) => 3.2 * (1 - v) + 0.4, 'garra', { nu: 8, nv: 8, tipo: 'pele', e0: 0 });
    }
    if (cai) c.raiz = mt(0, [0, 6, 26, 34, 33][i], [-2, 0, 22, 34, 34][i], -[0.08, 0.45, 1.15, 1.5, 1.45][i]); // cai de costas
  },
};

export const NOVOS = [gralha, caranguejo, guara, tartaruga, aranha, onca, mapinguari];
