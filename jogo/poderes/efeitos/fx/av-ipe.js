// Ipê Gigante: onde a flecha crava, raízes rasgam o chão e um ipê enorme brota, abre a florada amarela, roda um redemoinho de folhas e se desfaz em pétalas.
import { efeito, grupo, aro, estrela, sombra, cores, hex, seg, ease, smooth, clamp, TAU, SY, P, saltam, folha, FOLHAS } from './av-base.js';
const TRONCO = cores('#4b3a37', '#735a4c', '#997b62', '#c0a180'), FLOR = cores('#8f5f2c', '#c98d30', '#eab943', '#f8dc78', '#fdf2bd'), VENTO = cores('#86a39a', '#cfe0cd', '#f3f8ea'), TERRA = cores('#54433b', '#7d6452', '#a98b6e', '#cfb48f'), PO = cores('#9c8874', '#c4b196', '#e3d5bb'), PETALA = [FLOR[0], FLOR[1], FLOR[2], FLOR[4]], TINTA = hex('#3a2a2c');
const PE = -12, SOME = 1.5; // o tronco nasce um passo atrás do alvo, para ele não sumir dentro
export const { meta, create } = efeito({ name: 'Ipê Gigante', duration: 2.1, size: [256, 324], origin: [128, 238], camada: 'fixa' }, (k) => {
  const R = k.R;
  const raizes = Array.from({ length: 9 }, (_, i) => { const a0 = (i + R.range(-0.2, 0.2)) / 9 * TAU + 0.2, L = R.range(58, 80), pts = []; for (let j = 0; j <= 9; j++) pts.push([a0 + Math.sin(j * 1.1 + i) * 0.12, 5 + L * j / 9, 6.5 * (1 - j / 9.6) + 0.5, Math.abs(Math.sin(j * 0.9 + i * 2)) * 4 * (1 - j / 10)]); return pts; });
  const galhos = [[0, 0, -4, -62, 13, 9], [-4, -58, -46, -112, 9, 3], [-2, -60, 40, -106, 9, 3], [-4, -62, 0, -140, 8, 3], [-26, -86, -66, -100, 5, 2], [22, -84, 62, -112, 5, 2]];
  const copa = []; // tufos de flor: os de cima e de trás primeiro
  for (let i = 0; i < 54; i++) { const a = i * 2.39996, d = Math.sqrt((i + 0.5) / 54), x = Math.cos(a) * d * 72, y = -146 + Math.sin(a) * d * 45 + Math.abs(x) * 0.18; copa.push({ x, y, r: R.range(11, 17) * (1.1 - d * 0.3), t: 0.3 + d * 0.16 + R.range(0, 0.05), f: SOME + R.range(0, 0.3), g: R.range(0, TAU) }); }
  copa.sort((a, b) => a.y - b.y);
  const F = Array.from({ length: 46 }, (_, i) => ({ f: R.next(), a: R.range(0, TAU), s: R.range(4, 6.6), c: i % 5 === 4 ? PETALA : FOLHAS[i % 5 < 2 ? 0 : i % 5 === 2 ? 1 : 2], v: R.range(0.75, 1.25), k: R.range(0.92, 1.18) }));
  const V = Array.from({ length: 11 }, (_, i) => ({ u: (i + 0.5) / 11, a: R.range(0, TAU), l: R.range(0.3, 0.55), v: R.range(8, 12) }));
  k.quando(0.03, () => { saltam(k, 26, 22, 16, 0.95, TERRA); }); k.quando(0.16, () => saltam(k, 62, 14, 12, 0.7, TERRA));
  const petala = (x, y, z, f) => ({ tipo: 'petala', x, y, z, g: 95, freio: 2.2, vx: R.range(-60, 60) * f, vy: R.range(-20, 34) * f, vz: R.range(-10, 60) * f, vida: R.range(0.5, 1), s: R.range(2.6, 4.2), gira: R.range(-9, 9), cc: R.chance(0.8) ? PETALA : FOLHAS[R.int(0, 2)] });
  for (let i = 0; i < 26; i++) k.quando(0.5 + i * 0.042, () => { const c = R.pick(copa); k.solta(1, 0, 0, 0, () => petala(c.x, R.range(0, 26), -c.y - 10, 0.6)); });
  for (const c of copa) k.quando(c.f, () => k.solta(2, 0, 0, 0, () => petala(c.x + R.range(-8, 8), R.range(-10, 34), -c.y + R.range(-8, 8), 1.3)));
  const bate = (t) => [0, 0.5, 0.85, 1.2].reduce((s, h) => s + (t > h ? Math.exp(-(t - h) * 9) * Math.sin((t - h) * 42) : 0), 0);
  const balanca = (x, y, t) => x + (Math.sin(t * 2.4 + 0.4) * 2.5 + bate(t) * 3) * clamp(-y / 150);
  const cresce = (t) => ease.outBack(seg(t, 0.06, 0.34), 1.3) * (1 - ease.inQuad(seg(t, SOME + 0.2, SOME + 0.52)));
  const tronco = (q, t) => {
    const g = cresce(t); if (g <= 0.02) return; const w = 0.35 + 0.65 * g, X = (x, y) => [balanca(x * g, y * g, t), PE + y * g];
    q.poly([X(-24, 6), X(-13 * w, -10), X(-10, -40), X(-9, -66), X(6, -66), X(8, -38), X(12 * w, -10), X(25, 5), X(8, 1), X(0, 9), X(-9, 2)], TRONCO[1]);
    galhos.slice(1).forEach(([a, b, c, d, w0, w1], i) => { const [x0, y0] = X(a, b), v = clamp((g - 0.35 - i * 0.03) / 0.5), [x1, y1] = X(a + (c - a) * v, b + (d - b) * v), L = Math.hypot(x1 - x0, y1 - y0) || 1, n = [-(y1 - y0) / L, (x1 - x0) / L]; if (v > 0) { q.poly([[x0 + n[0] * w0 / 2, y0 + n[1] * w0 / 2], [x1 + n[0] * w1 / 2, y1 + n[1] * w1 / 2], [x1 - n[0] * w1 / 2, y1 - n[1] * w1 / 2], [x0 - n[0] * w0 / 2, y0 - n[1] * w0 / 2]], TRONCO[i % 2 ? 1 : 2]); } });
    q.poly([X(4, -64), X(8, -38), X(12 * w, -10), X(25, 5), X(10, 0), X(4, -14), X(3, -40)], TRONCO[0]); q.poly([X(-22, 5), X(-12 * w, -10), X(-9, -40), X(-8, -64), X(-4, -64), X(-5, -38), X(-7, -10), X(-12, 1)], TRONCO[3]);
    for (const [a, b, c, d] of [[-3, -14, -1, -34], [1, -30, 0, -54], [-5, -44, -4, -60], [6, -10, 4, -26]]) q.line(...X(a, b), ...X(c, d), TRONCO[0]);
  };
  const florada = (q, t) => { for (const c of copa) {
    const u = ease.outBack(seg(t, c.t, c.t + 0.17), 2) * (1 - ease.inQuad(seg(t, c.f, c.f + 0.14))); if (u < 0.08) continue; const x = balanca(c.x, c.y, t) + Math.sin(t * 5 + c.g) * 0.8, y = c.y + PE, r = c.r * u;
    q.circle(x, y, r, FLOR[c.y > -128 ? 0 : 1]); q.circle(x - r * 0.12, y - r * 0.2, r * 0.8, FLOR[c.y > -120 ? 1 : 2]); q.circle(x - r * 0.25, y - r * 0.4, r * 0.48, FLOR[c.y > -126 ? 2 : 3]);
    if (r > 6) for (let i = 0; i < 5; i++) { const a = c.g + i * 1.3, X = x + Math.cos(a) * r * 0.66, Y = y + Math.sin(a) * r * 0.6; q.rect(X, Y, 2, 2, Math.sin(a) < 0 ? FLOR[4] : FLOR[2]); }
  } };
  // redemoinho: faixas de vento e folhas subindo em volta da árvore
  const roda = (p, t, atras) => {
    const g = ease.outCubic(seg(t, 0.4, 0.75)), f = 1 - ease.inQuad(seg(t, SOME + 0.05, SOME + 0.4)); if (g <= 0 || f <= 0) return;
    const raio = (u) => (92 - 26 * Math.sin(u * Math.PI * 0.8)) * (0.3 + 0.7 * g) * (1 + (1 - f) * 0.15), H = 150;
    grupo(p, VENTO[0], f, (q) => { for (const v of V) { if (v.u > g) continue; const r = raio(v.u), n = Math.ceil(r * 5), m = n * v.l; for (let i = 0; i < m; i++) { const a = v.a + i / n * TAU + t * v.v, s = Math.sin(a); if (s < 0 !== atras) continue; const w = Math.round(3 * Math.sin(i / m * Math.PI)); if (w < 1) continue; q.rect(Math.cos(a) * r, 8 - v.u * H + s * r * 0.5, 1, w, VENTO[atras ? 1 : 2]); } } });
    for (const l of F) { const u = (l.f + t * 0.42 * l.v) % 1, a = l.a + t * 7 * l.v, s = Math.sin(a), r = raio(u) * l.k; if (s < 0 !== atras || u > g) continue; const e = l.s * f * Math.min(1, u * 8, (1 - u) * 8); if (e > 1.2) folha(p, Math.cos(a) * r, 8 - u * H + s * r * 0.5, a * 1.4, e, l.c, Math.sin(a * 2.1)); }
  };
  return {
    tras(p, t) {
      const f = 1 - smooth(SOME + 0.2, SOME + 0.55, t), g = ease.outCubic(seg(t, 0.02, 0.26)), volta = 1 - ease.inQuad(seg(t, SOME + 0.12, SOME + 0.5));
      sombra(p, 0, 0, 88 * ease.outCubic(seg(t, 0.2, 0.55)), 0.34 * f, hex('#3a3428'));
      if (g > 0 && volta > 0.03) grupo(p, TINTA, 1, (q) => { for (const r of raizes) { const n = 9 * g * volta; for (let j = Math.min(8, Math.floor(n)); j >= 0; j--) { const [a, d, w, h] = r[j], [b, e, w1, h1] = r[j + 1], z = clamp(n - j), A = P(a, d, h), B = P(b, d + (e - d) * z, h1), W = w * Math.min(1, (n - j) * 0.4 + 0.3); q.poly([[A[0], A[1] - W * 0.6], [B[0], B[1] - w1 * 0.6], [B[0], B[1] + w1 * 0.7], [A[0], A[1] + W * 0.7]], TRONCO[1]); q.circle(A[0], A[1], W * 0.65, TRONCO[1]); q.line(A[0], A[1] - W * 0.45, B[0], B[1] - w1 * 0.45, TRONCO[3]); q.line(A[0], A[1] + W * 0.5, B[0], B[1] + w1 * 0.5, TRONCO[0]); } } });
      k.sombras(p); k.poeira(p, PO, 0, 0.75); roda(p, t, true); grupo(p, TINTA, 1, (q) => tronco(q, t), -1e3, 8);
      const u = seg(t, 0, 0.26); if (u < 1) grupo(p, TINTA, 1, (q) => { const x = -k.ca * 24, y = -k.sa * 18 - 20; q.poly([[0, -1], [x, y - 1], [x + 1, y + 2], [2, 2]], hex('#b98a55')); q.poly([[x * 0.7, y * 0.7 - 5], [x * 1.1, y * 1.1 - 5], [x * 1.1, y * 1.1 + 4], [x * 0.7, y * 0.7 + 3]], hex('#a5504c')); });
    },
    frente(p, t) {
      if (t > 0.28 && t < SOME + 0.5) grupo(p, hex('#6e4526'), 1, (q) => florada(q, t));
      roda(p, t, false); for (const c of k.lista('petala')) folha(p, c.x + Math.sin(c.vida * 9 + c.gira) * 3, c.y - c.z, c.vida * c.gira, c.s * Math.min(1, c.vida * 4), c.cc, Math.sin(c.vida * 11));
      const u = seg(t, 0, 0.16); if (u < 1) grupo(p, TINTA, 1, (q) => estrela(q, 0, -3, 34 * (1 - u * u), 9, 0.3, [TERRA[2], FLOR[3], FLOR[4]], 0.72));
      for (const h of [0.5, 0.85, 1.2]) { const v = seg(t, h, h + 0.34); if (v > 0 && v < 1) grupo(p, VENTO[0], 1 - v * v, (q) => aro(q, 5, 44 + 48 * ease.outCubic(v), 6 * (1 - v) + 1, VENTO)); }
      grupo(p, TINTA, 1, (q) => k.cacos(q, 'pedra'));
    },
  };
});
