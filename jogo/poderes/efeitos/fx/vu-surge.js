// Passo Sombrio, chegada: o vulto brota atrás do alvo e dá dois talhos. Desenhado nos pés do alvo.
import { efeito, grupo, risco, estrela, sombra, cores, seg, ease, smooth, SY } from './mt-base.js';
import { ROXO, TINTA, vulto } from './vu-base.js';
const ROSA = cores('#8a4a70', '#d79bb0', '#fffaf4');
export const { meta, create } = efeito({ name: 'Surge atrás', duration: 0.95, camada: 'fixa', parada: [[0.18, 0.08]] }, (k) => {
  const [x, y] = k.em(24), d = k.lado, atras = y < 0;
  k.quando(0.02, () => k.solta(9, x, y, 2, () => ({ tipo: 'po', g: -25, freio: 3, vx: k.R.range(-60, 60), vy: k.R.range(-30, 30), vida: k.R.range(0.35, 0.6), s: k.R.range(4, 7) })));
  k.quando(0.18, () => k.solta(13, 0, 0, 18, () => { const v = k.R.range(40, 160); return { vx: -k.ca * v + k.R.range(-50, 50), vy: -k.sa * v * SY, vz: k.R.range(0, 140), vida: k.R.range(0.2, 0.45), s: k.R.range(3, 5.5), c: ROSA[2] }; }));
  const chega = (p, t) => {
    const u = ease.outBack(seg(t, 0.02, 0.13)), f = smooth(0.42, 0.7, t); if (u <= 0 || f >= 1) return;
    k.poeira(p, [ROXO[1], ROXO[2], ROXO[3]], TINTA, 0.75);
    grupo(p, ROXO[3], 0.95 * (1 - f), (q) => vulto(q, x + 6 * f * d, y, -d, seg(t, 0.12, 0.18), ROXO, Math.max(0.2, u)));
  };
  return {
    tras(p, t) { const u = ease.outCubic(seg(t, 0, 0.12)) * (1 - smooth(0.5, 0.9, t)); sombra(p, x, y, 24 * u, 0.35 * u, ROXO[0]); grupo(p, ROXO[1], 0.9, (q) => q.ellipse(x, y, 18 * u, 18 * u * SY, ROXO[0])); if (atras) chega(p, t); },
    frente(p, t) {
      if (!atras) chega(p, t);
      const v = seg(t, 0.18, 0.4), u = ease.outCubic(seg(t, 0.13, 0.18));
      if (u > 0 && v < 1) grupo(p, TINTA, 1, (q) => { for (const s of [0, 1]) risco(q, 28 * d, -34 + s * 13, (28 - 58 * u) * d, -14 + s * 13, (8 - s * 2) * (1 - v), [ROXO[2], ROSA[1], ROSA[2]], 0, 1); if (v > 0) estrela(q, 0, -18, 18 * (1 - v), 6, 0.5, [ROSA[0], ROSA[1], ROSA[2]]); });
      k.lascas(p, ROXO[1]);
    },
  };
});
