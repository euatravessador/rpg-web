// Adaga cravada: estalo pequeno em quatro pontas.
import { efeito, grupo, estrela, seg } from './mt-base.js';
import { ROXO, TINTA } from './vu-base.js';
export const { meta, create } = efeito({ name: 'Adaga crava', duration: 0.4, size: [112, 96], origin: [56, 62], camada: 'fixa' }, (k) => {
  k.solta(6, 0, 0, 0, () => { const a = k.a + Math.PI + k.R.range(-0.9, 0.9), v = k.R.range(40, 120); return { z: 12, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.74, vz: k.R.range(10, 90), vida: k.R.range(0.18, 0.36), s: k.R.range(2.5, 4), c: ROXO[5] }; });
  return { frente(p, t) { const v = seg(t, 0, 0.2); if (v < 1) grupo(p, TINTA, 1, (q) => { estrela(q, 0, -12, 13 * (1 - v * v), 6, k.a + 0.4, [ROXO[2], ROXO[4], ROXO[5]]); }); k.lascas(p, ROXO[1]); } };
});
