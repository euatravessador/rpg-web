// Cura: roda de luz no chão, cilindro dourado que sobe pelo corpo, aros e cruzinhas subindo. Dourado com contorno âmbar, para ler no piso claro.
import { cores, clamp, Rng, TAU, smooth, ease, PISO, WHITE } from './_base.js';
export const meta = { name: 'Fôlego', size: [100, 130], origin: [50, 104], duration: 1.9, loop: false, options: { palette: ['#7a4f2a', '#b27a35', '#d9a548', '#edc76c', '#f9e6a4', '#fffbe4'], raio: 23, seed: 9 } };
export function create(o) {
  const C = cores(o), R = new Rng(o.seed), Q = o.raio, D = meta.duration;
  const cruzes = Array.from({ length: 11 }, (_, i) => ({ a: i * 2.4, r: Q * R.range(0.55, 1.1), t0: 0.18 + i * 0.09, v: R.range(48, 66), s: i % 3 ? 1 : 2, w: R.range(1, 2) }));
  const raios = Array.from({ length: 12 }, (_, i) => ({ a: (i / 12) * TAU, h: R.range(30, 62), t0: 0.12 + R.range(0, 0.35) }));
  let t = 0;
  const lado = (p, atras) => {
    const k = smooth(0, 0.16, t) * (1 - smooth(1.35, 1.75, t)), H = 66 * ease.outQuart(clamp((t - 0.08) / 0.35));
    if (k > 0) {
      p.each(-Q - 1, -H - Q, Q + 1, Q, (x, y, sx, sy) => { // cilindro de luz: cheio embaixo, sumindo em cima
        const e = Math.sqrt(Math.max(0, 1 - (x / Q) ** 2)), u = ((atras ? -1 : 1) * e * Q * PISO - y) / Math.max(1, H), borda = Math.abs(x) > Q - 1.6;
        if (Math.abs(x) > Q || u < 0 || u > 1) return;
        const f = (1 - u) ** 1.3 * k * (atras ? 0.75 : 0.42) * (0.7 + 0.5 * (1 - e)) * (0.8 + 0.2 * Math.sin(x * 0.9 + t * 9));
        p.blendPx(sx, sy, borda ? C[1] : u < 0.12 ? C[4] : C[3], borda ? f * 1.9 : f);
      });
      for (const r of raios) { // fachos macios subindo da roda
        const s = Math.sin(r.a), x = Math.cos(r.a + t * 0.5) * Q * 0.9, y0 = s * Q * PISO, sobe = clamp((t - r.t0) / 0.7); if (s < 0 !== atras || sobe <= 0 || sobe >= 1) continue;
        for (let y = 0; y < r.h; y++) { const f = Math.sin(Math.PI * y / r.h) * Math.sin(Math.PI * sobe) * 0.8; for (let i = -1; i <= 1; i++) p.blend(x + i, y0 - y - sobe * 22, i ? C[3] : C[5], i ? f * 0.6 : f); }
      }
      const aro = (r, y) => { for (let i = 0; i < 160; i++) { const a = (i / 160) * TAU, s = Math.sin(a), X = Math.cos(a) * r, Y = y + s * r * PISO; if (s < 0 !== atras) continue; p.rect(X - 1, Y + 2, 2, 1, C[0]); p.rect(X - 1, Y, 2, 2, s > 0.2 ? C[5] : C[4]); p.px(X, Y - 1, C[1]); } };
      aro(Q * ease.outBack(clamp(t / 0.2), 1.6), 0);
      for (const d of [0.2, 0.62]) { const u = (t - d) / 0.55; if (u > 0 && u < 1) aro(Q * (0.96 - u * 0.12), -58 * ease.inOutSine(u)); }
    }
    for (const c of cruzes) {
      const u = (t - c.t0) / 0.7, a = c.a + t * c.w, s = Math.sin(a); if (u <= 0 || u >= 1 || s < 0 !== atras) continue;
      const x = Math.round(Math.cos(a) * c.r), y = Math.round(s * c.r * PISO - 6 - u * c.v), g = u < 0.12 ? 0.6 : u > 0.8 ? (1 - u) / 0.2 : 1, L = Math.max(1, Math.round((c.s + 2) * g));
      p.rect(x - L - 1, y - 2, 2 * L + 3, 5, C[0]); p.rect(x - 2, y - L - 1, 5, 2 * L + 3, C[0]);
      p.rect(x - L, y - 1, 2 * L + 1, 3, C[3]); p.rect(x - 1, y - L, 3, 2 * L + 1, C[3]); p.rect(x - L, y - 1, 2 * L + 1, 1, C[5]); p.rect(x - 1, y - L, 1, 2 * L + 1, C[5]); p.px(x, y, WHITE);
    }
  };
  return { update(dt) { t += dt; }, drawBack(p) { lado(p, true); p.glow(0, -6, 40, C[3], 0.3 * (1 - smooth(1.3, D, t))); }, draw(p) { lado(p, false); } };
}
