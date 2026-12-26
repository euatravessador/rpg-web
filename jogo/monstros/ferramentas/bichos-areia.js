// Os doze monstros da região de areia (docs/features/regioes/design.md). Mesmo formato de bichos.js.
// Contorno mais escuro que o do mato, para o bicho não sumir na areia clara.
import * as THREE from 'three';
import { V, TAU, mt, em, tomba, sen, LADOS, pata } from './bicho.js';
const CONTORNO = 0.66;

// Percorre a pele de um tubo: chama f(ponto, normal, rumo, linha, coluna) em `linhas` anéis, `por` pontos cada, até `ate` rad do dorso.
function naPele(pts, raio, { linhas, por, ate = 1.9, v0 = 0.05, v1 = 0.95, dorso = () => V(0, 1, 0) }, f) {
  const curva = new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'centripetal'), p = V(), d = V();
  for (let l = 0; l < linhas; l++) {
    const v = v0 + (v1 - v0) * l / Math.max(1, linhas - 1), q = raio(v), [a, b] = Array.isArray(q) ? q : [q, q]; curva.getPoint(v, p); curva.getTangent(v, d);
    const la = V().crossVectors(d, dorso(v)).normalize(), up = V().crossVectors(la, d).normalize(), n = typeof por === 'function' ? por(l) : por;
    for (let k = 0; k < n; k++) { const an = n < 2 ? 0 : ate * (((k + (l % 2) * 0.5) / (n - (l % 2 ? 0 : 1))) * 2 - 1); if (Math.abs(an) > ate + 0.01) continue; f(p.clone().addScaledVector(la, Math.sin(an) * a).addScaledVector(up, Math.cos(an) * b), up.clone().multiplyScalar(Math.cos(an)).addScaledVector(la, Math.sin(an)), d.clone(), l, k, v); }
  }
}
const mais = (p, ...r) => { p = p.clone(); for (let i = 0; i < r.length; i += 2) p.addScaledVector(r[i], r[i + 1]); return p; };
const espinho = (c, M, p, n, l, r, mat, op = {}) => c.tubo(M, [p, mais(p, n, l * 0.5), mais(p, n, l)], (v) => r * (1 - v) + 0.25, mat, { nu: 8, nv: 6, tipo: 'couro', e0: 0, e1: 0, dorso: () => (Math.abs(n.y) > 0.8 ? V(0, 0, 1) : V(0, 1, 0)), ...op });
// faixa de pano que voa: larga e fina
const tira = (c, M, pts, larg, mat, op = {}) => c.tubo(M, pts, (v) => [larg * (1 - v * (op.afina ?? 0.35)), 0.9], mat, { nu: 8, nv: 16, e0: 0, e1: 0.05, ...op });
// montes de areia ou poeira: [x, y, z, rx, ry, rz, mat]; uma parte só, para não riscar a divisa entre um e outro
const montes = (c, lista) => { let parte; for (const [x, y, z, a, b, d, mat] of lista) parte = c.bola(null, x, y, z, a, b, d, mat, { nu: 16, nv: 10, tipo: 'couro', parte }); };
const chao = (c) => { const p = c.m.pos; for (let i = 1; i < p.length; i += 3) if (p[i] < 0) p[i] = 0; }; // o que passa do chão fica enterrado

// ================================================================ Pangolim-Areia: anda em pé, de mãos postas
const pangolim = {
  id: 'pangolim-areia', passo: 1.5, ritmo: [1.1, 2.3], sombra: 0.55, contorno: CONTORNO,
  cores: { escama: '#9a5f42', escama2: '#7d4a38', fio: '#d9a26a', pele: '#e3bd98', barriga: '#f1dcbd', nariz: '#8a4a48', garra: '#f3e6cd' },
  tintas: { e: '#2c1a1c', b: '#fffaf0' }, olhos: { aberto: ['.eee.', 'ebbee', 'ebbee', 'eeeee', '.eee.'], fechado: ['e...e', '.eee.'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando';
    const escama = (M, p, n, d, l, w, k) => c.lamina(M, [p, mais(p, d, l * 0.55, n, l * 0.3), mais(p, d, l, n, l * 0.34)], w, 1.1, (u, v) => (v > 0.7 ? 'fio' : k % 3 ? 'escama' : 'escama2'), { nv: 8, dorso: () => n, tipo: 'couro' });
    if ((at && i > 0 && i < 5) || (cai && i > 0)) { // enrola: pinha com o rabo por fora
      const M = at ? mt(0, 13 + [0, 1, 9, 0, 4][i], [0, -5, 6, 17, 8][i], [0, 0.5, 2.9, 5.2, 7][i]) : mt([0, 3, 7, 9, 9][i], 13 - [0, -5, 0, 0, 0][i], 0, 0, 0, -[0, 0.8, 1.9, 2.5, 2.4][i]);
      c.bola(M, 0, 0, 0, 10.5, 11.5, 11.5, 'escama2');
      for (let k = 0; k < 74; k++) { const y = 1 - 2 * (k + 0.5) / 74, r = Math.sqrt(1 - y * y), a = k * 2.39996, n = V(y, r * Math.cos(a), r * Math.sin(a)), d = V(0, -n.z, n.y); if (d.lengthSq() < 0.05) continue; d.normalize(); escama(M, V(n.x * 10, n.y * 11, n.z * 11), n, d, 7.5, 3.6, k); }
      const vol = Array.from({ length: 9 }, (_, k) => { const a = -0.6 + k * 0.42; return [0, Math.cos(a) * 14, Math.sin(a) * 14]; }); c.tubo(M, vol, (v) => [5.4 - v * 3.6, 2.6 - v], (u, v) => (Math.floor(v * 13) % 2 ? 'escama' : 'fio'), { nv: 30, tipo: 'couro', dorso: (v) => { const a = -0.6 + v * 3.36; return V(0, Math.cos(a), Math.sin(a)); } });
      return;
    }
    const bal = an ? sen(t) : 0, resp = est === 'parado' ? sen(t) * 0.5 : an ? Math.abs(sen(t)) * 1.2 : at ? -2 : 0, C = mt(0, resp, 0, at ? 0.2 : 0, 0, bal * 0.07);
    const corpo = [[0, 11, -7], [0, 15, -4.5], [0, 22, 0], [0, 27, 5]], rc = (v) => 7.4 + Math.sin(v * 2.7) * 3.4 - v * 2.4;
    c.tubo(C, corpo, rc, (u) => (u > 0.55 && u < 0.95 ? 'barriga' : 'escama2'), { nu: 20, nv: 14, e0: 0.25, dorso: () => V(0, 0.75, -1) });
    const rx = (est === 'parado' ? sen(t) * 2.5 : bal * 6), rabo = [[0, 13, -7], [rx * 0.2, 8, -15], [rx * 0.6, 4.4, -24], [rx, 3.4, -33]], rr = (v) => [7.2 - v * 5.4, 5 - v * 3.4];
    c.tubo(C, rabo, rr, 'escama2', { nv: 16, tipo: 'couro' });
    naPele(rabo, rr, { linhas: 9, por: 5, ate: 1.6, v0: 0.02, v1: 0.92 }, (p, n, d, l, k, v) => escama(C, p, n, d, 7 - v * 2.5, 3.4 - v * 1.4, l + k));
    naPele(corpo, rc, { linhas: 6, por: 7, ate: 1.75, v0: 0.06, v1: 0.98, dorso: () => V(0, 0.75, -1) }, (p, n, d, l, k) => escama(C, p, n, d.negate(), 7, 3.6, l + k));
    const H = em(C, 0, 30.5, 9, (cai ? 0.4 : at ? 0.5 : 0.12) + (est === 'parado' ? sen(t + 0.2) * 0.06 : 0), est === 'parado' ? [0, 0, 0.22, 0.22][i] : 0);
    c.bola(H, 0, 0, 0, 7, 6.6, 7.2, 'pele', { tipo: 'pele' }); c.tubo(H, [[0, -0.6, 4], [0, -2.4, 10], [0, -4.2, 15]], (v) => 4.8 - v * 3, 'pele', { tipo: 'pele' }); c.bola(H, 0, -4.2, 15.4, 1.7, 1.5, 1.3, 'nariz', { nu: 10, nv: 8 });
    for (let l = 0; l < 4; l++) for (let k = 0; k < 5 - (l % 2); k++) { const a = (k - (4 - (l % 2)) / 2) * 0.62, b = -0.75 + l * 0.5, n = V(Math.sin(a) * Math.cos(b * 0.6), Math.cos(a), -Math.sin(b)).normalize(); escama(H, V(n.x * 6.6, n.y * 6.2, n.z * 6.8), n, V(0, -0.3, -1).normalize(), 6, 3, l + k); }
    c.par(H, [4.8, 0.2, 5.4], [0.55, 0.05, 0.82], cai ? 'fechado' : 'aberto');
    for (const s of LADOS) {
      c.bola(H, s * 6.8, -0.5, -0.5, 1.4, 2.4, 2, 'pele', { nu: 10, nv: 8 });
      c.tubo(C, [[s * 6, 24, 5], [s * 8, 18, 9], [s * 2.4, 16.5 + (est === 'parado' ? sen(t + 0.3) : 0), 13]], (v) => 3.2 - v * 0.8, 'pele', { tipo: 'pele' }); for (const k of [0, 1]) c.tubo(C, [[s * (2.2 + k), 16.4, 13.2], [s * (1.2 + k * 1.6), 13.4, 16.5]], (v) => 1.2 * (1 - v) + 0.2, 'garra', { nu: 6, nv: 6 }); // mãos postas
      const [dz, dy] = an ? pata(t + (s > 0 ? 0 : 0.5), 5, 4) : [0, 0]; c.perna(null, [s * 5.4, 12 + resp, -3], [s * 6, 3 + dy, dz], 4.8, 3.4, 1.5, 'pele', { tipo: 'pele' }); c.bola(null, s * 6.2, 2 + dy, dz + 2, 3.6, 2.1, 4.6, 'pele'); for (const k of [-1, 0, 1]) c.bola(null, s * 6.2 + k * 2, 1.4 + dy, dz + 6.4, 0.9, 1, 1.4, 'garra', { nu: 8, nv: 6 });
    }
  },
};

// ================================================================ Feneco-Orelhudo: mais orelha que raposa
const feneco = {
  id: 'feneco-orelhudo', passo: 2.2, ritmo: [1.2, 2.6], sombra: 0.55, contorno: CONTORNO,
  cores: { pelo: '#e0934f', pelo2: '#b96a3e', claro: '#fbecd2', dentro: '#e58a7c', escuro: '#5b3a3c', nariz: '#3d2a30', boca: '#b9544e' },
  tintas: { e: '#2b1a20', b: '#fffdf4', i: '#8a4a2c' }, olhos: { aberto: ['.eee.', 'ebbee', 'ebbee', 'eeeee', 'eiiie', '.eee.'], fechado: ['e...e', '.eee.'], bravo: ['...ee', '.eeee', 'eebbe', 'eebbe', '.eee.'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando', pulo = at ? [0, 0, 22, 7, 0, 0][i] : an ? [0, 2, 5, 4, 1, 0][i] : 0, fig = at ? [0.1, 0.25, -0.5, 0.95, 0.2, 0][i] : an ? [0.08, -0.12, -0.05, 0.1, 0.12, 0.1][i] : 0, baixa = at && i < 2 ? -3 - i * 1.5 : est === 'parado' ? sen(t) * 0.4 : 0;
    const C = mt(0, 14 + baixa, 0, fig);
    c.tubo(C, [[0, 0, -8], [0, 0.4, 0], [0, 1.4, 7]], (v) => 5.6 + Math.sin(v * 3) * 1, (u) => (u > 0.58 && u < 0.92 ? 'claro' : 'pelo'), { nu: 18, e0: 0.3, e1: 0.3 });
    const rb = an ? sen(t + 0.2) * 3 : est === 'parado' ? sen(t) * 3 : 0; c.tubo(C, [[0, 2, -8], [rb * 0.4, 4, -14], [rb, 10, -20], [rb * 1.3, 18, -20]], (v) => 2 + Math.sin(Math.min(1, v * 1.1) * 2.7) * 4.8, (u, v) => (v > 0.72 ? 'escuro' : v > 0.6 ? 'pelo2' : 'pelo'), { nv: 20, dorso: () => V(0, 0.4, 1), e1: 0.35 });
    const H = em(C, 0, 10, 10, -fig * 0.6 + (at && i === 3 ? 0.2 : 0), est === 'parado' ? [0, 0, -0.3, -0.3][i] : 0, est === 'parado' ? [0, 0, 0.14, 0.14][i] : 0);
    c.tubo(C, [[0, 2, 5], [0, 8, 9]], 5, 'claro', { e0: 0 });
    c.bola(H, 0, 0, 0, 9.4, 7.8, 7.8, (u, v) => (v > 0.58 ? 'claro' : 'pelo'), { nv: 18 }); for (const s of LADOS) c.lamina(H, [[s * 6, -1, 2], [s * 10, -2.6, 0], [s * 13.5, -2, -2.5]], 3.8, 1.6, 'claro', { dorso: () => V(0, 0.2, 1) });
    c.tubo(H, [[0, -1.8, 5], [0, -2.4, 9.6], [0, -2.8, 12.6]], (v) => 3.8 - v * 2.4, (u) => (u > 0.55 && u < 0.95 ? 'claro' : 'pelo')); c.bola(H, 0, -2.2, 13, 1.5, 1.3, 1.2, 'nariz', { nu: 10, nv: 8 });
    if (at && (i === 2 || i === 3)) c.bola(H, 0, -5, 7.6, 2.8, 1.8, 4, 'boca', { nu: 12 });
    for (const s of LADOS) { // orelhas do tamanho do corpo
      const treme = est === 'parado' && i === (s > 0 ? 1 : 3) ? 0.16 : 0, O = em(H, s * 5.4, 4.6, -1.5, -0.12 + (an ? sen(t) * -0.12 : at ? [0, 0.2, -0.4, -0.5, 0, 0][i] : 0), s * 0.3, -s * (0.5 + treme + (cai ? 0.5 : 0)));
      c.tubo(O, [[0, -1, 0], [s * 0.6, 11, 0], [0, 25, -1.5]], (v) => [Math.sin(Math.min(1, v * 0.9 + 0.13) * Math.PI * 0.97) ** 0.8 * 8.2 + 0.3, 1.9 - v], 'pelo', { nu: 14, nv: 18, e0: 0, e1: 0, dorso: () => V(0, 0, 1) });
      c.tubo(O, [[0, 1, 1.5], [s * 0.6, 11, 1.8], [0, 22, -0.2]], (v) => [Math.sin(Math.min(1, v * 0.9 + 0.11) * Math.PI * 0.97) ** 0.8 * 5.8 + 0.2, 0.9], (u, v) => (v < 0.22 ? 'claro' : 'dentro'), { nu: 12, nv: 16, e0: 0, e1: 0, dorso: () => V(0, 0, 1) });
      for (const f of [1, -1]) { const [dz, dy] = an ? pata(t + (f > 0 ? 0 : 0.5) + (s > 0 ? 0 : 0.1), 7, 3) : at ? [[0, 0], [0, 0], [f * 7, -1], [f > 0 ? 6 : -9, f > 0 ? 0 : 3], [f * 2, 0], [0, 0]][i] : cai ? [f * 3, 0] : [0, 0], a = V(s * 3.8, -1, f * 6.5).applyMatrix4(C), y = pulo > 5 ? a.y - 9 + dy : 1.6 + dy + (an ? pulo * 0.3 : 0), z = (pulo > 5 ? a.z : f * 7) + dz; c.perna(null, [a.x, a.y, a.z], [s * 4.1, y, z], 3, 1.7, f > 0 ? 0.6 : -2, (u, v) => (v > 0.7 ? 'pelo2' : 'pelo')); c.bola(null, s * 4.1, y - 0.2, z + 1, 2.1, 1.6, 2.8, 'pelo2', { nu: 10, nv: 8 }); }
    }
    c.par(H, [4.9, 0.6, 6.4], [0.5, 0.1, 0.86], cai ? 'fechado' : at ? 'bravo' : 'aberto');
    c.raiz = cai ? tomba([0.25, 0.9, 1.45, 1.62, 1.57][i], 6, [1, 4, 0, 0, 0][i]) : mt(0, pulo > 5 ? pulo : an ? pulo * 0.7 : 0, at ? [0, -3, 5, 11, 5, 0][i] : 0);
  },
};

// ================================================================ Escorpião-Âmbar: a cauda é um lustre com ferrão
const escorpiao = {
  id: 'escorpiao-ambar', passo: 1.8, ritmo: [1, 2.3], sombra: 0.8, contorno: CONTORNO, vivos: ['ambar', 'ambar2'],
  cores: { casca: '#6b4452', casca2: '#512f42', brilho: '#93606a', junta: '#c98a66', ponta: '#3b2434', ambar: ['#a8521e', '#e2902c', '#f0a838', '#f9c050', '#fdd87c', '#fff4c4'], ambar2: ['#8c4a1c', '#c97a28', '#dc9234', '#eaaa48', '#f4c468', '#fde8a4'] },
  tintas: { e: '#1f1220', i: '#ffc24a', b: '#fff6d8' }, olhos: { aberto: ['...i', '.iib', 'iiei', '.ii.'], fechado: ['i..i', '.ii.'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando', enc = cai ? [0.1, 0.5, 0.9, 1, 1][i] : 0, y = 9 + (an ? Math.abs(sen(t * 2)) : est === 'parado' ? sen(t) * 0.5 : at ? [-1, 1, 2, -2, -1, 0][i] : 0), C = mt(0, y, 0, at ? [0, -0.12, -0.16, 0.16, 0.06, 0][i] : 0);
    // corpo em placas
    for (let k = 0; k < 5; k++) c.bola(C, 0, 0.6 - k * 0.15, 9 - k * 5.4, 10.4 - Math.abs(k - 1.4) * 1.5, 5.4 - k * 0.25, 4.8, (u, v) => (v > 0.62 ? 'junta' : v < 0.2 ? 'brilho' : k % 2 ? 'casca2' : 'casca'), { nu: 24, tipo: 'couro' });
    c.bola(C, 0, 0.4, 14, 8, 4.8, 5.4, (u, v) => (v < 0.2 ? 'brilho' : 'casca'), { nu: 24, tipo: 'couro' }); c.par(C, [3, 2.4, 18.2], [0.3, 0.35, 0.88], cai ? 'fechado' : 'aberto');
    for (const s of LADOS) c.tubo(C, [[s * 2, -1.5, 18], [s * 2.6, -3.4, 20.6]], (v) => 1.7 - v, 'junta', { nu: 8, nv: 6 });
    // cauda: gomos em arco e ferrão de âmbar
    const bal = est === 'parado' ? sen(t) * 1.4 : an ? sen(t) * 2.4 : 0;
    const arco = at ? [[[0, 5, -19], [0, 17, -27], [0, 33, -24], [0, 42, -12], [0, 40, 0]], [[0, 4, -21], [0, 13, -32], [0, 28, -35], [0, 41, -28], [0, 48, -17]], [[0, 5, -18], [0, 20, -23], [0, 37, -13], [0, 43, 3], [0, 36, 16]], [[0, 6, -16], [0, 21, -14], [0, 31, 0], [0, 29, 16], [0, 16, 27]], [[0, 6, -17], [0, 21, -18], [0, 34, -6], [0, 35, 9], [0, 25, 20]], [[0, 5, -19], [0, 17, -25], [0, 32, -21], [0, 40, -9], [0, 36, 3]]][i]
      : cai ? [[0, 5 - enc * 2, -19], [bal, 15 - enc * 11, -27], [enc * 5, 29 - enc * 24, -27 - enc * 8], [enc * 13, 38 - enc * 34, -18 - enc * 20], [enc * 23, 36 - enc * 32, -8 - enc * 24]] : [[0, 5, -19], [bal * 0.3, 17, -26], [bal * 0.6, 32, -22], [bal, 40, -10], [bal * 1.1, 36, 2]];
    const cv = new THREE.CatmullRomCurve3(arco.map((p) => V(...p)), false, 'centripetal');
    for (let k = 0; k < 7; k++) { const p = cv.getPoint(k / 7), q = cv.getPoint((k + 0.92) / 7); c.tubo(C, [p, q], (v) => 4.9 - k * 0.28 + Math.sin(v * 3) * 0.7, (u, v) => (v > 0.84 ? 'junta' : u > 0.1 && u < 0.4 ? 'brilho' : k % 2 ? 'casca' : 'casca2'), { nv: 10, nu: 14, tipo: 'couro', e0: 0.3, e1: 0.3, dorso: () => V(0, 0.5, -1) }); }
    const f = cv.getPoint(1), d = cv.getTangent(1), F = d.clone().add(V(0, -0.55, 0.1)).normalize(); c.bola(C, f.x, f.y, f.z, 6, 6.2, 6.4, (u, v) => (v < 0.3 ? 'ambar' : 'ambar2'), { tipo: 'metal', nu: 20 });
    c.tubo(C, [mais(f, d, 3.5), mais(f, d, 8, V(0, 1, 0), 0.6), mais(f, F, 14.5)], (v) => 3.6 * (1 - v) + 0.3, (u, v) => (v > 0.62 ? 'ponta' : 'ambar'), { nu: 10, tipo: 'metal', dorso: () => V(0.2, 1, 0), e0: 0, e1: 0 });
    for (const s of LADOS) { // pinças
      const g = at ? [[17, 2, 25], [21, 6, 21], [18, 5, 29], [13, 0, 33], [15, 0, 30], [17, 1, 26]][i] : cai ? [18 - enc * 3, 1 - enc * 5, 22 - enc * 5] : [17 + (est === 'parado' ? sen(t + 0.2) : 0), 2 + (an ? sen(t + s * 0.25) * 1.4 : 0), 25];
      c.tubo(C, [[s * 7, 0, 12], [s * (g[0] + 3), 3, 16], [s * g[0], g[1], g[2] - 4]], 2.4, 'casca2', { tipo: 'couro' }); const G = em(C, s * g[0], g[1], g[2], 0.05, -s * 0.3), ab = at && i !== 3 ? 0.62 : 0.34 + (est === 'parado' ? sen(t) * 0.14 : 0);
      c.bola(G, 0, 0, 0, 5.4, 4.2, 6, (u, v) => (v < 0.25 ? 'brilho' : 'casca'), { tipo: 'couro' }); for (const q of LADOS) c.tubo(em(G, q * 2.4, 0, 3.4, 0, q * ab), [[0, 0, 0], [q * 2, 0.4, 5.5], [-q * 0.6, 0, 11]], (v) => 2.7 - v * 2, (u, v) => (v > 0.62 ? 'ponta' : 'casca'), { nu: 10, tipo: 'couro' });
      for (let k = 0; k < 4; k++) { const [dz, dy] = an ? pata(t + (k % 2 ? 0.5 : 0) + (s > 0 ? 0 : 0.5), 4, 4) : [0, 0], z = 9 - k * 6, e = 1 - enc * 0.5; c.tubo(null, [[s * 7, y, z], [s * 15 * e, y + 7 + dy * 0.6 - enc * 6, z * 1.25 + dz * 0.5], [s * (23 - (k % 3 ? 0 : 2)) * e, 0.8 + dy, z * 1.7 + dz + (1.5 - k)]], (v) => 2 - v * 1.1, (u, v) => (v > 0.74 ? 'ponta' : 'casca2'), { nu: 8, nv: 14, tipo: 'couro' }); }
    }
    if (at) c.raiz = mt(0, 0, [0, -3, 0, 4, 2, 0][i]); if (cai) c.raiz = mt(0, [2, 4, 0, 0, 0][i], 0, 0, 0, [0.12, -0.2, 0.08, 0, 0][i]);
  },
};

// ================================================================ Abutre-Careca: capa preta, cabeça pelada, cara de cobrador
const abutre = {
  id: 'abutre-careca', passo: 1.8, ritmo: [1.1, 2.2], sombra: 0.72, contorno: CONTORNO,
  cores: { pena: '#574a56', pena2: '#3f3543', ponta: '#7d6c74', gola: '#efe4d4', pele: '#dd8f82', pele2: '#c26c68', bico: '#e2c07a', gancho: '#6a4a48', perna: '#b9a08e', barriga: '#6e5c64' },
  tintas: { e: '#251820', i: '#f8d46a', b: '#fffdf2', c: '#7a3c40' }, olhos: { aberto: ['...cc', '.cccc', 'cciib', '.ieei', '.iii.'], fechado: ['c..c', '.cc.'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando', salto = an ? [0, 4, 9, 8, 3, 0][i] : at ? [0, 6, 17, 4, 0, 0][i] : 0;
    const abre = at ? [0.35, 1.1, 1.45, 0.9, 0.5, 0.2][i] : an ? [0.12, 0.5, 0.95, 0.75, 0.35, 0.12][i] : cai ? [0.4, 0.9, 1.15, 1.2, 1.2][i] : [0.1, 0.12, 0.16, 0.12][i], incl = at ? [0.1, -0.2, 0, 0.55, 0.3, 0.1][i] : 0.12, agacha = an && (i === 0 || i === 5) ? -2 : at && !i ? -3 : est === 'parado' ? sen(t) * 0.5 : 0;
    const C = mt(0, 25 + agacha, -2, incl);
    c.bola(C, 0, 0, 0, 12.5, 13.5, 12.5, (u, v) => (Math.cos(u * TAU) > 0.4 && v > 0.35 ? 'barriga' : 'pena'), { nu: 24 });
    for (const k of [-1, 0, 1]) c.lamina(C, [[k * 4, -6, -9], [k * 6, -13, -14], [k * 7.5, -20, -16]], 4.4, 1.2, (u, v) => (v > 0.7 ? 'ponta' : 'pena2'));
    for (let k = 0; k < 15; k++) { const a = k / 15 * TAU, x = Math.sin(a), z = Math.cos(a); c.lamina(C, [[x * 5, 11, z * 4.5 + 5], [x * 9.5, 13 - (z > 0 ? 3 : 0), z * 8.5 + 5], [x * 13, 8 - (z > 0 ? 5 : 0), z * 11.5 + 5]], 3.4, 1.8, 'gola', { dorso: () => V(x, 0.8, z) }); } // gola felpuda
    // pescoço em S, cabeça baixa entre os ombros
    const h = at ? [[21, 13], [26, 6], [24, 14], [3, 27], [8, 24], [18, 15]][i] : cai ? [[20, 13], [17, 15], [13, 18], [10, 20], [10, 20]][i] : [18 + (est === 'parado' ? sen(t + 0.2) * 0.8 : 0), 16 + (an ? sen(t) * 2 : 0)];
    c.tubo(C, [[0, 9, 4], [0, 16, 4 + (h[1] - 13) * 0.2], [0, (h[0] + 16) / 2 + 1, h[1] * 0.6], [0, h[0], h[1] - 2]], (v) => 4.6 - v * 1.2, (u, v) => (Math.floor(v * 9) % 3 === 2 ? 'pele2' : 'pele'), { nv: 20, tipo: 'pele', dorso: () => V(0, 0.4, -1), e0: 0 });
    const H = em(C, 0, h[0] + 1, h[1] + 1, -incl * 0.5 + (at ? [0, -0.3, 0, 0.7, 0.5, 0.1][i] : 0.14), est === 'parado' ? [0, 0, 0.5, 0.5][i] : 0);
    c.bola(H, 0, 0, 0, 6.6, 6.2, 7.6, (u, v) => (v < 0.24 ? 'pele2' : 'pele'), { tipo: 'pele' }); for (const [x, z] of [[-1.4, -3], [1.5, -1]]) c.lamina(H, [[x, 5, z], [x * 1.6, 8.5, z - 1.5], [x * 2.6, 10.5, z - 4]], 0.9, 0.7, 'pena2'); // três fios de cabelo
    c.tubo(H, [[0, -0.4, 5], [0, 0, 11], [0, -2.4, 15.5], [0, -6.4, 16]], (v) => [3.6 - v * 2.5, 3.8 - v * 2.4], (u, v) => (v < 0.6 ? 'bico' : 'gancho'), { nv: 18, tipo: 'couro', dorso: () => V(0, 1, 0.5) }); c.tubo(H, [[0, -3, 5], [0, -3.6 - (at ? 1.6 : 0), 11]], (v) => 2.4 - v * 1.4, 'gancho', { tipo: 'couro' });
    for (const s of LADOS) c.bola(H, s * 1.7, -6.4, 5, 1.4, 2.6, 1.4, 'pele2', { nu: 8, nv: 8 }); c.par(H, [4.9, 1.2, 4.6], [0.7, 0.1, 0.7], cai ? 'fechado' : 'aberto');
    for (const s of LADOS) {
      const A = em(C, s * 11, 8, -1, 0.1, -s * 0.15, s * abre); // asa caída como capa
      c.bola(A, s * 1.5, -7, -1, 4, 11.5, 8.5, 'pena', { tom: 0.05 });
      for (let k = 0; k < 6; k++) { const z = 5 - k * 3.2, l = 25 - Math.abs(k - 3) * 2; c.lamina(A, [[s * 1.8, -9, z], [s * 3.4, -9 - l * 0.45, z - 0.6], [s * (2.4 + abre * 3), -9 - l * 0.92, z - 3]], 3.6, 1.2, (u, v) => (v > 0.78 ? 'ponta' : k % 2 ? 'pena' : 'pena2'), { dorso: () => V(1, 0, 0) }); }
      c.bola(A, s * 0.6, 1.4, 0, 4.4, 4, 5.6, 'ponta');
      const ar = salto > 3 || cai, py = ar ? 4 : 1.4, pz = ar ? -4 : 0; c.tubo(null, [[s * 5.6, 17 + agacha, -1], [s * 6, 9, 1.5]], (v) => 4.8 - v * 2, 'pena2'); c.perna(null, [s * 6, 10, 1.5], [s * 6.4, py, pz], 1.9, 1.7, -1, 'perna', { tipo: 'couro' });
      for (const [a, l] of [[-0.55, 7], [0, 8], [0.55, 7], [Math.PI, 4.5]]) c.tubo(null, [[s * 6.4, py, pz], [s * 6.4 + Math.sin(a) * l, py - (ar ? 3 : 0.4), pz + Math.cos(a) * l]], (v) => 1.8 - v * 0.8, (u, v) => (v > 0.7 ? 'gancho' : 'perna'), { nu: 8, nv: 6 });
    }
    c.raiz = cai ? tomba([0.25, 0.9, 1.4, 1.62, 1.57][i], 11, [2, 6, 0, 0, 0][i]) : mt(0, salto, at ? [0, -3, 5, 10, 5, 0][i] : 0);
  },
};

// ================================================================ Lagarto-Espinhoso: roseira que anda
const lagarto = {
  id: 'lagarto-espinhoso', passo: 1.6, ritmo: [0.8, 1.7], sombra: 0.95, contorno: CONTORNO,
  cores: { couro: '#8a4340', faixa: '#dba765', escuro: '#5b3340', espinho: '#f5e3bd', espinho2: '#d08a5c', barriga: '#f0d9ae', boca: '#d9737a', unha: '#3f2834' },
  tintas: { e: '#241419', i: '#f3c04c', b: '#fffdf2', c: '#3a1f28' }, olhos: { aberto: ['.cccc.', 'ciebbi', 'iieebi', 'iieeei', '.iiii.'], fechado: ['c...c', '.ccc.'], bravo: ['...ccc', '.ccccc', 'cciebi', 'iieeei', '.iiii.'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando', on = an ? sen(t) : 0, incha = at ? [0.9, 1.1, 1.3, 1.36, 1.14, 1][i] : est === 'parado' ? 1 + sen(t) * 0.03 : 1, erg = at ? [0, 0.15, 0.22, 1.6, 0.8, 0][i] : 0;
    const C = mt(0, 11 * Math.min(1.12, incha) + (an ? Math.abs(on) : 0), 0, at ? [0.1, 0.2, 0.26, -0.1, 0, 0][i] : 0, on * 0.1);
    const corpo = [[0, 0, -17], [0, 1, -8], [0, 1, 4], [0, 0, 13]], rc = (v) => [(6 + Math.sin(Math.min(1, v * 0.95 + 0.06) * Math.PI) * 12) * incha, (4.6 + Math.sin(v * 3) * 4.4) * incha], cor = (u, v) => (u > 0.56 && u < 0.94 ? 'barriga' : (v * 5 + Math.sin(u * 25) * 0.14) % 2 < 0.55 ? 'faixa' : 'couro');
    c.tubo(C, corpo, rc, cor, { nu: 36, nv: 26, tipo: 'couro', e0: 0.2, e1: 0.2 });
    naPele(corpo, rc, { linhas: 5, por: (l) => [4, 5, 4, 5, 4][l], ate: 1.55, v0: 0.14, v1: 0.86 }, (p, n, d, l, k) => { const lado = Math.abs(n.y) < 0.55; espinho(c, C, p, mais(n, d, -0.35).normalize(), (lado ? 11 : 8) * (at ? 1 + erg * 0.25 : 1), lado ? 3.4 : 3.1, (u, v) => (v > 0.3 ? 'espinho' : 'espinho2')); });
    const rb = an ? sen(t + 0.3) * 8 : est === 'parado' ? sen(t) * 3 : at ? [0, 5, 9, -9, -4, 0][i] : 3, rabo = [[0, 0.5, -15], [-rb * 0.2, 2, -24], [rb * 0.3, 5, -31], [rb, 11, -36]], rr = (v) => 5.6 - v * 4; c.tubo(C, rabo, rr, (u, v) => (Math.floor(v * 6) % 2 ? 'couro' : 'faixa'), { nv: 18, tipo: 'couro' }); naPele(rabo, rr, { linhas: 4, por: 2, ate: 0.8, v1: 0.85 }, (p, n, d, l, k, v) => espinho(c, C, p, mais(n, d, 0.3).normalize(), 5.5 - v * 2, 1.7 - v * 0.6, 'espinho'));
    // corcova de espinhos na nuca, e a cabeça abaixa por baixo dela no ataque
    c.bola(C, 0, 8 * incha, 10, 6, 5.4, 5.4, 'escuro', { tipo: 'couro' }); for (const [x, y, z] of [[0, 1, -0.2], [0.7, 0.8, 0.2], [-0.7, 0.8, 0.2]]) espinho(c, C, V(x * 5, 8 * incha + y * 4, 10 + z * 3), V(x, y, z).normalize(), 9, 2.4, (u, v) => (v > 0.4 ? 'espinho' : 'espinho2'));
    const H = em(C, 0, (at ? [0, -2, -3, 2, 1, 0][i] : cai ? -2 : 0) + 1, 19 + (at ? [-2, -4, -4, 5, 2, 0][i] : 0), at ? [0.1, 0.4, 0.45, -0.1, 0, 0][i] : 0.05, -on * 0.16 + (est === 'parado' ? [0, 0.16, 0.16, 0][i] : 0)), ab = at && i > 2 && i < 5 ? 0.5 : 0;
    c.bola(H, 0, 0.6, 2, 8.6, 6, 8.4, (u, v) => (v > 0.62 ? 'barriga' : v < 0.2 ? 'faixa' : 'couro'), { nu: 30, tipo: 'couro' }); c.bola(em(H, 0, -2, 2, ab), 0, -1.4, 2.4, 7, 2.6, 7, (u, v) => (v < 0.4 ? 'boca' : 'barriga'), { tipo: 'couro' });
    for (const s of LADOS) { espinho(c, H, V(s * 5, 4.4, 2), V(s * 0.55, 1, -0.05).normalize(), 11.5, 3, (u, v) => (v > 0.4 ? 'espinho' : 'espinho2')); espinho(c, H, V(s * 7.6, 0, 0), V(s, 0.15, -0.4).normalize(), 6.5, 2, 'espinho'); }
    c.par(H, [5.4, 2, 8.4], [0.5, 0.15, 0.85], cai ? 'fechado' : at ? 'bravo' : 'aberto');
    for (const s of LADOS) for (const f of [1, -1]) { const [dz, dy] = an ? pata(t + (s * f > 0 ? 0 : 0.5), 5, 4) : [0, 0], b = V(s * 11, -2, f > 0 ? 8 : -9).applyMatrix4(C), x = s * (20 + (at ? 2 : 0)), z = (f > 0 ? 11 : -12) + dz; c.tubo(null, [[b.x, b.y, b.z], [s * 18, 8 + dy, z - 1], [x, 2.4 + dy, z]], (v) => 4.4 - v * 1.4, (u, v) => (Math.floor(v * 4) % 2 ? 'faixa' : 'couro'), { tipo: 'couro' }); espinho(c, null, V(s * 18, 9.5 + dy, z - 1), V(s * 0.8, 0.8, 0).normalize(), 5, 1.7, 'espinho'); c.bola(null, x, 1.8 + dy, z + 1.4, 3.6, 2, 3.8, 'couro', { nu: 12, nv: 8 }); for (const k of [-1, 0, 1]) c.bola(null, x + k * 2, 1.2 + dy, z + 5, 0.9, 1, 1.4, 'unha', { nu: 8, nv: 6 }); }
    if (at) c.raiz = mt(0, [0, 0, 0, 5, 0, 0][i], [0, -2, -4, 8, 4, 0][i]); if (cai) c.raiz = mt(0, [2, 13, 21, 24, 23][i], 0, 0, 0, [0.15, 1.1, 2.3, 3.05, 2.95][i]);
  },
};

// ================================================================ Hiena-Risonha: corcunda, dentuça, ri de quem apanha
const hiena = {
  id: 'hiena-risonha', passo: 3, ritmo: [1, 2.2], sombra: 0.82, contorno: CONTORNO,
  cores: { pelo: '#a08a7c', pelo2: '#86705f', mancha: '#4f3d43', crina: '#443339', focinho: '#4a383e', claro: '#d9c7ae', dentro: '#c98f86', boca: '#b04a50', dente: '#fbf2dc', nariz: '#2f2228' },
  tintas: { e: '#231620', i: '#f3d25a', b: '#fffdf2', c: '#2c1c22' }, olhos: { aberto: ['...cc', '.cccc', 'cciib', 'iieei', '.iii.'], fechado: ['c...c', '.ccc.'], riso: ['.ccc.', 'c...c'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando', ri = (at && i > 3) || (est === 'parado' && i > 1), sobe = an ? Math.abs(sen(t)) * 2 - 1 : at ? [-3, -5, 2, 0, 1, 0][i] : est === 'parado' ? sen(t) * 0.5 : 0;
    const C = mt(0, 30 + sobe, 0, at ? [0.1, 0.16, -0.12, 0.12, -0.12, -0.05][i] : 0), pin = (u, v) => { if (u > 0.6 && u < 0.9) return 'claro'; const l = Math.floor(v * 7), x = (u * 9 + (l % 2) * 0.5) % 1 - 0.5, y = (v * 7) % 1 - 0.5; return Math.hypot(x, y * 1.2) < 0.27 ? 'mancha' : 'pelo'; };
    c.tubo(C, [[0, -5.5, -17], [0, -2, -7], [0, 4.5, 5], [0, 5, 13]], (v) => [6.4 + Math.sin(v * 2.6) * 3 + v * 1.6, 6.6 + v * 4.6 + Math.sin(v * 3) * 1.4], pin, { nu: 44, nv: 32, e0: 0.25, e1: 0.3 }); // traseira baixa, ombro alto
    for (let k = 0; k < 9; k++) { const q = k / 8, z = 15 - q * 27, y = 14.8 - q * 11.5 - (q < 0.12 ? 1 : 0), l = 9.5 - q * 4; c.lamina(C, [[0, y - 2, z], [0, y + l * 0.55, z - 1.6], [(k % 2 ? 1 : -1) * 1.4, y + l, z - 5]], 3.6, 2, 'crina', { tipo: 'cabelo', dorso: () => V(1, 0, 0) }); }
    const nk = at ? [-1, -3, 6, 12, 1, 0][i] : an ? sen(t + 0.1) * 1.2 : 0, ny = at ? [-4, -6, 1, -5, 5, 2][i] : cai ? -3 : (est === 'parado' ? (ri ? 2.5 : 0) + sen(t) * 0.4 : 0), H = em(C, 0, 8 + ny, 22 + nk, (at ? [0.2, 0.3, 0, 0.18, -0.5, -0.3][i] : ri ? -0.32 : 0.08), est === 'parado' ? [0, 0, -0.18, -0.18][i] : 0, ri ? (i % 2 ? 0.14 : -0.1) : 0), ab = at ? [0.1, 0.25, 0.75, 0.15, 0.6, 0.4][i] : ri ? 0.42 : 0.1;
    c.tubo(C, [[0, 6, 7], [0, 8 + ny * 0.7, 19 + nk]], (v) => 10 - v * 2.4, (u, v) => (u > 0.58 && u < 0.92 ? 'claro' : 'pelo'), { nu: 20, e1: 0 });
    c.bola(H, 0, 1, 0, 9.2, 8.6, 8.6, 'pelo', { nu: 22 }); c.tubo(H, [[0, -0.6, 5], [0, -1.4, 12], [0, -1.6, 16.4]], (v) => [5.8 - v * 1.6, 4.6 - v * 1.2], (u, v) => (v > 0.14 ? 'focinho' : 'pelo2'), { nu: 18, e1: 0.3 }); c.bola(H, 0, 0.6, 17.4, 2.4, 1.8, 1.5, 'nariz', { nu: 12, tipo: 'couro' });
    const J = em(H, 0, -3.4, 4, ab); c.tubo(J, [[0, -0.6, 0], [0, -1, 8], [0, 0, 12]], (v) => [5.2 - v * 1.6, 2.4 - v * 0.6], (u) => (u < 0.5 ? 'boca' : 'focinho'), { nu: 18, e1: 0.3 });
    for (const s of LADOS) { for (let k = 0; k < 4; k++) { const z = 6 + k * 3, x = s * (4.4 - k * 0.55); c.tubo(H, [[x, -3, z + 1], [x, -5.6 - (k === 3 ? 1.6 : 0), z + 1.2]], (v) => 1.25 * (1 - v) + 0.25, 'dente', { nu: 6, nv: 5 }); if (k < 3) c.tubo(J, [[x * 0.95, 0.4, z - 2], [x * 0.95, 2.6, z - 1.8]], (v) => 1.1 * (1 - v) + 0.25, 'dente', { nu: 6, nv: 5 }); }
      const O = em(H, s * 6.6, 7.4, -2, -0.1, s * 0.35, -s * (0.36 + (ri ? 0.25 : 0))); c.bola(O, 0, 3, 0, 4.8, 6.4, 2, 'pelo2'); c.bola(O, 0, 2.8, 1.3, 3.1, 4.6, 1.2, 'dentro'); }
    c.par(H, [5, 3, 6.8], [0.55, 0.12, 0.82], cai ? 'fechado' : ri ? 'riso' : 'aberto');
    const rb = est === 'parado' ? sen(t) * 2 : an ? sen(t) * 3 : 0; c.tubo(C, [[0, -3, -19], [rb * 0.3, -3, -24], [rb, -10, -28]], (v) => 2 + Math.sin(v * 2.6) * 2.4, (u, v) => (v > 0.45 ? 'crina' : 'pelo'), { dorso: () => V(0, 1, -0.3), e1: 0.3 });
    for (const s of LADOS) for (const f of [1, -1]) { const [dz, dy] = an ? pata(t + (s * f > 0 ? 0 : 0.5), 9, 6) : at ? (f > 0 ? [[2, 0], [3, 0], [13, 8], [14, 0], [-3, 4], [0, 0]][i] : [[0, 0], [2, 0], [-5, 0], [-3, 0], [0, 0], [0, 0]][i]) : cai ? [f * [0, 3, 5, 5, 5][i] + s * 2, 0] : [0, 0], x = s * 6.4, z0 = f > 0 ? 11 : -14, q = V(x, f > 0 ? 0 : -6, z0).applyMatrix4(C); c.perna(null, [x, q.y, q.z], [x + s * 0.5, 2.8 + dy, z0 + dz], f > 0 ? 5.2 : 5.6, 2.7, f > 0 ? 1 : -3, (u, v) => (v > 0.62 ? 'mancha' : 'pelo'), { nv: 14 }); c.bola(null, x + s * 0.5, 2.1 + dy, z0 + dz + 1.8, 3.4, 2.2, 4.4, 'mancha', { nu: 12, nv: 8 }); }
    c.raiz = cai ? tomba([0.2, 0.8, 1.4, 1.62, 1.57][i], 8, [0, 1, 0, 0, 0][i]) : mt(0, at ? [0, 0, 4, 0, 5, 0][i] : 0, at ? [0, -3, 6, 9, -7, -4][i] : 0); // morde e pula para trás rindo
  },
};

// ================================================================ Jarro-Vivo: rachado, com duas mãos de areia
const jarro = {
  id: 'jarro-vivo', passo: 1.4, ritmo: [0.8, 1.7], sombra: 0.72, contorno: CONTORNO, vivos: ['luz', 'areiaL'],
  cores: { barro: '#a4553f', barro2: '#86402f', azul: '#3f6f8f', ouro: '#dba648', creme: '#f0dcb0', racha: '#3a2028', dentro: '#3a2430', areia: '#d8aa62', areia2: '#bd8a4c', areiaL: ['#a87838', '#d3a052', '#e2b566', '#efc87c', '#f7da98', '#fff0c4'], luz: ['#b4641e', '#f2a838', '#fbc452', '#ffdc78', '#ffeca8', '#fffbe4'] },
  tintas: { i: '#ffd25a', b: '#fffbe0', e: '#3a1c1c' }, olhos: { aberto: ['..iii', '.iiib', 'iibbi', 'iiii.', '.i...'], fechado: ['i...i', '.iii.'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando', q = cai ? [0.1, 0.45, 0.85, 1, 1][i] : 0, bal = an ? sen(t) : est === 'parado' ? sen(t) * 0.35 : 0, pulo = an ? Math.abs(sen(t)) * 4 : at ? [0, 2, 6, 0, 0, 0][i] : est === 'parado' ? 1 + sen(t) : 0;
    const C = mt(0, 9 + pulo - q * 5, 0, at ? [-0.1, -0.24, -0.1, 0.36, 0.2, 0][i] : q * 0.25, 0, bal * 0.11 + q * 0.9);
    // perfil do jarro
    const perfil = [[0, 8], [3, 9], [10, 15], [20, 18.4], [28, 17], [34, 11.5], [38, 9], [41, 9.6], [43, 11.6], [45, 11.8]], raio = (y) => { let k = 1; while (k < perfil.length - 1 && perfil[k][0] < y) k++; const [a, b] = [perfil[k - 1], perfil[k]], z = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0]))), w = z * z * (3 - 2 * z); return a[1] + (b[1] - a[1]) * w; };
    const olho = (s, u, y) => { const a = u > 0.5 ? u - 1 : u; return Math.hypot((a * TAU - s * 0.42) * 14, (y - 23) * 1.1) < 5.4; };
    c.m.grade(72, 60, (u, v, r) => { const y = v * 45, a = u * TAU, R = raio(y); r.set(Math.sin(a) * R, y, Math.cos(a) * R).applyMatrix4(C); }, { mat: (u, v) => {
      const y = v * 45, a = (u > 0.5 ? u - 1 : u) * TAU; if (y > 38 && Math.abs(a - 1.2) < 0.34 + Math.sin(y * 2) * 0.1) return null; // lasca que falta na boca
      if (olho(1, u, y) || olho(-1, u, y)) return 'racha'; const z1 = 0.1 + Math.sin(y * 0.9) * 0.1 + (y - 23) * 0.012; if (y > 27 && y < 45 && Math.abs(a - z1) < 0.05 + (y - 27) * 0.003) return 'racha'; if (y < 21 && y > 6 && Math.abs(a + 0.55 + Math.sin(y * 1.1) * 0.13) < 0.055) return 'racha';
      if (y > 43) return 'ouro'; if (y > 31.4 && y < 33.4) return 'ouro'; if (y > 9 && y < 10.6) return 'ouro'; if (y > 10.6 && y < 16) return Math.abs(((u * 12) % 1) - 0.5) * 2 < (y - 10.6) / 5.4 ? 'creme' : 'azul'; if (y > 28.6 && y < 31.4) return Math.floor(u * 28) % 2 ? 'azul' : 'creme'; return y < 4 ? 'barro2' : 'barro';
    }, tipo: 'couro' });
    c.m.grade(28, 6, (u, v, r) => { const a = u * TAU; r.set(Math.sin(a) * v * 10.6, 41, Math.cos(a) * v * 10.6).applyMatrix4(C); }, { mat: 'dentro', tipo: 'pele', tom: -0.4 });
    c.par(C, [6.9, 23, 16.6], [0.38, 0.05, 0.92], cai && i > 1 ? 'fechado' : 'aberto');
    // areia que transborda e o sustenta
    c.bola(C, 0, 41, 0, 9, 5.4 + (est === 'parado' ? sen(t) * 0.8 : 0) - q * 3, 9, 'areiaL', { tipo: 'couro' });
    montes(c, Array.from({ length: 11 }, (_, k) => { const a = k * 0.571, r = 7 + (k % 3) * 2.2 + q * 12; return [Math.sin(a) * r + q * 5, 0.8, Math.cos(a) * r, 7.4 - (k % 3) + q * 2, 3 + (k % 2) * 1.3 - q * 0.6 + (an ? sen(t + k * 0.3) * 0.9 : 0), 6.6 - (k % 3), k % 3 ? 'areia' : 'areia2']; }));
    c.tubo(null, [[0, 1, 0], [C.elements[12], 11 + pulo, 0]], (v) => 9.6 - v * 2 + Math.sin(v * 9 + t * TAU) * 0.8, 'areia', { nu: 18, tipo: 'couro', e0: 0, e1: 0 });
    for (const s of LADOS) { // braços e mãos de areia
      const m = at ? [[27, 34, 10], [27, 58, 4], [17, 64, 16], [14, 9, 36], [16, 8, 33], [25, 24, 16]][i] : cai ? [[27, 30, 12], [30, 18, 14], [32, 6, 16], [32, 1, 16], [32, 0, 16]][i] : [29 + sen(t + 0.2) * 1, 24 + (an ? sen(t + (s > 0 ? 0 : 0.5)) * 4 : sen(t + (s > 0 ? 0 : 0.25)) * 2), -8], r = 1 - q * 0.45, B = V(s * 6, 42, at || cai ? 0 : -4).applyMatrix4(C), M = V(s * m[0], m[1] + pulo * 0.4 + 2, m[2]);
      c.tubo(null, [B, mais(B, V(s, 0.62, 0.1), 9), V((B.x + M.x) / 2 + s * 7, Math.max(B.y, M.y) * 0.62 + M.y * 0.38, (B.z + M.z) / 2 - (at ? 0 : 3)), M], (v) => (3.6 + v * 2 + Math.sin(v * 13 - t * TAU) * 0.6) * r, (u, v) => (Math.sin(v * 13 + u * 6) > 0.5 ? 'areiaL' : 'areia'), { nv: 24, nu: 14, tipo: 'couro', dorso: () => V(0.1, 0.3, 1) });
      const fren = at && i > 2 && i < 5 ? V(0, -0.45, 1) : at && i > 0 ? V(0, 0.95, 0.4) : V(s * -0.1, -0.35, 1); fren.normalize(); c.bola(null, M.x, M.y, M.z, 6.6 * r, 5.6 * r, 6.6 * r, 'areia', { tipo: 'couro' });
      const la = V().crossVectors(fren, V(0, 1, 0.01)).normalize(); for (const k of [-1.5, -0.5, 0.5, 1.5]) { const o = mais(M, la, k * 3.1, fren, 4.4); c.tubo(null, [o, mais(o, fren, 5.6 * r, la, k * 0.9, V(0, 1, 0), 1.2), mais(o, fren, 10.5 * r, la, k * 1.1, V(0, -1, 0), 1.6)], (v) => (2.3 - v * 1) * r, (u, v) => (v > 0.6 ? 'areiaL' : 'areia'), { nu: 10, nv: 10, tipo: 'couro', dorso: () => la }); } c.tubo(null, [mais(M, la, s * 4), mais(M, la, s * 8.4, fren, 4)], (v) => (2.4 - v) * r, 'areia', { nu: 10, tipo: 'couro' });
    }
    if (at) c.raiz = mt(0, 0, [0, -2, 0, 5, 3, 0][i]);
  },
};

// ================================================================ Gato-Múmia: osso, atadura e dois olhos verdes
const gatoMumia = {
  id: 'gato-mumia', passo: 2.6, ritmo: [1, 2.1], sombra: 0.6, contorno: CONTORNO, vivos: ['brilho'],
  cores: { pano: '#efe3c6', pano2: '#cdb890', pele: '#4d3b48', pele2: '#37293a', dentro: '#8f5a66', ouro: '#e0ab48', pedra: '#3fa89c', brilho: ['#2f7f4a', '#58c46c', '#7ade84', '#a0f0a0', '#c8fcc0', '#f4fff0'], unha: '#fbf2dc' },
  tintas: { i: '#6df08a', b: '#f0fff0', e: '#16301f', c: '#2a1c2c' }, olhos: { aberto: ['...cc', '.ciii', 'cibei', 'iieei', '.iii.'], fechado: ['c...c', '.ccc.'], bravo: ['....c', '..cci', '.cibi', 'ciiei', '.iii.'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando', arq = at ? [7, 11, 2, -1, 3, 4][i] : est === 'parado' ? 4 + sen(t) * 0.8 : an ? 2 + sen(t * 2) * 1.2 : cai ? 1 : 0, sobe = an ? Math.abs(sen(t)) * 1.4 : at ? [-1, 0, 8, 3, 0, 0][i] : 0;
    const C = mt(0, 31 + sobe, 0, at ? [0, -0.05, -0.3, 0.25, 0.05, 0][i] : 0), faixa = (n, inc = 0.8, falha = 0.13) => (u, v) => { const x = v * n + Math.sin(u * TAU) * inc * 0.5; const q = x - Math.floor(x); return q < falha ? 'pele' : Math.floor(x) % 2 ? 'pano' : q > 0.86 ? 'pano2' : 'pano'; };
    c.tubo(C, [[0, -1, -15], [0, arq * 0.8, -6], [0, arq, 2], [0, 1, 12]], (v) => [4.4 + Math.sin(v * 3) * 0.8 + v * 0.8, 5 + Math.sin(v * 3) * -0.6 + v * 1.4], faixa(8), { nu: 28, nv: 40, e0: 0.25, e1: 0.25 });
    for (const k of [0, 1, 2]) { const y = 8.6 + arq - Math.abs(k - 1) * 2.4; c.tubo(C, [[0, y - 3.6, 4 - k * 6], [0, y - 1.4, 3 - k * 6]], (v) => 1.8 - v, 'pele2', { nu: 8, nv: 6 }); } // espinhaço
    const ny = at ? [-3, 2, 5, -4, -1, 0][i] : cai ? -4 : est === 'parado' ? sen(t + 0.2) * 0.6 : 0, nk = at ? [-3, -4, 4, 8, 3, 0][i] : 0, H = em(C, 0, 13 + ny, 19 + nk, at ? [0.2, 0, -0.1, 0.25, 0.1, 0][i] : 0.05, est === 'parado' ? [0, 0, 0.35, 0.35][i] : 0, est === 'parado' ? [0, 0, 0.1, 0.1][i] : 0);
    c.tubo(C, [[0, 2, 9], [0, 8 + ny * 0.5, 15 + nk * 0.6], [0, 12 + ny, 18 + nk]], (v) => 4 - v * 0.6, faixa(5), { nu: 20, nv: 24, e1: 0, dorso: () => V(0, 0.6, -1) }); c.tubo(C, [[-4.8, 5.6 + ny * 0.3, 13 + nk * 0.4], [0, 3.6 + ny * 0.3, 17.4 + nk * 0.4], [4.8, 5.6 + ny * 0.3, 13 + nk * 0.4]], 1.7, 'ouro', { tipo: 'metal', dorso: () => V(0, 1, 0) }); c.bola(C, 0, 2.4 + ny * 0.3, 18.4 + nk * 0.4, 2, 2.4, 1.3, 'pedra', { nu: 10, tipo: 'metal' });
    c.bola(H, 0, 0, 0, 8, 7, 7.2, (u, v) => { const a = Math.cos(u * TAU); if (a > 0.2 && v > 0.36 && v < 0.62) return 'pele2'; const x = v * 7 + Math.sin(u * TAU + 1) * 0.6; return x - Math.floor(x) < 0.15 ? 'pele' : 'pano'; }, { nu: 32, nv: 26 }); // máscara de atadura com a fresta dos olhos
    c.bola(H, 0, -2.8, 6, 3.6, 2.6, 3, 'pele', { nu: 14 }); c.bola(H, 0, -1.6, 8.8, 1.2, 0.9, 0.8, 'dentro', { nu: 8, nv: 6 }); if (at && i > 1 && i < 4) for (const s of LADOS) c.tubo(H, [[s * 1.6, -3.6, 8.2], [s * 1.6, -6.6, 8.4]], (v) => 0.9 * (1 - v) + 0.2, 'unha', { nu: 6, nv: 5 });
    c.par(H, [3.8, 0.8, 6.2], [0.42, 0.08, 0.9], cai ? 'fechado' : at ? 'bravo' : 'aberto');
    for (const s of LADOS) { const O = em(H, s * 4.8, 4.4, -1, -0.1, s * 0.3, -s * (0.24 + (at ? 0.35 : 0))); c.tubo(O, [[0, -1, 0], [0, 7, 0], [0, 15, -0.5]], (v) => [(1 - v) * 4.6 + 0.4, 1.8 - v], (u, v) => (v < 0.4 ? 'pano' : 'pele'), { nv: 14, e0: 0, e1: 0 }); c.tubo(O, [[0, 1.4, 1.3], [0, 11, 0.8]], (v) => [(1 - v) * 2.8 + 0.2, 0.8], 'dentro', { e0: 0, e1: 0 }); }
    const rb = est === 'parado' ? sen(t) * 5 : an ? sen(t) * 5 : at ? [4, 0, -5, 5, 2, 0][i] : 3; c.tubo(C, [[0, 1, -14], [rb * 0.2, 5, -22], [rb * 0.6, 17, -26], [rb, 28, -21]], (v) => 2.1 - v * 0.6, faixa(9, 0.5, 0.22), { nv: 40, nu: 14, dorso: () => V(0, 0.3, 1) });
    const vv = (k) => sen(t + k) * 3; tira(c, C, [[rb, 27, -21], [rb + 3, 30, -26 + vv(0)], [rb + 2 + vv(0.2), 24, -33], [rb + 6, 21, -38 + vv(0.3)]], 2.2, 'pano2', { dorso: () => V(0, 1, 0.4) }); tira(c, H, [[-6.8, 0, -3], [-9, -4, -8], [-9 + vv(0.1), -9, -13], [-13, -16 + vv(0.3) * 0.5, -15]], 2.2, 'pano', { dorso: () => V(1, 0.2, 0) }); tira(c, C, [[5, 0, -2], [8, -7, -4], [7 + vv(0.4) * 0.6, -14, -8], [10, -20, -9]], 2, 'pano2', { dorso: () => V(1, 0, 0.3) }); // ataduras soltas
    for (const s of LADOS) for (const f of [1, -1]) { const [dz, dy] = an ? pata(t + (s * f > 0 ? 0 : 0.5), 8, 7) : at ? (f > 0 ? [[0, 0], [-2, 0], [s > 0 ? 17 : 12, s > 0 ? 24 : 12], [15, 2], [6, 0], [0, 0]][i] : [[3, 0], [5, 0], [-6, 0], [-3, 0], [0, 0], [0, 0]][i]) : cai ? [f * 4 + s * 2, 0] : [0, 0], x = s * 3.8, z0 = f > 0 ? 10 : -12, q = V(x, 0, z0).applyMatrix4(C), solta = s > 0 && f < 0; c.perna(null, [x, q.y, q.z], [x + s * 0.4, 2.6 + dy, z0 + dz], 3.6, 1.7, f > 0 ? 1.4 : -4, solta ? (u, v) => (v > 0.45 ? 'pele' : 'pano') : faixa(7, 0.4, 0.16), { nv: 34, nu: 14 }); c.bola(null, x + s * 0.4, 1.8 + dy, z0 + dz + 1.6, 2.5, 1.8, 3.6, solta ? 'pele' : 'pano', { nu: 12, nv: 8 }); if (at && f > 0) for (const k of [-1, 0, 1]) c.tubo(null, [[x + s * 0.4 + k * 1.5, 2 + dy, z0 + dz + 4], [x + s * 0.4 + k * 1.8, 1 + dy, z0 + dz + 8]], (v) => 0.9 * (1 - v) + 0.2, 'unha', { nu: 6, nv: 5 }); }
    c.raiz = cai ? tomba([0.2, 0.8, 1.4, 1.62, 1.57][i], 6, [0, 2, 0, 0, 0][i]) : mt(0, at ? [0, 0, 5, 0, 0, 0][i] : 0, at ? [0, -4, 3, 8, 4, 0][i] : 0);
  },
};

// ================================================================ Chacal-Enfaixado: guarda de tumba em serviço há tempo demais
const chacal = {
  id: 'chacal-enfaixado', passo: 2.8, ritmo: [0.8, 1.7], sombra: 0.68, contorno: CONTORNO,
  cores: { pelo: '#463f52', pelo2: '#332d40', brilho: '#665d74', pano: '#e8dabb', pano2: '#bfa880', ouro: '#d9a544', ouro2: '#9c6f34', pedra: '#3f9aa0', saia: '#a8453f', dentro: '#8f5f6a', dente: '#fbf2dc', boca: '#9c3e46', unha: '#e9d8b4' },
  tintas: { i: '#ffb53c', b: '#fff3c4', e: '#2a1410', c: '#1f1826' }, olhos: { aberto: ['...cc', '.cccc', 'cciib', '.iiei', '..ii.'], fechado: ['c..c', '.cc.'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando', resp = est === 'parado' ? sen(t) * 0.6 : 0, bal = an ? sen(t) : 0, y = 40 + resp + (an ? Math.abs(bal) * 1.8 - 1 : at ? [-3, -1, 2, -6, -4, 0][i] : cai ? [-2, -6, 0, 0, 0][i] : 0), gira = at ? [0.25, 0.55, 0.3, -0.45, -0.3, 0][i] : bal * 0.16, incl = at ? [0, -0.12, 0.05, 0.4, 0.25, 0.05][i] : an ? 0.12 : 0.05;
    const Q = mt(0, y, 0, 0, bal * -0.1), C = em(Q, 0, 2, 0, incl, gira), faixa = (n, f = 0.14, base = 'pelo') => (u, v) => { const x = v * n + Math.sin(u * TAU) * 0.4, q = x - Math.floor(x); return q < f ? base : q > 0.84 ? 'pano2' : 'pano'; };
    c.tubo(C, [[0, -4, 0], [0, 8, 0], [0, 20, 0.5], [0, 26, 1]], (v) => [6.6 + Math.sin(v * 2.4) * 5.2, 5.2 + Math.sin(v * 2.6) * 2.4], (u, v) => (v < 0.5 ? faixa(9)(u, v) : u > 0.5 && u < 0.72 ? 'brilho' : 'pelo'), { nu: 30, nv: 34, e0: 0.1, e1: 0.2, dorso: () => V(0, 0, -1) });
    // saiote gasto e cinto
    c.m.grade(36, 12, (u, v, r) => { const a = u * TAU, R = 7.2 + v * 4.4; r.set(Math.sin(a) * R * 1.12, 1 - v * (15 + Math.sin(u * 40) * 1.6), Math.cos(a) * R * 0.92 + (an ? bal * v * 1.6 : 0)).applyMatrix4(Q); }, { mat: (u, v) => (v < 0.2 ? 'ouro' : v > 0.92 && Math.floor(u * 18) % 3 === 0 ? null : v > 0.84 ? 'pano2' : 'saia'), tipo: 'dobra' }); c.tubo(Q, [[0, 0, 8.4], [0, -9, 10.8], [bal * 1.2, -20, 11.6]], (v) => [3.4 + v * 0.6, 1], (u, v) => (v > 0.88 || Math.floor(v * 7) % 2 ? 'ouro' : 'pedra'), { nv: 16, dorso: () => V(0, 0, 1), e0: 0, e1: 0 });
    // gola larga de ouro gasta
    c.m.grade(48, 14, (u, v, r) => { const a = u * TAU, R = 5 + v * 9.6; r.set(Math.sin(a) * R * 1.12, 25.6 - v * v * 7.4, Math.cos(a) * R * 0.86 + 1).applyMatrix4(C); }, { mat: (u, v) => (u > 0.66 && u < 0.72 && v > 0.55 ? null : v < 0.2 || v > 0.88 ? 'ouro' : v > 0.52 && v < 0.62 ? 'ouro2' : Math.floor(u * 26) % 2 ? 'pedra' : v > 0.62 ? 'ouro' : 'ouro2'), tipo: 'metal' });
    c.tubo(C, [[0, 23, 0], [0, 32, 2]], (v) => 5.2 - v * 0.8, 'pelo', { e0: 0, e1: 0 });
    const H = em(C, 0, 35 + (at ? [0, 1, 0, -2, -1, 0][i] : 0), 4, at ? [-0.05, -0.2, 0, -0.1, -0.1, 0][i] - incl * 0.5 : cai ? 0.3 : 0.04, -gira * 0.7 + (est === 'parado' ? [0, 0, -0.35, -0.35][i] : 0)), ab = at ? [0, 0.35, 0.5, 0.3, 0.1, 0][i] : 0;
    c.bola(H, 0, 0, 0, 7.4, 7.2, 8, (u, v) => (v < 0.2 ? 'brilho' : 'pelo'), { nu: 22 }); c.tubo(H, [[0, -0.6, 4], [0, -1.6, 11], [0, -2, 18.5]], (v) => [4.6 - v * 2.6, 4 - v * 2.1], (u) => (u > 0.12 && u < 0.38 ? 'brilho' : 'pelo'), { nu: 18 }); c.bola(H, 0, -1.4, 19, 1.7, 1.4, 1.3, 'pelo2', { nu: 10, nv: 8 });
    c.tubo(em(H, 0, -2.8, 4, ab), [[0, -0.4, 0], [0, -0.6, 11.5]], (v) => [3.2 - v * 1.6, 1.5 - v * 0.4], (u) => (u < 0.5 ? 'boca' : 'pelo2'), { nu: 14 }); if (ab) for (const s of LADOS) c.tubo(H, [[s * 1.9, -3, 14.5], [s * 1.9, -5.8, 14.8]], (v) => 0.9 * (1 - v) + 0.2, 'dente', { nu: 6, nv: 5 });
    tira(c, H, [[7.2, 3, 0], [2, 7.6, 3], [-5, 5.4, 4.6], [-7.4, 0, 0]], 2.4, 'pano', { afina: 0, dorso: () => V(0, 0.5, 1) }); // uma volta de atadura na testa
    for (const s of LADOS) { const O = em(H, s * 4.4, 5.4, -2, -0.08, s * 0.28, -s * (0.12 + (at ? 0.2 : 0) + (est === 'parado' && i === 1 && s > 0 ? 0.2 : 0))); c.tubo(O, [[0, -1, 0], [0, 9, 0], [0, 21, -1]], (v) => [Math.sin(Math.min(1, v * 0.85 + 0.2) * Math.PI) * 4.2 + 0.3, 1.8 - v], 'pelo', { nv: 16, e0: 0, e1: 0 }); c.tubo(O, [[0, 1.6, 1.4], [0, 9, 1.4], [0, 17, 0.4]], (v) => [Math.sin(Math.min(1, v * 0.85 + 0.18) * Math.PI) * 2.5 + 0.2, 0.8], 'dentro', { nv: 14, e0: 0, e1: 0 }); c.bola(O, 0, 7, 0.3, 4.3, 0.9, 2, 'ouro', { nu: 12, nv: 6, tipo: 'metal' }); }
    c.par(H, [4.4, 1.6, 5.8], [0.62, 0.08, 0.78], cai ? 'fechado' : 'aberto');
    for (const s of LADOS) { // braços com garras: golpe cruzado
      const o = V(s * 12, 20.5, 0).applyMatrix4(C), m = at ? (s > 0 ? [[20, 52, -6], [22, 78, -6], [18, 76, 16], [-6, 26, 34], [-4, 26, 30], [16, 32, 10]][i] : [[-18, 36, 8], [-22, 40, 4], [-22, 44, 8], [-14, 38, 20], [-15, 34, 18], [-18, 28, 8]][i]) : cai ? [s * 20, 26, 10] : [s * (17.5 + resp * 0.4), 29 + resp, 4 - s * bal * 11];
      const M = V(...m), meio = mais(o, M.clone().sub(o), 0.5, V(s, -0.1, -0.7), at && i > 0 && i < 3 ? 5 : 4.5); c.tubo(null, [o, meio, M], (v) => 4.8 - v * 1.6, s > 0 ? faixa(8, 0.12) : (u, v) => (v > 0.66 && v < 0.84 ? 'ouro' : u > 0.1 && u < 0.35 ? 'brilho' : 'pelo'), { nv: 32, nu: 18, dorso: () => V(0.2, 0.3, 1) }); c.bola(C, s * 12, 20.5, 0, 5.8, 5.4, 5.6, s > 0 ? 'pano' : 'brilho');
      const rumo = at && s > 0 && i > 2 && i < 5 ? V(-0.4, -0.5, 1) : at && s > 0 && i > 0 && i < 3 ? V(0, 0.9, 0.5) : V(0, -1, 0.35); rumo.normalize(); c.bola(null, M.x, M.y, M.z, 3.9, 3.9, 3.9, 'pelo', { nu: 14 }); const la = V().crossVectors(rumo, V(0.1, 0.2, 1)).normalize(); for (const k of [-1, 0, 1]) c.tubo(null, [mais(M, la, k * 2, rumo, 2), mais(M, la, k * 3, rumo, 9.5)], (v) => 1.7 * (1 - v) + 0.25, (u, v) => (v > 0.35 ? 'unha' : 'pelo2'), { nu: 8, nv: 7 });
      if (s > 0) tira(c, null, [M, mais(M, V(0.7, -0.2, -0.7), 5), mais(M, V(0.9 + sen(t) * 0.2, -0.8, -0.4), 9), mais(M, V(0.6, -1, -0.9 + sen(t + 0.3) * 0.2), 14)], 2.9, 'pano2', { dorso: () => V(1, 0.2, 0) });
      // pernas de bicho, em pé nos dedos
      const [dz, dy] = an ? pata(t + (s > 0 ? 0 : 0.5), 11, 8) : at ? [s > 0 ? [-3, -5, 2, 12, 9, 0][i] : [3, 4, 0, -7, -5, 0][i], 0] : [s * 1.5, 0], b = V(s * 5, -2, 0).applyMatrix4(Q); c.tubo(null, [[b.x, b.y, b.z], [s * 6.6, y * 0.58 + dy * 0.6, 5 + dz * 0.6], [s * 6.4, 12 + dy, -5 + dz], [s * 6.8, 3 + dy, dz]], (v) => 5.6 - v * 2.8, s < 0 ? faixa(9, 0.13) : (u, v) => (v > 0.62 ? faixa(10, 0.13)(u, v) : 'pelo'), { nv: 38, nu: 16, dorso: () => V(0.1, 0, 1) }); c.bola(null, s * 6.8, 2.2 + dy, dz + 2.6, 3.7, 2.3, 5.4, 'pelo', { nu: 12, nv: 8 }); for (const k of [-1, 0, 1]) c.bola(null, s * 6.8 + k * 2.1, 1.5 + dy, dz + 7.6, 0.9, 1, 1.5, 'unha', { nu: 8, nv: 6 });
    }
    const rb = est === 'parado' ? sen(t) * 3 : bal * 5; c.tubo(Q, [[0, 0, -6], [rb * 0.3, -4, -13], [rb, -15, -17], [rb * 1.3, -25, -14]], (v) => 2 + Math.sin(v * 2.8) * 2.4, 'pelo2', { nv: 16, dorso: () => V(0, 0.3, -1), e1: 0.3 });
    if (cai) c.raiz = mt(0, [0, 0, 6, 9, 9][i], [0, 2, -6, -10, -10][i], [0.1, 0.35, 1.05, 1.5, 1.46][i]); // cai de joelhos e depois de cara
    else if (at) c.raiz = mt(0, 0, [0, -3, 0, 6, 4, 0][i]);
  },
};

// ================================================================ Camelo-Caveira: atravessou o deserto e não percebeu que morreu
const camelo = {
  id: 'camelo-caveira', passo: 3.6, ritmo: [0.8, 1.6], sombra: 1.05, contorno: CONTORNO, vivos: ['chama', 'cuspe'],
  cores: { pelo: '#7d5646', pelo2: '#5f3f3a', osso: '#f4ead0', osso2: '#cdb892', buraco: '#33202a', manta: '#a83f45', manta2: '#e0a948', manta3: '#35707c', borla: '#e8d3a0', casco: '#3d2a30', dente: '#fffaf0', chama: ['#2a7f86', '#4cc6c0', '#74e0d2', '#a0f2e2', '#ccfcf0', '#ffffff'], cuspe: ['#5f7f2c', '#94b43c', '#aecb50', '#c6de6c', '#dcee94', '#f8ffd0'] },
  tintas: { e: '#2a1822', i: '#5fe0d0', b: '#e8fffa' }, olhos: { aberto: ['.eee.', 'eiiie', 'eibbe', 'eiiie', '.eee.'], fechado: ['.eee.', 'eeeee', 'eeeee', '.eee.'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando', resp = est === 'parado' ? sen(t) * 0.7 : an ? Math.abs(sen(t)) * 2.2 - 1 : at ? [-2, 3, 5, -5, -3, 0][i] : 0, C = mt(0, 48 + resp, 0, at ? [0.05, -0.18, -0.3, 0.2, 0.1, 0][i] : 0, 0, an ? sen(t) * 0.05 : 0);
    c.tubo(C, [[0, 0, -21], [0, 1, -8], [0, 0, 6], [0, 1, 17]], (v) => [9.4 + Math.sin(v * 3) * 3, 10 + Math.sin(v * 3) * 2.4], (u, v) => (u > 0.62 && u < 0.88 ? 'pelo2' : 'pelo'), { nu: 26, nv: 18, e0: 0.28, e1: 0.28 });
    c.bola(C, 0, 14, -3, 9.4, 14, 12, 'pelo', { nu: 24 }); for (const [x, z] of [[-2, 0], [2, -4], [0, -7]]) c.lamina(C, [[x, 25, z], [x * 1.6, 30, z - 1], [x * 2.4, 32, z - 4]], 2.6, 1.8, 'pelo2', { tipo: 'cabelo' });
    // costelas à mostra no lado
    for (const s of LADOS) for (const k of [0, 1, 2]) { const z = 13 - k * 3.6 - 0; c.tubo(C, [[s * 7, 7, z], [s * 12.6, 0, z + 0.6], [s * 9, -8, z + 1.6]], 1.4, 'osso', { nu: 8, nv: 12, dorso: () => V(0, 0, 1) }); }
    // manta rasgada sobre a corcova
    c.m.grade(44, 26, (u, v, r) => { const a = (u - 0.5) * 3.9, z = -14.5 + v * 22, h = Math.sqrt(Math.max(0, 1 - ((z + 3) / 13.4) ** 2)), k = Math.abs(a) > 1.2 ? (Math.abs(a) - 1.2) : 0, x = Math.sin(Math.min(1.35, Math.abs(a))) * (10.6 + 3.4 * Math.min(1, k * 1.6)) * Math.sign(a); r.set(x, a === 0 ? 14 + 15.4 * h : 13 * 0.9 + Math.cos(Math.min(1.5, Math.abs(a))) * (3 + 14 * h) - k * 17 + (an ? sen(t + v * 0.3) * k * 1.4 : 0), z).applyMatrix4(C); }, { mat: (u, v) => { const a = Math.abs(u - 0.5) * 2; if (a > 0.86 + 0.09 * Math.sin(v * 33) || (Math.abs(v - 0.7) < 0.05 && a > 0.62) || Math.hypot((a - 0.6) * 3, v - 0.3) < 0.1) return null; return v < 0.07 || v > 0.93 || a > 0.8 ? 'manta2' : Math.abs(v - 0.5) < 0.09 ? 'manta3' : Math.abs(((v * 9) % 1) - 0.5) < 0.13 && a > 0.3 ? 'manta2' : 'manta'; }, tipo: 'pano' });
    for (const s of LADOS) for (const z of [-12, 5]) { c.tubo(C, [[s * 14.4, 2, z], [s * 14.8, -4 + (an ? sen(t) : 0), z]], 1.5, 'borla', { nu: 8, nv: 6 }); }
    // pescoço em U e crânio
    const h = at ? [[22, 27], [37, 17], [40, 20], [8, 42], [14, 38], [23, 30]][i] : cai ? [[22, 26], [12, 32], [2, 35], [-4, 35], [-4, 35]][i] : [24 + (est === 'parado' ? sen(t + 0.2) * 1 : 0) + (an ? sen(t * 2) * 1.2 : 0), 30 + (an ? sen(t) * 1.6 : 0)];
    c.tubo(C, [[0, 2, 13], [0, -1 + (h[0] - 24) * 0.25, 23 + (h[1] - 30) * 0.3], [0, h[0] * 0.5 + 2, 29 + (h[1] - 30) * 0.7], [0, h[0] - 1, h[1] - 2]], (v) => [6.8 - v * 2.4, 7.6 - v * 3], (u, v) => (v > 0.9 ? 'osso2' : v > 0.7 && Math.floor(v * 24) % 2 ? 'osso' : v > 0.7 ? 'pelo2' : u > 0.55 && u < 0.95 ? 'pelo2' : 'pelo'), { nv: 34, nu: 18, dorso: () => V(0, 0.5, -1), e1: 0 }); // no alto já é só vértebra
    for (let k = 0; k < 5; k++) c.lamina(C, [[0, 0 + k * 3, 24 + k * 1.2], [(k % 2 - 0.5) * 3, -6 + k * 3, 27 + k * 1.2], [(k % 2 - 0.5) * 4, -12 + k * 3.4, 26 + k * 1.2]], 2.6, 1.6, 'pelo2', { tipo: 'cabelo' }); // barba do pescoço
    const H = em(C, 0, h[0] + 1.5, h[1] + 1, at ? [0.1, -0.25, -0.1, 0.3, 0.2, 0.1][i] : cai ? 0.35 : 0.16, est === 'parado' ? [0, 0, 0.28, 0.28][i] : 0), ab = at ? [0, 0.2, 0.55, 0.6, 0.35, 0.1][i] : est === 'parado' && i === 1 ? 0.15 : 0.04;
    c.bola(H, 0, 1.4, -1, 6.4, 6, 8, 'osso', { nu: 22 }); c.tubo(H, [[0, 0.8, 2], [0, 0, 11], [0, -2.6, 20], [0, -5.6, 25.5]], (v) => [5.8 - v * 2.6 + (v > 0.8 ? 0.9 : 0), 4.8 - v * 1.9], (u, v) => (v > 0.76 && u > 0.05 && u < 0.45 && Math.abs(u - 0.25) > 0.05 ? 'buraco' : u > 0.6 && u < 0.9 ? 'osso2' : 'osso'), { nu: 24, nv: 18 });
    c.tubo(em(H, 0, -4, 2, ab), [[0, 0, 0], [0, -2.2, 9], [0, -4.4, 20]], (v) => [4.2 - v * 1.8, 1.9 - v * 0.5], (u, v) => (u > 0.08 && u < 0.42 ? 'buraco' : 'osso2'), { nu: 18, nv: 12 }); for (const s of LADOS) for (let k = 0; k < 4; k++) c.tubo(H, [[s * (3.7 - k * 0.3), -2.8 - k * 0.7, 8 + k * 3.6], [s * (3.7 - k * 0.3), -5.6 - k * 0.8, 8 + k * 3.6]], 1, 'dente', { nu: 6, nv: 4 });
    for (const s of LADOS) { c.tubo(H, [[s * 5.4, 4, 0], [s * 7.8, 5, 3.6], [s * 6, 3.8, 7.4]], 1.5, 'osso2', { nu: 8, dorso: () => V(0, 1, 0) }); c.tubo(H, [[s * 5.8, 2, -4], [s * 8, -4, -4.5], [s * 7.6 + (an ? sen(t) : 0), -9, -5]], 1.2, 'manta2', { nu: 8 }); c.bola(H, s * 7.6, -10, -5, 1.8, 2.6, 1.8, 'manta', { nu: 10, nv: 8 }); c.bola(H, s * 5.2, 1.4, 4, 1.7, 2.9, 2.9, 'buraco', { nu: 12, nv: 10, tipo: 'pele' }); c.olho(H, [s * 6.6, 1.4, 4.8], [s * 0.86, 0.05, 0.5], cai && i > 1 ? 'fechado' : 'aberto', s); }
    c.tubo(H, [[-6.4, 5, 2], [0, 7.4, 4], [6.4, 5, 2]], 1.4, 'manta', { dorso: () => V(0, 1, 0.4) }); c.bola(H, 0, 6.6, 6, 1.8, 1.8, 1.4, 'manta2', { nu: 10, nv: 8, tipo: 'metal' }); // testeira
    if (at && i > 1 && i < 5) for (const [k, z, r] of [[2, 29, 2.8], [2, 33, 1.9], [3, 28, 4], [3, 35, 3], [3, 40, 2], [4, 34, 2.2], [4, 41, 1.6]]) if (k === i) c.bola(H, Math.sin(z) * 1.6, -5 - (z - 22) * 0.35, z, r, r * 0.9, r * 1.3, 'cuspe', { nu: 12, nv: 8, tipo: 'metal' }); // cuspe
    const rb = est === 'parado' ? sen(t) * 3 : an ? sen(t) * 3 : 0; c.tubo(C, [[0, 3, -21], [rb * 0.4, -4, -26], [rb, -15, -26]], (v) => 1.7 - v * 0.4, 'pelo'); c.lamina(C, [[rb, -13, -26], [rb * 1.2, -19, -26.5], [rb * 1.4, -25, -26]], 2.8, 2, 'pelo2', { tipo: 'cabelo' });
    for (const s of LADOS) for (const f of [1, -1]) { // pernas compridas com joelho de osso; a da frente dá a patada
      const [dz, dy] = an ? pata(t + (s > 0 ? 0 : 0.5) + (f > 0 ? 0.12 : 0), 11, 8) : at ? (f > 0 ? [[0, 0], [4, 10], [12, s > 0 ? 34 : 22], [15, 0], [8, 0], [0, 0]][i] : [[0, 0], [2, 0], [-3, 0], [-2, 0], [0, 0], [0, 0]][i]) : cai ? [f * [0, 4, 8, 8, 8][i] + s * 2, 0] : [0, 0], x = s * 7.4, z0 = f > 0 ? 14 : -17, q = V(x, -2, z0).applyMatrix4(C), j = f > 0 ? 2 + dy * 0.4 : -3, jx = [x + s * 0.2, (q.y + 4 + dy) / 2 + 1, (q.z + z0 + dz) / 2 + j];
      c.tubo(null, [[x, q.y, q.z], jx, [x + s * 0.6, 4 + dy, z0 + dz]], (v) => (v < 0.45 ? 6 - v * 6.6 : 2.9), (u, v) => (v > 0.46 && v < 0.56 ? 'osso2' : v > 0.56 && s * f > 0 ? 'osso' : 'pelo'), { nv: 24, nu: 14 }); c.bola(null, ...jx, 3.6, 3.6, 3.6, 'osso2', { nu: 12, nv: 10 }); c.bola(null, x + s * 0.6, 2.6 + dy, z0 + dz + 1.6, 4.2, 2.8, 5, 'casco', { nu: 14, nv: 8, tipo: 'couro' });
    }
    c.raiz = cai ? tomba([0.15, 0.7, 1.35, 1.62, 1.57][i], 11, [0, 1, 0, 0, 0][i]) : mt(0, 0, at ? [0, -4, 0, 5, 3, 0][i] : 0);
  },
};

// ================================================================ Crocodilo de Areia: nada no chão, com o dorso de laje
const crocodilo = {
  id: 'crocodilo-de-areia', passo: 2.6, ritmo: [0.7, 1.6], sombra: 1.0, contorno: CONTORNO, telas: [-90, -90, 3, 3],
  cores: { couro: '#6f7052', couro2: '#565a48', pedra: '#a89c88', pedra2: '#82796e', barriga: '#d9cfa4', areia: '#cf9f5e', areia2: '#b58448', boca: '#c8606a', lingua: '#e89a94', dente: '#fff8e4', racha: '#4a4540', unha: '#33302c' },
  tintas: { e: '#1f1c18', i: '#f6b83c', b: '#fff8dc', c: '#33342a' }, olhos: { aberto: ['...ccc', '.ccccc', 'cciebi', 'iiieii', '.iiii.'], fechado: ['c....c', '.cccc.'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando', on = an ? sen(t) : 0, sai = at ? [-3, -1, 9, 12, 5, 1][i] : est === 'parado' ? sen(t) * 0.6 : an ? 1 : cai ? [2, 5, 4, 2, 1][i] : 0;
    const x0 = (z) => (an ? Math.sin((z / 70 + t) * TAU) * 5 * Math.min(1, Math.max(0, -z / 24)) : est === 'parado' ? Math.sin(z / 24 + 1) * 1.4 : 0), er = at ? [0.1, 0.14, -0.42, -0.1, 0.05, 0][i] : cai ? [-0.2, -0.3, -0.1, 0, 0][i] : 0;
    const C = mt(0, 3.4 + sai * 0.45, 4, er, 0, cai ? [0.1, 0.5, 1.2, 1.6, 1.55][i] : 0), corpo = [[x0(-34), 0, -34], [x0(-20), 2, -20], [x0(-4), 3, -4], [0, 2.4, 12], [0, 1, 22]], rc = (v) => [7 + Math.sin(Math.min(1, v * 1.02) * Math.PI) * 9, 6 + Math.sin(v * 3) * 4];
    c.tubo(C, corpo, rc, (u, v) => (u > 0.56 && u < 0.94 ? 'barriga' : Math.floor(v * 16) % 2 ? 'couro' : 'couro2'), { nu: 28, nv: 28, tipo: 'couro', e0: 0.1, e1: 0.2 });
    const laje = (M, p, n, a, b, h, gi, k) => { const X = V().crossVectors(n, V(0.05, 0.1, 1)).normalize(), Z = V().crossVectors(X, n).normalize(), co = Math.cos(gi), si = Math.sin(gi); c.m.grade(20, 9, (u, v, r) => { const q = u * TAU, w = 1 / Math.max(Math.abs(Math.cos(q)), Math.abs(Math.sin(q))) * 0.94, s = v < 0.5 ? v * 2 : 1, y = v < 0.5 ? h : h * (1 - (v - 0.5) * 2) - 1.5, x = Math.sin(q) * a * w * s * (v < 0.5 ? 0.84 : 0.84 + (v - 0.5) * 0.34), z = Math.cos(q) * b * w * s * (v < 0.5 ? 0.84 : 0.84 + (v - 0.5) * 0.34); r.copy(p).addScaledVector(X, x * co - z * si).addScaledVector(Z, x * si + z * co).addScaledVector(n, y).applyMatrix4(M); }, { mat: (u, v) => (v < 0.5 && Math.abs(Math.sin(u * TAU + k) * v * 2 - 0.2) < 0.06 ? 'racha' : k % 3 ? 'pedra' : 'pedra2'), tipo: 'pano', semente: k }); };
    naPele(corpo, rc, { linhas: 6, por: 3, ate: 0.9, v0: 0.14, v1: 0.86 }, (p, n, d, l, k, v) => { if (l % 2 && k === 2) return; laje(C, p, n, 5.4 - Math.abs(k - 1) * 0.6, 4.6, 3.2 + (k === 1 ? 1.8 : 0), (l * 0.7 + k) % 0.5 - 0.2, l * 3 + k); });
    // rabo com serra de pedra
    const rb = an ? on * 13 : est === 'parado' ? sen(t) * 4 : at ? [4, 9, -7, -12, -5, 0][i] : 5, rabo = [[x0(-32), 3.4, -29], [x0(-32) - rb * 0.3, 3, -41], [rb * 0.3, 2.6, -53], [rb, 2.4, -64]], rr = (v) => [7.4 - v * 6, 6 - v * 4.4]; c.tubo(null, rabo, rr, (u, v) => (Math.floor(v * 9) % 2 ? 'couro' : 'couro2'), { nv: 24, nu: 16, tipo: 'couro' });
    naPele(rabo, rr, { linhas: 6, por: 1, v1: 0.85 }, (p, n, d, l, k, v) => c.lamina(null, [mais(p, n, -1.5), mais(p, n, 3.4, d, 1), mais(p, n, 7.4 - v * 3, d, 2.6)], 3.4 - v * 1.2, 1.5, l % 2 ? 'pedra' : 'pedra2', { dorso: () => V(1, 0, 0) }));
    // cabeça
    const H = em(C, 0, 3 + sai * 0.25 + (at && i === 3 ? -4 : 0), 21, at ? [0, 0.1, -0.12, 0.34, 0.1, 0][i] : 0, est === 'parado' ? [0, 0, 0.14, 0.14][i] : -on * 0.08), ab = at ? [0.05, 0.25, 0.95, 0.2, 0.05, 0][i] : cai ? 0.2 : est === 'parado' ? [0.02, 0.05, 0.16, 0.08][i] : 0.05;
    const U = em(H, 0, 1, 2, -ab * 0.62), J = em(H, 0, -1, 2, ab * 0.5);
    c.bola(H, 0, 1, 0, 11, 7, 9.4, 'couro', { nu: 22, tipo: 'couro' }); c.tubo(U, [[0, 1, 0], [0, 0.6, 12], [0, 0, 23], [0, 0.6, 30]], (v) => [9.6 - v * 4.4 + (v > 0.84 ? 1.4 : 0), 4.4 - v * 1.6], (u, v) => (u > 0.54 && u < 0.96 ? 'boca' : Math.floor(v * 13) % 3 === 1 ? 'couro2' : 'couro'), { nu: 24, nv: 24, tipo: 'couro', e1: 0.16 }); c.tubo(J, [[0, -2, 0], [0, -2.6, 12], [0, -2, 28]], (v) => [8.8 - v * 4.2, 2.8 - v * 1], (u) => (u < 0.5 ? 'lingua' : 'barriga'), { nu: 22, nv: 16, tipo: 'couro', e1: 0.2 });
    for (const s of LADOS) { for (let k = 0; k < 6; k++) { const z = 6 + k * 4.2, x = s * (7.6 - k * 0.72 + (k === 5 ? 1.2 : 0)); c.tubo(U, [[x, -0.6, z], [x * 1.02, -5 + (k % 2), z + 0.3]], (v) => 1.4 * (1 - v) + 0.25, 'dente', { nu: 7, nv: 5 }); if (k < 5) c.tubo(J, [[x * 0.92, -1.4, z + 1.8], [x * 0.95, 2.4, z + 2]], (v) => 1.2 * (1 - v) + 0.25, 'dente', { nu: 7, nv: 5 }); }
      c.bola(U, s * 5.4, 5.2, 1.4, 4, 4, 4.4, 'couro2', { nu: 14, tipo: 'couro' }); c.olho(U, [s * 7, 6, 4.4], [s * 0.6, 0.25, 0.76], cai ? 'fechado' : 'aberto', s); c.bola(U, s * 2, 3, 29, 1.6, 1.3, 1.5, 'couro2', { nu: 8, nv: 6 }); }
    laje(U, V(0, 4.4, 7), V(0, 1, 0.1).normalize(), 4, 4.6, 2, 0.2, 5); laje(H, V(0, 7, -4), V(0, 1, -0.2).normalize(), 5.4, 4, 2.6, -0.1, 7);
    if (cai) for (const s of LADOS) for (const z of [10, -14]) { c.tubo(C, [[s * 10, -2, z], [s * 17, -7, z + 2], [s * 16, -13, z + 3]], (v) => 4.6 - v * 1.6, 'couro2', { tipo: 'couro' }); }
    else for (const s of LADOS) { const [dz, dy] = an ? pata(t + (s > 0 ? 0 : 0.5), 7, 5) : at ? [[0, 0], [2, 1], [9, 13], [10, 0], [4, 0], [0, 0]][i] : [0, 0]; c.tubo(null, [[s * 12, 5 + sai * 0.4, 13], [s * 20, 6 + dy, 15 + dz * 0.6], [s * 22, 1.6 + dy, 19 + dz]], (v) => 4.6 - v * 1.2, 'couro2', { tipo: 'couro' }); for (const k of [-1, 0, 1]) c.tubo(null, [[s * 22 + k * 1.6, 1.6 + dy, 20 + dz], [s * 22 + k * 3.4, 0.8 + dy, 25.5 + dz]], (v) => 1.6 - v, 'unha', { nu: 7, nv: 5 }); } // só as mãos saem da areia
    // areia revolvida em volta
    const N = 22, sob = cai ? 0.6 : 1; montes(c, Array.from({ length: N }, (_, k) => { const a = 0.5 + k / (N - 1) * (TAU - 1), z = -10 + Math.cos(a) * 37, lar = 17 * Math.sqrt(Math.max(0.05, 1 - ((z + 6) / 48) ** 2)), x = Math.sin(a) * (lar + 1) + x0(z) * 0.8, onda = an ? 1 + sen(t * 2 + k * 0.27) * 0.4 : at ? 1 + [0, 0.1, 0.7, 0.9, 0.4, 0][i] * (0.6 + 0.4 * Math.sin(k * 2.3)) : 1; return [x + Math.sin(k * 5.1) * 1.4, 0, z, 7.4 + (k * 7 % 4), (3.4 + (k * 5 % 4) * 0.8) * onda * sob, 9, k % 4 ? 'areia' : 'areia2']; }));
    if (at && (i === 2 || i === 3)) for (let k = 0; k < 12; k++) { const a = k * 2.4, r = 17 + (k % 4) * 3.4; c.bola(null, Math.sin(a) * r, 5 + ((k * 5) % 9) * (i === 2 ? 1.2 : 0.8), 8 + Math.cos(a) * r * 0.9, 2.2 - (k % 3) * 0.5, 2.2 - (k % 3) * 0.5, 2.2, 'areia', { nu: 8, nv: 6 }); }
    chao(c); if (at) c.raiz = mt(0, 0, [0, -3, 2, 7, 3, 0][i]);
  },
};

// ================================================================ Carrega-Pirâmide: o besouro que dormiu embaixo da obra
const carrega = {
  id: 'carrega-piramide', fpsAtaque: 7, passo: 4, ritmo: [0.45, 1.1], sombra: 1.9, contorno: 0.72, telas: [-117, -140, 3, 3], fundoOlho: 9, vivos: ['luz', 'ouro'], junta: 7,
  cores: { pedra: '#a58a68', pedra2: '#8b7157', pedra3: '#c4a77c', racha: '#4a3a3c', casca: '#4a4360', casca2: '#383249', brilho: '#6f668a', chifre: '#8f8478', chifre2: '#6d645e', junta: '#8c6a5c', ouro: ['#8a5a26', '#c9943c', '#dfb04e', '#edc562', '#f6d980', '#fff3c0'], areia2: '#b28548', luz: ['#1f7f86', '#36c0bc', '#5cdcd0', '#8cf0e0', '#c0fcf0', '#f8ffff'], areia: '#c79a5e' },
  tintas: { c: '#1c1826', e: '#0f3c44', i: '#4fe0d2', b: '#f0fffc', a: '#2a9ca0' }, olhos: { aberto: ['......ccc', '...cccccc', '.ccccciii', 'ccciibbia', 'aiiibbiia', '.aiieiia.', '..aaaaa..'], fechado: ['c.......c', '.ccccccc.'] },
  montar(c, est, i, t) {
    const cai = est === 'cai', at = est === 'ataque', an = est === 'andando', resp = est === 'parado' ? sen(t) * 1.2 : an ? Math.abs(sen(t * 1)) * 3 - 1 : 0, erg = at ? [0.08, -0.32, -0.58, 0.07, 0.04, 0][i] : cai ? [-0.12, 0.14, 0.05, 0, 0][i] : 0, arria = cai ? [0, 7, 17, 21, 20][i] : at ? [4, -6, -13, 10, 5, 0][i] : 0;
    const C = em(mt(0, 36 + resp - arria, -40), 0, 0, 0, erg).multiply(mt(0, 0, 40, 0, 0, an ? sen(t) * 0.045 : cai ? [0.05, -0.1, 0.06, 0.05, 0.05][i] : 0)), acesa = cai && i > 2 ? 'racha' : 'luz';
    // corpo por baixo
    c.bola(C, 0, -4, -4, 48, 20, 50, (u, v) => (v > 0.62 ? 'junta' : 'casca2'), { nu: 34, nv: 18, tipo: 'couro' });
    // borda de élitro que sobra embaixo da pedra
    c.m.grade(48, 10, (u, v, r) => { const q = u * TAU, R = 0.86 + v * 0.2, y = 8 - v * v * 9; r.set(Math.sin(q) * 50 * R, y, -4 + Math.cos(q) * 52 * R).applyMatrix4(C); }, { mat: (u, v) => (Math.abs(((u * 14) % 1) - 0.5) < 0.05 ? acesa : v > 0.8 ? 'ouro' : v < 0.35 ? 'brilho' : 'casca'), tipo: 'metal' });
    // a ponta da pirâmide: degraus tortos, frestas de luz e capa de ouro no alto
    const N = 7, P = em(C, 0, 6, -6, 0.05, 0.06, 0.035);
    for (let k = 0; k < N; k++) { const a = 80 - k * 10.6, h = 12.4, y = k * h, dx = Math.sin(k * 2.1) * 1.3, D = em(P, dx, y, -a / 2 + Math.cos(k * 1.7) * 1.2, 0, Math.sin(k * 3) * 0.02);
      c.caixa(D, a, h, a, (f, u, v) => { if (f === 'cima') return u < 0.05 || u > 0.95 || v < 0.05 || v > 0.95 ? 'pedra3' : 'pedra'; const blocos = Math.max(3, 8 - k), q = u * blocos + (k % 2) * 0.5, fr = Math.abs((q % 1) - 0.0), veio = Math.abs(u - (0.34 + 0.08 * Math.sin(k * 1.9) + 0.05 * Math.sin(v * 5 + k))) < 0.013 + 0.004 * (k % 3); if (veio && (f === 'frente' || f === 'esq' || f === 'dir' || k % 2)) return acesa; if (v > 0.93) return k % 3 === 1 ? acesa : 'racha'; if (v < 0.16) return 'pedra3'; return fr < 0.05 ? 'racha' : (Math.floor(q) * 7 + k * 3) % 4 === 0 ? 'pedra2' : 'pedra'; }, ['frente', 'tras', 'esq', 'dir', 'cima'], { nu: 44, nv: 14 }); }
    const T = em(P, 0, N * 12.4, 0), pp = 8.8; let parte; for (let f = 0; f < 4; f++) { const a0 = f * TAU / 4 + TAU / 8, a1 = a0 + TAU / 4; parte = c.m.grade(8, 10, (u, v, r) => { const w = pp * 1.414 * (1 - v); r.set((Math.sin(a0) + (Math.sin(a1) - Math.sin(a0)) * u) * w, v * 17, (Math.cos(a0) + (Math.cos(a1) - Math.cos(a0)) * u) * w).applyMatrix4(T); }, { mat: (u, v) => (v < 0.12 ? acesa : 'ouro'), tipo: 'metal', parte }); } // capa de ouro
    for (const [x, y, z, r] of [[30, 12.6, 24, 5], [-26, 25, 12, 4.4], [14, 37.4, 18, 3.6], [-34, 12.6, -20, 5]]) c.bola(P, x, y, z, r * 1.5, r * 0.5, r * 1.3, 'areia', { nu: 14, nv: 8 }); // areia velha nos degraus
    // cabeça e três chifres de pedra
    const H = em(C, 0, -3 + (at ? [-3, 2, 4, 2, 0, 0][i] : cai ? 3 : 0), 47, at ? [0.1, -0.1, 0.05, 0.12, 0.05, 0][i] - erg * 0.35 : 0.04 + (est === 'parado' ? sen(t + 0.2) * 0.04 : 0), est === 'parado' ? sen(t + 0.25) * 0.08 : an ? sen(t) * -0.05 : 0);
    c.bola(H, 0, 2, 0, 27, 18, 20, (u, v) => (v < 0.28 ? 'brilho' : 'casca'), { nu: 34, nv: 20, tipo: 'metal' }); c.bola(H, 0, 9, -6, 30, 13, 15, 'casca2', { nu: 30, tipo: 'metal' }); c.tubo(H, [[-17, -6, 13], [0, -7, 22], [17, -6, 13]], (v) => 5.4, 'junta', { nu: 14, nv: 16, tipo: 'couro', dorso: () => V(0, 1, 0) });
    const chifre = (pts, r) => c.tubo(H, pts, (v) => r * (1 - v * 0.8), (u, v) => (Math.abs(Math.sin(v * 15 + Math.sin(u * TAU) * 0.8)) < 0.13 ? acesa : Math.floor(v * 9) % 2 ? 'chifre' : 'chifre2'), { nu: 14, nv: 36, tipo: 'couro', e0: 0, e1: 0.06, dorso: () => V(0.2, 0.3, 1) });
    chifre([[0, 15, 6], [0, 21, 24], [0, 36, 38], [0, 54, 34]], 7.4); for (const s of LADOS) { chifre([[s * 23, 0, 2], [s * 41, 1, 16], [s * 43, 9, 36], [s * 29, 15, 50]], 7.4); for (const k of [0, 1]) c.tubo(H, [[s * (6 + k * 5), -9, 17 - k * 2], [s * (8 + k * 4), -14, 25 - k * 2], [s * (4 + k * 3), -16, 30 - k * 3]], (v) => 3.4 - v * 2.2, k ? 'junta' : 'chifre2', { nu: 10, tipo: 'couro' }); }
    c.tubo(H, [[-24, 13, 6], [0, 7, 20.5], [24, 13, 6]], (v) => [3.8, 3.4], 'chifre2', { nu: 12, nv: 20, tipo: 'couro', dorso: () => V(0, 1, 0.3) }); c.par(H, [12.4, 2.4, 17.6], [0.42, 0.1, 0.9], cai && i > 1 ? 'fechado' : 'aberto');
    for (const s of LADOS) for (let k = 0; k < 3; k++) { // seis patas de coluna
      const [dz, dy] = an ? pata(t + (k % 2 ? 0.5 : 0) + (s > 0 ? 0 : 0.5), 12, 10) : [0, 0], z = [32, -2, -36][k], b = V(s * 38, -4, z * 0.9).applyMatrix4(C), ar = at && k === 0 ? [0, 14, 34, 0, 0, 0][i] : at && k === 1 ? [0, 0, 9, 0, 0, 0][i] : 0, ab2 = cai ? [0, 6, 14, 17, 17][i] : at && i === 3 ? 6 : 0, x = s * (62 + ab2), zz = z * 1.28 + dz + (ar ? 6 : 0);
      c.tubo(null, [[b.x, b.y, b.z], [s * (60 + ab2 * 0.6), Math.max(16, b.y + 8 - arria * 0.2) + dy * 0.6 + ar * 0.3, zz * 0.9], [x, 5 + dy + ar, zz]], (v) => 12 - Math.sin(v * 3) * 2.6 - v * 2.6, (u, v) => (Math.abs(v - 0.52) < 0.02 ? acesa : v > 0.8 ? 'chifre2' : u > 0.05 && u < 0.4 ? 'brilho' : 'casca'), { nu: 18, nv: 26, tipo: 'metal' });
      espinho(c, null, V(s * (61 + ab2 * 0.6), Math.max(18, b.y + 11) + dy * 0.6 + ar * 0.3, zz * 0.9), V(s * 0.7, 0.8, 0).normalize(), 13, 5, 'chifre'); for (const q of [-1, 0, 1]) c.tubo(null, [[x + q * 5, 5 + dy + ar, zz + 3], [x + q * 7 + s * 2, 2 + dy + ar, zz + 15]], (v) => 4.6 * (1 - v) + 0.5, 'chifre', { nu: 9, nv: 8, tipo: 'couro', e0: 0 });
    }
    if (at && (i === 3 || i === 4)) montes(c, Array.from({ length: 21 }, (_, k) => { const a = -1.9 + k / 20 * 3.8, r = (i === 3 ? 74 : 84) + (k % 3) * 5; return [Math.sin(a) * r, i === 3 && Math.abs(a) > 0.75 ? 4 + (k % 4) * 2.6 : 1, 2 + Math.cos(a) * r * 0.92, 12 - (k % 3) * 1.6, ((i === 3 ? 13 : 6) - (k % 4) * 1.6) * (Math.abs(a) < 0.75 ? 0.55 : 1), 11, k % 4 ? 'areia' : 'areia2']; })); // poeira da pancada
    if (cai && i > 1) montes(c, Array.from({ length: 20 }, (_, k) => { const a = k / 20 * TAU; return [Math.sin(a) * 64, 0, -4 + Math.cos(a) * 60, 14, 5 + (k % 3), 13, k % 4 ? 'areia' : 'areia2']; }));
    chao(c); if (at) c.raiz = mt(0, 0, [0, -4, -2, 6, 3, 0][i]);
  },
};

export const AREIA = [pangolim, feneco, escorpiao, abutre, lagarto, hiena, jarro, gatoMumia, chacal, camelo, crocodilo, carrega];
