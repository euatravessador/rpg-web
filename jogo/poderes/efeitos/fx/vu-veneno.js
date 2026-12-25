// Alvo envenenado: bolhas verdes sobem do corpo e estouram, com uma poça rala nos pés. Discreto, dura enquanto durar o veneno.
import { efeito, grupo, cores, hex, seg, ease, SY } from './mt-base.js';
const VERDE = cores('#56743a', '#86a64c', '#bcd06c', '#f2f6c8'), TINTA = hex('#2f4230');
export const { meta, create } = efeito({ name: 'Veneno', loop: true, duration: 6, size: [112, 96], origin: [56, 62], camada: 'fixa' }, (k) => {
  const b = Array.from({ length: 9 }, (_, i) => ({ x: k.R.range(-11, 11), z: k.R.range(4, 22), f: i / 9, v: k.R.range(0.7, 1), r: k.R.range(2, 3.8) }));
  return {
    tras(p, t) { const u = ease.outCubic(seg(t, 0, 0.4)); grupo(p, VERDE[0], 0.55 * u, (q) => { q.ellipse(0, 0, 15 * u, 15 * u * SY * 0.8, VERDE[1]); q.ellipse(-3 + Math.sin(t * 2), -1, 8 * u, 4 * u, VERDE[2]); }); },
    frente(p, t) { grupo(p, TINTA, 0.85, (q) => { for (const o of b) { const c = t * o.v + o.f, u = c % 1; if (c < 1 && t < 0.2) continue; const x = o.x + Math.sin(t * 5 + o.f * 9) * 1.8, y = -o.z - 27 * u;
      if (u > 0.9) { for (let i = 0; i < 5; i++) q.px(x + Math.cos(i * 1.256) * o.r * 1.5, y + Math.sin(i * 1.256) * o.r * 1.5, VERDE[3]); continue; }
      const r = o.r * (0.5 + 0.6 * u); q.circle(x, y, r, VERDE[1]); q.circle(x - 0.3, y - 0.4, r * 0.68, VERDE[2]); q.px(x - r * 0.4, y - r * 0.5, VERDE[3]); } }); },
  };
});
