// As três pedras do Aprimorador, em pixel art por código, com a mesma luz (de cima à esquerda) e o mesmo contorno colorido das armas.
import { forma } from '../armas/pintor.js';

const LADO = 48; // a arte cabe em 48 x 48 pontos
const cor = (s) => s.split(' ').map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const junta = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const ruido = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const passo = (v) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };

// faces: [forma, luz de 0 a 1, quanto a luz cai de cima para baixo na face]. tons: contorno e depois do escuro ao claro.
const face = (d, luz, cai = 0.12) => ({ f: forma(d), luz, cai });

// Esmeralda: octógono alto com dois degraus de lapidação e a mesa no meio
const anel = (m) => { const a = 7 + m, b = 41 - m, c = 3 + m, d = 45.5 - m, k = 10 - m * 0.45; return [[a + k, c], [b - k, c], [b, c + k], [b, d - k], [b - k, d], [a + k, d], [a, d - k], [a, c + k]]; };
const degrau = (fora, dentro, luzes) => luzes.map((luz, i) => { const j = (i + 1) % 8; return { f: [fora[i], fora[j], dentro[j], dentro[i]], luz, cai: 0.1 }; });
const A0 = anel(0), A1 = anel(4.5), A2 = anel(9.5);

const PEDRAS = {
  bless: {
    tons: cor('#3d2f52 #56466f #675684 #7a6897 #8d7ba8 #a08fb6 #b5a6c5 #cbbfd4'),
    faces: [
      face('M5 31L9 21L19 22L16 33Z', 0.55), face('M9 21L17 12L28 10L30 21L19 22Z', 0.86), face('M28 10L38 16L30 21Z', 0.62),
      face('M38 16L43 28L31 32L30 21Z', 0.3), face('M43 28L40 37L28 41L31 32Z', 0.12), face('M28 41L13 40L16 33L31 32Z', 0.26), face('M13 40L5 31L16 33Z', 0.36), face('M19 22L30 21L31 32L16 33Z', 0.64, 0.2),
    ],
    tinta: (p) => (ruido(p.x >> 1, p.y >> 1) - 0.5) * 0.11 + (ruido(p.x, p.y) > 0.95 ? -0.13 : 0), // face áspera, sem lapidação fina
    enfeite(P) { // lascas e uma trinca
      for (const [x, y] of [[23, 25], [24, 26], [24, 27], [25, 28], [25, 29], [35, 22], [36, 23], [12, 29], [13, 30]]) P(x, y, [86, 70, 111]);
      for (const [x, y] of [[24, 25], [25, 26], [25, 27], [19, 16], [20, 16], [21, 15]]) P(x, y, [203, 191, 212]);
    },
  },
  soul: { // gota de chama, lisa, com uma luz girando dentro
    tons: cor('#7c2458 #a8327a #cb4694 #e765ab #f688c0 #fdabd2 #ffd0e4 #fff0f6'),
    faces: [face('M34 2C28 5 28 10 33 15C39 20 42 25 41 32C40 41 33 46 24 46C14 46 7 39 7 30C7 18 17 19 18 11C19 4 26 1 34 2Z', 0.5, 0)],
    tinta(p, t) {
      const x = (p.x - 24) / 17, y = (p.y - 30) / 17, r = Math.hypot(x, y), pulso = 0.5 + 0.5 * Math.sin(t * 2.4);
      const bola = 0.3 * (-x * 0.6 - y * 0.7) - 0.36 * passo((r - 0.6) / 0.5);
      const giro = Math.atan2(y - 0.05, x) - Math.log(r + 0.12) * 2.6 - t * 0.7, fio = (0.5 + 0.5 * Math.cos(giro * 2)) ** 2 * passo((1.02 - r) * 2.4);
      return bola + fio * (0.3 + 0.12 * pulso) - 0.08 + (0.4 + 0.25 * pulso) * Math.exp(-(x * x + (y - 0.05) ** 2) * (17 - 6 * pulso)); // duas voltas de luz e o miolo, que pulsa
    },
    enfeite(P, t) {
      for (const [x, y] of [[13, 24], [12, 25], [12, 26], [11, 27], [11, 28], [11, 29], [14, 23], [15, 22], [12, 24], [13, 25], [12, 27], [22, 9], [22, 10], [23, 8], [24, 7]]) P(x, y, [255, 246, 250]);
      P(11, 32, [255, 240, 246], 0.8);
      for (let i = 0; i < 3; i++) { const f = (t * 0.3 + i / 3) % 1; P(24 + Math.sin(f * 6 + i * 2) * 7, 38 - f * 20, [255, 250, 252], Math.sin(f * 3.14) * 0.9); } // centelhas subindo por dentro
    },
  },
  esmeralda: {
    tons: cor('#0b4a3c #0d6b4c #12905c #1fb871 #46d98a #83f0ab #c4fcd0 #f4fff2'),
    faces: [ // lados em ordem: cima, cima-direita, direita, baixo-direita, baixo, baixo-esquerda, esquerda, cima-esquerda
      ...degrau(A0, A1, [0.8, 0.52, 0.24, 0.1, 0.17, 0.3, 0.58, 0.96]),
      ...degrau(A1, A2, [0.4, 0.3, 0.46, 0.7, 0.62, 0.5, 0.3, 0.52]),
      { f: A2, luz: 0.5, cai: -0.22 },
    ],
    tinta(p, t) {
      const d = p.x + p.y * 0.62, faixa = ((t * 0.42) % 1.6) * 90 - 14, r = Math.abs(d - faixa), mesa = p.face === 16;
      const fixo = mesa && ((d > 33 && d < 37) || (d > 39.5 && d < 41)) ? 0.34 : 0; // reflexo parado da mesa
      return fixo + (r < 5 ? 0.38 : r < 8 ? 0.16 : 0) + (mesa ? 0 : 0.06 * Math.sin(t * 3 + p.face * 1.9));
    },
    enfeite(P, t) {
      const faisca = (x, y, fase, tam) => { const k = Math.max(0, Math.sin(t * 2.1 + fase)) ** 2, n = Math.round(k * tam); if (n < 1) return;
        for (let i = -n; i <= n; i++) { const a = 1 - Math.abs(i) / (n + 3), c = Math.abs(i) < n * 0.5 ? [255, 255, 255] : [104, 236, 160]; P(x + i, y, c, a); P(x, y + i, c, a); }
        if (n > 2) for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) P(x + i, y + j, [190, 255, 214], 0.9); };
      faisca(12, 8, 0.6, 7); faisca(40, 15, 2.9, 5); faisca(38, 39, 0.2, 5); faisca(8, 33, 4.2, 4); faisca(26, 21, 3.6, 4);
    },
  },
};
export const IDS = Object.keys(PEDRAS);

const mapas = new Map();
function mapaDe(id, g) { // que face cai em cada ponto; calculado uma vez por tamanho
  const chave = `${id} ${g}`; if (mapas.has(chave)) return mapas.get(chave);
  const m = new Int8Array(g * g).fill(-1), { faces } = PEDRAS[id];
  for (let i = 0; i < g * g; i++) {
    const x = (i % g + 0.5) * LADO / g, y = (Math.floor(i / g) + 0.5) * LADO / g;
    faces.forEach(({ f }, n) => { let den = false; for (let a = 0, b = f.length - 1; a < f.length; b = a++) if ((f[a][1] > y) !== (f[b][1] > y) && x < (f[b][0] - f[a][0]) * (y - f[a][1]) / (f[b][1] - f[a][1]) + f[a][0]) den = !den; if (den) m[i] = n; });
  }
  mapas.set(chave, m); return m;
}

// Canvas quadrado com a pedra. `tempo` em segundos anima Soul e Esmeralda; a Bless é parada.
export function icone(id, lado = 64, tempo = 0) {
  const pedra = PEDRAS[id]; if (!pedra) throw new Error(`Pedra desconhecida: ${id}`);
  const vezes = Math.max(1, Math.floor(lado / LADO)), g = Math.min(LADO, lado), m = mapaDe(id, g), { tons, faces } = pedra, arte = new ImageData(g, g);
  const P = (x, y, c, a = 1) => { const X = Math.round(x * g / LADO), Y = Math.round(y * g / LADO); if (X < 0 || Y < 0 || X >= g || Y >= g || a <= 0.05) return; const k = (Y * g + X) * 4, d = arte.data, b = d[k + 3] / 255, s = a + b * (1 - a);
    for (let i = 0; i < 3; i++) d[k + i] = (c[i] * a + d[k + i] * b * (1 - a)) / s; d[k + 3] = s * 255; };
  const em = (x, y) => (x < 0 || y < 0 || x >= g || y >= g ? -1 : m[y * g + x]);
  for (let y = 0; y < g; y++) for (let x = 0; x < g; x++) {
    const n = em(x, y), lx = x * LADO / g, ly = y * LADO / g;
    if (n < 0) { // contorno de um ponto, mais claro do lado da luz
      const luz = em(x + 1, y) >= 0 || em(x, y + 1) >= 0; if (luz || em(x - 1, y) >= 0 || em(x, y - 1) >= 0) arte.data.set([...(luz ? junta(tons[0], tons[1], 0.5) : tons[0]), 255], (y * g + x) * 4); continue;
    }
    const F = faces[n], ys = F.ys ??= [Math.min(...F.f.map((p) => p[1])), Math.max(...F.f.map((p) => p[1]))];
    let s = F.luz + F.cai * (0.5 - (ly - ys[0]) / (ys[1] - ys[0])) * 2 + pedra.tinta({ x: lx, y: ly, face: n }, tempo);
    if (faces.length > 1 && (em(x - 1, y) !== n || em(x, y - 1) !== n) && em(x - 1, y) >= 0 && em(x, y - 1) >= 0) s += 0.13; // quina que pega luz
    arte.data.set([...tons[1 + Math.max(0, Math.min(6, Math.floor(s * 7)))], 255], (y * g + x) * 4);
  }
  pedra.enfeite(P, tempo);
  const p = document.createElement('canvas'); p.width = p.height = g; p.getContext('2d').putImageData(arte, 0, 0);
  if (lado === g) return p;
  const c = document.createElement('canvas'), z = c.getContext('2d'), folga = (lado - g * vezes) >> 1; c.width = c.height = lado; z.imageSmoothingEnabled = false; z.drawImage(p, folga, folga, g * vezes, g * vezes); return c;
}
