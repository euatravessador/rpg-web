// As 30 armas, peça por peça, em pixels lógicos. Empunhadura em 0,0; frente para a direita; y para baixo.
import { forma as F, tira, bola, girar, espelhar, curva } from './pintor.js';

const p = (f, m, relevo, extra) => ({ f: typeof f === 'string' ? F(f) : f, m, relevo, ...extra });
const enf = (f, m, relevo = 'chato', extra) => p(f, m, relevo, { linha: 0, ...extra }); // enfeite pintado em cima, sem contorno
const ret = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const par = (f, m, relevo, extra) => { const a = typeof f === 'string' ? F(f) : f; return [p(a, m, relevo, extra), p(espelhar(a), m, relevo, extra)]; };
const punho = (x0, x1, h, m, m2, n = 4) => [p(ret(x0, -h, x1, h), m), ...Array.from({ length: n }, (_, i) => { const x = x0 + (x1 - x0) * (i + 0.5) / n; return enf([[x - 0.9, -h], [x + 0.1, -h], [x + 0.9, h], [x - 0.1, h]], m2); })];
const folha = (x, y, a, c, m = 'folha', larg = 0.34) => p(girar(F(`M0 0Q${c * 0.4} ${-c * larg * 1.5} ${c} 0Q${c * 0.4} ${c * larg * 1.5} 0 0Z`), a, x, y), m, 'fio');
const seno = (t) => 0.5 + 0.5 * Math.sin(t * 6.2832);

// ---------- arco: braço de cima; o de baixo é o espelho. `k` = quanto a corda está puxada
const verga = (pts, k) => pts.map(([x, y]) => { const t = Math.abs(y) / Math.abs(pts[pts.length - 1][1]); return [x - k * 5 * t * t, y * (1 - 0.06 * k * t)]; });
function corda(ponta, k, seta) {
  const [x, y] = ponta, mx = x - 0.5 - k * 17, r = [];
  r.push(enf(tira([[x, y], [mx, 0]], 0.75, 2), 'corda'), enf(tira([[mx, 0], [x, -y]], 0.75, 2), 'corda'));
  if (k > 0) { const s = mx + 1; r.push(...flecha(seta).map((q) => ({ ...q, f: q.f.map(([a, b]) => [a + s, b]) }))); }
  return r;
}
export function flecha(g = 1) { // da corda para a frente, 34 px
  const pena = ['penaBr', 'panoVerm', 'penaEsc', 'folha', 'vento'][g - 1], ponta = ['ferro', 'ferro', 'aco', 'osso', 'ouro'][g - 1];
  return [p(ret(0, -0.6, 30, 0.6), 'madeira', 'chato'), p('M1 0L3 -2.8L9 -2.4L10.500 0L9 2.400L3 2.800Z', pena, 'fio'), p(g > 2 ? 'M28 0L27 -2.800L36 0L27 2.800Z' : 'M29 -1.800L35 0L29 1.800Z', ponta, 'fio')];
}

const lista = {
  // ================= ESPADAS =================
  'espada-de-treino': { nome: 'Espada de Treino', tipo: 'espada', degrau: 1, centro: [7, 0], partes: () => [
    p('M6 -2.800L30 -3.200Q36 -3 37 0Q36 3 31 3.100L22 2.900L20.500 1.900L19 2.900L6 2.800Z', 'madeira', 'redondo'),
    enf('M12 -0.800L25 -1.200L31 -0.300L25 -0.300L12 0Z', 'escura'), enf('M27 -3L28 -1.400L29 -3Z', 'escura'),
    p(ret(-6, -1.8, 7, 1.8), 'pano'), ...[-4, -1.2, 1.6, 4.2].map((x) => enf([[x, -1.8], [x + 0.9, -1.8], [x + 2, 1.8], [x + 1.1, 1.8]], 'couro')),
    p(ret(-8.5, -2.2, -5.5, 2.2), 'madeira', 'redondo', { tom: -0.08 }),
    p('M5 -8L8.200 -7.600L8.600 7.600L5.300 8Z', 'velha', 'redondo', { eixo: 1.57 }), p('M4.300 -2.600L9.200 -1L9.200 0.400L4.300 -1.200Z', 'corda'), p('M4.300 1.200L9.200 -0.600L9.200 1.200L4.300 2.800Z', 'corda')] },
  'lamina-de-ferro': { nome: 'Lâmina de Ferro', tipo: 'espada', degrau: 2, centro: [8, 0], partes: () => [
    p('M8 -3.400L40 -3.200L47.500 0L40 3.200L32 3.300L31 2.300L30 3.300L8 3.400Z', 'ferro', 'fio'), enf(ret(10, -0.7, 33, 0.7), 'acoEsc', 'chato', { tom: 0.05 }),
    ...punho(-6, 7, 1.9, 'couro', 'couroEsc'), p(bola(-8, 0, 2.8), 'ferro'), enf(bola(-8, 0, 0.9), 'acoEsc'),
    p('M6 -3L4 -9Q6.500 -11 8.500 -9L10.200 -3L10.200 3L8.500 9Q6.500 11 4 9L6 3Z', 'ferro', 'redondo', { tom: -0.06, eixo: 1.57 })] },
  'espada-do-ipe': { nome: 'Espada do Ipê', tipo: 'espada', degrau: 3, centro: [9, 0], partes: () => [
    p('M9 -2.800Q22 -2.600 32 -4.600Q42 -6.400 47 -4Q51 -2 54.500 0Q51 2 47 4Q42 6.400 32 4.600Q22 2.600 9 2.800Z', 'aco', 'fio'),
    enf(tira([[13, 0], [30, 0], [46, 0]], [1.6, 1.4, 0.8]), 'ouro'), ...[20, 27, 34, 41].flatMap((x) => [enf(tira([[x, 0], [x + 3, -2.4]], 0.9, 2), 'ouro'), enf(tira([[x + 1.5, 0], [x + 4.5, 2.4]], 0.9, 2), 'ouro')]),
    p(tira([[-7, 0.6], [-3, -0.5], [2, 0.5], [8, 0]], [3, 3.6, 3.2, 3.8]), 'escura'), enf(tira([[-4, 1.6], [0, -1.8]], 1), 'ouro'), enf(tira([[0, 1.8], [4, -1.8]], 1), 'ouro'),
    ...par(tira([[8, 0], [7.5, -5], [10, -9], [14.5, -11]], [3.4, 2.8, 2, 0.8]), 'escura'),
    folha(12.5, -10, -0.9, 5), folha(12.5, 10, 0.9, 5), folha(-7, 0, 3.6, 5.5), folha(-7, 0, 2.6, 5, 'folhaEsc'),
    ...[[8.5, -5.6, 2.5], [8.500, 5.6, 2.5], [9.5, 0, 3.5]].flatMap(([x, y, r]) => [...Array.from({ length: 5 }, (_, i) => { const a = i * 1.2566 - 0.3; return p(bola(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.62), 'ipe'); }), enf(bola(x, y, r * 0.34), 'ambar', 'chato', { tom: -0.25 })])] },
  'corta-nevoa': { nome: 'Corta-Névoa', tipo: 'espada', degrau: 4, centro: [9, 0], partes: () => [
    p('M9 -3.600L22 -4L24.500 -7.500L27 -4.300L36 -4.800L39.500 -8.500L41.500 -5.200L50 -5.800Q58 -6 65 -9.500Q61 -0.500 50 2.600Q30 5.400 9 3.600Z', 'acoAzul', 'fio'),
    enf('M13 -1.200Q34 -1.600 52 -3.200Q36 1 13 1Z', 'safira', 'chato', { tom: 0.12 }), ...[18, 26, 34, 42].map((x) => enf(bola(x, -0.4 - (x - 18) * 0.05, 0.9), 'espuma')),
    ...punho(-7, 7, 2, 'couroAzul', 'prata', 4), p('M-7 -2.200L-10 -3.200L-14 0L-10 3.200L-7 2.200Z', 'prata', 'fio'), enf(bola(-10, 0, 1.3), 'safira'),
    p('M7 -3Q4 -8 8.500 -14.500Q8.500 -9 12.500 -5.500L14.500 0L12.500 5.500Q8.500 9 5 12.500Q3 8 7 3Z', 'prata', 'redondo', { tom: -0.04 }), p(bola(9.3, 0, 2.7), 'safira')],
    ef: (g, t) => { for (let i = 0; i < 4; i++) { const f = (t + i / 4) % 1, x = 60 - f * 46, y = -8 - i % 2 * 2 + Math.sin(f * 9 + i) * 1.8; g.risco([[x, y], [x + 4, y - 0.8], [x + 8, y]], '#e4f2f8', (k) => 0.75 * Math.sin(k * 3.14) * Math.sin(f * 3.14)); } } },
  'aurora-partida': { nome: 'Aurora Partida', tipo: 'espada', degrau: 5, centro: [11, 0], partes: () => [
    p('M10 -3L66 -3L72 0L66 3L10 3Z', 'aurora', 'chato'),
    p('M10 -7.500L20 -6.400L46 -7.400L52 -9.400L55 -7.200L63 -6.400L74 -1.200L62 -1.800L57 -1L50 -2.400L43 -1.200L36 -2.400L28 -1.200L20 -2.400L10 -1.600Z', 'prata', 'fio'),
    p('M10 7.500L20 6.400L42 7.400L48 9.400L51 7.200L58 6.200L66 2L57 1.200L50 2.200L43 1L36 2.200L28 1L20 2.200L10 1.600Z', 'prata', 'fio', { tom: -0.05 }),
    enf(tira([[17, -4.6], [30, -4.4], [44, -5]], 0.9, 3), 'ouro'), enf(tira([[17, 4.6], [30, 4.4], [42, 5]], 0.9, 3), 'ouro'),
    ...punho(-8, 8, 2.2, 'couroAzul', 'ouro', 5), p('M-7 -2.500L-9 -4.500L-13 -3L-15 0L-13 3L-9 4.500L-7 2.500Z', 'ouro', 'redondo'), p(bola(-11, 0, 1.8), 'esmeralda'),
    ...par('M8 -3Q3 -8 4 -13Q8 -11.500 9.500 -9.500Q8 -14 11 -18.500Q13 -14 14 -10.500Q15 -13 19 -14.500Q19 -7 14 -2Z', 'ouro', 'redondo'),
    ...par(tira([[9, -5], [10, -10], [11, -14]], [1.2, 0.9, 0.6]), 'cobre', 'chato', { linha: 0, tom: -0.1 }),
    p('M5 0L10.500 -5L16 0L10.500 5Z', 'ouro', 'fio'), p(bola(10.5, 0, 3.1), 'esmeralda')],
    ef: (g, t) => { const cor = ['#7ef0c0', '#8fe0f0', '#b8a4f4', '#f4a4d8', '#fff0c0']; // luz correndo na fenda
      for (let x = 17; x < 66; x += 0.67) { const v = (x / 50 + 2 - t) % 1, i = Math.floor(v * 5), a = x > 60 ? 0.6 : 0.95; for (let y = -1; y <= 1; y += 0.67) if (Math.abs(y) < 0.4 || Math.sin(x * 0.45 + 0.8) * Math.sign(y) > 0) g(x, y, cor[i], a); }
      for (let i = 0; i < 6; i++) { const f = (t + i * 0.37) % 1, x = 24 + i * 8.5, y = (i % 2 ? 1 : -1) * (6 + f * 9); g(x, y, cor[i % 5], Math.sin(f * 3.14), 1.6); }
      const s = seno(t); g.brilho(68, -2.5, '#c8fff0', s); g.brilho(11.5, -16, '#fff2c0', 1 - s); } },

  // ================= CAJADOS =================
  'galho-torto': { nome: 'Galho Torto', tipo: 'cajado', degrau: 1, centro: [36, 0], partes: () => [
    p(tira([[14, 1], [19, 5], [25, 7]], [2.8, 2, 0.8]), 'velha'), p(tira([[-29, 1.5], [-18, -1], [-6, 1], [6, 0], [16, -1.5], [27, 1.5], [33, -2], [37, -7]], [2, 3.4, 3, 3.6, 3.4, 4, 3.4, 1.4]), 'velha'),
    p(tira([[29, 0.5], [35, 2.5], [40, 1]], [3, 2.2, 0.8]), 'velha'), enf(bola(-13, -0.4, 1.3), 'escura'), enf(bola(18, -0.8, 1.4), 'escura'), folha(24, 7, 0.4, 6.5), folha(22, 6, 1.7, 5, 'folhaEsc'), p(ret(-4, -2.2, 4, 2.2), 'pano'), ...[-3, 0, 3].map((x) => enf([[x - 0.6, -2.2], [x + 0.2, -2.2], [x + 0.8, 2.2], [x, 2.2]], 'couro'))] },
  'bastao-de-ambar': { nome: 'Bastão de Âmbar', tipo: 'cajado', degrau: 2, centro: [40, 0], partes: () => [
    p(ret(-33, -1.6, 34, 1.6), 'madeira'), p('M-36 -1.200L-31 -2.300L-28 -2.200L-28 2.200L-31 2.300L-36 1.200Z', 'latao'), ...punho(-5, 5, 2.2, 'couro', 'couroEsc'),
    p(ret(14, -2.2, 16.5, 2.2), 'latao'), p(bola(40, 0, 5.6, 4.6), 'ambar'), enf(bola(41.5, 1.4, 0.8), 'escura'),
    ...par(tira([[30, -1.5], [35, -5.6], [41, -6.2], [45.5, -3]], [3, 2.8, 2.2, 0.8]), 'madeira'), p('M28 -2.600L33 -3L34 0L33 3L28 2.600Z', 'latao')] },
  'cajado-da-mare': { nome: 'Cajado da Maré', tipo: 'cajado', degrau: 3, centro: [40, -2], partes: () => [
    p(tira([[-38, 0.5], [-20, -0.8], [0, 0.4], [18, -0.6], [31, 0]], [2.2, 3.2, 3, 3.4, 4]), 'deriva'), p('M-41 0L-37 -2.500L-33 -2L-33 2L-37 2.500Z', 'mare', 'fio'),
    enf(tira([[-28, -1.5], [-22, 1.5], [-16, -1.5], [-10, 1.5]], 1, 5), 'mare'), enf(tira([[10, -1.5], [16, 1.5], [22, -1.5], [27, 1.5]], 1, 5), 'mare'), ...punho(-5, 5, 2.1, 'couroAzul', 'espuma', 4),
    p('M27 -2Q31 -12 41 -13Q53 -13 54 -3Q54 5 47 6.500Q41 7 39.500 2Q40 -2 44 -2Q46.500 -1.500 46 1Q50 -1 48.500 -5Q46 -9 40 -7.500Q34 -5 34 3Q32 7 29 5Z', 'mare', 'redondo'),
    enf(tira([[31, -3], [35, -9], [42, -11], [49, -9], [52, -3]], [0.8, 1.4, 1.4, 1.4, 0.6]), 'espuma'),
    ...[[37, -13.6, 1.8], [43, -14.6, 1.6], [48.5, -13, 1.8], [53, -9, 1.7]].map(([x, y, r]) => p(bola(x, y, r), 'espuma')), p(bola(42.6, 0.4, 3), 'perola'),
    p('M25 -3L29 -4.500L32 0L29 4.500L25 3Z', 'prata', 'redondo'), p('M29 4L25 10L29 9.500L31 12L33 9L36.500 9L33 3Z', 'flor', 'fio', { tom: 0.08 })],
    ef: (g, t) => { for (let i = 0; i < 3; i++) { const f = (t + i / 3) % 1; g(50 + i * 2 + f * 3, -13 + f * f * 16 - f * 5, '#bfeaf0', 0.9 - f * 0.7, 1.6); } } },
  'vara-do-trovao': { nome: 'Vara do Trovão', tipo: 'cajado', degrau: 4, centro: [44, 0], partes: () => [
    p(ret(-38, -1.8, 34, 1.8), 'noite'), p('M-45 0L-38 -3L-34 -2.400L-34 2.400L-38 3Z', 'latao', 'fio'), ...[-27, -22, -17, 12, 17, 22].map((x) => p(ret(x, -2.5, x + 2.2, 2.5), 'latao')), ...punho(-6, 6, 2.3, 'couroEsc', 'latao', 5),
    p('M31 -3L35 -12.500L40.500 -9.500L45 -16.500L55 -14L48 -11.500L44.500 -4.800L39 -6.500L37.500 -2.500Z', 'ouro', 'fio'), p('M31 3L35 11.500L40.500 9L44 15.500L53 13.500L47 11L44.500 4.800L39 6.300L37.500 2.500Z', 'ouro', 'fio', { tom: -0.06 }),
    p('M41 0L46 -3.200L55 0L46 3.200Z', 'topazio', 'fio', { tom: 0.05 }), p('M28 -3L33 -4.500L41 -2.500L41 2.500L33 4.500L28 3Z', 'azulNoite', 'redondo'), p(bola(34, 0, 1.8), 'topazio')],
    ef: (g, t) => { const q = Math.floor(t * 12), r = (i) => ((Math.sin((q * 7 + i) * 91.7) * 999) % 1) * 2.2; if (q % 4 < 2) g.raio([[47, -8], [48 + r(1), -4.5], [46 + r(2), -1], [49 + r(3), 3.5], [46, 7]], q % 2 ? '#fffbd0' : '#ffe680', 0.95);
      if (q % 6 < 2) g.raio([[44, -15], [47 + r(4), -17], [50, -15 + r(5)]], '#fff6b0', 0.9); if (q % 5 === 3) g.raio([[42, 14], [45, 16 + r(6)], [48, 14]], '#fff6b0', 0.9); } },
  'olho-da-tormenta': { nome: 'Olho da Tormenta', tipo: 'cajado', degrau: 5, centro: [43, 0], partes: () => [
    p(tira([[-40, 0], [-20, 0], [0, 0], [28, 0]], [2.6, 3.4, 3.6, 4]), 'azulNoite'), enf(tira([[-34, -1.6], [-28, 1.6], [-22, -1.6], [-16, 1.6], [-10, -1.6]], 1, 5), 'ouro'), enf(tira([[9, -1.6], [14, 1.6], [19, -1.6], [24, 1.6]], 1, 5), 'ouro'),
    p('M-46 0L-41 -4L-38 -2L-33 -3L-33 3L-38 2L-41 4Z', 'ouro', 'fio'), ...punho(-6, 6, 2.4, 'couroAzul', 'prata', 5), p(ret(-8.5, -2.9, -6, 2.9), 'ouro'), p(ret(6, -2.9, 8.5, 2.9), 'ouro'),
    p('M29 -4Q33 -17 47 -17.500Q57 -17 62 -8Q54 -13 46 -12Q37 -11 34.500 -2Z', 'prata', 'redondo'), p('M29 4Q32 15 42 17Q50 18.500 57 13Q49 14.500 43 12Q36 9 34.500 2Z', 'prata', 'redondo', { tom: -0.05 }),
    ...[[39, -16, -2.2, 6], [47, -17, -1.7, 6.5], [55, -14, -1.1, 6]].map(([x, y, a, c]) => folha(x, y, a, c, 'ouro', 0.25)), ...[[36, 13, 2.3, 5], [44, 16.5, 1.7, 6]].map(([x, y, a, c]) => folha(x, y, a, c, 'ouro', 0.25)),
    p(bola(45, 0, 9.4), 'ouro'), p(bola(45, 0, 7.8), 'tormenta'), p('M24 -3L29 -6L35 -3.500L37.500 0L35 3.500L29 6L24 3Z', 'ouro', 'redondo'), p(bola(30.5, 0, 2.2), 'safira')],
    ef: (g, t) => { // nuvem girando em volta do olho
      for (let b = 0; b < 3; b++) for (let i = 0; i < 22; i++) { const f = i / 22, a = b * 2.094 + t * 2.094 + f * 2.5, r = 7 - f * 5; for (let e = -1; e <= 1; e++) if (Math.abs(e) < 1.5 - f) g(45 + Math.cos(a) * (r + e * 0.7), Math.sin(a) * (r + e * 0.7), e < 0 ? '#b9c9ee' : '#f3f8ff', 0.92 - f * 0.3); }
      g(45, 0, '#33407a', 1, 3); g(44.5, -0.6, '#ffffff', 1);
      for (let i = 0; i < 3; i++) { const a = -t * 2.094 + i * 2.094; g.risco(Array.from({ length: 7 }, (_, k) => [45 + Math.cos(a + k * 0.09) * 15, Math.sin(a + k * 0.09) * 13]), '#dbe6fb', (k) => 0.85 * Math.sin(k * 3.14)); }
      const q = Math.floor(t * 12); if (q === 3 || q === 4) g.raio([[52, 5], [55, 7], [54, 9], [58, 12]], '#fff3a0', 1); if (q === 8) g.raio([[52, -5], [56, -6], [55, -9], [59, -10]], '#fff3a0', 1); } },

  // ================= PISTOLAS =================
  'garrucha-velha': { nome: 'Garrucha Velha', tipo: 'pistola', degrau: 1, centro: [3, -4], partes: () => [
    p('M-3 -5L4 -4.500L3 -1Q0.500 1 0 6.500L-5.500 6Q-5.500 0 -3 -5Z', 'velha', 'redondo', { eixo: 1.8 }), p(ret(2, -6.8, 16, -2.6), 'ferrugem'), p(ret(14, -7.3, 16.6, -2.1), 'ferrugem', 'redondo', { tom: -0.08 }),
    p('M0 -4L13 -3.200L12 -1.200L2 -0.800Z', 'velha'), p(ret(6.5, -7.2, 9, -0.6), 'corda'), p(tira([[-1, -5], [-3, -8.5], [-5, -8.5]], [2.4, 2, 1.4]), 'ferrugem'), p(tira([[2, -1], [4, 1.6], [6, -0.8]], 0.9), 'ferrugem')] },
  'pederneira-de-latao': { nome: 'Pederneira de Latão', tipo: 'pistola', degrau: 2, centro: [2, -4.5], partes: () => [
    p('M-4 -6L5 -5L4 -1Q0 1 -1 6L-7 5.500Q-7 -1 -4 -6Z', 'escura', 'redondo', { eixo: 1.8 }), p('M-8 4.500L-0.500 5L-1 8.500Q-4.500 9.500 -8.500 8Z', 'latao'), p(ret(3, -7.6, 20, -3.2), 'latao'), p('M18 -8.400L22 -8.800L22 -2L18 -2.400Z', 'latao', 'redondo'),
    p('M1 -4.200L16 -3.600L14 -1.200L3 -0.800Z', 'escura'), p(ret(9.5, -8, 11.5, -1), 'latao', 'redondo', { tom: -0.12 }), p('M-3 -6.500L5 -6.500L4 -2.500L-2 -3Z', 'ferro', 'chato'), p(tira([[-1, -6], [-3.5, -10], [0.5, -11]], [2.4, 2, 1.8]), 'ferro'), enf(bola(1.2, -10.6, 0.9), 'osso'), p(tira([[1.5, -1], [3.5, 2.2], [6.5, -0.8]], 1), 'latao')] },
  'canela-seca': { nome: 'Canela-Seca', tipo: 'pistola', degrau: 3, centro: [1, -5], partes: () => [ // cano magro e comprido, coronha de osso
    p(tira([[1, -4], [-3.5, -1], [-6, 4], [-6.5, 7]], [4.6, 3.8, 3.2, 3.6]), 'osso'), p(bola(-8.3, 8.4, 2), 'osso'), p(bola(-4.8, 9, 2.1), 'osso'), enf(tira([[-3, -2.5], [-5.5, 2]], 0.8), 'couro'), p(tira([[-7.8, 3.6], [-3.6, 4.6]], 1.8, 2), 'couroVerm'),
    p(ret(2, -7, 27, -3.8), 'acoEsc', 'chato'), enf(ret(3, -6.3, 26, -5.6), 'aco'), p('M0 -4.200L17 -4L15 -2.200L3 -1.600Z', 'osso'), p(bola(27, -5.4, 2.1, 2.6), 'osso'), p('M27 -7L29.500 -7.300L29.500 -3.500L27 -3.800Z', 'acoEsc'),
    ...[9, 13].map((x) => p(ret(x, -7.6, x + 1.6, -1.8), 'couroVerm')), p('M-2 -7.500L5 -7.200L4.500 -3L-1 -3Z', 'aco', 'chato'), enf(bola(1.5, -5.2, 1), 'rubi'), p(tira([[-1, -6.5], [-4.5, -9.5], [-3, -12.5]], [2.6, 2.2, 1]), 'aco'), p(tira([[1.5, -1.6], [3.5, 2.4], [7, -1.6]], 1), 'aco'),
    p(tira([[-4, 5], [-1, 8], [-1.5, 11]], [1.4, 1.6, 0.8]), 'couroVerm')] },
  dragonete: { nome: 'Dragonete', tipo: 'pistola', degrau: 4, centro: [27, -8], partes: () => [ // a boca do cano é a boca do bicho; o rabo é a coronha
    p(tira([[3, -5], [-3, -2], [-6, 3], [-4, 8], [1, 8.5], [2, 5.5]], [6, 5.6, 4.6, 3.4, 2.4, 0.9]), 'escamaBr', 'redondo', { eixo: 1.9 }), p(ret(2, -8.8, 21, -2.6), 'escamaBr'), p('M3 -3.600L20 -3.600L19 -1.200L6 -1Z', 'latao', 'redondo'),
    ...[-1, 5, 11, 17].map((x, i) => p([[x, -8.2], [x + 1, -12.5 + (i === 0 ? 1.5 : 0)], [x + 4.6, -8.4]], 'latao', 'fio')),
    p('M19 -3.400L25 -4L31 -3L34 -4L33 -0.500Q27 1.500 20 0Z', 'escamaBr', 'redondo', { tom: -0.06 }), p('M22 -7L33 -7L33 -3.500L22 -3Z', 'escuro', 'chato'),
    p('M18 -9.500L23 -12.500L28 -11.500L33 -11L35 -8.500L34 -6.500L28 -6.800L24 -5L18 -3Z', 'escamaBr', 'redondo', { tom: 0.05 }), p(tira([[23, -11], [18, -14.5], [13, -14.5]], [3, 2.2, 0.8]), 'latao'), p(tira([[21, -4.5], [17.500, -1], [14, 1.5]], [2.4, 1.8, 0.7]), 'latao'),
    ...[27, 30, 33].map((x) => p([[x - 0.9, -6.9], [x + 0.9, -6.9], [x, -4.6]], 'osso', 'chato', { linha: 0 })), enf([[25.5, -9.6], [28.5, -9], [26, -8]], 'topazio', 'chato', { tom: 0.2 }), enf(bola(33.2, -9.2, 0.6), 'escuro'), p(tira([[3, -1], [5, 2.6], [9, -1]], 1.1), 'latao'), p(ret(0, -9.4, 3, -2.2), 'latao')],
    ef: (g, t) => { for (let i = 0; i < 3; i++) { const f = (t + i / 3) % 1; g(33 + f * 5, -5 - f * 5 + Math.sin(f * 6 + i) * 0.8, f < 0.35 ? '#ffd27a' : '#d8d0cc', 0.85 * (1 - f), 1.8); } g(26.6, -9, '#fff6c0', seno(t)); } },
  'estrondo-real': { nome: 'Estrondo Real', tipo: 'pistola', degrau: 5, centro: [3, -6], partes: () => [
    p('M-5 -8L6 -7L4 -1.500Q0 1 -1 7L-8.500 6.500Q-8.500 -2 -5 -8Z', 'escura', 'redondo', { eixo: 1.8 }), enf(tira([[-3, -4], [-5.5, 1], [-5, 5]], [1, 1.3, 0.7]), 'ouro'), p('M-9.500 5.500L0 6L0 9Q-4.500 12.500 -10 9Z', 'ouro'), p(bola(-4.8, 8.6, 1.7), 'rubi'),
    p('M4 -11.500L24 -10.500Q29 -10.500 34 -15L34 2Q29 -2 24 -2.500L4 -2Z', 'laca'), enf(tira([[13, -6.5], [17, -9], [21, -6.5], [25, -4.5], [28, -7]], [0.8, 1.1, 1.1, 1, 0.6]), 'ouro'), enf(tira([[13, -6.5], [17, -4], [21, -6.500]], 0.8), 'ouro'),
    p('M31.500 -15L34 -18.500L36 -15.500L38.500 -13L36.500 -9.500L39 -6.500L36.500 -3.500L38.500 0L36 2.500L34 5.500L31.500 2Z', 'ouro', 'redondo'), p(bola(35, -6.5, 1.6, 6), 'escuro', 'chato', { tom: -0.3 }),
    p('M2 -4L22 -3.400L20 0L5 0Z', 'escura'), p(ret(10, -12, 12.6, 0.4), 'ouro'), p(ret(22.500, -11.6, 25, 0), 'ouro'),
    p('M-4 -9.500L8 -10L7 -3L-2 -3Z', 'ouro', 'chato'), p(bola(3, -6.4, 2.6), 'rubi'), p(tira([[-1, -9], [-5, -13], [-1, -16], [2, -14]], [3.2, 2.8, 2.2, 1.2]), 'ouro'), p('M4 -10L6.500 -14.500L8.500 -10Z', 'aco', 'fio'), p(tira([[2, -1], [4.5, 3.6], [9, 0]], [1.2, 1.4, 1.2]), 'ouro'),
    ...[15, 19].map((x) => p([[x - 1.6, -10.8], [x, -14], [x + 1.6, -10.8]], 'ouro', 'fio'))],
    ef: (g, t) => { const q = Math.floor(t * 12); // faísca na pedra e centelhas saindo da boca
      if (q % 6 < 3) { const k = q % 6; for (let i = 0; i < 5; i++) { const a = -2.7 + i * 0.55; g(4.5 + Math.cos(a) * (2 + k * 1.7), -14.5 + Math.sin(a) * (2 + k * 1.5), k < 2 ? '#fff4b8' : '#ffb45a', 1 - k * 0.2, k < 1 ? 1.8 : 1); } g(4.5, -14.8, '#ffffff', 1 - k * 0.3, 2.2); }
      for (let i = 0; i < 4; i++) { const f = (t + i * 0.27) % 1; g(37 + f * 6, -6 + Math.sin(i * 2.4) * (3 + f * 4), f < 0.5 ? '#ffe28a' : '#ff9e58', 1 - f, 1.5); } g.brilho(35, -17, '#fff0b0', seno(t)); } },

  // ================= ARCOS (em pé) =================
  'arco-de-bambu': { nome: 'Arco de Bambu', tipo: 'arco', degrau: 1, centro: [0, 0], partes: (k) => { const b = verga([[0, 0], [-0.8, -9], [-4, -19], [-10.5, -29]], k);
    return [...corda([b[3][0] + 0.8, b[3][1] + 1.5], k, 1), ...par(tira(b, [3.4, 3.2, 2.8, 2]), 'bambu'), ...[7.5, 15, 22].flatMap((y) => { const c = curva(b, 10), q = c.reduce((a, e) => (Math.abs(-e[1] - y) < Math.abs(-a[1] - y) ? e : a)), an = -y * 0.022; return par(girar(ret(-2.2, -0.7, 2.2, 0.7), an, q[0], q[1]), 'bambu', 'chato', { tom: -0.15 }); }),
      p(ret(-2.2, -4.5, 2.2, 4.5), 'pano'), ...[-3, 0, 3].map((y) => enf([[-2.2, y], [2.2, y - 1.2], [2.2, y - 0.4], [-2.2, y + 0.8]], 'couro'))]; } },
  'arco-de-caca': { nome: 'Arco de Caça', tipo: 'arco', degrau: 2, centro: [0, 0], partes: (k) => { const b = verga([[0, 0], [2, -8], [-0.5, -17], [-8, -26], [-10, -30], [-6.5, -33.5]], k);
    return [...corda([b[4][0], b[4][1]], k, 2), ...par(tira(b, [4, 4.4, 3.8, 3, 2.6, 1.6]), 'escura'), ...par(tira(b.slice(1, 4).map(([x, y]) => [x + 0.5, y]), [0.8, 1.1, 0.6]), 'madeira', 'chato', { linha: 0, tom: 0.12 }), ...par(girar(ret(-2, -0.9, 2, 0.9), -0.6, b[3][0], b[3][1]), 'panoVerm'),
      p('M-2.500 -5.500L2.800 -5.500Q1.500 0 2.800 5.500L-2.500 5.500Z', 'couro'), ...[-3.6, 0, 3.6].map((y) => enf(ret(-2.4, y - 0.4, 2.2, y + 0.4), 'couroEsc'))]; } },
  'asa-de-gaviao': { nome: 'Asa de Gavião', tipo: 'arco', degrau: 3, centro: [1, 0], partes: (k) => { const b = verga([[0, 0], [3, -8], [2, -17], [-4, -27], [-10, -34], [-9, -37.5]], k), c = curva(b, 6);
    const fila = (l) => l.map(([i, c1, a, m]) => folha(c[i][0], c[i][1], a, c1, m, m === 'pena' ? 0.27 : 0.36)), penas = fila([[27, 9, -1.5, 'pena'], [24, 12, -1.3, 'pena'], [21, 15, -1.12, 'pena'], [18, 16.5, -0.95, 'pena'], [15, 16, -0.78, 'pena'], [12, 14, -0.6, 'pena'], [9, 11, -0.4, 'pena']]), curtas = fila([[25, 6, -1.4, 'penaEsc'], [21, 7.5, -1.15, 'penaEsc'], [17, 8.5, -0.9, 'penaEsc'], [13, 8.5, -0.65, 'penaEsc'], [9, 7, -0.4, 'penaEsc']]);
    const duas = (l) => l.flatMap((q) => [q, { ...q, f: espelhar(q.f) }]), barra = (q) => { const o = q.f[8], a = q.f[0]; return par(tira([0.68, 0.8].map((v) => [a[0] + (o[0] - a[0]) * v, a[1] + (o[1] - a[1]) * v]), 2, 2), 'mancha', 'chato', { linha: 0 }); };
    return [...corda([b[4][0], b[4][1]], k, 3), ...penas.flatMap((q) => [...duas([q]), ...barra(q)]), ...duas(curtas),
      ...par(tira(b, [4.2, 4.6, 4.2, 3.4, 2.6, 1.2]), 'escura'), ...par(tira(b.slice(1, 5), [1, 1, 1, 0.6]), 'latao', 'chato', { linha: 0 }),
      p('M-2.600 -5.500L3.400 -6L4.500 0L3.400 6L-2.600 5.500Z', 'couro'), ...[-3.5, 3.5].map((y) => enf(ret(-2.4, y - 0.5, 3.4, y + 0.5), 'latao')), p('M2 -3.500Q8 -4 9.500 1Q6.500 0.500 5.500 3L2 3.500Z', 'latao', 'redondo'), enf(bola(5, -1.2, 0.8), 'escuro')]; } },
  'arco-do-cipo': { nome: 'Arco do Cipó', tipo: 'arco', degrau: 4, centro: [1, 0], partes: (k) => { const b = verga([[0, 0], [3.5, -9], [2, -19], [-5, -29], [-11, -36], [-8, -41], [-4, -39]], k), c = curva(b, 6), n = c.length;
    const torce = (s) => c.map(([x, y], i) => [x + Math.sin(i * 0.62) * s * 2.3 * (1 - i / n * 0.6), y]), em = (i) => c[i];
    return [...corda([b[4][0], b[4][1]], k, 4), ...par(tira(torce(1), [3.4, 3.2, 2.6, 1.4], 1), 'cipo2'), ...par(tira(torce(-1), [3.2, 3, 2.4, 1], 1), 'cipo'),
      ...[[7, 0.2, 7.5], [12, -0.6, 8.5], [17, -0.2, 7.5], [22, -1, 7], [27, -0.9, 5.5]].flatMap(([i, a, l], q) => par(folha(em(i)[0] + 1.5, em(i)[1], a, l).f, q % 2 ? 'folhaEsc' : 'folha', 'fio')), ...[[10, 3.4, 5.5], [19, 3.6, 5]].flatMap(([i, a, l]) => par(folha(em(i)[0] - 1, em(i)[1], a, l).f, 'folha', 'fio')),
      ...[14, 24].flatMap((i) => [em(i), [em(i)[0], -em(i)[1]]]).flatMap(([x, y]) => [...Array.from({ length: 5 }, (_, j) => p(bola(x + 1 + Math.cos(j * 1.257) * 1.7, y + Math.sin(j * 1.257) * 1.7, 1.4), 'flor')), enf(bola(x + 1, y, 0.9), 'topazio')]),
      p(tira([[0.4, -6.5], [1, 0], [0.4, 6.5]], [5, 5.6, 5]), 'cipo2', 'redondo', { eixo: 1.57 }), ...[-4.5, -1.5, 1.5, 4.5].map((y) => p([[-2.4, y + 0.8], [3.8, y - 1.6], [3.8, y - 0.2], [-2.4, y + 2.2]], 'cipo', 'redondo'))]; },
    ef: (g, t) => { for (let i = 0; i < 4; i++) { const f = (t + i / 4) % 1; g(6 + i * 2 + Math.sin(f * 6.28 + i) * 2.5, -22 + i * 13 + f * 10, i % 2 ? '#f6e08a' : '#d8f0a8', Math.sin(f * 3.14), 1.5); } } },
  'voz-do-vento': { nome: 'Voz do Vento', tipo: 'arco', degrau: 5, centro: [2, 0], partes: (k) => { const b = verga([[0, 0], [5, -8], [5, -19], [-3, -31], [-12, -38], [-14, -43.5], [-9.5, -46], [-6.5, -43], [-9, -41]], k);
    const v = (y) => { const t = Math.abs(y) / 41; return -k * 5 * t * t; }, mv = (f) => f.map(([x, y]) => [x + v(y), y]);
    return [...corda([b[4][0], b[4][1]], k, 5), ...par(mv(F('M4 -9Q13 -13 15 -23Q9 -20 6.500 -15Q14 -23 12.500 -33Q7 -29 4 -22Q8 -31 4 -40Q-1 -34 0 -27Z')), 'folha', 'fio', { tom: 0.03 }), ...par(mv(F('M5 -10Q10 -14 11.500 -19Q8 -17 5 -13Z')), 'vento', 'fio'), ...par(mv(F('M3 -22Q8 -26 9.500 -30Q5 -27 2 -24Z')), 'vento', 'fio'),
      ...par(tira(b, [4.6, 5.6, 5, 4.2, 3.2, 2.6, 2.2, 1.8, 1.2]), 'vento'), ...par(tira(b.slice(1, 5), [1.2, 1.4, 1.2, 0.6]), 'ouro', 'chato', { linha: 0 }), ...par(girar(ret(-3, -1.1, 3, 1.1), -0.55, b[3][0], b[3][1]), 'ouro'),
      p('M-3 -7L3.500 -8L6 0L3.500 8L-3 7Q-1.500 0 -3 -7Z', 'ouro'), ...[-4.5, 4.5].map((y) => enf(ret(-1.8, y - 0.6, 4, y + 0.6), 'cobre')), p(bola(2.6, 0, 3), 'esmeralda'), ...par(folha(-1.5, -5, 2.5, 6).f, 'ouro', 'fio')]; },
    ef: (g, t) => { // brisa subindo e folhas soltas
      for (let i = 0; i < 4; i++) { const f = (t + i / 4) % 1, y0 = 34 - f * 68; g.risco(Array.from({ length: 9 }, (_, k) => [13 + i % 2 * 3 + Math.sin(k * 0.55 + i) * 3, y0 - k * 1.8]), '#e6fbf0', (k) => 0.85 * Math.sin(k * 3.14) * Math.sin(f * 3.14)); }
      for (let i = 0; i < 5; i++) { const f = (t + i / 5) % 1, a = f * 6.28 * (i % 2 ? 1 : -1) + i, x = 10 + Math.sin(a) * 9, y = 38 - f * 76, c = i % 2 ? '#7cab52' : '#a9d070', d = Math.cos(a) > 0 ? 0.7 : -0.7; const al = Math.min(1, Math.sin(f * 3.14) * 2); g(x, y, c, al, 2); g(x + d, y - 0.7, '#cfe89a', al); g(x - d * 1.6, y + 0.8, '#5f8a48', al); } } },

  // ================= SOQUEIRAS (uma mão; vai nas duas) =================
  'faixas-de-couro': { nome: 'Faixas de Couro', tipo: 'soqueira', degrau: 1, centro: [1, 0], partes: () => [
    p(tira([[-4, 2], [-7, 4], [-8, 7.5]], [2.2, 1.8, 1.2]), 'couro'), p('M-5 -3.200L1 -4.200Q5.500 -4 5.500 0Q5.500 4 1 4.200L-5 3.200Z', 'couro'), ...[-3.6, -0.6, 2.4].map((x) => enf([[x, -4], [x + 1, -4], [x + 2.4, 4], [x + 1.4, 4]], 'couroEsc'))] },
  'soqueira-de-ferro': { nome: 'Soqueira de Ferro', tipo: 'soqueira', degrau: 2, centro: [3, 0], partes: () => [
    p('M-5 -3L0 -4L0 4L-5 3Z', 'couroEsc'), p('M-1 -5.500L4 -5.500L5 0L4 5.500L-1 5.500L-2.500 0Z', 'ferro', 'chato'), ...[-4.3, -1.45, 1.45, 4.3].map((y) => p(bola(5, y, 1.9, 1.6), 'ferro')), ...[-2.8, 0, 2.8].map((y) => enf(bola(1.2, y, 0.8), 'escuro'))] },
  'garra-de-onca': { nome: 'Garra de Onça', tipo: 'soqueira', degrau: 3, centro: [1, 0], partes: () => [
    ...[-4, 0, 4].map((y) => p(girar(F('M0 -1.500Q6 -3.200 10.500 1.800Q5 0.200 0 1.500Z'), y * 0.07, 3.5, y * 0.95), 'osso', 'fio', { tom: 0.05 })),
    p('M-6 -4L0 -5.800Q5.500 -5.800 5.800 0Q5.500 5.800 0 5.800L-6 4Z', 'onca'), ...[[-3, -2], [0.4, -3.4], [-1.6, 1], [2.6, -0.4], [1, 3.6], [-3.6, 3]].map(([x, y]) => enf(bola(x, y, 1.05, 0.85), 'mancha')), p(ret(-7.4, -4.4, -4.8, 4.4), 'couroEsc'), ...[-4, 0, 4].map((y) => p(bola(4.4, y * 0.95, 1.6), 'latao'))] },
  'punho-de-basalto': { nome: 'Punho de Basalto', tipo: 'soqueira', degrau: 4, centro: [3, 0], partes: () => [ // colunas de pedra com brasa entre elas
    p('M-7 -4.600L-2 -5.500L-2 5.500L-7 4.600Z', 'couroEsc'), p(ret(-6.6, -5, -4.8, 5), 'cobre'), p('M-3 -6L4.500 -6L5.500 0L4.500 6L-3 6Z', 'brasa', 'chato', { tom: 0.08 }),
    ...[[-5.4, 7.5, 3.2], [-1.8, 9.2, 3.2], [1.9, 8.4, 3.2], [5.5, 6.8, 3.2]].map(([y, x, h]) => p([[-3.4, y - h / 2], [x - 1.6, y - h / 2], [x, y], [x - 1.6, y + h / 2], [-3.4, y + h / 2]], 'basalto', 'chato')), ...[[-1, -7.4, 2.4], [3.4, -7.2, 1.8]].map(([x, y, r]) => p([[x - r, y + 1.2], [x - r * 0.4, y - 1.6], [x + r * 0.7, y - 1], [x + r, y + 1.2]], 'basalto', 'fio')), enf(tira([[0, -5.4], [2, -4.6], [4, -5.8]], 0.7), 'brasa'), enf(tira([[1, 2.4], [3.4, 1.4], [5, 2.4]], 0.7), 'brasa')],
    ef: (g, t) => { for (let i = 0; i < 3; i++) { const f = (t + i / 3) % 1; g(1 + i * 3, -7 - f * 5, '#ffb45a', 0.9 * (1 - f)); } for (let i = 0; i < 6; i++) g(-1 + i * 1.5, i % 2 ? -3.5 : 0.1, '#ffd98a', 0.8 * seno(t + i / 6)); } },
  'mao-de-trovoada': { nome: 'Mão de Trovoada', tipo: 'soqueira', degrau: 5, centro: [1, 0], partes: () => [
    p('M-3 -5L-12 -11.500L-7 -4Z', 'ouro', 'fio'), p('M-3 5L-11 10L-7 4Z', 'ouro', 'fio'), p('M-9 -5L-2 -6.500L-2 6.500L-9 5Z', 'azulNoite'), p(ret(-9.6, -5.6, -7.4, 5.6), 'ouro'), p('M-4 -7L2 -8L7 -6L8 0L7 6L2 8L-4 7Z', 'azulNoite', 'redondo', { tom: 0.05 }),
    ...[-5.4, -1.8, 1.8, 5.4].map((y) => p([[5, y - 1.7], [8, y - 1.5], [11.5 - Math.abs(y) * 0.3, y], [8, y + 1.5], [5, y + 1.7]], 'ouro', 'fio')), p('M-5 0L1 -5.500L7 0L1 5.500Z', 'ouro', 'fio'), p(bola(1, 0, 3), 'topazio'), p('M-2 -7L-1 -11L2 -7.600Z', 'ouro', 'fio')],
    ef: (g, t) => { const q = Math.floor(t * 12), r = (i) => ((Math.sin((q * 5 + i) * 77.1) * 999) % 1) * 1.6; const z = [[[9, -5], [12, -7 + r(1)], [13 + r(2), -3], [15, -4]], [[9, 4], [12 + r(3), 3], [13, 7 + r(4)], [15, 6]], [[-1, -10], [2 + r(1), -12], [4, -9 + r(2)], [7, -11]], [[10, 0], [13, -1 + r(5)], [14, 2], [16, 0]]][q % 4]; g.raio(z, q % 2 ? '#ffffff' : '#fff0a0', 1); g.brilho(0.4, -0.6, '#fff2a0', seno(t)); } },

  // ================= ADAGAS =================
  'faca-de-trilha': { nome: 'Faca de Trilha', tipo: 'adaga', degrau: 1, centro: [5, 0], partes: () => [
    p('M4 -2.200L14 -2.400Q17.500 -2 18.500 0.800Q14 2.600 11 2.400L10 1.600L9 2.400L4 2.200Z', 'ferrugem', 'fio', { tom: 0.12 }), p('M-5.500 -1.600Q0 -2.600 5 -2L5 2Q0 1.200 -4 2.600Q-6.500 1.500 -5.500 -1.600Z', 'velha'), enf(bola(-2.6, 0.2, 0.8), 'ferro'), enf(bola(2, -0.2, 0.8), 'ferro'), p(ret(3.6, -2.5, 5.4, 2.5), 'corda')] },
  'adaga-de-ferro': { nome: 'Adaga de Ferro', tipo: 'adaga', degrau: 2, centro: [5, 0], partes: () => [
    p('M5 -2.900L13 -2.600L20.500 0L13 2.600L5 2.900Z', 'ferro', 'fio'), enf(ret(6.5, -0.5, 13, 0.5), 'acoEsc'), ...punho(-4, 4, 1.7, 'couro', 'couroEsc', 3), p(bola(-5, 0, 2), 'ferro'), p('M3.500 -6L6.500 -6.500L6.500 6.500L3.500 6L4.300 0Z', 'ferro', 'redondo', { tom: -0.06, eixo: 1.57 })] },
  'espinho-de-mandacaru': { nome: 'Espinho de Mandacaru', tipo: 'adaga', degrau: 3, centro: [6, 0], partes: () => [ // cabo de cacto, lâmina de espinho, flor na guarda
    p('M5 -3Q13 -4.500 24 -1.500Q14 0.800 5 3Z', 'osso', 'fio', { tom: 0.03 }), enf(tira([[9, -0.6], [15, -1.4], [20, -1.5]], [0.9, 0.7, 0.5]), 'madeira'), ...[-6, -2.4, 1.2].flatMap((x) => par([[x - 0.7, -2], [x - 1.4, -4.8], [x + 0.9, -2]], 'osso', 'chato')),
    p('M-7.500 -1.800Q-9 0 -7.500 1.800Q-4 3 0 2.600L5 2.800L5 -2.800L0 -2.600Q-4 -3 -7.500 -1.800Z', 'cacto'), enf(tira([[-7, -0.9], [0, -0.9], [4, -0.9]], 0.7), 'folhaEsc', 'chato', { tom: -0.2 }), enf(tira([[-7, 1.2], [0, 1.1], [4, 1.1]], 0.7), 'folhaEsc', 'chato', { tom: -0.2 }),
    ...[-2.4, -1.4, -0.5, 0.5, 1.4, 2.4].map((a, i) => p(girar(F('M0 0Q2.500 -2.200 5.800 0Q2.500 2.200 0 0Z'), a, 5, 0), i % 2 ? 'penaBr' : 'flor', 'fio')), p(bola(5.2, 0, 1.7), 'ipe')] },
  'meia-noite': { nome: 'Meia-Noite', tipo: 'adaga', degrau: 4, centro: [6, 0], partes: () => [
    p('M5 -3.400Q15 -5.500 21 -4.500Q25 -4 27.500 -7.500Q28 1 19 3.600Q14 4.600 12.500 2.800L11 4.300L9.500 2.800L5 3.200Z', 'azulNoite', 'fio'), ...[[10, -0.8], [15, 0.6], [17, -2], [22, -1.6]].map(([x, y]) => enf(bola(x, y, 0.65), 'topazio', 'chato', { tom: 0.25 })),
    ...punho(-5, 5, 1.9, 'couroEsc', 'prata', 4), p('M7.500 -8.500Q1.500 -8 1.500 0Q1.500 8 7.500 8.500Q4.800 5 4.800 0Q4.800 -5 7.500 -8.500Z', 'prata', 'redondo'), p(bola(6.2, 0, 2), 'tormenta'), p('M-5 -1.800L-7 -2.600L-9.500 0L-7 2.600L-5 1.800Z', 'prata', 'fio'), p(tira([[-8, 1], [-9.5, 4], [-8.500, 7]], [0.9, 0.8, 0.6]), 'prata'), p([[-10, 7], [-8.5, 5.4], [-7, 7], [-8.5, 9.4]], 'tormenta', 'fio')],
    ef: (g, t) => { [[13, -2.4], [19, 0.6], [24, -3.6]].forEach(([x, y], i) => { const a = Math.max(0, Math.sin((t + i / 3) * 6.28)); g(x, y, '#ffffff', a); if (a > 0.75) g.brilho(x, y, '#c9d4ff', a); }); } },
  'beijo-de-cobra': { nome: 'Beijo de Cobra', tipo: 'adaga', degrau: 5, centro: [8, -1], partes: () => [ // cobra enrolada no cabo; a lâmina ondulada sai da boca e parte em duas, como a língua
    p(ret(-6, -1.6, 4, 1.6), 'escura'), ...[-4.4, -1.2].map((x) => p(tira([[x - 1.8, 2.7], [x, 0], [x + 1.8, -2.7]], [2.4, 3, 2.4], 3), 'escama')), p(tira([[-5.5, 2.4], [-8.5, 2], [-10, -0.5], [-8, -2.6], [-6.5, -1.4]], [2.8, 2.4, 2, 1.5, 0.7]), 'escama'),
    p('M0 0Q-1 -4.500 2.500 -8.800Q6 -10 8.500 -6L9 0L8.500 6Q6 10 2.500 8.800Q-1 4.500 0 0Z', 'escama', 'redondo', { tom: -0.04 }), ...par(tira([[1.8, -3], [2.6, -6.4], [5, -7.4]], [0.9, 1.4, 0.8], 4), 'ouro', 'chato', { linha: 0 }),
    p('M8 -4L16.500 -5L13 0L15.500 4.600L8 4Z', 'flor', 'chato', { tom: -0.12 }),
    p('M10.500 -1.300Q14 -1.400 16.500 -2.300Q19.500 -3.600 22 -1.800Q25 0 28 -1.800Q31 -3.800 35 -4.200Q32 -1.800 30.500 0.400Q32.500 2.400 35 5Q31 4.600 28 2.800Q25 1.600 22 2.600Q19 3.800 16.500 2.400Q14 1.300 10.500 1.300Z', 'prata', 'fio'), enf(tira([[15, 0], [19, 0], [24, 0.8], [28.5, 0.3]], [1.1, 1.3, 1.1, 0.7]), 'esmeralda'),
    p('M3.500 0.500Q4 -6.400 10 -7.600Q16.500 -8.400 18.800 -6Q19.600 -4.200 17.600 -3.900Q12.500 -3.600 9.500 -0.200Q6.500 2 3.500 0.500Z', 'escama', 'redondo', { tom: 0.09 }), p('M4 -0.500Q7 -0.600 9.500 1.200Q12 3.500 16 3.700Q17.600 4.400 16.400 5.700Q12 7.400 8 5.400Q4.500 3.600 4 -0.500Z', 'escama', 'redondo', { tom: 0.02 }),
    p([[15.4, -4.2], [17.6, -4.2], [16.2, -0.4]], 'osso', 'chato'), p([[13.6, 3.8], [15.4, 3.9], [14.4, 1.5]], 'osso', 'chato'), p(bola(10.4, -5, 1.5), 'topazio'), enf(bola(10.6, -5, 0.5, 1.1), 'escuro', 'chato', { tom: -0.4 }), enf(bola(17, -6.2, 0.45), 'escuro', 'chato', { tom: -0.3 })],
    ef: (g, t) => { const s = seno(t); g(9.8, -5.6, '#fffbe0', s); for (let i = 0; i < 2; i++) { const f = (t + i / 2) % 1, x = i ? 33.5 : 28; if (f < 0.45) g(x, 3.6 + f, '#8ee66a', f * 2.2, 1.6); else { g(x, 3.6 + (f - 0.45) ** 2 * 34, '#8ee66a', 1.6 - f * 1.4, 1.6); g(x, 2.8 + (f - 0.45) ** 2 * 34, '#d4ffb0', 1.5 - f * 1.4); } } for (let i = 0; i < 3; i++) { const f = (t + i / 3) % 1; g(14 + i * 6 + Math.sin(f * 6) * 1.2, -6 - f * 5, '#b4f08c', 0.8 * (1 - f)); } } },
};
export default lista;
