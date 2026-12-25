// Brado de Guerra: ondas vermelhas de borda recortada saem do boneco e uma espada dourada sobe sobre a cabeça.
import { efeito, grupo, estrela, sombra, cores, hex, seg, ease, smooth, TAU, SY } from './mt-base.js';
const RUBRO = cores('#8c3a3e', '#bf5c4c', '#dd8d62', '#f3d08e'), OURO = cores('#9a6638', '#dcae5e', '#f6de9d', '#fffaf0'), TINTA = hex('#4c2230');
export const { meta, create } = efeito({ name: 'Brado de Guerra', duration: 1.7, camada: 'fixa', parada: [[0.16, 0.06]] }, (k) => {
  const T0 = 0.16;
  k.quando(T0, () => k.solta(22, 0, 0, 4, (i) => { const a = i / 22 * TAU + k.R.range(-0.1, 0.1), v = k.R.range(70, 130); return { tipo: 'brasa', g: -40, freio: 2.4, x: Math.cos(a) * 12, y: Math.sin(a) * 9, vx: Math.cos(a) * v, vy: Math.sin(a) * v * SY, vz: k.R.range(20, 70), vida: k.R.range(0.6, 1.2), s: k.R.range(1, 2), c: k.R.pick([RUBRO[1], RUBRO[2], RUBRO[3]]) }; }));
  // onda de borda em dentes, como fogo; m escolhe a metade de trás ou da frente
  const corte = (m) => (m < 0 ? [-1e4, -3] : [-3, 1e4]), onda = (q, r, w, giro) => {
    if (w < 1) return;
    q.shade(-r - 8, (-r - 8) * SY - 3, r + 8, (r + 8) * SY - 3, (x, y, o) => {
      const Y = (y + 3) / SY, d = Math.hypot(x, Y), a = Math.atan2(Y, x) * 14 / TAU + giro, z = a - Math.floor(a), dente = (z < 0.65 ? z / 0.65 : (1 - z) / 0.35) * w * 0.75, v = (r + dente - d) / (w + dente);
      if (v < 0 || v > 1) return;
      o.c = RUBRO[v < 0.22 ? 0 : v < 0.5 ? 1 : v < 0.78 ? 2 : 3];
    });
  };
  const ondas = (p, t, m) => { for (let i = 0; i < 3; i++) { const u = seg(t, T0 + i * 0.17, T0 + 0.62 + i * 0.17); if (u > 0 && u < 1) grupo(p, TINTA, 1 - smooth(0.55, 1, u), (q) => onda(q, 12 + (66 - i * 8) * ease.outCubic(u), 13 * (1 - u * 0.75), i * 0.4 + t * 0.6), ...corte(m)); } };
  return {
    tras(p, t) { sombra(p, 0, 0, 34, 0.28 * seg(t, 0, 0.14) * (1 - seg(t, 0.8, 1.4)), 0xff30286a);
      if (t < T0) grupo(p, TINTA, 0.9, (q) => onda(q, 34 * (1 - seg(t, 0, T0)) + 6, 6, -t * 3), ...corte(-1)); ondas(p, t, -1); },
    frente(p, t) {
      if (t < T0) grupo(p, TINTA, 0.9, (q) => onda(q, 34 * (1 - seg(t, 0, T0)) + 6, 6, -t * 3), ...corte(1)); ondas(p, t, 1);
      grupo(p, TINTA, 0.95, (q) => k.cacos(q, 'brasa'));
      const u = ease.outBack(seg(t, T0, T0 + 0.22)), y = -62 - 5 * u - 5 * seg(t, 0.5, 1.6), f = 1 - smooth(1.25, 1.6, t);
      if (t > T0) grupo(p, TINTA, f, (q) => {
        const w = t < T0 + 0.1; estrela(q, 0, y, 21 * u * (1 - seg(t, 0.3, 0.9) * 0.35), 9, t * 0.9, [RUBRO[0], RUBRO[1]]);
        const b = 11 * u; // espada em pé: lâmina, guarda, cabo
        q.poly([[-2.5, y + b * 0.35], [-2.5, y - b], [0, y - b - 4], [2.5, y - b], [2.5, y + b * 0.35]], w ? OURO[3] : OURO[2]); q.rect(-0.5, y - b, 1, b * 1.3, OURO[3]); q.rect(1, y - b, 1.4, b * 1.3, OURO[1]);
        q.rect(-6, y + b * 0.35, 12, 2.4, OURO[1]); q.rect(-1, y + b * 0.35 + 2, 2.4, 5, OURO[0]);
      });
    },
  };
});
