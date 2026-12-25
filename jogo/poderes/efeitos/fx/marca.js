// Marcas no chão, para tocar com `deitado: true`. tipo: queimado, gelo, rachado, circulo (aviso antes do golpe), anel (onda que abre), mira.
import { cores, clamp, smooth, noise, rand, TAU, Rng } from './_base.js';
export const meta = { name: 'Marca', size: [200, 200], origin: [100, 100], duration: 20, loop: false,
  options: { tipo: 'queimado', raio: 40, tempo: 0.5, palette: ['#4a3a36', '#6b4c40', '#b06a40', '#e0a05a', '#f7dc9c', '#fff6dc'], seed: 1 } };

export function create(o) {
  const C = cores(o), R = new Rng(o.seed), S = o.seed * 7, Q = o.raio;
  const fendas = Array.from({ length: 9 }, (_, i) => { // raios tortos
    const a0 = (i / 9) * TAU + R.range(-0.25, 0.25), L = Q * R.range(0.65, 1.1), pts = [[0, 0]]; let x = 0, y = 0;
    for (let k = 0; k < 6; k++) { const a = a0 + R.range(-0.5, 0.5); x += Math.cos(a) * L / 6; y += Math.sin(a) * L / 6; pts.push([x, y]); }
    return pts;
  });
  let t = 0;
  function mancha(p, r, cor, forca) {
    p.each(-r * 1.2, -r * 1.2, r * 1.2, r * 1.2, (x, y, sx, sy) => {
      const a = Math.atan2(y, x), d = Math.hypot(x, y) / r / (0.82 + 0.16 * noise(a * 2.4 + 9, S) + 0.1 * noise(a * 7, S + 2));
      if (d < 1) p.blendPx(sx, sy, cor(d), forca * (1 - smooth(0.6, 1, d) * 0.75));
    });
  }
  function rachar(p, k, dentro, borda) {
    for (const f of fendas) for (let i = 1; i < f.length; i++) {
      const u = i / f.length, [a, b] = [f[i - 1], f[i]], w = (1 - u) * 3 + 0.8; if (u > k) break;
      p.line(a[0], a[1] + w * 0.5 + 1, b[0], b[1] + w * 0.5 + 0.6, borda); p.beam(a[0], a[1], b[0], b[1], w, dentro);
    }
  }
  const aro = (p, r, w, c, a, ate = TAU, g = 0) => p.each(-r - 2, -r - 2, r + 2, r + 2, (x, y, sx, sy) => { const d = Math.hypot(x, y); if (d <= r && d > r - w && (ate >= TAU || (Math.atan2(y, x) - g + 99 * TAU) % TAU <= ate)) p.blendPx(sx, sy, c, a); });
  return {
    update(dt) { t += dt; },
    draw(p) {
      const abre = 1 - (1 - clamp(t / 0.14)) ** 3;
      if (o.tipo === 'queimado') {
        const q = clamp(1 - t / 1.1);
        mancha(p, Q * abre, (d) => (d < 0.6 ? C[0] : C[1]), 0.62);
        rachar(p, abre, q > 0.6 ? C[4] : q > 0.3 ? C[3] : q > 0 ? C[2] : C[0], C[1]);
      } else if (o.tipo === 'rachado') { mancha(p, Q * abre * 0.9, () => C[1], 0.3); rachar(p, abre, C[0], C[4]); }
      else if (o.tipo === 'gelo') {
        const r = Q * (1 - (1 - clamp(t / 0.35)) ** 3);
        mancha(p, r, (d) => (d > 0.86 ? C[2] : d > 0.55 ? C[4] : C[3]), 0.72);
        for (const f of fendas) for (let i = 1; i < f.length; i++) if (i / f.length < r / Q) p.line(...f[i - 1], ...f[i], i % 2 ? C[5] : C[4]);
        for (let i = 0; i < 26; i++) if (Math.sin(t * 5 + i * 2) > 0.5) { const a = rand(i, S) * TAU, d = Math.sqrt(rand(i, S + 1)) * r * 0.85; p.px(Math.cos(a) * d, Math.sin(a) * d, C[5]); }
      } else if (o.tipo === 'anel') {
        const u = clamp(t / o.tempo), r = Q * (1 - (1 - u) ** 3), w = 9 * (1 - u) + 1.5, k = 1 - smooth(0.55, 1, u);
        p.each(-r - 2, -r - 2, r + 2, r + 2, (x, y, sx, sy) => {
          const d = r - Math.hypot(x, y); if (d < -1 || d > w * 2.2) return;
          if (d < 1) p.blendPx(sx, sy, C[1], 0.75 * k); else if (d < w) p.blendPx(sx, sy, d < w * 0.5 ? C[5] : C[4], 0.9 * k); else p.blendPx(sx, sy, C[3], 0.45 * k * (1 - (d - w) / (w * 1.2)));
        });
      } else if (o.tipo === 'mira') {
        const e = 1 + 1.6 * (1 - abre), r = Q * e, g = t * 0.8;
        aro(p, r + 1, 3.5, C[0], 0.75); aro(p, r, 1.6, C[4], 1);
        for (let i = 0; i < 4; i++) { const a = g + i * TAU / 4, x = Math.cos(a), y = Math.sin(a); p.beam(x * r * 0.72, y * r * 0.72, x * r * 1.22, y * r * 1.22, 3.4, C[0]); p.beam(x * r * 0.74, y * r * 0.74, x * r * 1.2, y * r * 1.2, 1.4, C[4]); }
      } else { // circulo: desenha-se em `tempo` segundos, com marcas que acendem
        const u = clamp(t / o.tempo), g = t * 0.9, ate = u * TAU + 0.001;
        p.disc(0, 0, Q * 0.95, C[3], 0.2 * u);
        aro(p, Q + 1, 4, C[0], 0.9, ate, g); aro(p, Q, 2, C[4], 1, ate, g); aro(p, Q * 0.72 + 1, 3.4, C[1], 0.8, ate, g); aro(p, Q * 0.72, 1.4, C[4], 1, ate, g);
        const V = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i * TAU / 4 + (i > 3 ? TAU / 8 : 0) - g * 0.8; return [Math.cos(a) * Q * 0.7, Math.sin(a) * Q * 0.7]; });
        if (u > 0.4) for (const k of [0, 4]) for (let i = 0; i < 4; i++) p.line(...V[k + i], ...V[k + (i + 1) % 4], C[1]);
        for (let i = 0; i < 8; i++) if (i / 8 < u) { const a = g + i * TAU / 8, x = Math.cos(a) * Q * 0.86, y = Math.sin(a) * Q * 0.86; p.circle(x, y, 2.6, C[0]); p.circle(x, y, 1.5, C[5]); }
      }
    },
  };
}
