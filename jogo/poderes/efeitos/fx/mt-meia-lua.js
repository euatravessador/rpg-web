// Meia-Lua: varrida larga de aço que se solta da espada e avança como uma lua crescente.
import { efeito, arco, golpe, grupo, estrela, sombra, cores, hex, seg, ease, smooth } from './mt-base.js';
const ACO = cores('#4f6892', '#7894b4', '#a9c3d1', '#d9e6e3', '#fffaf0'), TINTA = hex('#2c3a5e'), PO = cores('#a99a86', '#cdbfa6', '#e8dec8');
const SAI = 0.17;
export const { meta, create } = efeito({ name: 'Meia-Lua', duration: 0.95, parada: [[SAI, 0.05]] }, (k) => {
  const d = k.lado, g = { pl: k.deitado(15), R: 44, W: 15, a0: k.a - 2.1 * d, vao: 4.0 * d, t0: 0.05, varre: 0.13, segura: 0.0, some: 0.18, cor: ACO };
  k.quando(SAI, () => {
    k.solta(14, 0, 0, 15, (i) => { const a = k.a + (i / 13 - 0.5) * 2.6, v = k.R.range(40, 120); return { x: Math.cos(a) * 44, y: Math.sin(a) * 44 * 0.74, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.74, vz: k.R.range(10, 90), vida: k.R.range(0.25, 0.5), s: k.R.range(3, 5.5), c: ACO[4] }; });
    k.solta(9, 0, 0, 1, (i) => { const a = k.a + (i / 8 - 0.5) * 2, v = k.R.range(60, 100); return { tipo: 'po', g: -6, freio: 3.5, x: Math.cos(a) * 40, y: Math.sin(a) * 40 * 0.74, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.74, vida: k.R.range(0.4, 0.65), s: k.R.range(3.5, 6) }; });
  });
  const lua = (q, t, h, cor) => { // crescente que sai do corpo e corre no chão
    const u = seg(t, SAI, 0.75), f = 34 * ease.outCubic(u), meio = 1.25 * (1 - 0.25 * u), pl = k.deitado(h, f);
    arco(q, pl, 46, 21 * (1 - u * u * 0.8), k.a - meio, 1, 0, meio * 2, cor, u * 0.8, true);
  };
  return {
    tras(p, t) { if (t > SAI && t < 0.75) { const [x, y] = k.em(34 + 34 * ease.outCubic(seg(t, SAI, 0.75))); sombra(p, x, y, 26, 0.28 * (1 - seg(t, 0.4, 0.75))); } k.poeira(p, PO, 0, 0.7); },
    frente(p, t) {
      grupo(p, TINTA, 1, (q) => golpe(q, g, t));
      if (t > SAI && t < 0.75) grupo(p, TINTA, 1 - smooth(0.55, 0.75, t), (q) => lua(q, t, 13, ACO));
      k.lascas(p, ACO[0]);
      grupo(p, TINTA, 1, (q) => {
        if (t > SAI - 0.03 && t < 0.42) for (const s of [-1, 1]) { const f = 34 * ease.outCubic(seg(t, SAI, 0.75)), a = k.a + s * 1.2; estrela(q, k.ca * f + Math.cos(a) * 44, (k.sa * f + Math.sin(a) * 44) * 0.74 - 13, 9 * (1 - seg(t, 0.2, 0.42)), 4, 0, [ACO[2], ACO[4]]); } });
    },
  };
});
