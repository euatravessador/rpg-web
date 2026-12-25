// Corte Duplo: dois riscos finos que se cruzam no alvo; ao fechar o X, ele brilha e parte.
import { efeito, grupo, risco, estrela, cores, seg, ease, smooth } from './mt-base.js';
import { ROXO, TINTA } from './vu-base.js';
const ROSA = cores('#8a4a70', '#c98aa4', '#f0cfd2', '#fffaf4'), T = [0.05, 0.19];
export const { meta, create } = efeito({ name: 'Corte Duplo', duration: 0.75, parada: [[T[0] + 0.05, 0.03], [T[1] + 0.05, 0.07]] }, (k) => {
  const [x, y] = k.em(29, 0, 17), d = k.lado;
  T.forEach((h, i) => k.quando(h + 0.05, () => k.solta(i ? 14 : 5, ...k.em(29), 17, () => { const s = k.R.sign(), v = k.R.range(40, i ? 170 : 110); return { vx: s * v * 0.8, vy: k.R.range(-30, 30), vz: k.R.range(-20, 150), vida: k.R.range(0.2, 0.42), s: k.R.range(2.5, 5), c: i ? ROSA[3] : ROXO[5] }; })));
  return { frente(p, t) {
    const v = seg(t, T[1] + 0.05, T[1] + 0.25), abre = 7 * ease.outCubic(seg(t, 0.36, 0.6));
    T.forEach((h, i) => { const u = ease.outCubic(seg(t, h, h + 0.05)), f = smooth(0.36, 0.6, t), s = i ? -1 : 1, c = i ? [ROSA[0], ROSA[1], ROSA[2], ROSA[3]] : [ROXO[1], ROXO[2], ROXO[4], ROXO[5]]; if (u <= 0 || f >= 1) return;
      const x0 = x - 30 * d * s, y0 = y - 23, x1 = x + 30 * d * s, y1 = y + 21;
      grupo(p, TINTA, 1 - f * 0.6, (q) => { risco(q, x0, y0 - abre * i, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - abre * i, (9 + 4 * Math.max(0, 1 - v * 2) * (v > 0 ? 1 : 0)) * (1 - f), c); }); });
    if (v > 0 && v < 1) grupo(p, TINTA, 1, (q) => estrela(q, x, y, 19 * (1 - v * v), 4, Math.PI / 4, [ROSA[1], ROSA[2], ROSA[3]]));
    k.lascas(p, ROXO[1]);
  } };
});
