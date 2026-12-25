// Adaga: uma estocada fina e curta.
import { efeito, grupo, risco, estrela, seg, ease } from './mt-base.js';
import { ROXO, TINTA } from './vu-base.js';
export const { meta, create } = efeito({ name: 'Estocada', duration: 0.3, size: [112, 96], origin: [56, 62], parada: [[0.05, 0.03]] }, (k) => ({ frente(p, t) {
  const u = ease.outCubic(seg(t, 0, 0.05)), f = seg(t, 0.07, 0.2), v = seg(t, 0.05, 0.19);
  grupo(p, TINTA, 1, (q) => { if (f < 1) risco(q, ...k.em(6, -9, 24), ...k.em(6 + 30 * u, 5 * u, 24 - 13 * u), 6 * (1 - f * 0.6), [ROXO[2], ROXO[4], ROXO[5]], f * 0.9, 1); if (v > 0 && v < 1) estrela(q, ...k.em(33, 4, 13), 10 * (1 - v), 4, 0.3, [ROXO[3], ROXO[5]]); });
} }));
