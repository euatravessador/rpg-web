// Região 2, deserto: peças, muralha de barro e ar com areia, usados pelos quatro mapas. Cada mapa chama tema({ ...cores, ... }) e soma o que é só dele.
// As cores do lugar entram em T: pedra e pedra2 = [escura, clara]; areia = cor do chão, para o que está meio soterrado.
import { folhudas } from './plantas.js';

export const cor = (h) => [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); // hex -> linear, sem three.js
const CAL = cor('#e9deca'), CALE = cor('#c9b594'), MAD = cor('#8f6d50'), ESC = cor('#54412f'), OSSO = cor('#e6dcc4'), TURQ = cor('#6fa3a0'), TELHA = cor('#b9705a'), ANIL = cor('#6a82a4'), OURO = cor('#cfa85c');

// Estojo de desenho: as mesmas formas, com a origem posta em (x, y, z) e girada.
export function estojo(A) {
  const { THREE, forma, matriz, cubo, cilR, bola, bolinha, galho } = A, guarda = new Map();
  function macia(w, h, d, r = 0.12) { // caixa de quina gasta, como barro ou pedra velha; base em y = 0
    const k = [w, h, d, r].map((v) => v.toFixed(1)).join(); if (guarda.has(k)) return guarda.get(k);
    r = Math.min(r, w / 2.01, h / 2.01, d / 2.01); const g = new THREE.BoxGeometry(1, 1, 1, 3, 3, 3).toNonIndexed(), p = g.attributes.position, V = new THREE.Vector3(), eixo = (v, L) => [-L / 2, -L / 2 + r, L / 2 - r, L / 2][Math.round((v + 0.5) * 3)];
    for (let i = 0; i < p.count; i++) { const q = [eixo(p.getX(i), w), eixo(p.getY(i), h), eixo(p.getZ(i), d)], c = [w, h, d].map((L, j) => Math.max(r - L / 2, Math.min(L / 2 - r, q[j]))); V.set(q[0] - c[0], q[1] - c[1], q[2] - c[2]).normalize(); p.setXYZ(i, c[0] + V.x * r, c[1] + V.y * r + h / 2, c[2] + V.z * r); }
    g.computeVertexNormals(); guarda.set(k, g); return g;
  }
  return (id, x, y, z, ry = 0, e = 1, rx = 0, rz = 0) => {
    const base = matriz(x, y, z, ry, e, e, e, rx, rz), V = new THREE.Vector3(), f = (g, m, c, fino) => forma(id, g, base.clone().multiply(m), c, fino), pt = (p) => V.set(...p).applyMatrix4(base).toArray();
    return {
      f, ponto: pt, matriz,
      bloco: (x, y, z, w, h, d, c, ry = 0, r = 0.1, rx = 0, rz = 0) => f(macia(w, h, d, r), matriz(x, y, z, ry, 1, 1, 1, rx, rz), c),
      reta: (x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0, fino) => f(cubo, matriz(x, y + h / 2, z, ry, w, h, d, rx, rz), c, fino),
      vara: (a, b, r, c) => galho(id, pt(a), pt(b), r * e, c),
      tubo: (x, y, z, r, h, c, topo = 1, lados = 10, ry = 0, rx = 0, rz = 0) => { const k = `t${topo},${lados}`; if (!guarda.has(k)) { const g = new THREE.CylinderGeometry(topo, 1, 1, lados).translate(0, 0.5, 0); if (lados < 7) { const q = g.toNonIndexed(); q.computeVertexNormals(); guarda.set(k, q); } else guarda.set(k, g); } f(guarda.get(k), matriz(x, y, z, ry, r, h, r, rx, rz), c); },
      bola: (x, y, z, w, h, d, c) => f(bola, matriz(x, y, z, 0, w, h, d), c), bolinha: (x, y, z, w, h, d, c) => f(bolinha, matriz(x, y, z, 0, w, h, d), c), cilR,
    };
  };
}

export function tema(T, E = {}) {
  const pecas = (A) => {
    const { C, P, mist, vezes, rnd, pedras, matriz, forma, galho } = A, ruidoDe = P.ruido, em = estojo(A), F = folhudas(A), fr = (q, k) => (q.v * (k + 3) * 7.31) % 1;
    const sec = [cor('#8f8a58'), cor('#c6bb84')], cac = [cor('#66805f'), cor('#9db088')];
    // arenito: faixas deitadas, mais claras no topo. y é a altura dentro da peça (0 a 1)
    const estrato = (par, n = 6, s = 0) => (x, y, z) => vezes(mist(par[0], par[1], Math.min(1, Math.max(0, 0.35 + y * 0.75))), 0.84 + 0.3 * ruidoDe(3 + s, y * n + 0.2 * ruidoDe(x * 2 + 9, z * 2 + 9) + 40));
    const rocha = (id, x, y, z, s, alto, r, k, par = T.pedra) => forma(id, pedras[k & 3], matriz(x, y + s * alto * 0.3, z, r, s, s * alto, s * 0.92), estrato(par, 3.2, k));
    const pedraP = (x, y) => vezes(mist(T.bloco[0], T.bloco[1], Math.min(1, Math.max(0, 0.55 + y * 0.6))), 0.98);
    const tomDe = (k) => { const v = 0.86 + 0.24 * ruidoDe(k * 3.7, k * 1.3 + 5); return (x, y, z) => vezes(pedraP(x, y), v); };
    const monte = (g, x, z, r, h, fundo = r) => { const [a, y, b] = g.ponto([x, 0, z]); A.montes.push([a, y, b, r, h, fundo]); }; // areia juntada no pé
    const pir = (g, s, h, n, faltam = 0.25, ponta = true) => { // pirâmide de fiadas, com pedras caídas
      for (let k = 0; k < n; k++) { const w = s * (1 - k / n) + 0.3, y = (k * h) / n, e = h / n; g.bloco(0, y, 0, w, e + 0.05, w, tomDe(k + s), 0, 0.07); if (w > 1.6) for (let i = 0; i < w / 1.5 - 0.4; i++) for (const lado of [0, 1]) { if (rnd() < faltam + 0.35) continue; const u = -w / 2 + 0.9 + i * 1.5; g.reta(lado ? -w / 2 - 0.05 : u, y + 0.03, lado ? u : w / 2 + 0.05, 1.3, e * 0.85, 0.2, tomDe(i * 3 + k * 7), lado ? Math.PI / 2 : 0); } }
      if (ponta) g.tubo(0, h - 0.05, 0, 0.42, 0.62, OURO, 0.02, 4, 0.785);
    };
    return {
      // ---- pedra e planta secas ----
      penedo(q, y, id) { const s = 0.62 + q.v * 0.5; rocha(id, q.x, y, q.z, s, 0.9 + fr(q, 1) * 0.5, q.r, Math.floor(q.v * 40)); rocha(id, q.x + Math.sin(q.r) * s * 1.05, y, q.z + Math.cos(q.r) * s * 1.05, s * 0.45, 0.8, q.r, Math.floor(q.v * 90)); if (q.v > 0.75) rocha(id, q.x + Math.sin(q.r + 2.2) * s, y, q.z + Math.cos(q.r + 2.2) * s, s * 0.32, 0.8, q.r, Math.floor(q.v * 70)); },
      pedra(q, y, id) { this.penedo(q, y, id); },
      agulha(q, y, id) { let h = y - 0.2; const n = 4 + Math.floor(q.v * 2); for (let k = 0; k < n; k++) { const w = (k === n - 1 ? 1.05 : 0.95 - 0.09 * k + 0.12 * (k % 2)), e = 0.95 + 0.4 * fr(q, k); rocha(id, q.x + Math.sin(q.r + k) * 0.1 * k, h, q.z + Math.cos(q.r + k) * 0.1 * k, w, e * 1.2, q.r + k * 1.2, k, k % 2 ? T.pedra : T.pedra2); h += e * 0.92 * w; } for (let k = 0; k < 3; k++) rocha(id, q.x + Math.sin(q.r + k * 2) * 1.2, y, q.z + Math.cos(q.r + k * 2) * 1.2, 0.34, 0.9, k, k); }, // pilar de pedras equilibradas
      cacto(q, y, id) { const g = em(id, q.x, y, q.z, q.r), h = 1 + q.v * 0.9, c = (x, a, z) => mist(cac[0], cac[1], 0.5 + 0.5 * Math.sin(Math.atan2(x, z) * 5)); g.tubo(0, -0.1, 0, 0.28, h, c, 0.88); g.bola(0, h - 0.1, 0, 0.245, 0.2, 0.245, cac[1]); if (q.v > 0.35) for (const s of q.v > 0.7 ? [-1, 1] : [1]) { const b = h * (s > 0 ? 0.45 : 0.32); g.vara([0, b, 0], [s * 0.5, b + 0.06, 0], 0.13, cac[0]); g.tubo(s * 0.5, b, 0, 0.16, h * 0.42, c, 0.9); g.bola(s * 0.5, b + h * 0.42, 0, 0.145, 0.13, 0.145, cac[1]); } g.bolinha(0, h + 0.12, 0, 0.12, 0.08, 0.12, cor('#c9707a')); },
      arbusto(q, y, id) { for (let k = 0; k < 7; k++) { const a = q.r + k * 0.9, l = 0.45 + 0.3 * fr(q, k), m = [q.x + Math.sin(a) * l * 0.55, y + l * 0.75, q.z + Math.cos(a) * l * 0.55]; galho(id, [q.x, y - 0.05, q.z], m, 0.035, C.casca); galho(id, m, [m[0] + Math.sin(a + 0.6) * 0.2, m[1] + 0.22, m[2] + Math.cos(a + 0.6) * 0.2], 0.02, C.cascaC); if (k % 2) forma(id, A.bolinha, matriz(m[0], m[1] + 0.12, m[2], k, 0.17, 0.1, 0.17), sec[k % 4 > 1 ? 1 : 0]); } },
      agave(q, y, id) { const s = 0.55 + q.v * 0.35, g = em(id, q.x, y, q.z, q.r); for (let k = 0; k < 9; k++) g.tubo(0, 0, 0, 0.1 * s * 1.5, s * 1.05, (a, b) => mist(cor('#74897a'), cor('#bcc4a0'), b), 0.05, 4, k * 2.4, 0.4 + 0.07 * k); },
      palmeira(q, y, id, longe) { const v = T.palma || ['#9a9456', '#cfc285']; F.coqueiro(id, q, y, v.map(cor), { h: 2.8 + q.v * 1.4, l: 1.5, pende: 0.7, n: 8, cocos: false, longe }); if (!longe) for (let k = 0; k < 5; k++) { const a = q.r + k * 1.3, p = [q.x + Math.sin(q.r) * 0.6, y + 2.55 + q.v * 1.4, q.z + Math.cos(q.r) * 0.6]; galho(id, p, [p[0] + Math.sin(a) * 0.45, p[1] - 0.85, p[2] + Math.cos(a) * 0.45], 0.05, MAD); } },
      galhada(q, y, id) { A.galho(id, [q.x, y - 0.1, q.z], [q.x + 0.2, y + 1.3, q.z], 0.15, C.cascaC); for (let k = 0; k < 4; k++) { const a = q.r + k * 1.6, b = [q.x + 0.12 + Math.sin(a) * 0.7, y + 1.25 + 0.3 * (k % 2), q.z + Math.cos(a) * 0.7]; galho(id, [q.x + 0.13, y + 0.7 + 0.15 * k, q.z], b, 0.07, C.cascaC); galho(id, b, [b[0] + Math.sin(a + 0.7) * 0.4, b[1] + 0.35, b[2] + Math.cos(a + 0.7) * 0.4], 0.035, C.cascaC); } },
      costelas(q, y, id) { const e = q.e || 1, g = em(id, q.x, y, q.z, q.r, e); for (let k = 0; k < 7; k++) { const x = (k - 3) * 0.72, w = 1.25 - Math.abs(k - 3) * 0.17, h = 2 - Math.abs(k - 3) * 0.3; g.bola(x, 0.1, 0, 0.3, 0.2, 0.22, OSSO); for (const s of [-1, 1]) { g.vara([x, 0, s * 0.1], [x + 0.08, h * 0.62, s * w], 0.13, OSSO); g.vara([x + 0.08, h * 0.6, s * w], [x + 0.16, h, s * w * 0.55], 0.095, OSSO); } } g.bola(-3.3, 0.4, 0, 0.8, 0.55, 0.6, OSSO); g.bloco(-4.1, 0, 0, 0.9, 0.42, 0.6, OSSO); for (const s of [-1, 1]) { g.bola(-3.75, 0.56, s * 0.4, 0.17, 0.17, 0.14, ESC); g.vara([-3.1, 0.7, s * 0.4], [-2.7, 1.35, s * 1], 0.14, OSSO); } }, // ossada grande, cabeça a oeste
      loca(q, y, id) { // loca de areia: monte de pedra e areia com um buraco escuro para o sul
        const e = q.e || 1, g = em(id, q.x, y, q.z, 0, e); g.bola(0, -0.1, -0.5, 1.9, 1.35, 1.5, (a, b) => mist(T.areia, T.pedra[1], b)); g.bola(0, 0.25, 0.66, 0.78, 0.72, 0.42, ESC); g.bola(0, 0.18, 0.8, 0.52, 0.5, 0.36, vezes(ESC, 0.45));
        for (let k = 0; k < 9; k++) { const a = -1.75 + k * 0.4375; forma(id, pedras[k & 3], matriz(q.x + Math.sin(a) * 0.98 * e, y + (Math.cos(a) * 0.86 + 0.18) * e, q.z + 0.82 * e, k, 0.3 * e, 0.28 * e, 0.3 * e), estrato(T.pedra, 2, k)); } monte(g, -1.2, 0.3, 2, 0.8); monte(g, 1.3, -0.2, 1.8, 0.7);
      },
      seixal(q, y, id) { for (let k = 0; k < 4; k++) forma(id, pedras[k], matriz(q.x + Math.sin(q.r + k * 1.9) * 0.36, y, q.z + Math.cos(q.r + k * 1.9) * 0.36, k, 0.1 + 0.1 * fr(q, k), 0.12, 0.13), T.pedra[k % 2]); },
      caveirinha(q, y, id) { A.caveira(id, q.x, y + 0.16, q.z, 0.24); },
      // ---- obra velha ----
      cubos(q, y, id) { const g = em(id, q.x, y, q.z, q.r); g.bloco(0, -0.2, 0, 1.05, 0.85, 0.95, tomDe(q.v * 30), 0, 0.09, 0.12, 0.1); if (q.v > 0.4) g.bloco(0.95, -0.25, 0.4, 0.75, 0.7, 0.7, tomDe(q.v * 50), 0.6, 0.09, -0.15, 0.2); if (q.v > 0.7) g.bloco(0.1, 0.62, 0.05, 0.75, 0.6, 0.7, tomDe(q.v * 70), 0.4, 0.09); },
      coluna(q, y, id) { const g = em(id, q.x, y, q.z, q.r), h = q.h || 1 + q.v * 2.4; g.bloco(0, -0.2, 0, 1.25, 0.45, 1.25, tomDe(q.v * 9)); for (let k = 0; k < Math.ceil(h / 0.8); k++) g.tubo((fr(q, k) - 0.5) * 0.06, 0.22 + k * 0.8, 0, 0.42, Math.min(0.78, h - k * 0.8), tomDe(k + q.v * 20), 0.96, 12); if (h > 2.6) { g.tubo(0, 0.2 + h, 0, 0.42, 0.4, tomDe(3), 1.55, 12); g.bloco(0, 0.58 + h, 0, 1.3, 0.32, 1.3, tomDe(5)); } },
      deitada(q, y, id) { const g = em(id, q.x, y, q.z, q.r); for (let k = 0; k < 3; k++) g.tubo(-1.5 + k * 1.05, 0.3, (k % 2) * 0.12, 0.42, 0.98, tomDe(k + q.v * 20), 0.98, 12, 0, 0, -Math.PI / 2 + 0.05 * k); monte(g, 0, -0.3, 1.9, 0.4, 0.9); },
      obelisco(q, y, id) { const g = em(id, q.x, y, q.z, q.r || 0.3, 1, 0, q.torto ?? (q.v - 0.5) * 0.3), h = q.h || 3.6; g.bloco(0, -0.3, 0, 1.6, 0.6, 1.6, tomDe(2)); g.tubo(0, 0.2, 0, 0.66, h, estrato(T.bloco, 5), 0.72, 4, 0.785); g.tubo(0, 0.2 + h, 0, 0.475, 0.6, q.quebrado ? pedraP : OURO, q.quebrado ? 0.5 : 0.03, 4, 0.785); for (let k = 0; k < 4; k++) g.reta(0, h * (0.28 + k * 0.17), 0.46 - k * 0.02, [0.26, 0.4, 0.18, 0.32][k], 0.2, 0.05, vezes(T.bloco[0], 0.62), 0, 0, 0, true); },
      obeliscoPartido(q, y, id) { const g = em(id, q.x, y, q.z, q.r); g.bloco(0, -0.3, 0, 2.2, 0.8, 2.2, tomDe(2)); g.tubo(0, 0.45, 0, 0.92, 1.9, estrato(T.bloco, 4), 0.86, 4, 0.785); g.bloco(0.1, 2.2, 0, 0.85, 0.45, 0.8, tomDe(4), 0.5, 0.12, 0.2, 0.25); g.tubo(1.5, 0.35, 0.5, 0.78, 3.4, estrato(T.bloco, 5), 0.8, 4, 0.785, 0, -1.5); g.tubo(5.2, 0.5, 0.55, 0.62, 1.3, OURO, 0.03, 4, 0.785, 0, -1.6); g.bloco(2.1, -0.1, -0.9, 0.7, 0.6, 0.6, tomDe(8), 0.7); for (let k = 0; k < 4; k++) g.reta(2 + k * 0.75, 0.3, 1.04 - 0.03 * k, 0.24, 0.4, 0.06, vezes(T.bloco[0], 0.62), 0, 0, 0, true); }, // o toco e a ponta caída, para o leste
      piramide(q, y, id) { const g = em(id, q.x, y - (q.some ?? 0.6), q.z, q.r, 1, q.rx || 0, q.rz || 0), n = Math.max(4, Math.round(q.h / 0.58)); pir(g, q.s, q.h, n, q.faltam, q.ponta !== false); const c = em(id, q.x, y, q.z, q.r); for (const [a, b, r, h] of [[0.36, 0.4, 0.5, 0.24], [-0.42, 0.26, 0.5, 0.32], [-0.26, -0.42, 0.5, 0.26], [0.44, -0.26, 0.45, 0.2]]) if (!(q.boca && b > 0.35)) monte(c, a * q.s, b * q.s, r * q.s, h * q.h); if (q.boca) bocaLacrada(c, q.s * 0.5 - 0.35); },
      boca(q, y, id) { const g = em(id, q.x, y, q.z, q.r); for (let k = 0; k < 6; k++) rocha(id, ...g.ponto([(k - 2.5) * 0.95, 0, -1.3 - 0.3 * (k % 2)]).map((v, i) => (i === 1 ? y : v)), 1.25 + 0.3 * (k % 2), 1.6 - Math.abs(k - 2.5) * 0.25, k, k); bocaLacrada(g, 0); }, // caverna fechada por pedras
      estatua(q, y, id) { // rei sentado, sem um pedaço
        const g = em(id, q.x, y, q.z, q.r), t = tomDe(q.v * 13), u = tomDe(q.v * 13 + 2); g.bloco(0, -0.2, 0, 2.1, 0.8, 2.4, u); g.bloco(0, 0.55, -0.55, 1.5, 1.9, 0.9, t); g.bloco(0, 0.55, 0.15, 1.3, 0.75, 1.2, u); for (const s of [-1, 1]) { g.bloco(s * 0.36, 0.5, 0.75, 0.5, 1, 0.45, t); g.bloco(s * 0.36, 0.5, 1.05, 0.5, 0.25, 0.5, t); if (!(q.quebra === 'braco' && s > 0)) { g.bloco(s * 0.82, 1.35, -0.4, 0.36, 1, 0.45, t); g.bloco(s * 0.7, 1.22, 0.1, 0.32, 0.28, 0.9, t); } } g.bloco(0, 1.3, -0.35, 1.25, 1.15, 0.7, t);
        const cab = (k) => { k.bloco(0, 0, 0, 0.8, 0.95, 0.75, t, 0, 0.2); k.bloco(0, 0.05, -0.12, 1.25, 0.95, 0.5, (a, b) => ((b * 5 % 1 + 1) % 1 > 0.5 ? ANIL : mist(T.bloco[1], OURO, 0.4)), 0, 0.18); for (const s of [-1, 1]) k.reta(s * 0.2, 0.52, 0.37, 0.17, 0.1, 0.05, ESC); k.reta(0, 0.24, 0.37, 0.3, 0.06, 0.05, ESC); k.bloco(0, 0.86, -0.06, 1.05, 0.2, 0.72, ANIL, 0, 0.09); k.reta(0, 0.86, 0.36, 0.9, 0.12, 0.06, OURO); k.reta(0, 0.9, 0.42, 0.14, 0.28, 0.08, OURO); };
        if (q.quebra === 'cabeca') { g.bloco(0, 2.4, -0.35, 0.5, 0.2, 0.45, u); cab(em(id, ...g.ponto([1.9, 0.1, 1.2]), q.r + 0.7, 1.1, -0.5, 0.5)); } else cab(em(id, ...g.ponto([0, 2.42, -0.3]), q.r));
      },
      cabecona(q, y, id) { const g = em(id, q.x, y - 0.9, q.z, q.r, q.e || 1, -0.35, 0.22), lista = (a, b) => ((b * 3.3 % 1 + 1) % 1 > 0.5 ? mist(ANIL, T.bloco[1], 0.35) : mist(T.bloco[1], OURO, 0.5)), t = tomDe(4); g.bloco(0, 0, 0, 2.6, 3.4, 2.4, t, 0, 0.5); g.bloco(0, 0.1, -0.5, 4.2, 3.2, 1.6, lista, 0, 0.4); g.bloco(0, 3.1, -0.2, 3.5, 0.6, 2.2, mist(ANIL, T.bloco[1], 0.35), 0, 0.25); g.reta(0, 2.95, 1.15, 2.7, 0.3, 0.14, mist(T.bloco[1], OURO, 0.8)); g.reta(0, 3, 1.25, 0.34, 0.8, 0.2, OURO); g.tubo(0, -0.9, 1.05, 0.36, 1.1, OURO, 0.8, 8); for (const s of [-1, 1]) { g.reta(s * 0.62, 1.85, 1.18, 0.7, 0.34, 0.1, ESC); g.bloco(s * 0.62, 2.25, 1.1, 0.95, 0.24, 0.35, t); } g.bloco(0, 1, 1.05, 0.5, 1.1, 0.6, t); g.reta(0, 0.62, 1.2, 1.1, 0.16, 0.1, ESC); g.vara([0.3, 0.6, 1.3], [1, 2.9, 1.2], 0.05, ESC); },
      arco(q, y, id) { // arco de pedra natural por cima do caminho; vão q.s, pés em leste-oeste girados por q.r
        const s = q.s || 4, h = q.h || 4.4, n = 13; for (let k = 0; k <= n; k++) { const a = Math.PI * (k / n), g = 1 + 0.7 * Math.abs(Math.cos(a)) ** 2, c = Math.cos(q.r), e = Math.sin(q.r), u = -Math.cos(a) * s, x = q.x + u * c, z = q.z - u * e; em(id, x, y + Math.sin(a) * h - 0.6, z, q.r, 1, 0, Math.PI / 2 - a).bloco(0, -0.75, 0, 1.55 * g, 1.7, 1.45 * g, estrato(T.pedra, 1.4, k % 3), 0, 0.35); }
        for (const l of [-1, 1]) for (let k = 0; k < 3; k++) { const u = l * (s + 0.4 + 0.5 * k); rocha(id, q.x + u * Math.cos(q.r), y, q.z - u * Math.sin(q.r) + (k - 1) * 0.9, 0.7, 0.9, k, k); }
      },
      // ---- gente: o que sobra da cidade na chegada ----
      murinho(q, y, id) { const g = em(id, q.x, y, q.z, q.r), h = 0.62 + 0.5 * q.v; g.bloco(0, -0.3, 0, 1.12, h + 0.3, 0.5, (a, b) => mist(CALE, CAL, 0.5 + b * 0.8), 0, 0.14); if (q.v < 0.25) g.bloco(0.2, -0.15, 0.55, 0.4, 0.35, 0.35, CALE, 0.5); },
      casa(q, y, id) { casa(em(id, q.x, y, q.z, q.r, q.e || 1), q); },
      poco(q, y, id) { const g = em(id, q.x, y, q.z, q.r); g.tubo(0, -0.2, 0, 1.25, 0.35, CALE, 1, 8); g.tubo(0, 0, 0, 0.95, 0.85, (a, b) => mist(CALE, CAL, b), 0.96, 12); g.tubo(0, 0.8, 0, 0.72, 0.07, cor('#47656a'), 1, 12); for (const s of [-1, 1]) g.vara([s * 0.95, 0, 0], [s * 0.8, 2.1, 0], 0.09, MAD); g.vara([-1, 2.05, 0], [1, 2.05, 0], 0.08, MAD); g.vara([0.1, 2.05, 0], [0.1, 1.25, 0], 0.02, ESC); g.tubo(0.1, 0.95, 0, 0.17, 0.3, MAD, 1.2, 8); vaso(g, 1.5, 0, 0.6, 0.32); vaso(g, 1.35, 0, 1.15, 0.24); },
      tenda(q, y, id) { const g = em(id, q.x, y, q.z, q.r), t = q.v < 0.5 ? TELHA : ANIL; for (const s of [-1, 1]) for (const z of [-1.1, 1.1]) g.vara([s * 1.35, -0.1, z], [s * 1.25, 1.75 - z * 0.2, z], 0.07, MAD); for (let k = 0; k < 6; k++) g.reta(-1.25 + k * 0.5, 1.72, 0, 0.5, 0.06, 2.7, k % 2 ? OSSO : t, 0, 0.18); g.reta(0, 0.02, 0, 2.3, 0.05, 1.9, mist(t, C.escuro, 0.25)); g.bloco(-0.8, 0, -0.4, 0.7, 0.5, 0.6, MAD); vaso(g, 0.8, 0, -0.5, 0.3); vaso(g, 0.4, 0, -0.75, 0.22); },
      vasos(q, y, id) { const g = em(id, q.x, y, q.z, q.r); vaso(g, 0, 0, 0, 0.34); vaso(g, 0.55, 0, 0.2, 0.24); if (q.v > 0.5) vaso(g, 0.2, 0, 0.55, 0.2); },
    };
    function bocaLacrada(g, z) { // moldura de pedra, escuro atrás e pedras tapando
      const t = tomDe(6); for (const s of [-1, 1]) g.bloco(s * 1.55, -0.3, z, 0.95, 3.1, 1.1, t, 0, 0.12); g.bloco(0, 2.65, z, 4.4, 0.75, 1.3, t, 0, 0.14); g.reta(0, 0, z - 0.1, 2.3, 2.7, 0.7, vezes(ESC, 0.5)); g.reta(0, 2.85, z + 0.66, 0.9, 0.34, 0.06, OURO);
      [[-0.65, 0.05, 0.75], [0.55, 0, 0.85], [-0.05, 0.75, 0.75], [0.75, 1.05, 0.55], [-0.7, 1.15, 0.6], [0.1, 0, 1.15]].forEach(([x, y, s], k) => g.f(pedras[k & 3], matriz(x, y + 0.3, z + 0.35 + (k === 5 ? 0.6 : 0), k * 1.3, s * 0.85, s * 0.8, s * 0.75), estrato(T.pedra, 2, k)));
    }
  };
  const vaso = (g, x, y, z, s) => { g.bola(x, y + s * 0.8, z, s * 0.8, s, s * 0.8, TELHA); g.tubo(x, y + s * 1.6, z, s * 0.4, s * 0.32, TELHA, 1.3, 8); };
  function casa(g, { w = 4.4, d = 3.6, h = 2.7, cupula = 0, cor: c = TURQ }) { // casa quadrada de barro, porta para o sul
    const cal = (x, y) => [0, 1, 2].map((i) => CALE[i] + (CAL[i] - CALE[i]) * Math.min(1, 0.7 + y * 0.5)); g.bloco(0, -0.3, 0, w, h + 0.3, d, cal, 0, 0.2);
    for (const s of [-1, 1]) { g.bloco(0, h - 0.12, s * (d / 2 - 0.16), w, 0.5, 0.32, cal); g.bloco(s * (w / 2 - 0.16), h - 0.12, 0, 0.32, 0.5, d, cal); for (const t of [-1, 1]) g.bloco(s * (w / 2 - 0.2), h + 0.2, t * (d / 2 - 0.2), 0.4, 0.4, 0.4, cal); } g.reta(0, h, 0, w - 0.5, 0.05, d - 0.5, CALE);
    for (let k = 0; k < Math.floor(w / 0.8); k++) g.vara([-w / 2 + 0.55 + k * 0.8, h - 0.35, d / 2 - 0.1], [-w / 2 + 0.55 + k * 0.8, h - 0.37, d / 2 + 0.32], 0.08, MAD);
    const px = -w * 0.18; g.reta(px, 0, d / 2, 0.95, 1.7, 0.1, ESC); g.reta(px, 0, d / 2 + 0.05, 0.72, 1.55, 0.06, c); g.reta(px, 0, d / 2 + 0.3, 1.2, 0.13, 0.5, CALE); g.reta(w * 0.28, h * 0.48, d / 2, 0.62, 0.7, 0.08, c); g.reta(w * 0.28, h * 0.48 + 0.08, d / 2 + 0.04, 0.44, 0.54, 0.05, ESC);
    if (cupula) { g.tubo(0, h, 0, cupula * 1.05, 0.25, CAL, 1, 16); g.bola(0, h + 0.2, 0, cupula, cupula * 0.95, cupula, cal); }
  }
  // muro de barro da cidade, com portão em arco e duas torres quadradas, visto da chegada
  function muralha(A) {
    const { THREE, P, matriz, vezes } = A, G = new THREE.Matrix4().makeTranslation(40, 0, 40).multiply(new THREE.Matrix4().makeRotationY(P.gira)).multiply(new THREE.Matrix4().makeTranslation(-40, 0, -40)), z = -P.muro, w = P.muroL;
    const g = estojo({ ...A, forma: (id, geo, m, c, f) => A.forma(id, geo, G.clone().multiply(m), c, f), galho: () => {} }), m = g('mata:cidade', 0, 0, 0), c = (x, y) => vezes(CAL, 0.84 + y * 0.12), e = (x, y) => vezes(CALE, 0.95 + y * 0.1);
    for (const s of [-1, 1]) {
      m.bloco(40 + s * (3 + w / 2), -0.6, z, w, 4.4, 2, c, 0, 0.3); m.bloco(40 + s * (3 + w / 2), 3.7, z + 0.75, w, 0.55, 0.4, e, 0, 0.15); for (let k = 0; k < w / 1.9; k++) m.bloco(40 + s * (5.6 + k * 1.9), 4.1, z + 0.75, 0.9, 0.6, 0.45, c, 0, 0.14);
      for (let k = 0; k < w / 9; k++) m.bloco(40 + s * (10 + k * 9), -0.6, z + 0.7, 1.3, 4.2, 1.2, e, 0, 0.3); // contrafortes
      m.bloco(40 + s * 3.9, -0.6, z, 2.8, 6.6, 3.2, c, 0, 0.3); m.bloco(40 + s * 3.9, 5.9, z, 3.1, 0.5, 3.5, e, 0, 0.15); for (const a of [-1, 1]) for (const b of [-1, 1]) m.bloco(40 + s * 3.9 + a * 1.2, 6.3, z + b * 1.35, 0.6, 0.65, 0.6, c, 0, 0.12); m.reta(40 + s * 3.9, 3.4, z + 1.6, 0.6, 1, 0.1, ESC);
    }
    m.bloco(40, 3.7, z, 5.4, 1.5, 2.2, c, 0, 0.2); m.reta(40, 0, z - 0.9, 5, 3.8, 0.2, vezes(ESC, 0.7)); m.reta(40, 4.1, z + 1.12, 2.2, 0.5, 0.06, TURQ);
  }
  return {
    areia: true, sombraPe: 1.6, capim: cor('#a89c62'), folhas: { arbusto: [['#8f8a58', '#c6bb84'], ['#9a9058', '#cfc38c']] }, muralha,
    flor: 2, vento: { cor: T.areia.map((v) => v * 1.12), corre: [2.2, 0.5], forca: 0.4, ...T.vento },
    ...E, pecas: (A) => ({ ...pecas(A), ...E.pecas?.(A, estojo(A)) }), baixas: ['arbusto', 'agave', 'seixal', 'caveirinha', 'cubos', 'vasos', 'deitada', ...(E.baixas || [])],
    chao: { margem: [0.50, 0.38, 0.21], ...E.chao }, luz: { ceu: 0xfaf3e6, chao: 0xd8c09a, forca: 2.35, sol: 0xffeccb, brilho: 1.6, ...E.luz },
  };
}
// Muro baixo em pedaços de um quadradinho, com falhas: [[x0, z0, x1, z1], ...]
export const murinhos = (linhas) => linhas.flatMap(([x0, z0, x1, z1], l) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0)); return Array.from({ length: n + 1 }, (_, k) => ({ t: 'murinho', junto: true, x: x0 + ((x1 - x0) * k) / n, z: z0 + ((z1 - z0) * k) / n, r: Math.atan2(-(z1 - z0), x1 - x0), v: (k * 0.37 + l * 0.61) % 1, fecho: 0.5 })).filter((_, k) => (k * 7 + l * 3) % 9 !== 4); });
