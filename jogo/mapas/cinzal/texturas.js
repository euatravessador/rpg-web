// Texturas de Cinzal, desenhadas por código e sem emenda visível.
import { sorteio } from './planta.js';

const N = 512;
function tela(THREE, faz, srgb) {
  const d = new Uint8Array(N * N * 4); faz(d);
  const t = new THREE.DataTexture(d, N, N);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
function ruidoFechado(r, n, m = n) { // fecha nas bordas; n x m células
  const g = Array.from({ length: n * m }, r);
  return (x, y) => {
    const a = (x / N) * n, b = (y / N) * m, i = Math.floor(a), j = Math.floor(b);
    let u = a - i, v = b - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const q = (p, o) => g[((o + m) % m) * n + ((p + n) % n)];
    return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v;
  };
}
// Blocos encaixados: um painel de n x n casas coberto por blocos de 1x1, 2x1, 1x2 e 2x2. Devolve id e distância até a junta, em pontos.
function encaixe(r, n) {
  const dono = new Int16Array(n * n).fill(-1), L = []; const lado = N / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (dono[j * n + i] < 0) {
    const cabe = (w, h) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (i + a >= n || j + b >= n || dono[(j + b) * n + i + a] >= 0) return false; return true; };
    const q = r(), [w, h] = [[2, 2], [2, 1], [1, 2], [1, 1]].find(([a, b], k) => q > [0.72, 0.36, 0.2, -1][k] && cabe(a, b));
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) dono[(j + b) * n + i + a] = L.length; L.push([i * lado, j * lado, w * lado, h * lado]);
  }
  const o = { id: 0, junta: 0, alto: 0 };
  return { total: L.length, em(x, y) { x = (x % N + N) % N; y = (y % N + N) % N; o.id = dono[Math.floor(y / lado) * n + Math.floor(x / lado)]; const [a, b, w, h] = L[o.id]; o.junta = Math.min(x - a, a + w - x, y - b, b + h - y); o.alto = (x - a) / w + (y - b) / h - 1; return o; } };
}
const passo = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };

export const LADO_LAJE = 7; // quadradinhos por repetição
export function lajes(THREE) { // calçada de basalto: cor no RGB, altura no A
  return tela(THREE, (d) => {
    const r = sorteio(33), f = encaixe(r, 8), fino = ruidoFechado(r, 90), medio = ruidoFechado(r, 22), largo = ruidoFechado(r, 5), tx = ruidoFechado(r, 30), ty = ruidoFechado(r, 30);
    const TONS = [[150, 145, 142], [142, 139, 140], [156, 148, 140], [138, 136, 139], [149, 139, 131], [145, 144, 142]], JUNTA = [92, 85, 82];
    const tom = Array.from({ length: f.total }, () => [TONS[Math.floor(r() * TONS.length)], 0.92 + r() * 0.14]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const q = f.em(x + (tx(x, y) - 0.5) * 6, y + (ty(x, y) - 0.5) * 6), k = (y * N + x) * 4, [t, v] = tom[q.id], abre = 1 + 2.5 * medio(x, y) * largo(x, y), h = passo(abre, abre + 3, q.junta), quina = Math.max(0, 1 - Math.abs(q.junta - abre - 6) / 5);
      const poro = fino(x, y) > 0.86 ? 0.9 : 1, luz = v * (0.92 + 0.1 * fino(x, y) + 0.1 * medio(x, y)) * (1 - q.alto * 0.05 + quina * 0.05) * poro;
      for (let i = 0; i < 3; i++) d[k + i] = Math.min(255, JUNTA[i] * (0.9 + 0.2 * medio(x, y)) * (1 - h) + t[i] * luz * h);
      d[k + 3] = 255 * h;
    }
  }, true);
}
// Multiplicadores das construções: R rocha bruta, G bloco cortado, B chapa de metal, A ferrugem.
export function paredes(THREE) {
  return tela(THREE, (d) => {
    const r = sorteio(14), f = encaixe(r, 7), a = ruidoFechado(r, 6), b = ruidoFechado(r, 17), c = ruidoFechado(r, 44), e = ruidoFechado(r, 110), risco = ruidoFechado(r, 90, 7), escorre = ruidoFechado(r, 40, 4), tx = ruidoFechado(r, 24), ty = ruidoFechado(r, 24);
    const tom = Array.from({ length: f.total }, () => 0.38 + r() * 0.3);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const k = (y * N + x) * 4, q = f.em(x + (tx(x, y) - 0.5) * 5, y + (ty(x, y) - 0.5) * 5), h = passo(1, 4.5, q.junta), quina = Math.max(0, 1 - Math.abs(q.junta - 7) / 5), poro = e(x, y) > 0.8 ? -0.12 : 0, px = x % 128, py = y % 256, emenda = Math.min(px, 128 - px, py, 256 - py), rebite = Math.hypot(Math.min(px, 128 - px) - 10, (y % 43) - 21) < 3.4 ? 0.22 : 0;
      d[k] = 255 * Math.min(1, Math.max(0, 0.5 + (a(x, y) - 0.5) * 0.36 + (b(x, y) - 0.5) * 0.3 + (c(x, y) - 0.5) * 0.2 + poro));
      d[k + 1] = 255 * Math.min(1, Math.max(0, (tom[q.id] + (b(x, y) - 0.5) * 0.2 + (e(x, y) - 0.5) * 0.12 + poro * 0.6) * (0.42 + 0.58 * h) + quina * 0.09));
      d[k + 2] = 255 * Math.min(1, Math.max(0, (0.5 + (risco(x, y) - 0.5) * 0.2 + (b(x, y) - 0.5) * 0.2) * (emenda < 2 ? 0.55 : 1) + rebite + (emenda > 2 && emenda < 5 ? 0.08 : 0)));
      d[k + 3] = 255 * passo(0.52, 0.8, 0.5 * b(x, y) + 0.3 * escorre(x, y) + 0.25 * c(x, y) + (emenda < 14 ? 0.1 : 0));
    }
  }, false);
}
// Lava: R crosta larga, G veios de brasa, que o desenho cruza em duas velocidades.
export function lava(THREE) {
  return tela(THREE, (d) => {
    const r = sorteio(52), n = 6, px = [], py = [], a = ruidoFechado(r, 5), b = ruidoFechado(r, 12), c = ruidoFechado(r, 30), tx = ruidoFechado(r, 14), ty = ruidoFechado(r, 14);
    for (let k = 0; k < n * n; k++) { px.push(k % n + 0.5 + (r() - 0.5) * 0.8); py.push(Math.floor(k / n) + 0.5 + (r() - 0.5) * 0.8); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = (x + (tx(x, y) - 0.5) * 50) / N * n, v = (y + (ty(x, y) - 0.5) * 50) / N * n, ci = Math.floor(u), cj = Math.floor(v), k = (y * N + x) * 4; let d1 = 9, d2 = 9;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const gi = ci + i, gj = cj + j, q = ((gj + n) % n) * n + ((gi + n) % n), l = Math.hypot(px[q] + Math.floor(gi / n) * n - u, py[q] + Math.floor(gj / n) * n - v); if (l < d1) { d2 = d1; d1 = l; } else if (l < d2) d2 = l; }
      d[k] = 255 * (0.5 * a(x, y) + 0.32 * b(x, y) + 0.18 * c(x, y)); d[k + 1] = 255 * Math.max(0, 1 - (d2 - d1) * 2.6); d[k + 2] = 0; d[k + 3] = 255;
    }
  }, false);
}
