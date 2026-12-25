// Flecha e o vento em volta dela, em espiral deitada. raio 0 = só a flecha. Ponta na origem, virada para a direita.
import { cores, clamp, Rng, TAU, folha, FOLHAS, hex } from './_base.js';
const PAU = ['#4b3527', '#b98a55'].map(hex), ACO = ['#3d4656', '#7d8a9c', '#c9d3da'].map(hex), PENA = ['#5b2f33', '#a5504c', '#d58b74', '#eee3d0'].map(hex);
function flecha(p, L = 34) {
  p.rect(-L, -1, L - 5, 3, PAU[0]); p.rect(1 - L, 0, L - 6, 1, PAU[1]);
  for (let i = 0; i < 9; i++) { const h = i < 3 ? 2 + i : 4 - Math.max(0, i - 6); for (let j = 1; j <= h; j++) { const b = j === h || i === 0 || i === 8, x = i - L - j * 0.5; p.px(x, -j, b ? PENA[0] : j < 2 ? PENA[3] : PENA[2]); p.px(x, j, b ? PENA[0] : PENA[1]); } }
  for (let i = 0; i < 8; i++) { const h = Math.floor((8 - i) * 0.5); for (let j = -h - 1; j <= h + 1; j++) p.px(i - 8, j, Math.abs(j) > h ? ACO[0] : j < 0 ? ACO[2] : ACO[1]); }
  p.px(0, 0, ACO[0]);
}
export const opcoes = { palette: ['#5b7470', '#86a39a', '#abc4b4', '#cfe0cd', '#ecf4e4', '#ffffff'], raio: 0, comprimento: 60, folhas: 0, voltas: 2.2, seed: 7 };
export function create(o) {
  const C = cores(o), R = new Rng(o.seed), L = o.comprimento, grande = o.raio > 20, fios = 2;
  const F = Array.from({ length: o.folhas }, (_, i) => ({ f: R.next(), a: R.range(0, TAU), s: R.range(2.6, 4.2), c: FOLHAS[i % 3], v: R.range(0.8, 1.3), k: R.range(0.75, 1.2) }));
  const riscos = Array.from({ length: 5 }, () => ({ y: R.range(-7, 7), f: R.next(), l: R.range(10, 20) }));
  let t = 0;
  const raio = (u) => o.raio * (0.22 + 0.78 * Math.pow(u, 0.75)) * clamp(t / 0.12); // u: 0 na ponta, 1 na cauda
  const vento = (p, frente) => {
    if (!o.raio) return;
    const n = Math.ceil(L * 2.6);
    if (!frente) for (let x = 4; x > -L * 0.95; x--) { // miolo de ar, bem leve
      const u = (4 - x) / L, r = raio(u); for (let y = -Math.floor(r); y <= r; y++) { const b = Math.abs(y) / r > 0.9; p.blend(x, y, b ? C[0] : Math.sin(x * 0.35 + y * 0.3 + t * 30) > 0.2 ? C[4] : C[2], (b ? 0.45 : 0.3) * (1 - u) ** 0.6); }
    }
    for (let f = 0; f < fios; f++) for (let i = 0; i < n; i++) {
      const u = i / n, a = u * o.voltas * TAU + f * TAU / fios - t * 17, z = Math.cos(a), some = 1 - clamp((u - 0.75) / 0.25);
      if (z > 0 !== frente || some < 0.25) continue;
      const x = 7 - u * L + Math.sin(a) * o.raio * 0.12, y = Math.sin(a) * raio(u), fio = 0.35 + 0.65 * Math.abs(Math.sin(u * 9 + f * 2 + t * 6)), w = (grande ? 2.5 : 1.7) * (0.45 + 0.55 * Math.abs(z)) * fio;
      p.circle(x, y + 1, w + 0.6, z > 0 ? C[1] : C[2], some); p.circle(x, y, w, z > 0.3 ? C[4] : C[3], some);
    }
    for (const q of F) {
      const u = (q.f + t * 0.9 * q.v) % 1, a = q.a - t * 11 * q.v;
      if (Math.cos(a) > 0 === frente) folha(p, 4 - u * L * 1.05, Math.sin(a) * raio(u) * q.k, a * 1.7, q.s, q.c, Math.sin(a * 2));
    }
  };
  return {
    update(dt) { t += dt; },
    drawBack(p) { vento(p, false); },
    draw(p) {
      if (!o.raio) for (const q of riscos) { const x = -20 - ((q.f + t * 3) % 1) * 34; p.line(x, q.y, x - q.l, q.y, q.f > 0.5 ? C[1] : C[2]); }
      flecha(p); vento(p, true);
    },
  };
}
