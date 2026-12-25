// Murro em Série: quatro punhos de couro e ferro, um de cada lado, cada um com sua pancada; o último é o mais pesado.
import { efeito, grupo, estrela, risco, anel, cores, hex, seg, ease } from './mt-base.js';
import { punho } from './fb-base.js';
const COURO = cores('#7a4636', '#a9694a', '#cf9668', '#efcb98', '#7d8794', '#e2e8e4'), PANCADA = cores('#b4553f', '#e39a5c', '#f7dca0', '#fffaf0'), TINTA = hex('#4a2830');
export const HORAS = [0.1, 0.24, 0.38, 0.6];
export const { meta, create } = efeito({ name: 'Murro em Série', duration: 1.05, parada: HORAS.map((h, i) => [h, i === 3 ? 0.09 : 0.025]) }, (k) => {
  const golpes = HORAS.map((h, i) => ({ h, l: [-9, 9, -6, 2][i], z: [22, 13, 27, 18][i], e: i === 3 ? 2 : 1.25, r: i === 3 ? 30 : 17, giro: [0.2, 0.7, -0.3, 0.1][i] }));
  const giro = Math.atan2(k.sa * 0.74, k.ca), f = 32;
  for (const g of golpes) k.quando(g.h, () => k.solta(g.e > 1.5 ? 14 : 5, ...k.em(f, g.l), g.z, () => { const a = k.a + k.R.range(-1.4, 1.4), v = k.R.range(50, 130); return { vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.74, vz: k.R.range(-10, 130), vida: k.R.range(0.2, 0.4), s: k.R.range(2.5, g.e * 2.8), c: PANCADA[k.R.int(2, 3)] }; }));
  return { frente(p, t) {
    for (const g of golpes) {
      const u = seg(t, g.h - 0.09, g.h), v = seg(t, g.h, g.h + (g.e > 1.5 ? 0.26 : 0.17)), [x, y] = k.em(f, g.l, g.z); if (u <= 0 || v >= 1) continue;
      const d = -4 + (f - 8) * ease.inQuad(u) - 5 * v;
      if (v > 0) { grupo(p, PANCADA[0], 1 - v, (q) => anel(q, k.traves(f, g.z), g.r * (0.4 + 0.75 * ease.outCubic(v)), 5 * (1 - v) + 1, [PANCADA[0], PANCADA[2]]));
        grupo(p, TINTA, 1, (q) => estrela(q, x, y, g.r * (1 - v * v), g.e > 1.5 ? 10 : 7, g.giro, PANCADA)); }
      if (v < 0.6) grupo(p, TINTA, 1 - v * 0.8, (q) => { for (const s of [-1, 0, 1]) risco(q, ...k.em(d - 26, g.l + s * 4 * g.e, g.z), ...k.em(d - 4, g.l + s * 3 * g.e, g.z), 3 * (1 - v), [PANCADA[1], PANCADA[2]]); punho(q, ...k.em(d, g.l, g.z), giro, g.e, COURO); });
    }
    k.lascas(p, PANCADA[0]);
  } };
});
