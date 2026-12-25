// Força se juntando na ponta da arma antes de sair: ciscos entrando em espiral e uma bola que cresce.
import { cores, clamp, Rng, TAU, WHITE } from './_base.js';
export const meta = { name: 'Carga', size: [70, 70], origin: [35, 35], duration: 0.42, loop: false, options: { palette: ['#43456f', '#6a6fae', '#8f9bd6', '#b6c5ee', '#dfe9fb', '#ffffff'], raio: 6, seed: 5 } };
export function create(o) {
  const C = cores(o), R = new Rng(o.seed), T = meta.duration, m = Array.from({ length: 14 }, () => ({ a: R.range(0, TAU), d: R.range(18, 32), t0: R.range(0, 0.16), v: R.range(2, 5) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const fim = clamp((T - t) / 0.05), r = o.raio * (0.25 + 0.75 * (t / T)) * (1 + 0.12 * Math.sin(t * 60)) * fim;
      for (const q of m) {
        const k = (t - q.t0) / (T - 0.06 - q.t0); if (k <= 0 || k >= 1) continue;
        for (let j = 0; j < 5; j++) { const kk = Math.max(0, k - j * 0.045), d = q.d * (1 - kk * kk), a = q.a + kk * q.v; p.circle(Math.cos(a) * d, Math.sin(a) * d, 1.6 - j * 0.25, j ? C[2] : C[1]); }
      }
      if (r < 0.4) return;
      p.circle(0, 0, r + 1.2, C[0]); p.circle(0, 0, r, C[2]); p.circle(-r * 0.15, -r * 0.2, r * 0.72, C[4]); p.circle(-r * 0.2, -r * 0.25, r * 0.4, WHITE);
      p.glow(0, 0, 14 + r * 2, C[3], 0.4 * fim);
    },
  };
}
