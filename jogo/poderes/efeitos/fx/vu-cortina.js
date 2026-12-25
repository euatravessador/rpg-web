// Cortina de Fumaça: uma bomba estala no chão e a nuvem roxa sobe, engole o boneco e se rasga em fiapos.
import { efeito, grupo, estrela, nuvem, sombra, seg, ease, smooth, mix } from './mt-base.js';
import { ROXO, TINTA } from './vu-base.js';
const CLARO = mix(ROXO[1], ROXO[2], 0.5);
export const { meta, create } = efeito({ name: 'Cortina de Fumaça', duration: 1.9, camada: 'fixa', parada: [[0.12, 0.04]] }, (k) => {
  const R = k.R, b = Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, d = Math.sqrt((i % 13 + 0.5) / 13), alto = i >= 13; return { a, d: (alto ? 21 : 33) * d, z: alto ? R.range(20, 36) : R.range(2, 12), r: R.range(11, 16.5) * (alto ? 0.95 : 1), t: 0.12 + R.range(0, 0.12) + (alto ? 0.08 : 0), f: R.range(1.0, 1.35) }; });
  const bolas = (t, m) => b.map((o) => { const u = ease.outCubic(seg(t, o.t, o.t + 0.3)), f = smooth(o.f, o.f + 0.5, t), a = o.a + t * 0.9, y = Math.sin(a) * o.d * 0.7; if (u <= 0 || (y < 0 ? -1 : 1) !== m) return [0, 0, 0]; return [Math.cos(a) * o.d * (u + f * 0.5), y * u - o.z * u - 12 * f, o.r * u * (1 - f)]; });
  return {
    tras(p, t) { const s = seg(t, 0.1, 0.3) * (1 - smooth(1.2, 1.8, t)); sombra(p, 0, 0, 42, 0.32 * s, ROXO[0]); grupo(p, TINTA, 0.92, (q) => nuvem(q, bolas(t, -1), [ROXO[0], ROXO[1], CLARO])); },
    frente(p, t) {
      grupo(p, TINTA, 0.92, (q) => nuvem(q, bolas(t, 1), [ROXO[1], CLARO, ROXO[2]]));
      if (t < 0.13) { const u = seg(t, 0, 0.12); grupo(p, TINTA, 1, (q) => { q.circle(12 * (1 - u) * k.lado, -22 + 22 * u * u, 3.2, ROXO[2]); q.circle(12 * (1 - u) * k.lado - 1, -23 + 22 * u * u, 1.3, ROXO[4]); }); }
      const v = seg(t, 0.12, 0.28); if (v > 0 && v < 1) grupo(p, TINTA, 1, (q) => estrela(q, 0, 0, 27 * (1 - v * v), 9, 0.2, [ROXO[2], ROXO[4], ROXO[5]], 0.7));
    },
  };
});
