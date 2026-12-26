// Navio Fantasma: a névoa sobe, um navio antigo emerge dela atrás do alvo e dispara cinco canhões em sequência e a salva final, e afunda na névoa.
// O casco fica na camada de trás: nunca tapa o jogador nem os monstros.
import { efeito, FOGO, rolos, grupo, aro, estrela, nevoa, sombra, cores, hex, seg, ease, smooth, clamp, TAU, SY, P, TINTA, PEDRA, PO, saltam } from './av-base.js';
const MAD = cores('#2f3c4e', '#465a6c', '#64808f', '#92b0b4', '#bed0c9'), VELA = cores('#6f8892', '#a5bcbc', '#d3dfd4', '#f1f1e2'), NEVOA = cores('#7f969f', '#a9bcbf', '#cfdad5', '#ecf0e6'), FERRO = cores('#23293a', '#4c566a', '#8d9aa8'), LUZ = cores('#7a7a3c', '#c9c76a', '#f6f0b4'), FUMO = cores('#5d5b62', '#8d8987', '#b9b3a8', '#ddd6c6'), TAB = cores('#4b3a35', '#7b5d47', '#a98660');
export const TIROS = [0.8, 0.93, 1.06, 1.19, 1.32], SALVA = 1.78, VOO = 0.2;
const AGUA = -50, PORTAS = [-54, -29, -4, 21, 46], SOME = 2.08;
export const { meta, create } = efeito({ name: 'Navio Fantasma', duration: 2.75, size: [300, 262], origin: [150, 186], camada: 'fixa' }, (k) => {
  const R = k.R, L = k.lado, cai = [[2.4, 40], [0.5, 46], [-2.2, 34], [1.5, 34], [-0.6, 44]].map(([a, r]) => P(a, r)), fim = [[3.0, 56], [1.9, 58], [1.5, 6], [0.9, 60], [0.1, 58]].map(([a, r]) => P(a, r));
  const banco = Array.from({ length: 26 }, (_, i) => ({ x: -113 + i * 9 + R.range(-3, 3), y: AGUA + R.range(-2, 8) + (i % 3) * 3, r: R.range(9, 16) * (1 - 0.45 * Math.abs(i - 12.5) / 13), f: R.range(0, TAU), t: Math.abs(i - 12.5) * 0.015 })), rente = Array.from({ length: 24 }, (_, i) => { const g = Math.floor(i / 4), a = (g + 0.25) / 6 * TAU + (i % 4 - 1.5) * 0.13, r = 70 + (g % 3) * 7; return { a, r, s: Math.sin(a) < -0.6 ? 0 : [4, 7, 6, 3.5][i % 4], f: g * 1.7 }; });
  const sobe = (t) => 92 * (1 - ease.outCubic(seg(t, 0.12, 0.72))) + 96 * ease.inQuad(seg(t, SOME, SOME + 0.42));
  const tremor = (t) => { let s = 0; for (const h of [...TIROS, SALVA, SALVA]) if (t > h) s += Math.exp(-(t - h) * 12); return s; };
  // ponto do navio para a tela: proa no rumo do jogador, balanço leve, coice a cada tiro
  const N = (t) => { const d = sobe(t), g = Math.sin(t * 3.1) * 0.018, c = tremor(t) * 2.2; return (x, y) => [L * (x - 4), AGUA + y + d - c + x * g]; };
  const boca = (i, t) => N(t)(PORTAS[i], -15);
  const explode = (x, y, f) => {
    k.solta(9 * f, x, y, 5, () => ({ tipo: 'fogo', g: -70, freio: 3.2, vx: R.range(-80, 80) * f, vy: R.range(-45, 45) * f, vz: R.range(10, 100), vida: R.range(0.3, 0.6), s: R.range(6, 11) * f }));
    k.solta(4 * f, x, y, 8, () => ({ tipo: 'fumo', g: -60, freio: 2.4, vx: R.range(-30, 30), vy: R.range(-10, 10), vz: R.range(20, 60), vida: R.range(0.5, 0.85), s: R.range(6, 10) }));
    k.solta(7 * f, x, y, 4, () => ({ tipo: 'pedra', cor: PEDRA, vx: R.range(-90, 90), vy: R.range(-50, 50), vz: R.range(80, 210), vida: R.range(0.4, 0.8), s: R.range(1.5, 3.6) }));
    k.solta(3 * f, x, y, 5, () => ({ tipo: 'tabua', g: 380, vx: R.range(-120, 120), vy: R.range(-60, 60), vz: R.range(90, 230), vida: R.range(0.4, 0.75), s: R.range(5, 9), gira: R.range(-14, 14) }));
  };
  const bolas = [...TIROS.map((h, i) => ({ h, i, em: cai[i], r: 6 })), ...PORTAS.map((_, i) => ({ h: SALVA + (i % 2) * 0.02, i, em: fim[i], r: 7.5 }))];
  for (const b of bolas) {
    k.quando(b.h, (t) => { const [x, y] = boca(b.i, t); k.solta(5, x, y + 4, 0, () => ({ tipo: 'fumo', g: -26, freio: 3.6, vx: R.range(-50, 50), vy: R.range(10, 95), vida: R.range(0.4, 0.75), s: R.range(6, 11) })); });
    k.quando(b.h + VOO, () => explode(...b.em, b.r > 7 ? 1.25 : 1));
  }
  k.quando(SALVA + VOO, () => saltam(k, 50, 10, 18, 1));
  const navio = (q, t) => {
    const n = N(t), po = (c, ...l) => q.poly(l.map(([x, y]) => n(x, y)), c), li = (c, a, b, d, e) => q.line(...n(a, b), ...n(d, e), c);
    // mastros, vergas e velas rasgadas
    for (const [m, alto, w] of [[-46, 92, 19], [2, 116, 24], [46, 88, 18]]) {
      po(MAD[0], [m - 2.5, -20], [m + 2.5, -20], [m + 1.5, -alto - 14], [m - 1.5, -alto - 14]); po(MAD[2], [m - 2.5, -20], [m - 0.5, -20], [m, -alto - 14], [m - 1.5, -alto - 14]);
      for (const [y0, y1, e] of [[-alto - 4, -alto + 30, 0.72], [-alto + 34, -alto + 70, 1]]) {
        const W = w * e, enche = 4 + Math.sin(t * 5 + m) * 1.6, a = y0 + 2, b = Math.min(y1, -30);
        const barra = [[m + W + enche * 0.4, b - 2], [m + W * 0.72 + enche, b - 9], [m + W * 0.45 + enche, b + 2], [m + W * 0.1 + enche, b - 5], [m - W * 0.25 + enche, b + 3], [m - W * 0.55 + enche * 0.8, b - 8], [m - W * 0.8 + enche * 0.5, b]];
        po(VELA[1], [m - W, a], [m + W, a], [m + W + enche, (a + b) / 2], ...barra, [m - W + enche * 0.6, (a + b) / 2]);
        po(VELA[2], [m - W * 0.92, a], [m + W * 0.6, a], [m + W * 0.62 + enche, (a + b) / 2], [m + W * 0.4 + enche, b - 5], [m - W * 0.1 + enche, b - 8], [m - W * 0.7 + enche * 0.7, b - 9], [m - W * 0.86 + enche * 0.6, (a + b) / 2]);
        po(VELA[3], [m - W * 0.85, a], [m + W * 0.1, a], [m + W * 0.1 + enche, (a + b) / 2 - 2], [m - W * 0.7 + enche * 0.6, (a + b) / 2 + 2]);
        po(MAD[1], [m + W * 0.2 + enche, a + 9], [m + W * 0.5 + enche, a + 13], [m + W * 0.32 + enche, a + 20], [m + W * 0.12 + enche, a + 15]); // rasgo
        po(MAD[0], [m - W - 3, y0 - 1], [m + W + 3, y0 - 1], [m + W + 3, y0 + 2], [m - W - 3, y0 + 2]); li(MAD[3], m - W - 3, y0 - 1, m + W + 3, y0 - 1);
      }
      const o = Math.sin(t * 8 + m) * 3; po(VELA[0], [m, -alto - 14], [m - 17, -alto - 12 + o], [m - 12, -alto - 9 + o * 0.6], [m - 17, -alto - 5 + o], [m, -alto - 7]);
    }
    li(MAD[1], 46, -96, 112, -40); li(MAD[1], 2, -122, 72, -34); li(MAD[1], -46, -100, -88, -46); li(MAD[1], 2, -122, -46, -58);
    po(MAD[0], [66, -36], [118, -51], [118, -48], [66, -29]); po(MAD[2], [66, -36], [118, -51], [118, -50], [66, -33]); // gurupés
    // casco, castelo de popa e proa
    po(MAD[0], [-90, -52], [-60, -50], [-58, -33], [60, -31], [64, -39], [88, -40], [80, -14], [66, 12], [-74, 12], [-86, -18]);
    po(MAD[1], [-87, -49], [-62, -47], [-60, -30], [62, -28], [66, -36], [84, -37], [77, -14], [70, -4], [-80, -4], [-84, -20]);
    po(MAD[2], [-87, -49], [-62, -47], [-60, -30], [62, -28], [66, -36], [84, -37], [82, -31], [66, -25], [-62, -25], [-83, -29]);
    for (const [y, a, b] of [[-20, -84, 78], [-9, -82, 75], [0, -80, 71]]) li(MAD[0], a, y, b, y);
    li(MAD[4], -87, -50, -62, -48); li(MAD[4], -59, -32, 61, -30); li(MAD[4], 65, -38, 86, -39);
    for (let i = 0; i < 3; i++) { po(LUZ[0], [-83 + i * 7, -44], [-78 + i * 7, -44], [-78 + i * 7, -36], [-83 + i * 7, -36]); po(LUZ[i === 1 ? 2 : 1], [-82 + i * 7, -43], [-79 + i * 7, -43], [-79 + i * 7, -37], [-82 + i * 7, -37]); } // janelas acesas
    for (const [x, y] of [[-90, -58], [92, -46]]) { const [a, b] = n(x, y); q.circle(a, b, 4, LUZ[0]); q.circle(a, b, 2.8, LUZ[1]); q.circle(a - 1, b - 1, 1.4, LUZ[2]); }
    po(MAD[0], [18, -9], [30, -7], [27, 2], [20, 1]); po(MAD[0], [-68, -14], [-60, -15], [-59, -6], [-66, -4]); // buracos do casco
    for (let i = 0; i < 5; i++) { const [x, y] = n(PORTAS[i], -15), h = [TIROS[i], SALVA].reduce((s, a) => (t > a ? Math.max(s, Math.exp(-(t - a) * 9)) : s), 0), a = ease.outBack(seg(t, 0.5 + i * 0.04, 0.66 + i * 0.04)); q.rect(x - 6, y - 6, 12, 11, FERRO[0]); q.rect(x - 6, y - 9, 12, 3, MAD[3]); if (a > 0.1) { const Y = y + (4 - h * 6) * a; q.circle(x, Y, 5.2 * a, FERRO[1]); q.circle(x - 1, Y - 1, 3.8 * a, FERRO[2]); q.circle(x, Y + 0.5, 2.7 * a, FERRO[0]); } }
  };
  const nuvens = (p, t, m) => {
    const f = 1 - ease.inQuad(seg(t, 2.35, 2.72)), b = [];
    banco.forEach((n, i) => { if (i % 2 !== m) return; const u = ease.outBack(seg(t, n.t, n.t + 0.3), 1.3) * f; b.push([n.x + Math.sin(t * 1.6 + n.f) * 4, n.y + (m ? 4 : 0) + Math.sin(t * 2.3 + n.f * 2) * 2 - 5 * (1 - f), n.r * u * (m ? 0.9 : 1.15)]); });
    grupo(p, NEVOA[0], 1, (q) => nevoa(q, b, NEVOA.slice(1)));
  };
  return {
    tras(p, t) {
      const f = 1 - smooth(2.2, 2.65, t), e = seg(t, 0.05, 0.5);
      sombra(p, 0, 0, 90 * ease.outCubic(e), 0.3 * f, MAD[0]); grupo(p, NEVOA[0], 0.9 * f * e, (q) => aro(q, 0, 88 * ease.outCubic(e), 2.5, [NEVOA[2], NEVOA[3]], (a) => ((a * 9 / TAU + t * 0.6) % 1 + 1) % 1 < 0.6));
      nuvens(p, t, 0);
      if (t > 0.12 && t < SOME + 0.45) grupo(p, TINTA, 1, (q) => navio(q, t), -1e3, AGUA + 11);
      // clarão na boca de cada canhão
      for (const b of bolas) { const u = seg(t, b.h, b.h + 0.11); if (t >= b.h && u < 1) { const [x, y] = boca(b.i, t); grupo(p, FOGO[0], 1, (q) => estrela(q, x, y + 6, 23 * (1 - u * 0.7), 8, b.h * 9, [FOGO[2], FOGO[3], FOGO[4]], 0.95)); } }
      nuvens(p, t, 1);
      grupo(p, NEVOA[0], 0.92, (q) => nevoa(q, rente.map((n) => { const [x, y] = P(n.a + t * 0.35, n.r + Math.sin(t * 2 + n.f) * 4, 3); return [x, y, n.s * ease.outBack(seg(t, 0.15 + n.f * 0.03, 0.5 + n.f * 0.03)) * f]; }), NEVOA.slice(1)));
      for (const b of bolas) { const u = seg(t, b.h, b.h + VOO); if (u > 0 && u < 1) sombra(p, ...b.em, 6 + 7 * u, 0.4); if (t > b.h + VOO) sombra(p, ...b.em, 17, 0.42 * f, hex('#4a3a36')); }
      k.sombras(p); k.poeira(p, PO, 0, 0.75);
    },
    frente(p, t) {
      rolos(p, k, 'fumo', FUMO); rolos(p, k, 'fogo', FOGO);
      for (const b of bolas) {
        const u = seg(t, b.h, b.h + VOO); if (u <= 0 || u >= 1) continue; const de = boca(b.i, b.h), em = (v) => [de[0] + (b.em[0] - de[0]) * v, de[1] + (b.em[1] - 4 - de[1]) * v - 74 * v * (1 - v)];
        grupo(p, FERRO[0], 1, (q) => { for (let j = 5; j > 0; j--) { const v = u - j * 0.05; if (v > 0) q.circle(...em(v), b.r * (1 - j / 6.5), FUMO[j > 3 ? 1 : 2]); } const [x, y] = em(u); q.circle(x, y, b.r, FERRO[0]); q.circle(x - 1, y - 1, b.r * 0.75, FERRO[1]); q.circle(x - 2, y - 2, b.r * 0.35, FERRO[2]); });
      }
      for (const b of bolas) { const h = b.h + VOO, u = seg(t, h, h + 0.13); if (t >= h && u < 1) grupo(p, FOGO[0], 1, (q) => estrela(q, b.em[0], b.em[1] - 4, (b.r > 7 ? 36 : 29) * (1 - u * u), 9, b.h * 7, [FOGO[2], FOGO[3], FOGO[4]], 0.75)); }
      const v = seg(t, SALVA + VOO, SALVA + VOO + 0.4); if (v > 0 && v < 1) grupo(p, FOGO[0], 1 - v * v, (q) => aro(q, 3, 34 + 56 * ease.outCubic(v), 7 * (1 - v) + 1, [FOGO[2], FOGO[3], FOGO[4]]));
      grupo(p, TINTA, 1, (q) => { k.cacos(q, 'pedra'); for (const c of k.lista('tabua')) { const a = c.max * 9 + (c.max - c.vida) * c.gira, s = c.s * Math.min(1, c.vida * 6), X = Math.cos(a) * s, Y = Math.sin(a) * s * 0.8, x = c.x, y = c.y - c.z, n = Math.hypot(X, Y) || 1, u = -Y / n * 1.6, w = X / n * 1.6; q.poly([[x - X + u, y - Y + w], [x + X + u, y + Y + w], [x + X - u, y + Y - w], [x - X - u, y - Y - w]], TAB[1]); q.line(x - X, y - Y, x + X, y + Y, TAB[2]); } });
    },
  };
});
