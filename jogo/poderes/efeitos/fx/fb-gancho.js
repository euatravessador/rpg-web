// Gancho: o punho sobe do chão numa espiral de vento, passa da cabeça do alvo e estoura no alto.
import { efeito, grupo, estrela, golpe, anel, sombra, cores, hex, seg, ease, smooth } from './mt-base.js';
import { punho } from './fb-base.js';
const VERDE = cores('#3f6a5c', '#6b9a80', '#a8c7a0', '#e2ecc8', '#fffbf0'), COURO = cores('#7a4636', '#a9694a', '#cf9668', '#efcb98', '#7d8794', '#e2e8e4'), TINTA = hex('#28443f'), PO = cores('#a08c78', '#c9b79c', '#e6d9c0');
const SOBE = 0.12, TOPO = 0.26;
export const { meta, create } = efeito({ name: 'Gancho', duration: 0.95, parada: [[0.19, 0.08]] }, (k) => {
  const F = 27, [x, y0] = k.em(F), lado = k.lado, alto = 58;
  // três arcos deitados, cada vez mais altos e fechados: a espiral que o punho puxa
  const voltas = [0, 1, 2].map((i) => ({ pl: { cx: x, cy: y0 - 8 - i * 14, ux: 1, uy: -0.22 * lado, vx: 0, vy: 0.5 }, R: 25 - i * 5, W: 8 - i, a0: lado > 0 ? 2.6 + i * 0.7 : 0.54 - i * 0.7, vao: -4.6 * lado, t0: SOBE + i * 0.035, varre: 0.1, segura: 0.06, some: 0.24, cor: VERDE }));
  k.quando(SOBE, () => k.solta(10, x, y0, 1, (i) => { const a = i / 10 * 6.28, v = k.R.range(50, 100); return { tipo: 'po', g: -10, freio: 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.74, vida: k.R.range(0.4, 0.65), s: k.R.range(4, 7) }; }));
  k.quando(TOPO, () => k.solta(14, x, y0, alto - 4, () => { const a = k.R.range(0, 6.28), v = k.R.range(30, 110); return { vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.5, vz: k.R.range(20, 200), vida: k.R.range(0.25, 0.5), s: k.R.range(3, 6), c: VERDE[4] }; }));
  const volta = (p, t, m) => { for (const g of voltas) grupo(p, TINTA, 0.95, (q) => golpe(q, g, t), ...(m < 0 ? [-1e4, g.pl.cy] : [g.pl.cy, 1e4])); };
  return {
    tras(p, t) { sombra(p, x, y0, 22, 0.28 * seg(t, 0, 0.1) * (1 - smooth(0.5, 0.85, t))); k.poeira(p, PO, 0, 0.75); volta(p, t, -1); },
    frente(p, t) {
      const u = ease.outCubic(seg(t, SOBE - 0.04, TOPO)), v = seg(t, TOPO, TOPO + 0.24), h = -2 + (alto - 6) * u, some = smooth(0.42, 0.6, t);
      if (v > 0 && v < 1) { grupo(p, VERDE[0], 1 - v, (q) => anel(q, { cx: x, cy: y0 - alto + 6, ux: 1, uy: 0, vx: 0, vy: 0.55 }, 12 + 30 * ease.outCubic(v), 7 * (1 - v) + 1, [VERDE[1], VERDE[3]]));
        grupo(p, TINTA, 1, (q) => estrela(q, x, y0 - alto, 25 * (1 - v * v), 9, -0.3, [VERDE[1], VERDE[2], VERDE[3], VERDE[4]])); }
      if (t > SOBE - 0.04 && some < 1) grupo(p, TINTA, 1 - some, (q) => {
        const w = 8 * (1 - seg(t, TOPO, 0.5)); if (w > 1 && h > 8) { q.poly([[x - w * 0.4, y0], [x - w, y0 - h + 6], [x + w, y0 - h + 6], [x + w * 0.4, y0]], VERDE[2]); if (w > 3) q.poly([[x - 1, y0 - 4], [x - w * 0.45, y0 - h + 6], [x + w * 0.45, y0 - h + 6], [x + 1, y0 - 4]], VERDE[4]); }
        punho(q, x, y0 - h, -Math.PI / 2 + 0.18 * lado, 1.7, COURO);
      });
      volta(p, t, 1); k.lascas(p, VERDE[0]);
    },
  };
});
