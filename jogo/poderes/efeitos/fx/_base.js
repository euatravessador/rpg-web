// Peças comuns dos nossos efeitos: rolos de fumaça ou fogo com contorno, folhas e estrelas. Mesma escala do pixelfx (boneco = 38 pontos).
import { Rng, fit, clamp, hex, WHITE, TAU } from '../../pixelfx/core/index.js';
export * from '../../pixelfx/core/index.js';

export const PISO = 0.74;   // quanto um círculo no chão achata na tela, com a câmera do jogo
export const FOGO = ['#7d3a30', '#a94f38', '#cf7442', '#e5a155', '#f3cd82', '#fdf0c8'];
export const POEIRA = ['#776a5c', '#988975', '#b7a88e', '#d2c5aa', '#e6dcc6'];
export const cores = (o, n = 6) => fit(o.palette, n);

// Rolos: bolas que incham, sobem e murcham, com um contorno só em volta do conjunto.
export class Rolos {
  constructor(seed) { this.R = new Rng(seed); this.l = []; }
  // C: cores do escuro ao claro; esfria = anda da mais clara para a mais escura; suave = fumaça translúcida; atras = camada de trás.
  por(o) { this.l.push({ x: 0, y: 0, vx: 0, vy: 0, r: 5, vida: 0.7, freio: 4, sobe: 14, espera: 0, ...o, t: 0 }); }
  update(dt) {
    for (const b of this.l) {
      if ((b.espera -= dt) > 0) continue;
      b.t += dt; const f = Math.exp(-b.freio * dt); b.vx *= f; b.vy *= f; b.x += b.vx * dt; b.y += (b.vy - b.sobe) * dt;
    }
    this.l = this.l.filter((b) => b.t < b.vida);
  }
  draw(p, atras) {
    const vivos = this.l.filter((b) => b.espera <= 0 && (atras === undefined || !!b.atras === atras)).sort((a, b) => b.t / b.vida - a.t / a.vida);
    const raio = (b) => { const k = b.t / b.vida; return b.r * Math.min(1, 0.45 + k * 4) * (k < 0.45 ? 1 : 1 - ((k - 0.45) / 0.55) ** 1.6); };
    for (const b of vivos) if (!b.suave) p.circle(b.x, b.y, raio(b) + 1, b.C[0]);
    for (const b of vivos) {
      const r = raio(b), k = b.t / b.vida, n = b.C.length;
      if (b.suave) { const a = b.suave * Math.min(1, (1 - k) * 2), Q = b.r * (0.6 + k * 0.7); p.disc(b.x, b.y, Q, b.C[1], a); p.disc(b.x - Q * 0.2, b.y - Q * 0.25, Q * 0.6, b.C[n - 1], a * 0.7); continue; }
      if (r < 0.7) continue;
      const i = b.esfria ? clamp(n - 1 - Math.floor(k * 1.25 * (n - 1)), 1, n - 1) : n - 2;
      p.circle(b.x, b.y, r, b.C[Math.max(1, i - 1)]);
      p.circle(b.x - r * 0.18, b.y - r * 0.22, r * 0.74, b.C[i]);
      if (r > 2.5) p.circle(b.x - r * 0.3, b.y - r * 0.38, r * 0.36, b.C[Math.min(n - 1, i + 1)]);
    }
  }
}

// Folha com contorno. C = [contorno, sombra, corpo, luz]; vira = -1 a 1, de frente ou de lado.
export const FOLHAS = [['#33452f', '#56774a', '#7fa35f', '#c3d48f'], ['#4d3b28', '#93713f', '#c49a56', '#e8cd8c'], ['#4d2f29', '#94533f', '#c07a58', '#e4b48e']].map((f) => f.map(hex));
export function folha(p, x, y, giro, s, C, vira = 1) {
  const ca = Math.cos(giro), sa = Math.sin(giro), W = s * 0.5 * Math.max(0.25, Math.abs(vira)), m = Math.ceil(s) + 1;
  const dentro = (dx, dy) => { const u = (dx * ca + dy * sa) / s, v = (-dx * sa + dy * ca) / W; return Math.abs(u) <= 1 && Math.abs(v) <= 1 - u * u ? v : null; };
  for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) {
    const v = dentro(i, j);
    if (v !== null) p.px(x + i, y + j, Math.abs(v) < 0.22 ? C[1] : v < 0 ? C[3] : C[2]);
    else if (dentro(i + 1, j) !== null || dentro(i - 1, j) !== null || dentro(i, j + 1) !== null || dentro(i, j - 1) !== null) p.px(x + i, y + j, C[0]);
  }
}
// Estrela de pontas desiguais. pontas = [[ângulo, comprimento], ...] em ordem de ângulo.
export function clarao(p, x, y, pontas, k, C) {
  const n = C.length;
  const faixa = (g, c) => {
    const pts = [];
    pontas.forEach(([a, L], i) => {
      const b = pontas[(i + 1) % pontas.length], am = a + ((b[0] - a + TAU * 2) % TAU) / 2, m = Math.min(L, b[1]) * 0.46 * k * g;
      pts.push([x + Math.cos(a) * L * k * g, y + Math.sin(a) * L * k * g], [x + Math.cos(am) * m, y + Math.sin(am) * m]);
    });
    p.poly(pts, c);
  };
  faixa(1.12, C[0]); faixa(1, C[n - 4]); faixa(0.8, C[n - 2]); faixa(0.55, C[n - 1]); if (k > 0.6) faixa(0.32, WHITE);
}
