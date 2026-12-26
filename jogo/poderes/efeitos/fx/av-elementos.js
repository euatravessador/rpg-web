// Quatro Elementos: fogo, gelo, pedra e raio giram cada vez mais depressa sobre o alvo e caem um por um; o último junta tudo.
import { efeito, FOGO, rolos, grupo, aro, risco, estrela, nuvem, sombra, cores, hex, seg, ease, smooth, clamp, TAU, SY, P, TINTA, PEDRA, PO, pedrao, rodaDePedras, saltam, rand } from './av-base.js';
const GELO = cores('#4d6790', '#7ba0c0', '#a9cddc', '#d9edee', '#f8fcf8'), RAIO = cores('#4a437c', '#7d74b8', '#a9a1da', '#cbc3ec', '#e6dff6');
export const HORAS = [0.85, 1.2, 1.55, 1.95];
const ALTO = 128, CAI = 0.15, FIM = 2.03;
// Lugar em que cada um cai, em volta do alvo; o raio cai no meio.
const ONDE = [[2.5, 40], [-0.55, 44], [1.15, 42], [0, 0]];
const cristal = (q, x, y, h, w, tomba, C) => { const T = [x + tomba, y - h];
  q.poly([[x - w * 0.5, y], [x - w * 0.62 + tomba * 0.55, y - h * 0.6], T, [x + w * 0.62 + tomba * 0.55, y - h * 0.66], [x + w * 0.5, y], [x, y + w * 0.28]], C[1]);
  q.poly([[x - w * 0.5, y], [x - w * 0.62 + tomba * 0.55, y - h * 0.6], T, [x - w * 0.05 + tomba * 0.5, y - h * 0.5], [x, y + w * 0.28]], C[3]);
  q.poly([[x - w * 0.05 + tomba * 0.5, y - h * 0.5], T, [x + w * 0.2 + tomba * 0.5, y - h * 0.55], [x + w * 0.12, y + w * 0.2], [x, y + w * 0.28]], C[2]); };
export const { meta, create } = efeito({ name: 'Quatro Elementos', duration: 2.7, size: [260, 330], origin: [130, 254], camada: 'fixa', parada: [[HORAS[3], 0.08]] }, (k) => {
  const R = k.R, roda = rodaDePedras(R, [[11, 4, 0, 44], [27, 8, 0.04, 22]]), gelo = Array.from({ length: 11 }, (_, i) => { const a = i / 11 * TAU + R.range(-0.2, 0.2), r = i % 3 ? R.range(16, 27) : R.range(0, 9); return { x: Math.cos(a) * r, y: Math.sin(a) * r * SY, h: i % 3 ? R.range(20, 36) : R.range(48, 66), w: i % 3 ? R.range(9, 12) : R.range(15, 18), l: Math.cos(a) * r * 0.55, t: r * 0.002 }; }).sort((a, b) => a.y - b.y);
  const lugar = ONDE.map(([a, r]) => P(a, r));
  // onde está cada esfera: roda acelerando e se fechando até a hora de cair
  const giro = (t) => k.a + t * 2.6 + t * t * 2.4;
  const bola = (i, t) => { const sobe = ease.outBack(seg(t, 0.05 + i * 0.06, 0.4 + i * 0.06), 1.4), a = giro(t) + i * TAU / 4, r = 58, h = ALTO * (0.35 + 0.65 * sobe), c = seg(t, HORAS[i] - CAI, HORAS[i]), [x, y] = P(a, r * sobe, h);
    const A = i === 3 ? ease.inOutQuad(seg(t, HORAS[3] - 0.28, HORAS[3] - 0.03)) : ease.inQuad(c); return { x: x + (lugar[i][0] - x) * A, y: y + ((i === 3 ? -188 : lugar[i][1] - 8) - y) * A, atras: Math.sin(a) < 0, e: ease.outBack(seg(t, 0.05 + i * 0.06, 0.3 + i * 0.06)), a, c }; };
  k.quando(HORAS[0], () => { const [x, y] = lugar[0];
    k.solta(17, x, y, 6, (i) => ({ tipo: 'fogo', g: -110, freio: 3.2, vx: R.range(-85, 85), vy: R.range(-50, 50), vz: R.range(20, 150), vida: R.range(0.45, 0.95), s: R.range(9, 17) }));
    k.solta(16, x, y, 6, () => ({ tipo: 'brasa', g: 160, vx: R.range(-110, 110), vy: R.range(-60, 60), vz: R.range(60, 210), vida: R.range(0.4, 0.8), s: R.range(1, 2.1), c: R.pick(FOGO.slice(2)) })); });
  for (let i = 0; i < 22; i++) k.quando(HORAS[0] + 0.08 + i * 0.045, () => k.solta(2, lugar[0][0] + R.range(-22, 22), lugar[0][1] + R.range(-8, 8), 2, () => ({ tipo: 'fogo', g: -120, freio: 2, vx: R.range(-8, 8), vz: R.range(20, 60), vida: R.range(0.35, 0.65), s: R.range(7, 12) })));
  k.quando(HORAS[1], () => k.solta(20, ...lugar[1], 8, () => ({ vx: R.range(-140, 140), vy: R.range(-80, 80), vz: R.range(40, 190), vida: R.range(0.35, 0.7), s: R.range(3, 6), c: R.pick(GELO.slice(2)) })));
  k.quando(HORAS[2], () => { const [x, y] = lugar[2]; k.solta(18, x, y, 5, () => ({ tipo: 'pedra', cor: PEDRA, vx: R.range(-95, 95), vy: R.range(-60, 60), vz: R.range(90, 230), vida: R.range(0.5, 1), s: R.range(1.6, 4) })); k.solta(12, x, y, 1, (i) => ({ tipo: 'po', g: -10, freio: 3.4, vx: Math.cos(i * 0.52) * 105, vy: Math.sin(i * 0.52) * 78, vida: R.range(0.5, 0.9), s: R.range(5, 9) })); });
  k.quando(HORAS[3], () => { saltam(k, 40, 16, 20, 1.1);
    for (const c of gelo) k.solta(4, lugar[1][0] + c.x, lugar[1][1] + c.y, c.h * R.range(0.1, 0.8), () => ({ vx: c.x * 4 + R.range(-90, 90), vy: R.range(-60, 60), vz: R.range(30, 210), vida: R.range(0.35, 0.65), s: R.range(3.5, 7.5), c: R.pick(GELO.slice(1)) }));
    k.solta(20, ...lugar[2], 12, () => ({ tipo: 'pedra', cor: PEDRA, vx: R.range(-130, 130), vy: R.range(-80, 80), vz: R.range(120, 290), vida: R.range(0.45, 0.7), s: R.range(2.5, 6.5) }));
    k.solta(14, ...lugar[0], 8, () => ({ tipo: 'fogo', g: -90, freio: 3, vx: R.range(-120, 120), vy: R.range(-70, 70), vz: R.range(20, 140), vida: R.range(0.3, 0.6), s: R.range(8, 14) })); k.solta(26, 0, 0, 10, (i) => ({ vx: R.range(-200, 200), vy: R.range(-120, 120), vz: R.range(30, 240), vida: R.range(0.3, 0.6), s: R.range(3, 6.5), c: R.pick([RAIO[3], GELO[3], FOGO[3], RAIO[4]]) })); });
  const orbe = (p, i, t) => {
    const b = bola(i, t); if (t >= HORAS[i] + (i === 3 ? 0.42 : 0) || b.e <= 0.05) return; const { x, y } = b, C = [FOGO, GELO, PEDRA, RAIO][i];
    // cauda: a posição de instantes atrás
    if (t > 0.25) grupo(p, 0, 1, (q) => { for (let j = 7; j > 0; j--) { const v = bola(i, t - j * 0.018); if (v.e > 0.3) q.circle(v.x, v.y, 9.5 * (1 - j / 8.5), i === 2 ? PO[j > 4 ? 0 : 1] : C[j > 5 ? 1 : j > 2 ? 2 : 3]); } });
    grupo(p, C[0] && i === 2 ? TINTA : C[0], 1, (q) => {
      if (i === 0) { for (let j = 0; j < 7; j++) { const a = j * 0.9 + t * 9; nuvem(q, [[x + Math.cos(a) * 9, y - 5 + Math.sin(a) * 8 - (j % 3) * 6, (9 + (j % 3) * 2.5) * b.e]], [FOGO[1], FOGO[2], FOGO[3]]); } q.circle(x, y + 1, 9 * b.e, FOGO[4]); }
      else if (i === 1) { for (const [d, g, w] of [[-12, 20, 10], [12, 19, 10], [0, 31, 17]]) { cristal(q, x + d, y + 2, g * b.e, w * b.e, d * 0.5, GELO); q.poly([[x + d - w * 0.5, y + 2], [x + d + w * 0.5, y + 2], [x + d * 1.3, y + 2 + g * 0.6 * b.e]], GELO[1]); q.poly([[x + d - w * 0.5, y + 2], [x + d, y + 2], [x + d * 1.3, y + 2 + g * 0.6 * b.e]], GELO[2]); } }
      else if (i === 2) { pedrao(q, x, y, 22 * b.e, 7, PEDRA, t * 5); for (let j = 0; j < 4; j++) { const a = t * 7 + j * TAU / 4; pedrao(q, x + Math.cos(a) * 31, y + Math.sin(a) * 13, 5.5 * b.e, j + 2, PEDRA, a); } }
      else { const m = b.e * (1 + 0.5 * seg(t, HORAS[3] - 0.28, HORAS[3])) * (1 - 0.9 * ease.inQuad(seg(t, HORAS[3] + 0.1, HORAS[3] + 0.42))); q.circle(x, y, 15 * m, RAIO[1]); q.circle(x - 1, y - 1, 11.5 * m, RAIO[2]); q.circle(x - 2, y - 2, 7 * m, RAIO[4]); }
    });
    if (i === 3) grupo(p, RAIO[0], 1, (q) => { const n = Math.floor(t * 30); for (let j = 0; j < 5; j++) { let a = j * TAU / 5 + rand(n >> 1, j) * 1.2, X = x + Math.cos(a) * 12, Y = y + Math.sin(a) * 12; for (let m = 1; m < 4; m++) { const nx = x + Math.cos(a + (rand(n >> 1, j, m) - 0.5)) * (12 + m * 7), ny = y + Math.sin(a + (rand(n >> 1, j, m) - 0.5)) * (12 + m * 7); q.line(X, Y, nx, ny, RAIO[4]); X = nx; Y = ny; } } });
  };
  // o raio: tronco largo e torto do alto ao chão, em três clarões
  const tronco = (s) => Array.from({ length: 9 }, (_, i) => [i === 8 ? 0 : (rand(s, i) - 0.5) * 34, -188 + i * 23.5]);
  const traco = (q, pts, w, c) => { for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [x, y] = pts[i], L = Math.hypot(x - a, y - b), u = (y - b) / L * w / 2, v = -(x - a) / L * w / 2; q.poly([[a + u, b + v], [x + u, y + v], [x - u, y - v], [a - u, b - v]], c); q.circle(x, y, w / 2, c); } };
  const cai = (p, t) => { for (const [d, dura, w, s] of [[0, 0.16, 1, 3], [0.2, 0.09, 0.6, 8], [0.34, 0.1, 0.75, 12]]) { const u = (t - HORAS[3] - d) / dura; if (u < 0 || u >= 1) continue; const T = tronco(s), e = w * (1 - u * 0.6);
    const galhos = [2, 4, 6].map((i) => { const [x, y] = T[i], l = i % 4 ? 1 : -1; return [[x, y], [x + l * 17, y + 13], [x + l * 26, y + 30], [x + l * 42, y + 40]]; });
    grupo(p, RAIO[0], 1, (q) => { for (const [m, c] of [[20, RAIO[1]], [14, RAIO[2]], [8, RAIO[4]]]) { traco(q, T, Math.max(1.2, m * e), c); for (const g of galhos) traco(q, g, Math.max(1, m * e * 0.4), c); } }); } };
  // o que fica no chão em volta de cada queda
  const cena = (p, t, atras) => {
    const [fx, fy] = lugar[0], [gx, gy] = lugar[1], [px, py] = lugar[2], some = 1 - ease.inQuad(seg(t, FIM, FIM + 0.1));
    if (atras === (gy < 0) && t >= HORAS[1] && some > 0) grupo(p, GELO[0], 1, (q) => { for (const c of gelo) { const h = ease.outBack(seg(t, HORAS[1] + c.t, HORAS[1] + c.t + 0.13), 2.2) * some; if (h > 0.05) cristal(q, gx + c.x, gy + c.y, c.h * h, c.w * Math.min(1, h * 1.5), c.l * h, GELO); } });
    if (atras === (fy < 0)) rolos(p, k, 'fogo', FOGO);
    if (atras === (py < 0) && t >= HORAS[2]) { p.tx += Math.round(px); p.ty += Math.round(py); roda.pinta(p, t - HORAS[2], true, FIM - HORAS[2], PEDRA, 0.1); roda.pinta(p, t - HORAS[2], false, FIM - HORAS[2], PEDRA, 0.1); p.tx -= Math.round(px); p.ty -= Math.round(py); }
  };
  return {
    tras(p, t) {
      const g = seg(t, 0, 0.5), f = 1 - smooth(FIM + 0.15, FIM + 0.6, t), Q = [FOGO, GELO, PO, RAIO];
      // roda do chão em quatro partes, uma cor para cada elemento
      grupo(p, hex('#4d4350'), 0.95 * f, (q) => { for (let i = 0; i < 4; i++) { const de = k.a + i * TAU / 4, so = (a) => { const u = (((a - de) % TAU) + TAU) % TAU; return u > 0.07 && u < 0.07 + (TAU / 4 - 0.14) * g; }; const C = Q[i]; aro(q, 0, 84, 5, [C[1], C[2], C[3] ?? C[2]], so); aro(q, 0, 73, 2, [C[2]], so); const [x, y] = P(de + TAU / 8, 78); if (g > 0.6) { q.poly([[x, y - 7], [x + 8, y], [x, y + 7], [x - 8, y]], C[1]); q.poly([[x, y - 5], [x + 5, y], [x, y + 5], [x - 5, y]], C[C.length - 1]); } } });
      for (let i = 0; i < 4; i++) { const [x, y] = lugar[i], u = seg(t, HORAS[i] - 0.3, HORAS[i]); if (t < HORAS[i]) sombra(p, x, y, 8 + 16 * u, 0.4 * u); }
      const q0 = seg(t, HORAS[0], HORAS[0] + 0.1); if (q0 > 0) sombra(p, ...lugar[0], 34 * q0, 0.5 * f, FOGO[0]); if (t > HORAS[1]) sombra(p, ...lugar[1], 38 * ease.outCubic(seg(t, HORAS[1], HORAS[1] + 0.2)), 0.65 * f, GELO[2]);
      if (t > HORAS[3]) { const u = ease.outCubic(seg(t, HORAS[3], HORAS[3] + 0.12)); grupo(p, RAIO[0], 1 - smooth(HORAS[3] + 0.35, HORAS[3] + 0.6, t), (q) => { const n = Math.floor(t * 20); for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + 0.2; let v = [0, 0]; for (let j = 1; j < 6; j++) { const z = P(a + (rand(n, i, j) - 0.5) * 0.35, 14 * j * u); q.line(...v, ...z, RAIO[4]); q.line(v[0], v[1] + 1, z[0], z[1] + 1, RAIO[2]); v = z; } } }); }
      k.sombras(p); k.poeira(p, PO, 0, 0.75); cena(p, t, true); for (let i = 0; i < 4; i++) if (t > 0.05 && bola(i, t).atras && bola(i, t).c <= 0) orbe(p, i, t);
    },
    frente(p, t) {
      cena(p, t, false); cai(p, t); for (let i = 0; i < 4; i++) if (t > 0.05 && (!bola(i, t).atras || bola(i, t).c > 0)) orbe(p, i, t);
      const cor = [[FOGO[2], FOGO[3], FOGO[4]], [GELO[2], GELO[3], GELO[4]], [PO[0], PO[1], PO[2]], [RAIO[2], RAIO[3], RAIO[4]]];
      HORAS.forEach((h, i) => { const u = seg(t, h, h + 0.17); if (u > 0 && u < 1) grupo(p, [FOGO[0], GELO[0], TINTA, RAIO[0]][i], 1, (q) => estrela(q, lugar[i][0], lugar[i][1] - 3, (i === 3 ? 62 : 38) * (1 - u * u), 11, i, cor[i], 0.68)); });
      const v = seg(t, HORAS[3] + 0.03, HORAS[3] + 0.42); if (v > 0 && v < 1) grupo(p, RAIO[0], 1 - v * v, (q) => aro(q, 4, 30 + 62 * ease.outCubic(v), 8 * (1 - v) + 1, [RAIO[2], RAIO[3], RAIO[4]]));
      k.lascas(p, hex('#4d5a7a')); grupo(p, TINTA, 1, (q) => k.cacos(q, 'pedra')); grupo(p, FOGO[0], 1, (q) => k.cacos(q, 'brasa'));
    },
  };
});
