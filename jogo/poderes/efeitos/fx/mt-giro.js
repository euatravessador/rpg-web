// Giro de Lâmina: duas voltas de aço em anel, metade atrás e metade na frente do boneco, com pó sugado do chão.
import { efeito, arco, anel, grupo, sombra, cores, hex, seg, ease, smooth, TAU } from './mt-base.js';
const ACO = cores('#4a6a78', '#6f97a0', '#a5c6c4', '#dcebe0', '#fffbf0'), OURO = cores('#a8713e', '#dfb469', '#fbeabf'), TINTA = hex('#27424e'), PO = cores('#a99a86', '#cdbfa6', '#e8dec8');
const FIM = 0.62;
export const { meta, create } = efeito({ name: 'Giro de Lâmina', duration: 1.15, camada: 'fixa', parada: [[0.2, 0.05]] }, (k) => {
  const d = k.lado, a0 = k.a - 1.2 * d, vao = TAU * 2.1;
  for (let i = 0; i < 16; i++) k.quando(0.1 + i * 0.033, () => {
    const a = a0 + d * vao * ease.outQuad(seg(0.1 + i * 0.033, 0.06, FIM)), c = Math.cos(a), s = Math.sin(a), v = k.R.range(50, 90);
    k.solta(1, c * 45, s * 45 * 0.74, 14, () => ({ vx: -s * d * v + c * 60, vy: (c * d * v + s * 60) * 0.74, vz: k.R.range(20, 100), vida: 0.35, s: k.R.range(3, 5), c: OURO[2] }));
    k.solta(1, c * 38, s * 38 * 0.74, 1, () => ({ tipo: 'po', g: -14, freio: 2.5, vx: -s * d * v * 0.8 + c * 25, vy: (c * d * v * 0.8 + s * 25) * 0.74, vida: k.R.range(0.4, 0.6), s: k.R.range(4, 7) }));
  });
  const lado = (p, t, m) => {
    const u = ease.outQuad(seg(t, 0.06, FIM)), U = vao * u, T = Math.max(0, U - 4.7 * (1 - smooth(0.5, FIM + 0.14, t)));
    const corte = m < 0 ? [-1e4, -14] : [-14, 1e4]; // linha do meio do anel na tela
    grupo(p, TINTA, 1, (q) => {
      if (U - T > 0.9) { arco(q, k.deitado(14), 48, 15, a0, d, T, Math.min(U, T + 6.2), ACO, seg(t, 0.35, 0.8) * 0.8);
        const V = U - 0.5; if (V - T > 0.2) arco(q, k.deitado(22), 33, 5, a0, d, T, Math.min(V, T + 6.2), OURO, 0); }
    }, ...corte);
    grupo(p, TINTA, 0.9 * (1 - seg(t, 0.72, 0.95)), (q) => { const v = seg(t, 0.55, 0.95); if (v > 0 && v < 1) anel(q, k.deitado(8), 46 + 24 * ease.outCubic(v), 5 * (1 - v), [ACO[1], ACO[3]]); }, ...corte);
  };
  return {
    tras(p, t) { sombra(p, 0, 0, 44, 0.2 * seg(t, 0, 0.12) * (1 - seg(t, 0.6, 0.95))); k.poeira(p, PO, 0, 0.7); lado(p, t, -1); },
    frente(p, t) { lado(p, t, 1); k.lascas(p, OURO[0]); },
  };
});
