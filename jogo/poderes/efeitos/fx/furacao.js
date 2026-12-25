// Funil de vento com folhas: faixas girando em volta de um miolo translúcido. Baixo e aberto, serve de brisa nos pés; sem corpo, de manto de folhas.
import { cores, clamp, Rng, TAU, folha, FOLHAS, PISO, lerp } from './_base.js';
export const meta = { name: 'Furacão', size: [150, 180], origin: [75, 150], duration: 1, loop: true, options: { palette: ['#5e7676', '#87a09c', '#aac2b8', '#cddfd0', '#e9f2e4', '#ffffff'], altura: 112, base: 9, topo: 42, folhas: 14, corpo: 0.42, faixas: 11, balanco: 7, achata: 0.42, giro: 1, seed: 10 } };
export function create(o) {
  const C = cores(o), R = new Rng(o.seed), H = o.altura, E = o.achata;
  const F = Array.from({ length: o.folhas }, (_, i) => ({ f: R.next(), a: R.range(0, TAU), s: R.range(3, 4.6), c: FOLHAS[i % 3], v: R.range(0.7, 1.2), k: R.range(1, 1.35) }));
  const V = Array.from({ length: o.faixas }, (_, i) => ({ u: (i + 0.5) / o.faixas, a: R.range(0, TAU), l: R.range(0.5, 0.8), v: R.range(9, 14) }));
  let t = 0;
  const raio = (u) => lerp(o.base, o.topo, Math.pow(u, 1.25)), eixo = (u) => Math.sin(t * 3.2 + u * 3.4) * o.balanco * u;
  const faixa = (p, atras) => {
    const g = 1 - (1 - clamp(t / 0.28)) ** 3;
    if (o.corpo) for (let y = 0; y < H * g; y++) { const u = y / H, r = raio(u) * g, x = eixo(u); for (let i = -Math.floor(r); i <= r; i++) { const b = Math.abs(i) / r > 0.86, onda = Math.sin(i * 0.25 + y * 0.5 - t * 22); p.blend(x + i, -y, b ? C[0] : onda > 0.35 ? C[4] : onda > -0.4 ? C[2] : C[1], (atras ? 0.4 : 1) * o.corpo * (b ? 1.25 : 1) * (1 - u * 0.35)); } }
    for (const v of V) {
      if (v.u > g) continue;
      const r = (raio(v.u) + 1) * g, n = Math.ceil(r * 7), w = 1 + v.u * 1.6;
      for (let i = 0; i < n * v.l; i++) {
        const a = v.a + (i / n) * TAU + t * v.v * o.giro, s = Math.sin(a); if (s < 0 !== atras) continue;
        const k = i / (n * v.l), ww = Math.max(1, Math.round(w * Math.sin(k * Math.PI) + 0.6)), x = eixo(v.u) + Math.cos(a) * r, y = -v.u * H + s * r * E;
        p.rect(x, y + ww, 1, 1, C[0]); p.rect(x, y, 1, ww, atras ? C[3] : k > 0.6 ? C[5] : C[4]);
      }
    }
    for (const q of F) {
      const u = (q.f + t * 0.35 * q.v) % 1, a = q.a + t * 7.5 * q.v * o.giro, s = Math.sin(a), r = raio(u) * q.k * g; if (s < 0 !== atras || u > g) continue;
      folha(p, eixo(u) + Math.cos(a) * r, -u * H + s * r * E, a * 1.3, q.s, q.c, Math.sin(a * 2.3));
    }
  };
  return { update(dt) { t += dt; }, drawBack(p) { faixa(p, true); }, draw(p) { faixa(p, false); } };
}
