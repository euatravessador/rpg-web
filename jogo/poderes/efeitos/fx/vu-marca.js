// Marca da Sombra: lâminas escuras se fecham num olho que gira sobre a cabeça do alvo, com o reflexo no chão.
import { efeito, grupo, anel, sombra, cores, seg, ease, smooth, TAU, SY } from './mt-base.js';
import { ROXO, TINTA } from './vu-base.js';
const ROSA = cores('#8a3f66', '#d98aa6', '#fbe4dc');
export const { meta, create } = efeito({ name: 'Marca da Sombra', loop: true, duration: 8, camada: 'fixa', parada: [[0.3, 0.07]] }, (k) => {
  k.quando(0.3, () => k.solta(12, 0, 0, 50, (i) => { const a = i / 12 * TAU, v = k.R.range(50, 120); return { vx: Math.cos(a) * v, vy: 0, vz: Math.sin(a) * v, g: 120, vida: k.R.range(0.25, 0.45), s: k.R.range(3, 5), c: ROXO[4] }; }));
  // três foices em volta de um centro; abre = distância extra do centro
  const foices = (q, cx, cy, r, giro, abre, sy, c) => { for (let i = 0; i < 3; i++) { const b = giro + i * TAU / 3, P = (a, d) => [cx + Math.cos(b + a) * d + Math.cos(b) * abre, cy + (Math.sin(b + a) * d + Math.sin(b) * abre) * sy]; q.poly([P(-0.5, r * 0.5), P(-0.1, r * 0.95), P(0.45, r * 1.12), P(1.15, r * 1.25), P(0.75, r * 0.85), P(0.5, r * 0.5)], c); } };
  return {
    tras(p, t) { const u = ease.outCubic(seg(t, 0.25, 0.6)); sombra(p, 0, 0, 22, 0.28 * u, ROXO[0]); grupo(p, 0, 0.6 * u, (q) => { anel(q, k.deitado(0), 19 * u, 2, [ROXO[1], ROXO[2]]); foices(q, 0, 0, 12 * u, -t * 1.6, 0, SY, ROXO[1]); }); },
    frente(p, t) {
      const u = ease.inQuad(seg(t, 0, 0.3)), f = 1 - smooth(0.7, 1.2, t), e = 0.8 + 0.35 * f, y = -56 + Math.sin(t * 2.6) * 1.5, v = seg(t, 0.3, 0.52);
      grupo(p, ROXO[3], 0.94 * seg(t, 0, 0.1), (q) => {
        foices(q, 0, y, 12 * e, t * 2.4 + (1 - u) * 5, 30 * (1 - u), 0.9, ROXO[0]); foices(q, 0, y, 9.5 * e, t * 2.4 + 0.08 + (1 - u) * 5, 30 * (1 - u) + 1, 0.9, ROXO[1]);
        if (u >= 1) { const pisca = (t % 2.4) > 2.25 ? 0.25 : 1; q.ellipse(0, y, 6.6 * e, 4.6 * e * pisca, ROXO[4]); q.circle(0, y, 3 * e * pisca, ROSA[0]); q.px(-1, y - 1, ROSA[2]); }
      });
      if (v > 0 && v < 1) grupo(p, TINTA, 1 - v, (q) => { anel(q, { cx: 0, cy: y, ux: 1, uy: 0, vx: 0, vy: 0.9 }, 12 + 22 * ease.outCubic(v), 5 * (1 - v) + 1, [ROXO[1], ROSA[1]]); });
      k.lascas(p, ROXO[1]);
    },
  };
});
