// Alvorada Branca, a cidade do gelo em volta do lago. Devolve o mesmo que a capital: docs/CONTRATOS.md, "Módulos da M1".
import * as P from './planta.js';
import * as Tex from './texturas.js';
import { grama } from '../capital/texturas.js';
import { criarPredios, C, lin, mist, vezes, NEVE, PEDRA, MADEIRA, LISO, LUZ } from './predios.js';
import { criarPortal } from '../portal.js';
import { criarPlaca } from '../placa.js';

export async function criarAlvorada(THREE) {
  const grupo = new THREE.Group(), tempo = { value: 0 }, rnd = P.sorteio(77), A = criarPredios(THREE);
  grupo.name = 'alvorada';
  const { em, local, forma, matriz, bloco, caixa, vara, tubo, bola, bolinha, chapa, geometria, pingentes, gelo, monte, fogo, lanterna, pe } = A, S = Math.PI;
  const lado4 = (x, z) => `${x < 40 ? 0 : 1}${z < 40 ? 0 : 1}`, neve = (a, b) => mist(C.neveS, C.neve, 0.4 + b);
  const panoGeo = new THREE.PlaneGeometry(1, 1, 2, 5).translate(0, -0.5, 0), pano = (x, y, z, w, h, cor, marca) => forma(panoGeo, matriz(x, y, z, 0, w, h, 1), (a, b) => (b > -0.12 || b < -0.85 ? marca : cor), LISO, (a, b) => -b);
  const ponta = geometria([0, 0, 0, 0, -0.5, 0, 1.3, -0.25, 0], [0, 1, 2], [0, 1, 0, 0, 1, 0, 0, 1, 0]);
  const peixe = (x, y, z, e, cor = C.peixe) => { forma(bolinha, matriz(x, y, z, 0, 0.09 * e, 0.26 * e, 0.05 * e), cor, LISO); forma(bolinha, matriz(x, y - 0.3 * e, z, 0, 0.1 * e, 0.09 * e, 0.03 * e), vezes(cor, 0.8), LISO); };

  // ---- Casas e iglus ---- vizinhos dividem a malha, de dois em dois
  const blocos = [];
  P.casas.forEach((q, k) => { let b = blocos.find((o) => o.n < 2 && Math.hypot(o.x - q.x, o.z - q.z) < 6.8); if (!b) blocos.push((b = { id: `alto:casa-${k}`, x: q.x, z: q.z, n: 0 })); b.n++; A.casa(q, k, b.id); });
  for (const [x, z, y, k] of A.flamulas) { A.K.usar(`flora:${lado4(x, z)}`); forma(ponta, matriz(x, y, z, 0.3), [C.vermelho, C.azul, C.ouro][k % 3], LISO, (a) => a * 0.9); }

  // ---- Muralha de blocos de gelo, com neve em cima e estacas para fora ----
  const MURO = lin('#9dbdd3');
  function trecho(id, x0, z0, x1, z1) {
    const deitado = z0 === z1, l = deitado ? x1 - x0 : z1 - z0, n = Math.max(1, Math.round(l / 6.2)), giro = deitado ? (z0 === 7 ? S : 0) : x0 === 7 ? -S / 2 : S / 2;
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, y = 3.5 + (i % 2) * 0.35, m = l / n; em(id, x0 + (x1 - x0) * t, 0, z0 + (z1 - z0) * t, giro, () => { // frente = lado de fora
      bloco(0, -0.6, 0, m + 0.02, y + 0.6, 1.8, (a, b) => pe(b, MURO), PEDRA, 0.1); bloco(0, y - 0.04, 0, m + 0.05, 0.4, 2.08, (a, b) => neve(0, b * 2), NEVE, 0.17, 0.08); bloco(m / 2, -0.6, 0, 1.05, y + 1.35, 2.4, (a, b) => pe(b, C.pedra[2]), PEDRA, 0.12, 0.14); bloco(m / 2, y + 0.72, 0, 0.92, 0.36, 2.2, (a, b) => neve(0, b * 2), NEVE, 0.16, 0.08);
      for (const f of [-1, 1]) pingentes(-m / 2 + 0.6, m / 2 - 0.6, y, f * 1.0, i + f, 0.55); for (let k = 0; k < 3; k++) { const x = (k - 1) * m * 0.27; vara([x, -0.2, 0.9], [x, 1.9, 2.1], 0.12, C.madeira[k % 4], MADEIRA, 5, 0.9); forma(tubo(5, 0.03, false), matriz(x, 1.86, 2.08, 0, 0.11, 0.5, 0.11, 0.52), C.madeiraC, MADEIRA); }
    }); }
  }
  function torre(id, x, z, w, h, ry, farol) {
    em(id, x, 0, z, ry, () => {
      bloco(0, -0.6, 0, w, h + 0.6, w, (a, b) => pe(b, C.pedra[2]), PEDRA, 0.14, 0.28); bloco(0, h * 0.45, 0, w - 0.1, 0.3, w - 0.1, C.madeira[1], MADEIRA, 0.05); const W = w - 0.5; for (const g of [0, S / 2, S, -S / 2]) local(0, 0, 0, g, () => A.janela(0, h * 0.72, w / 2 - 0.2, 0.55, 0.8));
      if (farol) { bloco(0, h - 0.05, 0, W + 0.5, 0.42, W + 0.5, C.pedraC, PEDRA, 0.1); bloco(0, h + 0.3, 0, W + 0.2, 0.3, W + 0.2, neve, NEVE, 0.14, 0.06); for (const a of [-1, 1]) for (const b of [-1, 1]) gelo(a * W / 2, h + 0.3, b * W / 2, 0.36, 1.7, a + b, 0.12); forma(tubo(8, 1.45, false), matriz(0, h + 0.4, 0, 0, 0.6, 0.85, 0.6), C.ferro, LISO); forma(tubo(8, 1, true), matriz(0, h + 1.12, 0, 0, 0.8, 0.06, 0.8), C.chama, LUZ); fogo(0, h + 1.15, 0, 1.35, true); }
      else { bloco(0, h - 0.05, 0, W + 0.5, 0.3, W + 0.5, C.madeira[0], MADEIRA, 0.06); forma(tubo(4, 0.05, false), matriz(0, h + 0.2, 0, S / 4, W * 0.88, 2.5, W * 0.88), C.madeira[1], MADEIRA); forma(tubo(4, 0.06, false), matriz(0, h + 0.4, 0, S / 4, W * 0.8, 2.5, W * 0.8), (a, b) => neve(0, b), NEVE); for (const f of [-1, 1]) pingentes(-W / 2 - 0.1, W / 2 + 0.1, h + 0.22, f * (W / 2 + 0.2), f, 0.4); forma(bolinha, matriz(0, h + 2.95, 0, 0, 0.18), C.ouro, LISO); }
    });
  }
  {
    const { a, b } = P.MURO, fim = b - 2;
    for (const g of P.PORTOES) {
      const deitado = g.z === a || g.z === b, id = `alto:portao-${g.nome}`;
      if (deitado) { trecho(`alto:muro-${g.nome}-0`, a + 2, g.z, g.x - 6, g.z); trecho(`alto:muro-${g.nome}-1`, g.x + 6, g.z, fim, g.z); } else { trecho(`alto:muro-${g.nome}-0`, g.x, a + 2, g.x, g.z - 6); trecho(`alto:muro-${g.nome}-1`, g.x, g.z + 6, g.x, fim); }
      for (const s of [-1, 1]) torre(id, g.x + (deitado ? s * 4.5 : 0), g.z + (deitado ? 0 : s * 4.5), 3.7, 4.9, g.r);
      em(id, g.x, 0, g.z, g.r, () => { // toras, escudo e duas presas gigantes cruzadas sobre a passagem
        for (const y of [4.1, 4.6]) for (const q of [-0.6, 0.6]) vara([-3, y, q], [3, y, q], 0.27, C.madeira[1], MADEIRA, 7); if (!deitado) caixa(0, 4.4, -1.25, 0.22, 2.2, 0.55, C.madeira[1], MADEIRA); /* sustenta o braço da placa */ bloco(0, 4.8, 0, 6, 0.36, 2.1, (p, y) => neve(0, y * 2), NEVE, 0.16, 0.08); pingentes(-2.4, 2.4, 3.95, 0.86, 1); pingentes(-2.4, 2.4, 3.95, -0.86, 4);
        for (const f of [0, S]) local(0, 0, 0, f, () => { for (const s of [-1, 1]) { let p = [s * 2.5, 0.1, 1.5]; for (let k = 1; k <= 7; k++) { const t = k / 7, q = [s * (2.5 + 0.75 * Math.sin(t * 3) - 3.1 * t * t), 0.1 + 6.1 * Math.sin(t * 1.62), 1.5 + 0.25 * t]; vara(p, q, 0.3 * (1.04 - t * 0.86), mist(C.pele[3], C.osso, t * 2), LISO, 7, 0.88); p = q; } } forma(tubo(12), matriz(0, 4.45, 1, 0, 0.6, 0.14, 0.6, S / 2), C.azul, LISO); forma(tubo(12), matriz(0, 4.45, 1.05, 0, 0.42, 0.14, 0.42, S / 2), C.neve, LISO); for (let k = 0; k < 3; k++) forma(chapa, matriz(0, 4.45, 1.2, 0, 0.62, 0.09, 1, 0, k * S / 3), C.azul, LISO); });
        for (const s of [-1, 1]) local(s * 2.45, 0, 1, s * 1.2, () => { bloco(-s * 1.05, 0, 0, 2.1, 3.5, 0.2, C.madeira[0], MADEIRA, 0.03); for (const h of [0.5, 1.7, 2.9]) caixa(-s * 1.05, h, 0, 2.14, 0.2, 0.28, C.ferro, LISO); });
      });
    }
    for (const x of [a, b]) for (const z of [a, b]) torre(`alto:torre-${x}-${z}`, x, z, 5, 5, 0, true);
  }

  // ---- Terraço, escadaria e Grande Salão ----
  {
    const { x0, x1, z1, h } = P.ALTO, E = P.ESCADA, Y = h + 0.06, id = 'alto:terraco';
    const parede = (xa, xb) => { const n = Math.max(1, Math.round((xb - xa) / 3.6)), l = (xb - xa) / n; for (let k = 0; k < n; k++) em(id, xa + (k + 0.5) * l, 0, z1 + 0.5, 0, () => { bloco(0, -0.3, 0, l + 0.01, Y + 0.3, 1.02, (a, b) => pe(b, C.pedra[k % 2 ? 2 : 0]), PEDRA, 0.06); bloco(0, Y - 0.05, 0.02, l, 0.42, 0.9, C.pedraC, PEDRA, 0.06); bloco(0, Y + 0.34, 0.02, l - 0.06, 0.24, 0.96, neve, NEVE, 0.11, 0.05); pingentes(-l / 2, l / 2, Y - 0.05, 0.52, k); if (l > 2.4) { forma(tubo(10), matriz(0, 1.35, 0.44, 0, 0.62, 0.12, 0.62, S / 2), C.azul, LISO); forma(bola, matriz(0, 1.35, 0.6, 0, 0.36, 0.4, 0.16), C.geloC, LISO); for (const s of [-1, 1]) vara([s * 0.3, 1.5, 0.62], [s * 0.62, 1.95, 0.75], 0.09, C.osso, LISO, 5, 0.3); } }); };
    parede(x0 - 1, E.x0 - 1); parede(E.x1 + 1, x1); em(id, x0 - 0.5, 0, 14, 0, () => { bloco(0, -0.3, 0, 1.02, Y + 0.3, 12, (a, b) => pe(b, C.pedra[2]), PEDRA, 0.06); bloco(0, Y - 0.05, 0, 0.9, 0.42, 12, C.pedraC, PEDRA, 0.06); bloco(0, Y + 0.34, 0, 0.96, 0.24, 11.9, neve, NEVE, 0.11, 0.05); });
    em('baixo:10', (E.x0 + E.x1) / 2, 0, 0, 0, () => { bloco(0, -0.2, z1 + 0.5, 8, Y + 0.18, 1, C.pedraC, PEDRA, 0.03); for (let k = 0; k < 12; k++) bloco(0, -0.2, E.z0 + k * 0.5 + 0.25, 8, h * (1 - (k + 0.5) / 12) + 0.2, 0.5, k % 2 ? C.pedraC : C.pedra[0], PEDRA, 0.05); bloco(0, -0.1, 24.05, 2.6, 0.08, 6.9, C.vermelho, LISO, 0.01, 0, 0, 0); });
    for (const s of [-1, 1]) em(id, s < 0 ? E.x0 - 0.5 : E.x1 + 0.5, 0, 0, 0, () => { bloco(0, -0.3, z1 + 0.5, 1, Y + 0.6, 1, C.pedra[0], PEDRA, 0.06); for (let k = 0; k < 6; k++) { const y = h * (1 - k / 6) + 0.3; bloco(0, -0.2, E.z0 + k + 0.5, 0.96, y + 0.2, 1.01, C.pedra[2], PEDRA, 0.06); bloco(0, y - 0.03, E.z0 + k + 0.5, 1.02, 0.22, 1, neve, NEVE, 0.1, 0.04); } });
    const Q = P.SALAO, w = Q.w, d = Q.d; em('alto:salao', Q.x, h, Q.z, 0, () => {
      bloco(0, -0.2, 0, w + 0.5, 0.9, d + 0.5, C.pedraE, PEDRA, 0.12); bloco(0, 0, 0, w, 3.4, d, (a, b) => pe(b, C.madeira[2]), MADEIRA, 0.06); for (let k = 0; k <= 8; k++) for (const s of [-1, 1]) if (s < 0 || Math.abs(k - 4) > 0.5) caixa((k / 8 - 0.5) * w, 0.4, s * d / 2, 0.36, 3.1, 0.36, C.madeiraE); for (const s of [-1, 1]) for (const e of [-0.5, 0, 0.5]) caixa(s * w / 2, 0.4, e * d, 0.36, 3.1, 0.36, C.madeiraE);
      for (const x of [-6.9, -4.95, -2.95, 2.95, 4.95, 6.9]) A.janela(x, 1.9, d / 2 + 0.02, 0.95, 1.2); for (const s of [-1, 1]) local(0, 0, 0, s * S / 2, () => { for (const x of [-1.9, 1.9]) A.janela(x, 1.9, w / 2, 0.9, 1.1); }); local(0, 0, 0, S, () => { for (const x of [-6, -2, 2, 6]) A.janela(x, 1.9, d / 2, 0.9, 1.1); });
      const topo = A.telhado(3.4, w, d, 0.5, C.madeira[1], 3, 0.36); bloco(0, topo - 0.75, 0, w * 0.6, 2.35, d * 0.4, C.madeira[2], MADEIRA, 0.05); for (let k = -2; k <= 2; k++) for (const s of [0, S]) local(0, 0, 0, s, () => A.janela(k * 1.75, topo + 0.9, d * 0.2, 0.9, 0.7)); local(0, topo + 1.6, 0, 0, () => A.telhado(0, w * 0.6, d * 0.4, 0.86, C.madeira[1], 6, 0.3)); // segundo telhado, mais em pé
      const cume = topo + 1.6 + Math.tan(0.86) * d * 0.2; for (const s of [-1, 1]) { let p = [s * (w * 0.3 + 0.2), cume - 0.1, 0]; for (let k = 1; k <= 5; k++) { const t = k / 5, q = [s * (w * 0.3 + 0.2 + 1.2 * Math.sin(t * 2.2)), cume - 0.1 + 1.7 * t, 0]; vara(p, q, 0.24 * (1.05 - 0.5 * t), C.madeiraE, MADEIRA, 6, 0.9); p = q; } bloco(p[0] + s * 0.18, p[1] - 0.1, 0, 0.85, 0.34, 0.36, C.madeiraE, MADEIRA, 0.1); forma(tubo(5, 0.02, false), matriz(p[0] - s * 0.1, p[1] + 0.15, 0, 0, 0.1, 0.55, 0.1, 0, s * 0.5), C.osso, LISO); }
      local(0, 0, d / 2, 0, () => { // alpendre com porta dupla e presas
        bloco(0, 0, 0.5, 4.4, 3.9, 1.1, C.madeira[0], MADEIRA, 0.06); local(0, 3.75, 0.6, S / 2, () => A.telhado(0, 1.5, 4, 0.72, C.madeira[1], 2, 0.3)); caixa(0, 0, 1.04, 2.5, 3, 0.12, C.vermelho); for (const x of [-1.2, -0.62, 0.62, 1.2]) caixa(x, 0, 1.1, 0.12, 3, 0.12, C.ouro, LISO); caixa(0, 0, 1.1, 0.07, 3, 0.12, C.escuro, LISO); for (const y of [0.6, 2.2]) caixa(0, y, 1.12, 2.5, 0.16, 0.1, C.ferro, LISO); forma(tubo(12), matriz(0, 4.35, 1.3, 0, 0.55, 0.14, 0.55, S / 2), C.quenteC, LUZ); for (let k = 0; k < 3; k++) forma(chapa, matriz(0, 4.35, 1.46, 0, 1.05, 0.09, 1, 0, k * S / 3), C.madeiraE, LISO);
        for (const s of [-1, 1]) { let p = [s * 1.9, 0.1, 1.3]; for (let k = 1; k <= 6; k++) { const t = k / 6, q = [s * (1.9 + 0.55 * Math.sin(t * 3) - 1.2 * t * t), 0.1 + 3.5 * Math.sin(t * 1.6), 1.3 + 0.5 * Math.sin(t * 2.4)]; vara(p, q, 0.24 * (1.04 - t * 0.86), C.osso, LISO, 7, 0.88); p = q; } lanterna(s * 1.72, 2.4, 1.2, 1.2); } bloco(0, 0, 1.6, 4.6, 0.14, 1, C.pedraC, PEDRA, 0.05);
      });
      for (const s of [-1, 1]) A.chamine({ x: Q.x, z: Q.z, r: 0 }, s * w * 0.4, topo - 1.9, -1.2, 2.6, 1); A.fumaca.slice(-2).forEach((f) => { f[1] += h; });
      A.brilhos.push([Q.x, Q.z + d / 2 + 2.6, 3.4, 0]);
    });
    for (const s of [-1, 1]) em('flora:10', Q.x + s * 4, h, Q.z + d / 2 + 0.3, 0, () => pano(0, 3.3, 0, 0.9, 2.2, C.azul, C.ouro));
  }

  // ---- Forja ----
  { const { x, z, w, d } = P.FORJA, it = { x, z, r: 0 }; em('alto:forja', x, 0, z, 0, () => {
    bloco(0, -0.2, -1, w, 0.8, d - 1.8, C.pedraE, PEDRA, 0.1); bloco(0, 0, -1, w - 0.2, 3.1, d - 2, (a, b) => pe(b, C.pedra[4]), PEDRA, 0.1); const topo = A.telhado(3.1, w - 0.2, d - 2, 0.55, C.madeira[1], 5); forma(A.vao(2.7, 2.3), matriz(-1.1, 0, d / 2 - 1.96), (a, b) => mist(C.quenteC, C.brasa, b / 2.2), LUZ); forma(A.moldura(2.7, 2.3, 0.34, 0.2), matriz(-1.1, 0, d / 2 - 1.98), C.pedraE, PEDRA); A.porta(2.1, d / 2 - 2.02, 2);
    A.chamine(it, -1.1, topo - 1.3, -1.4, 2.5, 1.4); for (const s of [-1, 1]) lanterna(-1.1 + s * 1.95, 1.9, d / 2 - 1.8, 1.1);
    A.brilho(it, -1.1, d / 2 + 0.2, 3.4); for (let k = 0; k < 4; k++) { vara([2.9 - k * 0.3, 0.1, d / 2 - 1.75], [2.9 - k * 0.3, 1.7, d / 2 - 1.92], 0.04, C.madeiraC, MADEIRA, 4); forma(tubo(4, 0.05, false), matriz(2.9 - k * 0.3, 1.66, d / 2 - 1.92, 0, 0.1, 0.45, 0.04), C.aco, LISO); }
  }); }

  // ---- Círculo das Pedras: chão gravado, monólitos com sinais acesos e a chama azul ----
  { const { x, z, r } = P.PEDRAS; em('baixo:00', x, 0, z, 0, () => { for (const [R, c] of [[5.4, C.pedraC], [4.95, C.pedra[2]], [2.3, C.pedraC], [2, C.pedraE]]) forma(tubo(24, 1, true), matriz(0, -0.05, 0, 0, R, 0.075 + (5.4 - R) * 0.008, R), c, PEDRA); for (let k = 0; k < 7; k++) { const a = 0.72 + (k + 0.5) * (S * 2 - 1.44) / 7; caixa(Math.sin(a) * 3.2, 0, Math.cos(a) * 3.2, 0.12, 0.09, 1.7, C.chamaE, LUZ, a); } });
    em('alto:pedras', x, 0, z, 0, () => { forma(tubo(6, 0.82, true), matriz(0, 0, 0, 0, 1.1, 0.8, 1.1), C.pedra[2], PEDRA); forma(tubo(6, 1.25, true), matriz(0, 0.78, 0, 0, 0.72, 0.34, 0.72), C.ferro, LISO); forma(tubo(6, 1, true), matriz(0, 1.1, 0, 0, 0.78, 0.05, 0.78), C.chama, LUZ); fogo(0, 1.12, 0, 1.5, true); });
    P.MONOLITOS.forEach((q, k) => em(`alto:pedra-${k >> 1}`, q.x, 0, q.z, q.a + S, () => { const h = 3 + 0.9 * Math.abs(Math.sin(k * 1.9)); bloco(0, -0.2, 0, 1.35, h + 0.2, 0.95, (a, b) => pe(b, mist(C.rocha[0], C.rocha[1], 0.45)), PEDRA, 0.16, 0.13, 0, 0.03 * (k % 3 - 1), 0.04 * (k % 2 ? 1 : -1)); bloco(0, h - 0.1, 0, 1.2, 0.34, 0.85, neve, NEVE, 0.16, 0.06); const p = (a, b, sx, sy, rz = 0) => { for (const f of [0, S]) local(0, 0, 0, f, () => forma(chapa, matriz(a, h * 0.52 + b, 0.43, 0, sx, sy, 1, -0.05, rz), C.chama, LUZ)); }; p(0, 0, 0.09, 1.15); if (k % 3 === 0) { p(0.16, 0.3, 0.42, 0.09, 0.7); p(0.16, 0, 0.42, 0.09, 0.7); } else if (k % 3 === 1) { p(0, 0.2, 0.36, 0.36, S / 4); p(0, -0.35, 0.4, 0.09); } else { p(-0.17, 0.35, 0.42, 0.09, 0.8); p(0.17, 0.35, 0.42, 0.09, -0.8); p(0.17, -0.3, 0.42, 0.09, -0.8); } monte(0.5, 0.35, 0.5); })); A.brilhos.push([x, z, 5, 1]); }

  // ---- Barco preso no gelo e o que há no lago ----
  em('alto:barco', P.BARCO.x, P.GELO, P.BARCO.z, P.BARCO.r, () => local(0, -0.25, 0, 0, () => {
    const n = 10, casco = (t) => [1.35 * Math.sin(S * (0.08 + 0.84 * t)) ** 0.55, 1.25 + 1.5 * (2 * t - 1) ** 4], pos = [], ind = [], L = 4.2; for (let j = 0; j <= n; j++) { const t = j / n, [w, h] = casco(t); for (const s of [-1, 1]) for (const [q, y] of [[0.35, 0], [0.86, 0.45], [1, 1]]) pos.push(s * w * q, h * y, (t * 2 - 1) * L); if (j) for (const s of [0, 3]) for (const k of [0, 1]) { const a = (j - 1) * 6 + s + k, b = j * 6 + s + k; ind.push(...(s ? [a, a + 1, b, b, a + 1, b + 1] : [a, b, a + 1, b, b + 1, a + 1])); } }
    const g = geometria(pos, ind); forma(g, matriz(0, 0, 0), (a, b) => mist(C.madeiraE, C.madeira[2], b / 2), MADEIRA); forma(geometria(pos, ind.map((_, i) => ind[i - (i % 3) + [0, 2, 1][i % 3]])), matriz(0, 0.02, 0, 0, 0.93, 1, 0.98), C.madeiraE, MADEIRA); for (let j = 0; j < n; j++) for (const s of [-1, 1]) { const [w, h] = casco(j / n), [u, v] = casco((j + 1) / n); vara([s * w, h, (j / n * 2 - 1) * L], [s * u, v, ((j + 1) / n * 2 - 1) * L], 0.1, C.madeiraC, MADEIRA, 4); }
    bloco(0, 0.55, 0, 2, 0.24, 5.6, neve, NEVE, 0.1); monte(0.2, -1.4, 0.9, 0.7); for (const z of [-1.6, 0.2, 1.9]) caixa(0, 0.95, z, 2.4, 0.12, 0.4, C.madeira[0]); vara([0, 0.4, 0.4], [0.15, 4.3, 0.2], 0.16, C.madeira[1], MADEIRA, 6, 0.8); vara([0.15, 4.25, 0.2], [1.5, 3.5, 1.2], 0.12, C.madeira[1], MADEIRA, 5, 0.6); vara([-1.5, 3.4, 0.25], [1.6, 3.7, 0.25], 0.08, C.madeiraE, MADEIRA, 5); pingentes(-1.4, 1.5, 3.45, 0.25, 2, 0.35);
    let p = [0, 2.6, L - 0.1]; for (let k = 1; k <= 5; k++) { const t = k / 5, q = [0, 2.6 + 1.5 * t, L - 0.1 + 0.75 * Math.sin(t * 2.4)]; vara(p, q, 0.2 * (1.1 - 0.4 * t), C.madeira[1], MADEIRA, 6, 0.9); p = q; } bloco(0, p[1] - 0.12, p[2] + 0.26, 0.4, 0.36, 0.9, C.madeira[1], MADEIRA, 0.1); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) forma(tubo(9), matriz(s * 1.36, 1.02, -1.5 + k * 1.4, s * S / 2, 0.42, 0.1, 0.42, S / 2), [C.vermelho, C.azul, C.ouro][k], LISO);
  }, 1, 0.07, 0.13));
  for (let k = 0; k < 7; k++) { const a = k * 0.9, x = P.BARCO.x + Math.sin(a) * 3.1, z = P.BARCO.z + Math.cos(a) * 2; if (P.distLago(x, z) < -0.6) em('alto:barco', x, P.GELO, z, a, () => bloco(0, -0.1, 0, 1.1, 0.34 + 0.2 * (k % 3), 0.7, C.geloC, LISO, 0.08, 0.05, 0, 0.3 - 0.1 * k % 2, 0.18)); }
  for (const [x, z] of P.FUROS) em('baixo:01', x + 0.5, P.GELO, z + 0.5, 0, () => { forma(A.torno([[0.62, 0], [0.6, 0.12], [0.46, 0.13], [0.42, 0.03]], 12), matriz(0, 0, 0), C.neve, NEVE); forma(tubo(12, 1, true), matriz(0, 0.01, 0, 0, 0.45, 0.03, 0.45), lin('#23506e'), LISO); });

  // ---- Bancas da Rua dos Peixes ----
  P.BANCAS.forEach((b, i) => em(`alto:peixes-${b.x < 48 ? 0 : 1}`, b.x, 0, b.z, b.r, () => {
    bloco(0, 0, 0, 2.7, 0.82, 1.05, C.madeira[i % 4], MADEIRA, 0.05); caixa(0, 0.82, 0.03, 2.86, 0.1, 1.2, C.madeiraC); for (const s of [-1.36, 1.36]) { caixa(s, 0, 0.75, 0.13, 2.5, 0.13, C.madeiraE); caixa(s, 0, -0.7, 0.13, 2.85, 0.13, C.madeiraE); } const c = [C.vermelho, C.azul, C.ouro][i % 3];
    local(0, 2.62, 0.03, 0, () => { bloco(0, 0, 0, 3.1, 0.1, 2.1, c, LISO, 0.03); for (const s of [-1, 0, 1]) caixa(s * 1.03, 0.02, 0.01, 0.44, 0.1, 2.14, C.osso, LISO); bloco(0, 0.09, -0.36, 2.95, 0.24, 1.3, neve, NEVE, 0.11, 0.05); pingentes(-1.4, 1.4, 0, 1.03, i, 0.36); }, 1, 0.2); lanterna(-1.1, 1.9, 0.85, 0.9); lanterna(1.1, 1.9, 0.85, 0.9); A.brilho(b, 0, 1.2, 1.9);
    if (b.tipo === 0) { bloco(0, 0.9, 0.05, 2.4, 0.12, 0.85, C.neve, NEVE, 0.05); for (let k = 0; k < 7; k++) local(-0.95 + k * 0.32, 1.08, 0.05, 0, () => peixe(0, 0, 0, 1.15, [C.peixe, lin('#b07a6c'), lin('#7391a8')][k % 3]), 1, S / 2 - 0.1); }
    else if (b.tipo === 1) for (let k = 0; k < 3; k++) { bloco(-0.85 + k * 0.85, 0.92, 0, 0.74, 0.22 + 0.1 * k, 0.8, C.pele[k], NEVE, 0.1); bloco(-0.85 + k * 0.85, 1.12 + 0.1 * k, 0, 0.7, 0.14, 0.74, C.pele[(k + 2) % 4], NEVE, 0.07); }
    else if (b.tipo === 2) for (let k = 0; k < 6; k++) A.jarro(-1.1 + k * 0.44, 0.92, k % 2 ? 0.2 : -0.12, 0.5 + (k % 3) * 0.1, [C.azul, C.osso, C.vermelho][k % 3]);
    else if (b.tipo === 3) for (let k = 0; k < 5; k++) lanterna(-1.1 + k * 0.55, 0.99, k % 2 ? 0.2 : -0.1, 0.9 + (k % 3) * 0.2);
    else for (let k = 0; k < 4; k++) A.cesto(-0.98 + k * 0.65, 0.92, 0, 0.9, [lin('#a34f48'), C.osso, lin('#6f7f9a'), C.pele[1]][k]);
    for (let k = 0; k < 4; k++) if (b.tipo === 0 || b.tipo === 4) peixe(-0.75 + k * 0.5, 2.2, -0.55, 1);
  }));

  // ---- Miudezas ----
  const pedras = Array.from({ length: 4 }, (_, k) => { const r = P.sorteio(40 + k), g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, f = new Map(); for (let i = 0; i < p.count; i++) { const c = [p.getX(i), p.getY(i), p.getZ(i)], q = c.map((v) => v.toFixed(2)).join(); if (!f.has(q)) f.set(q, 0.7 + 0.45 * r()); p.setXYZ(i, c[0] * f.get(q), Math.min(0.75, c[1] * f.get(q)), c[2] * f.get(q)); } g.computeVertexNormals(); return g; });
  const rocha = (x, z, r, e) => { forma(pedras[Math.floor(r * 10) % 4], matriz(x, e * 0.18, z, r, e, e * 0.85, e * 0.9), (a, b) => (b > 0.42 ? C.neve : mist(C.rocha[0], C.rocha[1], 0.4 + b)), NEVE); };
  const estatua = (v, r) => { // urso de pé ou guerreiro de escudo, talhados no gelo
    const O = (x, y, z, a, b, c, t = 0.5, rx = 0) => forma(bola, matriz(x, y, z, 0, a, b, c, rx), (p, q) => mist(mist(C.geloE, C.gelo, 0.35), mist(C.geloC, C.neve, 0.5), t + q * 0.6), LISO); bloco(0, 0, 0, 0.98, 0.5, 0.98, C.pedraC, PEDRA, 0.07); bloco(0, 0.48, 0, 0.88, 0.1, 0.88, C.neve, NEVE, 0.05);
    local(0, 0.55, 0, r, () => { if (v < 0.5) { O(0, 0.72, 0, 0.44, 0.72, 0.4); O(0, 1.32, 0.05, 0.36, 0.4, 0.33); O(0, 1.78, 0.12, 0.26, 0.24, 0.27); O(0, 1.7, 0.38, 0.13, 0.11, 0.16); for (const s of [-1, 1]) { O(s * 0.2, 1.98, 0.06, 0.08, 0.09, 0.06); O(s * 0.42, 1.35, 0.3, 0.14, 0.15, 0.42, 0.5, -0.5); O(s * 0.25, 0.16, 0.14, 0.2, 0.18, 0.3); } }
      else { O(0, 0.55, 0, 0.32, 0.6, 0.28); O(0, 1.2, 0, 0.36, 0.42, 0.27); O(0, 1.72, 0.02, 0.19, 0.22, 0.2); forma(tubo(6, 0.1, false), matriz(0, 1.82, 0, 0, 0.21, 0.3, 0.21), C.geloC, LISO); for (const s of [-1, 1]) O(s * 0.4, 1.2, 0.12, 0.12, 0.34, 0.13, 0.5, -0.3); vara([0.5, 0, 0.3], [0.5, 2.5, 0.22], 0.045, C.geloC, LISO, 5); forma(tubo(4, 0.02, false), matriz(0.5, 2.48, 0.22, 0, 0.12, 0.42, 0.05), C.geloC, LISO); forma(tubo(10), matriz(-0.34, 1, 0.34, 0, 0.42, 0.09, 0.42, S / 2), C.gelo, LISO); forma(bolinha, matriz(-0.34, 1, 0.47, 0, 0.1), C.neve, LISO); } }); };
  const lanca = (x, z, r, h = 2.2) => { const t = [x + Math.sin(r) * 0.6, h, z + Math.cos(r) * 0.5]; vara([x, -0.1, z], t, 0.045, C.madeira[0], MADEIRA, 4); forma(tubo(4, 0.02, false), matriz(...t, r, 0.1, 0.42, 0.05, 0.25), C.aco, LISO); };
  for (const q of P.miudos) {
    const { x, z, r, v } = q, y = P.altura(x, z), id = `${q.t === 'estatua' ? 'alto:estatuas' : 'baixo'}:${lado4(x, z)}`;
    em(id, x, y, z, 0, () => {
      if (q.t === 'poste') { bloco(0, 0, 0, 0.46, 0.36, 0.46, C.pedraE, PEDRA, 0.05); caixa(0, 0.3, 0, 0.16, 2.45, 0.16, C.madeiraE); local(0, 0, 0, r, () => { caixa(0.34, 2.62, 0, 0.9, 0.12, 0.12, C.madeiraE); bloco(0.34, 2.72, 0, 0.92, 0.12, 0.2, C.neve, NEVE, 0.05); vara([0, 2.15, 0], [0.5, 2.62, 0], 0.04, C.madeiraE, MADEIRA, 4); lanterna(0.64, 2.06, 0, 1.15); }); A.brilhos.push([x + Math.cos(r) * 0.6, z - Math.sin(r) * 0.6, 1.9, 0]); }
      else if (q.t === 'tocha') { bloco(0, 0, 0, 0.56, 0.3, 0.56, C.pedra[2], PEDRA, 0.06); forma(tubo(6, 0.75, false), matriz(0, 0.25, 0, 0, 0.2, 1.35, 0.2), C.pedraE, PEDRA); forma(tubo(6, 1.5, false), matriz(0, 1.5, 0, 0, 0.21, 0.3, 0.21), C.ferro, LISO); forma(tubo(6, 1, true), matriz(0, 1.74, 0, 0, 0.27, 0.04, 0.27), C.chama, LUZ); fogo(0, 1.76, 0, 0.62, true); A.brilhos.push([x, z, 1.9, 1]); }
      else if (q.t === 'barris') { const b = (X, Z, e, c) => { forma(A.torno([[0.29, 0], [0.36, 0.28], [0.36, 0.6], [0.29, 0.9], [0.27, 0.9], [0, 0.9]], 9), matriz(X, 0, Z, 0, e), c, MADEIRA); for (const h of [0.2, 0.64]) forma(tubo(9, 1, false), matriz(X, h * e, Z, 0, 0.375 * e, 0.07 * e, 0.375 * e), C.ferro, LISO); bloco(X, 0.88 * e, Z, 0.5 * e, 0.14, 0.5 * e, C.neve, NEVE, 0.07); }; b(-0.12, 0, 1.05, C.madeira[Math.floor(v * 40) % 4]); if (v > 0.4) b(0.42, 0.3, 0.7, C.madeira[2]); }
      else if (q.t === 'caixas') { bloco(0, 0, 0, 0.76, 0.66, 0.76, C.madeira[2], MADEIRA, 0.04, 0, r); bloco(0.05, 0.66, 0, 0.48, 0.42, 0.48, C.madeira[0], MADEIRA, 0.04, 0, r + 0.6); bloco(0.05, 1.05, 0, 0.44, 0.12, 0.44, C.neve, NEVE, 0.05, 0, r + 0.6); }
      else if (q.t === 'lenha') local(0, 0, 0, r, () => { for (let k = 0; k < 6; k++) forma(tubo(6), matriz(-0.3 + (k % 3) * 0.3 + (k > 2 ? 0.15 : 0), 0.15 + (k > 2 ? 0.25 : 0), -0.5, 0, 0.15, 1, 0.15, S / 2), k % 2 ? C.madeira[2] : C.madeiraC, MADEIRA); bloco(0.05, 0.52, 0, 0.72, 0.14, 0.9, C.neve, NEVE, 0.06); });
      else if (q.t === 'monte') { monte(0, 0, 0.62 + v * 0.3, 0.55); }
      else if (q.t === 'cristais') A.cristais(r, 0.75 + v * 0.55, 5);
      else if (q.t === 'rocha') { rocha(0, 0, r, 0.6 + v * 0.7); rocha(0.7 + v * 0.3, 0.3, r + 2, 0.3); }
      else if (q.t === 'lanca') { lanca(0, 0, r); lanca(0.5, 0.3, r + 1.4, 1.7); if (v > 0.5) forma(tubo(9), matriz(-0.4, 0.22, 0.2, r, 0.42, 0.1, 0.42, 1.1), v > 0.75 ? C.vermelho : C.azul, LISO); monte(0, 0, 0.5, 0.35); }
      else if (q.t === 'peles') local(0, 0, 0, Math.round(r) * 0.4 - 1, () => { for (const s of [-0.55, 0.55]) { vara([s, 0, -0.25], [s * 0.92, 1.9, 0], 0.05, C.madeiraE, MADEIRA, 4); vara([s, 0, 0.3], [s * 0.92, 1.9, 0], 0.05, C.madeiraE, MADEIRA, 4); } vara([-0.7, 1.86, 0], [0.7, 1.86, 0], 0.05, C.madeiraE, MADEIRA, 4); A.pele(matriz(0, 1.05, 0.12, 0, 1.15, 1.5, 1, -0.12), Math.floor(v * 40)); A.pele(matriz(0, 1.05, -0.1, S, 1.15, 1.5, 1, -0.12), Math.floor(v * 40)); });
      else if (q.t === 'varal') local(0, 0, 0, Math.round(r * 2) * 0.35 - 1, () => { for (const s of [-0.8, 0.8]) { vara([s, 0, -0.4], [s, 2, 0], 0.05, C.madeiraE, MADEIRA, 4); vara([s, 0, 0.4], [s, 2, 0], 0.05, C.madeiraE, MADEIRA, 4); } for (const [h, z2] of [[1.95, 0], [1.3, 0.16]]) { vara([-0.95, h, z2], [0.95, h, z2], 0.04, C.madeira[2], MADEIRA, 4); for (let k = 0; k < 6; k++) peixe(-0.7 + k * 0.28, h - 0.3, z2, 1, [C.peixe, lin('#b07a6c'), lin('#9c8d79')][(k + Math.floor(v * 9)) % 3]); } });
      else if (q.t === 'treno') local(0, 0, 0, r, () => { for (const s of [-0.36, 0.36]) { vara([s, 0.06, -0.95], [s, 0.06, 0.75], 0.05, C.madeira[2], MADEIRA, 5); vara([s, 0.06, 0.75], [s, 0.42, 1.1], 0.05, C.madeira[2], MADEIRA, 5); for (const e of [-0.6, 0.1, 0.6]) vara([s, 0.06, e], [s * 0.85, 0.36, e], 0.04, C.madeiraE, MADEIRA, 4); vara([s * 0.85, 0.36, -0.8], [s * 0.8, 1.15, -1.05], 0.04, C.madeiraE, MADEIRA, 4); } vara([-0.32, 1.12, -1.04], [0.32, 1.12, -1.04], 0.05, C.madeiraE, MADEIRA, 4); caixa(0, 0.34, 0, 0.7, 0.08, 1.7, C.madeiraC); bloco(0, 0.42, -0.25, 0.62, 0.42, 0.85, C.pele[Math.floor(v * 40) % 4], NEVE, 0.14); bloco(0, 0.42, 0.52, 0.5, 0.3, 0.5, C.madeira[0], MADEIRA, 0.04); for (const e of [-0.45, 0]) caixa(0, 0.44, e, 0.66, 0.43, 0.05, C.vermelho, LISO); });
      else if (q.t === 'banco') local(0, 0, 0, r, () => { for (const s of [-0.45, 0.45]) forma(tubo(7), matriz(s, 0, 0, 0, 0.18, 0.36, 0.18), C.madeira[1], MADEIRA); forma(tubo(7), matriz(-0.75, 0.42, 0, 0, 0.2, 1.5, 0.2, 0, -S / 2), C.madeira[2], MADEIRA); bloco(0, 0.54, 0, 0.75, 0.12, 0.5, C.pele[Math.floor(v * 40) % 4], NEVE, 0.06); });
      else if (q.t === 'fogueira') { for (let k = 0; k < 8; k++) { const a = k * 0.785; forma(bolinha, matriz(Math.sin(a) * 0.46, 0.08, Math.cos(a) * 0.46, a, 0.17, 0.14, 0.15), k % 2 ? C.pedraE : C.rocha[1], LISO); } for (let k = 0; k < 4; k++) { const a = k * 1.57 + 0.4; vara([Math.sin(a) * 0.38, 0.06, Math.cos(a) * 0.38], [-Math.sin(a) * 0.05, 0.5, -Math.cos(a) * 0.05], 0.08, C.madeiraE, MADEIRA, 5); } fogo(0, 0.12, 0, 0.8); A.brilhos.push([x, z, 3.2, 0]); A.fumaca.push([x, 1.1, z, 0.7]); }
      else if (q.t === 'boneco') { for (const [h, e] of [[0.36, 0.46], [0.98, 0.34], [1.44, 0.24]]) forma(bola, matriz(0, h, 0, 0, e, e * 0.94, e), (a, b) => mist(C.neveS, C.neve, 0.6 + b), NEVE); forma(tubo(5, 0.02, false), matriz(0, 1.44, 0.2, 0, 0.05, 0.3, 0.05, S / 2), lin('#c9713a'), LISO); for (const s of [-1, 1]) { forma(bolinha, matriz(s * 0.09, 1.52, 0.21, 0, 0.035), C.escuro, LISO); vara([s * 0.28, 1.05, 0], [s * 0.72, 1.35, 0.1], 0.03, C.madeiraE, MADEIRA, 4); } forma(tubo(8, 0.9, true), matriz(0, 1.18, 0, 0, 0.27, 0.13, 0.27), C.vermelho, LISO); forma(tubo(8, 1, true), matriz(0, 1.62, 0, 0, 0.3, 0.05, 0.3), C.ferro, LISO); forma(tubo(8, 0.9, true), matriz(0, 1.65, 0, 0, 0.2, 0.2, 0.2), C.ferro, LISO); }
      else if (q.t === 'pesca') { bloco(0.2, 0, 0, 0.42, 0.4, 0.42, C.madeira[2], MADEIRA, 0.04); vara([-0.1, 0.1, 0.35], [-0.75, 1.1, 0.1], 0.03, C.madeiraC, MADEIRA, 4); vara([-0.75, 1.1, 0.1], [-0.95, 0.05, 0], 0.01, C.osso, LISO, 3); A.cesto(0.25, 0, -0.42, 0.75, C.peixe); }
      else if (q.t === 'cais') { for (const s of [-0.3, 0.3]) forma(tubo(7), matriz(s, 0.02, 0.3, 0, 0.13, 0.75, 0.13, -0.5), C.madeira[1], MADEIRA); A.cristais(r, 0.5, 4); }
      else if (q.t === 'bigorna') { bloco(0, 0, 0, 0.55, 0.5, 0.55, C.madeira[1], MADEIRA, 0.05); bloco(0, 0.5, 0, 0.36, 0.2, 0.3, C.ferro, LISO, 0.04); bloco(0.05, 0.68, 0, 0.85, 0.22, 0.34, C.aco, LISO, 0.05); caixa(0.08, 0.9, 0, 0.4, 0.06, 0.1, C.quenteC, LUZ); }
      else if (q.t === 'estatua') estatua(v, r);
      else if (q.t === 'estandarte') { bloco(0, 0, 0, 0.5, 0.35, 0.5, C.pedraE, PEDRA, 0.05); caixa(0, 0.2, 0, 0.13, 3.8, 0.13, C.madeiraE); vara([-0.55 * Math.cos(r), 3.75, 0.55 * Math.sin(r)], [0.55 * Math.cos(r), 3.75, -0.55 * Math.sin(r)], 0.05, C.madeiraE, MADEIRA, 4); forma(bolinha, matriz(0, 4.08, 0, 0, 0.13), C.ouro, LISO); }
    });
    if (q.t === 'estandarte') em(`flora:${lado4(x, z)}`, x, y, z, r, () => { pano(0, 3.7, 0.09, 0.95, 2.2, v < 0.5 ? C.vermelho : C.azul, C.osso); for (let k = 0; k < 3; k++) forma(chapa, matriz(0, 2.65, 0.13, 0, 0.6, 0.1, 1, 0, k * S / 3), C.neve, LISO, () => 0.48); });
  }

  // ---- Além da borda ----
  const rumo = (x, z) => `longe:${z < 0 ? 'n' : z > 80 ? 's' : x < 0 ? 'o' : 'l'}`;
  P.longe.forEach((q, k) => em(rumo(q.x, q.z), q.x, P.altura(q.x, q.z), q.z, q.r, () => { if (q.t === 'cristais') A.cristais(q.r, 1.7 + q.v * 1.5, 6); else if (q.t === 'rocha') { rocha(0, 0, q.r, 1 + q.v * 1.3); rocha(1.4, 0.8, q.r + 1, 0.6); } else { A.cupula(0, -0.2, 0, 1.9, 1.7, 90 + k, 4); forma(A.meiaLua, matriz(0, 0, 1.85, 0, 0.7, 0.8, 1), C.escuro, LISO); lanca(1.9, 1, q.r); lanca(-1.6, 1.5, q.r + 2, 1.6); lanca(0.6, 2.6, q.r + 4, 1.9); } })); // iglus abandonados, com lanças
  P.PAREDES.forEach((l, n) => { // paredão de gelo: lascas altas lado a lado
    for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], c = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.round(c / 1.5); for (let k = 0; k < m; k++) for (const f of [0, 1]) { const t = (k + 0.5 * f + rnd() * 0.3) / m, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, s = P.sorteio(n * 90 + i * 40 + k * 2 + f), dx = (x > 80 ? 1 : x < 0 ? -1 : 0) * f * 1.4, dz = dx ? 0 : (z < 0 ? -1 : 1) * f * 1.4, h = 2.6 + s() * 2 + f * 2.4 + 1.4 * Math.sin(k * 0.9 + n); em(rumo(x, z), x + dx, P.altura(x, z) - 0.6, z + dz, s() * 6, () => { bloco(0, 0, 0, 1.7 + s() * 0.6, h, 1.5 + s() * 0.5, (p, q) => mist(C.geloE, C.geloC, q / h * 0.9), LISO, 0.3, 0.12 + s() * 0.14, 0, (s() - 0.5) * 0.14, (s() - 0.5) * 0.14); bloco(0, h - 0.12, 0, 1.4, 0.36, 1.2, neve, NEVE, 0.16, 0.1); }); } } });
  P.MONTANHAS.forEach((q, k) => { // cumes de pedra com neve: a neve fica onde é mais deitado e no alto
    const n = 24, pos = [], ind = [], cor = [], nor = new THREE.Vector3(), base = Math.min(...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => P.altura(q.x + Math.sin(i * 0.785) * q.l, q.z + Math.cos(i * 0.785) * q.l))) - 0.3, r = P.sorteio(200 + k);
    const cumes = Array.from({ length: 4 }, (_, i) => { const a = r() * 6.28, d = i ? q.l * (0.3 + 0.2 * r()) : 0; return [Math.sin(a) * d, Math.cos(a) * d, (i ? 0.5 + 0.3 * r() : 1) * q.h, (i ? 0.52 : 0.92) * q.l, r() * 6]; });
    const alt = (x, z) => Math.max(...cumes.map(([a, b, h, l, f]) => { const u = x - a, v = z - b, g = Math.atan2(u, v); return h * (1 - Math.sqrt(u * u + v * v) / (l * (0.86 + 0.16 * Math.sin(g * 5 + f) + 0.08 * Math.sin(g * 11 + f * 2)))); }), -1) + 0.35 * P.ruido(x * 0.4 + 70, z * 0.4 + 70); // quatro cumes com arestas
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = (a, b) => { const x = (a / n * 2 - 1) * q.l, z = (b / n * 2 - 1) * q.l; return [x, alt(x, z), z]; }, v = [p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j)]; if (v.every((m) => m[1] < -0.4)) continue; for (const t of (i + j) % 2 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]]) { const [a, b, c] = t.map((m) => v[m]); nor.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize(); const o = pos.length / 3; pos.push(...a, ...b, ...c); ind.push(o, o + 1, o + 2); const s = Math.max(0, Math.min(1, (nor.y - 0.43) * 6 + (a[1] / q.h - 0.3) * 1.4 + (1 - a[1] / q.h) ** 6)), tom = mist(mist(C.rocha[0], C.rocha[1], 0.3 + rnd() * 0.4), mist(C.neveS, C.neve, 0.3 + nor.y * 0.6), s); cor.push(tom, tom, tom); } }
    let c = 0; em(rumo(q.x, q.z), q.x, base, q.z, 0, () => forma(geometria(pos, ind), matriz(0, 0, 0), () => cor[c++], NEVE));
  });

  // ---- Vira malha ----
  const obstrui = [], texParede = Tex.paredes(THREE), texLaje = Tex.lajes(THREE), texNeve = grama(THREE);
  const semOpaco = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'gl_FragColor = vec4(outgoingLight, diffuseColor.a);'); };
  const pintado = (s) => { // um canal da textura por material; a cor vem dos vértices
    s.vertexShader = 'attribute float tipo; varying float vTipo;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vTipo = tipo;');
    s.fragmentShader = 'varying float vTipo;\n' + s.fragmentShader.replace('#include <map_fragment>', `vec4 q = texture2D(map, vMapUv); vec3 cru = vColor.rgb;
      diffuseColor.rgb *= vTipo < 0.5 ? 0.78 + 0.44 * q.r : vTipo < 1.5 ? 0.58 + 0.8 * q.g : vTipo < 2.5 ? 0.52 + 0.95 * q.b : 0.86 + 0.28 * q.r;`)
      .replace('#include <emissivemap_fragment>', 'if (vTipo > 3.5) { diffuseColor.rgb = vec3(0.0); totalEmissiveRadiance = cru * (0.82 + 0.36 * q.r); }');
    semOpaco(s);
  };
  const aoVento = (s) => {
    s.uniforms.uTempo = tempo;
    s.vertexShader = 'uniform float uTempo;\nattribute float vento;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      transformed.xz += vento * 0.17 * vec2(sin(uTempo * 2.6 + position.x * 1.7 + position.z * 1.3 + position.y * 1.5), cos(uTempo * 1.9 + position.x + position.y));`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\n normal *= faceDirection;\n#endif');
  };
  const base = new THREE.MeshLambertMaterial({ map: texParede, vertexColors: true }), comVento = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  base.shadowSide = THREE.DoubleSide; // sem isso a luz vaza pelas emendas da muralha
  base.onBeforeCompile = pintado; comVento.onBeforeCompile = aoVento;
  for (const [id, a] of A.massas) {
    const t = id.split(':')[0], vento = t === 'flora', alto = t === 'alto', g = new THREE.BufferGeometry(); let mat = vento ? comVento : base;
    if (alto) { mat = base.clone(); mat.onBeforeCompile = pintado; } // o que tapa o jogador tem material só seu
    for (const [n, q, k] of [['position', 'pos', 3], ['normal', 'nor', 3], ['color', 'cor', 3], ...(vento ? [['vento', 'vento', 1]] : [['uv', 'uv', 2], ['tipo', 'tipo', 1]])]) g.setAttribute(n, new THREE.Float32BufferAttribute(a[q], k));
    g.setIndex(a.ind);
    const m = new THREE.Mesh(g, mat); m.name = id; m.matrixAutoUpdate = false; m.castShadow = m.receiveShadow = !vento; grupo.add(m); if (alto) obstrui.push(m);
  }

  // ---- Chão: neve, calçada e o gelo do lago ----
  {
    const LADO = P.TAM + 2 * P.MARGEM, RES = 512, d = new Uint8Array(RES * RES * 4), k = LADO / RES, oc = new Float32Array(RES * RES), tmp = new Float32Array(RES * RES), raio = 4;
    for (let j = 0; j < RES; j++) for (let i = 0; i < RES; i++) { const x = (i + 0.5) * k - P.MARGEM, z = (j + 0.5) * k - P.MARGEM; if (x > 0 && z > 0 && x < 80 && z < 80) oc[j * RES + i] = P.ocup[Math.floor(z * 2) * 160 + Math.floor(x * 2)] === 1 || Math.abs(P.fora(x, z)) < 1.1 ? 1 : 0; }
    for (let p = 0; p < 2; p++) { // desfoque simples, duas vezes
      for (let j = 0; j < RES; j++) for (let i = raio; i < RES - raio; i++) { let s = 0; for (let q = -raio; q <= raio; q++) s += oc[j * RES + i + q]; tmp[j * RES + i] = s / (2 * raio + 1); }
      for (let j = raio; j < RES - raio; j++) for (let i = 0; i < RES; i++) { let s = 0; for (let q = -raio; q <= raio; q++) s += tmp[(j + q) * RES + i]; oc[j * RES + i] = s / (2 * raio + 1); }
    }
    for (let j = 0; j < RES; j++) for (let i = 0; i < RES; i++) { // R beira da rua, G prédio perto, B beira do lago, A mancha larga
      const x = (i + 0.5) * k - P.MARGEM, z = (j + 0.5) * k - P.MARGEM, n = (j * RES + i) * 4;
      d[n] = 255 * Math.min(1, Math.max(0, 0.5 - P.beiraDaRua(x, z) / 4)); d[n + 1] = 255 * oc[j * RES + i]; d[n + 2] = 255 * Math.min(1, Math.max(0, 0.5 - P.distLago(x, z) / 6)); d[n + 3] = 255 * (0.6 * P.ruido(x / 7, z / 7) + 0.4 * P.ruido(x / 2.6, z / 2.6));
    }
    const mapa = new THREE.DataTexture(d, RES, RES); mapa.magFilter = mapa.minFilter = THREE.LinearFilter; mapa.needsUpdate = true;
    const n = LADO, pos = [], ind = [], g = new THREE.BufferGeometry();
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) pos.push(i - P.MARGEM, P.relevo(i - P.MARGEM, j - P.MARGEM), j - P.MARGEM);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1; ind.push(a, c, b, b, c, c + 1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals();
    const mat = new THREE.MeshLambertMaterial();
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { tLaje: { value: texLaje }, tNeve: { value: texNeve }, tParede: { value: texParede }, tMapa: { value: mapa }, uTempo: tempo });
      s.vertexShader = 'varying vec2 vChao;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vChao = position.xz;');
      s.fragmentShader = 'varying vec2 vChao;\nuniform float uTempo;\nuniform sampler2D tLaje, tNeve, tParede, tMapa;\n' + s.fragmentShader.replace('#include <map_fragment>', `
        vec4 mk = texture2D(tMapa, (vChao + ${P.MARGEM.toFixed(1)}) / ${LADO.toFixed(1)});
        vec4 laje = texture2D(tLaje, vChao / ${Tex.LADO_LAJE.toFixed(1)});
        float g1 = texture2D(tNeve, vChao / 6.0).a, g2 = texture2D(tNeve, vec2(vChao.y - vChao.x * 0.6, vChao.x + vChao.y * 0.6) / 15.0).a;
        float beira = (0.5 - mk.r) * 4.0 + (mk.a - 0.5) * 0.7, longe = smoothstep(33.5, 42.0, max(abs(vChao.x - 40.0), abs(vChao.y - 40.0)));
        vec3 neve = mix(vec3(0.50, 0.60, 0.73), vec3(0.70, 0.77, 0.85), smoothstep(0.25, 0.7, mk.a * 0.6 + g2 * 0.45)) * (0.90 + 0.14 * g1);
        float dobra = sin((vChao.y * 0.8 + vChao.x * 0.45) * 3.4 + g2 * 8.0 + sin(vChao.x * 0.45) * 1.7); neve *= 1.0 + 0.035 * dobra * smoothstep(0.4, 1.6, beira);
        vec3 rua = laje.rgb * mix(vec3(0.95, 0.96, 0.98), vec3(1.05, 1.02, 0.99), smoothstep(0.3, 0.7, mk.a)) * (0.92 + 0.14 * g2);
        float coberta = smoothstep(0.64, 0.86, mk.a + (g1 - 0.5) * 0.5) * 0.85; // neve que voltou a cair na calçada
        float naRua = smoothstep(0.10, -0.10, beira + (0.5 - laje.a) * 0.35) * (1.0 - coberta) * (1.0 - smoothstep(0.45, 1.0, longe + (0.5 - laje.a) * 0.3));
        vec3 pisada = neve * mix(1.0, 0.86, smoothstep(0.5, -0.4, beira)); // trilha batida fora dos portões
        vec3 cor = mix(pisada, rua, naRua) * (1.0 - vec3(0.34, 0.28, 0.20) * smoothstep(0.1, 0.75, mk.g));
        float fundo = (mk.b - 0.5) * 6.0 + (mk.a - 0.5) * 0.7, gelo = smoothstep(-0.12, 0.12, fundo);
        float r1 = texture2D(tParede, vChao / 11.0).a, r2 = texture2D(tParede, vChao.yx / 6.3 + 0.37).a * 0.5;
        vec3 lago = mix(vec3(0.33, 0.56, 0.72), vec3(0.15, 0.36, 0.54), smoothstep(0.2, 3.0, fundo + (g2 - 0.5) * 3.0)); lago = mix(lago, vec3(0.62, 0.80, 0.90), max(r1, r2) * 0.75);
        lago = mix(lago, neve, smoothstep(0.62, 0.8, mk.a + (g1 - 0.5) * 0.35) * 0.55); lago *= 0.94 + 0.12 * g1;
        cor = mix(cor, lago, gelo); cor = mix(cor, vec3(0.74, 0.82, 0.90), smoothstep(0.35, 0.05, abs(fundo + 0.1)) * 0.8);
        diffuseColor.rgb *= cor;`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec2 p = vChao * 0.16; float w = p.y * 1.5 + 0.9 * sin(p.x * 1.1 + uTempo * 0.13) + 0.5 * sin(p.x * 2.7 - uTempo * 0.21); // a aurora do céu, refletida no gelo
          float f1 = pow(0.5 + 0.5 * sin(w * 2.0 + uTempo * 0.1), 5.0), f2 = pow(0.5 + 0.5 * sin(w * 2.0 + 1.5 + uTempo * 0.07), 6.0), risco = 0.7 + 0.3 * sin(vChao.x * 3.0 + 2.0 * sin(vChao.y * 0.6));
          totalEmissiveRadiance += gelo * smoothstep(0.3, 2.0, fundo) * risco * (f1 * vec3(0.03, 0.22, 0.14) + f2 * vec3(0.13, 0.05, 0.21)); }`);
    };
    const m = new THREE.Mesh(g, mat); m.name = 'terreno'; m.receiveShadow = true; m.matrixAutoUpdate = false; grupo.add(m);
  }
  let chao; // malha só para o toque: inclui a escada, não é desenhada
  {
    const n = P.TAM, pos = [], ind = [], g = new THREE.BufferGeometry();
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) pos.push(i, P.altura(i, j), j);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1; ind.push(a, c, b, b, c, c + 1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind);
    chao = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ visible: false })); chao.name = 'chao-toque'; grupo.add(chao);
  }

  // ---- Manchas de luz no chão: quente das casas, azul das tochas ----
  {
    const pos = [], uv = [], ind = []; A.brilhos.forEach(([x, z, r, azul], k) => { const y = P.altura(x, z) + 0.07; for (const [a, b] of [[-1, -1], [-1, 1], [1, 1], [1, -1]]) { pos.push(x + a * r, y, z + b * r); uv.push(a, b, azul, k * 1.7); } const o = k * 4; ind.push(o, o + 1, o + 2, o, o + 2, o + 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(uv, 4)); g.setIndex(ind);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, uniforms: { t: tempo }, vertexShader: 'attribute vec4 q; varying vec4 v; void main() { v = q; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec4 v; uniform float t; void main() { float k = max(0.0, 1.0 - length(v.xy)); gl_FragColor = vec4(mix(vec3(1.0, 0.55, 0.22), vec3(0.22, 0.62, 1.0), v.z), k * k * (3.0 - 2.0 * k) * 0.5 * (0.9 + 0.1 * sin(t * 6.0 + v.w) * sin(t * 3.7 + v.w * 2.0)));\n#include <colorspace_fragment>\n}' }));
    m.name = 'luz-no-chao'; m.matrixAutoUpdate = false; grupo.add(m);
  }

  // ---- Fumaça das chaminés e neve caindo ----
  const pontos = (nome, ordem, p, q, vertice, cor) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); if (q) g.setAttribute('q', new THREE.Float32BufferAttribute(q, 2));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: tempo }, vertexShader: `${q ? 'attribute vec2 q;' : ''} uniform float t; varying float a; void main() { ${vertice} }`, fragmentShader: `varying float a; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(${cor}, smoothstep(1.0, 0.1, r) * a);\n#include <colorspace_fragment>\n}` }));
    m.name = nome; m.renderOrder = ordem; m.frustumCulled = false; grupo.add(m); };
  { const p = [], q = []; for (const [x, y, z, e] of A.fumaca) for (let i = 0; i < 5; i++) { p.push(x, y, z); q.push(i / 5 + rnd() * 0.1, e); }
    pontos('fumaca', 2.6, p, q, 'float k = fract(q.x + t * 0.11); vec3 p = position + q.y * vec3(k * k * 1.2 + 0.15 * sin(k * 7.0 + q.x * 30.0), k * 2.4, -0.3 * k); vec4 m = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = (420.0 + 1300.0 * k) * q.y / -m.z; a = smoothstep(0.0, 0.18, k) * (1.0 - k) * 0.32;', '0.36, 0.41, 0.50'); }
  { const p = []; for (let i = 0; i < 300; i++) p.push(rnd() * 44, rnd() * 15, rnd() * 48); // bloco de neve em volta do ponto que a câmera olha
    pontos('neve', 2.7, p, null, `float s = fract(position.x * 7.3 + position.z * 3.1); vec3 f = -vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]), o = cameraPosition + f * max(0.0, (cameraPosition.y - 1.0) / max(0.2, -f.y)); vec3 B = vec3(44.0, 15.0, 48.0); o -= vec3(22.0, 2.0, 28.0);
      vec3 p = position + t * vec3(0.5, -1.5, 0.2) * (0.7 + 0.6 * s); p.xz += 0.6 * vec2(sin(t * 0.8 + s * 40.0), cos(t * 0.6 + s * 60.0)); p = o + mod(p - o, B); a = smoothstep(0.0, 2.0, p.y - o.y) * smoothstep(15.0, 12.0, p.y - o.y) * 0.85; vec4 m = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = (170.0 + 190.0 * s) / -m.z;`, '0.93, 0.97, 1.0'); }

  // ---- Portais, placas e luz ----
  const luzes = P.portais.map((p) => { const l = criarPortal(THREE, p.x + 0.5, P.altura(p.x + 0.5, p.z + 0.5) + 0.06, p.z + 0.5); grupo.add(l.objeto); return l; });
  P.PORTOES.forEach((g, i) => { /* portões de lado: mais alto, para a torre não tapar a placa nem a placa tapar o guarda */ const m = criarPlaca(THREE, P.portais[i].para, g.x, P.altura(g.x, g.z) + (i % 2 ? 6.5 : 4.2), g.z, { r: g.r, meia: 1.4, braco: i % 2 ? 0.45 : 0 }); grupo.add(m); obstrui.push(m); });
  grupo.add(new THREE.HemisphereLight(0xe3ecfa, 0xa9b8d2, 2.15));
  const sol = new THREE.DirectionalLight(0xfff0da, 1.6);
  sol.position.set(40 - 42, 70, 40 + 34); sol.target.position.set(40, 0, 40); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.intensity = 0.66;
  Object.assign(sol.shadow.camera, { left: -52, right: 52, top: 48, bottom: -48, near: 5, far: 160 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.06;
  sol.shadow.autoUpdate = false; sol.shadow.needsUpdate = true; // a sombra é calculada uma vez só
  grupo.add(sol, sol.target);

  return {
    id: 'alvorada', nome: 'Alvorada Branca', portais: P.portais.map(({ volta, ...p }) => ({ ...p, chega: { ...p.chega } })), grupo, tamanho: P.TAM, anda: P.anda, altura: P.altura, area: P.area, inicio: { ...P.inicio }, pontos: P.pontos.map((p) => ({ ...p })), chao, obstrui,
    atualizar(dt) { tempo.value = (tempo.value + dt) % 6283; for (const l of luzes) l.atualizar(dt); },
  };
}
