// Barrilzinho de pólvora girando no ar, com o pavio aceso.
import { Rng, Particles, P, hex } from './_base.js';
export const meta = { name: 'Barril', size: [64, 64], origin: [32, 32], duration: 1, loop: true, options: { seed: 14 } };
const M = ['#46301f', '#7a5233', '#a8764a', '#cf9f66', '#4c5058', '#8f959b', '#a94f38', '#fffaf0', '#f3cd82'].map(hex);
export function create(o) {
  const R = new Rng(o.seed), ps = new Particles({ rng: R, sparks: ['#fffaf0', '#f3cd82', '#e5a155', '#a94f38'] }); let t = 0;
  return {
    update(dt) { t += dt; ps.update(dt); const a = t * 9; if (R.chance(0.3)) ps.spawn(P.SPARK, Math.sin(a) * 15, -Math.cos(a) * 15, R.range(-60, 60), R.range(-80, 20), R.range(0.15, 0.3)); },
    draw(p) {
      const a = t * 9, ca = Math.cos(a), sa = Math.sin(a), H = 11;
      p.each(-16, -16, 16, 16, (x, y, sx, sy) => {
        const u = x * ca + y * sa, v = -x * sa + y * ca, w = 8.5 - (v / H) ** 2 * 2.2; if (Math.abs(v) > H + 1 || Math.abs(u) > w + 1) return;
        p.put(sx, sy, Math.abs(v) > H || Math.abs(u) > w ? M[0] : Math.abs(Math.abs(v) - 6.5) < 1.3 ? (u < -1 ? M[5] : M[4]) : (u + 30) % 4 < 0.9 ? M[1] : u < -2.5 ? M[3] : M[2], 1);
      });
      p.beam(sa * 11, -ca * 11, sa * 15, -ca * 15, 2, M[0]); p.circle(sa * 16, -ca * 16, 2.6, M[6]); p.circle(sa * 16, -ca * 16, 1.5, M[7]); ps.draw(p); p.glow(sa * 16, -ca * 16, 9, M[8], 0.5);
    },
  };
}
