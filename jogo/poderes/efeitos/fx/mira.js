// Mira de luneta que fecha girando no corpo e estala. Origem no peito. Dura 0,55 s.
import { cores, clamp, ease, TAU, clarao } from './_base.js';
export const meta = { name: 'Mira', size: [120, 120], origin: [60, 60], duration: 0.55, loop: false, options: { palette: ['#5e3a30', '#a8683c', '#d49a4e', '#ecc475', '#fae6b2', '#fffaf0'] } };
export function create(o) {
  const C = cores(o); let t = 0;
  return { update(dt) { t += dt; }, draw(p) {
    const k = ease.outQuart(clamp(t / 0.36)), r = 52 - 32 * k, g = (1 - k) * 2.4, a = t > 0.45 ? (0.55 - t) / 0.1 : 1;
    p.ring(0, 0, r + 1.5, 5, C[0], a); p.ring(0, 0, r, 2.2, C[4], a);
    for (let i = 0; i < 4; i++) { const b = g + i * TAU / 4, x = Math.cos(b), y = Math.sin(b); p.beam(x * r * 0.55, y * r * 0.55, x * (r + 7), y * (r + 7), 4.4, C[0], a); p.beam(x * r * 0.57, y * r * 0.57, x * (r + 6), y * (r + 6), 1.8, C[5], a); }
    if (t > 0.34 && t < 0.48) clarao(p, 0, 0, [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i * TAU / 8, i % 2 ? 9 : 26]), 1.1 - (t - 0.34) * 6, C);
  } };
}
