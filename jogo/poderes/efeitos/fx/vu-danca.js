// Dança do Vulto: seis cópias de sombra surgem em círculo, uma após a outra, e cada uma corta atravessando a roda.
import { efeito, grupo, risco, anel, sombra, cores, seg, ease, smooth, TAU, SY } from './mt-base.js';
import { ROXO, TINTA, vulto } from './vu-base.js';
const ROSA = cores('#8a4a70', '#d79bb0', '#fffaf4');
export const HORAS = [0.24, 0.38, 0.52, 0.66, 0.8, 1.0];
export const { meta, create } = efeito({ name: 'Dança do Vulto', duration: 1.75, size: [256, 224], origin: [128, 122], camada: 'fixa', parada: [[HORAS[5], 0.1]] }, (k) => {
  const RAIO = 47, copias = HORAS.map((h, i) => { const a = k.a + Math.PI + i * TAU / 6 * 5; return { h, i, x: Math.cos(a) * RAIO, y: Math.sin(a) * RAIO * SY, ca: Math.cos(a), sa: Math.sin(a) * SY, lado: Math.cos(a) > 0 ? -1 : 1 }; });
  for (const c of copias) k.quando(c.h, () => { k.solta(c.i === 5 ? 16 : 6, -c.x * 0.5, -c.y * 0.5, 16, () => ({ vx: -c.ca * k.R.range(40, 170) + k.R.range(-40, 40), vy: -c.sa * k.R.range(40, 150), vz: k.R.range(0, 120), vida: k.R.range(0.2, 0.42), s: k.R.range(3, 5.5), c: ROSA[2] }));
    k.solta(3, c.x, c.y, 3, () => ({ tipo: 'po', g: -25, freio: 3, vx: k.R.range(-40, 40), vy: k.R.range(-20, 20), vida: k.R.range(0.35, 0.6), s: k.R.range(4, 6.5) })); });
  const figura = (p, c, t) => { const u = ease.outBack(seg(t, c.h - 0.2, c.h - 0.06)), f = smooth(1.12, 1.45, t), g = seg(t, c.h - 0.05, c.h); if (u <= 0 || f >= 1) return;
    const av = 9 * ease.outCubic(g), x = c.x - c.ca * av, y = c.y - c.sa * av; grupo(p, ROXO[3], (t > c.h + 0.12 ? 0.72 : 0.95) * (1 - f), (q) => vulto(q, x, y, c.lado, g, ROXO, 0.96 * Math.max(0.15, u) * (1 - 0.3 * f))); };
  const talho = (p, c, t) => { const u = ease.outCubic(seg(t, c.h - 0.03, c.h + 0.04)), v = seg(t, c.h + 0.04, c.h + 0.24); if (u <= 0 || v >= 1) return;
    const X0 = c.x * 0.75, Y0 = c.y * 0.75 - 17, X1 = -c.x * 1.05, Y1 = -c.y * 1.05 - 15; grupo(p, TINTA, 1, (q) => risco(q, X0, Y0, X0 + (X1 - X0) * u, Y0 + (Y1 - Y0) * u, 9 * (1 - v * 0.8), [ROXO[2], ROSA[1], ROSA[2], ROSA[2]], v * 0.9, 1)); };
  const metade = (p, t, m) => { for (const c of [...copias].sort((a, b) => a.y - b.y)) if ((c.y < -0.5 ? -1 : 1) === m) figura(p, c, t); };
  return {
    tras(p, t) {
      const s = seg(t, 0, 0.2) * (1 - smooth(1.2, 1.65, t)); sombra(p, 0, 0, 62 * ease.outCubic(seg(t, 0, 0.25)), 0.42 * s, ROXO[0]);
      grupo(p, 0, 0.6 * s, (q) => anel(q, k.deitado(0), 58 * ease.outCubic(seg(t, 0, 0.25)), 2, [ROXO[1], ROXO[3]], (a) => ((a * 6 / TAU + t * 1.5) % 1 + 1) % 1 < 0.7));
      k.poeira(p, [ROXO[1], ROXO[2], ROXO[3]], 0, 0.7); metade(p, t, -1); for (const c of copias) if (c.y > 0) talho(p, c, t);
    },
    frente(p, t) {
      for (const c of copias) if (c.y <= 0) talho(p, c, t); metade(p, t, 1);
      const v = seg(t, HORAS[5], HORAS[5] + 0.3); if (v > 0 && v < 1) { grupo(p, TINTA, 1 - v, (q) => anel(q, k.deitado(14), 28 + 42 * ease.outCubic(v), 8 * (1 - v) + 1, [ROXO[2], ROSA[1], ROSA[2]])); }
      k.lascas(p, ROXO[1]);
    },
  };
});
