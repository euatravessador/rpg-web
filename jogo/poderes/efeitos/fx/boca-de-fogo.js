// Clarão na boca da arma, virado para a direita: leque de pontas, depois fumaça clara empurrada para a frente.
import { cores, fit, Rolos, Rng, Particles, P, clarao, POEIRA } from './_base.js';
export const meta = { name: 'Boca de fogo', size: [170, 120], origin: [44, 60], duration: 1.1, loop: false, options: { palette: ['#6b382c', '#b85a36', '#dd8a45', '#efb560', '#fae0a0', '#fffaf0'], poeira: POEIRA, tam: 1, seed: 6 } };
export function create(o) {
  const C = cores(o), D = fit(o.poeira, 5), R = new Rng(o.seed), s = o.tam, ro = new Rolos(o.seed), ps = new Particles({ rng: R, sparks: [C[5], C[4], C[3], C[1]] });
  const pontas = [[-0.95, 11], [-0.42, 25], [0, 44], [0.42, 25], [0.95, 11], [2.2, 7], [Math.PI, 9], [4.1, 7]].map(([a, L]) => [a, L * s * R.range(0.9, 1.1)]);
  for (let i = 0; i < 5 + 5 * s; i++) ro.por({ x: 4 * s, vx: R.range(20, 230) * s, vy: R.range(-60, 60) * s, r: R.range(3, 5.5) * s, vida: R.range(0.22, 0.6), espera: 0.05 + R.range(0, 0.05), C: D, sobe: 12, freio: 5 });
  for (let i = 0; i < 10 * s; i++) { const a = R.range(-0.45, 0.45), v = R.range(180, 420); ps.spawn(P.SPARK, 6 * s, 0, Math.cos(a) * v, Math.sin(a) * v, R.range(0.12, 0.35)); }
  let t = 0;
  return { update(dt) { t += dt; ro.update(dt); ps.update(dt); }, draw(p) {
    ro.draw(p); ps.draw(p);
    if (t < 0.16) clarao(p, 2 * s, 0, pontas, t < 0.035 ? 0.8 : 1.15 - (t - 0.035) * 5, C);
    p.glow(8 * s, 0, 40 * s, C[4], 0.5 * Math.max(0, 1 - t / 0.16));
  } };
}
