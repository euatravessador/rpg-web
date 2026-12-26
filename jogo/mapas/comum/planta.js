// Planta de um campo de 80 x 80: só contas, sem three.js, para poder testar fora do navegador.
// Leste = +x, sul = +z, 1 unidade = 1 quadradinho. Portais, covas e pontos são quadradinhos (inteiros), como na capital.
// Cada mapa entrega uma descrição D (exemplo completo em ../campo/planta.js) e recebe a planta pronta.
import { sorteio, ruido, suave, distSeg } from '../capital/planta.js';
export { ruido, sorteio };

export const TAM = 80, MARGEM = 24; // margem: paisagem que aparece além da borda, onde não se pisa
export const s01 = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
export const fora = (x, z) => Math.max(0, -x, x - TAM, -z, z - TAM);
// Distância até uma linha suave, menos meia largura: serve para rio e para trilha.
export function faixa(p, l) {
  const s = suave(p);
  return { l, p, s, d: (x, z) => { let m = 99; for (let i = 0; i < s.length - 1; i++) m = Math.min(m, distSeg(x, z, s[i], s[i + 1])); return m - l / 2; },
    rumo: (x, z) => { let m = 99, r = [0, 0]; for (let i = 0; i < s.length - 1; i++) { const [a, b] = [s[i], s[i + 1]], d = distSeg(x, z, a, b), c = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (d < m) { m = d; r = [(b[0] - a[0]) / c, (b[1] - a[1]) / c]; } } return r; } }; // para onde a linha corre perto de (x, z)
}
// Lado por onde se entra. local devolve [ao longo da borda, distância da borda para dentro].
const LADOS = {
  norte: { local: (x, z) => [x, z], volta: (u, v) => [u, v], gira: 0 }, sul: { local: (x, z) => [x, TAM - z], volta: (u, v) => [u, TAM - 1 - v], gira: Math.PI },
  oeste: { local: (x, z) => [z, x], volta: (u, v) => [v, u], gira: Math.PI / 2 }, leste: { local: (x, z) => [z, TAM - x], volta: (u, v) => [TAM - 1 - v, u], gira: -Math.PI / 2 },
};

// Trecho alto: chapada plana de beira torta, com paredão em volta e uma subida só (rampa ou degraus).
// q: { x, z, rx, rz, h, semente, SUBIDA: { a: ângulo na beira, rumo: para onde desce, l: largura, comp }, covas }
function criarAlto(q) {
  const torto = (t) => 1 + 0.07 * Math.sin(3 * t + q.semente) + 0.05 * Math.sin(5 * t + q.semente * 2.3) + 0.025 * Math.sin(9 * t + q.semente);
  const beira = (t, fora = 0) => { const f = torto(t); return [q.x + (q.rx * f + fora) * Math.sin(t), q.z + (q.rz * f + fora) * Math.cos(t)]; };
  const d = (x, z) => { const a = (x - q.x) / q.rx, b = (z - q.z) / q.rz; return (Math.hypot(a, b) / torto(Math.atan2(a, b)) - 1) * Math.min(q.rx, q.rz); }; // negativo = em cima
  const S = q.SUBIDA, B = beira(S.a, -0.3), dx = Math.sin(S.rumo), dz = Math.cos(S.rumo), pe = [B[0] + dx * S.comp, B[1] + dz * S.comp];
  const naSubida = (x, z) => [1 - ((x - B[0]) * dx + (z - B[1]) * dz) / S.comp, (x - B[0]) * dz - (z - B[1]) * dx]; // [0 no pé e 1 no alto, de lado]
  const alem = 1 + 1.6 / S.comp;
  return {
    ...q, beira, d, topo: B, pe, naSubida, alem,
    longe: (x, z) => Math.min(d(x, z), distSeg(x, z, B, pe) - S.l / 2 - 0.35),
    altura(x, z) { if (d(x, z) < 0) return q.h; const [t, w] = naSubida(x, z); return t >= 0 && t <= alem && Math.abs(w) <= S.l / 2 + 0.35 ? q.h * Math.min(1, t) : null; },
    fecha(x, z) { // true = bloqueia, false = é a subida, null = não é com ela
      const [t, w] = naSubida(x, z), s = d(x, z);
      if (t > -0.12 && t <= alem && Math.abs(w) <= S.l / 2) return false;
      return Math.abs(s) < 0.95 || (s > 0 && t > 0.1 && t <= alem && Math.abs(w) < S.l / 2 + 1.1) ? true : null;
    },
  };
}

// Rocha ou patamar de contorno livre: q.p são os cantos, em volta. Mesmas funções do trecho alto, com estas diferenças:
// base: nível do pé (patamar em cima de patamar vem ANTES do de baixo na lista). Sem SUBIDA, é rocha onde não se pisa.
// SUBIDA.em: ponto [x, z] perto da beira onde a rampa encosta.
function criarPoligono(q) {
  const n = q.p.length, V = [], base = q.base || 0, forte = 1.7 * (q.torto ?? 1), volta = 2 * Math.PI;
  for (let i = 0; i < n; i++) { // contorno suave e fechado, com a beira gasta
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => q.p[(i + k + n) % n]), m = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 1.3));
    for (let k = 0; k < m; k++) {
      const t = k / m, [x, z] = [0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t));
      V.push([x + (ruido(x / 2.4 + 3, z / 2.4 + q.semente) - 0.5) * forte, z + (ruido(x / 2.4 + 9, z / 2.4 + 5 + q.semente) - 0.5) * forte]);
    }
  }
  const N = V.length, anda = [0]; let area = 0;
  V.forEach((v, i) => { const w = V[(i + 1) % N]; anda.push(anda[i] + Math.hypot(w[0] - v[0], w[1] - v[1])); area += v[0] * w[1] - w[0] * v[1]; });
  const giro = Math.sign(area), xs = V.map((v) => v[0]), zs = V.map((v) => v[1]), X0 = Math.min(...xs), X1 = Math.max(...xs), Z0 = Math.min(...zs), Z1 = Math.max(...zs);
  const normal = (j) => { const p = V[(j + N - 1) % N], s = V[(j + 1) % N], h = Math.hypot(s[0] - p[0], s[1] - p[1]) || 1; return [((s[1] - p[1]) / h) * giro, (-(s[0] - p[0]) / h) * giro]; };
  const beira = (t, fora = 0) => { const l = ((((t / volta) % 1) + 1) % 1) * anda[N]; let i = 0; while (i < N - 1 && anda[i + 1] <= l) i++; const a = V[i], b = V[(i + 1) % N], k = (l - anda[i]) / (anda[i + 1] - anda[i] || 1), u = normal(i), w = normal((i + 1) % N); return [0, 1].map((j) => a[j] + (b[j] - a[j]) * k + (u[j] + (w[j] - u[j]) * k) * fora); };
  const d = (x, z) => { // negativo = em cima; longe da caixa basta uma conta por alto
    const longe = Math.max(X0 - x, x - X1, Z0 - z, z - Z1); if (longe > 8) return longe;
    let m = 99, c = false; for (let i = 0, j = N - 1; i < N; j = i++) { const a = V[i], b = V[j]; m = Math.min(m, distSeg(x, z, a, b)); if ((a[1] > z) !== (b[1] > z) && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c; }
    return c ? -m : m;
  };
  const S = q.SUBIDA, comum = { ...q, base, poligono: true, beira, d, n: Math.round(anda[N] / 1.15) };
  if (!S && !q.pisa) return { ...comum, covas: [], alem: 0, naSubida: () => [-9, 9], longe: d, altura: (x, z) => (d(x, z) < 0 ? q.h : null), fecha: (x, z) => (d(x, z) < 0.95 ? true : null) };
  if (!S) return { ...comum, covas: [], alem: 0, naSubida: () => [-9, 9], longe: d, altura: (x, z) => (d(x, z) < 0 ? q.h : null), fecha: (x, z) => (Math.abs(d(x, z)) < 0.95 ? true : null) }; // q.pisa: ilha alta, chega-se por ponte
  let t0 = 0, perto = 99; for (let k = 0; k < 720; k++) { const t = (k / 720) * volta, [x, z] = beira(t), m = Math.hypot(x - S.em[0], z - S.em[1]); if (m < perto) { perto = m; t0 = t; } }
  const B = beira(t0, -0.5), dx = Math.sin(S.rumo), dz = Math.cos(S.rumo), pe = [B[0] + dx * S.comp, B[1] + dz * S.comp], alem = 1 + 1.9 / S.comp;
  const naSubida = (x, z) => [1 - ((x - B[0]) * dx + (z - B[1]) * dz) / S.comp, (x - B[0]) * dz - (z - B[1]) * dx];
  return {
    ...comum, covas: q.covas || [], topo: B, pe, naSubida, alem, longe: (x, z) => Math.min(d(x, z), distSeg(x, z, B, pe) - S.l / 2 - 0.35),
    altura(x, z) { if (d(x, z) < 0) return q.h; const [t, w] = naSubida(x, z); return t >= 0 && t <= alem && Math.abs(w) <= S.l / 2 + 0.35 ? base + (q.h - base) * Math.min(1, t) : null; },
    fecha(x, z) { const [t, w] = naSubida(x, z), s = d(x, z); if (t > -0.12 && t <= alem && Math.abs(w) <= S.l / 2) return false; return Math.abs(s) < 0.95 || (s > 0 && t > 0.1 && t <= alem && Math.abs(w) < S.l / 2 + 1.1) ? true : null; },
  };
}

export function criarPlanta(D) {
  const { ZONAS, AGUA = -0.42, naAgua, PONTES = [], RODA = { x: -999, z: -999, r: 0 } } = D, lado = LADOS[D.lado], muro = D.muro ?? 8, muroL = D.muroL ?? 21; // distância da muralha até a borda e quanto ela vai para cada lado
  const [px, pz] = lado.volta(40, 3), [ix, iz] = lado.volta(40, 6), PORTAL = { x: px, z: pz }, inicio = { x: ix, z: iz };
  const larga = D.muroL ? muroL + 6 : 14;
  const ALTOS = (D.ALTOS || []).map((q) => (q.p ? criarPoligono(q) : criarAlto(q))), doAlto = (x, z) => Math.min(99, ...ALTOS.map((q) => q.longe(x, z)));
  const VAGAS = (D.vagas || [[37, 8], [37, 4]]).map(([u, v]) => { const [x, z] = lado.volta(u, v); return { x, z }; }); // clareiras da chegada: nem árvore nem pedra perto
  const POSTES = [38, 42].map((u) => lado.volta(u, 3)); // os dois pés do portal de volta
  const limpo = D.limpo || (() => false);
  const GRANDES = D.GRANDES || [], fechado = D.fechado || GRANDES.length ? (x, z, folga) => !!D.fechado?.(x, z, folga) || GRANDES.some((g) => Math.hypot(g.x - x, g.z - z) < g.fecho + folga) : null; // GRANDES: peças de lugar certo, { t, x, z, fecho, r, ... }
  const emCima = (x, z, m) => ALTOS.every((q) => q.longe(x, z) >= m || (q.poligono && (q.SUBIDA || q.pisa) && q.d(x, z) < -m)); // chão firme, longe de beira
  const ingreme = (x, z) => !!D.ingreme && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => Math.abs(relevo(x + i, z + j) - relevo(x, z)) > D.ingreme); // face de duna que não se sobe

  // Quanto cada zona manda em (x, z): 0 a 1, com beira torta.
  const pesos = (x, z) => {
    const a = x + (ruido(x / 6, z / 6 + 30) - 0.5) * 7, b = z + (ruido(x / 6 + 30, z / 6) - 0.5) * 7;
    return ZONAS.map((q) => Math.exp(-(((a - q.x) / q.rx) ** 4) - ((b - q.z) / q.rz) ** 4));
  };
  const BASE = { tom: [1, 1, 1], terra: 0.05, capim: [0.9, 0.4], ...D.base };
  function solo(x, z) { // cor, terra e capim misturados; dono = zona mais forte; divisa = 1 na fronteira
    const p = pesos(x, z), o = { dono: null, divisa: 0 };
    let s = 0, m = 0, m2 = 0;
    p.forEach((v, i) => { s += v; if (v > m) { m2 = m; m = v; o.dono = ZONAS[i]; } else if (v > m2) m2 = v; });
    if (m < 0.25) o.dono = null;
    o.divisa = m < 0.45 || m2 / (m || 1) > 0.5 ? 1 : 0;
    const t = 1 / Math.max(1, s), mix = (base, f) => base * (1 - s * t) + p.reduce((q, v, i) => q + v * t * f(ZONAS[i]), 0);
    o.tom = [0, 1, 2].map((k) => mix(BASE.tom[k], (q) => q.tom[k])); o.terra = mix(BASE.terra, (q) => q.terra);
    o.densidade = mix(BASE.capim[0], (q) => q.capim[0]); o.alto = mix(BASE.capim[1], (q) => q.capim[1]);
    return o;
  }
  const TRILHAS = D.TRILHAS.map((t) => faixa(t.p, t.l));
  const beiraDaTrilha = (x, z) => { let m = 99; for (const t of TRILHAS) m = Math.min(m, t.d(x, z)); return m; }; // negativo = em cima da trilha
  const daRoda = (x, z) => Math.hypot(x - RODA.x, z - RODA.z);
  const arco = (p, d) => (p.plano ? p.h : 0.12 + 0.62 * (1 - (d / p.r) ** 2));
  const naPonte = (p, x, z) => (p.eixo === 'x' ? [x - p.x, z - p.z] : [z - p.z, x - p.x]); // [ao longo, de lado]

  function relevo(x, z) {
    const a = naAgua(x, z), [u, v] = lado.local(x, z);
    const plano = s01((a - 1.2) / 6) * s01((Math.hypot(u - 40, v - 3) - 5) / 8) * s01((daRoda(x, z) - RODA.r - 1) / 5) * (ALTOS.length ? s01((doAlto(x, z) - 0.2) / 6.5) : 1) * (v < 0 && Math.abs(u - 40) < larga ? Math.max(D.muroL ? s01(1 + v / muro / 0.6) : 0, s01((Math.abs(u - 40) - larga + 5) / 5)) : 1); // chão plano no pé da muralha
    const trilha = 0.55 + 0.45 * s01(beiraDaTrilha(x, z) / 4), p = fora(x, z);
    return -(D.fundo ?? 1.25) * s01((0.75 - a) / 1.7) + plano * (Math.max(-0.25, D.morro(x, z)) * trilha + Math.min(6, p * 0.35) * (0.4 + ruido(x / 9 + 7, z / 9)) * (D.borda ?? 1)) + (D.plato?.(x, z) || 0);
  }
  function altura(x, z) {
    for (const p of PONTES) { const [d, w] = naPonte(p, x, z); if (Math.abs(d) < p.r && Math.abs(w) <= p.l / 2 + 0.35) return arco(p, d); }
    for (const q of ALTOS) { const h = q.altura(x, z); if (h !== null) return h; }
    const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j; // mesma divisão de triângulos da malha
    const a = relevo(i, j), b = relevo(i + 1, j), c = relevo(i, j + 1), e = relevo(i + 1, j + 1);
    return u + v <= 1 ? a + (b - a) * u + (c - a) * v : e + (c - e) * (1 - u) + (b - e) * (1 - v);
  }

  // D.fenda: naAgua vira a beira de um precipício (AGUA é o fundo). Quem anda usa relevo; a malha do chão cai antes da beira e a borda é desenhada à parte.
  const malha = D.fenda ? (x, z) => (naAgua(x, z) < 1.2 ? AGUA - 1 : relevo(x, z)) : relevo;

  // ---- Covas: cobrem o mapa inteiro. Cada nova é a mais longe das outras e as espécies entram por distância, a mais fraca perto da entrada ----
  // D.CLAREIRAS, se houver, são os lugares permitidos (e ficam limpos de árvore); sem ela, vale qualquer chão livre.
  const covas = D.CHEFE ? [{ ...D.CHEFE, quantos: 1 }] : [], limpas = [...covas, ...(D.CLAREIRAS || []).map(([x, z]) => ({ x, z }))];
  {
    const r = sorteio(D.semente + 5), total = D.ESPECIES.reduce((s, e) => s + e[1], 0), fixas = D.FIXAS || [], novas = ALTOS.flatMap((q) => q.covas.map(([x, z]) => ({ x, z }))); // FIXAS: covas de lugar e espécie certos
    while (novas.length < total) {
      let melhor = null, nota = -1;
      for (let k = 0; k < (D.CLAREIRAS?.length || 900); k++) {
        const [x, z] = D.CLAREIRAS?.[k] || [5 + Math.floor(r() * 70), 5 + Math.floor(r() * 70)], a = x + 0.5, b = z + 0.5;
        if (naAgua(a, b) < 2.4 || limpo(a, b) || fechado?.(a, b, 2.5) || !emCima(a, b, 2.6) || (D.ingreme && [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].some(([i, j]) => ingreme(a + i, b + j))) || Math.hypot(x - inicio.x, z - inicio.z) < 9.5) continue;
        const n = Math.min(...[...fixas, ...novas].map((c) => Math.hypot(c.x - x, c.z - z)), D.CHEFE ? Math.hypot(D.CHEFE.x - x, D.CHEFE.z - z) - 5 : 99, 40);
        if (n > nota) { nota = n; melhor = { x, z }; }
      }
      novas.push(melhor);
    }
    const longe = (c) => Math.hypot(c.x - inicio.x, c.z - inicio.z);
    novas.sort((a, b) => longe(a) - longe(b));
    let i = 0; for (const [especie, n] of D.ESPECIES) for (let k = 0; k < n; k++) covas.push({ especie, ...novas[i++], raio: 2, quantos: 1 });
    covas.push(...fixas.map((c) => ({ raio: 2, quantos: 1, ...c }))); limpas.push(...novas, ...fixas);
  }

  // ---- Onde pisa e o que tem em cada lugar ----
  const passa = new Uint8Array(TAM * TAM).fill(1), rnd = sorteio(D.semente), coisas = []; // { t, x, z, r, v, fecho }
  const livre = (x, z) => x >= 0 && z >= 0 && x < TAM && z < TAM && passa[z * TAM + x] === 1;
  const cadaUm = (faz) => { for (let z = 0; z < TAM; z++) for (let x = 0; x < TAM; x++) if (faz(x + 0.5, z + 0.5)) passa[z * TAM + x] = 0; }; // fecha onde faz() diz que sim
  const fecha = (cx, cz, r) => cadaUm((x, z) => Math.hypot(x - cx, z - cz) <= r);
  const longeDeCova = (x, z, d) => limpas.every((c) => Math.hypot(c.x + 0.5 - x, c.z + 0.5 - z) > d);
  const elos = covas.map((c) => { // corredor da cova até a trilha mais perto, para o amontoado não a isolar
    let m = null; for (const t of TRILHAS) for (const [a, b] of t.s) { const d = Math.hypot(a - c.x - 0.5, b - c.z - 0.5); if (!m || d < m.d) m = { d, a, b }; }
    return [[c.x + 0.5, c.z + 0.5], [m.a, m.b]];
  });
  // fecho: raio que a coisa fecha (0 = só enfeite). Recusa trilha, água, cova, portal e vizinho colado.
  function poe(t, x, z, { fecho = 0.4, folga = 1.6, trilha = 0.7, ...o } = {}) {
    x = Math.floor(x) + 0.5; z = Math.floor(z) + 0.5;
    const [u, v] = lado.local(x, z);
    if (beiraDaTrilha(x, z) < trilha + fecho || naAgua(x, z) < 0.9 + fecho * 0.5 || !longeDeCova(x, z, 2.2 + fecho) || Math.hypot(u - 40, v - 5) < 5) return false;
    if (ALTOS.some((q) => { const s = q.d(x, z), [t, w] = q.naSubida(x, z); return Math.abs(s) < 1.2 + fecho || (t > -0.3 && t < q.alem && Math.abs(w) < 2.6); }) || VAGAS.some((p) => Math.hypot(p.x + 0.5 - x, p.z + 0.5 - z) < 3.6 + fecho)) return false;
    if (fecho && D.bosque && elos.some(([a, b]) => distSeg(x, z, a, b) < 0.8 + fecho)) return false;
    if (daRoda(x, z) < RODA.r + 1.4 + fecho && !o.ruina) return false;
    if (coisas.some((c) => Math.hypot(c.x - x, c.z - z) < folga + (c.fecho || 0))) return false;
    coisas.push({ t, x, z, r: rnd() * 6.28, v: rnd(), fecho, ...o });
    if (fecho) fecha(x, z, fecho);
    return true;
  }
  const amontoado = (x, z) => !!D.bosque && naAgua(x, z) > 1.6 && !limpo(x, z) && beiraDaTrilha(x, z) > 1.3 && longeDeCova(x, z, 4) && doAlto(x, z) > 1.5 && Math.hypot(x - inicio.x, z - inicio.z) > 6 && elos.every(([a, b]) => distSeg(x, z, a, b) > 1.7) && D.bosque(x, z);
  cadaUm((cx, cz) => { // água, pontes, beira do mapa e amontoados de árvore
    const p = PONTES.find((q) => { const [d, w] = naPonte(q, cx, cz); return Math.abs(d) < q.r + (q.plano ? -0.3 : 0.6) && Math.abs(w) < q.l / 2 + 1.1; }), x = cx - 0.5, z = cz - 0.5, [u, v] = lado.local(cx, cz);
    if (Math.min(x, z, TAM - 1 - x, TAM - 1 - z) < 1 + (D.beira ?? 1.4) * ruido(x / 3, z / 3) && !(v < (D.beira ? 6 : 4) && Math.abs(u - 40.5) < 2)) return true;
    if (VAGAS.some((q) => q.x === x && q.z === z)) return true; // fechada só enquanto o cenário nasce
    if (p?.alta) return Math.abs(naPonte(p, cx, cz)[1]) > p.l / 2; // ponte entre dois altos
    for (const q of ALTOS) { const f = q.fecha(cx, cz); if (f !== null) return f; }
    if (p) return Math.abs(naPonte(p, cx, cz)[1]) > p.l / 2;
    return altura(cx, cz) < AGUA + 0.12 || naAgua(cx, cz) < 0.35 || amontoado(cx, cz) || fechado?.(cx, cz, 0) || ingreme(cx, cz);
  });
  for (const g of GRANDES) coisas.push({ r: 0, v: 0.5, grande: true, ...g });
  D.antes?.({ cadaUm, fecha, poe, ALTOS });
  // peças grandes que dão a cara de cada área: [peça, quantas, raio que fecha, espaço em volta, até onde da água]
  for (const q of ZONAS) for (const [t, n, fecho, folga = 2.6, agua = 99] of q.marcos || []) for (let k = 0, i = 0; k < n && i < 600; i++) {
    const x = q.x + (rnd() * 2 - 1) * q.rx, z = q.z + (rnd() * 2 - 1) * q.rz;
    if (x < 3 || z < 3 || x > 77 || z > 77 || solo(x, z).dono !== q || limpo(x, z) || ALTOS.some((a) => a.poligono && !a.SUBIDA && !a.pisa && a.d(x, z) < 1)) continue;
    if (agua < 99 && naAgua(x, z) > agua && rnd() < 0.8) continue;
    if (poe(t, x, z, { fecho, folga })) k++;
  }
  // árvores: poucas no meio das áreas, mais nas divisas, e fechadas na beira do mapa e nos amontoados
  const quemNasce = (x, z, v) => { const l = solo(x, z).dono?.arvores || D.arvores; return l[Math.floor(v * l.length)]; };
  const [chDivisa, chMeio] = D.arvoredo || [0.4, 0.05], miudos = D.miudos || ['arbusto', 'pedrinha', 'pedrinha', 'arbusto'];
  for (let i = 0; i < 5200; i++) {
    const x = 1 + rnd() * 78, z = 1 + rnd() * 78;
    if (limpo(x, z)) continue;
    const s = solo(x, z), b = !livre(Math.floor(x), Math.floor(z));
    if (b) { if (ALTOS.some((q) => q.poligono && !q.SUBIDA && !q.pisa && q.d(x, z) < 1) && rnd() > 0.02) continue; if (naAgua(x, z) > 1.4 && daRoda(x, z) > RODA.r + 1.6 && !fechado?.(x, z, 1) && !(D.ingreme && Math.min(x, z, TAM - x, TAM - z) > 3)) poe(quemNasce(x, z, rnd()), x, z, { folga: 1.7 }); continue; }
    if (rnd() < (s.divisa ? chDivisa : chMeio)) poe(rnd() < 0.8 ? quemNasce(x, z, rnd()) : rnd() < 0.5 ? 'pedra' : 'arbusto', x, z, { folga: s.divisa ? 2.1 : 3.2 });
    else if (rnd() < 0.08) poe(miudos[i % 4], x, z, { fecho: 0, folga: 1.1 });
  }
  if (D.bosque) for (let z = 1; z < TAM - 1; z++) for (let x = 1; x < TAM - 1; x++) // nada de parede invisível: tampa os buracos do amontoado
    if (amontoado(x + 0.5, z + 0.5) && coisas.every((c) => Math.hypot(c.x - x - 0.5, c.z - z - 0.5) > (c.fecho ? 1.35 : 0.9))) coisas.push({ t: D.tampa, x: x + 0.2 + rnd() * 0.6, z: z + 0.2 + rnd() * 0.6, r: rnd() * 6.28, v: rnd(), fecho: 0 });
  if (D.bosque) for (const c of coisas) c.fundo = [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, 2], [2, 2], [-2, -2], [2, -2]].every(([i, j]) => !livre(Math.floor(c.x + i), Math.floor(c.z + j)));
  const mata = []; // além da borda, só para olhar
  for (let z = -MARGEM; z < TAM + MARGEM; z += 2.7) for (let x = -MARGEM; x < TAM + MARGEM; x += 2.7) {
    const cx = x + rnd() * 2, cz = z + rnd() * 2, p = fora(cx, cz), [u, v] = lado.local(cx, cz);
    if (p < 0.7 || p > 18 || naAgua(cx, cz) < 1.5 || beiraDaTrilha(cx, cz) < 1.5 || (v < 0 && v > -muro - 3 && Math.abs(u - 40) < muroL + 3) || fechado?.(cx, cz, 1)) continue;
    if (rnd() < (D.mata ?? 0.42)) mata.push({ x: cx, z: cz, r: rnd() * 6.28, v: rnd(), t: quemNasce(cx, cz, rnd()) });
  }

  function busca(x, z) { // em largura, 8 lados, sem cortar quina
    const d = new Int32Array(TAM * TAM).fill(-1), fila = [[x, z]];
    d[z * TAM + x] = 0;
    for (let q = 0; q < fila.length; q++) {
      const [a, b] = fila[q];
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        if ((!i && !j) || !livre(a + i, b + j) || !livre(a + i, b) || !livre(a, b + j)) continue;
        const k = (b + j) * TAM + a + i;
        if (d[k] < 0) { d[k] = d[b * TAM + a] + 1; fila.push([a + i, b + j]); }
      }
    }
    return d;
  }
  for (const q of VAGAS) passa[q.z * TAM + q.x] = 1;
  for (const [x, z] of POSTES) passa[z * TAM + x] = 0;
  { const d = busca(inicio.x, inicio.z); for (let k = 0; k < d.length; k++) if (d[k] < 0) passa[k] = 0; if (D.GRANDES) for (let k = covas.length - 1; k >= 0; k--) if (!livre(covas[k].x, covas[k].z)) covas.splice(k, 1); } // ilha vira bloqueado; cova presa atrás de rocha ou duna sai
  const anda = (x, z) => livre(Math.floor(x), Math.floor(z));
  return {
    D, TAM, MARGEM, AGUA, PORTAL, inicio, ZONAS, covas, solo, TRILHAS, beiraDaTrilha, naAgua, PONTES, arco, naPonte, fora, daRoda, RODA, relevo, malha, altura, coisas, mata, ALTOS, busca, anda, ruido, sorteio, gira: lado.gira, muro, muroL,
    portais: [{ ...PORTAL, para: D.cidade || 'capital', chega: D.VOLTA }],
    pontos: [{ nome: `Entrada: ${D.nome}`, ...inicio }, ...PONTES.map((p) => ({ nome: p.nome, x: Math.floor(p.x), z: Math.floor(p.z) })), ...ALTOS.filter((q) => q.covas.length).map((q) => ({ nome: q.nome, x: q.covas[0][0], z: q.covas[0][1] })), ...D.pontos({ covas })],
  };
}
