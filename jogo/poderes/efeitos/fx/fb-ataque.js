// Soco simples: vulto curto do punho e uma estrela pequena de pancada.
import { efeito, grupo, estrela, risco, anel, cores, hex, seg, ease } from './mt-base.js';
const BRONZE = cores('#a5583e', '#d98f5c', '#f2cf94', '#fffaf0'), TINTA = hex('#552c2c');
export const { meta, create } = efeito({ name: 'Soco', duration: 0.4, size: [112, 96], origin: [56, 62], parada: [[0.07, 0.04]] }, (k) => {
  const [x, y] = k.em(27, 0, 17);
  return { frente(p, t) {
    const u = seg(t, 0, 0.07), v = seg(t, 0.06, 0.24);
    if (t < 0.18) grupo(p, TINTA, 1, (q) => { const f = seg(t, 0.07, 0.18); risco(q, ...k.em(4 + 18 * f, 0, 17), ...k.em(6 + 21 * u, 0, 17), 9 * (1 - f), [BRONZE[1], BRONZE[2], BRONZE[3]]); });
    if (v > 0 && v < 1) { grupo(p, BRONZE[0], 1 - v, (q) => anel(q, k.traves(27, 17), 5 + 11 * ease.outCubic(v), 3 * (1 - v) + 1, [BRONZE[1], BRONZE[3]]));
      grupo(p, TINTA, 1, (q) => estrela(q, x, y, 14 * (1 - v * v), 6, 0.5, [BRONZE[1], BRONZE[2], BRONZE[3]])); }
  } };
});
