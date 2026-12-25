// Alvo derrubado: setas curvas de tombo, baque no chão e pó dos dois lados.
import { efeito, arco, grupo, estrela, cores, hex, seg, ease, smooth } from './mt-base.js';
const TERRA = cores('#b98e66', '#dfc094', '#fffaf0'), TINTA = hex('#4f3530'), PO = cores('#ac9378', '#cfb898', '#eddfc4');
export const { meta, create } = efeito({ name: 'Tombo', duration: 0.95, camada: 'fixa' }, (k) => {
  const d = k.lado;
  k.quando(0.24, () => k.solta(12, 0, 2, 0, (i) => ({ tipo: 'po', g: -8, freio: 3.6, vx: (i % 2 ? 1 : -1) * k.R.range(40, 130), vy: k.R.range(-25, 35), vida: k.R.range(0.45, 0.68), s: k.R.range(4, 7.5) })));
  return {
    tras(p) { k.poeira(p, PO, 0, 0.8); },
    frente(p, t) {
      const u = seg(t, 0, 0.24), v = seg(t, 0.24, 0.42), pl = (r) => ({ cx: 0, cy: -16, ux: 1, uy: 0, vx: 0, vy: 1, r });
      if (t < 0.45) grupo(p, TINTA, 1 - smooth(0.3, 0.45, t), (q) => { for (const [a, R] of [[-2.4, 25], [0.7, 25]]) arco(q, pl(), R, 7, d > 0 ? a : Math.PI - a, d, 1.7 * smooth(0.6, 1, u), 1.9 * ease.outCubic(u) + 0.05, TERRA, 0); });
      if (v > 0 && v < 1) grupo(p, TINTA, 1, (q) => estrela(q, 0, 0, 22 * (1 - v * v), 9, 0, TERRA, 0.55));
    },
  };
});
