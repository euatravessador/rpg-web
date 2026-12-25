// Pedra em chamas caindo do alto, da esquerda para a origem, em 0,6 s. O impacto é a parte `explosao`, que começa quando esta acaba.
import { cores, clamp, Rolos, Rng, noise, FOGO, POEIRA, hex } from './_base.js';
export const meta = { name: 'Meteoro', size: [220, 290], origin: [180, 250], duration: 0.6, loop: false, options: { palette: FOGO, raio: 17, seed: 12 } };
const PD = ['#3b302f', '#5d4b45', '#80695a', '#a98f76'].map(hex), PO = POEIRA.map(hex);
export function create(o) {
  const C = cores(o), R = new Rng(o.seed), ro = new Rolos(o.seed), Q = o.raio;
  let t = 0, falta = 0;
  const onde = () => { const k = clamp(t / meta.duration) ** 1.35; return [-130 * (1 - k), -12 - 240 * (1 - k)]; };
  return {
    update(dt) {
      t += dt; const [x, y] = onde();
      for (falta += dt * 75; falta > 1; falta--) ro.por({ x: x - R.range(4, 12), y: y - R.range(6, 16), vx: R.range(-30, 10), vy: R.range(-60, 0), r: R.range(5, 11), vida: R.range(0.22, 0.42), C: R.chance(0.75) ? C : PO, esfria: true, sobe: 20 });
      ro.update(dt);
    },
    draw(p) {
      ro.draw(p); const [x, y] = onde();
      p.each(x - Q - 3, y - Q - 3, x + Q + 3, y + Q + 3, (px, py, sx, sy) => {
        const dx = px - x, dy = py - y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + t * 5, r = Q * (0.92 + 0.13 * noise(a * 2, 3) + 0.07 * noise(a * 5, 5));
        if (d > r + 1.4) return; if (d > r) return p.put(sx, sy, PD[0], 1);
        const f = (dx * 0.45 + dy * 0.89) / Q, m = f + noise(dx * 0.22 + t * 9, 7) * 0.25;
        p.put(sx, sy, m > 0.72 ? C[5] : m > 0.5 ? C[4] : m > 0.32 ? C[2] : f > -0.1 ? PD[1] : dx < -Q * 0.15 && dy < 0 ? PD[3] : PD[2], 1);
      });
      p.glow(x, y, 50, C[4], 0.4);
    },
  };
}
