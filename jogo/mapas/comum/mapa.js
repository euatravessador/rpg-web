// Desenha um campo a partir da planta (./planta.js). O que é de um mapa só vem na descrição E:
// cores do chão e da água, peças, enfeites, plantio, extras e luz. Exemplo completo em ../campo/campo.js.
// Tudo é feito por código; do pacote da cidade só vêm as texturas de grama, pedra e água.
import * as Tex from '../capital/texturas.js';
import { criarPortal } from '../portal.js';
import { criarVolta } from '../placa.js';

// Cor de base do chão. Com E.areia, o "tom" da zona é a própria cor do chão (linear, 0 a 1) e "terra" é quanto de lajedo aparece:
// serve para areia, cinza e neve, só muda a cor.
const GRAMA = 'vec3 cor = mix(gr.rgb, gr2.rgb, 0.4) * tom.rgb * 2.0 * mix(vec3(0.86, 0.92, 0.90), vec3(1.07, 1.03, 0.98), smoothstep(0.2, 0.8, mk.a));';
const AREIA = `vec3 cor = tom.rgb * 2.0 * (0.80 + 0.2 * gr.a + 0.18 * gr2.a) * mix(vec3(0.92, 0.91, 0.90), vec3(1.05, 1.05, 1.04), smoothstep(0.2, 0.8, mk.a));
        float laje = smoothstep(0.35, 0.65, tom.a + (gr.a - 0.5) * 0.5 + (mk.a - 0.5) * 0.4), risca = sin((vChao.y * 0.9 + vChao.x * 0.4) * 4.2 + gr2.a * 9.0 + sin(vChao.x * 0.5) * 1.6);
        cor *= 1.0 + 0.06 * risca * (1.0 - laje) * smoothstep(0.25, 0.6, mk.a); // riscas do vento
        vec4 lj = texture2D(tPedra, vChao / 6.5); cor = mix(cor, cor * (0.55 + 0.58 * lj.g) * mix(0.66, 1.04, lj.a), laje);`;

// Areia (ou cinza, ou neve) soprada rente ao chão. E.vento: { cor, corre: [x, z] por segundo, forca }
const RAJADA = `uniform float uTempo;
  float rj(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec4 h = fract(sin(vec4(dot(i, vec2(12.7, 31.1)), dot(i + vec2(1, 0), vec2(12.7, 31.1)), dot(i + vec2(0, 1), vec2(12.7, 31.1)), dot(i + vec2(1, 1), vec2(12.7, 31.1)))) * 4375.5); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }
  float rajada(vec2 v, vec2 c) { vec2 e = normalize(c), q = v - uTempo * c; q = vec2(dot(q, e) / 10.0, dot(q, vec2(-e.y, e.x)) / 2.4) + 0.5 * vec2(rj(v * 0.12), rj(v * 0.12 + 5.0)); return smoothstep(0.5, 0.85, rj(q) * 0.6 + rj(q * 2.2 + 7.0) * 0.4); }
`;

// Lava pintada: crosta escura com veios claros, sem estourar. Precisa do uniforme tAgua (a textura de ../capital/texturas.js).
export const LAVA = `uniform sampler2D tAgua; vec3 lava(vec2 p) { p += 0.35 * sin(p.yx * 0.9);
  float a = texture2D(tAgua, p / 7.5).r, b = texture2D(tAgua, p.yx / 17.0 + 0.3).r, c = texture2D(tAgua, p / 3.4 + 0.6, 1.0).r;
  float k = smoothstep(0.24, 0.5, a) * 0.62 + smoothstep(0.22, 0.46, b) * 0.4 + smoothstep(0.3, 0.52, c) * 0.16;
  return mix(mix(vec3(0.16, 0.035, 0.025), vec3(0.66, 0.13, 0.025), smoothstep(0.02, 0.45, k)), vec3(0.93, 0.45, 0.12), smoothstep(0.42, 1.05, k)); }`;

export function montarMapa(THREE, P, E = {}) {
  const grupo = new THREE.Group(); grupo.name = P.D.id;
  const tempo = { value: 0 }, rnd = P.sorteio(E.semente ?? 91);
  const lin = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
  const mist = (a, b, t) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t);
  const vezes = (a, k) => a.map((v) => v * k);
  const C = {
    casca: lin('#8b7360'), cascaC: lin('#a89078'), queimada: lin('#5d534f'), pedra: lin('#bdb5a6'), pedraE: lin('#958d80'), barro: lin('#b98a68'), barroE: lin('#8a6249'), laje: lin('#cdb196'), lajeE: lin('#a98a70'),
    tabua: lin('#b39a7c'), tabuaE: lin('#8d755d'), osso: lin('#e8e0cd'), pano: lin('#b5564c'), ouro: lin('#d8b976'), palha: lin('#c9b184'), brasa: lin('#e0865a'), escuro: lin('#4a3d35'), escama: lin('#a3a583'), escamaE: lin('#6f7763'),
  };
  const FOLHA = { esguia: [['#6b8c58', '#a9c284'], ['#7b9560', '#bccb90']], copada: [['#6d8a56', '#a8bf80'], ['#7d9458', '#bccb8a']], arvore: [['#6f8a5c', '#adc18a'], ['#7a9160', '#bdca92'], ['#688866', '#a2ba8e']], pequi: [['#7f8a57', '#b9bd85'], ['#8a9160', '#c6c591']], ipe: [['#cf9f45', '#f2d98a'], ['#d6a94e', '#f5e09a']], 'ipe-rosa': [['#b57f97', '#e6c0cc']], 'ipe-branco': [['#b5aa9a', '#e4dbcb']], arbusto: [['#748c5b', '#afc089'], ['#869463', '#c2c891']], lobeira: [['#7e9477', '#b4c3a4']], moita: [['#5f8250', '#a5c07b']], buriti: [['#5f7f55', '#9fb87c']] };
  Object.assign(FOLHA, E.folhas);
  for (const k in FOLHA) FOLHA[k] = FOLHA[k].map((p) => p.map(lin));

  // ---- Massa: junta tudo que é da mesma malha ----
  const massas = new Map();
  const massa = (id) => { if (!massas.has(id)) massas.set(id, { pos: [], nor: [], cor: [], uv: [], ind: [], fino: [] }); return massas.get(id); };
  const NM = new THREE.Matrix3(), V = new THREE.Vector3(), N = new THREE.Vector3(), Q = new THREE.Quaternion(), EU = new THREE.Euler();
  const matriz = (x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), Q.setFromEuler(EU.set(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
  // cor: [r,g,b] ou função (x,y,z locais) => cor
  function forma(id, geo, m, cor, fino = false) { // fino: detalhe que some quando a câmera se afasta
    const a = massa(id), base = a.pos.length / 3, p = geo.attributes.position, n = geo.attributes.normal;
    NM.getNormalMatrix(m);
    for (let i = 0; i < p.count; i++) {
      const c = typeof cor === 'function' ? cor(p.getX(i), p.getY(i), p.getZ(i)) : cor;
      V.fromBufferAttribute(p, i).applyMatrix4(m); N.fromBufferAttribute(n, i).applyMatrix3(NM).normalize();
      a.pos.push(V.x, V.y, V.z); a.nor.push(N.x, N.y, N.z); a.cor.push(...c);
      const ax = Math.abs(N.x), ay = Math.abs(N.y), az = Math.abs(N.z), L = 1 / Tex.LADO_PEDRA;
      a.uv.push(...(ay > ax && ay > az ? [V.x * L, V.z * L] : ax > az ? [V.z * L, V.y * L] : [V.x * L, V.y * L]));
    }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) (fino ? a.fino : a.ind).push(base + geo.index.getX(i)); else for (let i = 0; i < p.count; i++) (fino ? a.fino : a.ind).push(base + i);
  }
  const cubo = new THREE.BoxGeometry(1, 1, 1), cil = new THREE.CylinderGeometry(0.72, 1, 1, 7, 1, true).translate(0, 0.5, 0), cilR = new THREE.CylinderGeometry(1, 1, 1, 10).translate(0, 0.5, 0);
  function lisa(g) { // normais de esfera: folhagem macia
    const p = g.attributes.position, mapa = new Map(), pos = [], ind = [];
    for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((q) => q.toFixed(3)).join(); if (!mapa.has(k)) { mapa.set(k, pos.length / 3); pos.push(p.getX(i), p.getY(i), p.getZ(i)); } ind.push(mapa.get(k)); }
    const o = new THREE.BufferGeometry();
    o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(pos.slice(), 3)); o.setIndex(ind);
    return o;
  }
  const bola = lisa(new THREE.IcosahedronGeometry(1, 1)), bolinha = lisa(new THREE.IcosahedronGeometry(1, 0));
  // Pedra: bola amassada com faces chapadas; k escolhe um dos quatro jeitos
  const pedras = [0, 1, 2, 3].map((k) => {
    const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i); const f = 0.74 + 0.5 * P.ruido(V.x * 1.6 + 9 * k + 20, V.z * 1.6 + V.y * 2.3 + 20); p.setXYZ(i, V.x * f, Math.min(0.62 + 0.1 * (k % 2), V.y * f), V.z * f); }
    g.computeVertexNormals(); return g;
  });
  const caixa = (id, x, y, z, sx, sy, sz, cor, ry = 0, rx = 0, rz = 0) => forma(id, cubo, matriz(x, y + sy / 2, z, ry, sx, sy, sz, rx, rz), cor);
  const ramo = new THREE.BufferGeometry(); // três folhinhas deitadas
  { const p = []; for (let k = 0; k < 3; k++) { const a = k * 2.09, d = (o, q) => p.push(Math.sin(a + o) * q, 0.05, Math.cos(a + o) * q); p.push(0, 0, 0); d(-0.42, 0.62); d(0, 1); p.push(0, 0, 0); d(0, 1); d(0.42, 0.62); } ramo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); ramo.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); }
  // galho de um ponto a outro
  const CIMA = new THREE.Vector3(0, 1, 0);
  function galho(id, a, b, r, cor, fino) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length();
    forma(id, cil, new THREE.Matrix4().compose(new THREE.Vector3(...a), new THREE.Quaternion().setFromUnitVectors(CIMA, d.divideScalar(l)), new THREE.Vector3(r, l, r)), cor, fino);
  }
  const degrade = ([b, c]) => (x, y, z) => mist(b, c, Math.min(1, Math.max(0, 0.5 + y * 0.5 + (x * -0.1 + z * 0.06))));
  const pedraCor = (a, b) => (x, y) => mist(b, a, Math.min(1, Math.max(0, 0.45 + y * 0.9)));

  // ---- Plantas e pedras ----
  const ESTILO = { arvore: { h: 1.7, r: 1.15, n: 5, e: 0.8 }, ipe: { h: 2.1, r: 1.1, n: 6, e: 0.72 }, 'ipe-rosa': { h: 2.1, r: 1.1, n: 6, e: 0.72 }, 'ipe-branco': { h: 2, r: 1.05, n: 6, e: 0.72 }, pequi: { h: 1.35, r: 1.1, n: 4, e: 0.5 }, lobeira: { h: 0.6, r: 0.75, n: 4, e: 0.7 }, esguia: { h: 3.5, r: 0.62, n: 4, e: 1.45 }, copada: { h: 1.75, r: 1.75, n: 7, e: 0.42 }, ...E.estilos }; // esguia: comprida e fina; copada: baixa e larga
  const F = { tufos: 2, ramos: 11, ramo: 1, ...E.copa }; // copa: tufos e raminhos por bola; leve = bola de poucas faces coberta de raminhos
  function arvore(id, t, x, y, z, r, v, longe, fundo) { // fundo: no meio do amontoado, ninguém chega perto
    const s = ESTILO[t], k = 0.88 + ((v * 97) % 1) * 0.36, l = FOLHA[t], cor = degrade(l[Math.floor(v * 40) % l.length]), g = longe || F.leve ? bolinha : bola, ramos = fundo ? Math.ceil(F.ramos * 0.55) : F.ramos;
    const torto = t === 'pequi' ? 0.7 : 0.3, meio = [x + Math.sin(r) * torto * k * 0.5, y + s.h * k * 0.6, z + Math.cos(r) * torto * k * 0.5], topo = [x + Math.sin(r + 1.4) * torto * 0.5, y + s.h * k * 1.12, z + Math.cos(r + 1.4) * torto * 0.5];
    galho(id, [x, y - 0.15, z], meio, 0.17 * k, C.casca); galho(id, meio, topo, 0.13 * k, C.casca);
    for (let q = 0; q < s.n; q++) { // copas soltas em volta, com ar entre elas
      const a = r + q * 2.4, d = q ? s.r * k * (0.62 + 0.18 * (q % 2)) : 0, h = y + s.h * k + (q ? 0.25 + (q % 3) * 0.34 : 1.05) * k, w = s.r * k * (q ? 0.6 + 0.12 * ((q * 7) % 3) : 0.78);
      const c = [x + Math.sin(a) * d, h, z + Math.cos(a) * d];
      if (q && !longe) galho(id, meio, [c[0], h - w * 0.3, c[2]], 0.07 * k, C.casca);
      forma(id, g, matriz(...c, a, w, w * s.e, w), cor);
      if (!longe) for (let j = 0; j < F.tufos; j++) { const b = a + j * 2.9 + 0.5; forma(id, bolinha, matriz(c[0] + Math.sin(b) * w * 0.8, h + (j - 0.7) * w * 0.25, c[2] + Math.cos(b) * w * 0.8, b, w * 0.42, w * 0.36, w * 0.42), cor); }
      if (!longe) for (let j = 0; j < ramos; j++) { // franja de folhas e flores que quebra o contorno da bola
        const b = j * 2.4 + a, u = 1 - ((j + 0.5) / ramos) * 1.5, f = Math.sqrt(1 - u * u), p = [Math.sin(b) * f, u, Math.cos(b) * f], tom = l[Math.floor(v * 40) % l.length];
        N.set(...p); const m = new THREE.Matrix4().compose(new THREE.Vector3(c[0] + p[0] * w, h + p[1] * w * s.e, c[2] + p[2] * w), new THREE.Quaternion().setFromUnitVectors(CIMA, N.clone().applyAxisAngle(CIMA, 0.7).setY(p[1] * 0.5 + 0.55).normalize()), new THREE.Vector3(1, 1, 1).multiplyScalar((0.25 + 0.09 * (j % 3)) * F.ramo));
        forma(id, ramo, m, vezes(mist(...tom, 0.35 + 0.65 * Math.min(1, Math.max(0, u * 0.6 + 0.4))), 0.94 + (j % 4) * 0.05), !F.leve || j % 3 !== 0);
      }
    }
  }
  const leque = (() => { // folha do buriti: leque de pontas caídas
    const pos = [], nor = [], ind = []; const n = 9;
    pos.push(0, 0, 0); nor.push(0, 1, 0);
    for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2) - 0.5) * 4.1, r = i % 2 ? 1 : 0.62; pos.push(Math.sin(a) * r * 0.8, 0.1 - r * r * 0.42, Math.cos(a) * r * 0.8 + 0.12); nor.push(Math.sin(a) * 0.35, 0.85, Math.cos(a) * 0.35); if (i) ind.push(0, i, i + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(ind); return g;
  })();
  function buriti(id, x, y, z, r, v, longe) {
    const h = 3.3 + v * 1.7, tx = x + Math.sin(r) * 0.3, tz = z + Math.cos(r) * 0.3, [b, c] = FOLHA.buriti[0], n = longe ? 7 : 11;
    galho(id, [x, y - 0.2, z], [tx, y + h, tz], 0.2, (a, q) => mist(C.casca, C.cascaC, 0.5 + 0.5 * Math.sin(q * 40 + 1)));
    forma(id, bolinha, matriz(tx, y + h - 0.3, tz, r, 0.38, 0.55, 0.38), C.palha); // saia de palha seca
    if (!longe) for (const a of [1, 3.4]) forma(id, bolinha, matriz(tx + Math.sin(r + a) * 0.36, y + h - 0.5, tz + Math.cos(r + a) * 0.36, 0, 0.16, 0.34, 0.16), C.barro); // cachos
    for (let k = 0; k < n; k++) {
      const a = r + k * 2.4, sobe = 0.75 - (k / n) * 1.15, l = 0.75, px = tx + Math.sin(a) * l * Math.cos(sobe), pz = tz + Math.cos(a) * l * Math.cos(sobe), py = y + h + Math.sin(sobe) * l;
      if (!longe) galho(id, [tx, y + h - 0.05, tz], [px, py, pz], 0.035, b);
      forma(id, leque, matriz(px, py, pz, a, 1.05, 1.05, 1.05, -sobe * 0.7 + 0.2), (i, j, q) => mist(b, c, Math.min(1, Math.hypot(i, q) * 0.9 + (k < 5 ? 0.2 : 0))));
    }
  }
  function seca(id, x, y, z, r, v, cor) {
    const h = 1.5 + v * 0.8, t = [x + Math.sin(r) * 0.35, y + h, z + Math.cos(r) * 0.35];
    galho(id, [x, y - 0.15, z], t, 0.17, cor);
    for (let k = 0; k < 4; k++) { const a = r + 0.6 + k * 1.7, m = [t[0] + Math.sin(a) * 0.6, t[1] + 0.35 + (k % 2) * 0.3, t[2] + Math.cos(a) * 0.6]; galho(id, k % 2 ? t : mist([x, y, z], t, 0.75), m, 0.085, cor); galho(id, m, [m[0] + Math.sin(a + 0.7) * 0.35, m[1] + 0.5, m[2] + Math.cos(a + 0.7) * 0.35], 0.05, cor); galho(id, m, [m[0] + Math.sin(a - 0.8) * 0.45, m[1] + 0.2, m[2] + Math.cos(a - 0.8) * 0.45], 0.04, cor); }
  }
  const bloco = (id, x, y, z, s, r, k, a = C.pedra, b = C.pedraE, alto = 0.8) => forma(id, pedras[k & 3], matriz(x, y + s * alto * 0.35, z, r, s, s * alto, s), pedraCor(a, b));
  const cela = (x, z, l = E.cela ?? 16) => `${Math.floor(x / l)}.${Math.floor(z / l)}`;
  const chamas = [], montes = []; // montes: [x, y, z, raio, altura, raio em z] de areia solta, com a mesma cor do chão
  const PECA = {
    pedra(q, y, id) { bloco(id, q.x, y, q.z, 0.6 + q.v * 0.25, q.r, q.v * 40); bloco(id, q.x + Math.sin(q.r) * 0.6, y, q.z + Math.cos(q.r) * 0.6, 0.3, q.r, q.v * 90); },
    pedrinha(q, y, id) { for (let k = 0; k < 3; k++) bloco(id, q.x + Math.sin(q.r + k * 2) * 0.3, y - 0.03, q.z + Math.cos(q.r + k * 2) * 0.3, 0.09 + 0.07 * ((q.v * (k + 3) * 7) % 1), q.r + k, k); },
    arbusto(q, y, id) { const l = FOLHA.arbusto, c = degrade(l[Math.floor(q.v * 20) % 2]), t = 0.32 + q.v * 0.16; forma(id, bola, matriz(q.x - 0.12, y + t * 0.5, q.z, q.r, t, t * 0.8, t), c); forma(id, bolinha, matriz(q.x + 0.24, y + t * 0.35, q.z + 0.12, q.r, t * 0.75, t * 0.6, t * 0.75), c); },
    moita(q, y, id) { const c = degrade(FOLHA.moita[0]); for (let k = 0; k < 5; k++) forma(id, bola, matriz(q.x + Math.sin(q.r + k * 1.3) * 0.6 * (k ? 1 : 0), y + 0.4 + (k ? 0 : 0.35), q.z + Math.cos(q.r + k * 1.3) * 0.6 * (k ? 1 : 0), k, 0.62, 0.6, 0.62), c); },
    florido(q, y, id) { // arbusto coberto de flor
      PECA.arbusto(q, y, id); const c = (E.flores || ['#d99aa6', '#efe7d8', '#e9c96f']).map(lin)[Math.floor(q.v * 3)];
      for (let k = 0; k < 9; k++) { const a = k * 2.4 + q.r, d = 0.1 + 0.035 * k; forma(id, ramo, matriz(q.x - 0.1 + Math.sin(a) * d, y + 0.46 + q.v * 0.14 - k * 0.018, q.z + Math.cos(a) * d, a, 0.12), c); }
    },
    tronco(q, y, id) { // tronco caído, com musgo e cogumelos
      const c = Math.cos(0.4), s = Math.sin(0.4), musgo = lin('#7f9a5c'); forma(id, cilR, matriz(q.x - c * 1.5, y + 0.36, q.z + s * 1.5, 0.4, 0.4, 3, 0.4, 0, -Math.PI / 2), (a, b, e) => (b > 0.98 || b < 0.02 ? C.palha : a < -0.2 ? musgo : C.casca));
      galho(id, [q.x + 0.5, y + 0.4, q.z - 0.2], [q.x + 0.9, y + 1.1, q.z + 0.1], 0.13, C.casca); for (const k of [-0.5, -0.2, 0.1]) forma(id, bolinha, matriz(q.x + k, y + 0.74, q.z + 0.1 - k * 0.4, 0, 0.13, 0.07, 0.13), C.palha);
    },
    toca(q, y, id) { // monte de terra com a boca virada para o sul
      const c = pedraCor(C.barro, C.barroE); forma(id, bola, matriz(q.x, y, q.z - 0.2, 0, 1.05, 0.72, 0.85), c);
      forma(id, bola, matriz(q.x, y + 0.2, q.z + 0.42, 0, 0.44, 0.34, 0.3), C.escuro); for (let k = 0; k < 7; k++) { const a = -1.7 + k * 0.57; bloco(id, q.x + Math.sin(a) * 0.55, y + Math.cos(a) * 0.3 + 0.12, q.z + 0.55, 0.15, k, k, C.barro, C.barroE); }
      forma(id, bola, matriz(q.x + 0.3, y, q.z + 1.05, 0, 0.7, 0.08, 0.4), C.barro);
    },
    cupim(q, y, id) { const c = pedraCor(C.barro, C.barroE), h = 0.75 + q.v * 0.75; forma(id, pedras[1], matriz(q.x, y + h * 0.4, q.z, q.r, 0.45, h, 0.45), c); forma(id, pedras[2], matriz(q.x + Math.sin(q.r) * 0.3, y + h * 0.2, q.z + Math.cos(q.r) * 0.3, q.r, 0.32, h * 0.6, 0.32), c); },
    poleiro(q, y, id) { // pedra alta e rachada, com ninho em cima
      for (let k = 0; k < 4; k++) { const a = q.r + k * 1.9, d = k ? 0.75 : 0, h = k ? 0.9 + 0.35 * k : 2.6; forma(id, pedras[k], matriz(q.x + Math.sin(a) * d, y + h * 0.35, q.z + Math.cos(a) * d, a, k ? 0.62 : 0.85, h, k ? 0.62 : 0.85), pedraCor(C.pedra, C.pedraE)); }
      const t = y + 2.6 * 0.35 + 2.6 * 0.62; for (let k = 0; k < 9; k++) { const a = k * 0.7; caixa(id, q.x + Math.sin(a) * 0.36, t - 0.02, q.z + Math.cos(a) * 0.36, 0.5, 0.09, 0.09, k % 2 ? C.casca : C.palha, a + 0.4, 0, 0.12); }
      for (const a of [0, 2, 4]) forma(id, bolinha, matriz(q.x + Math.sin(a) * 0.12, t + 0.1, q.z + Math.cos(a) * 0.12, a, 0.1, 0.14, 0.1), C.osso);
    },
    seca(q, y, id) { seca(id, q.x, y, q.z, q.r, q.v, C.cascaC); }, queimada(q, y, id) { seca(id, q.x, y, q.z, q.r, q.v, C.queimada); },
    braseiro(q, y, id) { caixa(id, q.x, y - 0.1, q.z, 0.8, 0.5, 0.8, C.pedraE, 0.2); forma(id, cil, matriz(q.x, y + 0.3, q.z, 0, 0.3, 0.8, 0.3), C.pedra); forma(id, cil, matriz(q.x, y + 1.5, q.z, 0, 0.55, -0.45, 0.55), C.queimada); chamas.push([q.x, y + 1.35, q.z, 1]); },
    estaca(q, y, id) { galho(id, [q.x, y - 0.1, q.z], [q.x + 0.12, y + 2.7, q.z], 0.09, C.casca); caixa(id, q.x + 0.1, y + 2.3, q.z, 0.95, 0.08, 0.08, C.casca); caixa(id, q.x + 0.1, y + 1.05, q.z + 0.07, 0.78, 1.25, 0.03, C.pano); caixa(id, q.x - 0.1, y + 0.8, q.z + 0.07, 0.34, 0.3, 0.03, C.pano); E.marca?.(A, id, q.x + 0.1, y + 1.7, q.z + 0.1, 0.3); caveira(id, q.x + 0.12, y + 2.75, q.z, 0.27); },
    ossada(q, y, id) { caveira(id, q.x - 0.7, y + 0.22, q.z + 0.4, 0.42); galho(id, [q.x + 0.3, y + 0.75, q.z - 0.9], [q.x + 0.3, y + 0.75, q.z + 0.7], 0.07, C.osso); for (let k = 0; k < 5; k++) for (const s of [-1, 1]) { const z = q.z - 0.8 + k * 0.34, w = 0.6 - Math.abs(k - 2) * 0.07, x = q.x + 0.3; galho(id, [x + s * w * 0.8, y - 0.05, z], [x + s * w, y + 0.45, z], 0.05, C.osso); galho(id, [x + s * w, y + 0.45, z], [x, y + 0.8, z], 0.045, C.osso); } },
  };
  function caveira(id, x, y, z, s) { // de bicho, com chifres
    forma(id, bola, matriz(x, y, z, 0, s, s * 0.85, s * 0.8), C.osso); caixa(id, x, y - s * 0.95, z + s * 0.45, s * 0.9, s * 0.8, s * 0.8, C.osso, 0, 0.3);
    for (const k of [-1, 1]) { forma(id, bolinha, matriz(x + k * s * 0.42, y - s * 0.02, z + s * 0.68, 0, s * 0.25), C.escuro); galho(id, [x + k * s * 0.7, y + s * 0.3, z], [x + k * s * 1.5, y + s * 1.05, z], s * 0.2, C.cascaC); }
  }
  const A = { THREE, P, C, FOLHA, lin, mist, vezes, rnd, tempo, grupo, matriz, forma, caixa, galho, bloco, cubo, cil, cilR, bola, bolinha, pedras, degrade, pedraCor, caveira, chamas, montes, buriti };
  Object.assign(PECA, E.pecas?.(A));

  const chaoDe = (x, z) => P.altura(x, z);
  function planta(q, longe) {
    const y = longe ? P.ALTOS.find((a) => a.poligono && a.d(q.x, q.z) < 0)?.h ?? P.relevo(q.x, q.z) : chaoDe(q.x, q.z), alto = !['arbusto', 'pedrinha', 'ossada', 'florido', 'tronco', ...(E.baixas || [])].includes(q.t);
    const id = q.grande && !q.junto ? `alto:grande-${P.coisas.indexOf(q)}` : longe && P.fora(q.x, q.z) > 5 ? `mata:${q.z < 0 ? 'n' : q.z > 80 ? 's' : q.x < 0 ? 'o' : 'l'}${(q.z < 0 || q.z > 80 ? q.x : q.z) < 40 ? 0 : 1}` : alto ? `alto:${cela(q.x, q.z)}` : `baixo:${cela(q.x, q.z, E.celaBaixa ?? 40)}`;
    if (q.t === 'buriti') buriti(id, q.x, y, q.z, q.r, q.v, longe); else if (ESTILO[q.t]) arvore(id, q.t, q.x, y, q.z, q.r, q.v, longe, q.fundo); else PECA[q.t](q, y, id, longe);
  }
  P.coisas.forEach((q) => planta(q, false)); P.mata.forEach((q) => planta(q, true));

  // ---- Pontes de tábua ----
  for (const p of P.PONTES) {
    if (E.ponte) { E.ponte(A, p, `baixo:${cela(p.x, p.z, 40)}`); continue; }
    const deX = p.eixo === 'x', em = (w, d) => (deX ? [p.x + d, p.z + w] : [p.x + w, p.z + d]), gy = deX ? Math.PI / 2 : 0, w = p.l / 2 + 0.35, n = Math.round(p.r * 2 / 0.42), id = `baixo:${cela(p.x, p.z, 40)}`;
    for (let i = 0; i < n; i++) { const d = -p.r + (i + 0.5) * (2 * p.r / n), y = P.arco(p, d), v = rnd(), [a, b] = em((v - 0.5) * 0.12, d); caixa(id, a, y - 0.08, b, w * 2 + 0.15, 0.1, 0.38, mist(C.tabuaE, C.tabua, 0.35 + v * 0.65), gy + (v - 0.5) * 0.05, p.plano ? 0 : -Math.atan(-2 * 0.62 * d / p.r ** 2)); }
    for (const s of [-1, 1]) {
      const x = s * (w - 0.05), pe = [-p.r + 0.2, -p.r / 3, p.r / 3, p.r - 0.2];
      pe.forEach((d, i) => { const y = P.arco(p, d), [a, b] = em(x, d); caixa(id, a, y - 0.9, b, 0.2, 1.75, 0.2, C.tabuaE, 0.1 * i); if (i) for (const h of p.l > 2 ? [0.42, 0.72] : [0.7]) { const [c, e] = em(x, pe[i - 1]); galho(id, [c, P.arco(p, pe[i - 1]) + h, e], [a, y + h, b], 0.065, C.tabua); } });
    }
  }

  // ---- Trecho alto: paredão em camadas, com pedras no pé e na beira ----
  P.ALTOS.forEach((q, n) => {
    const id = `alto:paredao-${n}`, [claro, esc] = (q.cor || ['#bdb5a6', '#8f877a']).map(lin), musgo = lin(q.musgo || '#8fa468'), N1 = q.n || 64, pos = [], S = q.SUBIDA, b0 = q.base || 0, M = q.poligono ? Math.max(4, Math.round((q.h - b0) * 1.5)) : 4;
    const anel = (k, m) => {
      if (q.colunas) { const t = m / M, j = Math.floor((k % N1) / 2), [x, z] = q.beira((k % N1) / N1 * 6.2832, 0.02 + 0.75 * P.ruido(j * 3.7 + n, 4) * (m ? 1 : 0.35) + t * 0.12); return [x, b0 + (q.h - b0) * (1 - t) - (m === M ? 0.6 : 0), z]; } // colunas de basalto, em pé
      if (q.poligono) { const t = m / M, [x, z] = q.beira((k % N1) / N1 * 6.2832, m ? 0.05 + t * 0.55 + (m % 2) * 0.26 + 0.5 * (P.ruido(k % N1 / 2.3 + m * 7, m * 3 + n) - 0.5) : -0.12); return [x, b0 + (q.h - b0) * (1 - t) - (m === M ? 0.6 : 0), z]; } // camadas de arenito
      const a = (k % N1) / N1 * 6.2832, t = [0, 0.22, 0.55, 0.8, 1][m], [x, z] = q.beira(a, [-0.12, 0.2, 0.12, 0.42, 0.6][m] + 0.34 * (P.ruido(k % N1 / 1.9 + m * 7, m * 3 + n) - 0.5) * (m ? 1 : 0)); return [x, q.h * (1 - t) - (m === 4 ? 0.9 : 0), z]; };
    for (let k = 0; k < N1; k++) for (let m = 0; m < M; m++) { { const [t, w] = q.naSubida(...q.beira((k + 0.5) / N1 * 6.2832)); if (t > 0.5 && Math.abs(w) < S?.l / 2 && (!q.poligono || t < q.alem + 0.3)) continue; } // a boca da subida fica aberta
      const a = anel(k, m), b = anel(k, m + 1), c = anel(k + 1, m + 1), d = anel(k + 1, m); pos.push(...a, ...b, ...c, ...a, ...c, ...d); }
    const [bx, bz] = q.topo || [0, 0], dx = S && Math.sin(S.rumo), dz = S && Math.cos(S.rumo), em = (t, w) => [bx + dx * S.comp * (1 - t) + dz * w, bz + dz * S.comp * (1 - t) - dx * w], W = S && S.l / 2 + 0.4;
    if (S) for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const p = (t, y) => { const [x, z] = em(t, s * (W + (y ? 0 : 0.3))); return [x, y ? b0 + (q.h - b0) * Math.min(1, t) - 0.14 : b0 - 0.4, z]; }, a = p(k / 6, 0), b = p((k + 1) / 6, 0), c = p((k + 1) / 6, 1), d = p(k / 6, 1); pos.push(...(s > 0 ? [a, c, b, a, d, c] : [a, b, c, a, c, d]).flat()); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    forma(id, g, matriz(0, 0, 0), (x, y, z) => (y > q.h - 0.12 ? musgo : q.colunas ? vezes(mist(esc, claro, 0.15 + 0.85 * Math.min(1, Math.max(0, (y - b0) / (q.h - b0)))), 0.7 + 0.6 * P.ruido(x * 1.4 + 9, z * 1.4 + 9)) : q.poligono ? vezes(mist(esc, claro, 0.25 + 0.75 * Math.min(1, Math.max(0, (y - b0) / (q.h - b0)))), 0.84 + 0.3 * P.ruido(3 + n, y * 2.1 + 0.3 * P.ruido(x / 3, z / 3) + 50)) : vezes(mist(esc, claro, Math.min(1, Math.max(0, y / q.h))), 0.92 + 0.16 * P.ruido(x / 1.7, z / 1.7 + Math.floor(y * 1.4) * 5)))); // faixas de pedra
    const soltas = q.poligono ? Math.round(N1 / 3.2) : 26;
    for (let k = 0; k < soltas; k++) { // pedras soltas no pé e na beira
      const a = q.poligono ? (k + 0.4 * rnd()) / soltas * 6.2832 : k * 0.2417 * 1.03, alto = k % 3 === 0, [x, z] = q.beira(a, alto ? -0.35 : 0.75), [t, w] = q.naSubida(x, z); if ((S && t > -0.2 && Math.abs(w) < W + 0.6) || P.fora(x, z) > 12) continue;
      const s = alto ? 0.2 + 0.16 * rnd() : 0.42 + 0.45 * rnd(); bloco(id, x, alto ? q.h - 0.06 : b0 - 0.05, z, s, k, k, claro, esc);
    }
    const degraus = !S || S.tipo === 'rampa' ? 0 : Math.round((q.h - b0) / 0.24), ry = S?.rumo;
    for (let k = 0; k < degraus; k++) {
      const t = (k + 0.5) / degraus, [x, z] = em(t, 0), y = b0 + (q.h - b0) * (k + 0.55) / degraus, f = S.comp / degraus;
      if (S.tipo === 'troncos') forma(id, cilR, matriz(x - dz * W, y - 0.13, z + dx * W, ry, 0.2, W * 2, 0.2, 0, -Math.PI / 2), (a, b) => (b < 0.02 || b > 0.98 ? C.palha : k % 2 ? C.casca : C.cascaC));
      else caixa(id, x, y - 0.5, z, W * 2 - 0.1 + rnd() * 0.25, 0.5, f * 1.12, mist(claro, esc, 0.1 + rnd() * 0.3), ry + (rnd() - 0.5) * 0.06);
    }
    if (S && S.tipo !== 'rampa') for (const s of [-1, 1]) for (const t of [0.02, 0.5, 0.95]) { const [x, z] = em(t, s * (W + 0.1)); bloco(id, x, b0 + (q.h - b0) * t, z, 0.42, t * 7 + s, t * 10, claro, esc); }
  });

  E.enfeites?.(A);
  // muralha da cidade ao fundo da entrada, desenhada como se a entrada fosse ao norte e girada para o lado certo
  if (E.muralha) E.muralha(A); else {
    const z = -P.muro, id = 'muro:cidade', cor = E.muroCor || [0.74, 0.7, 0.63], G = new THREE.Matrix4().makeTranslation(40, 0, 40).multiply(new THREE.Matrix4().makeRotationY(P.gira)).multiply(new THREE.Matrix4().makeTranslation(-40, 0, -40));
    const cx = (q, x, y, z, sx, sy, sz, c) => forma(q, cubo, G.clone().multiply(matriz(x, y + sy / 2, z, 0, sx, sy, sz)), c);
    const w = P.muroL;
    for (const s of [-1, 1]) {
      cx(id, 40 + s * (2.8 + w / 2), -0.5, z, w, 5, 2.2, cor); cx(id, 40 + s * (2.8 + w / 2), 4.5, z, w, 0.35, 2.6, vezes(cor, 1.1));
      for (let k = 0; k < w / 1.5; k++) cx(id, 40 + s * (4 + k * 1.5), 4.85, z + 1, 0.8, 0.7, 0.5, vezes(cor, 1.06));
      cx(id, 40 + s * 3.7, -0.5, z, 2.8, 7.3, 3.4, vezes(cor, 1.03)); cx(id, 40 + s * 3.7, 6.8, z, 3.2, 0.4, 3.8, vezes(cor, 1.12));
      forma('mata:telhado', new THREE.ConeGeometry(2.4, 2.3, 4, 1).rotateY(Math.PI / 4), G.clone().multiply(matriz(40 + s * 3.7, 8.35, z)), lin(E.muroTelha || '#8fa0ae'));
    }
    cx(id, 40, 3.7, z, 5, 1.6, 2.4, cor); cx('mata:telhado', 40, 0, z - 1, 4.9, 3.8, 0.2, C.escuro);
  }

  // ---- Vira malha ----
  const obstrui = [];
  const semOpaco = (s) => { // material próprio por malha: basta mudar transparent e opacity, sem recompilar
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'gl_FragColor = vec4(outgoingLight, diffuseColor.a);').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\n normal *= faceDirection;\n#endif');
  };
  const texPedra = Tex.pedra(THREE), texGrama = Tex.grama(THREE), texAgua = Tex.agua(THREE);
  const juntaEscura = (s) => { semOpaco(s); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', // junta funda e suave: a da textura é clara, feita para o piso
    'vec4 ped = texture2D(map, vMapUv); diffuseColor.rgb *= ped.rgb * mix(vec3(0.66, 0.64, 0.6), vec3(1.08), smoothstep(0.0, 0.9, ped.a));'); };
  const material = (map) => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, ...(map && { map }) }); m.onBeforeCompile = map ? juntaEscura : semOpaco; return m; };
  const comum = material();
  for (const [id, a] of massas) {
    const g = new THREE.BufferGeometry(), muro = id.startsWith('muro:'), tapa = id !== 'muro:cidade' && (muro || id.startsWith('alto:'));
    g.setAttribute('position', new THREE.Float32BufferAttribute(a.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(a.nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(a.cor, 3));
    if (muro) g.setAttribute('uv', new THREE.Float32BufferAttribute(a.uv, 2)); g.setIndex(a.ind.concat(a.fino));
    const m = new THREE.Mesh(g, muro ? material(texPedra) : tapa ? material() : comum);
    m.name = id.replace(':', '-'); m.matrixAutoUpdate = false; m.castShadow = m.receiveShadow = true; grupo.add(m);
    if (a.fino.length) m.onBeforeRender = (_r, _c, camera) => g.setDrawRange(0, a.ind.length + (camera.position.y > (camera.aspect > 1 ? E.finoDeitado ?? 29 : 29) ? 0 : a.fino.length));
    if (tapa) obstrui.push(m);
  }

  // ---- Chão ----
  const LADO = P.TAM + 2 * P.MARGEM, RES = 320, noMapa = (faz) => {
    const d = new Uint8Array(RES * RES * 4), k = LADO / RES;
    for (let j = 0; j < RES; j++) for (let i = 0; i < RES; i++) faz((i + 0.5) * k - P.MARGEM, (j + 0.5) * k - P.MARGEM, (j * RES + i) * 4, d);
    const t = new THREE.DataTexture(d, RES, RES); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  };
  const v3 = (a) => `vec3(${a.map((v) => v.toFixed(3)).join(', ')})`;
  const byte = (v) => 255 * Math.min(1, Math.max(0, v));
  const sombra = new Float32Array(RES * RES); // chão pisado e escuro no pé das árvores
  for (const q of [...P.coisas.filter((c) => c.fecho), ...P.mata]) {
    const k = RES / LADO, r = q.t === 'laje' || q.t === 'poleiro' ? 2.4 : E.sombraPe ?? 1.5, cx = (q.x + P.MARGEM) * k, cz = (q.z + P.MARGEM) * k;
    for (let j = Math.floor(cz - r * k); j <= cz + r * k; j++) for (let i = Math.floor(cx - r * k); i <= cx + r * k; i++) if (i >= 0 && j >= 0 && i < RES && j < RES) sombra[j * RES + i] = Math.max(sombra[j * RES + i], 1 - Math.hypot(i + 0.5 - cx, j + 0.5 - cz) / (r * k));
  }
  const mapa = noMapa((x, z, n, d) => { // R beira da trilha, G pé de árvore, B margem, A mancha larga
    d[n] = byte(0.5 - P.beiraDaTrilha(x, z) / 4); d[n + 1] = byte(Math.max(sombra[n / 4], ...P.ALTOS.map((q) => { const s = q.d(x, z); return s > 0 ? 1.1 - s / 2.2 : s > -0.8 ? 0.35 : 0; }), P.D.sombra?.(x, z) || 0)); d[n + 2] = byte((1.6 - P.naAgua(x, z)) / 3); d[n + 3] = byte(0.6 * P.ruido(x / 7, z / 7) + 0.4 * P.ruido(x / 2.6, z / 2.6));
  });
  const tons = noMapa((x, z, n, d) => { const s = P.solo(x, z); for (let k = 0; k < 3; k++) d[n + k] = byte(s.tom[k] / 2); d[n + 3] = byte(s.terra); });
  {
    const n = LADO, pos = [], ind = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) pos.push(i - P.MARGEM, P.malha(i - P.MARGEM, j - P.MARGEM), j - P.MARGEM);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1; ind.push(a, c, b, b, c, c + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals();
    const chaoCor = { barro: [0.60, 0.44, 0.32], margem: [0.62, 0.55, 0.42], trilha: [0.60, 0.47, 0.33], ...E.chao };
    const mat = new THREE.MeshLambertMaterial();
    mat.customProgramCacheKey = () => `chao-${P.D.id}`; // cada mapa tem o seu texto de shader
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { tPedra: { value: texPedra }, tGrama: { value: texGrama }, tMapa: { value: mapa }, tTons: { value: tons }, ...(E.areia && { uTempo: tempo }) });
      s.vertexShader = 'varying vec2 vChao;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vChao = position.xz;');
      s.fragmentShader = 'varying vec2 vChao;\nuniform sampler2D tPedra, tGrama, tMapa, tTons;\n' + (E.areia ? RAJADA : '') + s.fragmentShader.replace('#include <opaque_fragment>', 'gl_FragColor = vec4(outgoingLight, diffuseColor.a);').replace('#include <map_fragment>', `
        vec2 uvm = (vChao + ${P.MARGEM.toFixed(1)}) / ${LADO.toFixed(1)};
        vec4 mk = texture2D(tMapa, uvm), tom = texture2D(tTons, uvm);
        vec4 gr = texture2D(tGrama, vChao / 5.0), gr2 = texture2D(tGrama, vec2(vChao.y - vChao.x * 0.6, vChao.x + vChao.y * 0.6) / 13.0);
        ${E.areia ? AREIA : GRAMA}
        vec3 barro = ${v3(chaoCor.barro)} * mix(vec3(0.92, 0.95, 1.0), vec3(1.08, 1.03, 0.98), mk.a) * (0.86 + 0.28 * gr.a);
        float seco = smoothstep(0.42, 0.62, tom.a * 0.75 + (gr2.a - 0.5) * 0.7 + (mk.a - 0.5) * 0.35 + (gr.a - 0.5) * 0.25);
        ${E.areia ? '' : 'cor = mix(cor, barro * mix(vec3(1.0), tom.rgb * 1.5, 0.5), seco * 0.8);'}
        cor *= 1.0 - 0.26 * smoothstep(0.0, 0.9, mk.g);
        float margem = mk.b + (gr.a - 0.5) * 0.12;
        cor = mix(cor, ${v3(chaoCor.margem)} * (0.9 + 0.2 * gr.a), smoothstep(0.24, 0.42, margem));
        cor *= 1.0 - 0.45 * smoothstep(0.42, 0.75, margem);
        float beira = (0.5 - mk.r) * 4.0 + (mk.a - 0.5) * 0.9 + (gr.a - 0.5) * 0.5;
        float grao = texture2D(tPedra, vChao / 2.1).a, sulco = smoothstep(0.22, 0.0, abs(beira + 0.62 + (gr2.a - 0.5) * 0.5));
        vec3 trilha = ${v3(chaoCor.trilha)} * mix(vec3(0.93, 0.95, 0.98), vec3(1.06, 1.03, 1.0), mk.a) * (0.92 + 0.16 * gr.a);
        trilha *= mix(vec3(0.86, 0.84, 0.82), vec3(1.05), smoothstep(-0.05, -0.8, beira)) * (1.0 - 0.13 * sulco) * (0.93 + 0.1 * smoothstep(0.35, 0.6, gr2.a)) * mix(1.0, 0.95 + 0.08 * grao, smoothstep(0.4, 0.7, mk.a)); // miolo mais batido e claro
        cor = mix(cor, trilha * mix(vec3(1.0), tom.rgb * 1.6, 0.25), smoothstep(0.12, -0.14, beira) * (1.0 - smoothstep(0.45, 0.6, mk.b)));
        ${E.glslChao || ''}${E.vento ? `
        cor = mix(cor, ${v3(E.vento.cor)}, rajada(vChao, vec2(${E.vento.corre.map((k) => k.toFixed(2)).join(', ')})) * ${E.vento.forca.toFixed(2)});` : ''}
        diffuseColor.rgb *= cor;`);
    };
    P.ALTOS.forEach((q, k) => { // o alto e a rampa usam o mesmo chão, em malha própria: some quando tapa quem está atrás
      const pos = [], ind = [], N1 = 64, S = q.SUBIDA, b0 = q.base || 0;
      if (q.poligono) {
        const v = Array.from({ length: q.n }, (_, i) => q.beira(i / q.n * 6.2832, -0.1)); v.forEach(([x, z]) => pos.push(x, q.h, z));
        for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(v.map(([x, z]) => new THREE.Vector2(x, z)), [])) ind.push(a, ...((v[b][0] - v[a][0]) * (v[c][1] - v[a][1]) - (v[c][0] - v[a][0]) * (v[b][1] - v[a][1]) < 0 ? [b, c] : [c, b]));
      } else { pos.push(q.x, q.h, q.z); for (let i = 0; i <= N1; i++) { const [x, z] = q.beira(i / N1 * 6.2832, -0.1); pos.push(x, q.h, z); if (i) ind.push(0, i, i + 1); } }
      if (S) { const [bx, bz] = q.topo, dx = Math.sin(S.rumo), dz = Math.cos(S.rumo), W = S.l / 2 + 0.42;
      for (let i = 0; i <= 7; i++) { const t = i < 7 ? i / 6 : q.alem, b = pos.length / 3; for (const w of [-W, W]) pos.push(bx + dx * S.comp * (1 - t) + dz * w, b0 + (q.h - b0) * Math.min(1, t) + (S.tipo === 'rampa' || i > 5 ? 0.01 : -0.22), bz + dz * S.comp * (1 - t) - dx * w); if (i) ind.push(b - 2, b - 1, b, b - 1, b + 1, b); } }
      const p = new THREE.BufferGeometry(); p.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); p.setIndex(ind); p.computeVertexNormals();
      const m2 = mat.clone(); m2.side = THREE.DoubleSide; m2.onBeforeCompile = mat.onBeforeCompile; m2.customProgramCacheKey = mat.customProgramCacheKey;
      const m = new THREE.Mesh(p, m2); m.name = `alto-topo-${k}`; m.matrixAutoUpdate = false; m.castShadow = m.receiveShadow = true; grupo.add(m); obstrui.push(m);
    });
    const capa = E.cobertura?.(A); if (capa) { const m = new THREE.Mesh(capa, mat); m.name = 'beiras'; m.matrixAutoUpdate = false; m.receiveShadow = true; grupo.add(m); } // chão a mais, com a mesma pintura
    if (montes.length) {
      const pos = [], ind = [], N1 = 20, M = 5;
      for (const [x, y, z, r, h, r2] of montes) { const b = pos.length / 3; pos.push(x, y + h + 0.05, z); for (let k = 1; k <= M; k++) for (let i = 0; i < N1; i++) { const t = k / M, a = i / N1 * 6.2832, e = t * (0.9 + 0.2 * P.ruido(x + Math.sin(a) * 2, z + Math.cos(a) * 2)), u = b + 1 + (k - 1) * N1 + i, v = b + 1 + (k - 1) * N1 + (i + 1) % N1; const X = x + Math.sin(a) * r * e, Z = z + Math.cos(a) * r2 * e, c = P.altura(Math.min(79.9, Math.max(0, X)), Math.min(79.9, Math.max(0, Z))); pos.push(X, (Math.abs(c - y) < 1.2 ? c : y) + h * (1 - t * t) ** 2 + 0.05 - 0.09 * t, Z); if (k === 1) ind.push(b, u, v); else ind.push(u - N1, u, v, u - N1, v, v - N1); } }
      const p = new THREE.BufferGeometry(); p.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); p.setIndex(ind); p.computeVertexNormals(); const m = new THREE.Mesh(p, mat); m.name = 'montes'; m.matrixAutoUpdate = false; m.castShadow = m.receiveShadow = true; grupo.add(m);
    }
    const T = n / 4; // 16 pedaços com os mesmos vértices: só desenha os que a câmera vê
    for (let k = 0; k < 16; k++) {
      const x0 = (k % 4) * T, z0 = Math.floor(k / 4) * T, parte = [];
      for (let j = z0; j < z0 + T; j++) parte.push(...ind.slice((j * n + x0) * 6, (j * n + x0 + T) * 6));
      const p = new THREE.BufferGeometry(); for (const a of ['position', 'normal']) p.setAttribute(a, g.attributes[a]); p.setIndex(parte);
      p.boundingSphere = new THREE.Sphere(new THREE.Vector3(x0 + T / 2 - P.MARGEM, 2, z0 + T / 2 - P.MARGEM), T * 0.71 + 2);
      const m = new THREE.Mesh(p, mat); m.name = `terreno-${k}`; m.receiveShadow = true; m.matrixAutoUpdate = false; grupo.add(m);
    }
  }
  const chao = (() => { // malha só para o toque: inclui as pontes, não é desenhada
    const n = P.TAM, pos = [], ind = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) pos.push(i, P.altura(i, j), j);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1; ind.push(a, c, b, b, c, c + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ visible: false })); m.name = 'chao-toque'; grupo.add(m); return m;
  })();

  // ---- Água ----
  {
    const pos = [], uv = [], ind = [], cor = [], M = P.MARGEM, passo = 2, n = LADO / passo, vert = new Map(), aguaCor = E.agua || {}, uvDe = aguaCor.uv || ((x, z) => [z / 6, x / 6]);
    const perto = (i, j) => P.naAgua(i * passo - M, j * passo - M) < 2.6, v = (i, j) => {
      const k = j * (n + 1) + i; if (!vert.has(k)) { const x = i * passo - M, z = j * passo - M; vert.set(k, pos.length / 3); pos.push(x, P.AGUA, z); uv.push(...uvDe(x, z)); const f = Math.min(1, Math.max(0, -P.naAgua(x, z) / 14)); cor.push(...mist([1, 1, 1], aguaCor.fundo || [1, 1, 1], f)); } return vert.get(k); };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (perto(i, j) || perto(i + 1, j) || perto(i, j + 1) || perto(i + 1, j + 1)) { const a = v(i, j), b = v(i + 1, j), c = v(i, j + 1), d = v(i + 1, j + 1); ind.push(a, c, b, b, c, d); }
    if (ind.length) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.setIndex(ind); g.computeVertexNormals();
    if (aguaCor.lava) { // rio ou poça de lava: a textura corre no rumo de P.D.fluxo, em duas fases que se misturam
      const fluxo = []; for (let i = 0; i < pos.length; i += 3) fluxo.push(...(P.D.fluxo?.(pos[i], pos[i + 2]) || [0.3, 0.1])); g.setAttribute('fluxo', new THREE.Float32BufferAttribute(fluxo, 2));
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { t: tempo, tAgua: { value: texAgua }, tMapa: { value: mapa } }, vertexShader: 'attribute vec2 fluxo; varying vec2 v, f; void main() { v = position.xz; f = fluxo; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `varying vec2 v, f; uniform float t; uniform sampler2D tMapa; ${LAVA} void main() { float a = fract(t * 0.09), b = fract(a + 0.5); vec3 c = mix(lava(v - f * a * 6.0), lava(v - f * b * 6.0 + 3.7), abs(2.0 * a - 1.0)); float beira = texture2D(tMapa, (v + ${M.toFixed(1)}) / ${LADO.toFixed(1)}).b; gl_FragColor = vec4(c * mix(0.45, 1.0, smoothstep(0.5, 0.78, beira)), 1.0);
#include <colorspace_fragment>
}` })); m.name = 'lava'; grupo.add(m);
    } else {
    const mat = new THREE.MeshLambertMaterial({ map: texAgua, vertexColors: true, transparent: true, opacity: aguaCor.opaca ?? 0.82 });
    mat.customProgramCacheKey = () => `agua-${P.D.id}`;
    mat.onBeforeCompile = (s) => { // duas camadas largas e tortas que se cruzam: só sobra um brilho leve
      s.uniforms.uTempo = tempo; s.uniforms.tMapa = { value: mapa };
      s.vertexShader = 'varying vec2 vMar;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMar = position.xz;');
      s.fragmentShader = 'uniform float uTempo; uniform sampler2D tMapa; varying vec2 vMar;\n' + s.fragmentShader.replace('#include <map_fragment>', `
        vec2 q = vMapUv * vec2(0.62, 0.3); q += 0.035 * vec2(sin(q.y * 21.0 + uTempo * 0.5), sin(q.x * 17.0 + uTempo * 0.4));
        float a = texture2D(map, q, 1.5).r, b = texture2D(map, q.yx * 1.37 + vec2(0.31, uTempo * 0.012), 2.0).r;
        float luz = smoothstep(0.24, 0.5, a * b) * 0.75 + 0.25 * smoothstep(0.2, 0.55, a);
        diffuseColor.rgb *= mix(${v3(aguaCor.escura || [0.20, 0.34, 0.40])}, ${v3(aguaCor.clara || [0.40, 0.54, 0.58])}, luz * 0.62);
        ${aguaCor.glsl || ''}`);
    };
    const m = new THREE.Mesh(g, mat); m.name = 'agua'; m.receiveShadow = !aguaCor.fundo2; m.renderOrder = 1; grupo.add(m);
    }
    }
  }

  // ---- Capim, flores, taboa e folhas da lagoa: instâncias por pedaço do mapa ----
  const aoVento = (s) => {
    s.uniforms.uTempo = tempo;
    s.vertexShader = 'uniform float uTempo;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec2 lugar = instanceMatrix[3].xz; float onda = sin(uTempo * 1.7 + lugar.x * 0.55 + lugar.y * 0.4), fino = sin(uTempo * 3.1 + lugar.x * 3.0 + lugar.y * 2.0);
      transformed.x += position.y * position.y * (0.13 * onda + 0.04 * fino); transformed.z += position.y * position.y * 0.05 * fino;`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);') // luz igual à do chão: o capim nasce dele
      .replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal = normalize(normalMatrix * vec3(-0.2, 0.9, 0.35));');
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal *= faceDirection;');
  };
  const matCapim = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); matCapim.onBeforeCompile = aoVento;
  const geoCapim = (laminas, larg, abre, pe, ponta) => { // tufo: lâminas de três triângulos, curvadas para fora
    const pos = [], cor = [], ind = [], r = P.sorteio(laminas * 7);
    for (let k = 0; k < laminas; k++) {
      const a = k * 2.4, h = 0.65 + r() * 0.4, s = Math.sin(a), c = Math.cos(a), d = 0.05 + r() * 0.13, b = pos.length / 3, w = larg * (0.8 + r() * 0.4), ab = abre * (0.6 + r() * 0.8);
      const p = (t, l) => pos.push(s * (d + ab * t * t) + c * l, h * t, c * (d + ab * t * t) - s * l);
      p(0, -w); p(0, w); p(0.55, -w * 0.8); p(0.55, w * 0.8); p(1, 0);
      const meio = mist([pe, pe, pe], ponta, 0.5); for (const q of [[pe, pe, pe], [pe, pe, pe], meio, meio, ponta]) cor.push(...q);
      ind.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4);
    }
    return semente(pos, cor, ind);
  };
  function semente(pos, cor, ind) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.setIndex(ind); return g; }
  const GEO = { capim: geoCapim(6, 0.05, 0.34, 0.86, [1.42, 1.36, 1.2]) };
  { // três flores num tufinho; a cor da instância pinta as pétalas
    const pos = [], cor = [], ind = [];
    for (let k = 0; k < 3; k++) { const x = Math.sin(k * 2.1) * 0.28, z = Math.cos(k * 2.1) * 0.28, h = 0.8 + k * 0.13, t = 0.12, b = pos.length / 3; pos.push(x, h - 0.05, z); cor.push(0.75, 0.65, 0.4); for (let i = 0; i < 10; i++) { const a = (i >> 1) * 1.2566 + (i % 2 ? 0.5 : -0.5), r = t; pos.push(x + Math.sin(a) * r, h + 0.03, z + Math.cos(a) * r); cor.push(1, 1, 1); if (i % 2) ind.push(b, b + i, b + 1 + i); } }
    GEO.flor = semente(pos, cor, ind);
  }
  { const pos = [], cor = [], ind = []; for (let i = 0; i <= 12; i++) { const a = 0.25 + (i / 12) * 5.78; pos.push(Math.sin(a), 0, Math.cos(a)); cor.push(1.1, 1.1, 1.05); if (i) ind.push(13, i - 1, i); } pos.push(0, 0, 0); cor.push(0.8, 0.85, 0.8); GEO.folha = semente(pos, cor, ind); }
  GEO.seixo = lisa(new THREE.OctahedronGeometry(1)); GEO.seixo.setAttribute('color', new THREE.Float32BufferAttribute(new Array(18).fill(1), 3));
  const lotes = new Map(), VERDE = lin('#97a772');
  const planto = (geo, m, cor, x, z) => { const k = `${geo}:${geo === 'folha' || geo === 'seixo' ? 0 : cela(x, z, geo === 'flor' || geo === 'samambaia' || E.areia ? 40 : 16)}`; if (!lotes.has(k)) lotes.set(k, []); lotes.get(k).push([m, cor]); };
  const FLORES = (E.flores || ['#e9c96f', '#efe7d8', '#d99aa6', '#b7a2cc', '#e2a77c']).map(lin);
  const copado = P.coisas.filter((q) => q.t.startsWith('ipe'));
  for (let z = -5; z < 85; z++) for (let x = -5; x < 85; x++) {
    const s = P.solo(x + 0.5, z + 0.5), tufado = 0.35 + 1.3 * P.ruido(x / 3.4 + 50, z / 3.4), qtd = s.densidade * tufado * 1.2;
    for (let k = 0; k < qtd || (k === 0 && rnd() < qtd); k++) {
      if (k + 1 > qtd && rnd() > qtd - k) break;
      const a = x + rnd(), b = z + rnd(), agua = P.naAgua(a, b);
      if (P.beiraDaTrilha(a, b) < 0.2 + rnd() * 0.3 || agua < 0.55 || P.daRoda(a, b) < P.RODA.r + 0.8 || (E.areia && !P.fora(a, b) && !P.anda(a, b)) || (P.PORTAL.x + 0.5 - a) ** 2 + (P.PORTAL.z + 0.5 - b) ** 2 < 5 || E.semCapim?.(a, b) || P.ALTOS.some((q) => Math.abs(q.d(a, b)) < 0.55)) continue;
      const y = P.fora(a, b) ? P.relevo(a, b) : chaoDe(a, b), t = P.solo(a, b), h = t.alto * (0.75 + rnd() * 0.6), v = 0.92 + rnd() * 0.18, w = 0.55 + h * 0.6;
      planto('capim', matriz(a, y - 0.03, b, rnd() * 6.3, w, h, w), E.capim ? vezes(E.capim, v) : [0, 1, 2].map((i) => VERDE[i] * t.tom[i] * v), a, b);
    }
    const f = P.ruido(x / 3.1 + 80, z / 3.1), corte = s.dono?.flor ?? E.flor ?? 0.72;
    if (P.anda(x, z) && P.beiraDaTrilha(x + 0.5, z + 0.5) > 0.4 && f > corte && rnd() < 0.6) planto('flor', matriz(x + rnd(), chaoDe(x + 0.5, z + 0.5), z + rnd(), rnd() * 6, 0.9, 0.42 + rnd() * 0.2, 0.9), FLORES[Math.floor(P.ruido(x / 7 + 9, z / 7) * 9) % 5], x, z);
  }
  for (const t of P.TRILHAS) t.s.forEach(([x, z], i) => { // seixos soltos na trilha
    for (let k = 0; k < 2; k++) { const a = x + (rnd() - 0.5) * t.l, b = z + (rnd() - 0.5) * t.l; if (P.fora(a, b) < 3 && P.naAgua(a, b) > 1.8 && P.daRoda(a, b) > 9) planto('seixo', matriz(a, P.altura(Math.min(79.9, Math.max(0, a)), Math.min(79.9, Math.max(0, b))) + 0.01, b, rnd() * 6, 0.05 + rnd() * 0.09, 0.05, 0.05 + rnd() * 0.07), E.seixos ? E.seixos[k] : k ? C.pedra : C.laje, a, b); }
  });
  for (const q of copado) for (let k = 0; k < 16; k++) { // pétalas caídas embaixo dos ipês
    const a = rnd() * 6.3, d = 0.5 + rnd() * 1.5, x = q.x + Math.sin(a) * d, z = q.z + Math.cos(a) * d; if (P.naAgua(x, z) < 0.6) continue;
    planto('flor', matriz(x, chaoDe(x, z) + 0.02, z, a, 0.65, 0.05, 0.65), FOLHA[q.t][0][1], x, z);
  }
  Object.assign(A, { planto, GEO, FLORES, chaoDe, geoCapim, semente }); E.plantio?.(A);
  const tinta = new THREE.Color();
  for (const [k, l] of lotes) {
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } // embaralha: ao afastar a câmera, some capim por igual
    const m = new THREE.InstancedMesh(GEO[k.split(':')[0]], matCapim, l.length);
    l.forEach(([mt, c], i) => { m.setMatrixAt(i, mt); m.setColorAt(i, tinta.setRGB(...c)); });
    m.name = k; m.receiveShadow = true; m.matrixAutoUpdate = false; m.computeBoundingSphere(); grupo.add(m);
    if (/capim|flor|samambaia/.test(k)) m.onBeforeRender = (_r, _c, camera) => { m.count = Math.ceil(l.length * Math.min(1, Math.max(0.3, 1.7 - camera.position.y / 27)) * (camera.aspect > 1 ? 0.45 : 1)); /* deitado, a tela mostra mais chão */ };
  }

  // ---- Fogo ----
  if (chamas.length) {
    const g = new THREE.ConeGeometry(0.3, 1, 7, 4).translate(0, 0.5, 0), pos = [], cor = [], ind = [];
    for (const [x, y, z, e] of chamas) for (let k = 0; k < 4; k++) { const b = pos.length / 3, d = k ? 0.17 : 0, s = e * (k ? 0.62 : 0.95), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const h = p.getY(i); pos.push(x + (Math.sin(k * 2.1) * d + p.getX(i) * (1.2 - h * 0.3)) * e, y + h * s * 1.5, z + (Math.cos(k * 2.1) * d + p.getZ(i) * (1.2 - h * 0.3)) * e); cor.push(...mist([1, 0.6, 0.14], [0.72, 0.13, 0.04], h), h * h); } for (let i = 0; i < g.index.count; i++) ind.push(b + g.index.getX(i)); }
    const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); f.setAttribute('color', new THREE.Float32BufferAttribute(cor, 4)); f.setIndex(ind);
    const mat = new THREE.ShaderMaterial({ uniforms: { t: tempo }, vertexShader: 'attribute vec4 color; varying vec3 c; uniform float t; void main() { c = color.rgb; vec3 p = position; p.x += color.a * 0.16 * sin(t * 7.0 + p.y * 5.0 + p.z); p.z += color.a * 0.12 * cos(t * 6.0 + p.y * 4.0 + p.x); p.y += color.a * 0.16 * sin(t * 9.0 + p.x * 3.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }', fragmentShader: 'varying vec3 c; void main() { gl_FragColor = vec4(c, 1.0);\n#include <colorspace_fragment>\n}' });
    const m = new THREE.Mesh(f, mat); m.name = 'fogo'; grupo.add(m);
  }

  // ---- Portal ----
  Object.assign(A, { texAgua }); E.extras?.(A);
  const portais = P.portais.map((p) => ({ ...p, chega: { ...p.chega } }));
  const luzes = portais.map((p) => { const l = criarPortal(THREE, p.x + 0.5, P.altura(p.x + 0.5, p.z + 0.5) + 0.06, p.z + 0.5); grupo.add(l.objeto); return l; });

  { const { x, z } = P.PORTAL; for (const m of criarVolta(THREE, P.portais[0].para, x + 0.5, P.altura(x + 0.5, z + 0.5), z + 0.5, P.gira)) { grupo.add(m); obstrui.push(m); } }

  // ---- Luz: a mesma da cidade, com um leve tom do lugar ----
  const luz = { ceu: 0xf6f7f8, chao: 0xd6cec0, forca: 2.6, sol: 0xfff6ea, brilho: 1.55, de: [-2, 70, 74], ...E.luz };
  grupo.add(new THREE.HemisphereLight(luz.ceu, luz.chao, luz.forca));
  const sol = new THREE.DirectionalLight(luz.sol, luz.brilho);
  sol.position.set(...luz.de); sol.target.position.set(40, 0, 40); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.intensity = 0.62;
  Object.assign(sol.shadow.camera, { left: -58, right: 58, top: 50, bottom: -50, near: 5, far: 160 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.06;
  sol.shadow.autoUpdate = false; sol.shadow.needsUpdate = true; // a sombra é calculada uma vez só
  grupo.add(sol, sol.target);

  return {
    id: P.D.id, nome: P.D.nome, grupo, tamanho: P.TAM, anda: P.anda, altura: P.altura, area: () => 'risco', inicio: { ...P.inicio }, pontos: P.pontos.map((p) => ({ ...p })), portais, covas: P.covas.map((c) => ({ ...c })), chao, obstrui,
    atualizar(dt) { tempo.value = (tempo.value + dt) % 6283; texAgua.offset.y = (texAgua.offset.y - dt * (E.agua?.corre ?? 0.05)) % 1; for (const l of luzes) l.atualizar(dt); },
  };
}
