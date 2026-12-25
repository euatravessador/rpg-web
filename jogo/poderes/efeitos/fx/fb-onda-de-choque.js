// Onda de Choque: soco no chão; três cristas de ar turquesa correm em leque, levantando pedrinhas.
import { efeito, grupo, estrela, sombra, cores, hex, seg, ease, smooth, SY } from './mt-base.js';
import { punho } from './fb-base.js';
const AGUA = cores('#3c6c74', '#6a9c9c', '#a5c9bd', '#dfeeda', '#fffdf4'), COURO = cores('#7a4636', '#a9694a', '#cf9668', '#efcb98', '#7d8794', '#e2e8e4'), TINTA = hex('#24464f'), PEDRA = cores('#6b5b58', '#94826f', '#c4b295'), PO = cores('#a08c78', '#c9b79c', '#e6d9c0');
const BATE = 0.17, MEIO = 0.85;
export const { meta, create } = efeito({ name: 'Onda de Choque', duration: 1.25, size: [256, 224], origin: [128, 122], camada: 'fixa', parada: [[BATE, 0.08]] }, (k) => {
  const R = k.R, ondas = [0, 1, 2].map((i) => ({ t: BATE + i * 0.1, vida: 0.6, ate: 100 - i * 14, h: 15 - i * 3 })), raio = (o, t) => 16 + (o.ate - 16) * ease.outQuad(seg(t, o.t, o.t + o.vida));
  for (let i = 0; i < 12; i++) k.quando(BATE + 0.03 + i * 0.035, (t) => { for (let j = 0; j < 3; j++) {
    const r = raio(ondas[0], t), a = k.a + R.range(-MEIO, MEIO), c = Math.cos(a), s = Math.sin(a) * SY;
    k.solta(1, c * r, s * r, 1, () => ({ tipo: 'pedra', cor: PEDRA, vx: c * 45, vy: s * 45, vz: R.range(70, 160), vida: R.range(0.4, 0.7), s: R.range(1.2, 3) }));
    if (j < 2) k.solta(1, c * r, s * r, 1, () => ({ tipo: 'po', g: -8, freio: 4, vx: c * 60, vy: s * 60, vida: R.range(0.35, 0.6), s: R.range(4, 7) }));
  } });
  // crista em pé: cinco faixas do chão para cima, da escura à clara, que baixam nas pontas
  const crista = (q, o, t) => {
    const v = seg(t, o.t, o.t + o.vida), r = raio(o, t), h = Math.round(o.h * Math.sin(Math.PI * Math.min(1, 0.25 + v * 0.75))), m = MEIO * (1.15 - 0.2 * v); if (v <= 0 || v >= 1 || h < 2) return;
    const N = 22, P = (n, z) => { const w = n / N * 2 - 1, a = k.a + w * m, alto = h * Math.sqrt(Math.max(0, 1 - w * w)), R1 = r - 6 * z * z; return [Math.cos(a) * R1, Math.sin(a) * R1 * SY - alto * z]; };
    for (let z = 0; z < 5; z++) for (let n = 0; n < N; n++) q.poly([P(n, z / 5), P(n + 1, z / 5), P(n + 1, z / 5 + 0.24), P(n, z / 5 + 0.24)], AGUA[z]);
  };
  const [x, y] = k.em(18), todas = (p, t) => { for (const o of ondas) grupo(p, TINTA, 0.92 * (1 - smooth(o.t + o.vida * 0.65, o.t + o.vida, t)), (q) => crista(q, o, t)); };
  return {
    tras(p, t) { if (t > BATE) sombra(p, ...k.em(raio(ondas[0], t) * 0.75), 34, 0.2 * (1 - seg(t, 0.5, 0.85))); k.sombras(p); k.poeira(p, PO, 0, 0.7); if (k.sa < 0.1) todas(p, t); },
    frente(p, t) {
      if (k.sa >= 0.1) todas(p, t); grupo(p, TINTA, 1, (q) => k.cacos(q, 'pedra'));
      const u = ease.inQuad(seg(t, 0.03, BATE)), v = seg(t, BATE, BATE + 0.2);
      if (v > 0 && v < 1) grupo(p, TINTA, 1, (q) => estrela(q, x, y - 2, 27 * (1 - v * v), 10, 0.2, [AGUA[1], AGUA[2], AGUA[4]], 0.72));
      if (t > 0.03 && t < 0.5) grupo(p, TINTA, 1 - smooth(0.32, 0.5, t), (q) => punho(q, x, y - 8 - 40 * (1 - u), Math.PI / 2 - 0.3 * k.lado, 1.6, COURO));
    },
  };
});
