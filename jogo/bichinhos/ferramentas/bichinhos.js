// Os seis bichinhos de companhia, em três formas: 0 filhote, 1 crescido, 2 desperto (docs/features/bichinhos/design.md).
// Modelados grandes e encolhidos por `escala`; olham para +z. montar(c, f, t): f = forma, t = fase da animação.
import { V, TAU, mt, em, sen, LADOS } from '../../monstros/ferramentas/bicho.js';

const FOGO = { brasa: ['#8f3030', '#c24a34', '#d65a3c', '#e06a44', '#e87c50', '#f0986a'], fogo: ['#b04a2c', '#e07636', '#ec8a42', '#f39c50', '#f8ae62', '#fcc886'], miolo: ['#d9902e', '#f6c04e', '#fbd268', '#ffe084', '#ffecaa', '#fffbe2'] };
const pf = (v) => V(...v);

// língua de fogo ou de vento; cores da raiz para a ponta
function chama(c, M, p, dir, tras, h, w, cores, t = 0, k = 0) {
  p = pf(p); const d = pf(dir).normalize(), q = pf(tras).normalize(), g = sen(t + k * 0.31) * 0.14;
  c.tubo(M, [p, p.clone().addScaledVector(d, h * 0.38).addScaledVector(q, -h * 0.07), p.clone().addScaledVector(d, h * 0.72).addScaledVector(q, h * (0.2 + g)), p.clone().addScaledVector(d, h).addScaledVector(q, h * (0.2 - g))],
    (v) => { const r = (0.6 + 0.4 * Math.sin(Math.min(1, v * 2.6) * Math.PI / 2)) * (1 - v ** 1.6) * w; return [r * 0.8 + 0.3, r + 0.3]; }, (u, v) => cores[Math.min(cores.length - 1, Math.floor((v + 0.06 * Math.sin(u * TAU * 2 + k)) * cores.length * 0.98 + 0.0001) || 0)] || cores[0], { nu: 12, nv: 18, tipo: 'pele', dorso: () => q, e0: 0, e1: 0 });
}
// asa em leque: de a0 a a1 (0 = para cima, π/2 = para fora); duas fileiras de penas e um braço
function asa(c, M, s, { n = 6, comp = 40, larg = 6, a0 = 0.35, a1 = 2.1, pena, cobre, braco, tras = -0.35, ponta = 1 }) {
  for (const [fila, k0] of [[0, 1], [1, 0.58]]) for (let k = 0; k < n; k++) {
    const q = k / (n - 1), a = a0 + (a1 - a0) * q, l = comp * k0 * (1 - 0.42 * q ** 1.4), dx = s * Math.sin(a), dy = Math.cos(a), r = [dx * 4 + s * comp * 0.14 * (1 - q), dy * 3 + comp * 0.1 * (1 - q), fila * 2.2 - k * 0.5];
    c.lamina(M, [r, [r[0] + dx * l * 0.55, r[1] + dy * l * 0.55 + l * 0.05, r[2] + l * tras * 0.35], [r[0] + dx * l, r[1] + dy * l - l * 0.05 * ponta, r[2] + l * tras]], larg * (fila ? 1 : 1.1), 1.4, fila ? cobre : pena, { nv: 14, dorso: () => V(0, 0.15, 1), tom: fila ? 0.06 : 0 });
  }
  c.tubo(M, [[0, -3, 2], [s * comp * 0.13, comp * 0.1, 3], [s * comp * 0.2 * Math.max(0.4, Math.sin(a0) + 0.5), comp * 0.24, 1]], (v) => larg * (0.95 - v * 0.45), braco, { dorso: () => V(0, 0, 1), e1: 0.4 });
}
// nuvem: bolas de fumaça ou vento
function nuvem(c, M, bolas, mat) { bolas.forEach(([x, y, z, r], k) => c.bola(M, x, y, z, r * 1.12, r * 0.9, r, typeof mat === 'function' ? mat(k) : mat, { nu: 16, nv: 12, tipo: 'pele' })); }
// anel deitado ou em pé, com raio variando
function anel(c, M, R, r, mat, op = {}) { return c.m.grade(op.nu || 60, 8, (u, v, q) => { const a = (op.a0 || 0) + u * (op.volta || TAU), b = v * TAU, w = r * (op.perfil ? op.perfil(u) : 1); q.set(Math.sin(a) * (R + Math.cos(b) * w), Math.sin(b) * w + (op.sobe || 0) * u, Math.cos(a) * (R + Math.cos(b) * w)).applyMatrix4(M); }, { mat, tipo: op.tipo || 'metal' }); }
const garras = (c, M, x, y, z, l, r, mat, n = 3) => { for (let k = 0; k < n; k++) { const a = (k - (n - 1) / 2) * 0.55; c.tubo(M, [[x, y, z], [x + Math.sin(a) * l, y - l * 0.25, z + Math.cos(a) * l * 0.8], [x + Math.sin(a) * l * 1.2, y - l * 0.95, z + Math.cos(a) * l * 0.9]], (v) => r * (1 - v * 0.65), mat, { nu: 8, nv: 8, tipo: 'couro' }); } };

// ================================================================ Galo de Guerra
const galo = {
  id: 'galo-de-guerra', escala: [0.46, 0.42, 0.39], vivos: ['brasa', 'fogo', 'miolo', 'ouro'],
  cores: { ...FOGO, pinto: '#f2cd6c', pinto2: '#e0ad4e', pena: '#b9573f', gola: '#eda24f', verde: '#3f7a72', verde2: '#5da293', preto: '#4a3f52', crista: '#d8453f', bico: '#f0bc56', aco: '#a9b4c4', aco2: '#77839a', ouro: ['#8a5a26', '#c9943c', '#dfb04e', '#edc562', '#f6d980', '#fff3c0'], couro: '#8c5a40', perna: '#e5a648', pano: '#b8403e' },
  tintas: { e: '#2c1f28', b: '#fffdf2', i: '#e0693a', c: '#2c1f28' },
  olhos: { filhote: ['.eee.', 'ebbee', 'ebbee', 'eeebe', 'eeeee', '.eee.'], bravo: ['....ccc', '..ccccc', 'cccebbi', '.iieebi', '.iieeei', '..iiii.'] },
  montar(c, f, t) {
    const bate = sen(t) * 0.28, C = mt(0, 36, 0, f ? -0.12 : 0), T = [[16, 15.5, 16], [15, 17, 15.5], [17, 19, 17]][f];
    c.bola(C, 0, 0, 0, ...T, (u, v) => (f ? 'pena' : v > 0.62 ? 'pinto2' : 'pinto'), { nu: 26, nv: 18 });
    const H = em(C, 0, [17, 25, 28][f], [7, 8, 9][f], f ? 0.12 : 0.02), hr = [14.5, 11.5, 12][f];
    if (f) { // gola de penas pontudas
      c.tubo(C, [[0, 6, 2], [0, 25, 7]], (v) => 13 - v * 4, 'gola', { e0: 0, e1: 0 });
      for (let l = 0; l < 2; l++) for (let k = 0; k < 11; k++) { const a = (k + l * 0.5) / 11 * TAU, x = Math.sin(a), z = Math.cos(a), y = 20 - l * 7; c.lamina(C, [[x * 9, y, z * 9 + 5 - l * 2], [x * 14, y - 8, z * 13 + 4 - l * 2], [x * 16.5, y - 17, z * 15.5 + 3 - l * 2]], 4, 1.4, (u, v) => (v > 0.66 ? 'miolo' : 'gola'), { dorso: () => V(x, 0.4, z) }); }
    }
    c.bola(H, 0, 0, 0, hr, hr * 0.95, hr * 0.98, f ? 'gola' : 'pinto', { nu: 24 });
    c.tubo(H, [[0, -1, hr * 0.8], [0, -1, hr + 5], [0, -4.5, hr + 9]], (v) => [4.6 - v * 3, 4.4 - v * 3], 'bico', { tipo: 'couro' }); c.tubo(H, [[0, -4, hr * 0.8], [0, -5.5, hr + 4]], (v) => 3 - v * 1.6, 'bico', { tipo: 'couro' });
    for (const s of LADOS) c.bola(H, s * 2.8, -9 - f * 1.2, hr * 0.86, 2.6, 3.8 + f, 2.2, 'crista', { nu: 12, tipo: 'couro' });
    c.par(H, [hr * 0.6, 2, hr * 0.78], [0.55, 0.1, 0.82], f ? 'bravo' : 'filhote');
    if (f === 0) { // casca de ovo com crista por capacete
      for (const [z, h] of [[5, 7], [0, 10], [-5, 7]]) c.bola(H, 0, 13 + h * 0.4, z, 2.4, h * 0.7, 4, 'crista', { nu: 12, tipo: 'couro' });
      c.m.grade(40, 10, (u, v, r) => { const a = v * 1.15, q = u * TAU, R = 15.6 + (v > 0.92 ? 0.4 : 0); r.set(Math.sin(q) * Math.sin(a) * R, Math.cos(a) * R + 1.2 - (v > 0.9 ? Math.abs(((u * 9) % 1) - 0.5) * 6 : 0), Math.cos(q) * Math.sin(a) * R - 1).applyMatrix4(em(H, 0, 0, 0, -0.35)); }, { mat: (u, v) => (v > 0.72 ? 'aco2' : 'aco'), tipo: 'metal' });
      c.tubo(C, [[-9, 9, 13], [0, 6.5, 17], [9, 9, 13]], 3.4, 'pano', { dorso: () => V(0, 1, 0) }); c.lamina(C, [[6, 8, 15], [12, 2, 17], [13, -7, 16]], 4, 1.2, 'pano');
      for (let k = -1; k < 2; k++) c.lamina(C, [[k * 3, 3, -12], [k * 5, 10, -20], [k * 7, 18, -21]], 4, 1.6, 'pinto2');
    } else {
      const fogo = f === 2, N = fogo ? 6 : 4;
      for (let k = 0; k < N; k++) { const q = k / (N - 1), a = -0.9 + q * 1.6, R = hr * 0.8; const p = [0, Math.cos(a) * R, -Math.sin(a) * R * 1]; if (fogo) chama(c, H, p, [0, Math.cos(a * 0.7) + 0.2, -Math.sin(a) - 0.25], [0, 0.1, -1], 17 + Math.sin(q * Math.PI) * 13, 5.2, ['miolo', 'fogo', 'fogo', 'brasa'], t, k); else c.lamina(H, [p, [0, p[1] + 6, p[2] - 1], [0, p[1] + 10 + Math.sin(q * 3) * 5, p[2] - 4]], 4.6, 2, 'crista', { tipo: 'couro', dorso: () => V(1, 0, 0) }); }
      // elmo e peitoral
      if (fogo) {
        c.m.grade(36, 12, (u, v, r) => { const a = 0.15 + v * 1.3, q = u * TAU, R = hr + 1.4; r.set(Math.sin(q) * Math.sin(a) * R, Math.cos(a) * R + 0.6, Math.cos(q) * Math.sin(a) * R).applyMatrix4(H); }, { mat: (u, v) => (Math.cos(u * TAU) > 0.2 && v > 0.5 ? null : v > 0.86 || Math.abs(Math.sin(u * TAU)) < 0.12 ? 'ouro' : 'aco'), tipo: 'metal' });
        c.lamina(H, [[0, 8, 11], [0, 4, 15.5], [0, 0, 19]], 3.2, 1.6, 'ouro', { tipo: 'metal' });
        for (const s of LADOS) chama(c, H, [s * 11, 3, -1], [s * 0.9, 0.7, -0.5], [0, 0.4, -1], 16, 3.4, ['ouro', 'miolo'], t, s);
      }
      c.m.grade(30, 16, (u, v, r) => { const q = (u - 0.5) * 2.7, a = 0.75 + v * 1.45; r.set(Math.sin(q) * Math.sin(a) * (T[0] + 2), Math.cos(a) * (T[1] + 1.4), Math.cos(q) * Math.sin(a) * (T[2] + 2.4)).applyMatrix4(C); }, { mat: (u, v) => (u < 0.08 || u > 0.92 || v > 0.9 || v < 0.1 || (fogo && Math.hypot((u - 0.5) * 2.1, v - 0.45) < 0.24) ? (fogo ? 'ouro' : 'aco2') : 'aco'), tipo: 'metal' });
      for (const s of LADOS) c.bola(C, s * (T[0] - 1), 9, 1, 6.5, 6, 7, (u, v) => (v > 0.6 ? (fogo ? 'ouro' : 'aco2') : 'aco'), { tipo: 'metal' });
      // cauda em foice
      const n = fogo ? 7 : 5; for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) / n * 2, h = (fogo ? 46 : 36) * (1 - Math.abs(x) * 0.25), pts = [[x * 5, 4, -11], [x * 13, 4 + h * 0.62, -22], [x * 22, 6 + h * 0.86, -34], [x * 27, h * 0.42, -44]];
        if (fogo && k % 2) c.tubo(C, pts, (v) => [1.5, Math.sin(Math.min(1, v + 0.18) * 2.9) * 5.6 + 0.4], (u, v) => ['miolo', 'fogo', 'fogo', 'brasa'][Math.min(3, Math.floor(v * 4))], { nv: 22, tipo: 'pele', dorso: () => V(0, 1, -0.6), e1: 0.3 });
        else c.tubo(C, pts, (v) => [1.5, Math.sin(Math.min(1, v + 0.18) * 2.9) * 5.2 + 0.4], (u, v) => (v > 0.8 ? 'preto' : k % 2 ? 'verde2' : 'verde'), { nv: 22, dorso: () => V(0, 1, -0.6), e1: 0.3 }); }
    }
    for (const s of LADOS) {
      const M = em(C, s * (T[0] - 3), [5, 8, 11][f], -4, 0, s * -0.22, s * (f === 0 ? -0.1 : 0) + bate * s);
      asa(c, M, s, [{ n: 4, comp: 17, larg: 5, a0: 0.7, a1: 2.2, pena: 'pinto2', cobre: 'pinto', braco: 'pinto' }, { n: 6, comp: 40, larg: 5.8, a0: 0.4, a1: 2.2, tras: -0.15, pena: (u, v) => (v > 0.6 ? 'preto' : 'verde'), cobre: 'pena', braco: 'pena' }, { n: 8, comp: 62, larg: 7.6, a0: 0.3, a1: 2.2, tras: -0.12, pena: (u, v) => (v > 0.8 ? 'brasa' : v > 0.58 ? 'fogo' : 'verde'), cobre: (u, v) => (v > 0.7 ? 'miolo' : 'pena'), braco: 'aco' }][f]);
      const y = f ? -19 : -14; c.perna(C, [s * 6.5, y + 6, 1], [s * 7, y - 6, 4], f ? 3.6 : 2.4, 2, -1, f ? 'perna' : 'bico', { tipo: 'couro' }); garras(c, C, s * 7, y - 6, 4, f ? 8 : 5.5, 1.9, f ? 'perna' : 'bico');
      if (f) c.tubo(C, [[s * 7, y - 2, 1], [s * 8, y - 1, -7], [s * 8.5, y + 4 + f * 2, -12 - f * 5]], (v) => (2 + f * 0.5) * (1 - v) + 0.2, f === 2 ? 'ouro' : 'aco', { nu: 8, tipo: 'metal', e0: 0 }); // espora
    }
  },
};

// ================================================================ Coruja-Lume
const AZUL = { lume: ['#3f63a8', '#5a8edb', '#74a9ec', '#90c2f6', '#b2dafc', '#e6f7ff'], lume2: ['#6f9fd8', '#a6d2f7', '#c0e3fc', '#d8f0ff', '#ecf9ff', '#ffffff'], lume3: ['#4a3f94', '#6658bd', '#7a6cd0', '#8f82de', '#aa9eea', '#d0c8f8'] };
const coruja = {
  id: 'coruja-lume', escala: [0.43, 0.39, 0.385], vivos: ['lume', 'lume2', 'lume3', 'ouro', 'vela'],
  cores: { ...AZUL, pena: '#7d6fa6', pena2: '#5f5389', claro: '#b8aad2', cara: '#efe6f0', bico: '#e9ba5e', ouro: galo.cores.ouro, ferro: '#5a5468', vela: ['#c98a34', '#f3c357', '#fad572', '#ffe392', '#fff0ba', '#fffce8'], cristal: '#7fd0e6' },
  tintas: { e: '#241f3a', b: '#ffffff', i: '#ffd25a', a: '#e89a34', l: '#8fd4ff' },
  olhos: { filhote: ['.aiiia.', 'aiieeia', 'iiebbei', 'iiebeei', 'iieeeei', 'aiieeia', '.aiiia.'], sabio: ['aa.....', 'aaaaa..', 'aieeiaa', 'iebbeia', 'iebeeia', 'aieeia.', '.aiia..'], lume: ['ll.....', 'lllll..', 'lbbbbll', 'bbeebbl', 'bbeebbl', 'lbbbbl.', '.llll..'] },
  montar(c, f, t) {
    const C = mt(0, 38, 0, f ? -0.06 : 0), T = [[18, 17, 17], [16, 20, 15.5], [18, 23, 17]][f], peito = (u, v) => (Math.cos(u * TAU) > 0.35 && v > 0.3 ? (Math.floor(v * 13) + Math.floor(u * 22)) % 3 ? 'claro' : 'pena' : 'pena');
    c.bola(C, 0, 0, 0, ...T, peito, { nu: 40, nv: 26 });
    const H = em(C, 0, [15, 22, 27][f], [4, 4, 5][f], 0.05, 0, 0.06), hr = [17, 16.5, 19][f];
    c.bola(H, 0, 0, 0, hr, hr * 0.84, hr * 0.86, 'pena', { nu: 26, nv: 18 });
    for (const s of LADOS) c.bola(H, s * hr * 0.42, 0.5, hr * 0.55, hr * 0.55, hr * 0.58, hr * 0.38, 'cara', { tipo: 'pele' }); // disco do rosto
    c.tubo(H, [[0, 0.5, hr * 0.86], [0, -2.5, hr * 1.08], [0, -6.5, hr * 1.02]], (v) => 3 - v * 2, 'bico', { tipo: 'couro' });
    c.par(H, [hr * 0.44, 1, hr * 0.92], [0.28, 0.06, 0.95], ['filhote', 'sabio', 'lume'][f]);
    for (const s of LADOS) { // orelhas de pena
      const n = [1, 2, 3][f]; for (let k = 0; k < n; k++) { const l = [9, 19, 27][f] * (1 - k * 0.22); c.lamina(H, [[s * (hr * 0.5 + k * 2), hr * 0.55, 1 - k * 2], [s * (hr * 0.72 + k * 5), hr * 0.62 + l * 0.6, -2 - k * 2], [s * (hr * 0.95 + k * 9), hr * 0.6 + l, -7 - k * 3]], 4.4, 1.8, (u, v) => (f === 2 && v > 0.6 ? 'lume' : v > 0.6 ? 'claro' : 'pena2')); }
      const A = em(C, s * (T[0] - 3), [7, 9, 10][f], -4, 0, s * -0.22, s * sen(t) * 0.28);
      asa(c, A, s, [{ n: 4, comp: 17, larg: 5.4, a0: 0.9, a1: 2.5, pena: 'pena2', cobre: 'pena', braco: 'pena' }, { n: 6, comp: 42, larg: 6.6, a0: 0.5, a1: 2.4, tras: -0.15, pena: (u, v) => (v > 0.72 ? 'claro' : 'pena2'), cobre: 'pena', braco: 'pena' }, { n: 8, comp: 58, larg: 7.8, a0: 0.42, a1: 2.4, tras: -0.12, pena: (u, v) => (v > 0.8 ? 'lume2' : v > 0.56 ? 'lume' : v > 0.4 ? 'lume3' : 'pena2'), cobre: (u, v) => (v > 0.72 ? 'claro' : 'pena'), braco: 'pena' }][f]);
      const y = -T[1] + 1; garras(c, C, s * 6, y, 6, 5, 2, 'bico');
    }
    if (f === 0) chama(c, H, [0, 20, 0], [0.1, 1, 0], [0.4, 0, -1], 17, 6, ['lume2', 'lume', 'lume3'], t, 1); // a primeira chaminha, solta no ar
    else if (f === 1) { // lampião nas garras
      const L = em(C, 0, -31, 9, 0.1, 0, sen(t) * 0.12); c.tubo(L, [[0, 9, 0], [0, 13, 0]], 1.6, 'ferro', { tipo: 'metal' }); anel(c, em(L, 0, 13, 0, Math.PI / 2), 3.4, 1.1, 'ferro', { nu: 20 });
      c.bola(L, 0, 7, 0, 7.5, 3, 7.5, 'ferro', { tipo: 'metal' }); c.bola(L, 0, 0, 0, 7, 7.5, 7, (u, v) => (Math.abs(((u * 4 + 0.5) % 1) - 0.5) < 0.09 ? 'ferro' : 'lume2'), { nu: 32, tipo: 'pele', tom: 0.2 }); c.bola(L, 0, -7, 0, 7, 2.6, 7, 'ferro', { tipo: 'metal' });
      for (const s of LADOS) chama(c, H, [s * 3, 11, -2], [s * 0.3, 1, -0.1], [0, 0, -1], 15, 4, ['lume2', 'lume', 'lume3'], t, s); chama(c, H, [0, 12, 0], [0, 1, 0], [0, 0, -1], 21, 4.6, ['lume2', 'lume', 'lume3'], t, 2);
      for (const k of [-1, 0, 1]) c.lamina(C, [[k * 4, -12, -11], [k * 7, -24, -17], [k * 9, -35, -20]], 4.6, 1.4, (u, v) => (v > 0.7 ? 'claro' : 'pena2'));
    } else {
      const A = em(H, 0, 3, -13, Math.PI / 2 + 0.12); anel(c, A, 32, 1.7, 'ouro', { nu: 72 }); // aro de luz com sete velas
      for (let k = 0; k < 7; k++) { const a = -1.75 + k * 0.583, x = Math.sin(a) * 32, y = 3 + Math.cos(a) * 32; c.bola(H, x, y, -13, 3, 3, 3, 'ouro', { nu: 10, nv: 8, tipo: 'metal' }); chama(c, H, [x, y + 1, -13], [Math.sin(a), Math.cos(a) + 0.7, 0], [0.2, 0, -1], 15, 4.4, ['lume2', 'lume', 'lume3'], t, k); }
      c.lamina(H, [[0, 6, hr * 0.8], [0, 13, hr * 0.6], [0, 23, hr * 0.3]], 3.6, 2, 'ouro', { tipo: 'metal' }); for (const s of LADOS) c.lamina(H, [[s * 4, 7, hr * 0.76], [s * 7, 12, hr * 0.55], [s * 10, 18, hr * 0.3]], 2.6, 1.6, 'ouro', { tipo: 'metal' });
      c.tubo(C, [[-11, 13, 10], [0, 8, 17], [11, 13, 10]], 1.8, 'ouro', { tipo: 'metal', dorso: () => V(0, 1, 0) }); c.bola(C, 0, 4, 18, 5, 7, 3.6, 'lume2', { nu: 6, nv: 6, tipo: 'metal' }); // cristal no peito
      for (let k = -2; k <= 2; k++) { const l = 32 - Math.abs(k) * 5; c.tubo(C, [[k * 3, -14, -9], [k * 7, -14 - l * 0.5, -15], [k * 9 + sen(t + k * 0.1) * 2, -14 - l, -14]], (v) => [2.4 + Math.sin(v * 3) * 1.6 + (v > 0.8 ? 2.4 : 0), 1.3], (u, v) => (v > 0.86 ? 'lume2' : v > 0.72 ? 'lume' : v > 0.6 ? 'lume3' : 'pena2'), { nv: 24, dorso: () => V(0, 0.1, 1), e1: 0.15 }); }
    }
  },
};

// ================================================================ Mico Pólvora
const mico = {
  id: 'mico-polvora', escala: [0.43, 0.46, 0.41], vivos: ['brasa', 'fogo', 'miolo', 'ouro', 'vidro'],
  cores: { ...FOGO, pelo: '#e39a45', juba: '#cf7a34', juba2: '#eeb35c', cara: '#dcb294', focinho: '#f6dcc4', bomba: '#4b4a5e', bomba2: '#6d6c84', corda: '#e6cf9c', ouro: galo.cores.ouro, couro: '#7d5140', lona: '#b8433e', lona2: '#efe0c0', aco: '#a7b0bf', aco2: '#727d92', vidro: ['#2f6d86', '#4fa5bd', '#6bbfd2', '#8ad4e2', '#aee6ee', '#eefcff'], fumo: '#d9cfc6' },
  tintas: { e: '#2a1e28', b: '#fffdf2', i: '#f6cf6a', c: '#2a1e28' },
  olhos: { filhote: ['.eee.', 'ebbee', 'ebbee', 'eeebe', '.iii.'], sapeca: ['...ee', '.eee.', 'ebbee', 'ebbee', 'eeebe', '.iii.'] },
  montar(c, f, t) {
    const C = mt(0, [36, 42, 42][f], 0, f ? -0.05 : 0.05), T = [[11, 12, 10.5], [10.5, 14, 10], [12, 16, 11]][f];
    c.bola(C, 0, 0, 0, ...T, 'pelo');
    const H = em(C, 0, [18, 25, 28][f], [5, 6, 7][f], 0.05, 0, -0.08), hr = [16, 16, 17][f];
    const N = [13, 16, 19][f], L = [8, 14, 23][f]; // juba: em cada forma mais explosiva
    for (let l = 0; l < (f === 2 ? 2 : 1); l++) for (let k = 0; k < N; k++) { const a = (k + l * 0.5) / N * TAU, x = Math.sin(a), y = Math.cos(a), g = L * (0.82 + ((k * 5) % 4) * 0.11) * (l ? 0.72 : 1) * (y < -0.6 ? 0.75 : 1);
      if (f === 2 && !l) chama(c, H, [x * hr * 0.75, y * hr * 0.75, -3], [x, y + 0.1, -0.22], [y * 0.5, -x * 0.5, -0.6], g + 8, 5, ['juba', 'juba2', 'fogo', 'miolo'], t, k); else c.lamina(H, [[x * hr * 0.7, y * hr * 0.7, -1 + l * 3], [x * (hr + g * 0.45), y * (hr + g * 0.45), -1 + l * 2], [x * (hr + g), y * (hr + g), -5 + l]], 4.8, 2, k % 3 ? 'juba' : 'juba2', { dorso: () => V(0, 0, 1) }); }
    c.bola(H, 0, 0, 0, hr, hr * 0.94, hr * 0.86, 'pelo', { nu: 24 }); c.bola(H, 0, -1, hr * 0.36, hr * 0.78, hr * 0.74, hr * 0.62, 'cara', { nu: 24, tipo: 'pele' }); c.bola(H, 0, -5.4, hr * 0.8, 6.4, 4.8, 4.4, 'focinho', { tipo: 'pele' }); for (const s of LADOS) c.bola(H, s * 1.5, -3.6, hr * 0.8 + 4.2, 0.9, 0.8, 0.6, 'bomba', { nu: 8, nv: 6 });
    c.tubo(H, [[-3.4, -6.6, hr * 0.8 + 3.8], [0, -7.8, hr * 0.8 + 4.4], [3.6, -6.2, hr * 0.8 + 3.8]], 0.7, 'bomba', { nu: 6, dorso: () => V(0, 1, 0) }); // sorriso torto
    c.par(H, [hr * 0.5, 0.2, hr * 0.84], [0.36, 0.06, 0.95], f ? 'sapeca' : 'filhote');
    for (const s of LADOS) if (!f) { c.bola(H, s * hr * 0.98, 3, -1, 3, 5, 5, 'pelo'); c.bola(H, s * hr * 1.08, 3, 0.6, 1.8, 3.2, 3.2, 'focinho'); }
    const bomba = (M, x, y, z, r, k = 0) => { const P = em(M, x, y, z); c.bola(P, 0, 0, 0, r, r, r, 'bomba', { nu: 22, nv: 16, tipo: 'metal' }); c.tubo(P, [[0, r * 0.8, 0], [0, r * 1.18, 0]], r * 0.36, 'bomba2', { tipo: 'metal', e0: 0 }); c.tubo(P, [[0, r * 1.1, 0], [r * 0.25, r * 1.5, 0], [r * 0.6, r * 1.65, 0]], 1.1, 'corda', { nu: 8 }); for (let q = 0; q < 5; q++) { const a = (q + t) / 5 * TAU; chama(c, P, [r * 0.6, r * 1.65, 0], [Math.sin(a), Math.cos(a) + 0.2, 0.2], [0, 0, 1], r * 0.62, r * 0.17, ['miolo', 'fogo'], t, q + k); } };
    const braco = (a, b, m) => { c.tubo(C, [a, b, m], (v) => 3.8 - v * 0.8, 'pelo'); c.bola(C, ...m, 3.6, 3.4, 3.6, 'cara', { nu: 12, tipo: 'pele' }); };
    const foguete = (M, l, r) => { c.tubo(M, [[0, 0, -l], [0, 0, l * 0.72]], r, (u, v) => (Math.floor(v * 6) % 2 ? 'lona' : 'lona2'), { nu: 20, nv: 24, e0: 0, e1: 0 }); c.tubo(M, [[0, 0, l * 0.7], [0, 0, l * 1.2]], (v) => r * 1.12 * (1 - v) + 0.3, 'ouro', { nu: 18, tipo: 'metal', e0: 0, e1: 0 }); c.tubo(M, [[0, 0, -l * 1.1], [0, 0, -l * 0.92]], r * 0.86, 'aco2', { tipo: 'metal', e0: 0, e1: 0 }); for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; c.lamina(M, [[Math.sin(a) * r * 0.8, Math.cos(a) * r * 0.8, -l * 0.4], [Math.sin(a) * r * 1.8, Math.cos(a) * r * 1.8, -l * 0.9], [Math.sin(a) * r * 2.1, Math.cos(a) * r * 2.1, -l * 1.25]], r * 0.7, 1, 'aco', { tipo: 'metal', dorso: () => V(Math.cos(a), -Math.sin(a), 0) }); } for (const [x, y, k] of [[0, 0, 1], [r * 0.4, 0, 2], [-r * 0.4, 0, 3]]) chama(c, M, [x, y, -l], [x * 0.03, 0, -1], [0, 1, 0], l * (k === 1 ? 1.25 : 0.85), r * (k === 1 ? 0.9 : 0.55), ['miolo', 'miolo', 'fogo', 'brasa'], t, k); };
    if (f === 0) { // agarrado numa bomba do tamanho dele
      bomba(C, 0, -14, 12, 14); braco([-9, 6, 2], [-15, -3, 9], [-12, -9, 18]); braco([9, 6, 2], [15, -3, 9], [12, -9, 18]); for (const s of LADOS) { c.tubo(C, [[s * 7, -9, 0], [s * 15, -17, 5], [s * 12, -25, 13]], 3.6, 'pelo'); c.bola(C, s * 11, -26, 15, 3.6, 3, 4.6, 'cara', { nu: 12 }); }
      c.tubo(C, [[0, -8, -8], [6, -14, -18], [16, -8, -22], [18, 4, -20], [12, 9, -18]], (v) => 2.8 - v * 0.8, 'juba', { nv: 20, dorso: () => V(0.3, 0.2, 1) });
      nuvem(c, C, [[0, -29, -3, 7], [-9, -28, -5, 5.5], [9, -29, -5, 6], [3, -32, 6, 4.5]], 'fumo');
    } else {
      for (const s of LADOS) c.bola(H, s * hr * 0.42, hr * 0.62, hr * 0.62, 5, 4.6, 3, (u, v) => (Math.cos(u * TAU) > 0.45 && v > 0.2 && v < 0.8 ? 'vidro' : 'ouro'), { nu: 24, tipo: 'metal' }); anel(c, em(H, 0, hr * 0.52, 0, 0.18), hr * 0.95, 1.6, 'couro', { tipo: 'couro' }); // óculos de voo
      c.tubo(C, [[-9, 9, 6], [0, 1, 11], [9, -7, 6]], (v) => [1.4, 2.6], 'couro', { dorso: () => V(0.6, 0.8, 0), tipo: 'couro' }); for (const q of [-5, 0, 5]) c.tubo(C, [[q, 5 - q * 0.8 - 5, 12], [q + 1.5, 9 - q * 0.8 - 5, 12.4]], 1.5, 'ouro', { nu: 8, nv: 6, tipo: 'metal' });
      if (f === 1) { // cavalga um rojão
        const R = em(C, 0, -17, 3, -0.28); foguete(R, 25, 7); for (const s of LADOS) { c.tubo(C, [[s * 7, -9, 1], [s * 12, -13, 9], [s * 10, -23, 9]], 3.8, 'pelo'); c.bola(C, s * 10, -24, 11, 3.4, 3, 4.8, 'cara', { nu: 12 }); }
        braco([-9, 7, 2], [-13, -1, 11], [-5, -6, 17]); braco([9, 7, 2], [19, 12, 4], [21, 23, 7]); bomba(C, 22, 32, 7, 8, 3);
        c.tubo(C, [[0, -9, -8], [-5, -9, -20], [-13, 2, -26], [-12, 14, -24], [-5, 15, -22]], (v) => 2.8 - v * 0.7, 'juba', { nv: 22, dorso: () => V(0.3, 0.2, 1) });
      } else { // mochila com dois rojões e três bombas
        for (const s of LADOS) { foguete(em(C, s * 23, -1, -11, -1.25, s * 0.3), 24, 8); c.tubo(C, [[s * 5, 9, 7], [s * 9, 13, -2], [s * 11, 6, -11]], 2.2, 'couro', { tipo: 'couro' }); c.tubo(C, [[s * 6, -11, 0], [s * 11, -19, 9], [s * 9, -29, 4]], 4.2, 'pelo'); c.bola(C, s * 9, -30.5, 6.5, 3.8, 3, 5.4, 'cara', { nu: 12 }); c.bola(C, s * 12, 8, 1, 5.4, 4.8, 6, 'aco', { tipo: 'metal' }); }
        braco([-11, 7, 2], [-23, 5, 8], [-31, 14, 13]); bomba(C, -33, 24, 14, 9.4, 1); braco([11, 7, 2], [23, 3, 9], [28, 9, 15]); bomba(C, 30, 19, 16, 9.4, 4);
        c.tubo(C, [[0, -11, -8], [3, -24, -16], [16, -33, -14], [28, -27, -8], [27, -17, -6]], (v) => 3.2 - v * 0.8, 'juba', { nv: 24, dorso: () => V(0.3, 0.2, 1) }); bomba(C, 27, -14, -5, 6.6, 7);
      }
    }
  },
};

// ================================================================ Falcão do Vento
const falcao = {
  id: 'falcao-do-vento', escala: [0.42, 0.42, 0.39], vivos: ['vento', 'vento2', 'ouro'],
  cores: { pena: '#6d8fa3', pena2: '#4a6a82', claro: '#e9efe9', risca: '#9db4ba', bico: '#5d6675', cera: '#efc15e', perna: '#efc15e', vento: ['#3e9a94', '#6cc7bb', '#8ad8ca', '#a8e6d8', '#c8f2e6', '#f4fffb'], vento2: ['#74bdb6', '#b4e8dc', '#ccf2e8', '#e0f9f2', '#f0fdf9', '#ffffff'], prata: '#b7c4d2', prata2: '#8494a8', ouro: galo.cores.ouro },
  tintas: { e: '#1f2634', b: '#ffffff', i: '#f4c24e', c: '#26313f' },
  olhos: { filhote: ['.eeee.', 'eebbee', 'eebbee', 'eeeebe', 'eeeeee', '.eeee.'], agudo: ['.....cc', '..ccccc', 'cccebbi', '.iieebi', '.iieeei', '..iiii.'] },
  montar(c, f, t) {
    const C = mt(0, 40, 0, [0, 0.35, 0.3][f]), T = [[15, 14.5, 15], [12, 13, 18], [14, 15, 21]][f], peito = (u, v) => (Math.cos(u * TAU) > -0.1 && v > 0.42 ? (Math.floor(v * 17) % 3 === 0 && Math.floor(u * 26) % 2 ? 'risca' : 'claro') : 'pena');
    c.bola(C, 0, 0, 0, ...T, peito, { nu: 40, nv: 26 });
    const H = em(C, 0, [15, 14, 16][f], [5, 14, 17][f], [0.02, -0.3, -0.26][f]), hr = [14.5, 11.5, 12][f];
    if (f) c.tubo(C, [[0, 4, 8], [0, 13, 13]], (v) => 11.5 - v * 1.5, 'claro', { e0: 0, e1: 0 });
    c.bola(H, 0, 0, 0, hr, hr * 0.93, hr, (u, v) => { const s = Math.abs(Math.sin(u * TAU)), z = Math.cos(u * TAU); return v < 0.44 || z < -0.2 || (s > 0.5 && s < 0.86 && z > 0 && v < 0.78) ? 'pena2' : 'claro'; }, { nu: 40, nv: 26 }); // bigode de falcão
    c.tubo(H, [[0, 0, hr * 0.84], [0, 0, hr * 1.22], [0, -5, hr * 1.42]], (v) => [4 - v * 2.8, 4 - v * 2.6], (u, v) => (v < 0.36 ? 'cera' : 'bico'), { tipo: 'couro' });
    c.par(H, [hr * 0.6, 2, hr * 0.78], [0.55, 0.1, 0.82], f ? 'agudo' : 'filhote');
    const cri = [[1, 11], [3, 20], [5, 34]][f]; for (let k = 0; k < cri[0]; k++) { const x = k - (cri[0] - 1) / 2; if (f === 0) c.tubo(H, [[0, 11, 0], [-2, 21, -2], [5, 25, -3], [8, 19, -3], [4, 17, -3]], (v) => 3.4 - v * 2.4, 'vento', { nv: 22, tipo: 'pele', dorso: () => V(0, 0, 1) }); else c.lamina(H, [[x * 3, 8, -5], [x * 6, 15 + (2 - Math.abs(x)) * 2, -13], [x * 8, 17 + (2 - Math.abs(x)) * 3, -14 - cri[1] * 0.8]], 4, 1.6, (u, v) => (v > 0.6 && f === 2 ? 'vento' : v > 0.6 ? 'risca' : 'pena2')); }
    if (f === 2) { // máscara de prata
      c.m.grade(36, 12, (u, v, r) => { const a = 0.3 + v * 1.0, q = u * TAU, R = hr + 1.3; r.set(Math.sin(q) * Math.sin(a) * R, Math.cos(a) * R * 0.95, Math.cos(q) * Math.sin(a) * R).applyMatrix4(H); }, { mat: (u, v) => (Math.cos(u * TAU) < -0.1 || (v > 0.62 && Math.cos(u * TAU) < 0.93) ? null : v < 0.14 || v > 0.88 ? 'ouro' : 'prata'), tipo: 'metal' });
      for (const s of LADOS) c.lamina(H, [[s * 7, 7, 8], [s * 13, 13, 0], [s * 17, 22, -10]], 3.4, 1.4, 'prata', { tipo: 'metal' });
      c.tubo(C, [[-10, 9, 12], [0, 2, 21], [10, 9, 12]], (v) => [1.6, 4 + Math.sin(v * Math.PI) * 3], (u, v) => (Math.abs(v - 0.5) < 0.12 ? 'ouro' : 'prata'), { nv: 24, tipo: 'metal', dorso: () => V(0, 1, 0.3) });
    }
    for (const s of LADOS) {
      const A = em(C, s * (T[0] - 3), 6, 0, [0, -0.35, -0.3][f], s * -0.12, s * sen(t) * 0.28);
      asa(c, A, s, [{ n: 4, comp: 18, larg: 5.2, a0: 0.75, a1: 2.3, pena: 'pena2', cobre: 'pena', braco: 'pena' }, { n: 7, comp: 50, larg: 5.8, a0: 0.62, a1: 2.3, pena: (u, v) => (v > 0.72 ? 'risca' : 'pena2'), cobre: 'pena', braco: 'pena', tras: -0.5 }, { n: 8, comp: 64, larg: 6.8, a0: 0.38, a1: 1.75, pena: (u, v) => (v > 0.78 ? 'vento2' : v > 0.5 ? 'vento' : 'pena2'), cobre: 'pena', braco: 'prata', tras: -0.4 }][f]);
      if (f === 2) asa(c, em(C, s * (T[0] - 4), -4, -8, -0.3, s * 0.3, s * sen(t + 0.25) * 0.26), s, { n: 5, comp: 40, larg: 6, a0: 1.5, a1: 2.75, pena: (u, v) => (v > 0.55 ? 'vento2' : 'vento'), cobre: 'pena2', braco: 'pena2', tras: -0.4 }); // segundo par de asas, só de vento
      garras(c, C, s * 5.5, -T[1] + 1, f ? 2 : 5, f ? 7.5 : 5, 2, 'perna');
    }
    for (const k of f ? [-2, -1, 0, 1, 2] : [-1, 0, 1]) { const l = [13, 27, 34][f]; c.lamina(C, [[k * 2.4, -2, -T[2] + 4], [k * 4.5, -4, -T[2] - l * 0.5], [k * 7, -7, -T[2] - l]], 4.6, 1.4, (u, v) => (v > 0.84 ? 'claro' : v > 0.68 ? 'pena2' : 'pena')); }
    // o vento dele: rodamoinho, depois fitas, depois um furacão em volta
    const fita = (M, R, volta, sobe, r, a0, mat) => anel(c, M, R, r, mat, { nu: 70, volta, sobe, a0, tipo: 'pele', perfil: (u) => Math.sin(u * Math.PI) ** 0.7 + 0.05 });
    if (f === 0) for (const [y, R, r, a] of [[14, 14, 2.5, 0], [8, 10, 2.1, 1.6], [3, 6, 1.7, 3.4]]) fita(mt(0, y, 0), R, 4.8, 2, r, a + t * TAU, y === 8 ? 'vento2' : 'vento');
    else if (f === 1) for (const [y, R, a] of [[17, 17, 0.4], [10, 11, 2.6]]) fita(mt(0, y, -4), R, 4.6, 4, 2.2, a + t * TAU, R > 12 ? 'vento' : 'vento2');
    else { fita(mt(0, 30, 0, 0.25, 0, 0.2), 33, 5, 10, 2.8, 0.7 + t * TAU, 'vento'); fita(mt(0, 12, -2), 21, 4.9, 4, 2.6, 2.4 + t * TAU, 'vento2'); fita(mt(0, 4, -2), 13, 4.8, 3, 2.2, 4.4 + t * TAU, 'vento'); }
  },
};

// ================================================================ Besouro-Tambor
const besouro = {
  id: 'besouro-tambor', escala: [0.46, 0.47, 0.46], vivos: ['ouro', 'som', 'asa'],
  cores: { casca: '#8f3d46', casca2: '#6c2d3c', brilho: '#c0605a', preto: '#4a3844', couro: '#efdfba', couro2: '#d8bd8a', corda: '#f4e6c2', madeira: '#a4683f', madeira2: '#7e4c33', ouro: galo.cores.ouro, barriga: '#c98f6a', asa: ['#b07a4a', '#e6b878', '#f0cc92', '#f7dcab', '#fceac6', '#fffae8'], som: ['#cf8a34', '#f2b94c', '#f9cd68', '#ffde88', '#ffedb0', '#fffbe4'], luva: '#5a4650' },
  tintas: { e: '#231a22', b: '#fffdf2', i: '#ffcf5a', a: '#e08a30', c: '#231a22' },
  olhos: { filhote: ['.eeee.', 'eebbee', 'eebbee', 'eeeebe', 'eeeeee', '.eeee.'], bravo: ['.....cc', '.cccccc', 'cceebii', '.ieeeii', '.iieii.', '..aaa..'] },
  montar(c, f, t) {
    const C = mt(0, 36, 0, [0.05, -0.28, -0.32][f]), T = [[17, 14, 17], [15, 14, 18], [18, 17, 20]][f];
    const tambor = (M, r, h, k = 0) => { // corpo com cordas em zigue-zague e couro em cima
      c.m.grade(48, 14, (u, v, q) => { const a = u * TAU, R = r * (1 + 0.1 * Math.sin(v * Math.PI)); q.set(Math.sin(a) * R, h * (0.5 - v), Math.cos(a) * R).applyMatrix4(M); }, { mat: (u, v) => (v < 0.16 || v > 0.84 ? 'ouro' : Math.abs(Math.abs(((u * 7) % 1) - 0.5) * 2 - (v - 0.16) / 0.68) < 0.17 ? 'corda' : k % 2 ? 'madeira2' : 'madeira'), tipo: 'couro' });
      for (const s of LADOS) c.m.grade(28, 6, (u, v, q) => { const a = u * TAU; q.set(Math.sin(a) * r * v, s * h * 0.5 + s * (1 - v * v) * 1.4, Math.cos(a) * r * v).applyMatrix4(M); }, { mat: (u, v) => (v < 0.36 ? 'couro2' : 'couro'), tipo: 'pele' });
    };
    c.bola(C, 0, -2, 0, ...T, (u, v) => (v > 0.5 ? (Math.floor(v * 16) % 2 ? 'barriga' : 'couro2') : 'preto'), { nu: 28, nv: 20 });
    const H = em(C, 0, [3, 6, 8][f], [15, 17, 20][f], [0, 0.28, 0.3][f]), hr = [13, 11.5, 12.5][f];
    c.bola(H, 0, 0, 0, hr, hr * 0.88, hr * 0.9, 'preto', { nu: 24, tipo: 'couro' }); c.bola(H, 0, 4, -4, hr + 1.5, hr * 0.86, hr * 0.8, 'casca', { nu: 24, tipo: 'metal' });
    c.par(H, [hr * 0.6, -0.5, hr * 0.76], [0.5, 0.05, 0.86], f ? 'bravo' : 'filhote');
    for (const s of LADOS) c.tubo(H, [[s * 3, -6, hr * 0.75], [s * 5, -8, hr * 0.95], [s * 2, -9.5, hr * 1.12]], (v) => 2 - v * 1.4, 'casca2', { nu: 8, tipo: 'metal' });
    const chifre = (pts, r, m = 'casca') => c.tubo(H, pts, (v) => r * (1 - v * 0.72), (u, v) => (f === 2 && v > 0.72 ? 'ouro' : m), { nv: 20, nu: 14, tipo: 'metal', e0: 0, e1: 0.15 });
    if (f === 0) { chifre([[0, 7, 9], [0, 14, 14], [0, 18, 13]], 4.4); for (const s of LADOS) { c.tubo(H, [[s * 6, 8, 5], [s * 11, 15, 8], [s * 14, 16, 12]], 1.1, 'preto', { nu: 8 }); c.bola(H, s * 14, 16.5, 12.5, 2.6, 2.6, 2.6, 'som', { nu: 10, nv: 8, tipo: 'pele' }); } }
    else { chifre([[0, 5, 9], [0, 13, 20], [0, 26, 24], [0, 37 + f * 5, 17]], 5.6); if (f === 1) for (const s of LADOS) chifre([[0, 24, 23], [s * 5, 29, 25], [s * 9, 37, 23]], 3); else for (const s of LADOS) { chifre([[s * 8, 7, 5], [s * 21, 14, 11], [s * 25, 29, 14], [s * 16, 41, 13]], 5.2, 'casca2'); chifre([[0, 30, 23], [s * 6, 35, 24], [s * 9, 44, 20]], 3); } }
    // élitros abertos e asas
    const abre = [0.25, 0.75, 0.95][f];
    for (const s of LADOS) {
      const E = em(C, s * 3, 9, 7, 0.35 * f, -s * abre, s * abre * 0.75), l = [24, 32, 40][f];
      c.m.grade(22, 16, (u, v, r) => { const a = (u - 0.5) * Math.PI, w = Math.sin(Math.min(1, v * 0.86 + 0.14) * Math.PI) ** 0.6; r.set(s * (6 + Math.sin(a) * [10, 9.5, 12][f] * w + 3), Math.cos(a) * 7.5 * w + 1, -v * l).applyMatrix4(E); }, { mat: (u, v) => (f === 2 && (u < 0.1 || u > 0.9 || Math.abs(v - 0.3) < 0.05) ? 'ouro' : (u - 0.35) ** 2 + (v - 0.35) ** 2 < 0.02 ? 'brilho' : 'casca'), tipo: 'metal' });
      for (const [k, a] of (f === 2 ? [[0, 0.5], [1, 1.35]] : [[0, 0.95]])) { const g = [24, 40, 56][f] * (k ? 0.8 : 1), A = em(C, s * 7, 7, -5, -0.3, s * 0.35, s * sen(t + k * 0.3) * 0.3), dx = s * Math.sin(a), dy = Math.cos(a); c.tubo(A, [[0, 0, 0], [dx * g * 0.5, dy * g * 0.5 + 3, -g * 0.15], [dx * g, dy * g, -g * 0.4]], (v) => [Math.sin(Math.min(1, v * 0.8 + 0.12) * Math.PI) ** 0.8 * g * 0.2 + 0.4, 0.8], (u, v) => (Math.abs(((u * 4) % 1) - 0.5) < 0.1 || v < 0.1 ? 'couro2' : 'asa'), { nu: 24, nv: 20, tipo: 'pele', dorso: () => V(0, 0.2, 1), e1: 0.2 }); }
      // patas; nas formas grandes a da frente é punho
      for (const [k, z] of [[0, 9], [1, 1], [2, -7]]) { const x = s * (T[0] - 3); if (k === 0 && f) { const m = [s * (T[0] + 9 + f * 2), -7 + (s > 0 ? 9 : 0) * f, 24 + (s > 0 ? 6 : 0)]; c.tubo(C, [[x, -5, z], [s * (T[0] + 9), -10, z + 6], m], 3.2, 'preto', { tipo: 'couro' }); c.bola(C, ...m, 6.4 + f * 1.4, 6 + f * 1.4, 6.8 + f * 1.4, (u, v) => (v > 0.42 && v < 0.58 ? 'ouro' : f === 2 ? 'casca' : 'luva'), { nu: 18, tipo: 'metal' }); if (f === 2) for (const q of [-1, 0, 1]) c.tubo(C, [[m[0] + q * 4.4, m[1] + 1, m[2] + 6], [m[0] + q * 5, m[1] + 1, m[2] + 12.5]], (v) => 2.3 * (1 - v) + 0.2, 'ouro', { nu: 8, nv: 6, tipo: 'metal' }); } else c.tubo(C, [[x, -8, z], [s * (T[0] + 5), -11, z + 1], [s * (T[0] + 3), -19 - f * 2, z + 3]], (v) => 2.4 - v * 1.2, 'preto', { nu: 8, tipo: 'couro' }); }
    }
    if (f === 0) tambor(em(C, 0, 17, -5, -0.12), 12.5, 12); // carrega o tamborzinho nas costas
    else if (f === 1) { tambor(em(C, 0, -20, 6, 0.55), 12, 13); for (const s of LADOS) c.tubo(C, [[s * 9, 4, 11], [s * 12, -8, 14], [s * 9, -16, 12]], 1.5, 'corda', { nu: 8 }); }
    else { // roda de cinco tambores do trovão
      anel(c, em(C, 0, 12, -22, Math.PI / 2 + 0.32), 44, 2.2, 'ouro', { nu: 80 });
      for (let k = 0; k < 7; k++) { const a = -1.95 + k * 0.65, D = em(em(C, 0, 12, -22, 0.32), Math.sin(a) * 44, Math.cos(a) * 44, 2, Math.PI / 2, 0, 0); tambor(D, 9.6, 9, k); }
    }
    if (f) for (let k = 0; k < f; k++) anel(c, em(C, 0, f === 1 ? -20 : -28 - k * 6, 6, 0.3), (f === 1 ? 19 : 17 - k * 6), 1.3, 'som', { nu: 60, tipo: 'pele', perfil: (u) => 0.55 + 0.45 * Math.abs(Math.sin(u * TAU * 3)) }); // onda do som que o segura no ar
    else for (const [y, R] of [[-19, 11], [-24, 6.5]]) anel(c, em(C, 0, y, 0), R, 1.2, 'som', { nu: 40, tipo: 'pele' });
  },
};

// ================================================================ Gato-Fumaça
const gato = {
  id: 'gato-fumaca', escala: [0.44, 0.47, 0.44], vivos: ['brasa', 'roxo', 'lua', 'lamina'],
  cores: { pelo: '#5b5570', pelo2: '#463f5a', claro: '#8d84a6', dentro: '#c98aa8', nariz: '#d98aa0', fumo: ['#4a4362', '#6f6788', '#857d9e', '#9a92b2', '#aea7c4', '#cfcadd'], fumo2: ['#37304e', '#514a6c', '#625a80', '#746b94', '#877fa8', '#a9a2c4'], roxo: ['#6a3fa0', '#9a62d2', '#b07ce0', '#c598ec', '#dab8f6', '#f8ecff'], brasa: ['#6a3fa0', '#a86ad8', '#c088e8', '#d6a8f4', '#e8ccfb', '#fdf6ff'], pano: '#b23f5c', lua: ['#a88a4e', '#e8cf8c', '#f2deA4', '#f9ebbe', '#fdf5da', '#ffffff'], lamina: ['#4e5a78', '#94a4c4', '#b4c2da', '#ced9ea', '#e6eef8', '#ffffff'], osso: '#ece4d8' },
  tintas: { e: '#1d1830', b: '#ffffff', i: '#8fe8b0', a: '#4fb58a', l: '#d9b4ff', c: '#1d1830' },
  olhos: { filhote: ['.iiii.', 'iieeii', 'ibbeei', 'ibbeei', 'iieeii', '.iiii.'], esperto: ['....cc', '..ccci', 'cciebi', 'iiieei', '.iiii.'], lume: ['....ll', '..lllb', 'llbbbb', 'lbbbbl', '.llll.'] },
  montar(c, f, t) {
    const C = mt(0, 38, 0, [0, -0.25, -0.2][f]), fum = (k) => (k % 3 ? 'fumo' : 'fumo2');
    if (f === 0) c.bola(C, 0, -1, 0, 13, 14, 12, 'pelo', { nu: 24 }); else c.tubo(C, [[0, -3, -20 - f * 3], [0, 0, -8], [0, 1, 6], [0, 5, 14]], (v) => [8.5 + f + Math.sin(v * 3) * 2.4, 9 + f + Math.sin(v * 3) * 2.4], (u) => (u > 0.6 && u < 0.9 ? 'claro' : 'pelo'), { nu: 24, nv: 18, e0: 0.25, e1: 0.25 });
    const H = em(C, 0, [17, 16, 19][f], [5, 19, 23][f], [0.03, 0.22, 0.18][f], 0, 0.07), hr = [16, 13, 13.5][f];
    c.bola(H, 0, 0, 0, hr, hr * 0.84, hr * 0.86, 'pelo', { nu: 24 }); c.bola(H, 0, -5, hr * 0.62, hr * 0.44, hr * 0.3, hr * 0.34, 'claro', { tipo: 'pele' }); c.bola(H, 0, -2.6, hr * 0.92, 2, 1.5, 1.2, 'nariz', { nu: 10, nv: 8 });
    for (const s of LADOS) c.bola(H, s * hr * 0.88, -4, 2, 4, 3.4, 4, 'claro'); // bochecha
    c.par(H, [[8.6, 7.4, 7.8][f], 0.2, hr * 0.76], [0.42, 0.06, 0.9], ['filhote', 'esperto', 'lume'][f]);
    for (const s of LADOS) { const O = em(H, s * hr * 0.6, hr * 0.5, -1, -0.12, s * 0.3, -s * [0.3, 0.36, 0.42][f]), l = [15, 18, 23][f]; c.tubo(O, [[0, -2, 0], [0, l * 0.5, 0], [0, l, -1]], (v) => [(1 - v) * hr * 0.46 + 0.5, 2.4 - v * 1.6], (u, v) => (v > 0.76 ? (f === 2 ? 'roxo' : 'pelo2') : 'pelo'), { nv: 14, e0: 0, e1: 0 }); c.tubo(O, [[0, 0, 1.8], [0, l * 0.7, 1]], (v) => [(1 - v) * hr * 0.29 + 0.3, 0.9], 'dentro', { e0: 0, e1: 0 }); for (const q of [-1, 1]) c.tubo(H, [[s * 5, -4.6, hr * 0.82], [s * 17, -4 + q * 2.6, hr * 0.7]], 0.55, 'osso', { nu: 6, nv: 6 }); }
    for (const [x, y, w] of [[0, 9.6, 1], [-4, 9, 0.7], [4, 9, 0.7]]) c.tubo(H, [[x, y - 3, hr * 0.62], [x * 1.1, y + 1, hr * 0.42]], 1.2 * w, 'pelo2', { nu: 8, nv: 6 }); // listras da testa
    // rabo de fumaça
    const rabo = (pts, r, k0 = 0) => { const n = pts.length; c.tubo(C, pts, (v) => r * (0.55 + v * 0.75), (u, v) => (v < 0.25 ? 'pelo' : v < 0.6 ? 'fumo2' : 'fumo'), { nv: 24, nu: 14, tipo: 'pele', dorso: () => V(0.3, 0.2, 1), e1: 0.4 }); const [x, y, z] = pts[n - 1]; nuvem(c, C, [[x, y, z, r * 1.5], [x + r * 1.2, y + r * 1.2, z, r * 1.05], [x - r * 1.1, y + r * 1.5, z - 1, r * 1.15], [x + r * 0.2, y + r * 2.7, z, r * 0.8]], fum); };
    if (f === 0) {
      for (const s of LADOS) { c.tubo(C, [[s * 7, -1, 8], [s * 8, -9, 13]], 4, 'pelo'); c.bola(C, s * 8, -10, 14, 4.4, 3.8, 5, 'claro'); }
      nuvem(c, C, [[0, -15, 2, 11], [-11, -15, 0, 8.5], [11, -16, -1, 9], [4, -22, 3, 7], [-7, -22, 1, 6.5], [0, -28, 0, 4.5], [17, -12, -5, 5.5]], fum); // da cintura para baixo é nuvem
      rabo([[3, -8, -9], [12, -6, -18], [17, 5, -21], [13, 14, -20]], 4); c.bola(C, 0, 7, 11, 3, 3, 2.6, 'lua', { tipo: 'metal', nu: 12 });
      c.tubo(C, [[-10, 8, 7], [0, 6.4, 11.4], [10, 8, 7]], 1.8, 'pano', { dorso: () => V(0, 1, 0) });
    } else {
      const patas = f === 1 ? [[1, [7, -7, 11], [10, -10, 24], [9, -17, 32]], [-1, [7, -7, 9], [9, -18, 14], [8, -25, 21]], [1, [7, -6, -15], [10, -14, -24], [9, -23, -31]], [-1, [7, -6, -15], [10, -17, -18], [9, -26, -22]]] : [[1, [9, -7, 14], [13, -4, 30], [12, -8, 42]], [-1, [9, -7, 12], [12, -18, 20], [11, -25, 30]], [1, [9, -7, -18], [13, -16, -28], [12, -23, -38]], [-1, [9, -7, -18], [12, -20, -22], [11, -30, -29]]];
      patas.forEach(([s, a, b, m], k) => { const q = [a, b, m].map(([x, y, z]) => [s * x, y, z]); c.tubo(C, q, (v) => 6 + f * 0.6 - v * 2, (u, v) => (v > 0.68 ? 'fumo2' : 'pelo'), { nv: 14 }); const [x, y, z] = q[2]; nuvem(c, C, [[x, y - 1, z, 5 + f], [x + 4, y - 4, z - 5, 4 + f * 0.6], [x - 3, y - 5, z - 9, 3.4 + f * 0.5]], fum); if (f === 2 && k < 2) for (const g of [-1, 0, 1]) c.tubo(C, [[x + g * 3, y, z + 5], [x + g * 3.6, y - 3, z + 13]], (v) => 1.8 * (1 - v) + 0.2, 'lamina', { nu: 8, nv: 6, tipo: 'metal', e0: 0 }); });
      const esv = f === 1 ? 1 : 1.35; c.tubo(C, [[-11, 9, 13], [0, 3, 20], [11, 9, 13]], 3.6, 'pano', { dorso: () => V(0, 1, 0) }); for (const [a, k] of [[1, 0], [0.7, 1]]) c.tubo(C, [[8, 11, 10], [15, 17 - k * 5, -2], [17 + sen(t + k * 0.2) * 3, 15 - k * 8, -18 * esv], [25, 22 - k * 9, -31 * esv]], (v) => [1, 4 * a * (1 - v * 0.4)], 'pano', { nv: 20, dorso: () => V(0.2, 1, 0), e1: 0.05 }); // lenço ao vento
      if (f === 1) { rabo([[0, 0, -21], [-5, 7, -32], [-8, 20, -36], [-3, 30, -33]], 4.4); c.bola(H, 0, 7.6, hr * 0.74, 3, 3.6, 1.4, 'lua', { tipo: 'metal', nu: 12 }); }
      else {
        for (const s of LADOS) rabo([[s * 3, 0, -25], [s * 13, 8, -38], [s * 21, 24, -40], [s * 15, 38, -36]], 5);
        for (let k = 0; k < 13; k++) { const a = -2 + k / 12 * 4, x = Math.sin(a), y = Math.cos(a); chama(c, H, [x * 10, y * 8.5, -5], [x, y + 0.45, -0.6], [0, 0.5, -1], 21 + (k % 3) * 5, 5.4, k % 2 ? ['fumo2', 'fumo', 'roxo'] : ['pelo2', 'fumo2', 'fumo'], t, k); } // juba de fumaça
        c.m.grade(24, 12, (u, v, r) => { const q = (u - 0.5) * 2.3, a = 0.55 + v * 0.75; r.set(Math.sin(q) * Math.sin(a) * (hr + 1), Math.cos(a) * (hr * 0.84 + 1.2), Math.cos(q) * Math.sin(a) * (hr * 0.86 + 1.4)).applyMatrix4(H); }, { mat: (u, v) => (v > 0.6 && Math.abs(u - 0.5) > 0.1 ? null : Math.abs(u - 0.5) < 0.06 ? 'roxo' : 'osso'), tipo: 'metal' }); // meia máscara
        const L = em(C, 0, 13, -10, 0.5); for (const s of LADOS) { c.lamina(L, [[s * 6, 0, 0], [s * 16, 12, -9], [s * 21, 31, -17]], 4.4, 1.2, 'lamina', { tipo: 'metal', dorso: () => V(0.2, 0.2, 1) }); c.tubo(L, [[s * 3, -5, 3], [s * 7, 1.5, -1]], 2, 'pano', { nu: 8 }); } // duas adagas nas costas
        nuvem(c, C, [[0, -34, -4, 10], [-14, -33, -8, 8], [14, -35, -6, 8.5], [5, -39, 5, 6.5], [-9, -40, 0, 5.5], [24, -32, -14, 5]], fum);
      }
    }
  },
};

export const BICHINHOS = [galo, coruja, mico, falcao, besouro, gato];
