// Raio que cai do céu na origem: tronco grosso com contorno, dois repiques mais finos e choques correndo no chão.
import { cores, clamp, Rng, PISO, TAU, clarao, Particles, P, WHITE } from './_base.js';
export const meta = { name: 'Raio', size: [150, 300], origin: [75, 268], duration: 0.95, loop: false, options: { palette: ['#3e4777', '#5e6db0', '#8aa0dd', '#b5cbf3', '#dcebfb', '#ffffff'], seed: 11 } };
export function create(o) {
  const C = cores(o), R = new Rng(o.seed), ps = new Particles({ rng: R, ground: () => 8, sparks: [C[5], C[4], C[2], C[1]] });
  const fio = (x0, y0, x1, y1, n, j) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return [x0 + (x1 - x0) * k + (i && i < n ? R.range(-j, j) : 0), y0 + (y1 - y0) * k]; });
  const golpes = [[0, 0.15, 1], [0.21, 0.09, 0.6], [0.36, 0.12, 0.75]].map(([t0, d, w]) => {
    const tronco = fio(R.range(-26, 26), -290, 0, 0, 11, 13);
    return { t0, d, w, tronco, galhos: [3, 5, 7].map((i) => { const [x, y] = tronco[i]; return fio(x, y, x + R.sign() * R.range(20, 40), y + R.range(28, 52), 4, 5); }) };
  });
  const chao = Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * TAU + R.range(-0.3, 0.3), L = R.range(26, 46); return fio(0, 0, Math.cos(a) * L, Math.sin(a) * L * PISO, 5, 5); });
  const pontas = Array.from({ length: 10 }, (_, i) => [(i / 10) * TAU + R.range(-0.2, 0.2), R.range(18, 36)]);
  for (let i = 0; i < 26; i++) { const a = R.range(-Math.PI, 0), v = R.range(100, 320); ps.spawn(P.SPARK, 0, -4, Math.cos(a) * v, Math.sin(a) * v, R.range(0.25, 0.7)); }
  let t = 0;
  const traco = (p, pts, w, c) => { for (let i = 1; i < pts.length; i++) p.beam(...pts[i - 1], ...pts[i], w, c); };
  return { update(dt) { t += dt; ps.update(dt); }, draw(p) {
    for (const g of golpes) {
      const k = (t - g.t0) / g.d, w = g.w * (1 - k * 0.7); if (k < 0 || k > 1) continue;
      for (const [e, c] of [[11, C[0]], [8, C[2]], [4.5, WHITE]]) { traco(p, g.tronco, Math.max(1, e * w), c); for (const q of g.galhos) traco(p, q, Math.max(1, e * w * 0.45), c); }
      for (const [x, y] of g.tronco) p.glow(x, y, 26, C[3], 0.28 * (1 - k));
    }
    if (t < 0.65) for (let i = 0; i < chao.length; i++) if (Math.sin(t * 50 + i * 2.1) > -0.3) { traco(p, chao[i], 3.4, C[0]); traco(p, chao[i], 1.3, C[5]); }
    ps.draw(p);
    if (t < 0.17) clarao(p, 0, -3, pontas, t < 0.04 ? 0.8 : 1.15 - (t - 0.04) * 5, C);
    p.glow(0, -8, 60, C[3], 0.6 * clamp(1 - t / 0.35));
  } };
}
