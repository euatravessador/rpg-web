// Muralha: um escudo grande bate à frente do boneco e se desfaz numa silhueta de aço e ouro que contorna o corpo inteiro.
import { efeito, grupo, estrela, anel, escudo, corpo, sombra, cores, hex, seg, ease, smooth } from './mt-base.js';
const ACO = cores('#4d6288', '#7b96b6', '#b3cbd6', '#eaf0e6'), OURO = cores('#a06b38', '#dcae5e', '#f8e3a4', '#fffaf0'), TINTA = hex('#2f3a5c'), PO = cores('#a99a86', '#cdbfa6', '#e8dec8');
const BATE = 0.24;
export const { meta, create } = efeito({ name: 'Muralha', loop: true, duration: 12, camada: 'fixa', parada: [[BATE, 0.09]] }, (k) => {
  k.quando(BATE, () => { k.solta(14, 0, 4, 1, (i) => { const a = i / 14 * 6.28; return { tipo: 'po', g: -8, freio: 4, vx: Math.cos(a) * k.R.range(70, 150), vy: Math.sin(a) * k.R.range(50, 110), vida: 0.55, s: k.R.range(3.5, 8) }; });
    k.solta(12, 0, 5, 20, () => { const a = k.R.range(0, 6.28), v = k.R.range(60, 150); return { vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.5, vz: k.R.range(20, 160), vida: k.R.range(0.25, 0.5), s: k.R.range(3, 6), c: OURO[3] }; }); });
  const borda = (q, t) => { // faixa fina a poucos pontos do corpo, com um brilho que sobe do pé à cabeça
    const nasce = ease.outCubic(seg(t, 0.42, 0.7)), longe = 3.2 + 7 * (1 - nasce), sobe = (t * 0.55) % 1.5, topo = -48 * nasce;
    q.shade(-26, -56, 26, 12, (x, y, o) => {
      const d = corpo(x, y) - longe; if (d < 0 || d > 2.6 || y < topo) return;
      const b = Math.abs(-y / 48 - sobe) < 0.09; o.c = b ? OURO[3] : d < 1 ? OURO[2] : OURO[1];
    });
  };
  const orbita = (p, t, m) => grupo(p, TINTA, 0.85 * seg(t, 1, 1.4), (q) => { for (let i = 0; i < 3; i++) { const a = t * 1.7 + i * 2.094, s = Math.sin(a); if (s * m > 0) escudo(q, Math.cos(a) * 21, -17 + s * 9, 4.6 + s * 0.7, [OURO[1], ACO[1], ACO[2], OURO[2]]); } });
  return {
    tras(p, t) {
      if (t > 1) orbita(p, t, -1);
      sombra(p, 0, 2, 24, 0.26 * seg(t, 0.1, 0.4)); k.poeira(p, PO, 0, 0.75);
      const v = seg(t, BATE, BATE + 0.4); if (v > 0 && v < 1) grupo(p, ACO[0], 1 - v, (q) => anel(q, k.deitado(2), 16 + 44 * ease.outCubic(v), 8 * (1 - v) + 1, [OURO[1], OURO[3]]));
      if (t > 0.42 && t < 1.2) grupo(p, 0, 0.3 * seg(t, 0.42, 0.7) * (1 - seg(t, 0.8, 1.2)), (q) => q.shade(-26, -56, 26, 12, (x, y, o) => { if (corpo(x, y) < 4) o.c = ACO[2]; }));
    },
    frente(p, t) {
      const u = ease.inQuad(seg(t, 0, BATE)), some = smooth(0.44, 0.66, t), v = seg(t, BATE, BATE + 0.2);
      if (some < 1) grupo(p, TINTA, (0.35 + 0.6 * u) * (1 - some), (q) => { escudo(q, 0, -22 - 26 * (1 - u), 21 * (1.35 - 0.35 * u) * (1 + 0.15 * some), [OURO[1], ACO[1], ACO[2], v > 0 && v < 0.6 ? OURO[3] : OURO[2]]); });
      if (t > 0.42 && t < 1.15) grupo(p, TINTA, 0.9 * (1 - seg(t, 0.75, 1.15)), (q) => borda(q, t));
      // depois fica o contorno do motor (`silhueta`), que segue o corpo; aqui só três escudinhos giram, um a um passando na frente
      if (t > 1) orbita(p, t, 1);
      if (v > 0 && v < 1) grupo(p, TINTA, 1, (q) => estrela(q, 0, -26, 24 * (1 - v * v), 8, 0.4, [OURO[1], OURO[2], OURO[3]]));
      k.lascas(p, OURO[0]);
    },
  };
});
