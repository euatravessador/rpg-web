// Quebra-Guarda: aparece um escudo na frente do alvo, a pancada o parte ao meio e um escudinho rachado fica sobre a cabeça.
import { efeito, grupo, estrela, escudo, risco, sombra, cores, hex, seg, ease, smooth } from './mt-base.js';
const FERRO = cores('#5b4a54', '#8a7a80', '#b9aca6', '#d9cdbb'), OURO = cores('#b4553f', '#eaa562', '#fbe7b0', '#fffaf0'), TINTA = hex('#3a2834');
const BATE = 0.24;
export const { meta, create } = efeito({ name: 'Quebra-Guarda', loop: true, duration: 8, camada: 'fixa', parada: [[BATE, 0.1]] }, (k) => {
  const C = [FERRO[0], FERRO[1], FERRO[2], hex('#b4685a')], d = k.lado;
  k.quando(BATE, () => k.solta(20, 0, 5, 22, () => { const a = k.a + k.R.range(-1.6, 1.6), v = k.R.range(40, 150); return { tipo: k.R.chance(0.5) ? 'pedra' : 'lasca', cor: FERRO, c: OURO[3], vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: k.R.range(20, 170), vida: k.R.range(0.35, 0.75), s: k.R.range(2, 4.4) }; }));
  return {
    tras(p, t) { sombra(p, 0, 0, 18, 0.22 * seg(t, 0, 0.1) * (1 - smooth(0.7, 1, t))); k.sombras(p); },
    frente(p, t) {
      const nasce = ease.outBack(seg(t, 0, 0.14)), cai = seg(t, BATE, 0.85), v = seg(t, BATE, BATE + 0.22);
      if (cai < 1) grupo(p, TINTA, 1 - smooth(0.6, 1, cai), (q) => {
        if (t < BATE) escudo(q, 0, -20, 18 * nasce, C);
        else for (const l of [-1, 1]) escudo(q, l * (3 + 24 * cai), -20 - 16 * cai + 46 * cai * cai, 18, C, l, l * 1.3 * cai); // as metades tombam
      });
      if (v > 0 && v < 1) grupo(p, TINTA, 1, (q) => { risco(q, -26 * d, -44, 28 * d, 4, 11 * (1 - v), [OURO[1], OURO[2], OURO[3]], v * 0.6, 1); estrela(q, 0, -20, 30 * (1 - v * v), 9, 0.7, [OURO[0], OURO[1], OURO[2], OURO[3]]); });
      grupo(p, TINTA, 1, (q) => k.cacos(q, 'pedra')); k.lascas(p, OURO[0]);
      // lembrete do enfraquecimento
      const m = ease.outBack(seg(t, 0.75, 0.95)); if (m > 0) grupo(p, TINTA, 0.9, (q) => { const y = -55 + Math.sin(t * 3) * 1.5, w = 7.5 * m; for (const l of [-1, 1]) escudo(q, l * 1.6, y + (l > 0 ? 1.5 : 0), w, C, l, l * 0.14); });
    },
  };
});
