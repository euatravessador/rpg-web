// Miragem, a cidade do deserto. Devolve o mesmo que a capital: docs/CONTRATOS.md, "Módulos da M1".
import * as P from './planta.js';
import * as Tex from './texturas.js';
import { grama, agua } from '../capital/texturas.js';
import { criarPecas, C, PANOS, lin, mist, vezes, REBOCO, PEDRA, MADEIRA, LISO } from './pecas.js';
import { criarPortal } from '../portal.js';
import { criarPlaca } from '../placa.js';

export async function criarMiragem(THREE) {
  const grupo = new THREE.Group(), tempo = { value: 0 }, rnd = P.sorteio(77), K = criarPecas(THREE);
  grupo.name = 'miragem';
  const { em, local, forma, matriz, bloco, caixa, vara, tubo, bola, bolinha, chapa, deitada, arcada, vao, toldo, tapete, jarro, cesto } = K;
  const lado4 = (x, z) => `${x < 40 ? 0 : 1}${z < 40 ? 0 : 1}`;
  const panoGeo = new THREE.PlaneGeometry(1, 1, 2, 5).translate(0, -0.5, 0);
  const pano = (x, y, z, w, h, cor, marca = null) => forma(panoGeo, matriz(x, y, z, 0, w, h, 1), (a, b) => (marca && (b > -0.12 || b < -0.85) ? marca : cor), LISO, (a, b) => -b);
  const FL = [lin('#c98b84'), lin('#e2d3b4'), lin('#c59a6a')];

  // ---- Casas ---- vizinhas dividem a malha, de duas em duas
  const blocos = [];
  P.casas.forEach((q, k) => {
    const x = (q.x0 + q.x1) / 2, z = (q.z0 + q.z1) / 2;
    let b = blocos.find((o) => o.n < 2 && Math.hypot(o.x - x, o.z - z) < 6.6);
    if (!b) blocos.push((b = { id: `alto:casa-${k}`, x, z, n: 0 }));
    b.n++; K.casa(q, k, b.id);
  });
  const perto = (x, z) => {
    let m = null;
    for (const b of blocos) { const d = Math.hypot(b.x - x, b.z - z); if (d < 6 && (!m || d < m.d)) m = { d, id: b.id }; }
    return m ? m.id : `alto:palmas-${Math.floor(x / 27)}-${Math.floor(z / 27)}`;
  };
  const areia = (y, a = C.pedra) => mist(mist(a, C.base, 0.4), a, y / 1.6);
  const friso = (w, y, z, cores, n, e = 0.3) => { for (let i = 0; i < n; i++) forma(chapa, matriz((i + 0.5) * w / n - w / 2, y, z, 0, w / n * 0.92, e, 1), cores[i % cores.length], LISO); };

  // ---- Muralha ----
  const merlao = (x, y, z, ry = 0) => { caixa(x, y, z, 0.86, 0.42, 0.5, C.pedra, PEDRA, ry); caixa(x, y + 0.42, z, 0.44, 0.34, 0.5, C.pedraC, PEDRA, ry); };
  function torre(id, x, z, y, w, d, h, ry, { rec = 0.3, enfeite = true, cor = 0 } = {}) {
    em(id, x, y, z, ry, () => {
      bloco(0, -1.2, 0, w, h + 1.2, d, (a, b) => areia(b), PEDRA, 0.14, rec); const W = w - 2 * rec, D = d - 2 * rec;
      bloco(0, h - 0.05, 0, W + 0.5, 0.5, D + 0.5, C.pedraC, PEDRA, 0.16); forma(deitada, matriz(0, h + 0.47, 0, 0, W, 1, D), C.teto, REBOCO);
      for (const s of [-1, 1]) { const n = Math.max(2, Math.round(W / 1.25)), m = Math.max(2, Math.round(D / 1.25)); for (let i = 0; i < n; i++) merlao(-W / 2 + (i + 0.5) * W / n, h + 0.45, s * D / 2); for (let i = 0; i < m; i++) if (i > 0 && i < m - 1) merlao(s * W / 2, h + 0.45, -D / 2 + (i + 0.5) * D / m, Math.PI / 2); }
      if (enfeite) for (const g of [0, Math.PI]) local(0, 0, 0, g, () => { friso(W * 0.9, h - 0.5, D / 2 + 0.05 + 0.02 * rec, [C.turquesa, C.creme, C.terracota, C.creme], 8); for (let i = 0; i < 3; i++) forma(chapa, matriz(0, h * 0.42 + i * 0.75, d / 2 - rec * (0.42 + i * 0.75 / h) + 0.05, 0, 0.42, 0.42, 1, -rec / h, Math.PI / 4), cor ? C.terracota : C.turquesa, LISO); });
    });
  }
  {
    const trecho = (id, x0, z0, x1, z1) => {
      const deitado = z0 === z1, l = deitado ? x1 - x0 : z1 - z0, n = Math.max(1, Math.round(l / 6.2)), fx = x0 === 7 ? -1 : 1, fz = z0 === 7 ? -1 : 1;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, topo = (z < 34 ? P.ALTO : 0) + 3.7 + (i % 2) * 0.12, giro = deitado ? (fz > 0 ? 0 : Math.PI) : fx * Math.PI / 2;
        em(id, x, topo > 6 ? P.ALTO : 0, z, giro, () => { const y = topo > 6 ? topo - P.ALTO : topo; // frente = lado de fora
          bloco(0, -4, 0, l / n + 0.02, y + 4, 1.9, (a, b) => areia(b), PEDRA, 0.1, 0.02); bloco(0, y - 0.55, 0, l / n + 0.04, 0.3, 2.14, C.pedraC, PEDRA, 0.08);
          caixa(0, y, 0.78, l / n, 0.3, 0.34, C.pedra, PEDRA); const m = Math.round(l / n / 1.5); for (let j = 0; j < m; j++) merlao(((j + 0.5) / m - 0.5) * l / n, y + 0.28, 0.78);
          bloco(l / n / 2, -4, 0, 0.9, y + 3.3, 2.7, (a, b) => areia(b), PEDRA, 0.12, 0.12); });
      }
    };
    const { a, b } = P.MURO;
    for (const g of P.PORTOES) {
      const deitado = g.z === a || g.z === b, y = P.altura(g.x, g.z), id = `alto:portao-${g.nome}`, fim = b - 2;
      if (deitado) { trecho(`alto:muro-${g.nome}-0`, a + 2, g.z, g.x - 6, g.z); trecho(`alto:muro-${g.nome}-1`, g.x + 6, g.z, fim, g.z); } else { trecho(`alto:muro-${g.nome}-0`, g.x, a + 2, g.x, g.z - 6); trecho(`alto:muro-${g.nome}-1`, g.x, g.z + 6, g.x, fim); }
      for (const s of [-1, 1]) torre(id, g.x + (deitado ? s * 4.5 : 0), g.z + (deitado ? 0 : s * 4.5), y, 3.7, 4.2, 6.2, g.r, { rec: 0.42, cor: s > 0 });
      em(id, g.x, y, g.z, g.r, () => { // travessão em arco, disco de sol e folhas abertas para fora
        if (!deitado) caixa(0, 5.8, -1.25, 0.22, 0.8, 0.55, C.madeira, MADEIRA); // sustenta o braço da placa
        bloco(0, 4.3, 0, 6.2, 1.35, 2.3, C.pedra, PEDRA, 0.1); bloco(0, 5.6, 0, 6.6, 0.35, 2.7, C.pedraC, PEDRA, 0.12);
        for (const s of [-1, 1]) { for (const t of [0, 1, 2]) bloco(s * (2.4 - t * 0.42), 3.55 + t * 0.26, 0, 0.62, 0.8 - t * 0.02, 2.1, C.pedra, PEDRA, 0.06); local(s * 2.45, 0, 1.0, s * 1.2, () => { bloco(-s * 1.05, 0, 0, 2.1, 3.7, 0.16, C.madeira, MADEIRA, 0.03); for (const h of [0.6, 1.8, 3]) caixa(-s * 1.05, h, 0, 2.14, 0.16, 0.22, C.turquesa, LISO); }); }
        for (const f of [0, Math.PI]) local(0, 0, 0, f, () => { friso(5.4, 5.28, 1.17, [C.turquesa, C.creme], 14, 0.24); forma(tubo(14), matriz(0, 4.85, 1.12, 0, 0.5, 0.14, 0.5, Math.PI / 2), C.ouro, LISO); forma(tubo(14), matriz(0, 4.85, 1.2, 0, 0.3, 0.14, 0.3, Math.PI / 2), C.terracota, LISO); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) forma(chapa, matriz(s * (0.85 + k * 0.42), 4.85 - k * 0.07, 1.17, 0, 0.36, 0.36 - k * 0.07, 1), k % 2 ? C.turqC : C.turquesa, LISO); });
      });
    }
    for (const x of [a, b]) for (const z of [a, b]) torre(`alto:torre-${x}-${z}`, x, z, z === a ? P.ALTO : 0, 5, 5, z === a ? 6.4 : 5.6, 0, { rec: 0.35 });
  }

  // ---- Paredão entre as duas cidades, com as escadas dos becos ----
  {
    const Y = P.ALTO + 0.08, faces = [];
    const seg = (x0, x1, z, id) => {
      let c = [x0]; for (const b of P.BECOS) if (b.z1 === z + 1 && b.x0 > x0 && b.x1 < x1) c.push(b.x0 - 1, b.x1 + 1); c.push(x1);
      for (let i = 0; i < c.length; i += 2) {
        const n = Math.max(1, Math.round((c[i + 1] - c[i]) / 4)), l = (c[i + 1] - c[i]) / n;
        for (let k = 0; k < n; k++) em(id, c[i] + (k + 0.5) * l, 0, z + 0.5, 0, () => {
          bloco(0, -0.3, 0, l + 0.01, Y + 0.3, 1.02, (a, b) => areia(b), PEDRA, 0.05); bloco(0, Y - 0.32, 0.04, l + 0.02, 0.28, 1.16, C.pedraC, PEDRA, 0.05); caixa(0, Y, 0.3, l, 0.42, 0.36, C.pedraC, PEDRA);
          bloco(-l / 2, -0.3, 0.12, 0.62, Y + 0.95, 1.1, (a, b) => areia(b), PEDRA, 0.08, 0.05); bloco(-l / 2, Y + 0.65, 0.12, 0.78, 0.16, 0.9, C.pedraC, PEDRA, 0.05); if (l > 2.6 && (k + i) % 2 === 0 && !(z === 30 && c[i] > 40)) { arcada(0, 0.1, 0.52, 1.3, 2.1, { e: 0.16, p: 0.1, fundo: [C.turquesa, C.terracota][(k + i / 2) % 2] }); }
          faces.push(1);
        });
      }
    };
    seg(8, 25, 33, 'alto:paredao-o'); seg(25, 53, 30, 'alto:paredao-c'); seg(53, 72, 27, 'alto:paredao-l');
    for (const [x, z0, z1, id] of [[24.5, 30, 34, 'alto:paredao-o'], [52.5, 27, 31, 'alto:paredao-c']]) em(id, x, 0, (z0 + z1) / 2, 0, () => { bloco(0, -0.3, 0, 1.03, Y + 0.31, z1 - z0, (a, b) => areia(b), PEDRA, 0.05); caixa(0.3, Y, 0, 0.36, 0.42, z1 - z0, C.pedraC, PEDRA); });
    P.BECOS.forEach((b, i) => {
      const id = ['alto:paredao-o', 'alto:paredao-c', 'alto:paredao-l'][i], w = b.x1 - b.x0, x = (b.x0 + b.x1) / 2;
      for (const s of [-1, 1]) em(id, x + s * (w / 2 + 0.5), 0, (b.z0 + b.z1) / 2, 0, () => { bloco(0, -0.3, 0, 1, Y + 0.3, 6, (a, q) => areia(q), PEDRA, 0.05); caixa(-s * 0.32, Y, 0, 0.34, 0.5, 6, C.pedraC, PEDRA); });
      em(`baixo:${lado4(x, 20)}`, x, 0, b.z0, 0, () => { for (let k = 0; k < 12; k++) bloco(0, -0.2, k * 0.5 + 0.25, w, P.ALTO * (1 - (k + 0.5) / 12) + 0.2, 0.5, k % 2 ? C.pedraC : vezes(C.pedraC, 0.93), PEDRA, 0.05); });
      for (const s of [-1, 1]) em(id, x + s * (w / 2 + 0.5), 0, b.z1 + 0.1, 0, () => { bloco(0, -0.3, 0, 1.2, 1.5, 1, C.pedraC, PEDRA, 0.1); jarro(0, 1.2, 0, 0.8, C.terracota, C.creme); });
    });
    // toldos dos becos: panos esticados de parede a parede
    const cobre = (id, x0, x1, lista, k) => lista.forEach(([z, y, c], i) => {
      const w = x1 - x0; em(id, 0, 0, 0, 0, () => { toldo(matriz((x0 + x1) / 2, y, z, Math.PI / 2, c, 1, w, 0, (i % 2 ? 0.07 : -0.05)), 5, [PANOS[(k + i * 3) % 8], i % 2 ? C.creme : vezes(PANOS[(k + i * 3) % 8], 1.18)], 0.32, 0.9); for (const e of [-c / 2, c / 2]) forma(tubo(4, 1, false), matriz(x0, y, z + e, 0, 0.018, w, 0.018, 0, -Math.PI / 2), C.madeiraE, LISO, () => 0); });
    });
    P.BECOS.forEach((b, i) => cobre(`pano:beco-${i}`, b.x0 - 1.1, b.x1 + 1.1, [0, 1, 2, 3].map((k) => [b.z0 + 0.6 + k * 1.75, 6.5 - k * 0.42, 1.35]), i * 2));
    cobre('pano:beco-3', 13, 18, [[38.4, 3.5, 1.5], [40.5, 3.7, 1.4], [42.4, 3.4, 1.2]], 1);
    cobre('pano:beco-4', 59.5, 64.9, [[42.4, 3.7, 1.5], [44.6, 3.5, 1.4], [49, 3.8, 1.5], [51, 3.6, 1.3]], 4);
  }

  // ---- Templo antigo: dois torreões inclinados, disco de sol e obeliscos ----
  {
    const { x0, x1, z0, z1 } = P.TEMPLO, id = 'alto:templo', x = (x0 + x1) / 2, w = x1 - x0, y = P.ALTO;
    em(id, x, y, z0, 0, () => {
      bloco(0, -0.2, 2, w - 1, 4.2, 4, (a, b) => areia(b), PEDRA, 0.14, 0.12); bloco(0, 3.95, 2, w - 0.8, 0.5, 4.1, C.pedraC, PEDRA, 0.18); bloco(0, 4.4, 1.6, w * 0.5, 1.2, 2.6, C.pedra, PEDRA, 0.14, 0.1);
      for (let k = 0; k < 5; k++) forma(tubo(8, 0.86, true), matriz(-w * 0.2 + k * w * 0.1, 4.42, 3.4, 0, 0.26, 1.2, 0.26), k % 2 ? C.pedraC : C.pedra, PEDRA);
      for (const s of [-1, 1]) local(s * (w / 2 - 2.4), 0, z1 - z0 - 1.1, 0, () => {
        bloco(0, -0.2, 0, 4.8, 7.2, 2.2, (a, b) => areia(b, C.pedraC), PEDRA, 0.16, 0.42); bloco(0, 6.9, 0, 4.4, 0.3, 1.8, C.terracota, REBOCO, 0.1); bloco(0, 7.15, 0, 4.7, 0.55, 2.05, C.pedraC, PEDRA, 0.2); friso(3.9, 7.42, 1.04, [C.turquesa, C.creme, C.terracota, C.creme], 12, 0.3);
        for (let l = 0; l < 3; l++) for (let c = 0; c < 5; c++) { const h = 1.5 + l * 1.65, zf = 1.13 - 0.42 * h / 7.2, t = (l * 5 + c * 3 + (s > 0 ? 1 : 0)) % 4, cor = vezes(C.pedraE, 0.86), gx = (c - 2) * 0.72; // sinais entalhados, inventados aqui
          const p = (a, b, sx, sy, rz = 0) => forma(chapa, matriz(gx + a, h + b, zf + 0.02, 0, sx, sy, 1, -0.06, rz), cor, LISO);
          if (t === 0) { p(0, 0.2, 0.34, 0.34, 0.785); p(0, -0.3, 0.1, 0.5); } else if (t === 1) { p(0, 0.3, 0.46, 0.1); p(0, 0.05, 0.34, 0.1); p(0, -0.2, 0.46, 0.1); p(0, -0.42, 0.2, 0.12); } else if (t === 2) { p(-0.12, 0, 0.1, 0.8); p(0.14, 0.2, 0.26, 0.1, 0.5); p(0.14, -0.1, 0.26, 0.1, 0.5); } else { p(0, 0.28, 0.26, 0.26); p(0, -0.15, 0.4, 0.1, 0.6); p(0, -0.15, 0.4, 0.1, -0.6); }
        }
        for (const t of [-1.3, 1.3]) { vara([t, 0, 1.25], [t, 7.9, 1.25], 0.07, C.madeira, MADEIRA, 6, 0.7); forma(bolinha, matriz(t, 7.95, 1.25, 0, 0.14), C.ouro, LISO); }
      });
      const zf = z1 - z0 - 1.1; bloco(0, 4.2, zf, 3.8, 1.3, 1.8, C.pedraC, PEDRA, 0.12); bloco(0, 5.4, zf, 4.1, 0.4, 2.1, C.pedraC, PEDRA, 0.16); friso(3, 5.12, zf + 0.92, [C.terracota, C.creme, C.turquesa, C.creme], 12, 0.26); forma(tubo(16), matriz(0, 4.78, zf + 0.88, 0, 0.42, 0.1, 0.42, Math.PI / 2), C.ouro, LISO);
      bloco(0, 0, zf + 0.2, 3.2, 4.2, 0.5, C.escuro, LISO, 0.02); for (const s of [-1, 1]) bloco(s * 1.35, 0, zf + 0.6, 0.6, 4.3, 0.7, C.pedra, PEDRA, 0.06); bloco(0, 0, zf + 0.5, 2.1, 3.5, 0.2, C.turquesa, MADEIRA, 0.03); for (const s of [-0.5, 0.5]) for (let k = 0; k < 4; k++) forma(chapa, matriz(s, 0.55 + k * 0.8, zf + 0.61, 0, 0.7, 0.5, 1), k % 2 ? C.ouro : C.terracota, LISO); bloco(0, 0, zf + 1.3, 3.6, 0.16, 0.9, C.pedraC, PEDRA, 0.05);
    });
    for (const s of [-1, 1]) for (const t of [-1.3, 1.3]) em(`flora:${lado4(x, 10)}`, x + s * (w / 2 - 2.4) + t, y, z1 + 0.15, 0, () => pano(0, 7.7, 0.06, 0.62, 2.3, s * t > 0 ? C.turquesa : C.terracota));
    for (const [a, b] of P.OBELISCOS) em('alto:templo', a, y, b, 0, () => { bloco(0, 0, 0, 1.7, 0.5, 1.7, C.pedraC, PEDRA, 0.1); bloco(0, 0.5, 0, 1.15, 0.3, 1.15, C.pedra, PEDRA, 0.08); forma(tubo(4, 0.66, false), matriz(0, 0.8, 0, Math.PI / 4, 0.62, 5, 0.62), C.pedraC, PEDRA); forma(tubo(4, 0.02, false), matriz(0, 5.8, 0, Math.PI / 4, 0.42, 0.7, 0.42), C.ouro, LISO); for (let k = 0; k < 5; k++) for (let g = 0; g < 4; g++) local(0, 0, 0, g * Math.PI / 2, () => forma(chapa, matriz(0, 1.5 + k * 0.8, 0.45 - 0.03 * (k + 0.8), 0, 0.26, 0.3, 1, -0.04, k % 2 ? 0.785 : 0), vezes(C.pedraE, 0.9), LISO)); });
  }

  // ---- Palácio: galeria de arcos, cúpula turquesa e duas torres ----
  {
    const { x0, x1, z0 } = P.PALACIO, id = 'alto:palacio', w = x1 - x0, cal = C.barro[5], cor = (a, b) => mist(mist(cal, C.base, 0.35), cal, b / 1.6);
    em(id, (x0 + x1) / 2, P.ALTO, z0, 0, () => {
      bloco(0, -0.2, 2.3, w - 1, 4.4, 4.4, cor, REBOCO, 0.14, 0.05); bloco(0, 4.1, 2.3, w - 0.8, 0.45, 4.6, C.pedraC, REBOCO, 0.12); forma(deitada, matriz(0, 4.57, 2.3, 0, w - 1, 1, 4.2), C.teto, REBOCO); for (let k = 0; k < 13; k++) { const x = (k - 6) * 1.26; if (Math.abs(x) > 3.2) merlao(x, 4.52, 4.35); }
      bloco(0, -0.2, 3, 6.4, 6.2, 5.4, cor, REBOCO, 0.16, 0.06); bloco(0, 5.8, 3, 6.8, 0.4, 5.8, C.pedraC, REBOCO, 0.14); K.cupula(0, 6.1, 2.9, 2.35, C.turquesa); friso(5.8, 5.52, 5.69, [C.turquesa, C.creme, C.terracota, C.creme], 16, 0.32); for (const s of [-1, 1]) K.cupula(s * 2.7, 6.1, 5.1, 0.42, C.ouro);
      arcada(0, 0, 5.68, 2.2, 3.9, { e: 0.36, p: 0.2, cor: C.turqC }); forma(vao(2, 3.6), matriz(0, 0, 5.74), C.madeira, MADEIRA); forma(chapa, matriz(0, 1.7, 5.76, 0, 0.07, 3.4, 1), C.escuro, LISO); for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) for (const t of [0.35, 0.72]) forma(chapa, matriz(s * t, 0.6 + k * 0.85, 5.77, 0, 0.24, 0.5, 1), C.ouro, LISO); K.janela(s * 2.3, 2.9, 5.68, 1, C.turquesa, 1.1); }
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const x = s * (4 + k * 1.55); arcada(x, 0, 5.1, 1.1, 2.9, { e: 0.14, p: 0.14, cor: C.creme, fundo: C.sombra }); caixa(x, 2.95, 4.8, 1.56, 0.62, 0.62, cal, REBOCO); for (const t of [-0.78, 0.78]) { forma(tubo(7, 0.85, false), matriz(x + t, 0.2, 5.12, 0, 0.16, 2.3, 0.16), C.pedraC, PEDRA); bloco(x + t, 2.45, 5.12, 0.42, 0.2, 0.42, C.turquesa, LISO, 0.05); bloco(x + t, 0, 5.12, 0.46, 0.22, 0.46, C.pedraC, PEDRA, 0.05); } }
      bloco(0, 3.5, 4.8, w - 2, 0.22, 0.9, C.pedraC, REBOCO, 0.06); bloco(0, 0, 6.1, 3.4, 0.18, 1, C.pedraC, PEDRA, 0.05);
      for (const s of [-1, 1]) local(s * (w / 2 - 1.6), 0, 1.9, 0, () => { bloco(0, -0.2, 0, 3.1, 8.2, 3.1, cor, REBOCO, 0.16, 0.2); bloco(0, 7.8, 0, 3.2, 0.35, 3.2, C.pedraC, REBOCO, 0.12); for (const g of [0, 1, 2, 3]) local(0, 0, 0, g * Math.PI / 2, () => { arcada(0, 5.6, 1.4, 1, 1.7, { cor: C.turqC }); K.janela(0, 3, 1.48, 1, C.turquesa); friso(2.4, 7.5, 1.38, [C.turquesa, C.creme], 8, 0.26); }); K.cupula(0, 8.1, 0, 1.25, C.terracota); });
    });
  }

  // ---- Ferraria: oficina aberta com forno de barro ----
  {
    const { x0, x1, z0, z1 } = P.FERRARIA, id = 'alto:ferraria', cal = C.barro[6];
    em(id, x1 - 1.8, 0, (z0 + z1) / 2, -Math.PI / 2, () => {
      bloco(0, -0.2, 0, z1 - z0, 3.6, 3.4, (a, b) => mist(mist(cal, C.base, 0.45), cal, b / 1.4), REBOCO, 0.16, 0.05); for (const s of [-1, 1]) { bloco(0, 3.3, s * 1.5, z1 - z0, 0.5, 0.3, C.barro[2], REBOCO, 0.07); bloco(s * (z1 - z0 - 0.3) / 2, 3.3, 0, 0.3, 0.5, 3, C.barro[2], REBOCO, 0.07); } forma(deitada, matriz(0, 3.43, 0, 0, 5.2, 1, 3), C.teto, REBOCO);
      for (let k = 0; k < 6; k++) forma(tubo(6), matriz(-2 + (k % 3) * 0.32 + (k > 2 ? 0.16 : 0), 3.55 + (k > 2 ? 0.28 : 0), -0.9, 0, 0.16, 1.7, 0.16, Math.PI / 2), k % 2 ? C.madeira : C.madeiraC, MADEIRA); cesto(-0.3, 3.43, 0.6, 1, C.escuro); K.bloco(0.5, 3.43, 0.7, 0.7, 0.5, 0.6, C.madeira, MADEIRA, 0.05); // lenha e carvão no terraço
      arcada(-1.2, 0, 1.7, 1.2, 2.2); K.janela(1.2, 1.2, 1.7, 0, C.terracota); bloco(1.6, 3.4, -0.6, 1.1, 1.9, 1.1, C.barro[4], REBOCO, 0.1, 0.12); bloco(1.6, 5.2, -0.6, 1.1, 0.25, 1.1, C.escuro, LISO, 0.05);
      toldo(matriz(-0.6, 2.85, 2.9, 0, 4.2, 1, 2.5, 0.16), 7, [C.vinho, C.creme], 0.08); for (const s of [-2.6, 1.4]) vara([s, 0, 4.0], [s, 2.68, 4.0], 0.08, C.madeira, MADEIRA, 6);
      bloco(-0.9, 0, 2.9, 0.5, 0.55, 0.5, C.madeira, MADEIRA, 0.05); bloco(-0.9, 0.55, 2.9, 0.42, 0.28, 0.85, C.ferro, LISO, 0.05); // bigorna
      for (let k = 0; k < 4; k++) { vara([-2.6 + k * 0.32, 0.1, 1.9], [-2.6 + k * 0.32, 1.7, 1.76], 0.035, C.madeiraC); forma(tubo(4, 0.05, false), matriz(-2.6 + k * 0.32, 1.68, 1.76, 0, 0.1, 0.45, 0.04), lin('#a9adad'), LISO); }
      local(2, 0, 3, 0, () => { forma(K.torno([[1.05, 0], [1.1, 0.5], [0.95, 1.1], [0.62, 1.55], [0.3, 1.8], [0.3, 2.1], [0, 2.05]], 12), matriz(0, 0, 0), (a, b) => mist(C.base, cal, b / 1.4), REBOCO); arcada(0, 0.35, 1.02, 0.6, 0.75, { e: 0.14, p: 0.12, cor: C.terracota, fundo: C.sombra }); forma(vao(0.5, 0.5), matriz(0, 0.36, 1.06), [1.3, 0.5, 0.16], LISO); });
      cesto(-2.5, 0, 2.7, 1, C.escuro); jarro(0.4, 0, 2.2, 1, C.barro[4]);
    });
  }

  // ---- Largo: mosaico, espelho d'água e bicas ----
  {
    const { x0, x1, z0, z1 } = P.LARGO, E = P.ESPELHO, id = 'chao', a = lin('#d6cab6'), b = lin('#cabba4'), c = lin('#c09a86'), t = lin('#9ab5ad');
    K.usar(id, -9); const q = (x, z, sx, sz, cor, g = 0) => forma(deitada, matriz(x, 0.03, z, g, sx, 1, sz), cor, REBOCO);
    for (let z = Math.ceil(z0) + 1; z < Math.floor(z1); z++) for (let x = x0; x < x1; x++) {
      if ((x >= E.x0 && x < E.x1 && z >= E.z0 && z < E.z1) || (z < 33 && x >= 41 && x < 50)) continue;
      const bx = Math.min(x - x0, x1 - 1 - x), bz = Math.min(z - z0 - 1, Math.floor(z1) - 1 - z), m = Math.min(bx, bz); if (rnd() < 0.05 && m > 1) continue; // laje que falta: aparece a calçada de baixo
      q(x + 0.5, z + 0.5, 0.97, 0.97, vezes(m === 1 ? c : (x + z) % 2 ? a : b, 0.95 + rnd() * 0.1));
      if (m > 2 && x % 4 === 0 && z % 4 === 1 && z !== 41) { for (const g of [0, Math.PI / 4]) forma(deitada, matriz(x + 0.5, 0.045 + g * 0.01, z + 0.5, g, 1.15, 1, 1.15), t, REBOCO); forma(deitada, matriz(x + 0.5, 0.06, z + 0.5, Math.PI / 4, 0.55, 1, 0.55), a, REBOCO); }
    }
    const tanque = (X0, X1, Z0, Z1, e, h) => em('baixo:' + lado4((X0 + X1) / 2, 41), (X0 + X1) / 2, 0, (Z0 + Z1) / 2, 0, () => { const w = X1 - X0, d = Z1 - Z0;
      for (const s of [-1, 1]) { bloco(0, 0, s * (d - e) / 2, w, h, e, C.pedraC, PEDRA, 0.1); bloco(s * (w - e) / 2, 0, 0, e, h, d - 2 * e, C.pedraC, PEDRA, 0.1); caixa(0, h * 0.2, s * (d / 2 - e - 0.02), w - 2 * e, h * 0.72, 0.08, C.turquesa, LISO); caixa(s * (w / 2 - e - 0.02), h * 0.2, 0, 0.08, h * 0.72, d - 2 * e, C.turquesa, LISO); const n = Math.round(w / 0.8); for (let k = 0; k < n; k++) forma(chapa, matriz((k + 0.5) * w / n - w / 2, h * 0.5, s * (d / 2 + 0.012), s > 0 ? 0 : Math.PI, 0.24, 0.24, 1, 0, Math.PI / 4), k % 2 ? C.terracota : C.turquesa, LISO); }
      const nx = Math.round((w - 2 * e) / 0.75), nz = Math.round((d - 2 * e) / 0.75); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) forma(deitada, matriz((i + 0.5) * (w - 2 * e) / nx - w / 2 + e, 0.06, (j + 0.5) * (d - 2 * e) / nz - d / 2 + e, 0, (w - 2 * e) / nx, 1, (d - 2 * e) / nz), (i + j) % 2 ? lin('#4f8f94') : i % 4 === 2 && j % 2 === 0 ? lin('#a9cbbd') : lin('#62a0a1'), LISO);
    });
    tanque(E.x0, E.x1, E.z0, E.z1, 0.7, 0.5); tanque(41.5, 49.5, 31.05, 32.6, 0.32, 0.62);
    em('baixo:11', 0, 0, 0, 0, () => { for (const [x, z] of [[E.x0, E.z0], [E.x1, E.z0], [E.x0, E.z1], [E.x1, E.z1]]) { const X = x + (x === E.x0 ? 0.45 : -0.45), Z = z + (z === E.z0 ? 0.45 : -0.45); bloco(X, 0, Z, 1.1, 0.75, 1.1, C.pedraC, PEDRA, 0.1); forma(bola, matriz(X, 1.05, Z, 0, 0.36), C.terracota, REBOCO); }
      for (let k = 0; k < 13; k++) { const x = E.x0 + 1.4 + rnd() * 13.2, z = E.z0 + 1.2 + rnd() * 2.6, r = 0.2 + rnd() * 0.2; forma(tubo(7), matriz(x, 0.42, z, rnd() * 6, r, 0.02, r), C.oliva, LISO); if (k % 3 === 0) for (let i = 0; i < 5; i++) forma(bolinha, matriz(x + Math.sin(i * 1.26) * 0.1, 0.5, z + Math.cos(i * 1.26) * 0.1, i, 0.06, 0.1, 0.06), FL[k % 2], LISO); } });
    for (const x of P.BICAS) em('alto:paredao-c', x, 0, 31.02, 0, () => { arcada(0, 0.6, 0.02, 1.4, 1.9, { e: 0.2, p: 0.14, cor: C.turqC, fundo: C.turquesa }); bloco(0, 1.55, 0.2, 0.42, 0.26, 0.5, C.ouro, LISO, 0.08); });
  }

  // ---- Mercado coberto ----
  {
    const { x0, x1, z0, z1 } = P.MERCADO, n = 6, passo = (x1 - x0) / n;
    for (let k = 0; k <= n; k++) for (const z of [z0 + 0.1, z1 - 0.1]) em('alto:mercado-' + (z < 55 ? 'n' : 's'), x0 + k * passo + (k ? k === n ? -0.15 : 0 : 0.15), 0, z, 0, () => { bloco(0, 0, 0, 0.6, 0.4, 0.6, C.pedraC, PEDRA, 0.07); vara([0, 0.3, 0], [0, 4.5, 0], 0.13, C.madeira, MADEIRA, 6); if (k < n) vara([0, 4.35, 0], [passo, 4.35, 0], 0.09, C.madeira, MADEIRA, 5); for (const s of [-1, 1]) if ((k > 0 || s > 0) && (k < n || s < 0)) vara([0, 3.5, 0], [s * 0.75, 4.3, 0], 0.06, C.madeira); });
    for (let k = 1; k < n; k++) em(`pano:mercado-${k >> 1}`, x0 + k * passo, 0, (z0 + z1) / 2, 0, () => { // panos atravessados sobre o corredor, com fresta de sol entre eles
      const c = [C.terracota, C.turquesa, C.ouro, C.vinho, C.oliva][k - 1]; toldo(matriz(0, 4.5, 0, 0, 1.9, 1, z1 - z0 - 0.3), 5, [mist(c, C.creme, 0.15), C.creme], 0.7, 0.8);
      for (const s of [-1, 1]) vara([s * 0.96, 4.4, -(z1 - z0) / 2], [s * 0.96, 4.4, -(z1 - z0) / 2 + 0.5], 0.03, C.madeiraE, LISO, 3);
    });
    P.BANCAS.forEach((b, i) => em('alto:mercado-' + (b.z < 55 ? 'n' : 's'), b.x, 0, b.z, b.r, () => {
      const c = PANOS[(i * 3 + 1) % 8]; bloco(0, 0, 0, 2.7, 0.85, 1.1, C.madeira, MADEIRA, 0.05); caixa(0, 0.85, 0.03, 2.86, 0.09, 1.24, C.madeiraC); for (let k = 0; k < 7; k++) forma(chapa, matriz((k - 3) * 0.39, 0.62, 0.66, 0, 0.39, 0.52 + (k % 2) * 0.1, 1), k % 2 ? c : C.creme, LISO);
      const P2 = (k) => PANOS[(k + i) % 8]; toldo(matriz(0, 3.05, 0.1, 0, 2.95, 1, 2.3, 0.14), 7, [c, C.creme], 0.08); for (let k = 0; k < 7; k++) forma(chapa, matriz((k - 3) * 0.421, 2.76, 1.25, 0, 0.421, 0.26, 1), vezes(k % 2 ? C.creme : c, 0.88), LISO);
      for (const s of [-1.36, 1.36]) { vara([s, 0, 1.1], [s, 2.9, 1.1], 0.05, C.madeira); vara([s, 0, -0.75], [s, 3.15, -0.75], 0.05, C.madeira); }
      if (b.tipo === 0) for (let k = 0; k < 8; k++) { const x = (k % 4 - 1.5) * 0.64, z = k > 3 ? 0.32 : -0.24; forma(tubo(7, 1.25, false), matriz(x, 0.94, z, 0, 0.21, 0.15, 0.21), C.madeiraC, MADEIRA); forma(tubo(7, 0.05, false), matriz(x, 1.08, z, 0, 0.25, 0.3, 0.25), [C.terracota, C.ouro, lin('#8c4a3c'), C.oliva, C.laranja, C.creme, C.vinho, lin('#c9b25f')][k], LISO); } // montes de tempero
      else if (b.tipo === 1) for (let k = 0; k < 3; k++) { caixa((k - 1) * 0.88, 0.94, 0.05, 0.78, 0.2, 0.95, C.madeiraC, MADEIRA, 0, 0.1); for (let q = 0; q < 9; q++) forma(bolinha, matriz((k - 1) * 0.88 - 0.22 + (q % 3) * 0.22, 1.18, -0.2 + Math.floor(q / 3) * 0.25, q, 0.125), [lin('#8b5a3a'), C.laranja, C.vinho][k], LISO); }
      else if (b.tipo === 2) for (let k = 0; k < 6; k++) forma(tubo(7), matriz(-1.15 + k * 0.46, 1.07, -0.45, 0, 0.14, 0.95, 0.14, Math.PI / 2), P2(k), LISO);
      else if (b.tipo === 3) for (let k = 0; k < 6; k++) jarro(-1.1 + k * 0.44, 0.94, k % 2 ? 0.2 : -0.15, 0.55 + (k % 3) * 0.14, [C.terracota, C.turquesa, C.barro[3]][k % 3], k % 2 ? C.creme : C.ouro);
      else if (b.tipo === 4) for (let k = 0; k < 5; k++) { const x = -1.1 + k * 0.55; forma(tubo(6, 0.5, false), matriz(x, 0.94, 0, 0, 0.15, 0.1, 0.15), C.ouro, LISO); forma(bolinha, matriz(x, 1.17, 0, 0, 0.17, 0.19, 0.17), [C.turqC, C.laranja, C.anil][k % 3], LISO); forma(tubo(6, 0.05, false), matriz(x, 1.3, 0, 0, 0.13, 0.2, 0.13), C.ouro, LISO); }
      else for (let k = 0; k < 3; k++) tapete(matriz(-0.85 + k * 0.86, 0.97 + k * 0.02, 0.06, 0, 0.78, 1, 1.2), i + k * 2);
      cesto(-1.05, 0, -0.85, 0.9, P2(3)); if (i % 2) K.bloco(0.7, 0, -0.85, 0.7, 0.6, 0.6, C.madeiraC, MADEIRA, 0.05);
    }));
  }

  // ---- Poço, tendas e camelos ----
  em('alto:poco', P.POCO.x, 0, P.POCO.z, 0, () => {
    forma(K.torno([[1.3, 0], [1.34, 0.75], [1.05, 0.8], [1, 0.25], [0, 0.25]], 14), matriz(0, 0, 0), C.pedraC, PEDRA); forma(tubo(14), matriz(0, 0.3, 0, 0, 1, 0.12, 1), lin('#4c8b90'), LISO); forma(K.torno([[1.33, 0.3], [1.37, 0.32], [1.37, 0.5], [1.33, 0.52]], 14), matriz(0, 0, 0), C.turquesa, LISO);
    for (const s of [-1, 1]) for (const t of [-1, 1]) vara([s * 1.2, 0, t * 1.2], [s * 1.05, 2.9, t * 1.05], 0.09, C.madeira, MADEIRA, 6); vara([-1.1, 2.3, 0], [1.1, 2.3, 0], 0.08, C.madeiraE); vara([0, 2.3, 0], [0, 0.9, 0], 0.02, C.madeiraC, LISO, 3); forma(tubo(7, 1.2), matriz(0, 0.72, 0, 0, 0.16, 0.26, 0.16), C.madeiraC, MADEIRA); toldo(matriz(0, 2.95, 0, 0, 2.7, 1, 2.7), 6, [C.turquesa, C.creme], 0.22);
  });
  P.TENDAS.forEach((t, i) => em(`alto:tenda-${i}`, t.x, 0, t.z, t.r, () => { // pano escuro de lã sobre três fileiras de paus
    const c = [C.vinho, lin('#6b5a52'), C.terracota][t.cor], L = 4.6;
    for (const x of [-L / 2, 0, L / 2]) { vara([x, 0, 0], [x, 2.5, 0], 0.07, C.madeira, MADEIRA, 5); vara([x, 0, 1.75], [x, 1.9, 1.75], 0.05, C.madeira, MADEIRA, 5); vara([x, 1.9, 1.75], [x, 0.02, 2.5], 0.014, C.madeiraE, LISO, 3); }
    toldo(matriz(0, 2.24, 0.9, 0, L + 0.3, 1, 1.95, 0.33), 9, [c, C.creme, c], 0.1); toldo(matriz(0, 1.42, -0.95, 0, L + 0.3, 1, 2.85, -0.83), 9, [c, C.creme, c], 0.12); for (const s of [-1, 1]) forma(K.triangulo ??= K.geometria([-1.9, 0, 0, 1.6, 0, 0, 0, 1, 0, -1.9, 0, 0, 0, 1, 0, 1.6, 0, 0], [0, 1, 2, 3, 4, 5]), matriz(s * L / 2, 0, 0, Math.PI / 2, -1, 2.4, 1), vezes(c, 0.85), LISO);
    tapete(matriz(-1, 0.04, 0.5, 0.05, 1.9, 1, 2.6), i); tapete(matriz(1.15, 0.05, 0.6, -0.08, 1.8, 1, 2.4), i + 3); for (const [x, z, k] of [[-1.6, -0.5, 0], [-0.8, -0.6, 3], [1, -0.6, 5]]) bloco(x, 0.05, z, 0.62, 0.3, 0.42, PANOS[(k + i) % 8], LISO, 0.12); jarro(1.9, 0.02, -0.2, 0.7, C.terracota, C.creme);
  }));
  for (const c of P.CAMELOS) K.camelo(c, P.altura(c.x, c.z));

  // ---- Miudezas ----
  for (const q of P.miudos) {
    const { x, z, r, v } = q, y = P.altura(x, z), id = `baixo:${lado4(x, z)}`, vaso = (id2) => em(id2, x, y, z, 0, () => K.vaso(0, 0, 0, 0.95, [C.terracota, C.barro[3], C.turquesa, C.barro[6]][Math.floor(v * 40) % 4]));
    if (q.t === 'palmeira') em(perto(x, z), x, y, z, 0, () => { K.palmeira(0, -0.1, 0, 4 + v * 2.2, r + v, 1.12); });
    else if (q.t === 'palmeira-vaso') { const p = perto(x, z); vaso(p); em(p, x, y, z, 0, () => K.palmeira(0, 0.5, 0, q.baixa ? 1.3 : 1.9 + v * 0.7, r, 0.78)); }
    else em(id, x, y, z, 0, () => {
      if (q.t === 'vaso') { K.vaso(0, 0, 0, 0.9, [C.terracota, C.barro[3], C.turquesa][Math.floor(v * 30) % 3]); if (v < 0.5) K.agave(0, 0.5, 0, 0.8); else for (let k = 0; k < 7; k++) { const a = k * 0.9; forma(bolinha, matriz(Math.sin(a) * 0.22, 0.68 + (k % 3) * 0.1, Math.cos(a) * 0.22, a, 0.17), k % 2 ? C.oliva : FL[k % 3], LISO); } }
      else if (q.t === 'jarros') { jarro(-0.15, 0, 0.1, 0.95 + v * 0.3, [C.terracota, C.barro[2], C.barro[6]][Math.floor(v * 30) % 3], v > 0.5 ? C.creme : null); jarro(0.27, 0, -0.16, 0.7, C.barro[4]); jarro(0.22, 0, 0.28, 0.5, v > 0.4 ? C.turquesa : C.terracota); }
      else if (q.t === 'cestos') { cesto(-0.14, 0, 0, 1.15, [C.laranja, lin('#8b5a3a'), C.creme][Math.floor(v * 30) % 3]); cesto(0.3, 0, 0.22, 0.75, [C.oliva, C.ouro][Math.floor(v * 20) % 2]); }
      else if (q.t === 'fardos') { bloco(0, 0, 0, 0.85, 0.45, 0.6, PANOS[Math.floor(v * 80) % 8], LISO, 0.14, 0, r); bloco(0.05, 0.43, 0, 0.6, 0.36, 0.48, C.madeiraC, REBOCO, 0.13, 0, r + 0.5); vara([-0.3, 0.47, 0], [0.3, 0.47, 0], 0.02, C.creme, LISO, 3); }
      else if (q.t === 'caixas') { bloco(0, 0, 0, 0.72, 0.62, 0.72, C.madeira, MADEIRA, 0.04, 0, r); bloco(0.05, 0.62, 0.02, 0.46, 0.4, 0.46, C.madeiraC, MADEIRA, 0.04, 0, r + 0.6); }
      else if (q.t === 'agave') K.agave(0, 0, 0, 1 + v * 0.4);
      else if (q.t === 'cacto') { const g = (a, b, c) => mist(lin('#75835f'), lin('#a3a87d'), 0.5 + 0.5 * Math.sin(Math.atan2(a, c) * 6)); forma(tubo(10, 0.9), matriz(0, 0, 0, 0, 0.26, 1.2 + v, 0.26), g, LISO); forma(bola, matriz(0, 1.2 + v, 0, 0, 0.235, 0.2, 0.235), lin('#a3a87d'), LISO); for (const s of [-1, 1]) { vara([0, 0.55 + s * 0.12, 0], [s * 0.5, 0.65 + s * 0.12, 0], 0.13, lin('#8a946c'), LISO, 7); forma(tubo(7, 0.7), matriz(s * 0.5, 0.58 + s * 0.12, 0, 0, 0.15, 0.6, 0.15), lin('#949c74'), LISO); } }
      else if (q.t === 'rocha') { K.rocha(0, 0, 0, r, 0.5 + v * 0.75, 0.8, v * 9); K.rocha(0.6 + v * 0.3, 0, 0.3, r + 2, 0.28, 0.8); }
      else if (q.t === 'lampiao') K.lampiao(0, 0, 0, r);
      else if (q.t === 'banco') { for (const s of [-0.5, 0.5]) bloco(s, 0, 0, 0.26, 0.4, 0.5, C.pedra, PEDRA, 0.05); bloco(0, 0.4, 0, 1.5, 0.14, 0.62, C.pedraC, PEDRA, 0.05); tapete(matriz(0, 0.555, 0, Math.PI / 2, 0.5, 1, 1), Math.floor(x)); }
      else if (q.t === 'cocho') { bloco(0, 0, 0, 0.8, 0.5, 1.8, C.pedra, PEDRA, 0.06); forma(deitada, matriz(0, 0.51, 0, 0, 0.56, 1, 1.5), lin('#5d999b'), LISO); }
      else if (q.t === 'feno') { forma(tubo(9), matriz(0, 0.42, -0.5, r, 0.42, 1, 0.42, Math.PI / 2), C.ouro, MADEIRA); forma(bola, matriz(0.3, 0.1, 0.4, 0, 0.6, 0.22, 0.5), lin('#cdb377'), LISO); }
      else if (q.t === 'estandarte') {
        bloco(0, 0, 0, 0.5, 0.3, 0.5, C.pedraC, PEDRA, 0.05); vara([0, 0.2, 0], [0, 4, 0], 0.06, C.madeira, MADEIRA, 6); vara([-0.55 * Math.cos(r), 3.8, 0.55 * Math.sin(r)], [0.55 * Math.cos(r), 3.8, -0.55 * Math.sin(r)], 0.04, C.madeiraC); forma(bolinha, matriz(0, 4.08, 0, 0, 0.13), C.ouro, LISO);
        em(`flora:${lado4(x, z)}`, 0, 0, 0, r, () => { pano(0, 3.76, 0.07, 0.95, 2.2, q.cor ? C.terracota : C.turquesa, C.ouro); forma(bolinha, matriz(0, 2.72, 0.12, 0, 0.2, 0.2, 0.05), C.creme, LISO, () => 0.48); });
      }
    });
  }
  for (const t of K.roupa) { K.usar(`flora:${lado4(t.x, t.z)}`); forma(panoGeo, t.m, t.cor, LISO, (a, b) => -b * 1.2); }
  // touceiras secas e pedrinhas
  const folha = K.geometria([-0.05, 0, 0, 0.05, 0, 0, 0, 1, 0], [0, 1, 2], [0, 1, 0, 0, 1, 0, 0, 1, 0]), seco = [lin('#a8956a'), lin('#d3c194')];
  for (let i = 0; i < 1900; i++) {
    const x = 0.5 + rnd() * 79, z = 0.5 + rnd() * 79, b = P.beiraDaRua(x, z), den = P.dentro(x, z);
    if (b < 0.2 || Math.abs(P.fora(x, z)) < 1.3 || P.ocup[Math.floor(z * 2) * 160 + Math.floor(x * 2)] === 1 || (den && (!P.solo(x, z) || rnd() < 0.6))) continue;
    const y = P.altura(x, z);
    if (P.ruido(x / 4 + 40, z / 4) > 0.5) { K.usar(`flora:${lado4(x, z)}`, y - 1); for (let k = 0; k < 5; k++) forma(folha, matriz(x + (rnd() - 0.5) * 0.3, y, z + (rnd() - 0.5) * 0.3, rnd() * 6.3, 1, 0.25 + rnd() * 0.3, 1, (rnd() - 0.5) * 0.9), (a, c) => seco[c > 0.5 ? 1 : 0], LISO, (a, c) => (c > 0.5 ? 0.3 : 0)); }
    else { K.usar(`baixo:${lado4(x, z)}`, y - 1); for (let k = 0; k < 2; k++) forma(bolinha, matriz(x + rnd() * 0.5, y, z + rnd() * 0.5, rnd() * 6, 0.07 + rnd() * 0.08, 0.06, 0.08), vezes(C.pedraE, 0.9 + rnd() * 0.3), LISO); }
  }

  // ---- Além da borda ----
  for (const q of P.longe) em(`longe:${q.z < 0 ? 'n' : q.z > 80 ? 's' : q.x < 0 ? 'o' : 'l'}`, q.x, P.altura(q.x, q.z), q.z, 0, () => { if (q.t === 'mesa') K.mesa(0, 0, 0, q.r, 1.7 + q.v * 1.9); else if (q.t === 'rocha') { K.rocha(0, 0, 0, q.r, 0.9 + q.v * 1.4, 0.9, q.v * 9); K.rocha(1.4, -0.1, 0.8, q.r + 1, 0.6, 0.8); } else K.palmeira(0, -0.1, 0, 4 + q.v * 2, q.r, 1.15); });
  for (const p of P.PIRAMIDES) em('longe:o', p.x, P.altura(p.x, p.z) - 1.6, p.z, p.r, () => local(0, 0, 0, 0, () => { const n = 9, h = p.l * 0.72; for (let k = 0; k < n; k++) bloco(0, k * h / n, 0, p.l * (1 - k / n) + 0.3, h / n + 0.04, p.l * (1 - k / n) + 0.3, k % 2 ? C.pedraC : C.pedra, PEDRA, 0.09); forma(tubo(4, 0.02, false), matriz(0, h, 0, Math.PI / 4, 0.5, 0.75, 0.5), C.ouro, LISO); }, 1, 0, p.i));

  // ---- Vira malha ----
  const obstrui = [], texParede = Tex.paredes(THREE), texLaje = Tex.lajes(THREE), texAreia = grama(THREE), texAgua = agua(THREE);
  const semOpaco = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'gl_FragColor = vec4(outgoingLight, diffuseColor.a);'); };
  const pintado = (s) => { // um canal da textura por material; a cor vem dos vértices
    s.vertexShader = 'attribute float tipo; varying float vTipo;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vTipo = tipo;');
    s.fragmentShader = 'varying float vTipo;\n' + s.fragmentShader.replace('#include <map_fragment>', `vec4 q = texture2D(map, vMapUv);
      diffuseColor.rgb *= vTipo < 0.5 ? 0.74 + 0.52 * q.r : vTipo < 1.5 ? 0.62 + 0.72 * q.g : vTipo < 2.5 ? 0.72 + 0.56 * q.b : 0.8 + 0.4 * q.r;`);
    semOpaco(s);
  };
  const aoVento = (s) => {
    s.uniforms.uTempo = tempo;
    s.vertexShader = 'uniform float uTempo;\nattribute float vento;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float onda = sin(uTempo * 2.1 + position.x * 1.7 + position.z * 1.3 + position.y * 1.5);
      transformed.xyz += vento * vec3(0.14 * onda, 0.07 * sin(uTempo * 1.7 + position.x * 1.1 + position.z), 0.14 * cos(uTempo * 1.6 + position.x + position.y));`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\n normal *= faceDirection;\n#endif'); // luz igual dos dois lados do pano
    semOpaco(s);
  };
  const base = new THREE.MeshLambertMaterial({ map: texParede, vertexColors: true }), comVento = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, forceSinglePass: true });
  base.onBeforeCompile = pintado; comVento.onBeforeCompile = aoVento;
  const proprio = (m) => { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; return c; }; // o que tapa o jogador tem material só seu
  for (const [id, a] of K.massas) {
    const [t] = id.split(':'), vento = t === 'pano' || t === 'flora', alto = t === 'alto' || t === 'pano', g = new THREE.BufferGeometry();
    for (const [n, q, k] of [['position', 'pos', 3], ['normal', 'nor', 3], ['color', 'cor', 3], ...(vento ? [['vento', 'vento', 1]] : [['uv', 'uv', 2], ['tipo', 'tipo', 1]])]) g.setAttribute(n, new THREE.Float32BufferAttribute(a[q], k));
    g.setIndex(a.ind);
    const m = new THREE.Mesh(g, alto ? proprio(vento ? comVento : base) : vento ? comVento : base);
    m.name = id; m.matrixAutoUpdate = false; m.castShadow = t !== 'flora' && t !== 'chao'; m.receiveShadow = !vento;
    grupo.add(m); if (alto) obstrui.push(m);
  }

  // ---- Chão ----
  {
    const LADO = P.TAM + 2 * P.MARGEM, RES = 512, d = new Uint8Array(RES * RES * 4), k = LADO / RES, oc = new Float32Array(RES * RES), tmp = new Float32Array(RES * RES), raio = 4;
    for (let j = 0; j < RES; j++) for (let i = 0; i < RES; i++) { const x = (i + 0.5) * k - P.MARGEM, z = (j + 0.5) * k - P.MARGEM; if (x > 0 && z > 0 && x < 80 && z < 80) oc[j * RES + i] = P.ocup[Math.floor(z * 2) * 160 + Math.floor(x * 2)] === 1 || Math.abs(P.fora(x, z)) < 1.1 ? 1 : 0; }
    for (let p = 0; p < 2; p++) { // desfoque simples, duas vezes
      for (let j = 0; j < RES; j++) for (let i = raio; i < RES - raio; i++) { let s = 0; for (let q = -raio; q <= raio; q++) s += oc[j * RES + i + q]; tmp[j * RES + i] = s / (2 * raio + 1); }
      for (let j = raio; j < RES - raio; j++) for (let i = 0; i < RES; i++) { let s = 0; for (let q = -raio; q <= raio; q++) s += tmp[(j + q) * RES + i]; oc[j * RES + i] = s / (2 * raio + 1); }
    }
    for (let j = 0; j < RES; j++) for (let i = 0; i < RES; i++) { // R beira da rua, G prédio perto, B areia solta, A mancha larga
      const x = (i + 0.5) * k - P.MARGEM, z = (j + 0.5) * k - P.MARGEM, n = (j * RES + i) * 4;
      d[n] = 255 * Math.min(1, Math.max(0, 0.5 - P.beiraDaRua(x, z) / 4)); d[n + 1] = 255 * oc[j * RES + i]; d[n + 2] = 255 * Math.min(1, Math.max(0, P.fora(x, z) / 12)); d[n + 3] = 255 * (0.6 * P.ruido(x / 7, z / 7) + 0.4 * P.ruido(x / 2.6, z / 2.6));
    }
    const mapa = new THREE.DataTexture(d, RES, RES); mapa.magFilter = mapa.minFilter = THREE.LinearFilter; mapa.needsUpdate = true;
    const n = LADO, pos = [], ind = [], g = new THREE.BufferGeometry();
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) pos.push(i - P.MARGEM, P.relevo(i - P.MARGEM, j - P.MARGEM), j - P.MARGEM);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1; ind.push(a, c, b, b, c, c + 1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals();
    const mat = new THREE.MeshLambertMaterial();
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { tLaje: { value: texLaje }, tAreia: { value: texAreia }, tMapa: { value: mapa } });
      s.vertexShader = 'varying vec2 vChao;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vChao = position.xz;');
      s.fragmentShader = 'varying vec2 vChao;\nuniform sampler2D tLaje, tAreia, tMapa;\n' + s.fragmentShader.replace('#include <map_fragment>', `
        vec4 mk = texture2D(tMapa, (vChao + ${P.MARGEM.toFixed(1)}) / ${LADO.toFixed(1)});
        vec4 laje = texture2D(tLaje, vChao / ${Tex.LADO_LAJE.toFixed(1)});
        float g1 = texture2D(tAreia, vChao / 6.0).a, g2 = texture2D(tAreia, vec2(vChao.y - vChao.x * 0.6, vChao.x + vChao.y * 0.6) / 15.0).a;
        float solta = smoothstep(0.02, 0.35, mk.b), beira = (0.5 - mk.r) * 4.0 + (mk.a - 0.5) * 0.5;
        vec3 areia = mix(vec3(0.585, 0.485, 0.375), vec3(0.68, 0.59, 0.475), smoothstep(0.25, 0.75, mk.a)) * (0.84 + 0.18 * g1 + 0.16 * g2);
        areia = mix(areia * vec3(0.93, 0.90, 0.88), areia, solta); // dentro da cidade a terra é batida
        float dobra = sin((vChao.y * 0.9 + vChao.x * 0.35) * 4.4 + g2 * 7.0 + sin(vChao.x * 0.5) * 1.6); areia *= 1.0 + 0.05 * dobra * solta * smoothstep(0.2, 1.2, beira);
        vec3 rua = laje.rgb * mix(vec3(0.95, 0.95, 0.96), vec3(1.03, 1.0, 0.98), smoothstep(0.25, 0.75, mk.a)) * mix(vec3(1.02, 0.97, 0.93), vec3(0.95, 0.97, 0.95), smoothstep(0.35, 0.65, g2));
        rua *= mix(vec3(1.0), vec3(0.90, 0.85, 0.80), smoothstep(-0.7, -0.55, beira) * smoothstep(-0.1, -0.3, beira));
        float coberta = smoothstep(0.62, 0.86, mk.a + 0.55 * mk.b + (g1 - 0.5) * 0.4) * (0.35 + 0.65 * solta); // areia que o vento jogou na calçada
        float naRua = smoothstep(0.12, -0.12, beira + (0.5 - laje.a) * 0.5) * (1.0 - coberta) * (1.0 - smoothstep(0.55, 0.95, mk.b + (0.5 - laje.a) * 0.3));
        vec3 trilha = areia * mix(1.0, 0.93, smoothstep(0.2, -0.6, beira) * solta);
        diffuseColor.rgb *= mix(trilha, rua, naRua) * (1.0 - 0.26 * smoothstep(0.1, 0.75, mk.g));`);
    };
    const m = new THREE.Mesh(g, mat); m.name = 'terreno'; m.receiveShadow = true; m.matrixAutoUpdate = false; grupo.add(m);
  }
  // Malha só para o toque: inclui as escadas, não é desenhada.
  let chao;
  {
    const n = P.TAM, pos = [], ind = [], g = new THREE.BufferGeometry();
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) pos.push(i, P.altura(i, j), j);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1; ind.push(a, c, b, b, c, c + 1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind);
    chao = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ visible: false })); chao.name = 'chao-toque'; grupo.add(chao);
  }

  // ---- Água ----
  let texJato;
  {
    const E = P.ESPELHO, pos = [], uv = [], ind = [], lamina = (x0, x1, z0, z1, y) => { const b = pos.length / 3; for (const [x, z] of [[x0, z0], [x0, z1], [x1, z1], [x1, z0]]) { pos.push(x, y, z); uv.push(x / 5.5, z / 5.5); } ind.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    lamina(E.x0 + 0.7, E.x1 - 0.7, E.z0 + 0.7, E.z1 - 0.7, 0.4); lamina(41.82, 49.18, 31.37, 32.28, 0.5);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ind); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: texAgua, color: 0xb9dcd6, transparent: true, opacity: 0.46 })); m.name = 'agua'; m.receiveShadow = true; m.renderOrder = 1; grupo.add(m);
    const n = 64, dd = new Uint8Array(n * n * 4), r = P.sorteio(3), col = Array.from({ length: n }, () => r()); // jatos das bicas
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = (j * n + i) * 4; dd[k] = dd[k + 1] = dd[k + 2] = 255; dd[k + 3] = 255 * Math.max(0.15, col[i]) * (0.55 + 0.45 * Math.sin((j / n + col[(i * 7) % n]) * 12.566)); }
    texJato = new THREE.DataTexture(dd, n, n); texJato.wrapS = texJato.wrapT = THREE.RepeatWrapping; texJato.magFilter = texJato.minFilter = THREE.LinearFilter; texJato.needsUpdate = true;
    const p = [], u = [], q = []; for (const x of P.BICAS) for (let i = 0; i <= 6; i++) { const t = i / 6, b = p.length / 3; for (const s of [-1, 1]) { p.push(x + s * (0.13 + 0.08 * t), 1.6 - 1.1 * t * t, 31.45 + 0.42 * Math.sqrt(t)); u.push((s + 1) / 4, t); } if (i) q.push(b - 2, b, b - 1, b - 1, b, b + 1); }
    const j = new THREE.BufferGeometry(); j.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); j.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); j.setIndex(q);
    const mj = new THREE.Mesh(j, new THREE.MeshBasicMaterial({ map: texJato, color: 0xe6f3f0, transparent: true, depthWrite: false, side: THREE.DoubleSide })); mj.name = 'bicas'; mj.renderOrder = 2; grupo.add(mj);
  }

  // ---- Poeira leve que corre com o vento ----
  {
    const n = 90, p = []; for (let i = 0; i < n; i++) { const x = rnd() * 80, z = rnd() * 80; p.push(x, 0.3 + rnd() * 1.4 + (P.dentro(x, z) && z > 34 ? 0 : z < 32 ? P.ALTO : 0), z); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: tempo },
      vertexShader: 'uniform float t; varying float a; void main() { float s = fract(position.x * 7.3 + position.z * 3.1), k = fract(t * (0.05 + 0.03 * s) + s); vec3 p = position + vec3(k * 9.0, 0.35 * sin(k * 9.0 + s * 20.0) + k * 0.5, k * 2.0); a = sin(k * 3.1416); vec4 q = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * q; gl_PointSize = (s < 0.35 ? 1500.0 : 130.0) * (0.6 + 0.8 * s) / -q.z; a *= s < 0.35 ? 0.13 : 0.6; }',
      fragmentShader: 'varying float a; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(0.80, 0.68, 0.50, smoothstep(1.0, 0.1, r) * a);\n#include <colorspace_fragment>\n}' }));
    m.name = 'poeira'; m.renderOrder = 1; grupo.add(m);
  }

  // ---- Portais, placas e luz ----
  const luzes = P.portais.map((p) => { const l = criarPortal(THREE, p.x + 0.5, P.altura(p.x + 0.5, p.z + 0.5) + 0.06, p.z + 0.5); grupo.add(l.objeto); return l; });
  P.PORTOES.forEach((g, i) => { /* portões de lado: mais alto, para a torre não tapar a placa nem a placa tapar o guarda */ const m = criarPlaca(THREE, P.portais[i].para, g.x, P.altura(g.x, g.z) + (i % 2 ? 6.5 : 4.2), g.z, { r: g.r, meia: 1.4 }); grupo.add(m); obstrui.push(m); });
  grupo.add(new THREE.HemisphereLight(0xf6f7f8, 0xd8cdbd, 2.5));
  const sol = new THREE.DirectionalLight(0xfff4e6, 1.55);
  sol.position.set(40 - 42, 70, 40 + 34); sol.target.position.set(40, 0, 40); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.intensity = 0.62;
  Object.assign(sol.shadow.camera, { left: -52, right: 52, top: 48, bottom: -48, near: 5, far: 160 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.06;
  sol.shadow.autoUpdate = false; sol.shadow.needsUpdate = true; // a sombra é calculada uma vez só
  grupo.add(sol, sol.target);

  return {
    id: 'miragem', nome: 'Miragem', portais: P.portais.map(({ volta, ...p }) => ({ ...p, chega: { ...p.chega } })), grupo, tamanho: P.TAM, anda: P.anda, altura: P.altura, area: P.area, inicio: { ...P.inicio }, pontos: P.pontos.map((p) => ({ ...p })), chao, obstrui,
    atualizar(dt) {
      tempo.value = (tempo.value + dt) % 6283;
      texAgua.offset.set(0.03 * Math.sin(tempo.value * 0.3), 0.03 * Math.cos(tempo.value * 0.23));
      texJato.offset.y = (texJato.offset.y - dt * 1.3) % 1;
      for (const l of luzes) l.atualizar(dt);
    },
  };
}
