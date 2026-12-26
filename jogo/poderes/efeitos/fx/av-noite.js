// Noite Sem Lua: o chão vira noite em volta do boneco, levas de lâminas de sombra cruzam a roda de todos os lados e um corte em cruz fecha.
// Tudo opaco: a noite abre e se fecha pela borda pontilhada, sem transparência.
import { efeito, grupo, anel, risco, cores, seg, ease, TAU, SY } from './mt-base.js';
import { ROXO, TINTA } from './vu-base.js';
const NOITE = cores('#171228', '#1f1933', '#292142'), ROSA = cores('#8a4a70', '#d79bb0', '#f6e3e4');
export const HORAS = [0.7, 0.8, 0.9, 1, 1.1, 1.2];
const RAIO = 86, SOME = 1.6, PONTOS = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; // ordem do pontilhado 4 x 4
export const { meta, create } = efeito({ name: 'Noite Sem Lua', duration: 2.1, size: [232, 216], origin: [116, 132], camada: 'fixa', parada: [[HORAS[5], 0.09]] }, (k) => {
  const R = k.R;
  const estrelas = Array.from({ length: 30 }, (_, i) => { const a = i * 2.39996, d = 26 + 54 * Math.sqrt((i + 0.5) / 30); return { x: Math.round(Math.cos(a) * d), y: Math.round(Math.sin(a) * d * SY), f: R.range(0, TAU), g: i % 6 === 0 }; });
  // seis levas de sete lâminas: cada uma atravessa a roda numa corda que passa longe do boneco (d)
  const laminas = HORAS.flatMap((h, i) => Array.from({ length: 7 }, (_, j) => { const b = (i * 7 + j) * 2.39996, d = (j % 2 ? 1 : -1) * R.range(32, 66); return { b, d, S: Math.sqrt(96 * 96 - d * d), t: h + R.range(-0.035, 0.025), z: R.range(9, 27), L: R.range(12, 16), giro: b + R.range(0.9, 2.2) }; }));
  k.quando(HORAS[5], () => k.solta(34, 0, 0, 4, () => { const a = R.range(0, TAU), v = R.range(60, 190); return { x: Math.cos(a) * 36, y: Math.sin(a) * 36 * SY, vx: Math.cos(a) * v, vy: Math.sin(a) * v * SY, vz: R.range(40, 190), vida: R.range(0.3, 0.6), s: R.range(3, 6), c: R.pick([ROXO[3], ROXO[4], ROSA[1]]) }; }));
  const noite = (q, t) => {
    // abre do boneco para fora e, no fim, se fecha de volta nele
    const fica = 1 - ease.inQuad(seg(t, SOME, 2.02)), r = RAIO * ease.outCubic(seg(t, 0, 0.34)) * fica;
    if (r < 4) return;
    q.shade(-r, -r * SY, r, r * SY, (x, y, o) => {
      const d = Math.hypot(x, y / SY) + Math.sin(Math.atan2(y, x) * 13 + t * 2) * 2.5, n = (PONTOS[(Math.floor(y + q.ty) & 3) * 4 + (Math.floor(x + q.tx) & 3)] + 0.5) / 16;
      if (d > r || n > (r - d) / 11 + 0.25) return;
      o.c = d < 24 ? NOITE[2] : d < 52 ? NOITE[1] : NOITE[0];
    });
    anel(q, k.deitado(0), r - 9, 1.6, [ROXO[1], ROXO[2]], (a) => ((a * 9 / TAU + t * 0.8) % 1 + 1) % 1 < 0.55);
    for (const e of estrelas) { if (Math.hypot(e.x, e.y / SY) > r - 8 || Math.sin(t * 7 + e.f) < -0.5 ) continue; q.px(e.x, e.y, ROXO[e.g ? 4 : 3]); if (e.g) { q.px(e.x - 1, e.y, ROXO[2]); q.px(e.x + 1, e.y, ROXO[2]); q.px(e.x, e.y - 1, ROXO[2]); q.px(e.x, e.y + 1, ROXO[2]); } }
  };
  // lâmina de ponta aguda e fio claro, apontada para (ux, uy)
  const lamina = (q, x, y, ux, uy, L) => {
    const P = (f, n) => [x + ux * f - uy * n, y + uy * f + ux * n];
    q.poly([P(L, 0), P(L * 0.2, -3.6), P(-L * 0.6, -2.6), P(-L * 0.6, 2.6), P(L * 0.25, 2.4)], ROXO[1]);
    q.poly([P(L, 0), P(L * 0.2, -3.6), P(-L * 0.6, -2.6), P(-L * 0.6, -0.8), P(L * 0.3, -1.6)], ROXO[4]);
    q.poly([P(-L * 0.6, -4.5), P(-L * 0.45, -4.5), P(-L * 0.45, 4.5), P(-L * 0.6, 4.5)], ROSA[0]); q.line(...P(-L * 0.6, 0), ...P(-L, 0), ROXO[2]);
  };
  const cortam = (p, t, lado) => {
    for (const l of laminas) {
      const u = seg(t, l.t - 0.13, l.t + 0.09), v = seg(t, l.t, l.t + 0.2); if (u <= 0 || v >= 1) continue;
      const cb = Math.cos(l.b), sb = Math.sin(l.b), mx = -sb * l.d, my = cb * l.d, s = l.S * (2 * u - 1), gy = my + sb * s;
      if (u < 1 && (gy < 0 ? -1 : 1) === lado) {
        const x = mx + cb * s, y = gy * SY - l.z, L = Math.hypot(cb, sb * SY), ux = cb / L, uy = sb * SY / L, e = Math.min(1, u * 4, (1 - u) * 4), rabo = 42 * Math.min(u * 2, 1) * e;
        if (rabo > 4) grupo(p, 0, 1, (q) => risco(q, x - ux * rabo, y - uy * rabo, x, y, 4.5 * e, [ROXO[1], ROXO[2], ROXO[3]]));
        grupo(p, ROXO[2], 1, (q) => lamina(q, x, y, ux, uy, l.L * (0.4 + 0.6 * e)));
      }
      // o talho que fica no ponto onde ela passou
      if (v > 0 && (my < 0 ? -1 : 1) === lado) { const c = Math.cos(l.giro) * 17, z = Math.sin(l.giro) * 13, x = mx, y = my * SY - l.z, a = ease.outCubic(seg(v, 0, 0.3));
        grupo(p, TINTA, 1, (q) => risco(q, x - c, y - z, x - c + 2 * c * a, y - z + 2 * z * a, 5.5 * (1 - v), [ROXO[2], ROXO[4], ROSA[2]], v * 0.8, 1)); }
    }
  };
  // a cruz fica deitada atrás do boneco, para ele não sumir dentro dela
  const cruz = (p, t) => {
    const v = seg(t, 1.3, 1.66); if (v >= 1) return;
    for (const [s, ini] of [[1, HORAS[5] - 0.07], [-1, HORAS[5] - 0.035]]) { const u = ease.outCubic(seg(t, ini, ini + 0.07)); if (u <= 0) continue;
      const X = -76 * s, Y = -54; grupo(p, TINTA, 1, (q) => risco(q, X, Y, X - 2 * X * u, Y - 2 * Y * u, 19 * (1 - v), [ROXO[2], ROXO[3], ROSA[1], ROSA[2]])); }
  };
  return {
    tras(p, t) {
      grupo(p, 0, 1, (q) => noite(q, t));
      cruz(p, t);
      const v = seg(t, HORAS[5], HORAS[5] + 0.34); if (v > 0 && v < 1) grupo(p, TINTA, 1, (q) => anel(q, k.deitado(0), 26 + 62 * ease.outCubic(v), 9 * (1 - v), [ROXO[2], ROXO[4], ROSA[1]]));
      cortam(p, t, -1);
    },
    frente(p, t) { cortam(p, t, 1); k.lascas(p, TINTA); },
  };
});
