// Estalo do acerto, desenhado no lugar do alvo e por cima dele: estrela, risco de força e lascas.
// opcoes: r (tamanho), cor [contorno, fora, meio, miolo], pontas.
import { efeito, grupo, estrela, cores, seg, SY } from './mt-base.js';
export const { meta, create } = efeito({ name: 'Acerto', duration: 0.42, size: [112, 96], origin: [56, 62], camada: 'fixa', options: { r: 13, pontas: 7, cor: ['#4d2a30', '#c9805a', '#fbe9b8', '#fffaf0'] } }, (k, o) => {
  const [tinta, fora, meio, miolo] = cores(...o.cor);
  k.solta(Math.round(o.r * 0.5), 0, 4, 18, () => { const a = k.a + k.R.range(-1.5, 1.5), v = o.r * k.R.range(3, 9); return { vx: Math.cos(a) * v, vy: Math.sin(a) * v * SY, vz: k.R.range(0, 110), vida: k.R.range(0.18, 0.38), s: 2 + o.r * k.R.range(0.08, 0.2), c: miolo }; });
  return { frente(p, t) { const v = seg(t, 0.03, 0.19); if (v < 1) grupo(p, tinta, 1, (q) => estrela(q, 0, -17, o.r * (1 - v * v), o.pontas, k.a + o.r, [fora, meio, miolo])); k.lascas(p, fora); } };
});
