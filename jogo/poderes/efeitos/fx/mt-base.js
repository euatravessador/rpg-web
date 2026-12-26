// Base dos efeitos de Espadeiro (mt-), Socador (fb-) e Lâmina (vu-): tudo é desenhado no chão visto do alto (câmera a 50 graus),
// no rumo em que o boneco olha, com contorno escuro da própria cor para ler no piso claro.
// Usa o pintor e o sorteio do pixelfx (MIT); as formas são nossas.
import { Painter, createFrame, Rng, clamp, smooth, ease, hex, mix, TAU } from '../../pixelfx/core/index.js';

export { clamp, smooth, ease, hex, mix, TAU };
export const SY = 0.74;               // quanto o chão achata na tela
export const cores = (...c) => c.map(hex);
export const seg = (t, a, b) => clamp((t - a) / (b - a));

// O pintor do pixelfx sem giro nem espelho: mais rápido, e sabe em que retângulo mexeu.
class Folha extends Painter {
  caixa() { this.x0 = this.y0 = 1e9; this.x1 = this.y1 = -1; }
  put(sx, sy, c, a = 1) {
    if (!c || a <= 0.02) return;
    const x = sx - this.ox, y = sy - this.oy;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    if (x < this.x0) this.x0 = x; if (x > this.x1) this.x1 = x; if (y < this.y0) this.y0 = y; if (y > this.y1) this.y1 = y;
    this.C[y * this.w + x] = c;
  }
  shade(x0, y0, x1, y1, fn) {
    const o = { c: 0, a: 1, l: 0, k: 0 }, X0 = Math.max(Math.floor(x0 + this.tx), this.ox), X1 = Math.min(Math.ceil(x1 + this.tx), this.ox + this.w - 1), Y0 = Math.max(Math.floor(y0 + this.ty), this.oy), Y1 = Math.min(Math.ceil(y1 + this.ty), this.oy + this.h - 1);
    for (let sy = Y0; sy <= Y1; sy++) for (let sx = X0; sx <= X1; sx++) { o.c = 0; const c = fn(sx + 0.5 - this.tx, sy + 0.5 - this.ty, o) || o.c; if (c) this.put(sx, sy, c); }
  }
  poly(pts, c) { // por linha, em vez de testar cada ponto
    let a = 1e9, b = -1e9; for (const q of pts) { if (q[1] < a) a = q[1]; if (q[1] > b) b = q[1]; }
    const Y0 = Math.max(this.oy, Math.floor(a + this.ty)), Y1 = Math.min(this.oy + this.h - 1, Math.ceil(b + this.ty)), xs = [];
    for (let sy = Y0; sy <= Y1; sy++) {
      const y = sy + 0.5 - this.ty; xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const p = pts[i], q = pts[j]; if (p[1] > y !== q[1] > y) xs.push((q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0]); }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let sx = Math.ceil(xs[i] + this.tx - 0.5); sx + 0.5 - this.tx < xs[i + 1]; sx++) this.put(sx, sy, c);
    }
  }
  circle(cx, cy, r, c) {
    if (r < 0.6) return this.dot(cx, cy, c);
    const Y1 = Math.floor(cy + r + this.ty);
    for (let sy = Math.floor(cy - r + this.ty); sy <= Y1; sy++) { const d = sy + 0.5 - this.ty - cy, m = r * r - d * d; if (m < 0) continue; const l = Math.sqrt(m), fim = cx + l + this.tx - 0.5; for (let sx = Math.ceil(cx - l + this.tx - 0.5); sx <= fim; sx++) this.put(sx, sy, c); }
  }
}
const telas = new Map();
// Desenha `fn` numa folha à parte, põe contorno de um ponto e cola com transparência de verdade.
// `de` e `ate` limitam as linhas coladas (metade de trás ou da frente de um anel).
export function grupo(p, contorno, alfa, fn, de = -1e4, ate = 1e4) {
  alfa *= p.fade;
  if (alfa <= 0.01) return;
  const f = p.frame, chave = f.w + 'x' + f.h;
  let q = telas.get(chave);
  if (!q) { const t = createFrame(f.w, f.h); telas.set(chave, (q = { f: t, p: new Folha(t) })); }
  q.f.ox = f.ox; q.f.oy = f.oy; q.p.reset().place(p.tx, p.ty); q.p.caixa();
  fn(q.p);
  const C = q.f.color, D = f.color, w = f.w, h = f.h, { x0, y0, x1, y1 } = q.p, m = contorno ? 1 : 0;
  if (x1 < 0) return;
  const topo = Math.max(0, y0 - m, Math.round(p.ty + de - f.oy)), base = Math.min(h - 1, y1 + m, Math.round(p.ty + ate - f.oy) - 1), dir = Math.min(w - 1, x1 + m);
  for (let y = topo; y <= base; y++) for (let x = Math.max(0, x0 - m), i = y * w + x; x <= dir; x++, i++) {
    let c = C[i];
    if (!c) { if (!m || !((x && C[i - 1]) || (x + 1 < w && C[i + 1]) || C[i - w] || C[i + w])) continue; c = contorno; }
    const d = D[i], a = alfa * (c >>> 24) / 255, da = (d >>> 24) / 255, oa = a + da * (1 - a), k = a / oa;
    const r = (c & 255) * k + (d & 255) * (1 - k), g = ((c >>> 8) & 255) * k + ((d >>> 8) & 255) * (1 - k), b = ((c >>> 16) & 255) * k + ((d >>> 16) & 255) * (1 - k);
    D[i] = (Math.round(oa * 255) << 24) | (b << 16) | (g << 8) | r;
  }
  for (let y = y0; y <= y1; y++) C.fill(0, y * w + x0, y * w + x1 + 1);
}

// Planos: centro mais dois eixos na tela. Ângulo 0 = primeiro eixo, 90 graus = segundo.
const ponto = (l, r, a) => [l.cx + r * (Math.cos(a) * l.ux + Math.sin(a) * l.vx), l.cy + r * (Math.cos(a) * l.uy + Math.sin(a) * l.vy)];
export { ponto };

// Lâmina de luz em arco. g: {pl, R, W, a0, vao, t0, varre, segura, some, cor (escura a clara), meio (mais grossa no meio)}.
export function golpe(p, g, t) {
  const u = t - g.t0, fim = g.varre + g.segura + g.some;
  if (u < 0 || u >= fim) return;
  const cab = ease.outCubic(clamp(u / g.varre)), rabo = smooth(g.varre + g.segura, fim, u), dir = Math.sign(g.vao), vao = Math.abs(g.vao);
  arco(p, g.pl, g.R, g.W * (1 - rabo * 0.5), g.a0, dir, vao * rabo, vao * cab, g.cor, clamp(u / fim), g.meio);
}
export function arco(p, l, R, W, a0, dir, T, U, cor, idade, meio) {
  if (U - T < 0.03) return;
  const det = l.ux * l.vy - l.uy * l.vx, n = cor.length, bx = Math.hypot(l.ux, l.vx) * R + 2, by = Math.hypot(l.uy, l.vy) * R + 2;
  p.shade(l.cx - bx, l.cy - by, l.cx + bx, l.cy + by, (x, y, o) => {
    const dx = x - l.cx, dy = y - l.cy, c = (dx * l.vy - dy * l.vx) / det, s = (l.ux * dy - l.uy * dx) / det, r = Math.hypot(c, s);
    if (r > R || r < R - W) return;
    let u = (dir * (Math.atan2(s, c) - a0)) % TAU; if (u < 0) u += TAU;
    while (u < T) u += TAU;
    if (u > U) return;
    const v = (u - T) / (U - T), w = W * Math.pow(Math.sin(Math.PI * Math.pow(v, meio ? 1 : 2)), 0.7), q = (R - r) / w;
    if (w < 0.6 || q > 1) return;
    o.c = cor[n - 1 - clamp(Math.floor(q * (n - 0.6) + idade * 1.6 - 0.35), 0, n - 1)];
  });
}
// Risco reto que afina nas duas pontas.
export function risco(p, x0, y0, x1, y1, w, cor, a = 0, b = 1) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, n = cor.length;
  if (b - a < 0.02) return;
  p.shade(Math.min(x0, x1) - w, Math.min(y0, y1) - w, Math.max(x0, x1) + w, Math.max(y0, y1) + w, (x, y, o) => {
    const u = ((x - x0) * dx + (y - y0) * dy) / (L * L), d = Math.abs((x - x0) * dy - (y - y0) * dx) / L;
    if (u < a || u > b) return;
    const lw = (w / 2) * Math.pow(Math.sin(Math.PI * (u - a) / (b - a)), 0.8);
    if (d > Math.max(0.5, lw)) return;
    o.c = cor[n - 1 - clamp(Math.floor((d / Math.max(0.5, lw)) * n * 0.95), 0, n - 1)];
  });
}
// Estrela de pancada, de pontas desiguais: cor de fora, do meio e do miolo.
export function estrela(p, x, y, r, n, giro, cor, sy = 1) {
  if (r < 1.5) return;
  cor.forEach((c, j) => {
    const R = r * (1 - j / cor.length * 0.85), pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = giro + i * Math.PI / n, k = i % 2 ? 0.45 : 0.78 + 0.22 * Math.sin(i * 2.4 + giro * 3);
      pts.push([x + Math.cos(a) * R * k, y + Math.sin(a) * R * k * sy]);
    }
    p.poly(pts, c);
  });
}
// Anel em qualquer plano, de espessura w.
export function anel(p, l, r, w, cor, so = () => true) {
  if (r < 1 || w < 0.4) return;
  arcoAnel(p, l, r, w, cor, so);
}
function arcoAnel(p, l, R, W, cor, so) {
  const det = l.ux * l.vy - l.uy * l.vx, n = cor.length, bx = Math.hypot(l.ux, l.vx) * R + 1, by = Math.hypot(l.uy, l.vy) * R + 1;
  p.shade(l.cx - bx, l.cy - by, l.cx + bx, l.cy + by, (x, y, o) => {
    const dx = x - l.cx, dy = y - l.cy, c = (dx * l.vy - dy * l.vx) / det, s = (l.ux * dy - l.uy * dx) / det, r = Math.hypot(c, s);
    if (r > R || r < R - W || !so(Math.atan2(s, c))) return;
    o.c = cor[n - 1 - clamp(Math.floor((R - r) / W * n), 0, n - 1)];
  });
}
// Nuvem de bolotas com volume: união das bolas, luz em cima. bolas: [[x, y, r]]; cor: [sombra, meio, luz].
export function nuvem(p, bolas, cor) {
  for (const [x, y, r] of bolas) if (r > 0.7) p.circle(x, y, r, cor[0]);
  for (const [x, y, r] of bolas) if (r > 1.6) p.circle(x - r * 0.12, y - r * 0.2, r * 0.8, cor[1]);
  for (const [x, y, r] of bolas) if (r > 2.6) p.circle(x - r * 0.28, y - r * 0.42, r * 0.42, cor[2]);
}
// Carimbo de pontos, girado e ampliado sem furos. (x, y) é o ponto (px, py) do desenho.
export function carimbo(p, linhas, pal, x, y, giro, esc, vira = false, px = linhas[0].length / 2, py = linhas.length / 2) {
  const h = linhas.length, w = linhas[0].length, B = Math.hypot(w, h) * esc, c = Math.cos(giro), s = Math.sin(giro);
  p.shade(x - B, y - B, x + B, y + B, (X, Y, o) => {
    const dx = X - x, dy = Y - y, u = Math.floor((dx * c + dy * s) / esc + px), v = Math.floor((vira ? -1 : 1) * (-dx * s + dy * c) / esc + py);
    if (u < 0 || v < 0 || u >= w || v >= h) return;
    const k = pal[linhas[v][u]]; if (k) o.c = k;
  });
}
export const sombra = (p, x, y, rx, a, c = 0xff3a2a26) => { if (a > 0.01 && rx > 1) p.each(x - rx, y - rx * SY, x + rx, y + rx * SY, (X, Y, sx, sy) => {
  const d = Math.hypot((X - x) / rx, (Y - y) / (rx * SY)); if (d < 1) p.blendPx(sx, sy, c, a * Math.min(1, (1 - d) * 2.5)); }); };

// Um efeito nosso no formato do pixelfx. `faz(k)` devolve {tras(p, t), frente(p, t), anda(dt, t)}.
// meta.parada: [[instante, segundos]] segura tudo no golpe. O rumo entra no desenho, que por isso não usa `vira`.
export function efeito(meta, faz) {
  const m = { loop: false, fps: 30, bg: 'ground', size: [184, 176], origin: [92, 110], ...meta, options: { seed: 3, ...meta.options } };
  return {
    meta: m,
    create(o) {
      // o.rumo vem do motor: 0 = para a câmera, 90 graus = direita da tela
      const a = Math.PI / 2 - (o.rumo ?? Math.PI / 2), ca = Math.cos(a), sa = Math.sin(a);
      const R = new Rng(o.seed), cacos = [], hora = [], paradas = [...(m.parada || [])];
      let t = 0, preso = 0;
      const k = {
        o, R, a, ca, sa, lado: ca < -0.01 ? -1 : 1,
        // frente, lado e altura (a partir do pé) para a tela
        em: (f, l = 0, h = 0) => [ca * f - sa * l, (sa * f + ca * l) * SY - h],
        // plano deitado (golpe de lado a lado); ângulo a = rumo
        deitado: (h, f = 0, tomba = 0) => ({ cx: ca * f, cy: sa * f * SY - h, ux: 1, uy: 0, vx: 0, vy: SY, ...(tomba && { uy: tomba }) }),
        // plano em pé no rumo: 0 = para cima, 90 graus = para a frente
        emPe: (h, f = 0) => { const s = ca < -0.01 ? -1 : 1, q = 1 - Math.abs(ca); return { cx: ca * f, cy: sa * f * SY - h, ux: s * (sa > 0 ? 1 : -1) * (0.55 * q + 0.12), uy: -1, vx: ca + s * 0.12 * q, vy: sa * SY }; },
        // plano de través: anel furado pelo golpe
        traves: (f, h) => ({ cx: ca * f, cy: sa * f * SY - h, ux: -sa * 0.9 + ca * 0.4, uy: ca * SY * 0.45, vx: 0, vy: 1 }),
        quando: (s, fn) => hora.push([s, fn]),
        // lascas, pedras e brasas: soltas em (x, y) do chão e altura z
        solta(n, x, y, z, fn) { for (let i = 0; i < n; i++) { const c = { x, y, z, vx: 0, vy: 0, vz: 0, g: 420, vida: 0.4, s: 3, c: 0xffffffff, tipo: 'lasca', ...fn(i) }; c.max = c.vida; cacos.push(c); } },
        lista: (tipo) => cacos.filter((c) => c.tipo === tipo),
        cacos(p, tipo) {
          for (const c of cacos) {
            if (c.tipo !== tipo) continue;
            const v = c.vida / c.max, X = c.x, Y = c.y - c.z;
            if (tipo === 'lasca') {
              const dy = c.vy - c.vz, L = Math.hypot(c.vx, dy) || 1, s = c.s * Math.min(1, v * 1.8), ux = c.vx / L, uy = dy / L, w = Math.max(0.8, s * 0.3);
              p.poly([[X + ux * s, Y + uy * s], [X - uy * w, Y + ux * w], [X - ux * s, Y - uy * s], [X + uy * w, Y - ux * w]], c.c); p.px(X, Y, c.c);
            } else if (tipo === 'pedra') {
              const s = c.s * Math.min(1, v * 3), g = c.max * 7 + c.x * 0.04, q = [0, 1, 2, 3, 4].map((i) => [X + Math.cos(g + i * 1.257) * s, Y + Math.sin(g + i * 1.257) * s * 0.85]);
              p.poly(q, c.cor[0]); p.poly(q.map(([a, b]) => [X + (a - X) * 0.72 - s * 0.15, Y + (b - Y) * 0.72 - s * 0.22]), c.cor[1]);
              if (s > 2) p.px(X - s * 0.35, Y - s * 0.45, c.cor[2]);
            } else p.circle(X, Y, c.s * Math.min(1, v * 2), c.c);
          }
        },
        lascas(p, contorno) { grupo(p, contorno, 1, (q) => k.cacos(q, 'lasca')); },
        sombras(p) { for (const c of cacos) if (c.tipo === 'pedra') sombra(p, c.x, c.y, c.s * 1.1 + 0.6, 0.3 * Math.min(1, c.vida * 3)); },
        poeira(p, cor, contorno, alfa = 0.85) {
          const b = cacos.filter((c) => c.tipo === 'po' && c.vida < c.max + 1).map((c) => { const v = 1 - c.vida / c.max; return [c.x, c.y - c.z, c.s * (0.5 + ease.outCubic(v) * 0.6) * (1 - smooth(0.45, 1, v))]; });
          if (b.length) grupo(p, contorno, alfa, (q) => nuvem(q, b, cor));
        },
      };
      const e = faz(k, o), tudoAtras = m.camada !== 'fixa' && sa < -0.4; // de costas para a câmera, o golpe fica do outro lado do boneco
      const pinta = (p, fn) => { if (!fn) return; p.place(p.tx, p.ty); fn.call(e, p, t); };
      return {
        update(dt) {
          if (preso > 0) { preso -= dt; return; }
          t += dt;
          if (paradas.length && t >= paradas[0][0]) preso = paradas.shift()[1];
          for (let i = hora.length - 1; i >= 0; i--) if (t >= hora[i][0]) hora.splice(i, 1)[0][1](t);
          e.anda?.(dt, t);
          for (let i = cacos.length - 1; i >= 0; i--) {
            const c = cacos[i];
            if ((c.vida -= dt) <= 0) { cacos.splice(i, 1); continue; }
            if (c.preso) continue;
            const f = c.freio ?? 1.5;
            c.vx -= c.vx * f * dt; c.vy -= c.vy * f * dt; c.vz -= (c.g + (c.g > 0 ? 0 : c.vz * f)) * dt;
            c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt;
            if (c.z < 0) { c.z = 0; if (c.vz < -60) { c.vz *= -0.35; c.vx *= 0.6; c.vy *= 0.6; } else { c.vz = 0; c.preso = c.tipo !== 'po'; } }
          }
        },
        drawBack(p) { pinta(p, e.tras); if (tudoAtras) pinta(p, e.frente); },
        draw(p) { if (!tudoAtras) pinta(p, e.frente); },
      };
    },
  };
}

// Contorno do corpo do boneco: distância em pontos até ele (negativa por dentro). Serve para proteção e vultos.
const PARTES = [[0, -32, 0, -31, 8], [0, -23, 0, -14, 6.5], [-3, -12, -4, -2, 4], [3, -12, 4, -2, 4], [-7, -21, -9, -12, 2.8], [7, -21, 9, -12, 2.8]];
function medir(x, y) {
  let m = 99;
  for (const [ax, ay, bx, by, r] of PARTES) { const dx = bx - ax, dy = by - ay, u = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)); m = Math.min(m, Math.hypot(x - ax - dx * u, y - ay - dy * u) - r); }
  return m;
}
// Tabela pronta, de ponto em ponto: a conta é a mesma em todo quadro.
const LC = 96, AC = 112, mapa = new Float32Array(LC * AC).map((_, i) => medir(i % LC - 47.5, Math.floor(i / LC) - 71.5));
export const corpo = (x, y) => { const X = Math.floor(x + 48), Y = Math.floor(y + 72); return X < 0 || Y < 0 || X >= LC || Y >= AC ? 99 : mapa[Y * LC + X]; };
// Escudo de pé, centrado em (x, y): meia largura w, altura 2,4 w. `lado` -1 ou 1 pinta só uma metade; cor = [borda, campo, claro, faixa].
export function escudo(p, x, y, w, cor, lado = 0, giro = 0) {
  const c = Math.cos(giro), s = Math.sin(giro), H = w * 1.5;
  p.shade(x - H, y - H, x + H, y + H, (X, Y, o) => {
    const u = ((X - x) * c + (Y - y) * s) / w, v = ((Y - y) * c - (X - x) * s) / w; // v de -1,1 a 1,3
    const larg = v < -1.1 + 0.12 * u * u ? -1 : v < 0 ? 1 : 1 - Math.pow(v / 1.3, 2.2), quebra = 0.16 * Math.sin(v * 11);
    if (v > 1.3 || Math.abs(u) > larg || (lado && (u - quebra) * lado < 0)) return;
    const b = 2.4 / w;
    if (Math.abs(u) > larg - b || v < -1.1 + b + 0.12 * u * u) { o.c = cor[0]; return; }
    o.c = Math.abs(u) < 0.17 || Math.abs(v + 0.25) < 0.15 ? cor[3] : u < 0 ? cor[2] : cor[1];
  });
}
