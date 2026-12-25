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
function celulas(r, n, solto, vario = 0) { // vario: quanto o tamanho muda de uma pedra para outra
  const px = [], py = [], peso = Array.from({ length: n * n }, () => (vario ? r() * vario : 0));
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { px.push(i + 0.5 + (r() - 0.5) * solto + (j % 2) * 0.5); py.push(j + 0.5 + (r() - 0.5) * solto); }
  const o = { id: 0, borda: 0, dx: 0, dy: 0 };
  return (x, y) => {
    const a = (x / N) * n, b = (y / N) * n, ci = Math.floor(a), cj = Math.floor(b);
    let d1 = 9, d2 = 9;
    for (let j = -1; j <= 1; j++) for (let i = -2; i <= 2; i++) {
      const gi = ci + i, gj = cj + j, k = ((gj + n) % n) * n + ((gi + n) % n);
      const dx = px[k] + Math.floor(gi / n) * n - a, dy = py[k] + Math.floor(gj / n) * n - b, d = Math.sqrt(dx * dx + dy * dy) - peso[k];
      if (d < d1) { d2 = d1; d1 = d; o.id = k; o.dx = dx; o.dy = dy; } else if (d < d2) d2 = d;
    }
    o.borda = d2 - d1;
    return o;
  };
}

export const LADO_PEDRA = 5.5; // quadradinhos que uma repetição da pedra cobre
// Pedra: cor no RGB, altura no A (a grama entra pelas juntas). Junta clara, contorno leve e tamanhos variados.
export function pedra(THREE) {
  return tela(THREE, (d) => {
    const r = sorteio(11), n = 10, c = celulas(r, n, 0.75, 0.34), fino = ruidoFechado(r, 72), medio = ruidoFechado(r, 22), largo = ruidoFechado(r, 4), torto = ruidoFechado(r, 26), torto2 = ruidoFechado(r, 26);
    const TONS = [[219, 213, 199], [211, 209, 200], [223, 214, 196], [207, 209, 201], [217, 207, 194], [217, 216, 210]], JUNTA = [222, 221, 214];
    const tom = Array.from({ length: n * n }, () => [TONS[Math.floor(r() * 6)], 0.95 + r() * 0.08]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const q = c(x + (torto(x, y) - 0.5) * 11, y + (torto2(x, y) - 0.5) * 11), k = (y * N + x) * 4; // borda tremida, de pincel
      const m = 0.97 + 0.06 * largo(x, y), junta = 0.01 + 0.13 * medio(x, y) * largo(x, y); // junta que abre e fecha
      const e = Math.min(1, Math.max(0, (q.borda - junta) / 0.13)), h = e * e * (3 - 2 * e);
      const risco = Math.max(0, 1 - Math.abs(q.borda - junta - 0.09) / 0.07), [t, v] = tom[q.id];
      const luz = v * (0.93 + 0.08 * fino(x, y) + 0.08 * medio(x, y)) * (1 + (q.dx + q.dy) * 0.06);
      for (let i = 0; i < 3; i++) d[k + i] = Math.min(255, (JUNTA[i] * (0.96 + 0.06 * medio(x, y)) * (1 - h) + t[i] * luz * h) * m * (1 - risco * (0.035 + 0.12 * medio(x, y) + i * 0.01)));
      d[k + 3] = 255 * h;
    }
  });
}
// Paleta do pacote KayKit, desbotada uma vez ao carregar: véu creme por cima e telhados e folhas com degradê nosso.
export function suavizarAtlas(figura) {
  const t = document.createElement('canvas'), g = t.getContext('2d'), L = t.width = t.height = 512, c = L / 8;
  g.drawImage(figura, 0, 0, L, L);
  g.fillStyle = 'rgba(176,168,156,0.36)'; g.fillRect(0, 0, L, L);
  const pinta = (i, j, a, b) => { const q = g.createLinearGradient(0, j * 2 * c, 0, (j + 1) * 2 * c); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(i * c, j * 2 * c, c, 2 * c); };
  // telhados: ardósia azul, terracota, palha, musgo, barro claro, telha queimada
  [['#a3b0bd', '#65737f'], ['#c99c88', '#8d6455'], ['#cfbd97', '#97805c'], ['#a3ae96', '#69776a'], ['#cfab8c', '#96725a'], ['#b3a08f', '#79685c']].forEach(([a, b], i) => pinta(i, 3, a, b));
  pinta(4, 1, '#b1ba85', '#75845a'); pinta(1, 2, '#95a888', '#5f7565'); pinta(0, 2, '#c3c08c', '#878452'); // folhas
  pinta(7, 0, '#c4977b', '#835c4c'); pinta(3, 1, '#d2bb8a', '#997550'); // laranja e dourado
  pinta(6, 2, '#c08a78', '#87606a'); pinta(7, 2, '#c99a8d', '#9b6c62'); pinta(1, 1, '#93aab9', '#566676'); pinta(0, 1, '#b3c3ca', '#7b8fa3');
  return t;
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
      d[k] = 118 + v * 66; d[k + 1] = 138 + v * 58; d[k + 2] = 88 + v * 52; d[k + 3] = 255 * v;
    }
  });
}
export function agua(THREE) {
  return tela(THREE, (d) => {
    const r = sorteio(8), c = celulas(r, 7, 0.9), c2 = celulas(r, 4, 0.9);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const k = (y * N + x) * 4;
      const v = Math.max(0, 1 - c(x, y).borda * 5.5) * 0.75 + Math.max(0, 1 - c2(x, y).borda * 4) * 0.35;
      d[k] = 124 + v * 68; d[k + 1] = 156 + v * 52; d[k + 2] = 174 + v * 42; d[k + 3] = 255;
    }
  });
}
