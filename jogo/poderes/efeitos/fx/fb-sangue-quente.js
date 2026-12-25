// Sangue Quente: o corpo pulsa vermelho duas vezes e os dois punhos ficam acesos, soltando vapor.
import { efeito, grupo, anel, corpo, sombra, cores, hex, seg, ease, smooth } from './mt-base.js';
const RUBRO = cores('#8f3440', '#c4524a', '#e88f6a', '#fbd9a8', '#fffaf0'), TINTA = hex('#4c1f30'), VAPOR = cores('#c9b3ae', '#e2d2c8', '#f8efe4');
export const { meta, create } = efeito({ name: 'Sangue Quente', loop: true, duration: 15, camada: 'fixa', parada: [[0.12, 0.05]] }, (k) => {
  const R = k.R, maos = [-10, 10]; let conta = 0;
  for (const h of [0.12, 0.42]) k.quando(h, () => k.solta(16, 0, 0, 14, (i) => { const a = i / 16 * 6.28; return { tipo: 'brasa', g: -60, freio: 2.5, x: Math.cos(a) * 9, y: Math.sin(a) * 6, vx: Math.cos(a) * 80, vy: Math.sin(a) * 55, vz: R.range(20, 80), vida: R.range(0.4, 0.8), s: R.range(1, 2), c: R.pick(RUBRO.slice(1, 4)) }; }));
  return {
    anda(dt, t) { for (conta += dt * (t < 0.9 ? 26 : 9); conta > 1; conta--) k.solta(1, R.pick(maos) + R.range(-2, 2), 2, 17, () => ({ tipo: 'po', g: -45, freio: 1.4, vx: R.range(-9, 9), vz: R.range(8, 22), vida: R.range(0.6, 1), s: R.range(2.6, 4.4) })); },
    tras(p, t) {
      sombra(p, 0, 0, 26, 0.2 * seg(t, 0, 0.12) * (1 - smooth(0.6, 1, t)), RUBRO[0]);
      for (const h of [0.12, 0.42]) { const v = seg(t, h, h + 0.4); if (v > 0 && v < 1) { grupo(p, TINTA, 0.9 * (1 - v), (q) => anel(q, k.deitado(1), 12 + 42 * ease.outCubic(v), 9 * (1 - v) + 1, [RUBRO[0], RUBRO[1], RUBRO[2], RUBRO[3]]));
        grupo(p, RUBRO[0], 0.75 * (1 - v), (q) => q.shade(-36, -64, 36, 18, (x, y, o) => { const d = corpo(x, y) - 1 - 10 * v; if (d < 0 || d > 4) return; o.c = RUBRO[d < 1.5 ? 3 : 2]; })); } }
      k.poeira(p, VAPOR, 0, 0.6);
    },
    frente(p, t) {
      const f = ease.outBack(seg(t, 0.1, 0.3)) * (t < 0.9 ? 1.35 : 1);
      grupo(p, TINTA, 0.88, (q) => { for (const [j, c] of [[1, RUBRO[1]], [0.68, RUBRO[2]], [0.36, RUBRO[3]]]) for (const x of maos) { const m = Math.sin(t * 21 + x), r = (4.3 + 0.5 * m) * f * j; q.circle(x, -13, r, c); q.poly([[x - r * 0.85, -14], [x + m * 1.5, -14 - r * 2.3], [x + r * 0.85, -14]], c); } });
      grupo(p, RUBRO[0], 1, (q) => k.cacos(q, 'brasa'));
    },
  };
});
