// Punho em Brasa: um punho grande de carvão aceso atravessa o alvo com cauda de labaredas e estoura em bolas de fogo e fumaça.
import { efeito, grupo, estrela, nuvem, sombra, cores, hex, seg, ease, smooth } from './mt-base.js';
import { punho } from './fb-base.js';
const FOGO = cores('#a23f34', '#d86d42', '#efaa5c', '#fbe3a4', '#fffaf0'), CARVAO = cores('#4b2c30', '#a23f34', '#d86d42', '#fbe3a4', '#efaa5c', '#fffaf0'), TINTA = hex('#4a1f2a'), FUMO = cores('#6d5a5e', '#94807c', '#bca89a');
const SAI = 0.14, BATE = 0.27;
export const { meta, create } = efeito({ name: 'Punho em Brasa', duration: 1.35, parada: [[BATE, 0.09]] }, (k) => {
  const giro = Math.atan2(k.sa * 0.74, k.ca), R = k.R, F = 36, [bx, by] = k.em(F, 0, 17);
  const linguas = Array.from({ length: 13 }, (_, i) => ({ f: -4 - i * 3.3, l: R.range(-1, 1), z: R.range(-1, 1), r: 11 - i * 0.7, w: R.range(0, 6) }));
  const bolas = Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, d = 6 + 17 * Math.sqrt(i / 13); return { x: Math.cos(a) * d + k.ca * 8, y: Math.sin(a) * d * 0.8, r: R.range(6, 10.5), t: R.range(0, 0.1) }; });
  k.quando(BATE, () => {
    k.solta(16, ...k.em(F), 17, () => { const a = k.a + R.range(-1.5, 1.5), v = R.range(60, 170); return { vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.74, vz: R.range(0, 170), vida: R.range(0.3, 0.6), s: R.range(3, 6), c: FOGO[3] }; });
    k.solta(16, ...k.em(F), 14, () => ({ tipo: 'brasa', g: -50, freio: 2, vx: R.range(-70, 70), vy: R.range(-40, 40), vz: R.range(10, 70), vida: R.range(0.5, 1), s: R.range(1, 2), c: R.pick(FOGO.slice(1, 4)) }));
  });
  return {
    tras(p, t) { sombra(p, ...k.em(F * seg(t, 0, BATE)), 20, 0.28 * seg(t, 0, 0.1) * (1 - smooth(0.7, 1.2, t))); },
    frente(p, t) {
      const u = ease.inQuad(seg(t, SAI, BATE)), d = 14 - 6 * seg(t, 0, SAI) + (F - 10) * u, some = smooth(BATE + 0.02, BATE + 0.16, t), forma = ease.outBack(seg(t, 0, 0.12));
      // explosão: fumaça primeiro, fogo por cima esfriando
      const b = (atraso, vida, k1) => bolas.map((o) => { const v = seg(t, BATE + o.t + atraso, BATE + o.t + atraso + vida); return v > 0 && v < 1 ? [bx + o.x * (0.4 + 0.8 * ease.outCubic(v)), by + o.y * (0.4 + 0.8 * ease.outCubic(v)) - 14 * v, o.r * k1 * (0.5 + 0.6 * ease.outCubic(v)) * (1 - smooth(0.45, 1, v))] : [0, 0, 0]; });
      if (t > BATE) { grupo(p, hex('#54444a'), 0.7, (q) => nuvem(q, b(0.12, 0.75, 0.95), FUMO)); grupo(p, TINTA, 0.95, (q) => { nuvem(q, b(0, 0.42, 1.1), [FOGO[0], FOGO[1], FOGO[2]]); nuvem(q, b(0, 0.26, 0.72), [FOGO[2], FOGO[3], FOGO[4]]); }); }
      if (some < 1) grupo(p, TINTA, 1, (q) => {
        for (const [c, e] of [[0, 1], [1, 0.72], [3, 0.42]]) for (const o of linguas) { const m = Math.sin(t * 34 + o.w), f = d + o.f * (0.35 + u * 1.1); q.circle(...k.em(f, o.l * 7 + m * 2, 17 + o.z * 6 - o.f * 0.12), o.r * e * (1 - some) * forma, FOGO[c]); }
        if (some < 0.6) punho(q, ...k.em(d + 3, 0, 17), giro, 2.2 * forma, CARVAO);
      });
      const v = seg(t, BATE, BATE + 0.15); if (v > 0 && v < 1) grupo(p, TINTA, 1, (q) => estrela(q, bx, by, 34 * (1 - v * v), 11, giro, [FOGO[1], FOGO[3], FOGO[4]]));
      grupo(p, FOGO[0], 1, (q) => { k.cacos(q, 'lasca'); k.cacos(q, 'brasa'); });
    },
  };
});
