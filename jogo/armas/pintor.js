// Pinta peças de arma como pixel art: cada ponto recebe um tom da paleta do material, conforme o relevo da peça.
// Mesmo jeito de jogo/personagem/ferramentas/pintura.js: luz de cima à esquerda, contorno na cor da peça.
export const D = 1.5; // pontos por pixel lógico, igual ao boneco

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mistura = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
function rampa(h, brilho = 0.38) { // contorno + 7 tons; sombra quente, nunca preta
  const c = hex(h), vezes = (...k) => c.map((v, i) => v * k[i]);
  const t = [mistura(vezes(0.34, 0.28, 0.32), [70, 44, 44], 0.22), mistura(vezes(0.58, 0.51, 0.56), [104, 74, 78], 0.14), vezes(0.74, 0.69, 0.72), vezes(0.88, 0.85, 0.86), c, mistura(c, [255, 249, 232], brilho)];
  return [t[0], t[1], mistura(t[1], t[2], 0.6), t[2], t[3], mistura(t[3], t[4], 0.55), t[4], t[5]].map((q) => q.map(Math.round));
}
// material: cor, jeito de receber luz e textura
const M = (cor, tipo, brilho) => ({ r: rampa(cor, brilho), tipo });
export const MATERIAIS = {
  madeira: M('#b98a5c', 'madeira'), velha: M('#a08870', 'madeira', 0.28), escura: M('#8a5f48', 'madeira'), deriva: M('#a99f92', 'madeira'), noite: M('#6a6078', 'madeira'),
  bambu: M('#c9bd7c', 'bambu'), cipo: M('#8fa05c', 'madeira'), cipo2: M('#a8845a', 'madeira'),
  couro: M('#a06c48', 'couro'), couroEsc: M('#6f4c42', 'couro'), couroAzul: M('#5a6a92', 'couro'), couroVerm: M('#a8504a', 'couro'), pano: M('#d8c6a4', 'couro'), panoVerm: M('#bf5a4e', 'couro'),
  ferro: M('#a9adb0', 'metal', 0.45), ferrugem: M('#a2836e', 'gasto', 0.3), aco: M('#ccd4dc', 'metal', 0.75), acoAzul: M('#b4cfe2', 'metal', 0.75), acoEsc: M('#66728e', 'metal', 0.6), azulNoite: M('#545a86', 'metal', 0.55),
  latao: M('#d2a758', 'metal', 0.6), ouro: M('#eac468', 'metal', 0.72), cobre: M('#c98a62', 'metal', 0.6), prata: M('#dde2ec', 'metal', 0.8), bronzeVerde: M('#7fa88a', 'metal', 0.5),
  basalto: M('#7a7682', 'pedra', 0.3), osso: M('#ece0c4', 'osso', 0.6), folha: M('#8db562', 'liso'), folhaEsc: M('#6a9458', 'liso'), cacto: M('#7faa66', 'liso'), escama: M('#6fae74', 'escama'), escamaBr: M('#5f9c8c', 'escama'),
  ipe: M('#f6cf52', 'liso', 0.55), flor: M('#e98a94', 'liso', 0.55), onca: M('#dfa857', 'couro'), pena: M('#d9c3a0', 'liso', 0.6), penaEsc: M('#a37a58', 'liso'), penaBr: M('#f2ead8', 'liso', 0.7),
  mare: M('#6fb6c0', 'metal', 0.6), espuma: M('#d8f0ea', 'liso', 0.8), vento: M('#9ad4c2', 'metal', 0.7), laca: M('#4f6ea8', 'metal', 0.55), mancha: M('#6a4636', 'chapado'), brasa: M('#f59a4c', 'gema', 0.6),
  ambar: M('#f0a63c', 'gema', 0.75), rubi: M('#dc4a56', 'gema', 0.7), safira: M('#5a92e0', 'gema', 0.8), esmeralda: M('#5cc78c', 'gema', 0.8), perola: M('#f2e6ee', 'gema', 0.8), topazio: M('#ffdf6e', 'gema', 0.8), tormenta: M('#7f9ad8', 'gema', 0.8), corda: M('#e8dcc0', 'chapado'), escuro: M('#4a3a40', 'chapado'),
  aurora: M('#8fe6c4', 'chapado'),
};

// ---- formas, em pixels lógicos: x para a frente da arma, y para baixo ----
export function forma(d) { // caminho com M L Q C Z
  const s = d.match(/[MLQCZ]|-?\d*\.?\d+/g), p = []; let i = 0, c = 'M';
  const n = () => +s[i++], u = () => p[p.length - 1];
  while (i < s.length) {
    if (/[A-Z]/.test(s[i])) c = s[i++];
    if (c === 'Z') continue;
    if (c === 'M' || c === 'L') p.push([n(), n()]);
    else {
      const a = u(), q = c === 'Q' ? [[n(), n()], [n(), n()]] : [[n(), n()], [n(), n()], [n(), n()]];
      for (let k = 1; k <= 8; k++) { const t = k / 8, w = 1 - t;
        p.push([0, 1].map((e) => (c === 'Q' ? w * w * a[e] + 2 * w * t * q[0][e] + t * t * q[1][e] : w ** 3 * a[e] + 3 * w * w * t * q[0][e] + 3 * w * t * t * q[1][e] + t ** 3 * q[2][e]))); }
    }
  }
  return p;
}
export function curva(pts, passos = 6) { // passa por todos os pontos
  const r = [];
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], d = pts[i + 2] || c;
    for (let k = 0; k < passos; k++) { const t = k / passos; r.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3))); } }
  r.push(pts[pts.length - 1]); return r;
}
export function tira(pts, larg, passos) { // fita que segue os pontos; larg = número ou lista de larguras
  const c = curva(pts, passos), n = c.length, w = Array.isArray(larg) ? larg : [larg], cima = [], baixo = [];
  c.forEach((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    const f = i / (n - 1) * (w.length - 1), j = Math.min(w.length - 1, f | 0), h = ((w[j] + ((w[j + 1] ?? w[j]) - w[j]) * (f - j)) / 2);
    cima.push([p[0] - nx * h, p[1] - ny * h]); baixo.push([p[0] + nx * h, p[1] + ny * h]); });
  return cima.concat(baixo.reverse());
}
export const bola = (x, y, r, ry = r, g = 0) => Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 6.2832, u = Math.cos(a) * r, v = Math.sin(a) * ry; return [x + u * Math.cos(g) - v * Math.sin(g), y + u * Math.sin(g) + v * Math.cos(g)]; });
export const girar = (p, a, dx = 0, dy = 0) => p.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a) + dx, x * Math.sin(a) + y * Math.cos(a) + dy]);
export const espelhar = (p) => p.map(([x, y]) => [x, -y]);

const a1 = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const ru = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = a1(i, j), b = a1(i + 1, j), c = a1(i, j + 1), d = a1(i + 1, j + 1); return a + (b - a) * f + (c - a) * g + (a - b - c + d) * f * g; };

// onde a arte cabe: { w, h, em(x, y) → ponto da grade }
export function moldura(listas, giro, escala, folga) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const c = Math.cos(giro) * escala, s = Math.sin(giro) * escala;
  for (const l of listas) for (const q of l) for (const [x, y] of q.f) { const u = x * c - y * s, v = x * s + y * c; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); }
  const ox = Math.ceil(folga - x0), oy = Math.ceil(folga - y0);
  return { w: Math.ceil(x1 + folga) + ox, h: Math.ceil(y1 + folga) + oy, ox, oy, c, s, escala, em: (x, y) => [x * c - y * s + ox, x * s + y * c + oy] };
}

// partes: { f: forma, m: material, relevo: 'fio' | 'redondo' | 'chato', tom, linha: 0 para enfeite sem contorno, eixo: direção do veio }
export function pintar(partes, q) {
  const { w, h } = q, N = w * h, mat = new Array(N).fill(null), T = new Int8Array(N), P = new Int16Array(N).fill(-1);
  partes.forEach((pt, ip) => {
    const m = MATERIAIS[pt.m]; if (!m) throw new Error('Material desconhecido: ' + pt.m);
    const f = pt.f.map(([x, y]) => q.em(x, y)), xs = f.map((p) => p[0]), ys = f.map((p) => p[1]), pontos = []; let R = 0.5;
    const relevo = pt.relevo || 'redondo';
    const n = f.length, [A, B, E, H, V] = Array.from({ length: 5 }, () => new Float64Array(n)); // lados da forma: começo, avanço e 1/comprimento²
    f.forEach(([cx, cy], i) => { const [ax, ay] = f[(i || n) - 1], ex = cx - ax, ey = cy - ay; A[i] = ax; B[i] = ay; E[i] = ex; H[i] = ey; V[i] = 1 / (ex * ex + ey * ey || 1); });
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(h - 1, Math.ceil(Math.max(...ys))); y++) for (let x = Math.max(0, Math.floor(Math.min(...xs))); x <= Math.min(w - 1, Math.ceil(Math.max(...xs))); x++) {
      const px = x + 0.5, py = y + 0.5; let den = false, d2 = 1e9, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const ax = A[i], ay = B[i], ex = E[i], ey = H[i];
        if ((ay > py) !== (ay + ey > py) && px < ex * (py - ay) / ey + ax) den = !den;
        let t = ((px - ax) * ex + (py - ay) * ey) * V[i]; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const vx = ax + ex * t - px, vy = ay + ey * t - py, e = vx * vx + vy * vy;
        if (e < d2) { d2 = e; bx = vx; by = vy; }
      }
      const d = Math.sqrt(d2); if (!den && d > 0.18) continue; // 0.18: peça fina não some
      const l = d || 1; pontos.push([x, y, den ? d : 0, bx / l * (den ? 1 : -1), by / l * (den ? 1 : -1)]); if (den && d > R) R = d;
    }
    const dentro = new Set(pontos.map((p) => p[1] * w + p[0]));
    if (pt.linha !== 0) for (const [x, y] of pontos) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { // risco entre uma peça e a de baixo
      const k = (y + b) * w + x + a; if (x + a < 0 || y + b < 0 || x + a >= w || y + b >= h || dentro.has(k) || !mat[k]) continue;
      T[k] = Math.min(T[k], mat[k] === m ? 1 : a > 0 || b > 0 ? 0 : 1);
    }
    const ce = Math.cos(pt.eixo || 0), se = Math.sin(pt.eixo || 0), k2 = q.escala * q.escala;
    for (const [x, y, d, gx, gy] of pontos) {
      const X = x + 0.5 - q.ox, Y = y + 0.5 - q.oy, u0 = (X * q.c + Y * q.s) / k2 * D, v0 = (-X * q.s + Y * q.c) / k2 * D; // de volta à arma, em pontos do tamanho de jogo
      const u = u0 * ce + v0 * se, v = -u0 * se + v0 * ce;
      const inc = relevo === 'fio' ? 0.72 : relevo === 'chato' ? (d < 1.1 ? 0.75 : 0.05) : Math.min(1, Math.max(0, 1 - d / R)) * 0.95;
      const nx = gx * inc, ny = gy * inc, nz = Math.sqrt(1 - inc * inc), l = 0.94 * (nx * -0.55 + ny * -0.68 + nz * 0.48);
      let s;
      if (m.tipo === 'metal' || m.tipo === 'gasto') { s = 0.44 + 0.56 * l * Math.abs(l) + 0.34 * Math.exp(-(((l - 0.8) / 0.12) ** 2)) + 0.12 * (ru(u * 0.12 + ip, v * 1.1) - 0.5); if (relevo === 'fio') { s += 0.14; if (d < 0.9 && gy > 0) s += 0.26; } if (m.tipo === 'gasto') s += 0.5 * (ru(u * 0.45, v * 0.45 + ip) - 0.55); }
      else if (m.tipo === 'madeira') s = 0.54 + 0.42 * l + 0.34 * (ru(u * 0.14 + ip * 7, v * 1.25) - 0.5);
      else if (m.tipo === 'bambu') s = 0.52 + 0.45 * l + 0.10 * (ru(u * 0.1, v * 1.5) - 0.5);
      else if (m.tipo === 'couro') s = 0.50 + 0.42 * l + 0.24 * (ru(u * 0.6 + ip, v * 0.6) - 0.5);
      else if (m.tipo === 'pedra') s = 0.46 + 0.46 * l + 0.36 * (ru(u * 0.4 + ip, v * 0.4) - 0.5);
      else if (m.tipo === 'escama') s = 0.46 + 0.36 * l + 0.24 * (((u + (Math.floor(v / 2.6) & 1) * 1.8) % 3.6 + 3.6) % 3.6 / 3.6 - 0.4) + (((v % 2.6) + 2.6) % 2.6 < 0.9 ? -0.1 : 0.04);
      else if (m.tipo === 'gema') s = 0.46 - 0.30 * (nx * -0.5 + ny * -0.7) * (d > R * 0.25 ? 1 : 0) + (gx * inc * -0.5 + gy * inc * -0.7 > 0.42 && d > R * 0.22 ? 0.62 : 0) + 0.12 * (d / R); // luz atravessa: fundo claro, brilho em cima
      else if (m.tipo === 'chapado') s = 0.62;
      else s = 0.54 + 0.42 * l + (m.tipo === 'osso' ? 0.14 * (ru(u * 0.12, v) - 0.5) : 0.08 * (ru(u * 0.5, v * 0.5) - 0.5));
      const p = y * w + x; mat[p] = m; P[p] = ip; T[p] = 1 + Math.min(6, Math.max(0, Math.floor((s + (pt.tom || 0)) * 7)));
    }
  });
  const im = new ImageData(w, h), V4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = y * w + x; let c = null;
    if (mat[p]) { const v = V4.map(([a, b]) => p + a + b * w).filter((k) => P[k] === P[p]).map((k) => T[k]); // ponto solto vira o tom dos vizinhos
      c = mat[p].r[v.length > 2 && !v.includes(T[p]) ? v.sort()[v.length >> 1] : T[p]]; }
    else for (const [a, b] of V4) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= w || Y >= h || !mat[Y * w + X]) continue; const t = mat[Y * w + X].r; c = mistura(t[0], t[2], a > 0 || b > 0 ? 0.35 : 0.05); }
    if (c) im.data.set([c[0], c[1], c[2], 255], p * 4);
  }
  return im;
}

// pincel dos efeitos: um ponto da grade por vez, em pixels lógicos da arma
export function pincel(ctx, q, dx) {
  const P = (x, y, cor, a = 1, tam = 1) => { const [X, Y] = q.em(x, y), k = Math.max(1, Math.round(tam * q.escala / D)); ctx.globalAlpha = Math.max(0, Math.min(1, a)); ctx.fillStyle = cor; const u = Math.floor(X - (k - 1) / 2), v = Math.floor(Y - (k - 1) / 2); if (u >= 0 && u + k <= q.w) ctx.fillRect(dx + u, v, k, k); };
  P.risco = (pts, cor, a = 1) => { for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * q.escala)); const vistos = new Set(); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n, e = q.em(x, y).map(Math.floor).join(); if (!vistos.has(e)) { vistos.add(e); P(x, y, cor, typeof a === 'function' ? a((i - 1 + k / n) / (pts.length - 1)) : a); } } } };
  P.raio = (pts, cor, a) => { for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P.risco(pts.map(([x, y]) => [x + i / D, y + j / D]), '#5f82dc', a); P.risco(pts, cor, a); }; // contorno azul: aparece no fundo claro
  P.brilho = (x, y, cor, a) => { P(x, y, '#ffffff', a); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P(x + i * 0.7, y + j * 0.7, cor, a * 0.8); }; // estrelinha
  return P;
}
