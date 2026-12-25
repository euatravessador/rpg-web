// Flechas caindo do alto numa roda no chão: fincam, levantam poeira, tremem e somem.
import { clamp, Rng, Rolos, PISO, POEIRA, hex } from './_base.js';
const PAU = ['#4b3527', '#b98a55'].map(hex), PENA = ['#5b2f33', '#d58b74', '#eee3d0'].map(hex), AR = ['#87a09c', '#e9f2e4'].map(hex), D = POEIRA.map(hex);
export const meta = { name: 'Chuva de flechas', size: [150, 290], origin: [75, 240], duration: 2.3, loop: false, options: { quantas: 20, raio: 46, espalha: 0.85, seed: 13 } };
export function create(o) {
  const R = new Rng(o.seed), ro = new Rolos(o.seed);
  const l = Array.from({ length: o.quantas }, (_, i) => { const a = i * 2.4, r = o.raio * Math.sqrt((i + 0.6) / o.quantas); return { x: Math.cos(a) * r, y: Math.sin(a) * r * PISO, t0: 0.16 + ((i * 7) % o.quantas) / o.quantas * o.espalha, d: R.range(-0.06, 0.06), foi: false }; }).sort((a, b) => a.y - b.y);
  let t = 0;
  const pinta = (p, atras) => { for (const f of l) {
    const k = (t - f.t0) / 0.16, a = 1 - clamp((t - 1.75 - f.t0 * 0.2) / 0.3); if (f.y < 0 !== atras || k < 0 || a <= 0) continue;
    const alto = k < 1 ? (1 - k) * 240 : 0, inc = 0.16 + f.d + (k >= 1 ? Math.sin((t - f.t0) * 60) * 0.12 * Math.exp(-(t - f.t0 - 0.16) * 12) : 0), L = 27, x0 = f.x - alto * 0.16, y0 = f.y - alto, x1 = x0 - inc * L, y1 = y0 - L;
    if (k < 1) { p.line(x1 + 1, y1, x1 - 5, y1 - 34, AR[0]); p.line(x1, y1, x1 - 5, y1 - 26, AR[1]); } else p.ellipse(f.x, f.y, 4, 2, PAU[0], a);
    p.beam(x0, y0, x1, y1, 3, PAU[0], a); p.line(x0, y0, x1, y1, PAU[1], a);
    for (let i = 0; i < 8; i++) { const X = x1 + inc * i, Y = y1 + i - 1, h = i < 2 ? 2 : i > 6 ? 1 : 3; p.rect(X - h - 1, Y, 2 * h + 3, 1, PENA[0], a); p.rect(X - h, Y, h, 1, PENA[2], a); p.rect(X + 1, Y, h, 1, PENA[1], a); }
  } };
  return {
    update(dt) { t += dt; ro.update(dt); for (const f of l) if (!f.foi && t >= f.t0 + 0.16) { f.foi = true; for (let i = 0; i < 3; i++) ro.por({ x: f.x, y: f.y, vx: R.range(-50, 50), vy: R.range(-30, 5), r: R.range(2.4, 4), vida: R.range(0.25, 0.5), C: D, sobe: 8, atras: f.y < 0 }); } },
    drawBack(p) { pinta(p, true); ro.draw(p, true); }, draw(p) { pinta(p, false); ro.draw(p, false); },
  };
}
