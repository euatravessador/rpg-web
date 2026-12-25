// Rede de corda que abre no ar, cai sobre o alvo e o prende. Origem no pé do alvo; dura quanto a parte mandar.
import { clamp, ease, hex, TAU, PISO } from './_base.js';
export const meta = { name: 'Rede', size: [100, 100], origin: [50, 70], duration: 1, loop: true, options: { raio: 21, seed: 15 } };
const K = ['#54432f', '#a98d62', '#dcc698', '#4c5058', '#a6abb2'].map(hex);
export function create(o) {
  let t = 0;
  // ponto da rede: u de 0 (topo) a 1 (barra), a = volta. Aberta e alta no começo, depois cai e aperta.
  const pt = (u, a) => {
    const cai = ease.inQuad(clamp((t - 0.1) / 0.16)), abre = clamp(t / 0.1), luta = Math.sin(t * 13) * Math.exp(-((t % 1.1) * 4)) * 2, r = o.raio * abre * (cai < 1 ? 1.5 - 0.5 * cai : 1) * Math.pow(u, 0.3) * (1 + 0.06 * Math.sin(a * 8));
    return [Math.cos(a) * r + luta * (1 - u), -46 * (1 - u ** 1.5) * (0.45 + 0.55 * cai) - (1 - cai) * 34 + Math.sin(a) * r * PISO * (0.35 + 0.65 * u)];
  };
  const lado = (p, atras) => {
    const N = 9, M = 4;
    for (const [w, c, dy] of [[2.4, K[0], 0], [1, atras ? K[1] : K[2], 0]]) for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU + 0.1, b = ((i + 1) / N) * TAU + 0.1; if (Math.sin((a + b) / 2) < 0 !== atras) continue;
      for (let j = 0; j < M; j++) { const u = j / M, v = (j + 1) / M; p.beam(...pt(u, j % 2 ? a : b), ...pt(v, j % 2 ? b : a), w, c); p.beam(...pt(u, j % 2 ? b : a), ...pt(v, j % 2 ? a : b), w, c); }
      p.beam(...pt(1, a), ...pt(1, b), w, c);
    }
    for (let i = 0; i < N; i++) { const a = (i / N) * TAU + 0.1; if (Math.sin(a) < 0 !== atras) continue; const [x, y] = pt(1, a); p.circle(x, y, 2.6, K[0]); p.circle(x, y, 1.6, K[3]); p.px(x - 1, y - 1, K[4]); }
  };
  return { update(dt) { t += dt; }, drawBack(p) { lado(p, true); }, draw(p) { lado(p, false); } };
}
