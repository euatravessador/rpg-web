// Explosão de rolos com contorno: clarão, bola de fogo que esfria, pedaços que caem espalhados, poeira correndo pelo chão.
import { cores, fit, clamp, Rolos, Bits, Particles, P, B, Rng, clarao, PISO, FOGO, POEIRA, TAU, noise } from './_base.js';
export const meta = { name: 'Explosão', size: [260, 230], origin: [130, 160], duration: 1.7, loop: false,
  options: { palette: FOGO, poeira: POEIRA, pedra: ['#3f3633', '#64554c', '#8b7763', '#b6a184', '#dccbaa'], tam: 1, pedacos: 14, seed: 2 } };

export function create(o) {
  const C = cores(o), D = fit(o.poeira, 5), R = new Rng(o.seed), s = o.tam, ro = new Rolos(o.seed), pd = new Rolos(o.seed + 1);
  const chao = (x) => 12 * s * noise(x * 0.7, o.seed), ps = new Particles({ rng: R, ground: chao, sparks: [C[5], C[4], C[3], C[2]] }), bits = new Bits({ ground: chao });
  const pontas = Array.from({ length: 11 }, (_, i) => [(i / 11) * TAU + R.range(-0.15, 0.15), R.range(24, 44) * s]);
  for (let i = 0; i < 17; i++) { // bola de fogo: abre na largura do chão e sobe
    const a = R.range(0, TAU), v = R.range(20, 130) * s;
    ro.por({ y: -8 * s, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - R.range(20, 90) * s, r: R.range(6, 12) * s, vida: R.range(0.45, 0.85), espera: 0.05 + R.range(0, 0.06), C, esfria: true, sobe: 16 * s });
  }
  for (let i = 0; i < 30; i++) { // poeira baixa, em roda
    const a = (i / 30) * TAU + R.range(-0.12, 0.12), v = R.range(90, 215) * s;
    pd.por({ x: Math.cos(a) * 6, y: Math.sin(a) * 5, vx: Math.cos(a) * v, vy: Math.sin(a) * v * PISO, r: R.range(3.5, 9.5) * s, vida: R.range(0.35, 0.95), espera: 0.07, C: D, sobe: 5, atras: Math.sin(a) < 0 });
  }
  for (let i = 0; i < 6; i++) ro.por({ x: R.range(-12, 12) * s, y: -R.range(14, 34) * s, vy: -R.range(20, 40), r: R.range(9, 14) * s, vida: R.range(0.9, 1.25), espera: R.range(0.3, 0.42), C: D, suave: 0.4, sobe: 16 });
  for (let i = 0; i < o.pedacos; i++) { const a = -Math.PI / 2 + R.range(-1.2, 1.2), v = R.range(140, 330) * Math.sqrt(s); bits.add({ kind: B.CHUNK, x: 0, y: -6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: R.range(0, 6), va: R.range(-14, 14), s: R.range(1.8, 3.6) * s, ramp: o.pedra, g: 0.8, bounce: 0.35, life: R.range(1, 1.6) }); }
  for (let i = 0; i < 20; i++) { const a = R.range(-Math.PI, 0.2), v = R.range(120, 340) * s; ps.spawn(P.SPARK, 0, -10 * s, Math.cos(a) * v, Math.sin(a) * v, R.range(0.25, 0.7)); }
  let t = 0;
  return {
    update(dt) { t += dt; ro.update(dt); pd.update(dt); bits.update(dt); ps.update(dt); },
    drawBack(p) { pd.draw(p, true); },
    draw(p) {
      ro.draw(p); pd.draw(p, false); bits.draw(p); ps.draw(p);
      if (t < 0.12) clarao(p, 0, -12 * s, pontas, t < 0.04 ? 0.75 : 1.1 - (t - 0.04) * 5, C);
      p.glow(0, -14 * s, 60 * s, C[4], 0.55 * clamp(1 - t / 0.4));
    },
  };
}
