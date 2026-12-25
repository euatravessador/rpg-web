// Investida: cunha azul em volta do boneco que avança; a ponta fura e abre um anel de través.
import { efeito, grupo, estrela, risco, anel, cores, hex, seg, ease, smooth } from './mt-base.js';
const AZUL = cores('#3f5590', '#6480b4', '#9db8d2', '#dbe6e4', '#fffaf0'), TINTA = hex('#27325c'), PO = cores('#a99a86', '#cdbfa6', '#e8dec8');
const FURA = 0.3;
export const { meta, create } = efeito({ name: 'Investida', duration: 0.95, size: [256, 224], origin: [128, 122], camada: 'fixa', parada: [[FURA, 0.08]] }, (k) => {
  for (let i = 0; i < 9; i++) k.quando(0.1 + i * 0.025, () => k.solta(1, ...k.em(-8 - i * 2, k.R.range(-9, 9)), 1, () => ({ tipo: 'po', g: -8, freio: 4, vx: -k.ca * k.R.range(50, 110), vy: -k.sa * k.R.range(50, 110) * 0.74, vida: k.R.range(0.4, 0.6), s: k.R.range(4, 7) })));
  const [fx, fy] = k.em(50, 0, 15);
  k.quando(FURA, () => k.solta(16, ...k.em(50), 15, (i) => { const l = (i % 2 ? 1 : -1) * k.R.range(20, 130), f = k.R.range(-20, 150); return { vx: k.ca * f - k.sa * l, vy: (k.sa * f + k.ca * l) * 0.74, vz: k.R.range(-20, 130), vida: k.R.range(0.22, 0.45), s: k.R.range(3, 6.5), c: AZUL[4] }; }));
  const riscos = Array.from({ length: 9 }, (_, i) => ({ l: (i - 4) * 5 + k.R.range(-2, 2), h: 6 + ((i * 7) % 5) * 7, t: k.R.range(0, 0.08), c: k.R.range(34, 58) }));
  const cunha = (q, t) => { // ponta de lança à frente e o ar rasgado abrindo para trás, sem tapar o boneco
    const u = ease.outCubic(seg(t, 0.07, 0.2)), f = smooth(FURA + 0.03, FURA + 0.22, t), P = k.em(26 + 40 * u, 0, 15);
    if (u < 0.05 || f > 0.97) return;
    for (const [l, h] of [[-1, 0], [0, 1], [1, 0]]) { const C = k.em(-6 - 14 * u + 46 * f, l * 27, 15 + h * 24); risco(q, ...C, ...P, 7 * (1 - f), [AZUL[1], AZUL[2], AZUL[3]], f * 0.4, 1); }
    risco(q, ...k.em(8 + 30 * f, 0, 15), ...k.em(32 + 42 * u, 0, 15), 17 * (1 - f), [AZUL[0], AZUL[1], AZUL[2], AZUL[4], AZUL[4]]);
  };
  const vento = (q, t) => { for (const r of riscos) { const u = seg(t, 0.06 + r.t, 0.42 + r.t); if (u > 0 && u < 1) { const f = 34 - 84 * u; risco(q, ...k.em(f - r.c * Math.sin(u * 3.14), r.l, r.h), ...k.em(f, r.l, r.h), 2.6, [AZUL[3], AZUL[4]]); } } };
  return {
    tras(p, t) { k.poeira(p, PO, 0, 0.75); if (k.sa < -0.4) this.golpe(p, t); grupo(p, AZUL[1], 0.8, (q) => vento(q, t)); },
    frente(p, t) { if (k.sa >= -0.4) this.golpe(p, t); },
    golpe(p, t) {
      const u = seg(t, FURA, FURA + 0.3), pl = k.traves(52, 15);
      const meia = (s) => grupo(p, TINTA, 1 - smooth(0.6, 1, u), (q) => { if (u > 0 && u < 1) anel(q, pl, 8 + 22 * ease.outCubic(u), 6 * (1 - u) + 0.5, [AZUL[0], AZUL[2], AZUL[4]], (a) => Math.cos(a) * s > 0); });
      meia(-1); grupo(p, TINTA, 0.94, (q) => cunha(q, t)); meia(1);
      grupo(p, TINTA, 1, (q) => { if (t >= FURA && u < 0.6) estrela(q, fx, fy, 19 * (1 - u / 0.6), 6, k.a, [AZUL[2], AZUL[3], AZUL[4]]); }); k.lascas(p, AZUL[1]);
    },
  };
});
