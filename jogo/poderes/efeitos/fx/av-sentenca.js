// Sentença do Rei: a espada do rei se forma no alto, recua e desce. O chão racha em estrela, as lajes levantam e quatro estandartes brotam em volta.
import { efeito, grupo, aro, sombra, estrela, cores, hex, seg, ease, smooth, clamp, TAU, SY, P, TINTA, PO, laje, estrelaDeFendas, saltam, caco, rodaDePedras } from './av-base.js';
const ACO = cores('#6c7b8f', '#a3b3bd', '#d5ddd6', '#fbf6e6'), OURO = cores('#7d5330', '#b98540', '#dbb05a', '#f4dd9a'), PANO = cores('#6e2a35', '#a23f43', '#c96254'), COURO = cores('#4d3433', '#7b5144'), FUNDO = hex('#2c1f2a'), BRASA = cores('#8a4a34', '#d29a4e', '#f4dd9a');
export const BATE = 0.68;
const ALTO = 52, TAM = 134, SOME = 1.95;
// Espada de ponta para baixo, com a ponta em (0, y).
function espada(q, y, brilho) {
  const t = y - TAM;
  q.poly([[-14, t], [14, t], [13, y - 26], [0, y], [-13, y - 26]], ACO[1]);
  q.poly([[-14, t], [-4, t], [-4, y - 30], [0, y - 3], [0, y], [-13, y - 26]], ACO[3]); q.poly([[8, t], [14, t], [13, y - 26], [0, y], [0, y - 6], [8, y - 28]], ACO[0]);
  q.rect(-4, t, 8, TAM - 40, ACO[2]); q.rect(-1, t, 3, TAM - 46, ACO[0]); q.poly([[-4, y - 40], [4, y - 40], [0, y - 32]], ACO[2]);
  for (let i = 0; i < 3; i++) { const Y = t + 24 + i * 20; q.poly([[0.5, Y - 6], [6, Y], [0.5, Y + 6], [-5, Y]], OURO[1]); q.poly([[0.5, Y - 4], [4, Y], [0.5, Y + 4], [-3, Y]], OURO[3]); }
  if (brilho > 0 && brilho < 1) { const Y = t + (TAM - 20) * brilho; q.poly([[-14, Y + 9], [14, Y - 9], [14, Y - 2], [-14, Y + 16]], ACO[3]); }
  // guarda com pontas para baixo, punho e pomo com a pedra vermelha
  q.poly([[-37, t - 5], [-31, t - 14], [31, t - 14], [37, t - 5], [34, t + 8], [27, t + 1], [12, t + 3], [0, t + 12], [-12, t + 3], [-27, t + 1], [-34, t + 8]], OURO[1]);
  q.poly([[-35, t - 6], [-30, t - 13], [30, t - 13], [26, t - 8], [-28, t - 7], [-33, t + 2]], OURO[3]); q.poly([[-26, t - 6], [26, t - 7], [12, t], [0, t + 8], [-12, t]], OURO[2]);
  q.circle(0, t - 3, 6, OURO[0]); q.circle(0, t - 3, 4.5, PANO[1]); q.circle(-1, t - 4.5, 2, PANO[2]);
  q.rect(-5, t - 44, 10, 31, COURO[0]); for (let i = 0; i < 6; i++) q.poly([[-5, t - 16 - i * 5], [5, t - 19 - i * 5], [5, t - 16.5 - i * 5], [-5, t - 13.5 - i * 5]], COURO[1]);
  q.circle(0, t - 49, 9, OURO[0]); q.circle(-0.5, t - 49.5, 7.5, OURO[1]); q.circle(-1.5, t - 51, 5, OURO[3]); q.circle(0.5, t - 49, 3.4, PANO[1]);
}
const TOPO = TAM + 60;
export const { meta, create } = efeito({ name: 'Sentença do Rei', duration: 2.55, size: [260, 330], origin: [130, 262], camada: 'fixa', parada: [[BATE, 0.1]] }, (k) => {
  const R = k.R, fendas = estrelaDeFendas(R, 9, 80, 6.5), onda = rodaDePedras(R, [[74, 17, BATE + 0.12, 15]]);
  const lajes = Array.from({ length: 11 }, (_, i) => { const a = (i + 0.5 + R.range(-0.2, 0.2)) / 11 * TAU, r = i % 2 ? R.range(50, 58) : R.range(30, 38); return { a, r, t: BATE + r * 0.0012, h: R.range(8, 17) * (Math.sin(a) > 0.3 ? 0.65 : 1), L: R.range(7, 11), W: R.range(7, 10) }; }).sort((x, y) => Math.sin(x.a) * x.r - Math.sin(y.a) * y.r);
  const mastros = [-2.55, -0.6, 0.6, 2.55].map((a, i) => ({ a, t: BATE + 0.1 + i * 0.05, i }));
  k.quando(BATE, () => { saltam(k, 30, 34, 24, 1.15); });
  k.quando(BATE + 0.12, () => saltam(k, 66, 12, 12, 0.7));
  for (let i = 0; i < 16; i++) k.quando(0.06 + i * 0.024, () => k.solta(2, 0, 0, 0, () => ({ tipo: 'ouro', x: R.range(-46, 46), y: R.range(-6, 6), z: R.range(60, 200), g: -60, vida: R.range(0.25, 0.45), s: R.range(1.4, 3), c: R.pick([OURO[3], OURO[2], ACO[3]]) })));
  for (let i = 0; i < 18; i++) k.quando(SOME + i * 0.021, () => k.solta(4, 0, 0, 0, () => { const h = TOPO * (1 - i / 18) - 6; return { tipo: 'ouro', x: R.range(-14, 14) * (h > TAM - 14 && h < TAM + 8 ? 2.4 : 1), y: 0, z: h, vx: R.range(-26, 26), vz: R.range(10, 50), g: -40, vida: R.range(0.25, 0.42), s: R.range(1.5, 3.4), c: R.pick([OURO[3], OURO[2], ACO[3], ACO[2]]) }; }));
  // altura da ponta: paira, recua e cai; crava 14 pontos
  const ponta = (t) => (t < 0.5 ? -ALTO - 3 * Math.sin(t * 9) : t < 0.6 ? -ALTO - 12 * ease.outQuad(seg(t, 0.5, 0.6)) : -ALTO - 12 + (ALTO + 26) * ease.inQuad(seg(t, 0.6, BATE)));
  const pano = (q, m, t) => {
    const [x, y] = P(m.a, 88), u = ease.outBack(seg(t, m.t, m.t + 0.16), 1.6) * (1 - ease.inQuad(seg(t, SOME + m.i * 0.05, SOME + 0.32 + m.i * 0.05))), s = y + 70 * (1 - u), T = s - 66;
    if (u < 0.05) return;
    grupo(q, TINTA, 1, (g) => {
      g.rect(x - 1, T, 3, 66, OURO[0]); g.rect(x - 1, T, 1, 66, OURO[2]); g.rect(x - 10, T + 3, 21, 3, OURO[1]); g.rect(x - 10, T + 3, 21, 1, OURO[3]);
      g.poly([[x + 0.5, T - 9], [x + 4.5, T - 3], [x + 0.5, T + 2], [x - 3.5, T - 3]], OURO[2]); g.poly([[x + 0.5, T - 9], [x + 0.5, T + 2], [x - 3.5, T - 3]], OURO[3]);
      const abre = ease.outCubic(seg(t, m.t + 0.1, m.t + 0.32));
      for (let j = 0; j < 38 * abre; j++) { const o = Math.sin(t * 9 - j * 0.17 + m.i) * j * 0.07; for (let i = -8; i <= 8; i++) { if (j > 30 + Math.abs(i) * 0.9) continue; const f = Math.sin(i * 0.5 + j * 0.13 - t * 9 + m.i); const b = Math.abs(i) > 6; g.px(x + 0.5 + i + o, T + 6 + j, b ? OURO[f > 0 ? 2 : 1] : (Math.abs(i) + Math.abs(j - 13) * 0.8 < 4.5) ? OURO[3] : f > 0.45 ? PANO[2] : f > -0.5 ? PANO[1] : PANO[0]); } }
    }, -1e3, y + 1);
  };
  const levanta = (p, t) => { // tudo atrás dos bonecos: ninguém some no meio das lajes
    const f = 1 - ease.inQuad(seg(t, SOME, SOME + 0.35));
    if (t > BATE && f > 0) grupo(p, TINTA, 1, (q) => { for (const l of lajes) { const h = l.h * ease.outBack(seg(t, l.t, l.t + 0.14), 2) * f; if (h > 0.6) laje(q, l.a, l.r, l.L * Math.min(1, f * 2), l.W * Math.min(1, f * 2), h); } });
  };
  return {
    tras(p, t) {
      const f = 1 - smooth(2.1, 2.5, t), g = seg(t, 0.03, 0.42), giro = -Math.PI / 2, dentro = (a) => ((a - giro + TAU * 2) % TAU) / TAU <= g;
      // anel de ouro fosco em forma de coroa
      grupo(p, OURO[0], f, (q) => {
        aro(q, 0, 88, 6, [OURO[1], OURO[2], OURO[3]], dentro); aro(q, 0, 62, 3, [OURO[1], OURO[2]], dentro);
        for (let i = 0; i < 20; i++) { const a = giro + (i + 0.5) / 20 * TAU; if ((i + 0.5) / 20 > g) break; const s = 0.1; q.poly([P(a - s, 78), P(a, i % 5 === 2 ? 65 : 70), P(a + s, 78)], OURO[i % 5 === 2 ? 3 : 2]); }
      });
      if (t < BATE) sombra(p, 0, 0, 14 + 26 * seg(t, 0.1, BATE), 0.45 * seg(t, 0.05, 0.4));
      if (t >= BATE) {
        const abre = ease.outCubic(seg(t, BATE, BATE + 0.2)), fecha = 1 - ease.inQuad(seg(t, SOME + 0.1, SOME + 0.45)), calor = 1 - smooth(1.2, 1.9, t);
        grupo(p, TINTA, f, (q) => { fendas(q, abre, 1.6 - (1 - fecha) * 8, hex('#c4b295')); fendas(q, abre, -(1 - fecha) * 8, FUNDO); });
        if (calor > 0.05) grupo(p, 0, f, (q) => { fendas(q, abre, -2 - (1 - calor) * 5, BRASA[0], 1); fendas(q, abre, -3.6 - (1 - calor) * 5, BRASA[1], 1); fendas(q, abre, -5 - (1 - calor) * 5, BRASA[2], 1); });
      }
      k.sombras(p); levanta(p, t); if (t > BATE) onda.pinta(p, t, true, SOME); for (const m of mastros) if (Math.sin(m.a) < 0) pano(p, m, t);
      k.poeira(p, PO, 0, 0.75);
    },
    frente(p, t) {
      const nasce = seg(t, 0.06, 0.4), y = t < BATE ? ponta(t) : 14, vai = seg(t, SOME, SOME + 0.38), treme = t > BATE && t < BATE + 0.25 ? Math.sin(t * 160) * 2 * (1 - seg(t, BATE, BATE + 0.25)) : 0;
      if (t > 0.6 && t < BATE + 0.08) { const v = 1 - seg(t, BATE, BATE + 0.08); grupo(p, 0, 0.8 * v, (q) => { for (const [x, l] of [[-34, 60], [-21, 95], [21, 90], [34, 64], [-9, 40], [9, 44]]) q.poly([[x - 1.6, y - 150], [x + 1.6, y - 150], [x, y - 150 - l * 0.5 * v]], ACO[3]); }); }
      if (nasce > 0 && vai < 1) {
        const de = -1e3 + (t > SOME ? 1e3 + (y - TOPO) + (TOPO - y) * vai : 0), linha = y - TOPO + (TOPO + 2) * ease.inOutQuad(nasce);
        p.tx += Math.round(treme); grupo(p, TINTA, 1, (q) => espada(q, y, seg(t, 0.95, 1.4)), de, nasce < 1 ? linha : t < BATE ? 1e3 : 3); p.tx -= Math.round(treme);
        if (nasce < 1) grupo(p, OURO[1], 1, (q) => q.rect(-22 - 6 * Math.sin(t * 40), linha - 1, 44 + 12 * Math.sin(t * 40), 2, OURO[3]));
      }
      if (t > BATE) onda.pinta(p, t, false, SOME);
      const u = seg(t, BATE, BATE + 0.2); if (t >= BATE && u < 1) grupo(p, OURO[0], 1, (q) => estrela(q, 0, -2, 62 * (1 - u * u), 12, 0.2, [OURO[1], OURO[2], OURO[3], ACO[3]], 0.6));
      for (const m of mastros) if (Math.sin(m.a) >= 0) pano(p, m, t);
      const v = seg(t, 1.08, 1.5); if (v > 0 && v < 1) grupo(p, OURO[0], 1 - v * v, (q) => aro(q, 4, 46 + 44 * ease.outCubic(v), 7 * (1 - v) + 1, [OURO[1], OURO[2], OURO[3]]));
      grupo(p, TINTA, 1, (q) => k.cacos(q, 'pedra')); grupo(p, OURO[0], 1, (q) => { for (const c of k.lista('ouro')) caco(q, c.x, c.y - c.z, c.s * Math.min(1, c.vida * 6), c.c); });
    },
  };
});
