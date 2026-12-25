// Racha-Chão: a fenda corre pelo chão no rumo do golpe, com brasa no fundo e lajes erguidas nas bordas.
import { efeito, grupo, estrela, golpe, sombra, cores, hex, seg, ease, smooth, SY } from './mt-base.js';
const BRASA = cores('#7a3530', '#c06a44', '#e9b069', '#fbe6b4'), LAJE = cores('#6b5b58', '#94826f', '#c4b295', '#e9dcc0'), TINTA = hex('#3a2a32'), FUNDO = hex('#2c1f2a'), PO = cores('#9c8874', '#c4b196', '#e3d5bb');
const BATE = 0.2, CORRE = 0.26, FIM = 100;
export const { meta, create } = efeito({ name: 'Racha-Chão', duration: 2.3, size: [256, 224], origin: [128, 122], camada: 'fixa', parada: [[BATE, 0.1]] }, (k) => {
  const R = k.R, N = 11, eixo = [];
  for (let i = 0; i <= N; i++) eixo.push({ f: 14 + (FIM - 14) * i / N, l: i ? (i % 2 ? 1 : -1) * R.range(2, 5.5) : 0, w: (i === N ? 0 : 5 + 9 * Math.sin(Math.PI * Math.min(1, (i + 1.2) / (N + 1)))) * R.range(0.85, 1.15) });
  const quando = (f) => BATE + CORRE * (f - 14) / (FIM - 14);
  const lajes = [];
  for (let i = 1; i < N; i++) for (const s of [-1, 1]) if (i % 2 === (s > 0 ? 0 : 1) || R.chance(0.3)) lajes.push({ f: eixo[i].f + R.range(-2, 2), l: eixo[i].l + s * (eixo[i].w + R.range(5, 7)), s, a: R.range(3.5, 6), L: R.range(3, 4.8), c: R.range(-0.35, 0.35), h: R.range(6, 12) * (0.7 + 0.5 * i / N) * (k.ca * s > 0.35 ? 0.45 : 1) });
  lajes.sort((a, b) => k.em(a.f, a.l)[1] - k.em(b.f, b.l)[1]);
  const ramos = Array.from({ length: 7 }, (_, i) => { const e = eixo[1 + i], s = i % 2 ? 1 : -1, pts = [[e.f, e.l + s * e.w]]; for (let j = 0; j < 3; j++) pts.push([pts[j][0] + R.range(3, 7), pts[j][1] + s * R.range(3, 7)]); return { t: quando(e.f), pts }; });
  for (let i = 1; i <= N; i++) k.quando(quando(eixo[i].f), () => { const [x, y] = k.em(eixo[i].f, eixo[i].l);
    k.solta(3, x, y, 3, () => ({ tipo: 'pedra', cor: LAJE.slice(0, 3), vx: R.range(-45, 45) + k.ca * 25, vy: R.range(-35, 35) + k.sa * 20, vz: R.range(90, 210), vida: R.range(0.6, 1.1), s: R.range(1.4, 3.4) }));
    k.solta(2, x, y, 2, (j) => ({ tipo: 'po', g: -14, freio: 3.5, vx: (j ? 1 : -1) * -k.sa * R.range(40, 80), vy: (j ? 1 : -1) * k.ca * R.range(40, 80) * SY, vz: R.range(0, 20), vida: R.range(0.6, 1), s: R.range(5, 8.5) }));
    k.solta(2, x, y, 1, () => ({ tipo: 'brasa', g: -30, freio: 1.5, vx: R.range(-12, 12), vy: R.range(-8, 8), vz: R.range(30, 80), vida: R.range(0.6, 1.1), s: R.range(0.8, 1.6), c: R.pick([BRASA[2], BRASA[3], BRASA[1]]) })); });
  const fenda = (q, t, folga, cor, desce) => {
    const abre = 1 - ease.inQuad(seg(t, 1.55, 2.1));
    const A = [], B = [];
      for (const e of eixo) { const u = ease.outBack(seg(t, quando(e.f), quando(e.f) + 0.1)); if (t < quando(e.f) && e.f > 14) { const [x, y] = k.em(e.f - 7, e.l); A.push([x, y + desce]); break; } const w = Math.max(0, e.w * u * abre + folga); const a = k.em(e.f, e.l - w), b = k.em(e.f, e.l + w); A.push([a[0], a[1] + desce]); B.unshift([b[0], b[1] + desce]); }
      if (A.length > 1) q.poly([...A, ...B], cor);
  };
  const g = { pl: k.emPe(16, 0), R: 40, W: 12, a0: -0.9, vao: 2.9, t0: 0.1, varre: 0.1, segura: 0.04, some: 0.16, cor: [...LAJE.slice(1), hex('#fffaf0')] };
  return {
    tras(p, t) {
      const f = 1 - smooth(1.75, 2.2, t);
      if (t >= BATE) {
        for (let i = 0; i < N; i += 2) if (t > quando(eixo[i].f)) sombra(p, ...k.em(eixo[i].f, eixo[i].l), 17, 0.2 * f);
        grupo(p, TINTA, f, (q) => {
          for (const r of ramos) { const n = Math.ceil(3 * seg(t, r.t, r.t + 0.12)); for (let j = 0; j < n; j++) q.line(...k.em(...r.pts[j]), ...k.em(...r.pts[j + 1]), TINTA); }
          fenda(q, t, 2, LAJE[1], 0); fenda(q, t, 0, FUNDO, 0);
        });
        const calor = 1 - smooth(0.9, 1.7, t), pulsa = 0.5 * Math.sin(t * 16);
        grupo(p, 0, f, (q) => { if (calor > 0.05) { const c = (1 - calor) * 5 + pulsa; fenda(q, t, -2.6 - c, BRASA[0], 1); fenda(q, t, -5 - c, BRASA[1], 2); fenda(q, t, -7.4 - c, BRASA[2], 2); fenda(q, t, -9.8 - c, BRASA[3], 2); } });
      }
      k.sombras(p); if (k.sa < 0.4) this.relevo(p, t, f);
    },
    frente(p, t) {
      if (k.sa >= 0.4) this.relevo(p, t, 1 - smooth(1.75, 2.2, t));
      grupo(p, TINTA, 1, (q) => golpe(q, g, t));
      const u = seg(t, BATE, BATE + 0.18), [x, y] = k.em(18);
      if (t >= BATE && u < 1) grupo(p, TINTA, 1, (q) => estrela(q, x, y - 4, 24 * (1 - u * u), 9, 0.3, [BRASA[1], BRASA[2], BRASA[3]], 0.75));
    },
    relevo(p, t, f) {
      grupo(p, TINTA, f, (q) => { for (const l of lajes) {
        const u = ease.outBack(seg(t, quando(l.f) + 0.02, quando(l.f) + 0.16)) * (1 - ease.inQuad(seg(t, 1.5, 2.1))), h = l.h * u; if (u < 0.05) continue;
        // laje inclinada: a borda da fenda levanta, a de fora fica no chão
        const d = -l.s * l.L, e = l.c * l.L, A = k.em(l.f - l.a, l.l + d + e, h), B = k.em(l.f + l.a, l.l + d - e, h * 0.75), C = k.em(l.f + l.a * 0.7, l.l - d * 1.2), D = k.em(l.f - l.a * 1.1, l.l - d * 0.8), a0 = k.em(l.f - l.a, l.l + d + e), b0 = k.em(l.f + l.a, l.l + d - e);
        q.poly([a0, b0, B, A], LAJE[0]); q.poly([A, D, a0], LAJE[1]); q.poly([B, C, b0], LAJE[1]); q.poly([A, B, C, D], LAJE[2]); q.line(...A, ...B, LAJE[3]);
      } k.cacos(q, 'pedra'); });
      k.poeira(p, PO, 0, 0.6); grupo(p, hex('#8a4a38'), 1, (q) => k.cacos(q, 'brasa'));
    },
  };
});
