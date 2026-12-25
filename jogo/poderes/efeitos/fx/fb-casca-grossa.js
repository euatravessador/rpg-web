// Casca Grossa: placas de pedra sobem do chão, fecham em volta do corpo e batem; giram de leve e viram pó.
import { efeito, grupo, estrela, anel, sombra, cores, hex, seg, ease, smooth, clamp, TAU, SY } from './mt-base.js';
const PEDRA = cores('#5d5a63', '#82807f', '#aaa594', '#d3cbb0', '#f3ecd6'), MUSGO = cores('#6b8a5c', '#a5b87c'), TINTA = hex('#37343f'), PO = cores('#9c8f80', '#c4b8a2', '#e3dac4');
const FECHA = 0.36;
export const { meta, create } = efeito({ name: 'Casca Grossa', duration: 1.9, camada: 'fixa', parada: [[FECHA, 0.08]] }, (k) => {
  const R = k.R, placas = [];
  for (let n = 0; n < 3; n++) for (let i = 0; i < 6; i++) placas.push({ a: (i + n * 0.5) / 6 * TAU, h: [7, 20, 33][n], t: 0.02 + n * 0.035 + i * 0.012, g: R.range(-0.25, 0.25), m: R.chance(0.35), r: [16, 17, 14][n], s: [8.6, 9.2, 7.6][n] });
  k.quando(0.03, () => k.solta(12, 0, 0, 0, (i) => { const a = i / 12 * TAU; return { tipo: 'po', g: -10, freio: 3, x: Math.cos(a) * 36, y: Math.sin(a) * 36 * SY, vx: -Math.cos(a) * 30, vy: -Math.sin(a) * 22, vida: 0.5, s: R.range(4, 7) }; }));
  k.quando(FECHA, () => {
    k.solta(14, 0, 0, 20, () => { const a = R.range(0, TAU), v = R.range(50, 120); return { x: Math.cos(a) * 16, y: Math.sin(a) * 12, vx: Math.cos(a) * v, vy: Math.sin(a) * v * SY, vz: R.range(20, 140), tipo: 'pedra', cor: PEDRA.slice(1, 4), vida: R.range(0.4, 0.8), s: R.range(1.3, 2.8) }; });
    k.solta(12, 0, 0, 1, (i) => { const a = i / 12 * TAU; return { tipo: 'po', g: -8, freio: 4, x: Math.cos(a) * 14, y: Math.sin(a) * 10, vx: Math.cos(a) * 120, vy: Math.sin(a) * 88, vida: 0.55, s: R.range(4, 7) }; });
  });
  const lado = (p, t, m) => {
    const cai = smooth(1.45, 1.85, t), gira = 0.9 * smooth(FECHA, 1.7, t), claro = t > FECHA - 0.02 && t < FECHA + 0.06;
    grupo(p, TINTA, 1 - smooth(1.6, 1.88, t), (q) => { for (const o of [...placas].sort((x, y) => Math.sin(x.a + gira) - Math.sin(y.a + gira))) {
      const u = seg(t, o.t, FECHA), f = ease.inQuad(u), a = o.a + gira + (1 - f) * 1.4, s = Math.sin(a), c = Math.cos(a); if (u <= 0 || s * m < 0) continue;
      const r = 42 + (o.r - 42) * f + 2 * smooth(FECHA, FECHA + 0.1, t) + 16 * cai, h = Math.max(0, o.h * ease.outCubic(seg(t, o.t, FECHA - 0.06)) - 26 * cai * cai), X = c * r, Y = s * r * 0.55 - h - 2, L = o.s * (0.35 + 0.65 * Math.abs(s)) * (1 - cai * 0.6), A = o.s * (1 - cai * 0.6);
      const pts = [[-0.62, -0.95], [0.6, -0.85], [1, 0.05], [0.55, 0.9], [-0.55, 1], [-1, 0]].map(([x, y]) => [X + x * L + y * o.g * 3, Y + y * A]), luz = clamp(Math.round(1.7 - c * 1.1 + s * 0.5), 1, 3);
      q.poly(pts, PEDRA[claro ? 3 : luz - 1]); q.poly(pts.map(([x, y]) => [X + (x - X) * 0.72 - 0.8, Y + (y - Y) * 0.72 - 1]), PEDRA[claro ? 4 : luz]);
      if (claro) continue;
      if (o.m) { q.circle(X - L * 0.3, Y - A * 0.6, 2.4, MUSGO[0]); q.circle(X - L * 0.35, Y - A * 0.72, 1.3, MUSGO[1]); } else q.line(X - L * 0.1, Y - A * 0.3, X + L * 0.35, Y + A * 0.35, PEDRA[luz - 1]);
    } });
  };
  return {
    tras(p, t) {
      sombra(p, 0, 0, 30, 0.3 * seg(t, 0, 0.2) * (1 - smooth(1.5, 1.85, t))); k.sombras(p); k.poeira(p, PO, 0, 0.75);
      const v = seg(t, FECHA, FECHA + 0.35); if (v > 0 && v < 1) grupo(p, PEDRA[0], 1 - v, (q) => anel(q, k.deitado(2), 18 + 38 * ease.outCubic(v), 7 * (1 - v) + 1, [PEDRA[2], PEDRA[4]]));
      lado(p, t, -1);
    },
    frente(p, t) {
      lado(p, t, 1); grupo(p, TINTA, 1, (q) => k.cacos(q, 'pedra'));
      const g = seg(t, 0.75, 1.15); if (g > 0 && g < 1) grupo(p, PEDRA[0], 1, (q) => estrela(q, -9, -36, 9 * Math.sin(g * Math.PI), 4, 0, [PEDRA[4], hex('#ffffff')]));
    },
  };
});
