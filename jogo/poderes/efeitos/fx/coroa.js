// Cristais de gelo brotando em círculo em volta do boneco, na perspectiva da câmera: os de trás atrás dele, os da frente na frente.
import { cores, clamp, Rng, crystal, Bits, B, Particles, P, PISO, TAU, ease, smooth } from './_base.js';
export const meta = { name: 'Coroa de gelo', size: [200, 200], origin: [100, 118], duration: 2.5, loop: false, options: { palette: ['#3f5078', '#56719f', '#7596bd', '#98bcd5', '#bddbe6', '#dff0f2', '#f6fcfb', '#ffffff'], raio: 54, quantos: 12, comeca: 0.3, seed: 8 } };
export function create(o) {
  const C = cores(o, 8), R = new Rng(o.seed), T0 = o.comeca, QUEBRA = 1.75, l = [];
  const bits = new Bits({ ground: (x) => 34 * Math.cos(x / 60) }), ps = new Particles({ rng: R, ground: () => 60 });
  for (let i = 0; i < o.quantos * 2; i++) { // roda de fora e, entre eles, lascas menores por dentro
    const a = (i / (o.quantos * 2)) * TAU + 0.13, fora = i % 2 === 0, r = o.raio * (fora ? R.range(0.95, 1.05) : R.range(0.74, 0.84)), h = fora ? R.range(27, 38) : R.range(12, 18);
    l.push({ x: Math.cos(a) * r, y: Math.sin(a) * r * PISO, h, w: fora ? R.range(10, 13) : R.range(6, 8), lean: Math.cos(a) * h * 0.38, t0: T0 + (fora ? 0 : 0.05) + ((i * 5) % 7) * 0.012, foi: false, ph: R.next() });
  }
  l.sort((a, b) => a.y - b.y);
  let t = 0, quebrou = false;
  const lascas = (c, n) => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + R.range(-1.3, 1.3), v = R.range(60, 190); bits.add({ kind: B.CHUNK, x: c.x, y: c.y - R.range(0, c.h * 0.7), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.7, a: R.range(0, 6), va: R.range(-16, 16), s: R.range(1.2, 2.8), ramp: [C[0], C[2], C[4], C[6], C[7]], life: R.range(0.4, 0.75) }); } };
  const pinta = (p, atras) => {
    if (t > QUEBRA) return;
    for (const c of l) {
      if (c.y < 0 !== atras || t < c.t0) continue;
      const g = ease.outBack(clamp((t - c.t0) / 0.13), 2.4), s = (((t - c.t0) * 0.8 + c.ph) % 1.4) / 0.5, treme = t > QUEBRA - 0.18 ? Math.sin(t * 90 + c.ph * 9) * 0.8 : 0;
      p.ellipse(c.x, c.y + 1, c.w * 0.75, 3, C[1]);
      crystal(p, c.x + treme, c.y, c.h * g, c.w, c.lean * g, C, { white: t < c.t0 + 0.035, glint: s <= 1 ? s : -1 });
    }
  };
  return {
    update(dt) {
      t += dt; bits.update(dt); ps.update(dt);
      for (const c of l) if (!c.foi && t >= c.t0) { c.foi = true; lascas(c, 2); ps.spawn(P.VAPOUR, c.x, c.y, c.x * 0.8, c.y * 0.6, R.range(0.5, 0.9), C[5], R.range(4, 7)); }
      if (!quebrou && t >= QUEBRA) { quebrou = true; for (const c of l) { lascas(c, 5); ps.spawn(P.VAPOUR, c.x, c.y - 6, 0, -8, R.range(0.4, 0.7), C[5], R.range(5, 8)); } }
      if (t > T0 && t < QUEBRA && R.chance(0.08)) { const c = R.pick(l); ps.spawn(P.STAR, c.x + c.lean * 0.6, c.y - c.h * R.range(0.3, 0.9), 0, -4, 0.4, C[7], R.range(1.5, 3)); }
    },
    drawBack(p) { pinta(p, true); ps.draw(p, 'back'); },
    draw(p) { pinta(p, false); bits.draw(p); ps.draw(p, 'front'); const k = clamp((t - T0) / 0.05) * (1 - smooth(T0 + 0.05, T0 + 0.4, t)); if (k) p.glow(0, -10, 80, C[4], 0.35 * k); },
  };
}
