// Leque de Adagas, na mão: arco rápido de arremesso.
import { efeito, golpe, grupo } from './mt-base.js';
import { ROXO, TINTA } from './vu-base.js';
export const { meta, create } = efeito({ name: 'Arremesso', duration: 0.4, size: [112, 96], origin: [56, 62] }, (k) => {
  const d = k.lado, g = { pl: k.deitado(17), R: 24, W: 8, a0: k.a - 1.5 * d, vao: 2.8 * d, t0: 0, varre: 0.09, segura: 0.02, some: 0.2, cor: [ROXO[1], ROXO[2], ROXO[4], ROXO[5]] };
  return { frente(p, t) { grupo(p, TINTA, 0.95, (q) => golpe(q, g, t)); } };
});
