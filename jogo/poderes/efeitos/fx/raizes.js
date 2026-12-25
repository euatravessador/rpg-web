// Raízes que saem do chão, enrolam no alvo e apertam. Origem no pé do alvo; dura quanto a parte mandar.
import { clamp, ease, hex, TAU, PISO, Rng, folha, FOLHAS, Rolos, POEIRA } from './_base.js';
export const meta = { name: 'Raízes', size: [110, 100], origin: [55, 72], duration: 1, loop: true, options: { raio: 14, seed: 16 } };
const K = ['#3f3023', '#6f5237', '#9a7549', '#c4a06a'].map(hex), D = POEIRA.map(hex);
export function create(o) {
  const R = new Rng(o.seed), ro = new Rolos(o.seed); let t = 0;
  const r = Array.from({ length: 4 }, (_, i) => ({ a: i * TAU / 4 + R.range(-0.2, 0.2), v: i % 2 ? 1 : -1, h: R.range(12, 23), g: R.range(0.85, 1.15), t0: i * 0.03 }));
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ro.por({ x: Math.cos(a) * 14, y: Math.sin(a) * 10, vx: Math.cos(a) * R.range(20, 100), vy: Math.sin(a) * R.range(15, 70), r: R.range(2, 6), vida: R.range(0.2, 0.45), C: D, atras: Math.sin(a) < 0 }); }
  const lado = (p, atras) => {
    for (const q of r) {
      const g = ease.outQuart(clamp((t - q.t0) / 0.3)), n = 44, aperta = 1 - 0.1 * Math.max(0, Math.sin(t * 4)) * clamp(t - 0.3), pts = [];
      for (let i = 0; i <= n * g; i++) { const u = i / n, a = q.a + q.v * u * q.g * TAU, rr = (u < 0.18 ? o.raio + (0.18 - u) * 85 : o.raio * (1 - u * 0.3)) * aperta; pts.push([Math.cos(a) * rr, Math.sin(a) * rr * PISO * (1 - u * 0.4) - Math.max(0, u - 0.1) * q.h, Math.sin(a), 3 * (1 - u * 0.75) * Math.min(1, u * 14 + 0.4)]); }
      for (const [dw, c, dx] of [[1.3, 0, 0], [0, 1, 0], [-1.6, 3, -0.8]]) for (const [x, y, s, w] of pts) if (s < 0 === atras && w + dw > 0.4) p.circle(x + dx, y + dx, (w + dw) * 0.8, K[atras && c === 3 ? 2 : c]);
      const f = pts[Math.floor(pts.length * 0.62)]; if (t > 0.35 && f && f[2] < 0 === atras) folha(p, f[0] + 3 * q.v, f[1] - 3, q.a + q.v, 4 * clamp((t - 0.35) / 0.15), FOLHAS[0]);
    }
    ro.draw(p, atras);
  };
  return { update(dt) { t += dt; ro.update(dt); }, drawBack(p) { lado(p, true); }, draw(p) { lado(p, false); } };
}
