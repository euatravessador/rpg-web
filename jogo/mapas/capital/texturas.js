// Texturas do chão e da água, desenhadas por código e sem emenda visível.
import { sorteio } from './planta.js';

const N = 512;
function tela(THREE, faz, srgb = true) {
  const d = new Uint8Array(N * N * 4);
  faz(d);
  const t = new THREE.DataTexture(d, N, N);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
// Ruído que fecha nas bordas, com n células por lado
function ruidoFechado(r, n) {
  const g = Array.from({ length: n * n }, r);
  return (x, y) => {
    const a = (x / N) * n, b = (y / N) * n, i = Math.floor(a), j = Math.floor(b);
    let u = a - i, v = b - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const q = (p, o) => g[((o + n) % n) * n + ((p + n) % n)];
    return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v;
  };
}
// Células de Voronoi fechadas: devolve id, distância até a borda e posição na pedra
function celulas(r, n, solto) {
  const px = [], py = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { px.push(i + 0.5 + (r() - 0.5) * solto + (j % 2) * 0.5); py.push(j + 0.5 + (r() - 0.5) * solto); }
  const o = { id: 0, borda: 0, dx: 0, dy: 0 };
  return (x, y) => {
    const a = (x / N) * n, b = (y / N) * n, ci = Math.floor(a), cj = Math.floor(b);
    let d1 = 9, d2 = 9;
    for (let j = -1; j <= 1; j++) for (let i = -2; i <= 1; i++) {
      const gi = ci + i, gj = cj + j, k = ((gj + n) % n) * n + ((gi + n) % n);
      const dx = px[k] + Math.floor(gi / n) * n - a, dy = py[k] + Math.floor(gj / n) * n - b, d = Math.sqrt(dx * dx + dy * dy);
      if (d < d1) { d2 = d1; d1 = d; o.id = k; o.dx = dx; o.dy = dy; } else if (d < d2) d2 = d;
    }
    o.borda = d2 - d1;
    return o;
  };
}

// Pedra: cor no RGB, altura no A (a grama entra pelas juntas).
export function pedra(THREE) {
  return tela(THREE, (d) => {
    const r = sorteio(11), c = celulas(r, 12, 0.6), fino = ruidoFechado(r, 64), largo = ruidoFechado(r, 6);
    const tom = Array.from({ length: 144 }, () => [0.92 + r() * 0.13, r()]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const q = c(x, y), k = (y * N + x) * 4, e = Math.min(1, Math.max(0, (q.borda - 0.02) / 0.15));
      const [t, m] = tom[q.id];
      const luz = t * (0.94 + 0.1 * fino(x, y)) * (0.96 + 0.08 * largo(x, y)) * (1 + (q.dx + q.dy) * 0.1);
      const h = e * e * (3 - 2 * e);
      d[k] = Math.min(255, 166 + ((222 + m * 8) * luz - 166) * h);
      d[k + 1] = Math.min(255, 146 + ((206 + m * 5) * luz - 146) * h);
      d[k + 2] = Math.min(255, 112 + ((178 - m * 8) * luz - 112) * h);
      d[k + 3] = 255 * h;
    }
  });
}
export function grama(THREE) {
  return tela(THREE, (d) => {
    const r = sorteio(5), a = ruidoFechado(r, 5), b = ruidoFechado(r, 18), c = ruidoFechado(r, 90);
    const f = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) f[y * N + x] = 0.5 + (a(x, y) - 0.5) * 0.3 + (b(x, y) - 0.5) * 0.3 + (c(x, y) - 0.5) * 0.12;
    for (let i = 0; i < 5200; i++) { // folhinhas
      let x = r() * N, y = r() * N; const g = (r() - 0.5) * 1.5, l = 5 + r() * 9, v = (r() - 0.42) * 0.3;
      for (let k = 0; k < l; k++) {
        const p = ((Math.floor(y) + N) % N) * N + ((Math.floor(x) + N) % N), p2 = ((Math.floor(y) + N) % N) * N + ((Math.floor(x) + 1 + N) % N);
        f[p] += v * (k / l); f[p2] += v * 0.5 * (k / l); x += Math.sin(g); y -= Math.cos(g);
      }
    }
    for (let i = 0; i < N * N; i++) {
      const v = Math.min(1, Math.max(0, f[i])), k = i * 4;
      d[k] = 82 + v * 92; d[k + 1] = 132 + v * 74; d[k + 2] = 50 + v * 46; d[k + 3] = 255 * v;
    }
  });
}
export function agua(THREE) {
  return tela(THREE, (d) => {
    const r = sorteio(8), c = celulas(r, 7, 0.9), c2 = celulas(r, 4, 0.9);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const k = (y * N + x) * 4;
      const v = Math.max(0, 1 - c(x, y).borda * 5.5) * 0.75 + Math.max(0, 1 - c2(x, y).borda * 4) * 0.35;
      d[k] = 52 + v * 140; d[k + 1] = 150 + v * 88; d[k + 2] = 196 + v * 54; d[k + 3] = 255;
    }
  });
}
