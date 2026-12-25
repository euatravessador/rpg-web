// Lâmina de Veneno: corte verde curvo que escorre; as gotas caem e viram poças.
import { efeito, golpe, grupo, estrela, cores, hex, seg, ease, smooth, SY } from './mt-base.js';
const VERDE = cores('#4a6a34', '#7a9a44', '#aec65e', '#dfeaa0', '#fdfde8'), TINTA = hex('#2a3a2c'), CORTE = 0.1;
export const { meta, create } = efeito({ name: 'Lâmina de Veneno', duration: 1.25, parada: [[CORTE + 0.05, 0.06]] }, (k) => {
  const d = k.lado, R = k.R, F = 26, [x, y] = k.em(F, 0, 17), pl = { cx: x - 10 * d, cy: y - 4, ux: 1, uy: 0.35 * d, vx: 0, vy: 1 }, g = { pl, R: 31, W: 13, a0: d > 0 ? -1.75 : Math.PI + 1.75, vao: 3.3 * d, t0: CORTE - 0.05, varre: 0.1, segura: 0.08, some: 0.3, cor: VERDE };
  const gotas = Array.from({ length: 11 }, (_, i) => { const a = g.a0 + g.vao * (0.12 + 0.76 * i / 10), X = pl.cx + 28 * Math.cos(a), Y = pl.cy + 28 * Math.cos(a) * pl.uy + 28 * Math.sin(a); return { X, Y, chao: k.em(F)[1] + R.range(-6, 7), t: 0.2 + R.range(0, 0.28), r: R.range(1.7, 3) }; });
  k.quando(CORTE + 0.05, () => k.solta(9, ...k.em(F), 17, () => { const a = k.a + R.range(-1.2, 1.2), v = R.range(40, 120); return { vx: Math.cos(a) * v, vy: Math.sin(a) * v * SY, vz: R.range(10, 130), vida: R.range(0.25, 0.45), s: R.range(2.5, 4.5), c: VERDE[3] }; }));
  const cai = (o, t) => { const u = Math.max(0, t - o.t); return Math.min(o.chao, o.Y + 260 * u * u); };
  return {
    tras(p, t) { grupo(p, VERDE[0], 0.85 * (1 - smooth(0.95, 1.22, t)), (q) => { for (const o of gotas) if (cai(o, t) >= o.chao) { const w = o.r * 2.3 * ease.outCubic(seg(t, o.t + 0.2, o.t + 0.5)); q.ellipse(o.X, o.chao, w, w * 0.6, VERDE[1]); q.ellipse(o.X - 0.6, o.chao - 0.5, w * 0.5, w * 0.3, VERDE[2]); } }); },
    frente(p, t) {
      grupo(p, TINTA, 1, (q) => { golpe(q, g, t);
        for (const o of gotas) { const Y = cai(o, t); if (t < CORTE + 0.05 || Y >= o.chao) continue; const cresce = seg(t, CORTE + 0.05, o.t), r = o.r * (0.4 + 0.6 * cresce); q.poly([[o.X - r * 0.8, Y], [o.X, Y - r * (2 + 3 * cresce)], [o.X + r * 0.8, Y]], VERDE[1]); q.circle(o.X, Y, r, VERDE[2]); q.px(o.X - 1, Y - 1, VERDE[4]); } });
      const v = seg(t, CORTE + 0.05, CORTE + 0.22); if (v > 0 && v < 1) grupo(p, TINTA, 1, (q) => estrela(q, x + 14 * d, y, 16 * (1 - v * v), 6, 0.3, [VERDE[1], VERDE[3], VERDE[4]]));
      k.lascas(p, VERDE[0]);
    },
  };
});
