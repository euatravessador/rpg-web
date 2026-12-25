// Texturas de Miragem, desenhadas por código e sem emenda visível.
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
// Fiadas de bloco: id e distância até a junta, em pontos. As juntas de pé mudam de lugar a cada fiada.
function fiadas(r, linhas, minimo, maximo) {
  const h = N / linhas, cortes = [], ids = []; let id = 0;
  for (let j = 0; j < linhas; j++) { const c = [r() * maximo * 0.5]; while (c[c.length - 1] < N + c[0] - maximo) c.push(c[c.length - 1] + minimo + r() * (maximo - minimo)); cortes.push(c); ids.push(c.map(() => id++)); }
  const o = { id: 0, junta: 0 };
  return { total: id, em(x, y) {
    y = ((y % N) + N) % N; const j = Math.floor(y / h) % linhas, c = cortes[j], v = y - j * h; x = ((x - c[0]) % N + N) % N + c[0];
    let k = c.length - 1; while (k > 0 && c[k] > x) k--;
    const fim = k + 1 < c.length ? c[k + 1] : c[0] + N; o.id = ids[j][k]; o.junta = Math.min(v, h - v, x - c[k], fim - x); return o;
  } };
}
const passo = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };

export const LADO_LAJE = 6; // quadradinhos por repetição
// Calçada de lajes gastas: cor no RGB, altura no A (a areia entra pelas juntas).
export function lajes(THREE) {
  return tela(THREE, (d) => {
    const r = sorteio(21), f = fiadas(r, 7, 58, 118), fino = ruidoFechado(r, 80), medio = ruidoFechado(r, 20), largo = ruidoFechado(r, 5), tx = ruidoFechado(r, 24), ty = ruidoFechado(r, 24);
    const TONS = [[213, 203, 186], [206, 198, 184], [217, 204, 185], [203, 195, 181], [213, 198, 183], [209, 204, 192], [201, 191, 174]], JUNTA = [198, 183, 158];
    const tom = Array.from({ length: f.total }, () => [TONS[Math.floor(r() * TONS.length)], 0.94 + r() * 0.1, 3 + r() * 7]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const q = f.em(x + (tx(x, y) - 0.5) * 15, y + (ty(x, y) - 0.5) * 15), k = (y * N + x) * 4, [t, v, gasto] = tom[q.id];
      const abre = 1 + gasto * medio(x, y) * largo(x, y), h = passo(abre, abre + 4.5, q.junta), risco = Math.max(0, 1 - Math.abs(q.junta - abre - 5) / 3.5);
      const luz = v * (0.93 + 0.08 * fino(x, y) + 0.09 * medio(x, y)) * (0.97 + 0.06 * largo(x, y));
      for (let i = 0; i < 3; i++) d[k + i] = Math.min(255, (JUNTA[i] * (0.95 + 0.08 * medio(x, y)) * (1 - h) + t[i] * luz * h) * (1 - risco * (0.05 + 0.1 * medio(x, y) + i * 0.012)));
      d[k + 3] = 255 * h;
    }
  }, true);
}
// Multiplicadores das construções, um por canal: R reboco de barro, G pedra cortada, B madeira.
export function paredes(THREE) {
  return tela(THREE, (d) => {
    const r = sorteio(9), f = fiadas(r, 8, 74, 150), a = ruidoFechado(r, 5), b = ruidoFechado(r, 14, 22), c = ruidoFechado(r, 40, 90), e = ruidoFechado(r, 100), tx = ruidoFechado(r, 26), ty = ruidoFechado(r, 26), veio = ruidoFechado(r, 60, 5);
    const tom = Array.from({ length: f.total }, () => 0.42 + r() * 0.3), pincel = new Float32Array(N * N);
    for (let i = 0; i < 2600; i++) { // pinceladas curtas e largas
      const x = r() * N, y = r() * N, g = (r() - 0.5) * 1.2, l = 10 + r() * 26, w = 2 + r() * 4, v = (r() - 0.5) * 0.1;
      for (let k = 0; k < l; k++) for (let s = -w; s <= w; s++) { const p = (Math.floor(y + Math.sin(g) * k + s) + N) % N, q = (Math.floor(x + Math.cos(g) * k) + N) % N; pincel[p * N + q] += v * (1 - Math.abs(s) / (w + 1)) * Math.sin(Math.PI * k / l); }
    }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const k = (y * N + x) * 4, p = pincel[y * N + x], q = f.em(x + (tx(x, y) - 0.5) * 9, y + (ty(x, y) - 0.5) * 9), h = passo(1, 6, q.junta), luz = Math.max(0, 1 - Math.abs(q.junta - 8) / 5);
      d[k] = 255 * Math.min(1, Math.max(0, 0.5 + (a(x, y) - 0.5) * 0.3 + (b(x, y) - 0.5) * 0.24 + (c(x, y) - 0.5) * 0.1 + p));
      d[k + 1] = 255 * Math.min(1, Math.max(0, (tom[q.id] + (b(x, y) - 0.5) * 0.22 + (e(x, y) - 0.5) * 0.14 + p * 0.8) * (0.5 + 0.5 * h) + luz * 0.05));
      d[k + 2] = 255 * Math.min(1, Math.max(0, 0.5 + (veio(x, y) - 0.5) * 0.6 + (b(x, y) - 0.5) * 0.2));
      d[k + 3] = 255;
    }
  }, false);
}
