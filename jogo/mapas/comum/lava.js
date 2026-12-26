// Região 3, obscura: basalto, cinza, vulcõezinhos com lava escorrendo, pontes de metal e fumaça, usados pelos quatro mapas.
// T: pedra = [escura, clara]; topo = cor gasta de cima; ferro = cor do metal; brasa = quanto as juntas do chão acendem (0 a 1).
import { cor, estojo } from './areia.js';
import { LAVA } from './mapa.js';

const FERRO = cor('#6d6a6c'), FERROE = cor('#433f42'), COBRE = cor('#9a6a48'), CARVAO = cor('#3a3230'), CINZA = cor('#867e7a'), QUENTE = cor('#c8552a');
// Vulcãozinho: raio e na base, altura h, a lava desce para o rumo r (0 = sul, 90 graus = leste). Devolve a altura da encosta a t do centro (0 a 1).
const boca = 0.24, encosta = (q, t) => q.h * (t < boca ? 0.86 : (1 - (t - boca) / (1 - boca)) ** 1.35);
export const vulcao = (x, z, e, h, r, o = {}) => ({ t: 'vulcao', x, z, e, h, r, fecho: e * 0.86, ...o });

export function tema(T, E = {}) {
  const PE = T.pedra || [cor('#3f3a3c'), cor('#7d7472')], topo = T.topo || cor('#8b8280');
  const pecas = (A) => {
    const { C, P, mist, vezes, rnd, pedras, matriz, forma, galho, THREE } = A, R = P.ruido, em = estojo(A), fr = (q, k) => (q.v * (k + 3) * 7.31) % 1;
    Object.assign(A, { lavas: [], fumos: [] }); // lavas: { pts: [[x, y, z, largura]], v: velocidade } ou { disco: [x, y, z, raio] }; fumos: [x, y, z, força]
    const pc = (s = 0) => (x, y) => vezes(mist(PE[0], y > 0.42 ? topo : PE[1], Math.min(1, Math.max(0, 0.4 + y * 0.8))), 0.88 + 0.24 * R(s * 3.3, 7));
    const rocha = (id, x, y, z, s, alto, r, k) => forma(id, pedras[k & 3], matriz(x, y + s * alto * 0.3, z, r, s, s * alto, s * 0.92), pc(k));
    const prisma = (g, x, z, r, h, k) => g.tubo(x, -0.35, z, r, h + 0.35, (a, b) => (b > 0.97 ? vezes(topo, 0.9 + 0.2 * R(k, 3)) : vezes(mist(PE[0], PE[1], 0.25 + b * 0.7), 0.8 + 0.45 * R(k * 1.7, 9))), 0.98, 6, k); // coluna de seis lados
    const feixe = (g, n, raio, alto, s) => { for (let k = 0; k < n; k++) { const a = k * 2.4, d = raio * Math.sqrt(k / n); prisma(g, Math.sin(a) * d, Math.cos(a) * d, 0.42, Math.max(0.35, alto * (1 - 0.62 * (d / raio) ** 1.5) * (0.8 + 0.4 * R(k * 2.3 + s, s))), k + s); } };
    const bloco = (k) => (x, y) => vezes(mist(PE[0], PE[1], Math.min(1, 0.55 + y * 0.3)), 0.95 + 0.3 * R(k * 2.7, 4)); // pedra lapidada em bloco
    return {
      penedo(q, y, id) { const s = 0.6 + q.v * 0.5; rocha(id, q.x, y, q.z, s, 0.9 + fr(q, 1) * 0.6, q.r, Math.floor(q.v * 40)); rocha(id, q.x + Math.sin(q.r) * s * 1.05, y, q.z + Math.cos(q.r) * s * 1.05, s * 0.45, 0.8, q.r, Math.floor(q.v * 90)); },
      pedra(q, y, id) { this.penedo(q, y, id); },
      seixal(q, y, id) { for (let k = 0; k < 4; k++) forma(id, pedras[k], matriz(q.x + Math.sin(q.r + k * 1.9) * 0.36, y, q.z + Math.cos(q.r + k * 1.9) * 0.36, k, 0.1 + 0.1 * fr(q, k), 0.12, 0.13), k % 2 ? PE[0] : PE[1]); },
      arbusto(q, y, id) { this.lasca(q, y, id); },
      lasca(q, y, id) { const g = em(id, q.x, y, q.z, q.r); for (let k = 0; k < 4; k++) g.tubo((k - 1.5) * 0.2, -0.05, 0.1 * (k % 2), 0.11, 0.35 + 0.35 * fr(q, k), (a, b) => mist(cor('#2f2a33'), cor('#8d8594'), b * 0.8), 0.05, 4, k, 0.25 * (k - 1.5), 0.3 * (k - 1.5)); }, // vidro de vulcão
      carvao(q, y, id) { // tronco queimado, com brasa na ponta
        const g = em(id, q.x, y, q.z, q.r), h = 1.7 + q.v * 1.6, c = (a, b) => mist(CARVAO, C.queimada, 0.3 + 0.7 * R(b * 9, 3)); g.vara([0, -0.15, 0], [0.22, h * 0.6, 0.05], 0.21, c); g.vara([0.22, h * 0.6, 0.05], [0.1, h, 0], 0.15, c); for (let k = 0; k < 3; k++) { const a = k * 2.1, t = [0.18 + Math.sin(a) * 0.75, h * (0.72 + 0.16 * k), Math.cos(a) * 0.7]; g.vara([0.2, h * (0.45 + 0.13 * k), 0.03], t, 0.085, c); g.vara(t, [t[0] + Math.sin(a + 0.5) * 0.3, t[1] + 0.45, t[2] + Math.cos(a + 0.5) * 0.3], 0.045, c); } g.bolinha(0.1, h + 0.02, 0, 0.1, 0.07, 0.1, QUENTE); if (q.v > 0.5) g.bola(0, 0, 0, 0.6, 0.12, 0.6, CINZA);
      },
      caido(q, y, id) { const g = em(id, q.x, y, q.z, q.r); for (let k = 0; k < 3; k++) g.tubo(-1.5 + k, 0.3, 0, 0.36 - k * 0.03, 1, mist(CARVAO, C.queimada, 0.2 + 0.4 * k), 0.92, 9, 0, 0, -1.57); g.bola(1.5, 0.3, 0, 0.07, 0.2, 0.2, QUENTE); g.bola(-0.6, 0.02, 0.2, 1.5, 0.1, 0.7, CINZA); g.vara([0.4, 0.45, 0], [0.8, 1.15, 0.3], 0.12, CARVAO); g.vara([-0.4, 0.45, 0], [-0.7, 1, -0.3], 0.09, CARVAO); },
      basalto(q, y, id) { feixe(em(id, q.x, y, q.z, q.r), q.n || 7, q.e || 1.05, q.h || 1.5 + q.v * 1.6, q.v * 20); },
      vulcao(q, y, id) {
        const N = 22, M = 7, pos = [], ponto = (k, m) => { const t = boca + (1 - boca) * (m / M), a = (k % N) / N * 6.2832, f = 1 + 0.16 * (R((k % N) / 1.7 + q.x, m * 0.5 + 3) - 0.5) * (m ? 1 : 1.6); return [Math.sin(a) * q.e * t * f, encosta(q, t) * (0.95 + 0.1 * R((k % N) * 1.3, m)) + (m === 0 ? 0.14 * q.h * (0.6 + 0.8 * R((k % N) * 0.9 + q.z, 2)) : 0) - (m === M ? 0.5 : 0), Math.cos(a) * q.e * t * f]; };
        for (let k = 0; k < N; k++) for (let m = 0; m < M; m++) { const a = ponto(k, m), b = ponto(k, m + 1), c = ponto(k + 1, m + 1), d = ponto(k + 1, m); pos.push(...a, ...b, ...c, ...a, ...c, ...d); }
        for (let k = 0; k < N; k++) { const a = ponto(k, 0), d = ponto(k + 1, 0), f = (p) => [p[0] * 0.72, q.h * 0.7, p[2] * 0.72]; pos.push(...a, ...d, ...f(d), ...a, ...f(d), ...f(a)); } // lado de dentro da boca
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); const quente = cor('#8a4a35'); forma(id, g, matriz(q.x, y, q.z), (a, b, c) => vezes(mist(mist(PE[0], PE[1], 0.35 + 0.5 * R(a * 1.3 + 9, c * 1.3 + 9)), quente, Math.min(1, Math.max(0, b / q.h - 0.45) * 1.5)), 0.95));
        const s = Math.sin(q.r), c = Math.cos(q.r), w = q.w || 0.95; A.lavas.push({ disco: [q.x, y + q.h * 0.83, q.z, q.e * boca * 0.98] });
        const pts = []; for (let k = 0; k <= 12; k++) { const t = 0.12 + (k / 12) * 1.12; pts.push([q.x + s * q.e * t + c * 0.18 * Math.sin(k * 1.1), t > 0.98 ? P.AGUA + 0.05 + Math.max(0, 1.05 - t) * 3 : y + encosta(q, t) + (t < boca ? 0.06 : 0.17), q.z + c * q.e * t - s * 0.18 * Math.sin(k * 1.1), w * (0.7 + 0.5 * t)]); } A.lavas.push({ pts, v: 0.5 }); A.fumos.push([q.x, y + q.h, q.z, q.e * 0.36]);
      },
      fumarola(q, y, id) { // montinho rachado que solta fumaça
        const e = q.e || 1; for (let k = 0; k < 8; k++) { const a = k * 0.785; rocha(id, q.x + Math.sin(a) * 0.72 * e, y - 0.05, q.z + Math.cos(a) * 0.72 * e, 0.36 * e, 0.9, a, k); } A.forma(id, A.bola, matriz(q.x, y + 0.02, q.z, 0, 0.62 * e, 0.12, 0.62 * e), vezes(CARVAO, 0.5)); A.forma(id, A.bola, matriz(q.x, y + 0.05, q.z, 0, 0.3 * e, 0.12, 0.3 * e), QUENTE); A.fumos.push([q.x, y + 0.2, q.z, 0.62 * e]); },
      // ---- gente: o que sobra de Cinzal na chegada, e metal ----
      murinho(q, y, id) { const g = em(id, q.x, y, q.z, q.r), h = 0.75 + 0.45 * Math.round(q.v * 2) / 2; g.bloco(-0.28, -0.3, 0, 0.56, h + 0.3, 0.56, bloco(q.v * 9), 0, 0.05); g.bloco(0.28, -0.3, 0, 0.56, h * 0.8 + 0.3, 0.56, bloco(q.v * 17), 0, 0.05); },
      lanterna(q, y, id) { const g = em(id, q.x, y, q.z, q.r); g.bloco(0, -0.2, 0, 0.8, 0.5, 0.8, bloco(1), 0, 0.06); g.bloco(0, 0.25, 0, 0.42, 1.25, 0.42, bloco(2), 0, 0.05); g.bloco(0, 1.45, 0, 0.7, 0.14, 0.7, FERROE, 0, 0.03); for (const a of [-1, 1]) for (const b of [-1, 1]) g.vara([a * 0.26, 1.55, b * 0.26], [a * 0.26, 2.15, b * 0.26], 0.045, FERRO); g.bloco(0, 2.12, 0, 0.78, 0.14, 0.78, FERROE, 0, 0.03); g.tubo(0, 2.24, 0, 0.36, 0.3, FERRO, 0.2, 4, 0.785); g.bola(0, 1.7, 0, 0.2, 0.18, 0.2, [1.5, 0.5, 0.14]); A.chamas.push([q.x, y + 1.6, q.z, 0.36]); },
      guarita(q, y, id) { // casinha de blocos cinza com telhado de chapa
        const g = em(id, q.x, y, q.z, q.r), w = 4.2, d = 3.4; for (let f = 0; f < 4; f++) for (let k = 0; k < 4; k++) { const u = -w / 2 + 0.53 + k * 1.05; g.bloco(u + (f % 2 ? 0.03 : -0.03), f * 0.68 - (f ? 0 : 0.2), d / 2 - 0.3, 1.02, 0.66 + (f ? 0 : 0.2), 0.62, bloco(f * 5 + k), 0, 0.05); } g.bloco(0, -0.2, -0.3, w, 2.9, d - 0.7, bloco(3), 0, 0.06);
        for (let k = 0; k < 6; k++) g.reta(-w / 2 + 0.36 + k * 0.7, 2.72, 0, 0.66, 0.1, d + 0.7, k % 2 ? FERRO : vezes(FERRO, 0.84), 0, 0.12); g.reta(-0.7, 0, d / 2 + 0.03, 1, 1.75, 0.1, FERROE); for (const h of [0.4, 1.2]) g.reta(-0.7, h, d / 2 + 0.1, 1, 0.12, 0.06, COBRE); g.reta(1.05, 1, d / 2 + 0.03, 0.8, 0.7, 0.1, FERROE); g.reta(1.05, 1.08, d / 2 + 0.07, 0.62, 0.54, 0.08, [0.85, 0.34, 0.12]); g.reta(1.05, 1.08, d / 2 + 0.13, 0.08, 0.54, 0.05, FERROE); g.bloco(1.3, 2.7, -0.8, 0.7, 1.1, 0.7, bloco(8), 0, 0.05); A.fumos.push([...g.ponto([1.3, 3.9, -0.8]), 0.4]);
      },
      sucata(q, y, id) { const g = em(id, q.x, y, q.z, q.r); g.tubo(0, 0.28, 0, 0.42, 0.24, COBRE, 1, 9, 0, 0.4); g.reta(0.5, 0.05, 0.3, 1.1, 0.1, 0.3, FERRO, 0.5, 0, 0.12); g.reta(-0.4, 0.02, 0.35, 0.8, 0.1, 0.22, FERROE, -0.7); g.vara([-0.5, 0, -0.2], [0.1, 0.9, -0.35], 0.05, FERRO); },
      ossada(q, y, id) { const g = em(id, q.x, y, q.z, q.r), O = cor('#b5aca2'); for (let k = 0; k < 5; k++) { const x = (k - 2) * 0.55, w = 0.85 - Math.abs(k - 2) * 0.13; for (const s of [-1, 1]) { g.vara([x, 0, s * 0.1], [x + 0.05, 0.85, s * w], 0.09, O); g.vara([x + 0.05, 0.82, s * w], [x + 0.1, 1.35, s * w * 0.5], 0.06, O); } } g.bola(-1.7, 0.3, 0, 0.5, 0.36, 0.4, O); g.bloco(-2.2, 0, 0, 0.6, 0.3, 0.4, O); for (const s of [-1, 1]) g.vara([-1.6, 0.5, s * 0.25], [-1.3, 1, s * 0.7], 0.09, O); },
      ...E.pecas?.(A, em),
    };
  };
  // Ponte de chapa e grade. Com p.corrente, o corrimão é corrente pendurada em postes altos.
  function ponte(A, p, id) {
    const { P } = A, deX = p.eixo === 'x', g = estojo(A)(id, p.x, 0, p.z, deX ? Math.PI / 2 : 0), w = p.l / 2 + 0.35, n = Math.round((p.r * 2) / 0.62), sinal = 1, H = (d) => P.arco(p, d); // no estojo, z local corre ao longo da ponte
    for (let i = 0; i < n; i++) { const d = -p.r + (i + 0.5) * (2 * p.r / n), inc = p.plano ? 0 : Math.atan((2 * 0.62 * d) / p.r ** 2); g.reta(0, H(d) - 0.1, d, w * 2, 0.12, (2 * p.r / n) * 0.8, i % 3 ? FERRO : A.vezes(FERRO, 1.22), 0, inc); }
    for (const s of [-1, 1]) {
      const x = s * (w - 0.02), m = p.corrente ? Math.max(3, Math.round(p.r)) : 4, pe = Array.from({ length: m + 1 }, (_, k) => -p.r + 0.15 + (k / m) * (2 * p.r - 0.3)), alto = p.corrente ? 1.15 : 0.85;
      for (let k = 0; k < n; k += 1) { const d = -p.r + (k + 0.5) * (2 * p.r / n); g.reta(x, H(d) - 0.2, d, 0.14, 0.26, 2 * p.r / n + 0.03, COBRE, 0, p.plano ? 0 : Math.atan((2 * 0.62 * d) / p.r ** 2)); }
      pe.forEach((d, k) => { g.reta(x, H(d) - 0.55, d, 0.17, alto + 0.65, 0.17, FERROE); g.bola(x, H(d) + alto + 0.12, d, 0.13, 0.13, 0.13, COBRE); if (!k) return; const a = pe[k - 1]; if (p.corrente) for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6, u = a + (d - a) * t; g.reta(x, H(u) + alto - 0.05 - 0.36 * Math.sin(t * 3.14), u, i % 2 ? 0.05 : 0.15, i % 2 ? 0.15 : 0.05, 0.2, FERRO); } else for (const h of [0.45, alto]) g.vara([x, H(a) + h, a], [x, H(d) + h, d], 0.055, h > 0.5 ? COBRE : FERRO); });
    }
    if (p.alta) for (const s of [-1, 1]) for (const d of [-p.r + 1.2, p.r - 1.2]) g.reta(s * (w - 0.2), H(d) - 3, d, 0.26, 3, 0.26, FERROE);
  }
  function extras(A) {
    E.extras?.(A); const { THREE, tempo, grupo, lavas, fumos, texAgua } = A, pos = [], q = [], vel = [], ind = [];
    for (const l of lavas) {
      const b = pos.length / 3;
      if (l.disco) { const [x, y, z, r] = l.disco, n = Math.max(12, Math.round(r * 5)), M = r > 3 ? 3 : 1; pos.push(x, y, z); q.push(x, z); vel.push(0.12); for (let m = 1; m <= M; m++) for (let k = 0; k < n; k++) { const a = (k / n) * 6.2832, u = x + Math.sin(a) * r * m / M, w = z + Math.cos(a) * r * m / M; pos.push(u, y, w); q.push(u, w); vel.push(0.12); const c = b + 1 + (m - 1) * n + k, d = b + 1 + (m - 1) * n + (k + 1) % n; if (m === 1) ind.push(b, c, d); else ind.push(c - n, c, d, c - n, d, d - n); } continue; }
      let anda = 0; l.pts.forEach(([x, y, z, w], k) => { const o = l.pts[Math.max(0, k - 1)], p = l.pts[Math.min(l.pts.length - 1, k + 1)], h = Math.hypot(p[0] - o[0], p[2] - o[2]) || 1, nx = -(p[2] - o[2]) / h, nz = (p[0] - o[0]) / h; if (k) anda += Math.hypot(x - o[0], y - o[1], z - o[2]); for (const s of [-1, 0, 1]) { pos.push(x + nx * s * w / 2, y + (s ? -0.1 : 0.04), z + nz * s * w / 2); q.push(s * w / 2 + x, anda + z); vel.push(l.v); } if (k) for (const j of [0, 1]) { const c = b + k * 3 + j; ind.push(c - 3, c + 1 - 3, c, c, c + 1 - 3, c + 1); } });
    }
    if (pos.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(q, 2)); g.setAttribute('vel', new THREE.Float32BufferAttribute(vel, 1)); g.setIndex(ind); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: tempo, tAgua: { value: texAgua } }, vertexShader: 'attribute vec2 q; attribute float vel; uniform float t; varying vec2 v; void main() { v = q - vec2(0.0, t * vel); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying vec2 v; ${LAVA} void main() { gl_FragColor = vec4(lava(v) * 1.08, 1.0);\n#include <colorspace_fragment>\n}` })); m.name = 'lava-corre'; grupo.add(m); }
    if (fumos.length) { // fumaça mole que sobe devagar
      const p = [], u = []; fumos.forEach(([x, y, z, e], j) => { for (let i = 0; i < 7; i++) { p.push(x, y, z); u.push(i / 7 + (j * 0.137) % 0.1, e); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('u', new THREE.Float32BufferAttribute(u, 2));
      const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: tempo, alto: { value: 900 } }, vertexShader: 'attribute vec2 u; uniform float t, alto; varying float k; void main() { k = fract(u.x + t * 0.09); vec3 p = position + vec3(k * k * 1.8 + 0.3 * sin(k * 6.0 + u.x * 30.0), k * 4.4, 0.0) * (0.5 + u.y); vec4 m = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = alto * (0.7 + 2.6 * k) * u.y * projectionMatrix[1][1] * 0.5 / -m.z; }',
        fragmentShader: 'varying float k; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(mix(vec3(0.44, 0.34, 0.31), vec3(0.56, 0.54, 0.56), k), smoothstep(1.0, 0.0, r) * smoothstep(0.0, 0.18, k) * (1.0 - k) * 0.55);\n#include <colorspace_fragment>\n}' })); m.name = 'fumaca'; m.renderOrder = 2.6; const v2 = new THREE.Vector2(); m.onBeforeRender = (r) => { m.material.uniforms.alto.value = r.getDrawingBufferSize(v2).y; }; g.computeBoundingSphere(); g.boundingSphere.radius += 6; grupo.add(m);
    }
  }
  const brasa = (T.brasa ?? 0.3).toFixed(2);
  return {
    areia: true, flor: 2, sombraPe: 1.6, capim: cor('#6b615c'), seixos: [cor('#6d625e'), cor('#8a7d77')], muroCor: [0.40, 0.385, 0.395], muroTelha: '#5a5354', ponte,
    vento: { cor: cor('#9b9290'), corre: [1.1, 0.4], forca: 0.22, ...T.vento }, ...E, pecas, extras, baixas: ['seixal', 'lasca', 'arbusto', 'caido', 'sucata', 'fumarola', ...(E.baixas || [])],
    chao: { margem: [0.10, 0.075, 0.07], trilha: [0.45, 0.385, 0.34], ...E.chao }, agua: { lava: true }, folhas: { arbusto: [['#4b4442', '#7a706c'], ['#544c49', '#857a75']] },
    glslChao: `{ // brilho da lava na margem e brasa nas juntas do lajedo
      float perto = smoothstep(0.16, 0.52, mk.b); cor += vec3(0.42, 0.10, 0.025) * perto * perto * (1.0 - 0.5 * gr.a);
      float junta = (1.0 - smoothstep(0.0, 0.55, lj.a)) * laje * smoothstep(0.5, 0.72, mk.a + (gr2.a - 0.5) * 0.5); cor = mix(cor, vec3(0.70, 0.17, 0.04), junta * ${brasa}); }${E.glslChao || ''}`,
    luz: { ceu: 0xe4dfe2, chao: 0x9a7468, forca: 2.35, sol: 0xffe2cc, brilho: 1.75, de: [-14, 52, 72], ...E.luz },
  };
}
// Rios e poças: rios = [faixa, ...], pocas = [[x, z, raio], ...]. Devolve naAgua e fluxo para a planta.
export const lavas = (rios, pocas, ruido) => ({
  naAgua: (x, z) => Math.min(99, ...rios.map((r) => r.d(x, z)), ...pocas.map(([a, b, r]) => Math.hypot(x - a, z - b) - r)) + (ruido(x / 2.1, z / 2.1) - 0.5) * 0.7,
  fluxo: (x, z) => { let m = 99, f = [0.25, 0.12]; for (const r of rios) { const d = r.d(x, z); if (d < m) { m = d; f = r.rumo(x, z); } } const calma = Math.min(1, ...pocas.map(([a, b, r]) => Math.max(0.12, (Math.hypot(x - a, z - b) - r * 0.2) / (r + 1.5)))); return [f[0] * calma, f[1] * calma]; },
});
