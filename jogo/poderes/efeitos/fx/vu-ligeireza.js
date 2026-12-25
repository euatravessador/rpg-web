// Ligeireza: um rasgo de vento gira em volta do boneco e, depois, rastros do próprio corpo escapam para os lados.
import { efeito, arco, grupo, corpo, risco, sombra, cores, hex, seg, ease, smooth, TAU } from './mt-base.js';
const VENTO = cores('#5a5a94', '#8f97c4', '#c2d2e2', '#f4f6f0'), TINTA = hex('#34315e');
export const { meta, create } = efeito({ name: 'Ligeireza', loop: true, duration: 15, camada: 'fixa', parada: [[0.14, 0.04]] }, (k) => {
  k.quando(0.14, () => k.solta(14, 0, 0, 8, (i) => { const a = i / 14 * TAU, c = Math.cos(a), s = Math.sin(a); return { x: c * 20, y: s * 14, vx: c * 60 - s * 130, vy: (s * 60 + c * 130) * 0.74, vz: k.R.range(20, 110), vida: k.R.range(0.3, 0.5), s: k.R.range(3, 5.5), c: VENTO[3] }; }));
  const giro = (p, t, m) => { if (t > 0.75) return; for (let i = 0; i < 3; i++) { const h = 6 + i * 15, u = ease.outCubic(seg(t, 0.03 * i, 0.4 + 0.05 * i)), T = 8 * smooth(0.25, 0.75, t); grupo(p, TINTA, 0.95, (q) => arco(q, k.deitado(h), 27 - i * 4, 7 - i, i * 2, 1, Math.max(T, 8.5 * u - 4.4), 8.5 * u, VENTO, 0), ...(m < 0 ? [-1e4, -h] : [-h, 1e4])); } };
  // cópias do corpo que escapam e somem: fortes na entrada, leves depois
  const rastros = (p, t) => { const forte = 1 - smooth(0.9, 1.4, t); for (let i = 0; i < 4; i++) { const c = (t * (forte > 0.5 ? 2.6 : 1.5) + i / 4) % 1, s = i % 2 ? 1 : -1, X = s * (5 + (17 + 9 * forte) * ease.outCubic(c)); grupo(p, VENTO[0], (0.34 + 0.4 * forte) * (1 - c) * seg(t, 0.1, 0.2), (q) => q.shade(X - 20, -46, X + 20, 6, (x, y, o) => { const d = corpo(x - X, y); if (d < 0) o.c = VENTO[d < -2.2 ? 1 : 2]; })); } };
  return {
    tras(p, t) { sombra(p, 0, 0, 26, 0.2 * seg(t, 0, 0.1) * (1 - smooth(0.6, 1, t))); giro(p, t, -1); rastros(p, t); },
    frente(p, t) {
      giro(p, t, 1); k.lascas(p, VENTO[0]);
      if (t > 0.7) grupo(p, VENTO[0], 0.75, (q) => { for (let i = 0; i < 3; i++) { const c = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1, y = -4 - i * 4; risco(q, s * (24 - 34 * c), y, s * (24 - 34 * c + 15 * Math.sin(c * Math.PI)), y, 2.4, [VENTO[1], VENTO[3]]); } });
    },
  };
});
