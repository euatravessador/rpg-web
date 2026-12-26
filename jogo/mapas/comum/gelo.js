// Região 4, gelo: neve, gelo azul, iglus abandonados, restos de guerra, fendas fundas e neve caindo, usados pelos quatro mapas.
// T: neve = cor clara do topo; gelo = [escuro, claro]; vento. Fendas: a planta liga D.fenda e dá naAgua; aqui saem paredão e beira.
import { cor, estojo } from './areia.js';

const NEVE = cor('#ccd8e3'), NEVEE = cor('#92abc4'), MAD = cor('#8a664c'), MADE = cor('#5c4437'), FERRO = cor('#6d7684'), FERROE = cor('#454d5b'), PANO = cor('#a94a3c'), PANO2 = cor('#5a6f94'), OURO = cor('#c89a52'), ESC = cor('#2e3c50'), COURO = cor('#a5805c'), CARVAO = cor('#3b3d45');

export function tema(T = {}, E = {}) {
  const GELO = T.gelo || [cor('#547fa6'), cor('#a9cbdf')], PEDRA = T.pedra || [cor('#4c586a'), cor('#7f8c9d')], neve = T.neve || NEVE;
  const pecas = (A) => {
    const { P, mist, vezes, rnd, pedras, matriz, forma, THREE } = A, R = P.ruido, em = estojo(A), fr = (q, k) => (q.v * (k + 3) * 7.31) % 1;
    Object.assign(A, { em, GELO });
    const pc = (s) => (x, y) => (y > 0.36 ? neve : vezes(mist(PEDRA[0], PEDRA[1], Math.min(1, Math.max(0, 0.45 + y * 0.8))), 0.88 + 0.24 * R(s * 3.3, 7))); // pedra escura com capuz de neve
    const gc = (s = 0) => (x, y) => vezes(mist(GELO[0], GELO[1], Math.min(1, Math.max(0, 0.3 + y * 0.8))), 0.86 + 0.28 * R(s * 2.7 + x, 4 + y * 2));
    const rocha = (id, x, y, z, s, alto, r, k, c = pc(k)) => forma(id, pedras[k & 3], matriz(x, y + s * alto * 0.3, z, r, s, s * alto, s * 0.92), c);
    const bl = (k) => (x, y) => vezes(mist(NEVEE, neve, Math.min(1, 0.5 + y * 0.7)), 0.9 + 0.16 * R(k * 2.7, 4)); // bloco de neve socada
    const madeira = (k) => vezes(mist(MADE, MAD, 0.4 + 0.6 * R(k * 3.1, 2)), 1);
    const pilar = (g, x, z, r, h, k, incl = 0, dir = 0) => g.tubo(x, -0.2, z, r, h, (a, b) => vezes(mist(GELO[0], b > 0.9 ? neve : GELO[1], 0.2 + b * 0.85), 1.45), 0.04, 5, k, Math.cos(dir) * incl, -Math.sin(dir) * incl); // ponta de cristal
    // Iglu: fiadas de blocos sobre um fundo azul. modo: 0 inteiro, 1 com buraco, 2 desabado
    function iglu(id, x, y, z, r, e, modo, s) {
      const pos = [], cores = [], N = 6; const tampo = [], cel = (t0, t1, a0, a1, raio) => { const p = (t, a) => [Math.sin(a) * Math.cos(t) * raio, Math.sin(t) * raio * 0.92, Math.cos(a) * Math.cos(t) * raio]; const [a, b, c, d] = [p(t0, a0), p(t0, a1), p(t1, a1), p(t1, a0)]; return [...a, ...b, ...c, ...a, ...c, ...d]; };
      for (let f = 0; f < N; f++) { const t0 = f / N * 1.5, t1 = (f + 1) / N * 1.5, n = Math.max(5, Math.round(13 * Math.cos((t0 + t1) / 2))); for (let k = 0; k < n; k++) {
        const a0 = (k + (f % 2) * 0.5) / n * 6.2832, a1 = a0 + 6.2832 / n, am = (a0 + a1) / 2, corte = 1.6 + 2.6 * R(Math.sin(am) * 1.3 + s, Math.cos(am) * 1.3 + 5);
        if (modo === 2 ? f > corte : modo === 1 && f > 1 && Math.hypot(Math.sin(am - 0.9), (f - 3.2) * 0.45) < 0.62 && Math.cos(am - 0.9) > 0) continue;
        pos.push(...cel(t0, t1, a0, a1, 0.965)); cores.push(...Array(6).fill(vezes(GELO[0], 0.95))); const dt = 0.018, da = 0.035 / Math.max(0.3, Math.cos(t1)), c = vezes(mist(NEVEE, neve, 0.45 + f * 0.1), 0.9 + 0.17 * R(f * 3.3 + s, k * 1.9)); pos.push(...cel(t0 + dt, t1 - dt, a0 + da, a1 - da, 1.02)); cores.push(...Array(6).fill(c));
      } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); let i = 0; forma(id, g, matriz(x, y, z, r, e), () => cores[i++]);
      const h = em(id, x, y, z, r, e); h.bola(0, -0.02, 0, 0.95, 0.06, 0.95, modo ? vezes(NEVEE, 0.75) : ESC);
      for (let k = 0; k < 5; k++) { const a = -1.3 + k * 0.65; if (modo === 2 && k > 1 && k < 4) continue; for (const l of [0, 1]) h.bloco(Math.sin(a) * 0.42, Math.cos(a) * 0.44 - 0.07, 0.98 + l * 0.27, 0.27, 0.17, 0.26, bl(k + l * 5 + s), 0, 0.03, 0, -a); }
      h.reta(0, 0, 0.93, 0.62, 0.42, 0.1, ESC); for (let k = 0; k < (modo === 2 ? 7 : modo * 3); k++) { const a = s * 3 + k * 0.9, d = 1.2 + 0.5 * fr({ v: s % 1 }, k); if (Math.cos(a) > 0.5) continue; h.bloco(Math.sin(a) * d, -0.05, Math.cos(a) * d, 0.34, 0.22, 0.26, bl(k + s), k, 0.04, 0.2, 0.25); }
      if (modo !== 2) A.montes.push([x + Math.sin(r + 2.4) * e * 0.9, y, z + Math.cos(r + 2.4) * e * 0.9, e * 1.05, e * 0.42, e * 0.85]);
    }
    return {
      penedo(q, y, id) { const s = 0.62 + q.v * 0.55; rocha(id, q.x, y, q.z, s, 0.9 + fr(q, 1) * 0.6, q.r, Math.floor(q.v * 40)); rocha(id, q.x + Math.sin(q.r) * s * 1.05, y, q.z + Math.cos(q.r) * s * 1.05, s * 0.45, 0.8, q.r, Math.floor(q.v * 90)); },
      pedra(q, y, id) { this.penedo(q, y, id); },
      serac(q, y, id) { const g = em(id, q.x, y, q.z, q.r); for (let k = 0; k < 3; k++) { const h = 0.7 + 1.1 * fr(q, k); g.bloco((k - 1) * 0.6, -0.3, (k % 2) * 0.45, 0.72, h + 0.3, 0.72, (a, b) => (b > h * 0.86 ? neve : mist(GELO[0], GELO[1], 0.25 + 0.6 * b / h)), k * 0.7, 0.1, 0.1 * (k - 1), 0.13 * (1 - k)); } }, // blocos tombados de geleira
      cristal(q, y, id) { const g = em(id, q.x, y, q.z, q.r), h = q.h || 1.5 + q.v * 1.3; pilar(g, 0, 0, 0.36, h, 0.3); for (let k = 0; k < (q.n || 5); k++) { const a = k * 1.35 + 0.4; pilar(g, Math.sin(a) * 0.34, Math.cos(a) * 0.34, 0.2, h * (0.42 + 0.3 * fr(q, k)), k, 0.42, a); } },
      seixal(q, y, id) { for (let k = 0; k < 3; k++) forma(id, pedras[k], matriz(q.x + Math.sin(q.r + k * 1.9) * 0.34, y, q.z + Math.cos(q.r + k * 1.9) * 0.34, k, 0.1 + 0.1 * fr(q, k), 0.12, 0.13), k % 2 ? GELO[1] : PEDRA[k ? 1 : 0]); },
      arbusto(q, y, id) { this.seixal(q, y, id); },
      monte(q, y) { A.montes.push([q.x, y, q.z, 1 + q.v * 1.3, 0.3 + q.v * 0.45, 0.8 + fr(q, 2) * 0.9]); },
      iglu(q, y, id) { iglu(id, q.x, y, q.z, q.r, q.e || 1.7, q.modo || 0, (q.v || 0.3) * 17.3); },
      pegadas(q, y, id) { for (let k = 0; k < 9; k++) { const s = k % 2 ? 0.17 : -0.17, d = k * 0.42, x = q.x + Math.sin(q.r) * d + Math.cos(q.r) * s, z = q.z + Math.cos(q.r) * d - Math.sin(q.r) * s; forma(id, A.bolinha, matriz(x, P.altura(Math.min(79.9, Math.max(0, x)), Math.min(79.9, Math.max(0, z))) + 0.015, z, q.r, 0.1, 0.018, 0.17), cor('#6f88a4')); } },
      treno(q, y, id) { // trenó quebrado, com a carga caída
        const g = em(id, q.x, y, q.z, q.r, q.e || 1.15, 0, 0.12); for (const s of [-0.45, 0.45]) { g.vara([s, 0.08, -1.3], [s, 0.08, s > 0 ? 0.3 : 1.2], 0.07, MADE); g.vara([s, 0.08, s > 0 ? 0.3 : 1.2], [s, 0.55, s > 0 ? 0.95 : 1.65], 0.06, MADE); for (const z of [-0.9, 0.1]) g.vara([s, 0.1, z], [s * 0.85, 0.48, z], 0.05, MAD); }
        for (let k = 0; k < 5; k++) if (k !== 3) g.reta(0, 0.45, -1.1 + k * 0.42, 1.1, 0.07, 0.34, madeira(k), 0.05 * (k - 2)); g.bloco(-0.1, 0.5, -0.8, 0.7, 0.45, 0.6, COURO, 0.2, 0.1); g.reta(-0.1, 0.5, -0.8, 0.12, 0.48, 0.64, PANO, 0.2); g.bloco(1.25, -0.05, 0.4, 0.6, 0.45, 0.55, COURO, 0.6, 0.1, 0.2, 0.3); g.vara([0.9, 0.03, -0.8], [1.7, 0.1, -0.2], 0.05, MADE);
      },
      lanca(q, y, id) { const n = q.n || 1 + Math.floor(q.v * 2.99); for (let k = 0; k < n; k++) { const g = em(id, q.x + Math.sin(k * 2.2 + q.r) * 0.45 * k, y, q.z + Math.cos(k * 2.2 + q.r) * 0.45 * k, q.r + k * 1.4), i = 0.25 + 0.35 * fr(q, k), h = 2 + 0.5 * fr(q, k + 2), t = [Math.sin(i) * h, Math.cos(i) * h, 0]; g.vara([0, -0.1, 0], t, 0.055, madeira(k)); if (k % 2 === 0) { g.tubo(t[0], t[1], 0, 0.13, 0.45, FERRO, 0.02, 4, 0, 0, -i); g.reta(t[0] * 0.86 + 0.12, t[1] * 0.86 - 0.42, 0.02, 0.32, 0.42, 0.03, PANO, 0, 0, -0.2); } else g.tubo(t[0], t[1] - 0.04, 0, 0.07, 0.12, FERROE, 0.8, 5); } },
      flechas(q, y, id) { for (let k = 0; k < 4; k++) { const a = q.r + k * 1.7, g = em(id, q.x + Math.sin(a) * 0.42, y, q.z + Math.cos(a) * 0.42, 0.5 + 0.5 * fr(q, k)); g.vara([0, 0, 0], [0.38, 0.72, 0.1], 0.028, MADE); g.reta(0.34, 0.56, 0.09, 0.14, 0.22, 0.02, k % 2 ? PANO : NEVE, 0, 0, -0.48); g.reta(0.34, 0.56, 0.09, 0.02, 0.22, 0.14, k % 2 ? PANO : NEVE, 0, 0, -0.48); } },
      barricada(q, y, id) { const g = em(id, q.x, y, q.z, q.r); g.vara([-1.2, 0.72, 0], [1.2, 0.72, 0], 0.12, madeira(1)); for (let k = 0; k < 4; k++) { const x = -0.95 + k * 0.62; for (const s of [-1, 1]) { g.vara([x + s * 0.06, -0.05, -s * 0.62], [x - s * 0.06, 1.42, s * 0.55], 0.085, madeira(k + s)); g.tubo(x - s * 0.06, 1.36, s * 0.53, 0.085, 0.32, OURO, 0.02, 6, 0, s * 0.65); } } g.bola(0, 0, 0, 1.2, 0.16, 0.5, neve); }, // cavalo de frisa
      parapeito(q, y, id) { const g = em(id, q.x, y, q.z, q.r), h = 0.55 + 0.4 * Math.round(q.v * 2) / 2; g.bloco(0, -0.4, 0, 1.08, h + 0.4, 0.62, bl(q.v * 9), 0, 0.1); if (q.v > 0.55) g.bloco(0.1, h - 0.03, 0, 0.62, 0.34, 0.5, bl(q.v * 23), 0.15, 0.08); },
      murinho(q, y, id) { this.parapeito(q, y, id); },
      escudo(q, y, id) { const g = em(id, q.x, y, q.z, q.r); if (q.v < 0.5) { g.tubo(0, 0.42, 0.05, 0.55, 0.1, vezes(PANO2, 0.95), 1, 12, 0, 1.15); g.tubo(0, 0.44, 0.1, 0.42, 0.09, MAD, 1, 12, 0, 1.15); g.bola(0, 0.49, 0.2, 0.15, 0.14, 0.14, FERRO); g.vara([0.2, 0, -0.5], [0.05, 0.95, -0.15], 0.05, MADE); } else { g.tubo(0, 0.02, 0, 0.55, 0.09, FERRO, 1, 12, 0, 0.12); g.tubo(0, 0.06, 0, 0.43, 0.08, PANO, 1, 12, 0, 0.12); g.bola(0, 0.16, 0, 0.14, 0.08, 0.14, OURO); } },
      bandeira(q, y, id) { // mastro torto com pano rasgado
        const g = em(id, q.x, y, q.z, q.r * 0.12 - 0.35), h = q.h || 3.1, t = q.torto ?? (q.v - 0.5) * 0.45, c = q.v < 0.5 ? PANO : PANO2, topo = [Math.sin(t) * h, Math.cos(t) * h, 0]; g.vara([0, -0.2, 0], topo, 0.08, MADE); g.bola(topo[0], topo[1] + 0.05, 0, 0.12, 0.12, 0.12, OURO);
        for (let k = 0; k < 5; k++) { const l = [1.35, 1.1, 1.45, 0.7, 1.05][(k + Math.floor(q.v * 5)) % 5], x = topo[0] + 0.16 + k * 0.23, o = Math.sin(k * 1.2) * 0.1; g.reta(x, topo[1] - 0.12 - l - k * 0.05, o, 0.235, l, 0.035, vezes(k === 2 ? mist(c, OURO, 0.45) : c, 0.9 + 0.1 * (k % 2)), Math.cos(k * 1.2) * 0.45); } g.bola(0, 0, 0, 0.42, 0.14, 0.42, neve);
      },
      fogueira(q, y, id) { const g = em(id, q.x, y, q.z, q.r); for (let k = 0; k < 7; k++) rocha(id, q.x + Math.sin(k * 0.9) * 0.55, y, q.z + Math.cos(k * 0.9) * 0.55, 0.2, 0.9, k, k); g.bola(0, 0.02, 0, 0.45, 0.07, 0.45, CARVAO); for (let k = 0; k < 3; k++) g.vara([Math.sin(k * 2) * 0.4, 0.08, Math.cos(k * 2) * 0.4], [-Math.sin(k * 2) * 0.2, 0.28, -Math.cos(k * 2) * 0.2], 0.07, CARVAO); if (q.acesa) A.chamas.push([q.x, y + 0.12, q.z, 0.8]); },
      caixas(q, y, id) { const g = em(id, q.x, y, q.z, q.r); g.bloco(0, -0.05, 0, 0.85, 0.7, 0.7, madeira(2), 0, 0.05); g.reta(0, 0.28, 0, 0.89, 0.1, 0.74, MADE); g.reta(0, 0.64, 0, 0.8, 0.09, 0.66, neve); g.tubo(0.85, -0.05, 0.25, 0.32, 0.75, madeira(5), 1, 9); g.tubo(0.85, 0.2, 0.25, 0.335, 0.08, FERROE, 1, 9); g.tubo(0.85, 0.68, 0.25, 0.3, 0.07, neve, 1, 9); },
      costelao(q, y, id) { // ossada antiga congelada: espinha em cima, costelas em arco, meio enterrada
        const g = em(id, q.x, y, q.z, q.r, q.e || 1.3), O = cor('#c9d3da'), H = (x) => 1.75 - 0.09 * x * x;
        for (let k = 0; k < 6; k++) { const x = (k - 2.5) * 0.72, h = H(x), t = h / 1.75; g.bloco(x, h - 0.14, 0, 0.5, 0.34, 0.34, O, 0, 0.08); for (const s of [-1, 1]) { const c = [[h, 0.1], [h * 0.88, 0.62 * t], [h * 0.5, 0.98 * t], [-0.1, 0.8 * t]]; for (let i = 0; i < 3; i++) g.vara([x + i * 0.05, c[i][0], s * c[i][1]], [x + i * 0.05 + 0.05, c[i + 1][0], s * c[i + 1][1]], 0.13 - i * 0.02, O); } }
      },
      // ---- perto de Alvorada Branca ----
      lanterna(q, y, id) { const g = em(id, q.x, y, q.z, q.r); g.bloco(0, -0.2, 0, 0.75, 0.5, 0.75, bl(1), 0, 0.08); g.vara([0, 0.2, 0], [0, 1.6, 0], 0.09, MADE); g.bloco(0, 1.55, 0, 0.6, 0.12, 0.6, FERROE, 0, 0.03); g.bloco(0, 1.66, 0, 0.5, 0.6, 0.5, [1.7, 0.8, 0.25], 0, 0.08); for (const a of [-1, 1]) for (const b of [-1, 1]) g.vara([a * 0.27, 1.62, b * 0.27], [a * 0.27, 2.26, b * 0.27], 0.035, FERROE); g.tubo(0, 2.24, 0, 0.42, 0.32, neve, 0.1, 4, 0.785); },
      casa(q, y, id) { // casa de blocos brancos com telhado de neve e janela acesa
        const g = em(id, q.x, y, q.z, q.r), w = 4.2, d = 3.4; g.bloco(0, -0.3, 0, w, 2.5, d, (a, b) => vezes(mist(NEVEE, neve, 0.45 + b * 0.25), 1), 0, 0.12); for (let f = 0; f < 3; f++) g.reta(0, 0.5 + f * 0.62, 0, w + 0.02, 0.05, d + 0.02, vezes(GELO[1], 0.8)); for (const s of [-1, 1]) g.bloco(s * (w / 2 - 0.1), -0.3, d / 2 - 0.1, 0.42, 2.6, 0.42, GELO[1], 0, 0.06);
        for (const s of [-1, 1]) g.reta(0, 2.62, s * 0.88, w + 0.7, 0.3, 2.15, neve, 0, s * 0.42); g.bloco(0, 3, 0, w + 0.75, 0.28, 0.5, neve, 0, 0.1); g.reta(-0.75, 0, d / 2 + 0.03, 0.95, 1.65, 0.1, MADE); g.reta(-0.75, 0.1, d / 2 + 0.08, 0.75, 1.45, 0.08, MAD); g.reta(1, 0.85, d / 2 + 0.03, 0.85, 0.75, 0.1, MADE); g.reta(1, 0.93, d / 2 + 0.07, 0.65, 0.59, 0.08, [1.1, 0.62, 0.24]); g.reta(1, 0.93, d / 2 + 0.13, 0.07, 0.59, 0.03, MADE); g.bloco(1.2, 2.7, -0.7, 0.6, 1.1, 0.6, PEDRA[1], 0, 0.05); g.bloco(1.2, 3.75, -0.7, 0.72, 0.16, 0.72, neve, 0, 0.05);
      },
      ...E.pecas?.(A, em),
    };
  };
  // Ponte de gelo: arco grosso, neve pisada em cima, gelo azul do lado, e mastros com fita nas pontas
  function ponte(A, p, id) {
    const { P, mist, vezes } = A, g = estojo(A)(id, p.x, 0, p.z, p.eixo === 'x' ? Math.PI / 2 : 0), w = p.l / 2 + 0.42, n = Math.round((p.r * 2) / 0.6);
    for (let i = 0; i < n; i++) { const d = -p.r + (i + 0.5) * (2 * p.r / n), h = P.arco(p, d), gr = 0.55 + 1.9 * (d / p.r) ** 2, j = 0.2 * P.ruido(i * 1.7, p.x), c = (x, y) => vezes(mist(GELO[0], GELO[1], 0.35 + 0.6 * y / gr), 0.92 + 0.16 * P.ruido(i * 2.3, 3)); g.bloco((j - 0.1) * 0.5, h - gr - 0.09, d, w * 2 + j, gr, (2 * p.r / n) * 1.08, c, 0, 0.1); g.reta(0, h - 0.1, d, w * 2 - 0.35, 0.115, (2 * p.r / n) * 1.04, cor('#a3b3c4')); }
    for (const s of [-1, 1]) for (const d of [-p.r + 0.1, p.r - 0.1]) { const x = s * (w + 0.12), h = P.arco(p, d); g.vara([x, h - 0.5, d], [x, h + 1.25, d], 0.07, MADE); g.reta(x + 0.17, h + 0.78, d, 0.34, 0.4, 0.04, PANO); }
  }
  // Beira das fendas: contorno de naAgua = 0 por quadrados, uma vez só; dele saem o paredão e a tira de chão até a beira.
  function contorno(P) {
    if (P.contorno) return P.contorno; const L = P.TAM + 2 * P.MARGEM, n = 150, u = L / n, F = P.naAgua, val = new Float32Array((n + 1) ** 2), em = (i, j) => [i * u - P.MARGEM, j * u - P.MARGEM], segs = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) val[j * (n + 1) + i] = F(...em(i, j));
    const v = (i, j) => val[j * (n + 1) + i], corta = (i0, j0, i1, j1) => { const a = v(i0, j0), b = v(i1, j1), t = a / (a - b), [x0, z0] = em(i0, j0), [x1, z1] = em(i1, j1); return [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t]; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (const t of [[[i, j], [i + 1, j], [i, j + 1]], [[i + 1, j + 1], [i, j + 1], [i + 1, j]]]) { const s = t.map(([a, b]) => v(a, b) < 0), k = s.findIndex((q, m) => q !== s[(m + 1) % 3] && q !== s[(m + 2) % 3]); if (k < 0) continue; const o = [t[k], t[(k + 1) % 3], t[(k + 2) % 3]]; segs.push([corta(...o[0], ...o[1]), corta(...o[0], ...o[2])]); }
    return (P.contorno = segs.map(([a, b]) => { const g = (p) => { const e = 0.4, x = F(p[0] + e, p[1]) - F(p[0] - e, p[1]), z = F(p[0], p[1] + e) - F(p[0], p[1] - e), h = Math.hypot(x, z) || 1; return [...p, x / h, z / h]; }, A = g(a), B = g(b); return (B[0] - A[0]) * A[3] - (B[1] - A[1]) * A[2] > 0 ? [B, A] : [A, B]; })); // cada ponto: x, z e para onde o chão fica firme
  }
  function cobertura({ THREE, P }) {
    if (!P.D.fenda) return null; const pos = [], ind = [];
    for (const s of contorno(P)) { const b = pos.length / 3; for (const [x, z, nx, nz] of s) for (const d of [-0.12, 1.3, 2.8]) { const X = x + nx * d, Z = z + nz * d; pos.push(X, P.relevo(X, Z) + (d < 2 ? 0.05 : 0.01), Z); } for (const k of [0, 1]) ind.push(b + k, b + k + 3, b + k + 1, b + k + 1, b + k + 3, b + k + 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); return g;
  }
  function enfeites(A) {
    const { THREE, P, forma, matriz, mist, vezes } = A;
    if (P.D.fenda) { // paredão de gelo: branco na beira, azul, quase preto no fundo
      const por = new Map(), prof = P.AGUA, faixas = [0.03, -0.5, -1.7, -3.4, prof - 0.3];
      for (const s of contorno(P)) { if (P.fora(s[0][0], s[0][1]) > 20) continue; const id = `mata:fenda${s[0][0] < 40 ? 0 : 1}${s[0][1] < 40 ? 0 : 1}`; if (!por.has(id)) por.set(id, []); const pos = por.get(id), pt = ([x, z, nx, nz], k) => { const d = k ? (k % 2 ? 0.28 : 0.02) - k * 0.1 + 0.55 * (P.ruido(x * 0.9 + k * 5, z * 0.9 + k * 3) - 0.5) : 0; return [x + nx * d, faixas[k] + (k && k < 4 ? 0.5 * (P.ruido(x * 0.6, z * 0.6 + k * 7) - 0.5) : 0), z + nz * d]; }; for (let k = 0; k < 4; k++) { const [a, b] = s, p = pt(a, k), q = pt(b, k), r = pt(b, k + 1), t = pt(a, k + 1); pos.push(...p, ...r, ...q, ...p, ...t, ...r); } }
      const fundo = cor('#16304c'); for (const [id, pos] of por) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); forma(id, g, matriz(0, 0, 0), (x, y, z) => { const t = Math.min(1, Math.max(0, -y / 5.5)); return vezes(t < 0.12 ? mist(neve, GELO[1], t / 0.12) : mist(mist(GELO[1], GELO[0], Math.min(1, t * 2.4)), fundo, t ** 0.8), 0.88 + 0.26 * P.ruido(x * 0.8 + z * 0.8, y * 1.6 + 20)); }); }
    }
    E.enfeites?.(A);
  }
  function extras(A) { // neve caindo: pontos soltos num bloco de ar que acompanha a câmera, um desenho só
    E.extras?.(A); const { THREE, tempo, grupo, P } = A, n = T.flocos ?? 260, r = P.sorteio(9), p = [], g = new THREE.BufferGeometry(); for (let i = 0; i < n; i++) p.push(r() * 44, r() * 13, r() * 44); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    const u = { t: tempo, foco: { value: new THREE.Vector3() }, alto: { value: 900 } }, vento = T.queda || [0.7, 1.5, 0.25], m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: `uniform float t, alto; uniform vec3 foco; varying float a; void main() { float s = fract(position.x * 7.3 + position.z * 3.1); vec3 B = vec3(44.0, 13.0, 44.0), o = foco - vec3(22.0, 0.5, 26.0), p = position + t * vec3(${vento[0].toFixed(2)}, ${(-vento[1]).toFixed(2)}, ${vento[2].toFixed(2)}) * (0.7 + 0.6 * s); p.xz += 0.35 * vec2(sin(t * 0.9 + s * 40.0), cos(t * 0.7 + s * 60.0)); p = o + mod(p - o, B); a = smoothstep(0.0, 1.5, p.y - o.y) * smoothstep(13.0, 10.0, p.y - o.y); vec4 q = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * q; gl_PointSize = alto * (0.07 + 0.1 * s) * projectionMatrix[1][1] * 0.5 / -q.z; }`,
      fragmentShader: 'varying float a; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(0.90, 0.95, 1.0, smoothstep(1.0, 0.35, r) * a * 0.8);\n#include <colorspace_fragment>\n}' }));
    const d = new THREE.Vector3(), v2 = new THREE.Vector2(); m.onBeforeRender = (rr, _c, cam) => { cam.getWorldDirection(d); const k = d.y < -0.05 ? Math.min(60, cam.position.y / -d.y) : 30; u.foco.value.copy(cam.position).addScaledVector(d, k); u.foco.value.y = 0; u.alto.value = rr.getDrawingBufferSize(v2).y; m.material.uniformsNeedUpdate = true; }; m.name = 'neve'; m.frustumCulled = false; m.renderOrder = 4; grupo.add(m);
  }
  return {
    areia: true, flor: 2, sombraPe: 1.7, seixos: [cor('#7e8b9b'), cor('#5f6d80')], muroCor: [0.98, 1.06, 1.16], muroTelha: '#6f8db0', ponte, cobertura,
    vento: { cor: cor('#d3dee8'), corre: [2.4, 0.5], forca: 0.34, ...T.vento }, ...E, pecas, enfeites, extras, baixas: ['seixal', 'arbusto', 'monte', 'pegadas', 'flechas', 'escudo', 'fogueira', ...(E.baixas || [])],
    chao: { margem: cor('#8db4cf'), trilha: [0.335, 0.345, 0.40], ...E.chao }, agua: { fundo2: true, opaca: 1, corre: 0, // fundo da fenda: escuro, com névoa que passa devagar
      glsl: `{ vec2 n = vMar * 0.16 + vec2(uTempo * 0.03, uTempo * 0.012); float k = sin(n.x * 1.3 + 1.7 * sin(n.y * 0.9)) * 0.5 + sin(n.y * 1.9 + 1.3 * sin(n.x * 1.4 + 2.0)) * 0.32 + sin((n.x + n.y) * 3.1) * 0.18; diffuseColor.rgb = mix(vec3(0.018, 0.05, 0.10), vec3(0.16, 0.27, 0.38), smoothstep(-0.35, 0.95, k)); }` }, folhas: { arbusto: [['#7f93a8', '#c5d2de'], ['#8397ab', '#c9d6e1']] },
    glslChao: `{ // lajedo aqui é gelo limpo: azul, com trincas claras
      vec2 g0 = vChao / 12.0 + 0.012 * sin(vChao.yx * 1.9); float trinca = smoothstep(0.55, 0.95, 1.0 - abs(lj.a - 0.45) * 2.2) * 0.3 * laje; vec3 azul = mix(vec3(${GELO[0].map((v) => (v * 1.15).toFixed(3)).join(', ')}), vec3(${GELO[1].map((v) => (v * 0.86).toFixed(3)).join(', ')}), smoothstep(0.3, 0.7, gr2.a * 0.6 + mk.a * 0.5));
      float gelo = laje * (1.0 - smoothstep(0.12, -0.14, beira)); cor = mix(cor, azul * (0.94 + 0.12 * gr.a), gelo * 0.85); cor = mix(cor, vec3(0.66, 0.79, 0.87), trinca * gelo); }${E.glslChao || ''}`,
    luz: { ceu: 0xe6eefb, chao: 0x7f97bb, forca: 2.1, sol: 0xfff0dc, brilho: 1.95, de: [-26, 44, 40], ...E.luz },
  };
}
// Restos de batalha espalhados: [[peça, x, z, r, extra], ...] vira GRANDES, com o fecho certo de cada um.
const FECHO = { iglu: 2.2, lanca: 0.4, barricada: 1.1, bandeira: 0.45, caixas: 0.8, treno: 1.6, escudo: 0, flechas: 0, fogueira: 0.5, casa: 2.9, lanterna: 0.6, cristal: 0.7, serac: 1, costelao: 1.7, pegadas: 0, penedo: 0.8 };
export const restos = (l) => l.map(([t, x, z, r = 0, o = {}], k) => ({ t, x, z, r, v: (k * 0.37 + 0.21) % 1, fecho: (FECHO[t] ?? 0.6) * (o.e ? o.e / (t === 'iglu' ? 1.7 : 1) : 1), junto: !['iglu', 'casa', 'costelao'].includes(t), ...o }));
export const parapeitos = (linhas) => linhas.flatMap(([x0, z0, x1, z1], l) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.05)); return Array.from({ length: n + 1 }, (_, k) => ({ t: 'parapeito', junto: true, x: x0 + ((x1 - x0) * k) / n, z: z0 + ((z1 - z0) * k) / n, r: Math.atan2(-(z1 - z0), x1 - x0), v: (k * 0.37 + l * 0.61) % 1, fecho: 0.55 })); });
