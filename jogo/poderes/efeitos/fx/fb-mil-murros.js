// Mil Murros: rajada de punhos de luz que saem de trás do boneco e convergem no alvo; o décimo é gigante.
import { efeito, grupo, estrela, risco, anel, sombra, cores, hex, seg, ease, smooth } from './mt-base.js';
import { punho } from './fb-base.js';
const LUZ = cores('#b87f42', '#dfb063', '#f5d78f', '#fdf1c8', '#fffdf2'), OUROS = [LUZ[0], LUZ[1], LUZ[2], LUZ[4], LUZ[1], LUZ[4]], TINTA = hex('#7a4a34');
export const HORAS = [...Array.from({ length: 9 }, (_, i) => 0.18 + i * 0.09), 1.2]; // instante de cada murro
export const { meta, create } = efeito({ name: 'Mil Murros', duration: 1.8, size: [256, 224], origin: [128, 122], parada: [[HORAS[9], 0.12]] }, (k) => {
  const R = k.R, F = 38, giro = Math.atan2(k.sa * 0.74, k.ca), ultimo = HORAS[9], socos = [];
  // além dos nove que contam, vultos mais claros enchem a rajada
  HORAS.slice(0, 9).forEach((h, i) => { for (let j = 0; j < 3; j++) { const a = i * 2.4 + j * 2.1; socos.push({ h: h + j * 0.03, l: Math.cos(a) * (j ? 24 : 15), z: 18 + Math.sin(a) * (j ? 19 : 11), e: j ? R.range(0.8, 1.05) : R.range(1.3, 1.65), forte: !j, r: R.range(12, 17), g: R.range(0, 3) }); } });
  for (const h of HORAS) k.quando(h, () => { const u = h === ultimo; k.solta(u ? 22 : 3, ...k.em(F), 18, () => { const a = k.a + R.range(-1.5, 1.5), v = R.range(60, u ? 210 : 130); return { vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.74, vz: R.range(-20, 160), vida: R.range(0.2, u ? 0.55 : 0.35), s: R.range(3, u ? 7 : 4.5), c: LUZ[4] }; }); });
  return {
    tras(p, t) { sombra(p, ...k.em(F), 26, 0.25 * seg(t, 0.1, 0.3) * (1 - smooth(1.4, 1.75, t))); },
    frente(p, t) {
      const c = seg(t, 0, 0.16); if (c < 1) grupo(p, TINTA, 0.9, (q) => anel(q, k.traves(6, 18), 34 * (1 - c) + 4, 4, [LUZ[1], LUZ[3]]));
      for (const forte of [false, true]) for (const s of socos) {
        const u = seg(t, s.h - 0.13, s.h), v = seg(t, s.h, s.h + 0.11); if (s.forte !== forte || u <= 0 || v >= 1) continue;
        const e = ease.inQuad(u), d = -22 + (F + 14) * e, ab = 1 - 0.55 * e, X = k.em(d, s.l * ab, 18 + (s.z - 18) * ab);
        if (forte && v > 0) grupo(p, TINTA, 1, (q) => estrela(q, ...k.em(F + 3, s.l * 0.45, 18 + (s.z - 18) * 0.45), s.r * (1 - v * v), 7, s.g, [LUZ[1], LUZ[2], LUZ[4]]));
        grupo(p, TINTA, (forte ? 0.95 : 0.55) * (1 - v), (q) => { for (const j of [-1, 0, 1]) risco(q, ...k.em(d - (34 - 8 * j * j) * u, s.l * (ab + 0.12) + j * 5, 18 + (s.z - 18) * (ab + 0.12) + j * 2), ...k.em(d - 3, s.l * ab + j * 5, 18 + (s.z - 18) * ab + j * 2), 3.4 * s.e, [LUZ[1], LUZ[2], LUZ[3]]); punho(q, ...X, giro, s.e, OUROS); });
      }
      // o gigante: recua, junta e desce
      const u = seg(t, ultimo - 0.2, ultimo), v = seg(t, ultimo, ultimo + 0.32);
      if (v > 0 && v < 1) { grupo(p, TINTA, 1 - v, (q) => anel(q, k.traves(F, 18), 18 + 34 * ease.outCubic(v), 8 * (1 - v) + 1, [LUZ[0], LUZ[2], LUZ[4]]));
        grupo(p, TINTA, 1, (q) => estrela(q, ...k.em(F + 14, 0, 18), 46 * (1 - v * v), 13, 0.3, [LUZ[0], LUZ[1], LUZ[2], LUZ[4]])); }
      if (u > 0 && v < 1) grupo(p, TINTA, 0.97 * (1 - smooth(0.5, 1, v)), (q) => { const d = -14 * Math.sin(u * 3.14) + (F + 4) * u * u, X = k.em(d, 0, 20); for (const j of [-2, -1, 0, 1, 2]) risco(q, ...k.em(d - (58 - 8 * j * j) * u, j * 9, 20 + j * 3), ...k.em(d - 6, j * 8, 20 + j * 3), 7 * u * (1 - v), [LUZ[1], LUZ[2], LUZ[3]]); punho(q, ...X, giro, 1.3 + 1.5 * ease.outCubic(u), OUROS); });
      k.lascas(p, LUZ[0]);
    },
  };
});
