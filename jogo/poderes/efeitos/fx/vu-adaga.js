// Adaga arremessada: gira pouco, com rastro roxo fino. Repete enquanto voa; quem move é o motor.
import { efeito, grupo, risco, seg } from './mt-base.js';
import { ROXO, TINTA, adaga } from './vu-base.js';
export const { meta, create } = efeito({ name: 'Adaga voando', loop: true, duration: 1, size: [112, 96], origin: [56, 62], camada: 'fixa' }, (k) => {
  const giro = Math.atan2(k.sa * 0.74, k.ca), c = Math.cos(giro), s = Math.sin(giro);
  return { frente(p, t) { const L = 29 * seg(t, 0, 0.1);
    grupo(p, ROXO[2], 0.6, (q) => { for (const j of [-1, 1]) risco(q, -c * L - s * j * 2, -s * L + c * j * 2, -c * 4 - s * j * 2, -s * 4 + c * j * 2, 3, [ROXO[3], ROXO[4]]); });
    grupo(p, TINTA, 1, (q) => adaga(q, 0, 0, giro + Math.sin(t * 40) * 0.08, 1.15)); } };
});
