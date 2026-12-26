// Texturas de Alvorada Branca, desenhadas por código e sem emenda visível.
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
function ruidoFechado(r, n, m = n) { // folha pronta de ruído que fecha nas bordas; n x m células
  const g = Array.from({ length: n * m }, r), o = new Float32Array(N * N), X = [], Y = [];
  for (let k = 0; k < N; k++) for (const [L, q] of [[X, n], [Y, m]]) { const a = k / N * q, i = Math.floor(a), t = a - i; L.push([i, (i + 1) % q, t * t * (3 - 2 * t)]); }
  for (let y = 0; y < N; y++) { const [j, l, v] = Y[y]; for (let x = 0; x < N; x++) { const [i, k, u] = X[x]; o[y * N + x] = (g[j * n + i] * (1 - u) + g[j * n + k] * u) * (1 - v) + (g[l * n + i] * (1 - u) + g[l * n + k] * u) * v; } }
  return o;
}
function celulas(r, n, solto) { // Voronoi fechado: id da pedra, distância até a borda
  const px = [], py = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { px.push(i + 0.5 + (r() - 0.5) * solto + (j % 2) * 0.5); py.push(j + 0.5 + (r() - 0.5) * solto); }
  const o = { id: 0, borda: 0 };
  return (x, y) => {
    const a = x / N * n, b = y / N * n, ci = Math.floor(a), cj = Math.floor(b); let d1 = 9, d2 = 9;
    for (let j = -1; j <= 1; j++) for (let i = -2; i <= 1; i++) { const gi = ci + i, gj = cj + j, k = ((gj + n) % n) * n + ((gi + n) % n), u = px[k] + Math.floor(gi / n) * n - a, v = py[k] + Math.floor(gj / n) * n - b, d = u * u + v * v; if (d < d1) { d2 = d1; d1 = d; o.id = k; } else if (d < d2) d2 = d; }
    o.borda = Math.sqrt(d2) - Math.sqrt(d1); return o;
  };
}
const passo = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };

export const LADO_LAJE = 8; // quadradinhos por repetição
export function lajes(THREE) { // calçada de ardósia azulada com neve nas juntas: cor no RGB, altura no A
  return tela(THREE, (d) => {
    const r = sorteio(61), n = 8, f = celulas(r, n, 0.62), fino = ruidoFechado(r, 90), medio = ruidoFechado(r, 22), tx = ruidoFechado(r, 28), ty = ruidoFechado(r, 28);
    const TONS = [[140, 152, 169], [133, 147, 165], [146, 156, 170], [131, 145, 162], [142, 151, 165], [149, 159, 172]], JUNTA = [181, 194, 211], tom = Array.from({ length: n * n }, () => [TONS[Math.floor(r() * 6)], 0.94 + r() * 0.12]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const p = y * N + x, k = p * 4, q = f(x + (tx[p] - 0.5) * 14, y + (ty[p] - 0.5) * 14), abre = 0.02 + 0.085 * medio[p], h = passo(abre, abre + 0.08, q.borda), [t, v] = tom[q.id], luz = v * (0.91 + 0.1 * fino[p] + 0.1 * medio[p]) * (1 + 0.06 * passo(0.2, 0.05, q.borda - abre));
      for (let i = 0; i < 3; i++) d[k + i] = Math.min(255, JUNTA[i] * (0.96 + 0.06 * fino[p]) * (1 - h) + t[i] * luz * h);
      d[k + 3] = 255 * h;
    }
  }, true);
}
// Multiplicadores das construções: R neve e gelo liso, G bloco cortado, B tábua. A é a rachadura do lago.
export function paredes(THREE) {
  return tela(THREE, (d) => {
    const r = sorteio(17), a = ruidoFechado(r, 6), b = ruidoFechado(r, 17), c = ruidoFechado(r, 44), e = ruidoFechado(r, 110), veio = ruidoFechado(r, 70, 5), tx = ruidoFechado(r, 24), ty = ruidoFechado(r, 24), larga = celulas(r, 4, 0.95), fina = celulas(r, 9, 0.95), L = 7, h = N / L;
    const cortes = Array.from({ length: L }, () => { const c0 = r() * 60, n = 4 + Math.floor(r() * 2), l = [c0]; for (let k = 1; k < n; k++) l.push(c0 + k * N / n + (r() - 0.5) * 34); return l; }), tom = cortes.map((l) => l.map(() => 0.4 + r() * 0.26));
    const tabua = Array.from({ length: 12 }, () => 0.42 + r() * 0.2);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const p = y * N + x, k = p * 4, Y = (y + (ty[p] - 0.5) * 7 + N) % N, j = Math.min(L - 1, Math.floor(Y / h)), v = Y - j * h, l = cortes[j]; let X = x + (tx[p] - 0.5) * 7; X = ((X - l[0]) % N + N) % N + l[0];
      let q = l.length - 1; while (q > 0 && l[q] > X) q--; const fim = q + 1 < l.length ? l[q + 1] : l[0] + N, junta = Math.min(v, h - v, X - l[q], fim - X), corpo = passo(1, 6, junta), quina = Math.max(0, 1 - Math.abs(junta - 9) / 6);
      d[k] = 255 * Math.min(1, Math.max(0, 0.5 + (a[p] - 0.5) * 0.24 + (b[p] - 0.5) * 0.2 + (e[p] - 0.5) * 0.1));
      d[k + 1] = 255 * Math.min(1, Math.max(0, (tom[j][q] + (b[p] - 0.5) * 0.2 + (c[p] - 0.5) * 0.12) * (0.55 + 0.45 * corpo) + quina * 0.1));
      const s = y % (N / 12), borda = Math.min(s, N / 12 - s); d[k + 2] = 255 * Math.min(1, Math.max(0, (tabua[Math.floor(y / N * 12)] + (veio[p] - 0.5) * 0.34 + (c[p] - 0.5) * 0.1) * (0.5 + 0.5 * passo(0, 3.5, borda))));
      const u = x + (b[p] - 0.5) * 60, w = y + (a[p] - 0.5) * 60; d[k + 3] = 255 * Math.min(1, passo(0.05, 0.005, larga(u, w).borda) * (0.35 + 0.75 * c[p]) + 0.55 * passo(0.05, 0.01, fina(u, w).borda) * passo(0.5, 0.75, a[p]));
    }
  }, false);
}
