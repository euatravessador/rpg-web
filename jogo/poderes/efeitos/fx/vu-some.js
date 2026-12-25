// Passo Sombrio, saída: o corpo vira vulto, afunda numa poça de sombra e deixa fumaça. O boneco deve sumir em 0,10 s.
import { efeito, grupo, sombra, corpo, seg, ease, smooth, SY } from './mt-base.js';
import { ROXO, TINTA } from './vu-base.js';
export const { meta, create } = efeito({ name: 'Some na sombra', duration: 0.85, camada: 'fixa' }, (k) => {
  k.quando(0.1, () => k.solta(13, 0, 0, 6, (i) => ({ tipo: 'po', g: -30, freio: 3, x: k.R.range(-10, 10), y: k.R.range(-6, 6), z: k.R.range(0, 26), vx: k.R.range(-55, 55), vy: k.R.range(-20, 20), vida: k.R.range(0.4, 0.7), s: k.R.range(4.5, 8) })));
  return {
    tras(p, t) { const u = ease.outCubic(seg(t, 0, 0.12)) * (1 - smooth(0.4, 0.75, t)); sombra(p, 0, 0, 30 * u, 0.4 * u, ROXO[0]); grupo(p, ROXO[1], 0.95, (q) => { q.ellipse(0, 0, 22 * u, 22 * u * SY, ROXO[0]); q.ellipse(0, 1, 13 * u, 9 * u, ROXO[1]); }); },
    frente(p, t) {
      const a = 1 - seg(t, 0.1, 0.34); // a silhueta estica e escorre para a poça
      if (a > 0) grupo(p, ROXO[3], 0.95 * seg(t, 0, 0.06), (q) => { const e = Math.max(0.05, a), larg = 1 + 0.9 * (1 - a); q.shade(-34, -46, 34, 10, (x, y, o) => { const onda = Math.sin(y * 0.7 + t * 40) * 3 * (1 - a); if (corpo((x + onda) / larg, (y - 1) / e) < 0.6) o.c = ROXO[y < -28 * e ? 1 : 0]; }); });
      k.poeira(p, [ROXO[1], ROXO[2], ROXO[3]], TINTA, 0.82);
    },
  };
});
