// Espinhos de pedra que rompem o chão em cacho, seguram e afundam em farelo. Rompe em 0,34 s; os menores logo depois.
import { cores, fit, clamp, ease, Rng, crystal, Bits, B, Rolos, PISO, POEIRA, TAU, noise } from './_base.js';
export const meta = { name: 'Pedra', size: [170, 170], origin: [85, 125], duration: 2.7, loop: false, options: { palette: ['#3b322f', '#5a4c44', '#74645a', '#8f7d6c', '#ab9781', '#c8b498', '#e2d2b4', '#f6ecd6'], altura: 58, seed: 17 } };
export function create(o) {
  const C = cores(o, 8), D = fit(POEIRA, 5), R = new Rng(o.seed), ro = new Rolos(o.seed), bits = new Bits({ ground: (x) => 6 + 14 * noise(x * 0.6, 4) }), T0 = 0.34, DESCE = 2.05;
  const l = [{ x: 0, y: 0, h: o.altura, w: 21, lean: 4, t0: T0, foi: false }];
  for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU + 0.35, r = i % 2 ? R.range(19, 25) : R.range(33, 41), h = o.altura * (i % 2 ? R.range(0.42, 0.62) : R.range(0.22, 0.36)); l.push({ x: Math.cos(a) * r, y: Math.sin(a) * r * PISO, h, w: h * 0.36 + 4, lean: Math.cos(a) * h * 0.4, t0: T0 + r * 0.0032, foi: false }); }
  l.sort((a, b) => a.y - b.y);
  let t = 0;
  const pinta = (p, atras) => { for (const c of l) {
    if (c.y < -1 !== atras || t < c.t0) continue;
    const g = ease.outBack(clamp((t - c.t0) / 0.11), 2) * (1 - ease.inQuad(clamp((t - DESCE - c.t0 * 0.3) / 0.35))); if (g <= 0.03) continue;
    p.ellipse(c.x, c.y + 1, c.w * 0.8, c.w * 0.28, C[0]); p.ellipse(c.x, c.y, c.w * 0.66, c.w * 0.2, C[2]);
    crystal(p, c.x, c.y, c.h * g, c.w, c.lean * g, C, { white: t < c.t0 + 0.034 });
    for (let k = 1; k < 4; k++) { const u = k * 0.2 + 0.05, y = c.y - c.h * g * u; if (c.h * g > 20) p.line(c.x + c.lean * g * u - c.w * 0.32 * (1 - u), y, c.x + c.lean * g * u, y + 3, C[1]); } // veios
  } };
  return {
    update(dt) {
      t += dt; ro.update(dt); bits.update(dt);
      for (const c of l) if (!c.foi && t >= c.t0) {
        c.foi = true;
        for (let i = 0; i < 3 + c.h / 9; i++) { const a = -Math.PI / 2 + R.range(-1.1, 1.1), v = R.range(100, 260); bits.add({ kind: B.CHUNK, x: c.x, y: c.y - 3, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: R.range(0, 6), va: R.range(-14, 14), s: R.range(1.6, 3.6), ramp: [C[0], C[2], C[4], C[5], C[6]], g: 0.8, bounce: 0.3, life: R.range(0.6, 1.2) }); }
        for (let i = 0; i < 2; i++) ro.por({ x: c.x, y: c.y + 2, vx: c.x * R.range(1, 3) + R.range(-40, 40), vy: c.y * R.range(1, 2.5) - R.range(0, 20), r: R.range(3, 5.5), vida: R.range(0.25, 0.5), C: D, sobe: 8, atras: c.y < -1 });
      }
      if (t > DESCE && t < DESCE + 0.4 && R.chance(0.25)) { const c = R.pick(l); ro.por({ x: c.x + R.range(-6, 6), y: c.y, r: R.range(3, 6), vida: 0.35, C: D, atras: c.y < -1 }); }
    },
    drawBack(p) { pinta(p, true); ro.draw(p, true); }, draw(p) { pinta(p, false); ro.draw(p, false); bits.draw(p); },
  };
}
