// Atordoado: três estrelinhas rodando sobre a cabeça do alvo.
import { efeito, grupo, estrela, cores, hex, seg, smooth, TAU } from './mt-base.js';
const OURO = cores('#d9a35a', '#f6e0a0'), TINTA = hex('#6a4030');
export const { meta, create } = efeito({ name: 'Atordoado', duration: 1.1, size: [112, 96], origin: [56, 62], camada: 'fixa' }, () => {
  const roda = (p, t, m) => grupo(p, TINTA, seg(t, 0, 0.1) * (1 - smooth(0.9, 1.1, t)), (q) => { for (let i = 0; i < 3; i++) { const a = t * 7 + i * TAU / 3, s = Math.sin(a); if (s * m >= 0) estrela(q, Math.cos(a) * 13, -46 + s * 5, 5.5 + s, 5, t * 3 + i, OURO); } });
  return { tras(p, t) { roda(p, t, -1); }, frente(p, t) { roda(p, t, 1); } };
});
