// Batida seca: estrela torta com contorno, um aro que abre e lascas voando. Origem no ponto do acerto.
import { cores, clamp, Particles, P, Rng, clarao, TAU } from './_base.js';
export const meta = { name: 'Impacto', size: [130, 130], origin: [65, 65], duration: 0.6, loop: false, options: { palette: ['#6b382c', '#b85a36', '#dd8a45', '#efb560', '#fae0a0', '#fffaf0'], tam: 1, aro: 1, lascas: 12, seed: 3 } };
export function create(o) {
  const C = cores(o), R = new Rng(o.seed), s = o.tam, ps = new Particles({ rng: R, ground: () => 22, sparks: [C[4], C[3], C[2], C[1]] });
  const pontas = Array.from({ length: 8 }, (_, i) => [(i / 8) * TAU + R.range(-0.2, 0.2), R.range(i % 2 ? 11 : 21, i % 2 ? 16 : 31) * s]);
  for (let i = 0; i < o.lascas; i++) { const a = R.range(0, TAU), v = R.range(90, 260) * s; ps.spawn(P.SPARK, 0, 0, Math.cos(a) * v, Math.sin(a) * v, R.range(0.2, 0.5)); }
  let t = 0;
  return {
    update(dt) { t += dt; ps.update(dt); },
    draw(p) {
      const u = clamp(t / 0.2), r = 21 * s * (1 - (1 - u) ** 2), w = 4 * s * (1 - u) + 1;
      if (o.aro && u < 1 && t > 0.03) p.each(-r - 2, -r - 2, r + 2, r + 2, (x, y, sx, sy) => { const d = r + 1 - Math.hypot(x, y); if (d > 0 && d < w + 1) p.blendPx(sx, sy, d < 1.3 ? C[0] : C[3], 0.85 * (1 - u * u)); });
      ps.draw(p);
      if (t < 0.2) clarao(p, 0, 0, pontas, t < 0.035 ? 0.7 : 1.15 - (t - 0.035) * 5, C);
      p.glow(0, 0, 26 * s, C[4], 0.4 * (1 - u));
    },
  };
}
