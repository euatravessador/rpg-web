// Corte Partido: a espada desce de cima e abre um talho dourado no chão; as duas metades se afastam.
import { efeito, golpe, grupo, estrela, risco, sombra, cores, hex, seg, ease, smooth } from './mt-base.js';
const ACO = cores('#8a4a3c', '#c9805a', '#ecc27f', '#fbe9b8', '#fffaf0'), TINTA = hex('#4d2a30'), PEDRA = cores('#6d5a52', '#a8927c', '#d9c8a8'), PO = cores('#a08c78', '#c9b79c', '#e6d9c0');
const CAI = 0.16, BATE = 0.26;
export const { meta, create } = efeito({ name: 'Corte Partido', duration: 1.35, parada: [[BATE, 0.09]] }, (k) => {
  const g = { pl: k.emPe(18, 6), R: 46, W: 19, a0: -1.0, vao: 3.0, t0: CAI, varre: 0.12, segura: 0.06, some: 0.2, cor: ACO }, [bx, by] = k.em(38), [gx, gy] = k.em(-10, 0, 52);
  k.quando(BATE, () => {
    for (const l of [-1, 1]) {
      const px = -k.sa * l, py = k.ca * l * 0.74;
      k.solta(6, bx, by, 2, () => ({ tipo: 'pedra', cor: PEDRA, vx: px * k.R.range(30, 95) + k.ca * k.R.range(-15, 50), vy: py * k.R.range(30, 95) + k.sa * k.R.range(-15, 35), vz: k.R.range(70, 170), vida: k.R.range(0.6, 0.95), s: k.R.range(1.6, 3.6) }));
      k.solta(7, bx, by, 2, (i) => ({ tipo: 'po', g: -8, freio: 5, x: bx + k.ca * (i * 7 - 20), y: by + k.sa * (i * 7 - 20) * 0.74, vx: px * k.R.range(60, 120), vy: py * k.R.range(60, 120), vida: k.R.range(0.5, 0.8), s: k.R.range(5, 8) }));
      k.solta(6, bx, by, 3, () => ({ vx: px * k.R.range(40, 150) + k.ca * 50, vy: py * k.R.range(40, 150) + k.sa * 40, vz: k.R.range(60, 190), vida: k.R.range(0.25, 0.45), s: k.R.range(3, 6), c: ACO[3] }));
    }
  });
  const talho = (q, t) => { // fenda reta no chão
    const u = seg(t, BATE, BATE + 0.06), some = smooth(0.65, 1.15, t), w = 6 * (1 - some), [ax, ay] = k.em(20), [cx, cy] = k.em(20 + 52 * u);
    for (const l of [-1, 1]) { const d = 2.6 * ease.outCubic(seg(t, BATE + 0.05, BATE + 0.2)) * (1 - some), dx = -k.sa * l * d, dy = k.ca * l * d * 0.74; risco(q, ax + dx, ay + dy, cx + dx, cy + dy, w, [PEDRA[0], PEDRA[1]]); }
    const calor = 1 - smooth(BATE + 0.1, 0.9, t); risco(q, ax, ay, cx, cy, w * 0.9, calor > 0.5 ? [ACO[2], ACO[4]] : calor > 0.15 ? [ACO[0], ACO[2]] : [TINTA, ACO[0]]);
  };
  return {
    tras(p, t) {
      if (t > BATE) { sombra(p, bx, by, 26, 0.25 * (1 - smooth(0.8, 1.25, t))); grupo(p, TINTA, 1 - smooth(1, 1.3, t), (q) => talho(q, t)); }
      k.sombras(p); k.poeira(p, PO, hex('#7d6858'), 0.8);
    },
    frente(p, t) {
      if (t < CAI + 0.04) { const u = seg(t, 0, 0.1); grupo(p, TINTA, 1, (q) => estrela(q, gx, gy, 11 * ease.outBack(u) * (1 - seg(t, CAI, CAI + 0.04)), 4, 0, [ACO[2], ACO[4]])); }
      grupo(p, TINTA, 1, (q) => { k.cacos(q, 'pedra'); golpe(q, g, t); }); k.lascas(p, ACO[0]);
      const u = seg(t, BATE, BATE + 0.17);
      if (t >= BATE && u < 1) grupo(p, TINTA, 1, (q) => { estrela(q, bx, by - 6, 26 * (1 - u * u), 8, 0.2, [ACO[1], ACO[2], ACO[4]], 0.8); });
    },
  };
});
