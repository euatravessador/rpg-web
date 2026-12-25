// Bala, chumbo, bala de canhão ou bolha de magia: cabeça redonda com contorno e risco afinando atrás. Ponta na origem, virada para a direita.
import { cores, fit, Rng, Rolos, POEIRA, hex } from './_base.js';
export const meta = { name: 'Bala', size: [170, 64], origin: [146, 32], duration: 1, loop: true, options: { palette: ['#55392f', '#9a6440', '#cf9550', '#eac277', '#f9e7b4', '#fffaf0'], poeira: POEIRA, raio: 2.6, rastro: 42, fumaca: 0, metal: 0, velocidade: 380, seed: 4 } };
const M = ['#33343d', '#4d505c', '#6f7480', '#a6abb2'].map(hex);
export function create(o) {
  const C = cores(o), D = fit(o.poeira, 5), R = new Rng(o.seed), r = o.raio, ro = new Rolos(o.seed);
  let t = 0, falta = 0;
  return {
    update(dt) {
      t += dt; ro.update(dt);
      for (falta += dt * o.fumaca; falta > 1; falta--) ro.por({ x: -r * 2, y: R.range(-r, r) * 0.6, vx: -o.velocidade, vy: R.range(-10, 10), freio: 0.6, r: R.range(0.45, 0.8) * r, vida: R.range(0.2, 0.34), C: R.chance(0.45) ? C : D, esfria: true, sobe: 4 });
    },
    draw(p) {
      const L = Math.min(o.rastro, t * o.velocidade);
      const cauda = (w, c, l) => { for (let x = 0; x < l; x++) { const h = Math.round(w * (1 - x / l)); p.rect(-r - x, -h, 1, 2 * h + 1, c); } };
      cauda(r * 0.9 + 1, C[1], L); cauda(r * 0.72, C[3], L * 0.85); cauda(r * 0.36, C[5], L * 0.55);
      ro.draw(p);
      const q = o.metal ? r : r * (1 + 0.12 * Math.sin(t * 70));
      p.circle(-r, 0, q + 1.3, o.metal ? M[0] : C[0]);
      if (o.metal) { p.circle(-r, 0, r, M[1]); p.circle(-r * 1.15, -r * 0.2, r * 0.7, M[2]); p.circle(-r * 1.3, -r * 0.4, r * 0.25, M[3]); }
      else { p.circle(-r, 0, q, C[3]); p.circle(-r * 0.9, -r * 0.1, r * 0.7, C[5]); }
      p.glow(-r, 0, r * 3 + 5, C[4], 0.3);
    },
  };
}
