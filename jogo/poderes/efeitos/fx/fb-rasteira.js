// Rasteira: varrida rente ao chão que levanta uma onda de poeira e pedrinhas.
import { efeito, golpe, grupo, estrela, sombra, cores, hex, seg, smooth } from './mt-base.js';
const TERRA = cores('#8a6248', '#b98e66', '#dfc094', '#f6e6c2', '#fffaf0'), TINTA = hex('#4f3530'), PO = cores('#ac9378', '#cfb898', '#eddfc4'), PEDRA = cores('#6b5b58', '#94826f', '#c4b295');
const VARRE = 0.13;
export const { meta, create } = efeito({ name: 'Rasteira', duration: 1, parada: [[VARRE, 0.06]] }, (k) => {
  const d = -k.lado, g = { pl: k.deitado(3), R: 38, W: 15, a0: k.a - 2.0 * d, vao: 3.5 * d, t0: 0.03, varre: 0.15, segura: 0.03, some: 0.22, cor: TERRA }, g2 = { ...g, R: 47, W: 5, t0: 0.06 };
  for (let i = 0; i < 14; i++) k.quando(0.05 + i * 0.012, () => { const a = k.a + d * (-1.6 + i * 0.22), c = Math.cos(a), s = Math.sin(a) * 0.74;
    k.solta(2, c * 38, s * 38, 1, (j) => ({ tipo: 'po', g: j ? -22 : -6, freio: 3, vx: c * 70 - Math.sin(a) * d * 60, vy: s * 70 + Math.cos(a) * d * 44, vida: k.R.range(0.45, 0.8), s: k.R.range(5, 8.5) }));
    k.solta(1, c * 40, s * 40, 1, () => ({ tipo: 'pedra', cor: PEDRA, vx: c * 60 - Math.sin(a) * d * 50, vy: s * 60 + Math.cos(a) * d * 40, vz: k.R.range(60, 130), vida: k.R.range(0.35, 0.6), s: k.R.range(1.2, 2.6) })); });
  const [x, y] = k.em(32, 0, 3);
  return {
    tras(p, t) { sombra(p, 0, 0, 40, 0.2 * seg(t, 0, 0.1) * (1 - smooth(0.4, 0.8, t))); k.sombras(p); if (k.sa < 0) k.poeira(p, PO, hex('#94795f'), 0.8); },
    frente(p, t) {
      if (k.sa >= 0) k.poeira(p, PO, hex('#94795f'), 0.8);
      grupo(p, TINTA, 1, (q) => { golpe(q, g2, t); golpe(q, g, t); k.cacos(q, 'pedra'); });
      const v = seg(t, VARRE, VARRE + 0.18); if (v > 0 && v < 1) grupo(p, TINTA, 1, (q) => estrela(q, x, y, 17 * (1 - v * v), 7, 0.2, [TERRA[1], TERRA[3], TERRA[4]], 0.7));
    },
  };
});
