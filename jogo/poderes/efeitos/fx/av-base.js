// Peças das seis skills de classe avançada (av-): pedra grande, laje erguida, fenda em estrela e onda de pedras. Desenho nosso, sobre mt-base.js.
// Tudo é medido no chão visto do alto: ângulo `a`, distância `r` do centro e altura `h`, em pontos (boneco = 38).
import { SY, TAU, cores, hex, clamp, ease, seg, grupo, nuvem } from './mt-base.js';
import { rand } from '../../pixelfx/core/index.js';
export * from './mt-base.js';
export { rand };
export { folha, FOLHAS } from './_base.js';
export const PEDRA = cores('#5a4c49', '#857462', '#b3a184', '#dccba6'), TINTA = hex('#33262b'), PO = cores('#9c8874', '#c4b196', '#e3d5bb');
export const P = (a, r, h = 0) => [Math.cos(a) * r, Math.sin(a) * r * SY - h];

// Bloco de pedra facetado: sombra, corpo, face clara em cima à esquerda e quinas de luz. C = [escuro, meio, claro, luz].
export function pedrao(q, x, y, r, s, C = PEDRA, giro = 0, sy = 0.9) {
  if (r < 1) return;
  const n = 8, pts = [];
  for (let i = 0; i < n; i++) { const a = giro + (i + rand(s, i) * 0.6) * TAU / n, R = r * (0.82 + 0.24 * rand(s, i, 5)); pts.push([Math.cos(a) * R, Math.sin(a) * R * sy]); }
  const em = (k, dx, dy) => pts.map(([a, b]) => [x + a * k + dx * r, y + b * k + dy * r]);
  q.poly(em(1, 0, 0), C[0]); if (r < 2.2) return;
  q.poly(em(0.82, -0.1, -0.13), C[1]);
  if (r > 3) q.poly(em(0.52, -0.2, -0.3), C[2]);
  if (r > 7) { const m = em(0.52, -0.2, -0.3); let k = 0; m.forEach((v, i) => { if (v[0] + v[1] < m[k][0] + m[k][1]) k = i; }); q.line(...m[(k + n - 1) % n], ...m[k], C[3]); q.line(...m[k], ...m[(k + 1) % n], C[3]);
    const f = em(0.8, 0, 0), i = Math.floor(rand(s, 9) * n), c = [x + r * 0.1, y + r * 0.12]; q.line(...f[i], ...c, C[0]); q.line(...c, x + r * 0.32, y - r * 0.2, C[0]); }
}
// Laje do chão com a borda de dentro erguida. L = meio comprimento, W = meia largura.
export function laje(q, a, r, L, W, h, C = PEDRA) {
  const w = W / r, A = P(a - w, r - L, h), B = P(a + w * 0.9, r - L, h * 0.85), D = P(a + w * 1.15, r + L), E = P(a - w * 1.05, r + L * 0.9), a0 = P(a - w, r - L), b0 = P(a + w, r - L);
  q.poly([a0, b0, B, A], C[0]); q.poly([A, E, a0], C[1]); q.poly([B, D, b0], C[0]); q.poly([A, B, D, E], C[2]); q.line(...A, ...B, C[3]);
}
// Fendas em estrela. Cada uma tem a hora em que abre; `pinta` desenha com folga (mais larga) ou miolo (folga negativa).
export function estrelaDeFendas(R, n, raio, larg = 5) {
  const l = Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * TAU + R.range(-0.16, 0.16), ate = raio * R.range(0.82, 1.05), m = 5, p = [];
    for (let j = 0; j <= m; j++) p.push([a + (j ? R.range(-0.13, 0.13) : 0), 4 + (ate - 4) * j / m, larg * (1 - (j / m) ** 1.6) * R.range(0.8, 1.15) + (j === m ? 0 : 0.6)]); return p; });
  return (q, abre, folga, cor, desce = 0) => { for (const p of l) {
    const m = p.length - 1, u = abre * m, A = [], B = [];
    for (let j = 0; j <= m; j++) { if (j > u + 1) break; const k = clamp(u - j + 1), [a, r, w] = p[j], ra = j ? p[j - 1][1] + (r - p[j - 1][1]) * k : r, W = j > u ? 0 : Math.max(0, w * Math.min(1, abre * 1.5) + folga), g = W / Math.max(8, ra), x = P(a - g, ra), y = P(a + g, ra); A.push([x[0], x[1] + desce]); B.unshift([y[0], y[1] + desce]); if (folga < 0 && !W) break; }
    if (A.length > 1) q.poly([...A, ...B], cor);
  } };
}
// Onda de pedras: roda de blocos que brotam e afundam, de dentro para fora. rodas: [[raio, quantas, hora, altura]].
export function rodaDePedras(R, rodas) {
  const l = rodas.flatMap(([r, n, t, h]) => Array.from({ length: n }, (_, i) => ({ a: (i + R.range(-0.25, 0.25)) / n * TAU + r, r: r * R.range(0.93, 1.07), t: t + R.range(0, 0.05), h: h * R.range(0.7, 1.15), W: r * Math.PI / n * R.range(0.72, 0.95), s: R.int(1, 9999) }))).sort((x, y) => Math.sin(x.a) * x.r - Math.sin(y.a) * y.r);
  return { l, pinta(p, t, atras, some, C = PEDRA, leva = 0.35) { grupo(p, TINTA, 1, (q) => { for (const o of l) {
    if (Math.sin(o.a) < 0 !== atras) continue;
    const u = ease.outBack(seg(t, o.t, o.t + 0.13), 2.2) * (1 - ease.inQuad(seg(t, some + o.r * 0.002, some + leva + o.r * 0.002))); if (u < 0.06) continue;
    const [x, y] = P(o.a, o.r), h = o.h * u, w = Math.min(o.W, 12), i = Math.cos(o.a) * h * 0.35; // cunha inclinada para fora
    q.poly([[x - w, y], [x - w * 0.7 + i, y - h * 0.8], [x - w * 0.05 + i * 1.3, y - h], [x + w * 0.65 + i, y - h * 0.62], [x + w, y], [x + w * 0.3, y + w * 0.35], [x - w * 0.5, y + w * 0.3]], C[1]);
    q.poly([[x - w * 0.05 + i * 1.3, y - h], [x + w * 0.65 + i, y - h * 0.62], [x + w, y], [x + w * 0.3, y + w * 0.35], [x + w * 0.12, y - h * 0.3]], C[0]);
    q.poly([[x - w * 0.7 + i, y - h * 0.8], [x - w * 0.05 + i * 1.3, y - h], [x + w * 0.1 + i * 0.6, y - h * 0.5], [x - w * 0.5 + i * 0.5, y - h * 0.42]], C[2]);
    if (h > 6) q.line(x - w * 0.7 + i, y - h * 0.8, x - w * 0.05 + i * 1.3, y - h, C[3]);
  } }); } };
}
// Pedras que saltam e poeira que corre, soltas em roda a partir do raio r.
export function saltam(k, r, pedras, po, forca = 1, C = PEDRA) {
  const { R } = k;
  k.solta(pedras, 0, 0, 0, () => { const a = R.range(0, TAU), [x, y] = P(a, r * R.range(0.5, 1)), v = R.range(20, 75) * forca; return { x, y, z: 3, tipo: 'pedra', cor: C, vx: Math.cos(a) * v, vy: Math.sin(a) * v * SY, vz: R.range(110, 270) * forca, vida: R.range(0.6, 1.2), s: R.range(1.6, 4.4) }; });
  k.solta(po, 0, 0, 0, (i) => { const a = i / po * TAU + R.range(-0.15, 0.15), [x, y] = P(a, r), v = R.range(70, 150) * forca; return { x, y, z: 1, tipo: 'po', g: -10, freio: 3.6, vx: Math.cos(a) * v, vy: Math.sin(a) * v * SY, vida: R.range(0.45, 0.95), s: R.range(5, 9.5) }; });
}
export const caco = (q, x, y, s, c) => q.rect(Math.round(x - s / 2), Math.round(y - s / 2), Math.ceil(s), Math.ceil(s), c);
// Anel deitado, na altura h. Só passa pelos pontos do anel; `so(ângulo)` escolhe os trechos.
export function aro(q, h, R, W, cor, so) {
  if (R < 1 || W < 0.4) return;
  const n = cor.length, ry = R * SY, D = Math.max(0, R - W);
  for (let y = -Math.floor(ry) - 0.5; y < ry; y++) {
    const v = y / SY, fora = Math.sqrt(Math.max(0, R * R - v * v)), dentro = Math.sqrt(Math.max(0, D * D - v * v));
    const risca = (a, b) => { for (let x = Math.ceil(a - 0.5) + 0.5; x < b; x++) if (!so || so(Math.atan2(v, x))) q.put(Math.floor(x + q.tx), Math.floor(y - h + q.ty), cor[n - 1 - clamp(Math.floor((R - Math.sqrt(x * x + v * v)) / W * n), 0, n - 1)]); };
    if (dentro) { risca(-fora, -dentro); risca(dentro, fora); } else risca(-fora, fora);
  }
}
export const FOGO = cores('#7d3a30', '#b4553a', '#dd8a48', '#f0bd6c', '#fbe8b4');
// Rolos de fogo ou de fumaça: os cacos do tipo pedido viram uma nuvem só, com miolo claro enquanto são novos. C = [contorno, sombra, meio, luz, miolo].
export function rolos(p, k, tipo, C, alfa = 1) {
  const b = k.lista(tipo).map((c) => { const v = 1 - c.vida / c.max; return [c.x, c.y - c.z, c.s * Math.min(1, 0.4 + v * 5) * (1 - v ** 2.2), v]; }).sort((a, z) => z[3] - a[3]);
  if (b.length) grupo(p, C[0], alfa, (q) => { nuvem(q, b, [C[1], C[2], C[3]]); if (C[4]) for (const [x, y, r, v] of b) if (v < 0.3 && r > 3) q.circle(x, y + r * 0.1, r * 0.45, C[4]); });
}
// Bolota achatada, pintada por linha.
export function bolota(q, x, y, rx, ry, c) {
  if (rx < 0.7 || ry < 0.5) return;
  for (let j = Math.ceil(y - ry - 0.5) + 0.5; j < y + ry; j++) { const m = rx * Math.sqrt(Math.max(0, 1 - ((j - y) / ry) ** 2)); for (let i = Math.ceil(x - m - 0.5) + 0.5; i < x + m; i++) q.put(Math.floor(i + q.tx), Math.floor(j + q.ty), c); }
}
// Banco de névoa: bolotas largas que se juntam, claras em cima. l: [[x, y, r]]; C = [sombra, meio, luz].
export function nevoa(q, l, C) {
  for (const [x, y, r] of l) bolota(q, x, y, r * 1.7, r * 0.8, C[0]);
  for (const [x, y, r] of l) bolota(q, x - r * 0.1, y - r * 0.2, r * 1.55, r * 0.6, C[1]);
  for (const [x, y, r] of l) bolota(q, x - r * 0.2, y - r * 0.42, r * 1.1, r * 0.3, C[2]);
}
