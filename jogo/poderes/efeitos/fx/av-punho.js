// Punho da Montanha: o chão treme e incha, um braço de pedra rompe do outro lado do alvo, toma impulso e esmurra; a onda de pedras corre para fora e o braço desmorona.
import { efeito, grupo, aro, estrela, sombra, cores, hex, seg, ease, smooth, clamp, TAU, SY, P, TINTA, PEDRA, PO, pedrao, estrelaDeFendas, rodaDePedras, saltam } from './av-base.js';
const AMBAR = cores('#8a4a34', '#d29a4e', '#f4dd9a'), FUNDO = hex('#2c1f2a'), ESC = PEDRA[0], MEI = PEDRA[1], CLA = PEDRA[2], LUZ = PEDRA[3];
export const ROMPE = 0.42, BATE = 1.08;
const CAI = 1.62, BRACO = 82, ANTE = 76;
export const { meta, create } = efeito({ name: 'Punho da Montanha', duration: 2.35, size: [344, 340], origin: [172, 256], camada: 'fixa', parada: [[BATE, 0.12]] }, (k) => {
  const R = k.R, s = k.lado, B = [s * 60, -30]; // o braço nasce do lado de lá do alvo, longe do jogador
  const fendas = estrelaDeFendas(R, 10, 82, 7), onda = rodaDePedras(R, [[44, 11, BATE + 0.01, 15], [64, 15, BATE + 0.08, 21], [84, 19, BATE + 0.16, 25]]), monte = rodaDePedras(R, [[13, 6, ROMPE - 0.02, 17], [27, 10, ROMPE + 0.02, 13]]);
  for (let i = 0; i < 12; i++) k.quando(0.02 + i * 0.034, () => { const [x, y] = P(R.range(0, TAU), R.range(10, 78)); k.solta(3, x, y, 1, () => ({ tipo: 'pedra', cor: PEDRA, x: x + R.range(-9, 9), vz: R.range(70, 150), vida: 0.42, s: R.range(1.2, 3) })); k.solta(1, x, y, 1, () => ({ tipo: 'po', g: -14, freio: 3, vx: R.range(-18, 18), vida: R.range(0.4, 0.6), s: R.range(4, 7) })); });
  k.quando(ROMPE, () => { k.solta(24, ...B, 6, () => ({ tipo: 'pedra', cor: PEDRA, vx: R.range(-95, 95), vy: R.range(-50, 50), vz: R.range(120, 300), vida: R.range(0.6, 1), s: R.range(2, 5.2) })); k.solta(16, ...B, 1, (i) => ({ tipo: 'po', g: -10, freio: 3.4, vx: Math.cos(i * 0.4) * 100, vy: Math.sin(i * 0.4) * 74, vida: R.range(0.5, 0.95), s: R.range(6, 10) })); });
  k.quando(BATE, () => saltam(k, 34, 40, 28, 1.25)); k.quando(BATE + 0.14, () => saltam(k, 76, 14, 14, 0.55));
  // caminho do punho, em ângulo e distância do ombro: rompe reto, recua, desce
  const alvoA = Math.atan2(-16 - B[1], -B[0] * s) , onde = (t) => {
    const sobe = ease.outBack(seg(t, ROMPE, ROMPE + 0.26), 1.2), re = ease.inOutQuad(seg(t, 0.68, 0.93)), da = ease.inQuad(seg(t, 0.95, BATE)), D = Math.hypot(B[0], 16 + B[1]);
    // ângulo medido com o lado já espelhado: -90 graus = para cima
    const a0 = -Math.PI / 2 - 0.05, a1 = a0 + 0.24, a = a0 + (a1 - a0) * re, aF = alvoA - TAU * (alvoA > 0 ? 1 : 0), A = a + (aF - a) * da, r = (-40 + 178 * sobe + 8 * re) * (1 - da) + D * da;
    return [B[0] + s * Math.cos(A) * r, B[1] + Math.sin(A) * r];
  };
  const cotovelo = (F) => { const dx = F[0] - B[0], dy = F[1] - B[1], d = clamp(Math.hypot(dx, dy), 12, BRACO + ANTE - 1), m = (BRACO ** 2 - ANTE ** 2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, BRACO ** 2 - m * m)), L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, l = ux * s < 0.0 ? -s : s; return [B[0] + ux * m - uy * h * -l * 1, B[1] + uy * m + ux * h * -l * 1]; };
  const partes = (t) => { const F = onde(t); let E = cotovelo(F); if (E[1] > (F[1] + B[1]) / 2) E = [F[0] + B[0] - E[0], F[1] + B[1] - E[1]]; const l = []; // cotovelo sempre para cima
    const sobe = seg(t, ROMPE, ROMPE + 0.2);
    for (let i = 0; i < 4; i++) { const u = i / 3.6; l.push([B[0] + (E[0] - B[0]) * u, B[1] + (E[1] - B[1]) * u, 27 - i * 1.6, i + 3]); }
    l.push([E[0], E[1], 25, 9]); for (let i = 1; i < 4; i++) { const u = i / 4; l.push([E[0] + (F[0] - E[0]) * u, E[1] + (F[1] - E[1]) * u, 20 + i, i + 12]); }
    return { F, E, l, sobe }; };
  // punho fechado visto de lado, apontado para `g`: palma, quatro dedos dobrados, polegar
  const punho = (q, x, y, g, e) => {
    const c = Math.cos(g), z = Math.sin(g), v = -s, T = (l) => l.map(([f, n]) => [x + (f * c - n * v * z) * e, y + (f * z + n * v * c) * e]), po = (cor, l) => q.poly(T(l), cor);
    po(ESC, [[-24, -21], [-6, -32], [20, -36], [30, -30], [30, 30], [18, 35], [-8, 31], [-24, 20]]); po(MEI, [[-22, -18], [-5, -29], [20, -33], [27, -28], [27, 20], [16, 28], [-8, 24], [-21, 14]]);
    po(CLA, [[-18, -17], [-4, -27], [16, -31], [12, -18], [-4, -10], [-17, -8]]);
    for (let i = 0; i < 4; i++) { const n = -35 + i * 17.6, f = [36, 40, 39, 33][i]; // dedos
      po(ESC, [[10, n], [f - 4, n - 1], [f + 2, n + 4], [f + 2, n + 13], [f - 4, n + 17.6], [10, n + 17.6]]); po(MEI, [[11, n + 2], [f - 5, n + 1], [f, n + 5], [f, n + 12], [f - 5, n + 15], [11, n + 15]]); po(CLA, [[12, n + 2], [f - 5, n + 1.5], [f - 1, n + 5], [f - 2, n + 8], [12, n + 8]]); po(LUZ, [[f - 9, n + 2.5], [f - 5, n + 2], [f - 1.5, n + 5], [f - 5, n + 6]]); po(ESC, [[21, n + 1], [23, n + 1], [22, n + 16], [20, n + 16]]); }
    po(ESC, [[-8, 2], [6, -6], [27, -4], [31, 4], [26, 13], [6, 14], [-6, 22]]); po(MEI, [[-5, 4], [7, -4], [25, -2], [28, 4], [24, 10], [5, 11], [-4, 17]]); po(CLA, [[-3, 4], [7, -3], [24, -1], [22, 4], [6, 5]]); // polegar
    po(AMBAR[0], [[-19, 2], [-12, 5], [-13, 9], [-20, 6]]); po(AMBAR[1], [[-16, -14], [-6, -17], [-2, -23], [0, -22], [-3, -15], [-13, -11]]); po(AMBAR[2], [[-13, -13], [-6, -16], [-4, -19], [-5, -15]]);
  };
  const giro = (d) => Math.atan2(d.F[1] - d.E[1], d.F[0] - d.E[0]);
  // pedaços do desmoronamento: guardam o lugar de onde caem
  const fim = partes(BATE), cacos = [...fim.l.map(([x, y, r, n], i) => ({ x, y, r, n, h: CAI + 0.02 * i, chao: B[1] + (0 - B[1]) * i / 8 + 6 })), ...[[-20, -14], [18, -12], [0, 6], [-14, 14], [20, 14], [2, -26]].map(([a, b], i) => ({ x: fim.F[0] + a, y: fim.F[1] + b, r: R.range(12, 17), n: i + 30, h: CAI + 0.03 * i, chao: 4 + b * 0.4 }))].sort((a, b) => a.chao - b.chao);
  k.quando(CAI + 0.12, () => { k.solta(18, s * 26, -14, 20, () => ({ tipo: 'pedra', cor: PEDRA, x: s * R.range(-20, 74), z: R.range(6, 70), vx: R.range(-60, 60), vy: R.range(-30, 30), vz: R.range(0, 100), vida: R.range(0.4, 0.65), s: R.range(2, 5) })); k.solta(18, 0, 0, 1, (i) => ({ tipo: 'po', x: s * R.range(-20, 76), y: R.range(-32, 8), g: -16, freio: 3, vx: R.range(-60, 60), vy: R.range(-20, 20), vida: R.range(0.4, 0.58), s: R.range(6, 11) })); });
  return {
    tras(p, t) {
      const f = 1 - smooth(1.9, 2.3, t), pre = seg(t, 0.02, ROMPE), abre = t < BATE ? 0.55 * ease.outQuad(pre) : 0.55 + 0.45 * ease.outCubic(seg(t, BATE, BATE + 0.15)), fecha = ease.inQuad(seg(t, 1.8, 2.2)) * 9, calor = t < BATE ? pre : 1 - smooth(1.4, 1.9, t);
      sombra(p, 0, 0, 86 * ease.outCubic(pre), 0.2 * f); sombra(p, ...B, 38 * ease.outCubic(seg(t, ROMPE - 0.2, ROMPE + 0.2)), 0.45 * (1 - seg(t, 1.8, 2.2)));
      if (t > 0.6 && t < BATE) sombra(p, 0, 0, 18 + 24 * seg(t, 0.6, BATE), 0.5 * seg(t, 0.6, 1));
      const j = t < ROMPE ? Math.round(Math.sin(t * 95) * 1.4) : 0; p.tx += j;
      grupo(p, TINTA, f, (q) => { fendas(q, abre, 1.6 - fecha, hex('#c4b295')); fendas(q, abre, -fecha, FUNDO); });
      if (calor > 0.05) grupo(p, 0, f, (q) => { fendas(q, abre, -2 - (1 - calor) * 5 - fecha, AMBAR[0], 1); fendas(q, abre, -4 - (1 - calor) * 5 - fecha, AMBAR[1], 1); fendas(q, abre, -5.6 - (1 - calor) * 5 - fecha, AMBAR[2], 1); });
      p.tx -= j;
      k.sombras(p); if (t > BATE) onda.pinta(p, t, true, 1.75, PEDRA, 0.3);
      p.tx += Math.round(B[0]); p.ty += Math.round(B[1]); monte.pinta(p, t, true, 1.75, PEDRA, 0.3); p.tx -= Math.round(B[0]); p.ty -= Math.round(B[1]);
      k.poeira(p, PO, 0, 0.8);
    },
    frente(p, t) {
      if (t >= ROMPE && t < CAI) {
        const d = partes(t), solo = B[1] + 12;
        if (t > 0.95 && t < BATE) grupo(p, 0, 0.55, (q) => { for (let i = 3; i > 0; i--) { const m = partes(Math.max(0.95, t - i * 0.022)); q.circle(...m.F, 30 - i * 4, PO[i > 1 ? 0 : 1]); } });
        grupo(p, TINTA, 1, (q) => { for (const [x, y, r, n] of d.l) pedrao(q, x, y, r, n, PEDRA, n); }, -1e3, solo);
        grupo(p, TINTA, 1, (q) => punho(q, ...d.F, giro(d), 1.02), -1e3, t < 0.72 ? solo : 1e3);
      } else if (t >= CAI) grupo(p, TINTA, 1, (q) => { for (const c of cacos) { const u = Math.max(0, t - c.h), y = Math.min(c.chao, c.y + 420 * u * u), v = seg(t, c.h + 0.24, c.h + 0.52); if (v < 1) pedrao(q, c.x + (c.x - s * 26) * u * 0.5, y, c.r * (1 - ease.inQuad(v)), c.n, PEDRA, c.n + u * 3); } });
      p.tx += Math.round(B[0]); p.ty += Math.round(B[1]); monte.pinta(p, t, false, 1.75, PEDRA, 0.3); p.tx -= Math.round(B[0]); p.ty -= Math.round(B[1]);
      if (t > BATE) onda.pinta(p, t, false, 1.75, PEDRA, 0.3);
      const u = seg(t, BATE, BATE + 0.17); if (t >= BATE && u < 1) grupo(p, TINTA, 1, (q) => estrela(q, 0, 4, 78 * (1 - u * u), 13, 0.4, [PO[0], AMBAR[1], AMBAR[2], hex('#fbe9bc')], 0.6));
      const v = seg(t, BATE + 0.02, BATE + 0.4); if (v > 0 && v < 1) grupo(p, TINTA, 1 - v * v, (q) => aro(q, 3, 36 + 56 * ease.outCubic(v), 9 * (1 - v) + 1, [PO[0], PO[1], PO[2], hex('#eee2c8')]));
      grupo(p, TINTA, 1, (q) => k.cacos(q, 'pedra'));
    },
  };
});
