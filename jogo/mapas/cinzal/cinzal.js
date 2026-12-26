// Cinzal, a cidade de basalto sobre a lava. Devolve o mesmo que a capital: docs/CONTRATOS.md, "Módulos da M1".
import * as P from './planta.js';
import * as Tex from './texturas.js';
import { grama } from '../capital/texturas.js';
import { criarPredios, C, mist, vezes, ROCHA, PEDRA, METAL, LISO, BRASA } from './predios.js';
import { criarPortal } from '../portal.js';
import { criarPlaca } from '../placa.js';

export async function criarCinzal(THREE) {
  const grupo = new THREE.Group(), tempo = { value: 0 }, rnd = P.sorteio(77), A = criarPredios(THREE);
  grupo.name = 'cinzal';
  const { em, local, forma, matriz, bloco, caixa, vara, tubo, bola, bolinha, chapa, deitada, geometria, corrente, lanterna, cano, engrenagem, pe } = A, S = Math.PI;
  const lado4 = (x, z) => `${x < 40 ? 0 : 1}${z < 40 ? 0 : 1}`;
  const panoGeo = new THREE.PlaneGeometry(1, 1, 2, 5).translate(0, -0.5, 0), pano = (x, y, z, w, h, cor, marca) => forma(panoGeo, matriz(x, y, z, 0, w, h, 1), (a, b) => (b > -0.12 || b < -0.85 ? marca : cor), LISO, (a, b) => -b);
  const pilha = (x, y, z, e, n = 9) => { for (let k = 0; k < n; k++) { const a = k * 2.4, d = e * 0.5 * Math.sqrt(k / n), t = e * (0.3 - 0.12 * k / n) * (k % 5 === 3 ? 0.62 : 1); forma(bolinha, matriz(x + Math.sin(a) * d, y + e * 0.14 + (n - k) / n * e * 0.2, z + Math.cos(a) * d, a, t, t * 0.8, t), k % 5 === 3 ? C.brasaE : vezes(C.carvao, 0.9 + 0.5 * (k % 3) / 3), k % 5 === 3 ? BRASA : ROCHA); } };
  const lingote = (x, y, z, cor, ry = 0) => bloco(x, y, z, 0.62, 0.17, 0.26, cor, METAL, 0.05, 0.03, ry);
  const fogo = (x, y, z, e) => { for (let k = 0; k < 5; k++) { const a = k * 1.4, d = k ? 0.24 * e : 0, h = e * (k ? 0.7 : 1.2); forma(tubo(5, 0.02, false), matriz(x + Math.sin(a) * d, y, z + Math.cos(a) * d, a, 0.2 * e, h, 0.2 * e), (p, q) => mist(C.brasaC, C.brasa, q * 1.2), BRASA); } };

  // ---- Casas ---- vizinhas dividem a malha, de duas em duas
  const blocos = [];
  P.casas.forEach((q, k) => { let b = blocos.find((o) => o.n < 2 && Math.hypot(o.x - q.x, o.z - q.z) < 6.8); if (!b) blocos.push((b = { id: `alto:casa-${k}`, x: q.x, z: q.z, n: 0 })); b.n++; A.casa(q, k, b.id); });

  // ---- Muralha ----
  const dente = (x, y, z, ry = 0) => { caixa(x, y, z, 0.95, 0.62, 0.5, C.pedra[1], PEDRA, ry); caixa(x, y + 0.6, z, 1.02, 0.1, 0.58, C.ferro, METAL, ry); };
  function torre(id, x, z, w, d, h, ry, fogueira = false) {
    em(id, x, 0, z, ry, () => {
      bloco(0, -1, 0, w, h + 1, d, (a, b) => pe(b, C.pedra[3]), PEDRA, 0.12, 0.3); const W = w - 0.6, D = d - 0.6;
      for (const y of [h * 0.3, h * 0.68]) bloco(0, y, 0, w - 0.6 * y / h + 0.1, 0.3, d - 0.6 * y / h + 0.1, C.metal[3], METAL, 0.04); bloco(0, h - 0.05, 0, W + 0.45, 0.5, D + 0.45, C.pedraC, PEDRA, 0.1); forma(deitada, matriz(0, h + 0.46, 0, 0, W, 1, D), C.pedraE, ROCHA);
      for (const s of [-1, 1]) { const n = Math.max(2, Math.round(W / 1.6)), m = Math.max(2, Math.round(D / 1.6)); for (let i = 0; i < n; i++) dente(-W / 2 + (i + 0.5) * W / n, h + 0.45, s * D / 2); for (let i = 1; i < m - 1; i++) dente(s * W / 2, h + 0.45, -D / 2 + (i + 0.5) * D / m, S / 2); }
      for (const g of [0, S]) local(0, 0, 0, g, () => { A.janela(0, h * 0.5, d / 2 - 0.15, 0.6, 0.9); }); // seteira com brasa por dentro
      if (fogueira) { bloco(0, h + 0.45, 0, 1.5, 0.5, 1.5, C.ferro, METAL, 0.08); forma(tubo(8, 1.35, false), matriz(0, h + 0.95, 0, 0.39, 0.7, 0.5, 0.7), C.metal[3], METAL); caixa(0, h + 1.32, 0, 1.15, 0.08, 1.15, C.brasa, BRASA); fogo(0, h + 1.35, 0, 1.05); }
    });
  }
  {
    const trecho = (id, x0, z0, x1, z1) => {
      const deitado = z0 === z1, l = deitado ? x1 - x0 : z1 - z0, n = Math.max(1, Math.round(l / 6.2)), giro = deitado ? (z0 === 7 ? S : 0) : x0 === 7 ? -S / 2 : S / 2;
      for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, y = 3.7 + (i % 2) * 0.3; em(id, x0 + (x1 - x0) * t, 0, z0 + (z1 - z0) * t, giro, () => { // frente = lado de fora
        const m = l / n; bloco(0, -4, 0, m + 0.02, y + 4, 1.9, (a, b) => pe(b, C.pedra[1]), PEDRA, 0.08); bloco(0, y - 0.5, 0, m + 0.03, 0.26, 2.16, C.pedraC, PEDRA, 0.06); for (const s of [-1, 1]) caixa(0, 1.5, s * 0.95, m, 0.3, 0.12, C.metal[3], METAL);
        const q = Math.round(m / 1.55); for (let j = 0; j < q; j++) dente(((j + 0.5) / q - 0.5) * m, y, 0.74); bloco(m / 2, -4, 0, 1, y + 4.2, 2.6, (a, b) => pe(b, C.pedra[3]), PEDRA, 0.1, 0.1); }); }
    };
    const { a, b } = P.MURO, fim = b - 2;
    for (const g of P.PORTOES) {
      const deitado = g.z === a || g.z === b, id = `alto:portao-${g.nome}`;
      if (deitado) { trecho(`alto:muro-${g.nome}-0`, a + 2, g.z, g.x - 6, g.z); trecho(`alto:muro-${g.nome}-1`, g.x + 6, g.z, fim, g.z); } else { trecho(`alto:muro-${g.nome}-0`, g.x, a + 2, g.x, g.z - 6); trecho(`alto:muro-${g.nome}-1`, g.x, g.z + 6, g.x, fim); }
      for (const s of [-1, 1]) torre(id, g.x + (deitado ? s * 4.5 : 0), g.z + (deitado ? 0 : s * 4.5), 3.7, 4.2, 5.6, g.r);
      em(id, g.x, 0, g.z, g.r, () => { // verga de aço, grade erguida e engrenagem
        if (!deitado) caixa(0, 5.5, -1.25, 0.22, 1.1, 0.55, C.ferro, METAL); // sustenta o braço da placa
        bloco(0, 4.2, 0, 6, 1.2, 2.3, C.pedra[0], PEDRA, 0.08); bloco(0, 5.35, 0, 6.3, 0.3, 2.6, C.ferro, METAL, 0.06); bloco(0, 4.05, 0, 5.6, 0.2, 2.4, C.metal[3], METAL, 0.04); for (let k = 0; k < 8; k++) { caixa(-2.1 + k * 0.6, 3.5, 0, 0.13, 0.62, 0.13, C.ferroE, METAL); forma(tubo(4, 1, false), matriz(-2.1 + k * 0.6, 3.5, 0, S / 4, 0.1, -0.24, 0.1), C.aco, METAL); }
        for (const f of [0, S]) local(0, 0, 0, f, () => { engrenagem(0, 4.8, 1.16, 0.62, C.metal[1], 0.3); forma(tubo(8), matriz(0, 4.8, 1.3, 0, 0.26, 0.16, 0.26, S / 2), C.brasa, BRASA); for (const s of [-1, 1]) corrente([s * 0.7, 4.75, 1.24], [s * 2.6, 5.1, 1.24], 0.25, 0.1); });
        for (const s of [-1, 1]) local(s * 2.45, 0, 1, s * 1.2, () => { bloco(-s * 1.05, 0, 0, 2.1, 3.6, 0.2, C.metal[0], METAL, 0.03); for (const h of [0.5, 1.7, 2.9]) caixa(-s * 1.05, h, 0, 2.14, 0.22, 0.28, C.ferro, METAL); });
      });
    }
    for (const x of [a, b]) for (const z of [a, b]) torre(`alto:torre-${x}-${z}`, x, z, 5, 5, 5.6, 0, true);
    for (const s of P.CANAIS) { const [x] = s.reduce((m, q) => (Math.abs(q[1] - 73) < Math.abs(m[1] - 73) ? q : m)); em('alto:muro-Portão Sul-' + (x < 31 ? 0 : 1), x, 0, 73, 0, () => { for (const f of [0, S]) local(0, 0, 0, f, () => { bloco(0, -3, 0.85, 5.2, 4.6, 0.5, C.pedraC, PEDRA, 0.1); caixa(0, -2.6, 1.02, 3.5, 3.5, 0.12, C.escuro, LISO); for (let k = 0; k < 6; k++) caixa(-1.4 + k * 0.56, -2.6, 1.12, 0.14, 3.5, 0.1, C.ferro, METAL); }); }); } // a lava sai por baixo do muro, atrás da grade
  }

  // ---- Lava: canais, cascatas, crateras e tudo o que corre ----
  const lv = { pos: [], uv: [], vel: [], ind: [] };
  const fita = (pts, vel) => { let s = 0; pts.forEach(([a, b], i) => { if (i) s += Math.hypot(...a.map((q, k) => q - pts[i - 1][0][k])); const k = lv.pos.length / 3, w = Math.hypot(...a.map((q, j) => q - b[j])) / 2; lv.pos.push(...a, ...b); lv.uv.push(-w, s, w, s); lv.vel.push(vel, vel); if (i) lv.ind.push(k - 2, k, k - 1, k - 1, k, k + 1); }); };
  const normais = P.CANAIS.map((s) => s.map((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }));
  P.CANAIS.forEach((s, c) => {
    const lado = (i, o, y) => [s[i][0] + normais[c][i][0] * o, y, s[i][1] + normais[c][i][1] * o];
    fita(s.map((_, i) => [lado(i, -2, P.LAVA), lado(i, 2, P.LAVA)]), 0);
    const V = (a) => new THREE.Vector3(...a), faixa = (id, pts, cor, rumo) => { const n = V(pts[1]).sub(V(pts[0])).cross(V(pts[2]).sub(V(pts[0]))); if (n.dot(V(rumo)) < 0) pts.reverse(); A.usar(id, -9); forma(geometria(pts.flat(), [0, 1, 2, 0, 2, 3]), matriz(0, 0, 0), cor, PEDRA); };
    for (let i = 0; i < s.length - 1; i++) {
      const [x, z] = s[i], den = z < 74, id = `baixo:${lado4(x, z)}`;
      for (const q of [-1, 1]) {
        const meio = [(s[i][0] + s[i + 1][0]) / 2 + normais[c][i][0] * q * 2.1, (s[i][1] + s[i + 1][1]) / 2 + normais[c][i][1] * q * 2.1], vao = P.PONTES.some((p) => Math.abs(P.naPonte(p, ...meio)[1]) < 2.35 && Math.abs(P.naPonte(p, ...meio)[0]) < 4);
        const perfil = den ? [[3.8, 0.05], [2.5, 0.05], [2.5, 0.45], [1.75, 0.45], [1.75, -1.4]] : [[3.9, 0.03], [2.4, 0.16], [1.75, -0.1], [1.7, -1.4]], cores = den ? [C.pedra[5], C.pedraE, C.pedraC, C.pedraE] : [C.pedraE, C.pe, C.pe];
        for (let k = 0; k < perfil.length - 1; k++) { if (den && vao && k === 1) continue; const [a, b] = [perfil[k], perfil[k + 1]], ya = den && vao && k === 2 ? 0.05 : a[1], yb = den && vao && k === 2 ? 0.05 : b[1], v = [lado(i, q * a[0], ya), lado(i + 1, q * a[0], ya), lado(i + 1, q * b[0], yb), lado(i, q * b[0], yb)]; const fora = [normais[c][i][0] * q, 0, normais[c][i][1] * q]; faixa(id, v, cores[k], !den ? [-fora[0], 1, -fora[2]] : [[0, 1, 0], fora, [0, 1, 0], fora.map((g) => -g)][k]); }
        if (den && z > 13 && z < 71 && !vao) { // parapeito de ferro em cima da mureta
          const [a, b] = [lado(i, q * 2.12, 0), lado(i + 1, q * 2.12, 0)], giro = Math.atan2(-(b[2] - a[2]), b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[2] - a[2]), m = [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2];
          for (const y of [0.72, 1.0]) caixa(m[0], y, m[1], l + 0.06, 0.09, 0.09, C.ferro, METAL, giro); if (i % 2 === 0) { caixa(a[0], 0.4, a[2], 0.17, 0.8, 0.17, C.metal[3], METAL, giro); if (i % 6 === 0) lanterna(a[0], 1.24, a[2], 0.85); }
        }
      }
    }
  });

  // ---- Pontes de metal: grade por onde se vê a lava, vigas, guarda e correntes ----
  P.PONTES.forEach((p, n) => em(`baixo:${lado4(p.x, p.z)}`, p.x, 0, p.z, Math.atan2(-p.nz, p.nx), () => { // x local = ao longo
    const y = (u) => P.arco(p, u) + 0.03, m = 20;
    for (let k = 0; k < m; k++) { const u = (k + 0.5) / m * 2 * p.l - p.l; caixa(u, y(u) - 0.1, 0, 2 * p.l / m * 0.74, 0.1, 2 * p.w, k % 5 === 2 ? C.metal[3] : C.aco, METAL, 0, 0, -u * 0.054); }
    for (const v of [-2.05, -0.7, 0.7, 2.05]) for (let k = 0; k < 6; k++) { const a = (k / 6 * 2 - 1) * p.l, b = ((k + 1) / 6 * 2 - 1) * p.l; vara([a, y(a) - 0.16, v], [b, y(b) - 0.16, v], Math.abs(v) > 1 ? 0.17 : 0.1, C.ferro, METAL, 4); }
    for (const v of [-2.05, 2.05]) for (let k = 0; k <= 4; k++) { const u = (k / 4 * 2 - 1) * (p.l - 0.15), fim = k === 0 || k === 4; if (fim) { bloco(u, 0, v, 0.62, 1.5, 0.62, C.pedra[0], PEDRA, 0.06, 0.04); lanterna(u, 1.6, v, 1.15); } else caixa(u, y(u) - 0.1, v, 0.15, 1.02, 0.15, C.metal[3], METAL);
      if (k < 4) { const b = ((k + 1) / 4 * 2 - 1) * (p.l - 0.15), e = (q) => (Math.abs(q) > 4 ? 1.1 : y(q) + 0.85); if (n % 2) corrente([u, e(u), v], [b, e(b), v], 0.22, 0.11); else { vara([u, e(u), v], [b, e(b), v], 0.06, C.ferro, METAL, 4); vara([u, e(u) - 0.4, v], [b, e(b) - 0.4, v], 0.045, C.ferro, METAL, 4); } } }
  }));

  // ---- Paredão de colunas, de onde cai a lava ----
  const hexa = (x, y, z, r, h, tom, giro = 0) => { forma(tubo(6, 0.94, true), matriz(x, y, z, giro, r, h, r), (a, b) => mist(vezes(tom, 0.62), tom, b), ROCHA); };
  {
    const Q = P.PAREDAO, bocas = P.CANAIS.map((s) => s[0][0]);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 17; i++) {
      const x = Q.x0 + 0.8 + i * 1.6 + (j % 2) * 0.8, z = 8.9 + j * 1.45, boca = Math.min(...bocas.map((b) => Math.abs(b - x))); if (x > Q.x1) continue; if (j === 2 && boca < 1.9) continue;
      hexa(x, -0.3, z, 0.98, (boca < 1.9 ? (j ? 6 : 7) : 9.4 - j * 1.9 - Math.abs(i - 8) * 0.12 + rnd() * 1.6) + 0.3, C.rocha[1].map((v, k) => mist(C.rocha[0], C.rocha[1], 0.35 + rnd() * 0.1 + j * 0.15)[k]), rnd() * 0.2);
    }
    P.CANAIS.forEach((s) => { const x = s[0][0], w = 1.35, pts = [[8.4, 6.95], [10, 6.8], [11.4, 6.6], [12, 6.1], [12.35, 4.8], [12.55, 2.8], [12.65, 0.8], [12.75, P.LAVA + 0.02]]; fita(pts.map(([z, y], i) => { const l = w * (0.85 + 0.08 * i); return [[x - l, y, z], [x + l, y, z]]; }), 1); em('alto:paredao', x, 0, 0, 0, () => { for (let k = 0; k < 9; k++) forma(bolinha, matriz((k - 4) * 0.36, P.LAVA - 0.02, 12.95 + 0.2 * Math.cos(k * 2), k, 0.42, 0.14 + 0.06 * (k % 3), 0.34), C.brasa, BRASA); for (const q of [-1, 1]) for (let k = 0; k < 3; k++) hexa(q * (2.35 + k * 0.25), -1.6, 12.2 + k * 0.7, 0.75 - k * 0.12, 5.6 - k * 1.7, C.rocha[1], k); }); });
  }

  // ---- Largo: trilhos de metal embutidos no chão, em dois contornos tortos ----
  for (const e of [0.95, 0.62]) P.LARGO.forEach((a, i) => { const b = P.LARGO[(i + 1) % 6], f = (q, k) => P.LARGO.reduce((m, r) => m + r[k], 0) / 6 * (1 - e) + q[k] * e, x0 = f(a, 0), z0 = f(a, 1), x1 = f(b, 0), z1 = f(b, 1); A.usar('baixo:11', -9); caixa((x0 + x1) / 2, -0.03, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0) + 0.2, 0.09, 0.3, C.metal[3], METAL, Math.atan2(-(z1 - z0), x1 - x0)); forma(tubo(6), matriz(x0, -0.03, z0, 0, 0.36, 0.11, 0.36), C.ferro, METAL); });

  // ---- Braseiro do largo ----
  { const { x, z } = P.BRASEIRO; em('alto:braseiro', x, 0, z, S / 4, () => {
    bloco(0, 0, 0, 3.4, 0.4, 3.4, C.pedraC, PEDRA, 0.08); bloco(0, 0.4, 0, 2.6, 0.5, 2.6, C.pedra[1], PEDRA, 0.08); bloco(0, 0.9, 0, 2.1, 0.55, 2.1, C.metal[3], METAL, 0.08, -0.12); caixa(0, 1.38, 0, 1.95, 0.1, 1.95, C.brasa, BRASA); pilha(0, 1.4, 0, 1.5, 12); fogo(0, 1.55, 0, 1.15);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { bloco(a * 1.42, 0.3, b * 1.42, 0.44, 2.7, 0.44, C.pedra[3], PEDRA, 0.05, 0.05); bloco(a * 1.42, 3, b * 1.42, 0.56, 0.16, 0.56, C.ferro, METAL, 0.04); forma(bolinha, matriz(a * 1.42, 3.28, b * 1.42, 0, 0.15), C.brasaC, BRASA); }
    for (const [a, b, c, d] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) corrente([a * 1.42, 2.85, b * 1.42], [c * 1.42, 2.85, d * 1.42], 0.65, 0.13);
  }); }

  // ---- Grande Forja ----
  {
    const { x, z, w, d } = P.FORJA, id = 'alto:forja', it = { x, z, r: 0 };
    em(id, x, 0, z, 0, () => {
      const h = 4.4; bloco(0, -0.3, 0, w, h + 0.3, d, (a, b) => pe(b, C.pedra[1]), PEDRA, 0.12, 0.16); bloco(0, -0.3, 0, w + 0.4, 1, d + 0.4, C.pedraE, PEDRA, 0.12); bloco(0, h - 0.1, 0, w + 0.2, 0.4, d + 0.2, C.pedraC, PEDRA, 0.08); forma(deitada, matriz(0, h + 0.32, 0, 0, w - 0.4, 1, d - 0.4), C.ferro, METAL);
      A.abobada(0, h + 0.3, 0.4, 3.1, 2.3, d - 1.4, C.metal[1]); for (let k = 0; k < 3; k++) for (const s of [-1, 1]) caixa(s * 1.7, h + 2.15, -2.2 + k * 2.4, 0.9, 0.1, 1.3, C.brasa, BRASA, 0, 0, -s * 0.52);
      for (const s of [-1, 1]) { const cx = s * (w / 2 - 1.55), cz = -d / 2 + 1.9; forma(tubo(12, 0.62, false), matriz(cx, h + 0.2, cz, 0, 1.35, 6.2, 1.35), (a, b) => mist(C.pedra[2], C.pedraE, b), PEDRA); for (const t of [0.12, 0.42, 0.72]) { const r = 1.35 * (1 - 0.38 * t) + 0.07; forma(tubo(12, 0.98, true), matriz(cx, h + 0.2 + 6.2 * t, cz, 0, r, 0.3, r), C.ferrugem, METAL); } forma(tubo(12, 1.08, false), matriz(cx, h + 6.1, cz, 0, 0.9, 0.42, 0.9), C.ferro, METAL); forma(tubo(12, 1, true), matriz(cx, h + 6.28, cz, 0, 0.78, 0.05, 0.78), C.brasaE, BRASA); forma(tubo(12, 1, true), matriz(cx, h + 6.32, cz, 0, 0.5, 0.03, 0.5), C.brasa, BRASA); A.solta(it, cx, h + 6.8, cz, 2);
        cano([[cx, h + 1.2, cz + 1], [cx, h + 1.2, cz + 4.4], [cx, h - 0.6, cz + 4.4]], 0.3, C.metal[3]); bloco(cx, h + 0.3, 1.2, 1.7, 0.9, 1.7, C.metal[0], METAL, 0.06); for (let k = 0; k < 4; k++) caixa(cx, h + 1.18, 0.6 + k * 0.4, 1.4, 0.06, 0.16, C.escuro, LISO);
        local(0, 0, 0, s * S / 2, () => { for (const q of [-2.6, 0, 2.6]) A.janela(q, 2.2, w / 2 - 0.1, 1.1, 1.1); }); }
      local(0, 0, d / 2, 0, () => { // boca do forno, engrenagens e guindaste
        bloco(0, 0, 0.1, 5.2, 4.3, 0.7, C.pedra[5], PEDRA, 0.1, 0.05); forma(A.vao(3.7, 3.5), matriz(0, 0, 0.48), (a, b) => mist(C.brasaC, C.brasaE, b / 3.4), BRASA); forma(A.moldura(3.7, 3.5, 0.42, 0.22), matriz(0, 0, 0.46), C.metal[3], METAL); for (let k = 0; k < 6; k++) caixa(-1.45 + k * 0.58, 1.9, 0.6, 0.12, 1.4 + 0.12 * (k > 1 && k < 4), 0.1, C.ferroE, METAL); caixa(0, 1.8, 0.6, 3.6, 0.16, 0.14, C.ferroE, METAL); pilha(0, 0, 0.75, 1.5, 11);
        engrenagem(-3.7, 2.7, 0.05, 1.05, C.metal[1]); engrenagem(-4.6, 1.3, 0.05, 0.62, C.latao, 0.3); A.porta(3.9, 0, 1.2, 2.1); lanterna(2.9, 2.4, 0.4, 1.1); lanterna(4.9, 2.4, 0.4, 1.1);
        for (const q of [-0.25, 0.25]) caixa(-2.4 + q, 4.55, 1.2, 0.18, 0.4, 4.6, C.ferro, METAL); vara([-2.4, 3.1, 0.2], [-2.4, 4.6, 2.2], 0.1, C.ferro, METAL, 5); corrente([-2.4, 4.6, 3.1], [-2.4, 2.5, 3.1], 0, 0.15); forma(tubo(10, 1.25, false), matriz(-2.4, 1.65, 3.1, 0, 0.5, 0.75, 0.5), C.metal[3], METAL); forma(tubo(10, 1, true), matriz(-2.4, 2.3, 3.1, 0, 0.54, 0.04, 0.54), C.brasaC, BRASA);
      });
    });
  }

  // ---- Altar da Montanha ----
  { const { x, z, l } = P.ALTAR; em('alto:altar', x, 0, z, 0, () => {
    [[l, 1], [l * 0.72, 1], [l * 0.46, 1]].forEach(([w, h], k) => { bloco(0, k * 0.98 - 0.1, 0, w, h + 0.1, w, C.pedra[[3, 1, 0][k]], PEDRA, 0.08, 0.05); for (const g of [0, 1, 2, 3]) local(0, 0, 0, g * S / 2, () => { const n = 7 - 2 * k; for (let i = 0; i < n; i++) if (g || Math.abs(i - (n - 1) / 2) > 0.6) caixa((i - (n - 1) / 2) * w / n, k * 0.98 + 0.36, w / 2 - 0.02, 0.5, 0.3, 0.05, i % 2 ? C.brasaE : C.escuro, i % 2 ? BRASA : LISO); }); });
    for (let i = 0; i < 9; i++) bloco(0, -0.1, l / 2 + 0.55 - i * 0.36, 2.2, 0.1 + 0.33 * (i + 1), 0.38, i % 2 ? C.pedraC : C.pedra[5], PEDRA, 0.03); // escada
    for (const a of [-1, 1]) for (const b of [-1, 1]) { forma(tubo(4, 0.5, false), matriz(a * 3.7, 0.9, b * 3.7, S / 4, 0.62, 4.2, 0.62), C.rocha[0], ROCHA); forma(tubo(4, 0.05, false), matriz(a * 3.7, 5.1, b * 3.7, S / 4, 0.31, 0.6, 0.31), C.brasa, BRASA); corrente([a * 3.6, 4.3, b * 3.6], [a * 0.9, 4.6, b * 0.9], 0.5, 0.13); }
    bloco(0, 2.9, 0, 2, 0.5, 2, C.metal[3], METAL, 0.07); forma(tubo(6, 0.55, false), matriz(0, 3.4, 0, 0, 0.75, 1.5, 0.75), C.brasa, BRASA); forma(tubo(6, 0.02, false), matriz(0, 4.9, 0, 0, 0.41, 0.8, 0.41), C.brasaC, BRASA); for (let k = 0; k < 6; k++) { const a = k * 1.047; caixa(Math.sin(a) * 0.72, 3.4, Math.cos(a) * 0.72, 0.13, 1.7, 0.13, C.ferroE, METAL, a); } forma(tubo(6), matriz(0, 5, 0, 0, 0.62, 0.12, 0.62), C.ferroE, METAL);
  }); }

  // ---- Quartel ----
  { const { x, z, w, d } = P.QUARTEL; em('alto:quartel', x, 0, z, 0, () => {
    const h = 4; bloco(0, -0.3, 0, w - 0.6, h + 0.3, d - 0.6, (a, b) => pe(b, C.pedra[0]), PEDRA, 0.1, 0.1); bloco(0, h - 0.1, 0, w - 0.3, 0.4, d - 0.3, C.pedraC, PEDRA, 0.07); forma(deitada, matriz(0, h + 0.32, 0, 0, w - 1, 1, d - 1), C.pedraE, ROCHA); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { dente((k - 1) * 1.6, h + 0.28, s * (d / 2 - 0.4)); dente(s * (w / 2 - 0.4), h + 0.28, (k - 1) * 1.7, S / 2); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { bloco(a * (w / 2 - 0.85), -0.2, b * (d / 2 - 0.85), 1.7, h + 1.9, 1.7, (p, q) => pe(q, C.pedra[3]), PEDRA, 0.1, 0.12); bloco(a * (w / 2 - 0.85), h + 1.6, b * (d / 2 - 0.85), 1.8, 0.3, 1.8, C.ferro, METAL, 0.05); forma(tubo(4, 0.05, false), matriz(a * (w / 2 - 0.85), h + 1.88, b * (d / 2 - 0.85), S / 4, 1.15, 1.3, 1.15), C.metal[3], METAL); }
    A.porta(0, d / 2 - 0.32, 1.7, 2.5); for (const s of [-1, 1]) { lanterna(s * 1.35, 2.1, d / 2 - 0.05, 1.1); A.janela(s * 1.5, 3.1, d / 2 - 0.38, 0.5, 0.5); local(0, 0, 0, s * S / 2, () => { for (const q of [-1, 1]) A.janela(q * 1.2, 2, w / 2 - 0.36); }); }
    bloco(0, h + 0.3, 0, 2.6, 0.9, 2.6, C.metal[0], METAL, 0.08, 0.1); engrenagem(0, 3.4, d / 2 - 0.36, 0.66, C.metal[1]);
  }); }

  // ---- Bancas do Mercado do Carvão ----
  P.BANCAS.forEach((b, i) => em(`alto:mercado-${b.x < 42 ? 0 : 1}`, b.x, 0, b.z, b.r, () => {
    bloco(0, 0, 0, 2.7, 0.84, 1.05, C.metal[(i + 1) % 5], METAL, 0.05); caixa(0, 0.84, 0.03, 2.86, 0.1, 1.2, C.pedraC, PEDRA); for (const s of [-1.36, 1.36]) { vara([s, 0, 0.75], [s, 2.6, 0.75], 0.07, C.ferro, METAL, 4); vara([s, 0, -0.7], [s, 2.95, -0.7], 0.07, C.ferro, METAL, 4); } A.agua(0, 2.72, 0.03, 3.1, 2.1, 0.17, [C.metal[3], C.metal[0], C.metal[1]][i % 3]); lanterna(-1.2, 2.1, 0.85, 0.9); lanterna(1.2, 2.1, 0.85, 0.9);
    if (b.tipo === 0) for (let k = 0; k < 3; k++) { caixa(-0.88 + k * 0.88, 0.94, 0, 0.76, 0.2, 0.86, C.ferro, METAL); pilha(-0.88 + k * 0.88, 1.02, 0, 0.62, 8); }
    else if (b.tipo === 1) for (let k = 0; k < 9; k++) lingote(-0.95 + (k % 3) * 0.92 + (k > 5 ? 0.2 : 0), 0.94 + Math.floor(k / 3) * 0.17, k > 5 ? 0 : -0.2 + (Math.floor(k / 3) % 2) * 0.1, [C.latao, C.aco, C.ferrugem][k % 3]);
    else if (b.tipo === 2) for (let k = 0; k < 5; k++) { vara([-1.1 + k * 0.52, 0.99, 0.42], [-1.1 + k * 0.52, 0.99, -0.2], 0.05, C.madeira, LISO, 5); bloco(-1.1 + k * 0.52, 0.93, -0.3, 0.36, 0.2, 0.22, k % 2 ? C.aco : C.ferro, METAL, 0.04); }
    else if (b.tipo === 3) for (let k = 0; k < 5; k++) lanterna(-1.1 + k * 0.55, 1.02, k % 2 ? 0.2 : -0.1, 0.95 + (k % 3) * 0.2);
    else for (let k = 0; k < 6; k++) A.jarro(-1.1 + k * 0.44, 0.94, k % 2 ? 0.2 : -0.12, 0.55 + (k % 3) * 0.1, [C.agua, C.pedraC, C.ferrugem][k % 3]);
  }));

  // ---- Miudezas ----
  const colunas = (r, e, n, t = 0.5) => { for (let k = 0; k < n; k++) { const a = r + k * 2.4, d = k ? e * (0.62 + 0.22 * (k % 3)) : 0; hexa(Math.sin(a) * d, -0.25, Math.cos(a) * d, e * 0.42, e * (k ? 0.5 + 0.75 * ((k * 7) % 5) / 5 : 1.7) + 0.25, mist(C.rocha[0], C.rocha[1], t + 0.1 * (k % 4)), a); } };
  const pedras = Array.from({ length: 4 }, (_, k) => { const r = P.sorteio(40 + k), g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, f = new Map(); for (let i = 0; i < p.count; i++) { const c = [p.getX(i), p.getY(i), p.getZ(i)], q = c.map((v) => v.toFixed(2)).join(); if (!f.has(q)) f.set(q, 0.7 + 0.45 * r()); p.setXYZ(i, c[0] * f.get(q), Math.min(0.75, c[1] * f.get(q)), c[2] * f.get(q)); } g.computeVertexNormals(); return g; });
  const rocha = (x, y, z, r, e, alto = 0.85) => forma(pedras[Math.floor(r * 10) % 4], matriz(x, y + e * alto * 0.22, z, r, e, e * alto, e * 0.9), (a, b) => mist(C.rocha[0], C.rocha[1], 0.4 + b * 0.6), ROCHA);
  for (const q of P.miudos) {
    const { x, z, r, v } = q, y = P.altura(x, z), id = `baixo:${lado4(x, z)}`;
    em(id, x, y, z, 0, () => {
      if (q.t === 'poste') { bloco(0, 0, 0, 0.5, 0.4, 0.5, C.pedraC, PEDRA, 0.05); caixa(0, 0.3, 0, 0.16, 2.5, 0.16, C.ferro, METAL); local(0, 0, 0, r, () => { caixa(0.34, 2.7, 0, 0.86, 0.12, 0.12, C.ferro, METAL); vara([0, 2.2, 0], [0.5, 2.7, 0], 0.04, C.ferro, METAL, 4); corrente([0.66, 2.7, 0], [0.66, 2.46, 0], 0, 0.06); lanterna(0.66, 2.06, 0, 1.1); }); }
      else if (q.t === 'barris') { const b = (X, Z, e, c) => { forma(A.torno([[0.29, 0], [0.36, 0.28], [0.36, 0.6], [0.29, 0.9], [0.29, 0.9], [0.27, 0.86], [0.27, 0.86], [0, 0.86]], 9), matriz(X, 0, Z, 0, e), c, METAL); for (const h of [0.2, 0.64]) forma(tubo(9, 1, false), matriz(X, h * e, Z, 0, 0.375 * e, 0.07 * e, 0.37 * e), C.ferroE, METAL); }; b(-0.12, 0, 1.05, C.metal[Math.floor(v * 50) % 5]); if (v > 0.4) b(0.42, 0.3, 0.7, C.ferrugem); }
      else if (q.t === 'caixas') { bloco(0, 0, 0, 0.76, 0.66, 0.76, C.madeira, METAL, 0.04, 0, r); bloco(0.05, 0.66, 0, 0.48, 0.42, 0.48, C.metal[2], METAL, 0.04, 0, r + 0.6); }
      else if (q.t === 'carvao') pilha(0, 0, 0, 0.95 + v * 0.3, 13);
      else if (q.t === 'lingotes') { bloco(0, 0, 0, 0.9, 0.12, 0.8, C.madeira, LISO, 0.03, 0, r); for (let k = 0; k < 7; k++) local(0, 0.12, 0, r, () => lingote((k % 2 ? 0.02 : -0.02), Math.floor(k / 3) * 0.17, (k % 3 - 1) * 0.27, [C.aco, C.latao, C.ferrugem][Math.floor(v * 30) % 3])); }
      else if (q.t === 'canos') for (let k = 0; k < 5; k++) forma(tubo(7), matriz(-0.26 + (k % 3) * 0.26 + (k > 2 ? 0.13 : 0), 0.13 + (k > 2 ? 0.22 : 0), -0.5, 0, 0.13, 1, 0.13, S / 2), k % 2 ? C.metal[3] : C.metal[0], METAL);
      else if (q.t === 'entulho') { rocha(0, 0, 0, r, 0.36 + v * 0.2); rocha(0.4, 0, 0.2, r + 1, 0.2); rocha(-0.2, 0, 0.4, r + 2, 0.16); }
      else if (q.t === 'tanque') { for (const a of [-0.32, 0.32]) for (const b of [-0.32, 0.32]) caixa(a, 0, b, 0.1, 0.8, 0.1, C.ferroE, METAL); forma(tubo(10, 1, false), matriz(0, 0.7, 0, 0, 0.55, 1.3, 0.55), C.metal[Math.floor(v * 50) % 5], METAL); forma(tubo(10, 0.15, false), matriz(0, 2, 0, 0, 0.62, 0.3, 0.62), C.ferro, METAL); for (const h of [0.85, 1.6]) forma(tubo(10, 1, false), matriz(0, h, 0, 0, 0.59, 0.12, 0.59), C.ferrugem, METAL); cano([[0.5, 1, 0], [0.75, 1, 0], [0.75, 0, 0]], 0.08); }
      else if (q.t === 'colunas') colunas(r, 0.8 + v * 0.55, 5);
      else if (q.t === 'rocha') { rocha(0, 0, 0, r, 0.55 + v * 0.7); rocha(0.7 + v * 0.3, 0, 0.3, r + 2, 0.28); }
      else if (q.t === 'banco') { for (const s of [-0.5, 0.5]) { const [a, b] = [s * Math.cos(r), -s * Math.sin(r)]; bloco(a, 0, b, 0.26, 0.4, 0.5, C.pedraE, PEDRA, 0.04, 0, r); } bloco(0, 0.4, 0, 1.5, 0.15, 0.62, C.metal[1], METAL, 0.04, 0, r); }
      else if (q.t === 'bigorna') { bloco(0, 0, 0, 0.55, 0.5, 0.55, C.madeira, LISO, 0.05); bloco(0, 0.5, 0, 0.36, 0.2, 0.3, C.ferro, METAL, 0.04); bloco(0.05, 0.68, 0, 0.85, 0.22, 0.34, C.aco, METAL, 0.05); caixa(0.08, 0.9, 0, 0.4, 0.06, 0.1, C.brasaC, BRASA); }
      else if (q.t === 'trilho') { bloco(0, 0.3, 0, 0.95, 0.6, 0.72, C.metal[3], METAL, 0.06, -0.08); pilha(0, 0.75, 0, 0.8, 9); for (const a of [-0.3, 0.3]) for (const b of [-0.36, 0.36]) forma(tubo(8), matriz(a, 0.17, b - 0.05, 0, 0.17, 0.1, 0.17, S / 2), C.ferroE, METAL); }
      else if (q.t === 'pira') { bloco(0, 0, 0, 0.7, 1.1, 0.7, C.pedra[3], PEDRA, 0.06, 0.08); forma(tubo(6, 1.5, false), matriz(0, 1.1, 0, 0, 0.32, 0.35, 0.32), C.metal[3], METAL); caixa(0, 1.38, 0, 0.6, 0.06, 0.6, C.brasa, BRASA); fogo(0, 1.4, 0, 0.75); }
      else if (q.t === 'estandarte') { bloco(0, 0, 0, 0.5, 0.35, 0.5, C.pedraC, PEDRA, 0.05); caixa(0, 0.2, 0, 0.12, 3.8, 0.12, C.ferro, METAL); vara([-0.55 * Math.cos(r), 3.75, 0.55 * Math.sin(r)], [0.55 * Math.cos(r), 3.75, -0.55 * Math.sin(r)], 0.04, C.ferro, METAL, 4); forma(tubo(4, 0.05, false), matriz(0, 4, 0, S / 4, 0.14, 0.4, 0.14), C.aco, METAL); }
    });
    if (q.t === 'estandarte') em(`flora:${lado4(x, z)}`, x, y, z, r, () => { pano(0, 3.7, 0.08, 0.95, 2.2, C.pano, C.panoE); forma(chapa, matriz(0, 2.65, 0.11, 0, 0.36, 0.36, 1, 0, S / 4), [1.25, 0.62, 0.22], LISO, () => 0.48); });
  }
  for (const { x, z, r } of P.GRELHAS) em(`baixo:${lado4(x, z)}`, x, P.altura(x, z), z, r, () => { forma(deitada, matriz(0, 0.03, 0, 0, 1.7, 1, 1), C.brasa, BRASA); for (const s of [-1, 1]) { caixa(0, 0, s * 0.5, 1.9, 0.07, 0.18, C.ferro, METAL); caixa(s * 0.88, 0, 0, 0.16, 0.07, 1, C.ferro, METAL); } for (let k = 0; k < 7; k++) caixa(-0.66 + k * 0.22, 0, 0, 0.11, 0.06, 1, C.metal[k % 3 ? 0 : 3], METAL); }); // respiro da lava no chão
  for (let i = 0; i < 900; i++) { // pedrinhas soltas
    const x = 0.5 + rnd() * 79, z = 0.5 + rnd() * 79, b = P.beiraDaRua(x, z); if (b < 0.15 || Math.abs(P.fora(x, z)) < 1.3 || P.distCanal(x, z) < 3.9 || P.ocup[Math.floor(z * 2) * 160 + Math.floor(x * 2)] === 1) continue;
    A.usar(`baixo:${lado4(x, z)}`, P.altura(x, z) - 1); forma(bolinha, matriz(x, P.altura(x, z), z, rnd() * 6, 0.08 + rnd() * 0.12, 0.08, 0.1 + rnd() * 0.06), mist(C.rocha[0], C.rocha[1], rnd()), LISO);
  }

  // ---- Além da borda ----
  const rumo = (q) => `longe:${q.z < 0 ? 'n' : q.z > 80 ? 's' : q.x < 0 ? 'o' : 'l'}`;
  for (const q of P.longe) em(rumo(q), q.x, P.altura(q.x, q.z), q.z, 0, () => { if (q.t === 'colunas') colunas(q.r, 1.7 + q.v * 1.6, 8, 0.35); else { rocha(0, 0, 0, q.r, 1 + q.v * 1.5); rocha(1.4, -0.1, 0.8, q.r + 1, 0.6); } });
  P.VULCOES.forEach((q, k) => {
    const y = Math.min(...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => P.altura(q.x + Math.sin(i * 0.785) * q.l, q.z + Math.cos(i * 0.785) * q.l))) - 0.3, r = P.sorteio(70 + k), n = 18, f = Array.from({ length: n + 1 }, () => 0.85 + r() * 0.3), perfil = [[1.12, -0.32], [0.82, 0.16], [0.58, 0.46], [0.42, 0.74], [0.3, 1], [0.22, 0.97], [0.15, 0.82]], pos = [], ind = []; f[n] = f[0];
    const em3 = (j, i) => { const a = i / n * 6.2832, d = perfil[j][0] * q.l * (1 + (f[i % n] - 1) * (j < 4 ? 1 : 0.4)); return [Math.sin(a) * d, perfil[j][1] * q.h, Math.cos(a) * d]; };
    for (let j = 0; j < perfil.length; j++) for (let i = 0; i <= n; i++) { pos.push(...em3(j, i)); if (j && i < n) { const a = (j - 1) * (n + 1) + i, b = j * (n + 1) + i; ind.push(a, a + 1, b, a + 1, b + 1, b); } }
    em(rumo(q), q.x, y, q.z, 0, () => forma(geometria(pos, ind).toNonIndexed(), matriz(0, 0, 0), (a, b) => mist(C.rocha[0], C.rocha[1], 0.1 + 0.6 * b / q.h), ROCHA));
    const c = [q.x, y + q.h * 0.86, q.z], R = q.l * 0.2; fita([[[c[0] - R, c[1], c[2] - R], [c[0] + R, c[1], c[2] - R]], [[c[0] - R, c[1], c[2] + R], [c[0] + R, c[1], c[2] + R]]], 0);
    for (const i0 of k % 2 ? [0, 5] : [1, 15, 10]) { const pts = []; for (let j = 4; j >= 0; j--) { const a = em3(j, i0), b = em3(j, i0 + 1), m = (t) => [0, 1, 2].map((s) => a[s] + (b[s] - a[s]) * t + (s === 1 ? 0.12 : 0) + [q.x, y, q.z][s] + (s !== 1 ? (a[s] + b[s]) * 0.012 : 0)), l = 0.5 - 0.09 * j; pts.push([m(0.5 - l * 0.6), m(0.5 + l * 0.6)]); } fita(pts, 0.25); }
    A.fumaca.push([q.x, y + q.h * 1.02, q.z, 3.4]);
  });

  // ---- Vira malha ----
  const obstrui = [], texParede = Tex.paredes(THREE), texLaje = Tex.lajes(THREE), texCinza = grama(THREE), texLava = Tex.lava(THREE);
  const perto = new Float32Array(161 * 161); for (let j = 0; j < 161; j++) for (let i = 0; i < 161; i++) perto[j * 161 + i] = P.distCanal(i / 2, j / 2) + (j < 24 ? 9 : 0);
  const FOGOS = [[P.BRASEIRO.x, 1.6, P.BRASEIRO.z, 5], [P.FORJA.x, 1.2, P.FORJA.z + 6.4, 6.5], [P.ALTAR.x, 4, P.ALTAR.z, 4.5], [50, 1, 14, 7], [63, 1, 14, 7]];
  const calor = (x, y, z, ny) => { // luz da lava em volta: forte perto, fraca no alto
    let k = 0; if (x >= 0 && z >= 0 && x <= 80 && z <= 80) k = Math.max(0, 1 - (perto[Math.round(z * 2) * 161 + Math.round(x * 2)] - 1.6) / 4.6) ** 2 * Math.max(0, 1 - Math.max(0, y) / 4.5) * (1 - 0.6 * Math.max(0, ny));
    for (const [a, b, c, r] of FOGOS) k += 0.8 * Math.max(0, 1 - Math.hypot(x - a, y - b, z - c) / r) ** 2; return Math.min(1, k);
  };
  const semOpaco = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'gl_FragColor = vec4(outgoingLight, diffuseColor.a);'); };
  const pintado = (s) => { // um canal da textura por material; a cor vem dos vértices
    s.vertexShader = 'attribute float tipo; attribute float calor; varying float vTipo; varying float vCalor;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vTipo = tipo; vCalor = calor;');
    s.fragmentShader = 'varying float vTipo; varying float vCalor;\n' + s.fragmentShader.replace('#include <map_fragment>', `vec4 q = texture2D(map, vMapUv); vec3 cru = vColor.rgb;
      if (vTipo < 0.5) diffuseColor.rgb *= 0.6 + 0.8 * q.r; else if (vTipo < 1.5) diffuseColor.rgb *= 0.5 + 0.95 * q.g; else if (vTipo < 2.5) diffuseColor.rgb *= mix(vec3(0.62 + 0.76 * q.b), vec3(1.05, 0.70, 0.52) * (0.6 + 0.5 * q.b), q.a * 0.75); else diffuseColor.rgb *= 0.8 + 0.4 * q.r;`)
      .replace('#include <emissivemap_fragment>', 'if (vTipo > 3.5) { diffuseColor.rgb = vec3(0.0); totalEmissiveRadiance = cru * (0.75 + 0.5 * q.r); } else totalEmissiveRadiance += vec3(1.0, 0.30, 0.07) * vCalor * 0.34;');
    semOpaco(s);
  };
  const aoVento = (s) => {
    s.uniforms.uTempo = tempo;
    s.vertexShader = 'uniform float uTempo;\nattribute float vento;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      transformed.xz += vento * 0.15 * vec2(sin(uTempo * 2.1 + position.x * 1.7 + position.z * 1.3 + position.y * 1.5), cos(uTempo * 1.6 + position.x + position.y));`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\n normal *= faceDirection;\n#endif');
  };
  const base = new THREE.MeshLambertMaterial({ map: texParede, vertexColors: true }), comVento = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  base.onBeforeCompile = pintado; comVento.onBeforeCompile = aoVento;
  for (const [id, a] of A.massas) {
    const t = id.split(':')[0], vento = t === 'flora', alto = t === 'alto', g = new THREE.BufferGeometry(); let mat = vento ? comVento : base;
    if (alto) { mat = base.clone(); mat.onBeforeCompile = pintado; } // o que tapa o jogador tem material só seu
    if (!vento) { a.calor = new Float32Array(a.pos.length / 3); for (let i = 0; i < a.calor.length; i++) a.calor[i] = calor(a.pos[i * 3], a.pos[i * 3 + 1], a.pos[i * 3 + 2], a.nor[i * 3 + 1]); }
    for (const [n, q, k] of [['position', 'pos', 3], ['normal', 'nor', 3], ['color', 'cor', 3], ...(vento ? [['vento', 'vento', 1]] : [['uv', 'uv', 2], ['tipo', 'tipo', 1], ['calor', 'calor', 1]])]) g.setAttribute(n, new THREE.Float32BufferAttribute(a[q], k));
    g.setIndex(a.ind);
    const m = new THREE.Mesh(g, mat); m.name = id; m.matrixAutoUpdate = false; m.castShadow = m.receiveShadow = !vento; grupo.add(m); if (alto) obstrui.push(m);
  }
  {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(lv.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(lv.uv, 2)); g.setAttribute('vel', new THREE.Float32BufferAttribute(lv.vel, 1)); g.setIndex(lv.ind);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: tempo, tLava: { value: texLava } }, vertexShader: 'attribute float vel; varying vec2 v; varying float w; void main() { v = uv; w = vel; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 v; varying float w; uniform float t; uniform sampler2D tLava;
        void main() { float y = v.y - t * (0.32 + 2.3 * w); vec2 e = vec2(1.0, 1.0 - 0.6 * w);
          float a = texture2D(tLava, vec2(v.x + 0.25 * sin(v.y * 0.4), y) * e / 9.0).r, b = texture2D(tLava, vec2(v.x * 1.1, y * 1.25 + 3.0) * e / 7.0).g, c = texture2D(tLava, vec2(v.x, y * 0.8) * e / 4.0).r;
          float q = smoothstep(0.38, 0.78, a) * 0.5 + b * b * 0.42 + (c - 0.5) * 0.5 + 0.08 + 0.22 * w + 0.14 * smoothstep(1.0, 1.8, abs(v.x)) * (1.0 - w);
          vec3 k = mix(vec3(0.15, 0.04, 0.03), vec3(0.66, 0.15, 0.04), smoothstep(0.10, 0.48, q)); k = mix(k, vec3(0.96, 0.42, 0.11), smoothstep(0.42, 0.95, q)); k = mix(k, vec3(1.0, 0.70, 0.32), smoothstep(0.95, 1.45, q));
          gl_FragColor = vec4(k, 1.0);\n#include <colorspace_fragment>\n}` }));
    m.name = 'lava'; m.matrixAutoUpdate = false; grupo.add(m);
  }

  // ---- Chão ----
  {
    const LADO = P.TAM + 2 * P.MARGEM, RES = 512, d = new Uint8Array(RES * RES * 4), k = LADO / RES, oc = new Float32Array(RES * RES), tmp = new Float32Array(RES * RES), raio = 4;
    for (let j = 0; j < RES; j++) for (let i = 0; i < RES; i++) { const x = (i + 0.5) * k - P.MARGEM, z = (j + 0.5) * k - P.MARGEM; if (x > 0 && z > 0 && x < 80 && z < 80) oc[j * RES + i] = P.ocup[Math.floor(z * 2) * 160 + Math.floor(x * 2)] === 1 || Math.abs(P.fora(x, z)) < 1.1 ? 1 : 0; }
    for (let p = 0; p < 2; p++) { // desfoque simples, duas vezes
      for (let j = 0; j < RES; j++) for (let i = raio; i < RES - raio; i++) { let s = 0; for (let q = -raio; q <= raio; q++) s += oc[j * RES + i + q]; tmp[j * RES + i] = s / (2 * raio + 1); }
      for (let j = raio; j < RES - raio; j++) for (let i = 0; i < RES; i++) { let s = 0; for (let q = -raio; q <= raio; q++) s += tmp[(j + q) * RES + i]; oc[j * RES + i] = s / (2 * raio + 1); }
    }
    for (let j = 0; j < RES; j++) for (let i = 0; i < RES; i++) { // R beira da rua, G prédio perto, B calor da lava, A mancha larga
      const x = (i + 0.5) * k - P.MARGEM, z = (j + 0.5) * k - P.MARGEM, n = (j * RES + i) * 4; let q = z > 10 ? P.distCanal(x, z) : 99; for (const [a, , c, r] of FOGOS.slice(0, 2)) q = Math.min(q, 1.6 + 5 * Math.hypot(x - a, z - c) / r);
      d[n] = 255 * Math.min(1, Math.max(0, 0.5 - P.beiraDaRua(x, z) / 4)); d[n + 1] = 255 * oc[j * RES + i]; d[n + 2] = 255 * Math.min(1, Math.max(0, 1 - (q - 2) / 5)); d[n + 3] = 255 * (0.6 * P.ruido(x / 7, z / 7) + 0.4 * P.ruido(x / 2.6, z / 2.6));
    }
    const mapa = new THREE.DataTexture(d, RES, RES); mapa.magFilter = mapa.minFilter = THREE.LinearFilter; mapa.needsUpdate = true;
    const n = LADO, pos = [], ind = [], g = new THREE.BufferGeometry();
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) pos.push(i - P.MARGEM, P.relevo(i - P.MARGEM, j - P.MARGEM), j - P.MARGEM);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1; ind.push(a, c, b, b, c, c + 1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals();
    const mat = new THREE.MeshLambertMaterial();
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { tLaje: { value: texLaje }, tCinza: { value: texCinza }, tLava: { value: texLava }, tMapa: { value: mapa }, uTempo: tempo });
      s.vertexShader = 'varying vec2 vChao;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vChao = position.xz;');
      s.fragmentShader = 'varying vec2 vChao;\nuniform float uTempo;\nuniform sampler2D tLaje, tCinza, tLava, tMapa;\n' + s.fragmentShader.replace('#include <map_fragment>', `
        vec4 mk = texture2D(tMapa, (vChao + ${P.MARGEM.toFixed(1)}) / ${LADO.toFixed(1)});
        vec4 laje = texture2D(tLaje, mat2(0.921, 0.389, -0.389, 0.921) * vChao / ${Tex.LADO_LAJE.toFixed(1)});
        float g1 = texture2D(tCinza, vChao / 6.0).a, g2 = texture2D(tCinza, vec2(vChao.y - vChao.x * 0.6, vChao.x + vChao.y * 0.6) / 15.0).a;
        float beira = (0.5 - mk.r) * 4.0 + (mk.a - 0.5) * 0.4, longe = smoothstep(33.5, 42.0, max(abs(vChao.x - 40.0), abs(vChao.y - 40.0)));
        vec3 cinza = mix(vec3(0.138, 0.117, 0.107), vec3(0.232, 0.198, 0.176), smoothstep(0.25, 0.75, mk.a)) * (0.72 + 0.32 * g1 + 0.26 * g2);
        vec3 rua = laje.rgb * mix(vec3(0.95, 0.95, 0.98), vec3(1.04, 1.0, 0.96), smoothstep(0.3, 0.7, mk.a)) * (0.92 + 0.16 * g2);
        rua *= mix(vec3(1.0), vec3(0.74, 0.70, 0.68), smoothstep(-0.55, -0.42, beira) * smoothstep(-0.1, -0.25, beira));
        float naRua = smoothstep(0.08, -0.08, beira + (0.5 - laje.a) * 0.4) * (1.0 - smoothstep(0.5, 1.0, longe + (0.5 - laje.a) * 0.3)) * (1.0 - 0.8 * smoothstep(0.74, 0.92, mk.a + (g1 - 0.5) * 0.4));
        diffuseColor.rgb *= mix(cinza * mix(1.0, 1.28, smoothstep(0.2, -0.6, beira) * longe), rua, naRua) * (1.0 - 0.3 * smoothstep(0.1, 0.75, mk.g));
        float racha = smoothstep(0.80, 0.97, texture2D(tLava, vChao / 13.0).g) * smoothstep(0.56, 0.70, mk.a) * (1.0 - naRua) * smoothstep(0.6, 1.6, beira);`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1.0, 0.30, 0.07) * (mk.b * mk.b * 0.15 * (0.94 + 0.06 * sin(uTempo * 1.7 + vChao.x * 0.4)) + racha * (0.22 + 0.4 * longe));');
    };
    const m = new THREE.Mesh(g, mat); m.name = 'terreno'; m.receiveShadow = true; m.matrixAutoUpdate = false; grupo.add(m);
  }
  let chao; // malha só para o toque: inclui as pontes, não é desenhada
  {
    const n = P.TAM, pos = [], ind = [], g = new THREE.BufferGeometry();
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) pos.push(i, Math.max(P.altura(i, j), -0.2), j);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1; ind.push(a, c, b, b, c, c + 1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind);
    chao = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ visible: false })); chao.name = 'chao-toque'; grupo.add(chao);
  }

  // ---- Fumaça das chaminés e fagulhas da lava ----
  const pontos = (nome, p, q, vertice, cor) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(q, 2));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: tempo }, vertexShader: `attribute vec2 q; uniform float t; varying float a; void main() { ${vertice} }`, fragmentShader: `varying float a; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(${cor}, smoothstep(1.0, 0.1, r) * a);\n#include <colorspace_fragment>\n}` }));
    m.name = nome; m.renderOrder = 2.6; m.frustumCulled = false; grupo.add(m); };
  { const p = [], q = []; for (const [x, y, z, e] of A.fumaca) for (let i = 0; i < 5; i++) { p.push(x, y, z); q.push(i / 5 + rnd() * 0.1, e); }
    pontos('fumaca', p, q, 'float k = fract(q.x + t * 0.11); vec3 p = position + q.y * vec3(k * k * 1.1 + 0.15 * sin(k * 7.0 + q.x * 30.0), k * 2.3, -0.3 * k); vec4 m = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = (420.0 + 1300.0 * k) * q.y / -m.z; a = smoothstep(0.0, 0.18, k) * (1.0 - k) * 0.3;', '0.20, 0.185, 0.18'); }
  { const p = [], q = []; for (let i = 0; i < 110; i++) { const s = P.CANAIS[i % 2], [x, z] = s[2 + Math.floor(rnd() * (s.length * 0.72))]; p.push(x + (rnd() - 0.5) * 3, P.LAVA, z + (rnd() - 0.5) * 3); q.push(rnd(), 0.6 + rnd()); }
    pontos('fagulhas', p, q, 'float k = fract(q.x + t * 0.16 * q.y); vec3 p = position + vec3(0.6 * sin(k * 5.0 + q.x * 40.0), k * 3.6, 0.4 * cos(k * 4.0 + q.x * 20.0)); vec4 m = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = 150.0 * q.y / -m.z; a = sin(k * 3.1416) * (0.7 + 0.3 * sin(t * 9.0 + q.x * 50.0));', '1.0, 0.52, 0.14'); }

  // ---- Portais, placas e luz ----
  const luzes = P.portais.map((p) => { const l = criarPortal(THREE, p.x + 0.5, P.altura(p.x + 0.5, p.z + 0.5) + 0.06, p.z + 0.5); grupo.add(l.objeto); return l; });
  P.PORTOES.forEach((g, i) => { /* portões de lado: mais alto, para a torre não tapar a placa nem a placa tapar o guarda */ const m = criarPlaca(THREE, P.portais[i].para, g.x, P.altura(g.x, g.z) + (i % 2 ? 6.5 : 4.2), g.z, { r: g.r, meia: 1.4 }); grupo.add(m); obstrui.push(m); });
  grupo.add(new THREE.HemisphereLight(0xe6e2e4, 0xa88f82, 2.5));
  const sol = new THREE.DirectionalLight(0xffdcc0, 1.35);
  sol.position.set(40 - 42, 70, 40 + 34); sol.target.position.set(40, 0, 40); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.intensity = 0.66;
  Object.assign(sol.shadow.camera, { left: -52, right: 52, top: 48, bottom: -48, near: 5, far: 160 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.06;
  sol.shadow.autoUpdate = false; sol.shadow.needsUpdate = true; // a sombra é calculada uma vez só
  grupo.add(sol, sol.target);

  return {
    id: 'cinzal', nome: 'Cinzal', portais: P.portais.map(({ volta, ...p }) => ({ ...p, chega: { ...p.chega } })), grupo, tamanho: P.TAM, anda: P.anda, altura: P.altura, area: P.area, inicio: { ...P.inicio }, pontos: P.pontos.map((p) => ({ ...p })), chao, obstrui,
    atualizar(dt) { tempo.value = (tempo.value + dt) % 6283; for (const l of luzes) l.atualizar(dt); },
  };
}
