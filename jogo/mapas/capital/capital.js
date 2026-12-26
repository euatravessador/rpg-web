// Cidade da M1. Interface combinada em docs/CONTRATOS.md, "Módulos da M1".
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as P from './planta.js';
import * as Tex from './texturas.js';
import { criarPortal } from '../portal.js';
import { criarPlaca } from '../placa.js';

const BRANCO = [0.18, 0.004]; // pontinho branco da textura do pacote: serve às peças de cor pura
const ARQUIVOS = ['home_A', 'home_B', 'church', 'tavern', 'market', 'castle', 'barracks', 'blacksmith', 'tower_A', 'tower_B', 'well', 'watermill', 'windmill'].map((n) => [n, `building_${n}_blue`])
  .concat(['wall_straight', 'wall_straight_gate', 'tree_single_A', 'tree_single_B', 'rock_single_C', 'rock_single_E', 'waterlily_B', 'barrel', 'crate_A_big', 'crate_B_small', 'crate_open', 'sack', 'wheelbarrow', 'resource_lumber', 'bucket_water'].map((n) => [n, n]));

// Leitor enxuto: os modelos têm um material só e nós só com posição.
async function lerModelo(THREE, arquivo) {
  const [g, bin] = await Promise.all([
    fetch(new URL(`./modelos/${arquivo}.gltf`, import.meta.url)).then((r) => r.json()),
    fetch(new URL(`./modelos/${arquivo}.bin`, import.meta.url)).then((r) => r.arrayBuffer()),
  ]);
  const le = (i) => {
    const a = g.accessors[i], v = g.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3 }[a.type];
    const T = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array }[a.componentType];
    return new T(bin, (v.byteOffset || 0) + (a.byteOffset || 0), a.count * n);
  };
  const partes = [];
  const desce = (i, x, y, z) => {
    const n = g.nodes[i], t = n.translation || [0, 0, 0];
    x += t[0]; y += t[1]; z += t[2];
    if (n.mesh !== undefined) for (const p of g.meshes[n.mesh].primitives) {
      partes.push({ nome: n.name, em: [x, y, z], pos: le(p.attributes.POSITION), nor: le(p.attributes.NORMAL), uv: le(p.attributes.TEXCOORD_0), ind: le(p.indices) });
    }
    (n.children || []).forEach((c) => desce(c, x, y, z));
  };
  g.scenes[g.scene || 0].nodes.forEach((n) => desce(n, 0, 0, 0));
  return partes;
}

export async function criarCapital(THREE) {
  const grupo = new THREE.Group();
  grupo.name = 'capital';
  const modelos = {};
  const [figura] = await Promise.all([
    new THREE.ImageLoader().loadAsync(new URL('./modelos/hexagons_medieval.png', import.meta.url).href),
    ...ARQUIVOS.map(async ([n, a]) => { modelos[n] = await lerModelo(THREE, a); }),
  ]);
  const atlas = new THREE.CanvasTexture(Tex.suavizarAtlas(figura));
  atlas.flipY = false; atlas.colorSpace = THREE.SRGBColorSpace; atlas.anisotropy = 4;

  const tempo = { value: 0 };
  const rnd = P.sorteio(77);
  const lin = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };

  // ---- Massa: junta tudo que é da mesma malha ----
  const massas = new Map();
  const massa = (id) => { if (!massas.has(id)) massas.set(id, { pos: [], nor: [], uv: [], cor: [], ind: [] }); return massas.get(id); };
  const M = new THREE.Matrix4(), NM = new THREE.Matrix3(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), EU = new THREE.Euler();
  const matriz = (x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) =>
    new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), Q.clone().setFromEuler(EU.set(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));

  // Copia um modelo do pacote para a massa, trocando a cor do telhado.
  function modelo(id, nome, m, { cor = 0, tinta = [1, 1, 1], partes = null, chao = 0, sombraPe = true } = {}) {
    const a = massa(id);
    NM.getNormalMatrix(m);
    for (const p of partes || modelos[nome]) {
      const base = a.pos.length / 3;
      for (let i = 0; i < p.pos.length; i += 3) {
        V.set(p.pos[i] + p.em[0], p.pos[i + 1] + p.em[1], p.pos[i + 2] + p.em[2]).applyMatrix4(m);
        const pe = sombraPe ? 0.74 + 0.26 * Math.min(1, Math.max(0, V.y - chao) / 1.1) : 1;
        a.pos.push(V.x, V.y, V.z);
        V.set(p.nor[i], p.nor[i + 1], p.nor[i + 2]).applyMatrix3(NM).normalize();
        a.nor.push(V.x, V.y, V.z);
        let u = p.uv[(i / 3) * 2]; const v = p.uv[(i / 3) * 2 + 1];
        const lin0 = v < 0.25, cinza = (lin0 && u > 0.25 && u < 0.5) || (v >= 0.5 && v < 0.75 && u > 0.25 && u < 0.375);
        const telha = v > 0.75 && u < 0.125;
        if (telha) u += cor * 0.125;
        const copa = nome.startsWith('tree') && v > 0.5; // pinheiro: troca o verde-azulado pelo verde-claro da paleta
        a.uv.push(copa ? u + 0.375 : u, copa ? v - 0.25 : v);
        const t = copa ? [0.8, 0.86, 0.84] : cinza ? [1.3 * tinta[0], 1.24 * tinta[1], 1.13 * tinta[2]] : tinta;
        a.cor.push(t[0] * pe, t[1] * pe, t[2] * pe);
      }
      for (const i of p.ind) a.ind.push(base + i);
    }
  }

  // Copia uma geometria do three. cor: [r,g,b] ou função (x,y,z locais) => cor. vento: quanto balança.
  function forma(id, geo, m, cor, vento = null) {
    const a = massa(id), base = a.pos.length / 3, p = geo.attributes.position, n = geo.attributes.normal;
    NM.getNormalMatrix(m);
    for (let i = 0; i < p.count; i++) {
      const c = typeof cor === 'function' ? cor(p.getX(i), p.getY(i), p.getZ(i)) : cor;
      V.fromBufferAttribute(p, i).applyMatrix4(m); a.pos.push(V.x, V.y, V.z);
      if (vento) V.set(-0.25, 0.85, 0.46); else V.fromBufferAttribute(n, i).applyMatrix3(NM).normalize();
      a.nor.push(V.x, V.y, V.z);
      a.cor.push(c[0], c[1], c[2]);
      if (vento) a.uv.push(vento(p.getX(i), p.getY(i)), 0); else a.uv.push(BRANCO[0], BRANCO[1]);
    }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) a.ind.push(base + geo.index.getX(i));
    else for (let i = 0; i < p.count; i++) a.ind.push(base + i);
  }
  const cubo = new THREE.BoxGeometry(1, 1, 1);
  const cil = new THREE.CylinderGeometry(1, 1, 1, 8);
  const pano = new THREE.PlaneGeometry(1, 1, 1, 4);
  const bola = mergeGeometriesLisa(new THREE.IcosahedronGeometry(1, 1));
  const bolinha = mergeGeometriesLisa(new THREE.IcosahedronGeometry(1, 0));
  function mergeGeometriesLisa(g) { // normais de esfera: folhagem macia
    const p = g.attributes.position; const mapa = new Map(), pos = [], ind = [];
    for (let i = 0; i < p.count; i++) {
      const k = [p.getX(i), p.getY(i), p.getZ(i)].map((q) => q.toFixed(3)).join();
      if (!mapa.has(k)) { mapa.set(k, pos.length / 3); pos.push(p.getX(i), p.getY(i), p.getZ(i)); }
      ind.push(mapa.get(k));
    }
    const o = new THREE.BufferGeometry();
    o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    o.setAttribute('normal', new THREE.Float32BufferAttribute(pos.slice(), 3));
    o.setIndex(ind);
    return o;
  }
  const caixa = (id, x, y, z, sx, sy, sz, cor, ry = 0) => forma(id, cubo, matriz(x, y + sy / 2, z, ry, sx, sy, sz), cor);
  // Paleta desbotada: pouca saturação e claros leitosos, para o boneco ser o mais colorido da tela
  const C = {
    pedra: lin('#cdc6b8'), pedraC: lin('#ded8cb'), pedraE: lin('#aca699'), madeira: lin('#8b705b'), madeiraC: lin('#b0967b'), ferro: lin('#5c6068'),
    luz: [1.35, 1.2, 0.85], terra: lin('#85705c'), azul: lin('#7d93ae'), ouro: lin('#d8b976'), vermelho: lin('#c4867a'), creme: lin('#ebe4d6'), verde: lin('#8fa576'), roxo: lin('#9a8ba4'), laranja: lin('#c69a7a'),
  };
  const FLORES = ['#cc8f8f', '#d8c48a', '#efebe0', '#d9b3b8', '#ac9dbb', '#cfa384'].map(lin);

  // ---- Folhagem ----
  const VERDES = [['#6f8a5c', '#adc18a'], ['#7a9160', '#bdca92'], ['#688866', '#a2ba8e'], ['#869463', '#c8ce99']].map((p) => p.map(lin));
  const FLORIDA = [['#b38a90', '#dcc3c3'], ['#b28d62', '#d8c190']].map((p) => p.map(lin));
  const tomFolha = ([b, c]) => (x, y, z) => { const t = Math.min(1, Math.max(0, 0.5 + y * 0.5 + (x - z) * 0.08)); return [0, 1, 2].map((i) => b[i] + (c[i] - b[i]) * t); };
  function arvore(id, x, y, z, v, r, e = 1, simples = false) {
    const g = simples ? bolinha : bola, pal = v > 0.96 ? FLORIDA[1] : v > 0.88 ? FLORIDA[0] : VERDES[Math.floor(v * 40) % 4];
    const t = (0.85 + ((v * 97) % 1) * 0.4) * e, cor = tomFolha(pal);
    forma(id, simples ? cubo : cil, matriz(x, y + 0.75 * t, z, r, 0.17 * t, 1.6 * t, 0.17 * t), C.madeira);
    forma(id, g, matriz(x, y + 2.15 * t, z, r, 1.2 * t, 0.98 * t, 1.2 * t), cor);
    if (!simples) for (let k = 0; k < 2; k++) {
      const a = r + k * 3.4;
      forma(id, bolinha, matriz(x + Math.sin(a) * 0.62 * t, y + (1.85 + k * 0.3) * t, z + Math.cos(a) * 0.62 * t, a, 0.78 * t, 0.66 * t, 0.78 * t), cor);
    }
    forma(id, g, matriz(x + Math.sin(r) * 0.22 * t, y + 3.0 * t, z + Math.cos(r) * 0.22 * t, r + 1, 0.78 * t, 0.72 * t, 0.78 * t), cor);
  }
  const folha = new THREE.BufferGeometry();
  folha.setAttribute('position', new THREE.Float32BufferAttribute([-0.05, 0, 0, 0.05, 0, 0, 0, 1, 0], 3));
  folha.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  const petala = new THREE.BufferGeometry(); // florzinha vista de cima: losango com bico
  petala.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.1, 0, 1, 0, 0, 0, 0, 1, -1, 0, 0, 0, 0, -1], 3));
  petala.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(5).fill([0, 1, 0]).flat(), 3));
  petala.setIndex([0, 2, 1, 0, 3, 2, 0, 4, 3, 0, 1, 4]);
  const flora = (x, z) => `flora:${x < 40 ? 0 : 1}${z < 40 ? 0 : 1}`;
  function tufo(x, y, z, alto = 0.28, n = 4) {
    const claro = lin('#bcc88e'), esc = lin('#829661');
    for (let k = 0; k < n; k++) forma(flora(x, z), folha, matriz(x + (rnd() - 0.5) * 0.25, y, z + (rnd() - 0.5) * 0.25, rnd() * 6.3, 1, alto * (0.7 + rnd() * 0.6), 1, (rnd() - 0.5) * 0.7), (a, b) => (b > 0.5 ? claro : esc), (a, b) => (b > 0.5 ? 0.35 : 0));
  }
  function flor(x, y, z, cor, tam = 0.09) {
    const h = 0.16 + rnd() * 0.16;
    forma(flora(x, z), folha, matriz(x, y, z, rnd() * 6, 0.6, h, 1), lin('#7c8a5c'), (a, b) => b * 0.2);
    forma(flora(x, z), petala, matriz(x, y + h, z, rnd() * 2, tam, tam, tam), (a, b) => (b > 0.05 ? C.ouro : cor), () => 0.2);
  }

  // ---- Prédios ----
  const blocos = []; // {id, x, z, n}
  const girar = [];
  P.itens.forEach((it, i) => {
    if (it.m === 'barraca') return barraca(it, i);
    const y = P.altura(it.x, it.z), casa = it.m.startsWith('home');
    let b = casa && blocos.find((q) => q.casa && q.n < 2 && Math.hypot(q.x - it.x, q.z - it.z) < 6.6);
    if (!b) blocos.push((b = { id: `alto:${it.m}-${i}`, x: it.x, z: it.z, n: 0, casa }));
    b.n++;
    const t = 0.94 + rnd() * 0.1, tinta = casa ? [[1, 1, 1], [1.02, 0.98, 0.92], [1, 0.95, 0.93], [0.95, 0.98, 1]][Math.floor(rnd() * 4)].map((q) => q * t) : [1, 1, 1];
    const m = matriz(it.x, y, it.z, it.r, it.e);
    if (it.m === 'windmill' || it.m === 'watermill') {
      const roda = modelos[it.m].filter((p) => /fan|wheel/.test(p.nome));
      modelo(b.id, it.m, m, { cor: it.cor, tinta, partes: modelos[it.m].filter((p) => !roda.includes(p)), chao: y });
      const p = roda[0], mi = `gira:${it.m}`;
      modelo(mi, it.m, matriz(0, 0, 0, 0, it.e), { cor: it.cor, partes: [{ ...p, em: [0, 0, 0] }], sombraPe: false });
      girar.push({ mi, eixo: it.m === 'windmill' ? 'z' : 'x', vel: it.m === 'windmill' ? 0.6 : -0.8, lugar: new THREE.Vector3(...p.em).applyMatrix4(m), r: it.r });
    } else modelo(b.id, it.m, m, { cor: it.cor, tinta, chao: y });
  });

  function barraca(it, i) {
    const id = `alto:barraca-${i}`, c = Math.cos(it.r), s = Math.sin(it.r);
    const w = (x, z) => [it.x + x * c + z * s, it.z - x * s + z * c];
    const L = (x, y, z, sx, sy, sz, cor, rx = 0) => { const [a, b] = w(x, z); forma(id, cubo, matriz(a, y, b, it.r, sx, sy, sz, rx), cor); };
    const cor = [C.vermelho, C.azul, C.ouro, C.verde, C.roxo, C.laranja][it.cor];
    for (const x of [-1.25, 1.25]) { L(x, 1.2, 0.65, 0.12, 2.4, 0.12, C.madeira); L(x, 1.4, -0.65, 0.12, 2.8, 0.12, C.madeira); }
    for (let k = 0; k < 7; k++) { // toldo listrado com babado
      const x = -1.26 + k * 0.42, q = k % 2 ? C.creme : cor;
      L(x, 2.68, 0.08, 0.42, 0.07, 1.95, q, 0.24);
      L(x, 2.3, 1.03, 0.42, 0.28, 0.05, q.map((v) => v * 0.85));
    }
    L(0, 0.42, 0.25, 2.4, 0.84, 0.75, C.madeira); L(0, 0.88, 0.28, 2.6, 0.1, 0.95, C.madeiraC);
    const FR = ['#b5675a', '#cb9560', '#d3bb73', '#96a669', '#8b7596', '#b98f6d'].map(lin);
    for (let k = 0; k < 3; k++) { // caixas de fruta
      const x = -0.8 + k * 0.8, f = FR[(i * 2 + k) % 6];
      L(x, 1.02, 0.3, 0.68, 0.18, 0.68, C.madeiraC, 0.12);
      for (let a = 0; a < 9; a++) { const [p, q] = w(x - 0.2 + (a % 3) * 0.2, 0.1 + Math.floor(a / 3) * 0.2); forma(id, bolinha, matriz(p, 1.17 - Math.floor(a / 3) * 0.02, q, a, 0.115), f); }
    }
  }

  // Muralha
  {
    const { cantos, portoes } = P.MURO, cor = [1.12, 1.08, 1.0];
    for (let i = 0; i < 6; i++) {
      const a = cantos[i], b = cantos[(i + 1) % 6], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], r = Math.atan2(t[1], -t[0]);
      const g = portoes.find((q) => q.lado === i), cortes = [0];
      const gd = g ? (g.x - a[0]) * t[0] + (g.z - a[1]) * t[1] : 0;
      if (g) cortes.push(gd - 5, gd + 5);
      cortes.push(l);
      for (let k = 0; k < cortes.length - 1; k++) {
        const p0 = cortes[k], p1 = cortes[k + 1], portao = g && k === 1, n = portao ? 1 : Math.max(1, Math.round((p1 - p0) / 9));
        for (let q = 0; q < n; q++) {
          const d = p0 + ((p1 - p0) * (q + 0.5)) / n, m = matriz(a[0] + t[0] * d, 0, a[1] + t[1] * d, r, (p1 - p0) / n / 2, 5, 2.5);
          const id = `alto:muro-${i}-${k}-${Math.floor(q / 3)}`;
          if (!portao) modelo(id, 'wall_straight', m, { tinta: cor });
          else {
            modelo(id, 'wall_straight_gate', m, { tinta: cor, partes: modelos.wall_straight_gate.filter((p) => !/door/.test(p.nome)) });
            for (const lado of [-1, 1]) { // folhas do portão abertas para fora
              const px = a[0] + t[0] * (d + lado * 2.3), pz = a[1] + t[1] * (d + lado * 2.3);
              const porta = modelos.wall_straight_gate.find((p) => p.nome.includes(lado > 0 ? 'right' : 'left'));
              const o = matriz(px + Math.sin(r) * 1.1, 0, pz + Math.cos(r) * 1.1, r + lado * 1.75, 5, 4.6, 2.5);
              if (porta) modelo(id, '', o, { partes: [{ ...porta, em: [0, 0, 0] }] });
            }
          }
        }
      }
    }
    P.TORRES.forEach((t, i) => modelo(t.canto ? `alto:torre-${i}` : `alto:muro-${[0, 1, 3, 4][Math.floor((i - 6) / 2)]}-1-0`, '', matriz(t.x, 0, t.z, Math.atan2(40 - t.x, 40 - t.z), t.canto ? 5 : 3.7), { partes: modelos[t.canto ? 'tower_B' : 'tower_A'], cor: t.canto ? 0 : 1, tinta: [1.05, 1.03, 1] }));
  }

  // Miúdos e árvores
  const PINHO = [1.25, 1.02, 0.9]; // tronco
  const perto = (x, z) => {
    let m = null;
    for (const b of blocos) { const d = Math.hypot(b.x - x, b.z - z); if (d < 5.5 && (!m || d < m.d)) m = { d, id: b.id }; }
    return m ? m.id : `alto:arvores-${Math.floor(x / 20)}-${Math.floor(z / 20)}`;
  };
  const canteiro = (id, x, y, z) => {
    caixa(id, x, y, z, 0.98, 0.3, 0.98, C.pedraC); caixa(id, x, y + 0.3, z, 0.8, 0.03, 0.8, C.terra);
    const c = FLORES[Math.floor(P.ruido(x / 3, z / 3) * 6) % 6];
    caixa(id, x, y + 0.31, z, 0.74, 0.07, 0.74, C.verde);
    for (let k = 0; k < 9; k++) flor(x - 0.28 + (k % 3) * 0.28 + (rnd() - 0.5) * 0.1, y + 0.3, z - 0.28 + Math.floor(k / 3) * 0.28 + (rnd() - 0.5) * 0.1, rnd() < 0.8 ? c : FLORES[2], 0.13);
    tufo(x, y + 0.3, z, 0.24, 5);
  };
  for (const q of P.miudos) {
    const { x, z, r, v } = q, y = P.altura(x, z), id = `baixo:${x < 40 ? 0 : 1}`, e = (n, s, o) => modelo(id, n, matriz(x, y, z, r, s), { chao: y, ...o });
    if (q.t === 'arvore') {
      if (v < 0.16) modelo(perto(x, z), 'tree_single_B', matriz(x, y, z, r, 3.6 + v * 5), { tinta: PINHO, chao: y });
      else arvore(perto(x, z), x, y, z, v, r);
      for (let k = 0; k < 3; k++) tufo(x + Math.sin(k * 2 + r) * 0.4, y, z + Math.cos(k * 2 + r) * 0.4, 0.3, 3);
    } else if (q.t === 'arvoreta') { caixa(id, x, y, z, 1, 0.45, 1, C.pedraC); arvore(perto(x, z), x, y + 0.3, z, v * 0.8, r, 0.72); }
    else if (q.t === 'topiaria') { caixa(id, x, y, z, 0.8, 0.4, 0.8, C.pedraC); [0.62, 0.48, 0.32].forEach((w, k) => forma(id, bola, matriz(x, y + 0.85 + k * 0.62, z, k, w, w * 0.85, w), tomFolha(VERDES[2]))); }
    else if (q.t === 'arbusto') {
      const t = 0.36 + v * 0.16, cor = tomFolha(VERDES[Math.floor(v * 4)]);
      forma(id, bola, matriz(x - 0.16, y + t * 0.55, z, r, t, t * 0.85, t), cor); forma(id, bola, matriz(x + 0.24, y + t * 0.4, z + 0.1, r + 1, t * 0.75, t * 0.62, t * 0.75), cor);
      if (v > 0.45) for (let k = 0; k < 6; k++) { const a = k * 1.05 + r; forma(flora(x, z), petala, matriz(x - 0.16 + Math.sin(a) * t * 0.72, y + t * 1.12, z + Math.cos(a) * t * 0.72, a, 0.1, 0.05, 0.1), FLORES[Math.floor(v * 60) % 6], () => 0); }
    } else if (q.t === 'canteiro') canteiro(id, x, y, z);
    else if (q.t === 'poste') {
      caixa(id, x, y, z, 0.34, 0.22, 0.34, C.pedraE); caixa(id, x, y, z, 0.12, 2.7, 0.12, C.ferro); caixa(id, x, y + 2.45, z, 0.8, 0.08, 0.08, C.ferro, r);
      for (const s of [-0.36, 0.36]) { const a = x + Math.cos(r) * s, b = z - Math.sin(r) * s; caixa(id, a, y + 2.02, b, 0.2, 0.3, 0.2, C.luz, r); caixa(id, a, y + 2.32, b, 0.28, 0.07, 0.28, C.ferro, r); }
    } else if (q.t === 'estandarte') {
      caixa(id, x, y, z, 0.4, 0.25, 0.4, C.pedraE); caixa(id, x, y, z, 0.12, 3.7, 0.12, C.madeira); caixa(id, x, y + 3.5, z, 1.05, 0.09, 0.09, C.madeiraC, r);
      const cor = v < 0.6 ? C.azul : C.vermelho;
      forma(flora(x, z), pano, matriz(x + Math.sin(r) * 0.1, y + 2.6, z + Math.cos(r) * 0.1, r, 0.85, 1.75, 1), (a, b) => (b < -0.45 || b > 0.45 || Math.abs(a) > 0.6 ? C.ouro : cor), (a, b) => 0.5 - b);
      forma(id, bolinha, matriz(x + Math.sin(r) * 0.14, y + 2.75, z + Math.cos(r) * 0.14, 0, 0.17, 0.17, 0.05), C.ouro);
    } else if (q.t === 'banco') {
      for (const s of [-0.38, 0.38]) caixa(id, x + Math.cos(r) * s, y, z - Math.sin(r) * s, 0.14, 0.42, 0.42, C.pedraE, r);
      caixa(id, x, y + 0.42, z, 1.15, 0.08, 0.48, C.madeiraC, r); forma(id, cubo, matriz(x - Math.sin(r) * 0.24, y + 0.75, z - Math.cos(r) * 0.24, r, 1.15, 0.4, 0.07), C.madeiraC);
    } else if (q.t === 'barril') e('barrel', 4.4);
    else if (q.t === 'caixote') e(v < 0.5 ? 'crate_open' : 'crate_A_big', 3.8);
    else if (q.t === 'caixas') { e('crate_A_big', 3.6); modelo(id, 'crate_B_small', matriz(x, y + 0.75, z, r + 0.6, 3.8)); }
    else if (q.t === 'lenha') modelo(id, 'resource_lumber', matriz(x, y, z, Math.round(r) * 1.57, 1.7, 3, 2.6), { chao: y });
    else if (q.t === 'sacos') { e('sack', 6.5); modelo(id, 'sack', matriz(x + 0.25, y, z + 0.2, r + 1.5, 6)); }
    else if (q.t === 'balde') e(v < 0.5 ? 'wheelbarrow' : 'bucket_water', v < 0.5 ? 3.4 : 4);
    else if (q.t === 'pedra') e(v < 0.5 ? 'rock_single_C' : 'rock_single_E', 2.4);
  }
  for (const q of P.mata) {
    const id = `mata:${q.x < 0 ? 'o' : q.x > 80 ? 'l' : q.z < 0 ? 'n' : 's'}`, y = P.altura(q.x, q.z);
    if (q.v < 0.3) modelo(id, 'tree_single_A', matriz(q.x, y, q.z, q.r, 4 + q.v * 5), { tinta: PINHO, chao: y }); else arvore(id, q.x, y, q.z, q.v, q.r, 1.15, true);
  }

  for (let i = 0; i < 34; i++) { // vitórias-régias junto ao cais
    const z = 9 + rnd() * 62, lado = rnd() < 0.5 ? -1 : 1, x = P.canalX(z) + lado * (1.2 + rnd() * 0.75);
    if (!P.PONTES.some((p) => Math.abs(z - p.z) < 4)) modelo('baixo:0', 'waterlily_B', matriz(x, P.AGUA + 0.02, z, rnd() * 6, 3 + rnd() * 2.5), { sombraPe: false });
  }

  // Bandeirinhas sobre a feira: cada fio é uma malha, para ficar transparente quando passa na frente do jogador
  const fios = new Map();
  {
    const f = P.RUAS.find((r) => r.id === 'feira').s;
    for (let i = 5; i < f.length - 6; i += 4) {
      const a = f[i], b = f[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, k0 = 3.1, fio = `varal:varal-${i}`, faixa = [];
      for (const s of [-1, 1]) caixa(`baixo:${a[0] < 52 ? 0 : 1}`, a[0] + nx * k0 * s, 0, a[1] + nz * k0 * s, 0.1, 4.6, 0.1, C.madeira);
      for (let k = 0; k < 14; k++) {
        const t = (k + 0.5) / 14, d = (t - 0.5) * 2 * k0, y = 4.5 - 0.7 * (1 - (2 * t - 1) ** 2), g = Math.atan2(-nz, nx);
        forma(fio, folha, matriz(a[0] + nx * d, y, a[1] + nz * d, g, 3.4, -0.42, 1), [C.vermelho, C.ouro, C.azul, C.creme, C.verde][k % 5], (p, q) => q * 0.5);
        forma(fio, folha, matriz(a[0] + nx * d, y, a[1] + nz * d, g, 4.4, 0.03, 1), C.madeira, () => 0);
      }
      const p = (s, y) => [a[0] + nx * (k0 + 0.4) * s, y, a[1] + nz * (k0 + 0.4) * s];
      faixa.push(...p(-1, 2.9), ...p(1, 2.9), ...p(1, 4.95), ...p(-1, 2.9), ...p(1, 4.95), ...p(-1, 4.95)); fios.set(fio, faixa);
    }
  }
  // Grama alta e flores soltas
  for (let i = 0; i < 4700; i++) {
    const x = 0.5 + rnd() * 79, z = 0.5 + rnd() * 79, b = P.beiraDaRua(x, z);
    if (b < 0.15 || Math.abs(x - P.canalX(z)) < (P.dentro(x, z) ? 4.1 : 3.3) || P.distMuro(x, z) < 1.3 || P.ocup[Math.floor(z * 2) * 160 + Math.floor(x * 2)] === 1) continue;
    if (x > 53.9 && z < 26.1 && (x < 55.2 || z > 24.8)) continue;
    if (x > 59 && x < 67 && z > 24 && z < 32) continue;
    const y = P.altura(x, z), m = P.ruido(x / 3.2 + 40, z / 3.2);
    if (m > 0.6 && rnd() < 0.75) { const c = FLORES[Math.floor(P.ruido(x / 7 + 9, z / 7) * 9) % 6]; for (let k = 0; k < 3; k++) flor(x + (rnd() - 0.5) * 0.6, y, z + (rnd() - 0.5) * 0.6, c); } else if (rnd() < 0.62) tufo(x, y, z);
  }

  // ---- Alvenaria com a textura de pedra: cais, pontes, terraço, escada, praça ----
  const alv = { pos: [], nor: [], uv: [], cor: [] };
  const v3 = (a) => new THREE.Vector3(...a);
  function face(a, b, c, d, cor = [1, 1, 1], uvs = null, liso = false) { // a b c d em volta
    if (liso) {
      const o = massa(`baixo:${a[0] < 42 ? 0 : 1}`), k = o.pos.length / 3, nn = v3(b).sub(v3(a)).cross(v3(d).sub(v3(a))).normalize();
      for (const p of [a, b, c, d]) { o.pos.push(...p); o.nor.push(nn.x, nn.y, nn.z); o.uv.push(...BRANCO); const pe = 0.75 + 0.25 * Math.min(1, Math.max(0, p[1] + 0.3)); o.cor.push(...cor.map((q, i) => q * C.pedra[i] * pe)); }
      return o.ind.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    const n = v3(b).sub(v3(a)).cross(v3(d).sub(v3(a))).normalize();
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z), E = 1 / Tex.LADO_PEDRA;
    const uv = (p) => (ay > ax && ay > az ? [p[0] * E, p[2] * E] : ax > az ? [p[2] * E, p[1] * E] : [p[0] * E, p[1] * E]);
    const pts = [a, b, c, a, c, d], iu = [0, 1, 2, 0, 2, 3];
    pts.forEach((p, i) => { alv.pos.push(...p); alv.nor.push(n.x, n.y, n.z); alv.uv.push(...(uvs ? uvs[iu[i]] : uv(p))); alv.cor.push(...(Array.isArray(cor[0]) ? cor[iu[i]] : cor)); });
  }
  function bloco(x0, y0, z0, x1, y1, z1, cor, degrau = false) {
    const t = 0.95 + rnd() * 0.1, topo = cor.map((c) => c * 1.12 * t), L = degrau || !(y1 > 1.5 && (x1 - x0 > 3 || z1 - z0 > 3));
    cor = cor.map((c) => c * t);
    face([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], topo, null, true);
    face([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], cor, null, L); face([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], cor, null, L);
    face([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], cor, null, L); face([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], cor, null, L);
  }
  // cais do canal
  for (let z = 5; z < 75; z++) for (const s of [-1, 1]) {
    const p = (o, y, q) => [P.canalX(q) + s * o, y, q], perfil = [[4.05, 0.05], [2.75, 0.06], [2.75, 0.3], [2.3, 0.3], [2.3, -1.6]];
    const vao = P.PONTES.some((q) => Math.abs(z + 0.5 - q.z) < q.l / 2 + 0.3);
    for (let k = 0; k < 4; k++) {
      if (vao && (k === 1 || k === 2)) continue;
      const [a, b] = [perfil[k], perfil[k + 1]], cor = [[1, 1, 1], [0.8, 0.78, 0.75], [1.15, 1.13, 1.08], [0.72, 0.72, 0.74]][k];
      const q = [p(a[0], a[1], z), p(a[0], a[1], z + 1), p(b[0], b[1], z + 1), p(b[0], b[1], z)];
      const L = [[a[0], z], [a[0], z + 1], [b[0] + b[1] * (k === 3 ? 1 : 0), z + 1], [b[0] + b[1] * (k === 3 ? 1 : 0), z]].map(([u, w]) => [u / Tex.LADO_PEDRA, w / Tex.LADO_PEDRA]);
      if (s > 0) face(q[0], q[3], q[2], q[1], cor, [L[0], L[3], L[2], L[1]]); else face(q[0], q[1], q[2], q[3], cor, L);
    }
  }
  // pontes em arco
  for (const p of P.PONTES) {
    const cx = P.canalX(p.z), w = p.l / 2 + 0.5, n = 16, R = 4.6;
    for (let i = 0; i < n; i++) {
      const d0 = -R + (2 * R * i) / n, d1 = -R + (2 * R * (i + 1)) / n, y0 = P.arcoPonte(d0) + 0.05, y1 = P.arcoPonte(d1) + 0.05, x0 = cx + d0, x1 = cx + d1;
      const baixo = (d) => (Math.abs(d) < 2.25 ? -1.1 + 1.45 * Math.sqrt(Math.max(0, 1 - (d / 2.3) ** 2)) : -1.6);
      face([x0, y0, p.z + w], [x1, y1, p.z + w], [x1, y1, p.z - w], [x0, y0, p.z - w], [1.08, 1.05, 1]);
      for (const s of [-1, 1]) {
        const z = p.z + s * w, b0 = baixo(d0), b1 = baixo(d1), h = 0.72, e = 0.34, zi = z - s * e, c = [0.98, 0.94, 0.88], t = [1.25, 1.2, 1.12];
        const q = [[x0, b0, z], [x1, b1, z], [x1, y1 + h, z], [x0, y0 + h, z]], i2 = [[x0, y0, zi], [x1, y1, zi], [x1, y1 + h, zi], [x0, y0 + h, zi]];
        if (s > 0) { face(...q, c); face(i2[1], i2[0], i2[3], i2[2], c, null, true); face(q[3], q[2], i2[2], i2[3], t, null, true); } else { face(q[1], q[0], q[3], q[2], c); face(...i2, c, null, true); face(i2[3], i2[2], q[2], q[3], t, null, true); }
      }
    }
    for (const sx of [-1, 1]) for (const s of [-1, 1]) { // pilares das pontas, com lampião
      const x = cx + sx * (R - 0.25), z = p.z + s * (w - 0.17);
      bloco(x - 0.32, 0, z - 0.32, x + 0.32, 1.25, z + 0.32, [1.12, 1.07, 1]);
      caixa('baixo:0', x, 1.25, z, 0.3, 0.36, 0.3, C.luz); caixa('baixo:0', x, 1.6, z, 0.44, 0.1, 0.44, C.ferro);
    }
  }
  // terraço do castelo e escadaria
  {
    const { x0, z0, z1, h } = P.ALTO, E = P.ESCADA, cor = [1.05, 1, 0.94], yt = h + 0.08;
    bloco(x0 - 1, -0.2, z0, x0, yt, z1 + 1, cor);
    bloco(x0, -0.2, z1, E.x0, yt, z1 + 1, cor); bloco(E.x1, -0.2, z1, 72.2, yt, z1 + 1, cor);
    const ameia = (x, z) => bloco(x - 0.32, h, z - 0.32, x + 0.32, h + 0.85, z + 0.32, [1.2, 1.15, 1.06]);
    bloco(x0 - 0.95, h, z0, x0 - 0.5, h + 0.45, z1 + 1, cor);
    bloco(x0 - 0.95, h, z1 + 0.5, E.x0 - 0.2, h + 0.45, z1 + 0.95, cor); bloco(E.x1 + 0.2, h, z1 + 0.5, 72.2, h + 0.45, z1 + 0.95, cor);
    for (let z = 9.5; z < 26; z += 1.6) ameia(x0 - 0.72, z);
    for (let x = x0 - 0.7; x < 72; x += 1.6) if (x < E.x0 - 0.6 || x > E.x1 + 0.6) ameia(x, z1 + 0.72);
    const n = 10, dz = (E.z1 - E.z0) / n;
    bloco(E.x0, -0.2, z1, E.x1, h + 0.02, E.z0, [1.1, 1.06, 1]);
    for (let i = 0; i < n; i++) bloco(E.x0, -0.2, E.z0 + i * dz, E.x1, h * (1 - (i + 0.5) / n), E.z0 + (i + 1) * dz, i % 2 ? [1.12, 1.08, 1] : [1.04, 1, 0.94], true);
    for (const x of [E.x0 - 0.75, E.x1 + 0.05]) {
      for (let i = 0; i < 5; i++) bloco(x, -0.2, E.z0 + i, x + 0.7, h * (1 - i / 5) + 0.35, E.z0 + i + 1, [1.1, 1.05, 0.98]);
      bloco(x - 0.12, -0.2, E.z1 - 0.7, x + 0.82, 1.5, E.z1 + 0.24, [1.2, 1.15, 1.06]);
      caixa('baixo:1', x + 0.35, 1.5, E.z1 - 0.23, 0.36, 0.42, 0.36, C.luz); caixa('baixo:1', x + 0.35, 1.92, E.z1 - 0.23, 0.5, 0.1, 0.5, C.ferro);
    }
  }
  // praça em anéis, com uma estrela de oito pontas em volta da fonte
  {
    const { x, z, r: R } = P.PRACA, aneis = [2.6, 3.5, 3.9, 5.2, 6.5, 6.9, 8.2, 9.5, 9.9, R], n = 96;
    for (let k = 0; k < aneis.length - 1; k++) {
      const r0 = aneis[k], r1 = aneis[k + 1], faixa = r1 - r0 < 0.7, voltas = Math.max(1, Math.round((6.283 * r1) / Tex.LADO_PEDRA));
      for (let i = 0; i < n; i++) {
        const a0 = (i / n) * 2 * Math.PI, a1 = ((i + 1) / n) * 2 * Math.PI, p = (r, a) => [x + Math.sin(a) * r, 0.035, z + Math.cos(a) * r];
        const ang = Math.abs((((i + 0.5) / n) * 8) % 1 - 0.5) * 2, rm = (r0 + r1) / 2, estrela = rm > 3.9 && rm < 9.5 && ang < 1 - (rm - 3.9) / 5.8;
        const cor = faixa ? [0.86, 0.76, 0.72] : estrela ? [1.04, 1.03, 1.01] : k % 2 ? [0.92, 0.89, 0.85] : [0.87, 0.86, 0.82];
        face(p(r0, a0), p(r1, a0), p(r1, a1), p(r0, a1), cor, [[(i / n) * voltas, r0 / Tex.LADO_PEDRA], [(i / n) * voltas, r1 / Tex.LADO_PEDRA], [((i + 1) / n) * voltas, r1 / Tex.LADO_PEDRA], [((i + 1) / n) * voltas, r0 / Tex.LADO_PEDRA]]);
      }
    }
  }

  // ---- Fonte ----
  {
    const { x, z } = P.PRACA, id = 'baixo:0', g = (a, b, h, n = 16, aberto = false) => new THREE.CylinderGeometry(a, b, h, n, 1, aberto);
    const tira = (geo, y, cor) => forma(id, geo, matriz(x, y, z), cor);
    tira(g(3.05, 3.2, 0.25), 0.12, C.pedraE);
    const perfil = [[2.75, 0.2], [2.9, 0.25], [2.95, 0.85], [2.6, 0.9], [2.5, 0.3]].map(([a, b]) => new THREE.Vector2(a, b));
    tira(new THREE.LatheGeometry(perfil, 24), 0, C.pedraC);
    tira(g(0.42, 0.6, 1.5, 10), 1, C.pedraC); tira(g(1.35, 0.5, 0.42, 16), 1.85, C.pedraC); tira(g(0.24, 0.3, 1.1, 10), 2.5, C.pedraC); tira(g(0.72, 0.28, 0.3, 14), 3.1, C.pedraC);
    forma(id, bola, matriz(x, 3.55, z, 0, 0.27), C.ouro); tira(g(0.02, 0.16, 0.5, 6), 3.95, C.ouro);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283; caixa(id, x + Math.sin(a) * 2.8, 0.2, z + Math.cos(a) * 2.8, 0.42, 0.95, 0.42, C.pedra, a); forma(id, bolinha, matriz(x + Math.sin(a) * 2.8, 1.28, z + Math.cos(a) * 2.8, a, 0.19), C.ouro); }
  }

  // ---- Vira malha ----
  const obstrui = [];
  const base = new THREE.MeshLambertMaterial({ map: atlas, vertexColors: true });
  // Cada malha de "obstrui" tem material próprio: basta mudar transparent e opacity, sem recompilar.
  const semOpaco = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'gl_FragColor = vec4(outgoingLight, diffuseColor.a);'); };
  const materialAlto = () => { const m = base.clone(); m.onBeforeCompile = semOpaco; return m; };
  const aoVento = (s) => {
    s.uniforms.uTempo = tempo;
    s.vertexShader = 'uniform float uTempo;\nattribute float vento;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float onda = sin(uTempo * 2.1 + position.x * 1.7 + position.z * 1.3 + position.y * 1.5);
      transformed.xz += vento * 0.16 * vec2(onda, cos(uTempo * 1.6 + position.x + position.y));`);
    // luz igual dos dois lados do pano
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\n normal *= faceDirection;\n#endif');
  };
  const comVento = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  comVento.onBeforeCompile = aoVento;
  const materialFio = () => { const m = comVento.clone(); m.forceSinglePass = true; m.onBeforeCompile = (s) => { aoVento(s); semOpaco(s); }; return m; };
  function malha(nome, a, mat, { vento = false } = {}) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(a.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(a.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(a.cor, 3));
    if (vento) g.setAttribute('vento', new THREE.Float32BufferAttribute(a.uv.filter((_, i) => i % 2 === 0), 1)); else g.setAttribute('uv', new THREE.Float32BufferAttribute(a.uv, 2));
    if (a.ind) g.setIndex(a.ind);
    const m = new THREE.Mesh(g, mat);
    m.name = nome; m.matrixAutoUpdate = false; m.updateMatrix(); m.castShadow = m.receiveShadow = !vento;
    grupo.add(m);
    return m;
  }
  const giros = [];
  for (const [id, a] of massas) {
    if (id.startsWith('alto:')) obstrui.push(malha(id.slice(5), a, materialAlto()));
    else if (id.startsWith('varal:')) {
      const m = malha(id.slice(6), a, materialFio(), { vento: true });
      // o raio procura uma faixa inteira, porque passaria entre as bandeirinhas
      const faixa = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(fios.get(id), 3)), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
      m.raycast = (raio, l) => { const n = l.length; faixa.raycast(raio, l); for (let k = n; k < l.length; k++) l[k].object = m; };
      m.userData.vazado = true; obstrui.push(m);
    } else if (id.startsWith('flora:')) malha(id, a, comVento, { vento: true });
    else if (id.startsWith('gira:')) {
      const g = girar.find((q) => q.mi === id), m = malha(id, a, base), pai = new THREE.Group();
      pai.position.copy(g.lugar); pai.rotation.y = g.r; m.matrixAutoUpdate = true; pai.add(m); grupo.add(pai); giros.push({ m, ...g });
    } else malha(id, a, base);
  }
  const texPedra = Tex.pedra(THREE), texGrama = Tex.grama(THREE), texAgua = Tex.agua(THREE);
  malha('alvenaria', alv, new THREE.MeshLambertMaterial({ map: texPedra, vertexColors: true }));

  // ---- Chão ----
  const LADO = P.TAM + 2 * P.MARGEM, RES = 512;
  const mapa = new THREE.DataTexture(mascara(), RES, RES);
  mapa.magFilter = mapa.minFilter = THREE.LinearFilter; mapa.needsUpdate = true;
  function mascara() { // R beira da rua, G prédio perto, B areia do rio, A mancha larga
    const d = new Uint8Array(RES * RES * 4), k = LADO / RES, oc = new Float32Array(RES * RES), tmp = new Float32Array(RES * RES);
    for (let j = 0; j < RES; j++) for (let i = 0; i < RES; i++) {
      const x = (i + 0.5) * k - P.MARGEM, z = (j + 0.5) * k - P.MARGEM;
      if (x > 0 && z > 0 && x < 80 && z < 80) oc[j * RES + i] = P.ocup[Math.floor(z * 2) * 160 + Math.floor(x * 2)] === 1 || P.distMuro(x, z) < 1.1 ? 1 : 0;
    }
    const raio = 4;
    for (let p = 0; p < 2; p++) { // desfoque simples, duas vezes
      for (let j = 0; j < RES; j++) for (let i = raio; i < RES - raio; i++) { let s = 0; for (let q = -raio; q <= raio; q++) s += oc[j * RES + i + q]; tmp[j * RES + i] = s / (2 * raio + 1); }
      for (let j = raio; j < RES - raio; j++) for (let i = 0; i < RES; i++) { let s = 0; for (let q = -raio; q <= raio; q++) s += tmp[(j + q) * RES + i]; oc[j * RES + i] = s / (2 * raio + 1); }
    }
    for (let j = 0; j < RES; j++) for (let i = 0; i < RES; i++) {
      const x = (i + 0.5) * k - P.MARGEM, z = (j + 0.5) * k - P.MARGEM, n = (j * RES + i) * 4;
      let b = P.beiraDaRua(x, z);
      if (z > 5 && z < 75) b = Math.min(b, Math.abs(x - P.canalX(z)) - 4.2);
      d[n] = 255 * Math.min(1, Math.max(0, 0.5 - b / 4));
      d[n + 1] = 255 * oc[j * RES + i];
      d[n + 2] = 255 * Math.min(1, Math.max(0, (4.6 - Math.abs(x - P.canalX(z))) / 2));
      d[n + 3] = 255 * (0.6 * P.ruido(x / 7, z / 7) + 0.4 * P.ruido(x / 2.6, z / 2.6));
    }
    return d;
  }
  {
    const n = LADO, pos = [], ind = [], h = (i, j) => P.relevo(i - P.MARGEM, j - P.MARGEM);
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) pos.push(i - P.MARGEM, h(i, j), j - P.MARGEM);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, e = c + 1; ind.push(a, c, b, b, c, e); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals();
    const mat = new THREE.MeshLambertMaterial();
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { tPedra: { value: texPedra }, tGrama: { value: texGrama }, tMapa: { value: mapa } });
      s.vertexShader = 'varying vec2 vChao;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vChao = position.xz;');
      s.fragmentShader = 'varying vec2 vChao;\nuniform sampler2D tPedra, tGrama, tMapa;\n' + s.fragmentShader.replace('#include <map_fragment>', `
        vec4 mk = texture2D(tMapa, (vChao + ${P.MARGEM.toFixed(1)}) / ${LADO.toFixed(1)});
        vec4 ped = texture2D(tPedra, vChao / ${Tex.LADO_PEDRA.toFixed(1)});
        vec4 gr = texture2D(tGrama, vChao / 5.0);
        vec4 gr2 = texture2D(tGrama, vec2(vChao.y - vChao.x * 0.6, vChao.x + vChao.y * 0.6) / 13.0);
        vec3 verde = mix(gr.rgb, gr2.rgb, 0.4) * mix(vec3(0.86, 0.92, 0.90), vec3(1.07, 1.03, 0.98), smoothstep(0.2, 0.8, mk.a));
        vec3 terra = vec3(0.46, 0.37, 0.27) * (0.85 + 0.3 * gr.a);
        float pisado = smoothstep(0.12, 0.30, mk.g + (gr.a - 0.5) * 0.25) * 0.75;
        pisado = max(pisado, smoothstep(0.35, 0.6, mk.b + (gr.a - 0.5) * 0.3));
        vec3 cor = mix(verde, terra, pisado);
        float beira = (0.5 - mk.r) * 4.0 + (mk.a - 0.5) * 0.35;
        float naRua = smoothstep(0.10, -0.10, beira + (0.5 - ped.a) * 0.5);
        vec3 rua = ped.rgb * mix(vec3(0.94, 0.96, 0.98), vec3(1.03, 1.02, 1.02), smoothstep(0.25, 0.75, mk.a));
        rua *= mix(vec3(1.03, 0.98, 0.95), vec3(0.95, 0.99, 0.94), smoothstep(0.35, 0.65, gr2.a)); // manchas de aquarela
        rua *= mix(vec3(1.0), vec3(0.91, 0.87, 0.83), smoothstep(-0.75, -0.62, beira) * smoothstep(-0.1, -0.3, beira));
        cor = mix(cor, rua, naRua);
        cor *= 1.0 - 0.24 * smoothstep(0.1, 0.75, mk.g);
        diffuseColor.rgb *= cor;`);
    };
    const m = new THREE.Mesh(g, mat);
    m.name = 'terreno'; m.receiveShadow = true; m.matrixAutoUpdate = false;
    grupo.add(m);
  }
  // Malha só para o toque: inclui pontes e escada, não é desenhada.
  let chao;
  {
    const n = P.TAM, pos = [], ind = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) pos.push(i, P.altura(i, j), j);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1; ind.push(a, c, b, b, c, c + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind);
    chao = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ visible: false }));
    chao.name = 'chao-toque'; grupo.add(chao);
  }

  // ---- Água ----
  {
    const pos = [], uv = [], ind = [];
    for (let z = -P.MARGEM, k = 0; z <= P.TAM + P.MARGEM; z++, k++) {
      const x = P.canalX(z);
      for (const s of [-1, 1]) { pos.push(x + s * 3.3, P.AGUA, z); uv.push(s * 0.55, z / 6); }
      if (k) { const a = k * 2 - 2; ind.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const disco = (r, y) => {
      const b = pos.length / 3, { x, z } = P.PRACA;
      pos.push(x, y, z); uv.push(0, 0);
      for (let i = 0; i <= 24; i++) { const a = (i / 24) * 2 * Math.PI; pos.push(x + Math.sin(a) * r, y, z + Math.cos(a) * r); uv.push((Math.sin(a) * r) / 4, (Math.cos(a) * r) / 4); if (i) ind.push(b, b + i, b + i + 1); }
    };
    disco(2.62, 0.68); disco(1.25, 2.07); disco(0.66, 3.26);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ind); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: texAgua, transparent: true, opacity: 0.86 }));
    m.name = 'agua'; m.receiveShadow = true; m.renderOrder = 1; grupo.add(m);
    // véus que caem da fonte
    const veu = (r0, y0, r1, y1) => { const p = []; for (let i = 0; i <= 6; i++) { const t = i / 6; p.push(new THREE.Vector2(r0 + (r1 - r0) * Math.sqrt(t), y0 + (y1 - y0) * t * t)); } return new THREE.LatheGeometry(p, 20); };
    const jatos = mergeGeometries([veu(1.32, 2.08, 1.85, 0.7), veu(0.7, 3.27, 0.98, 2.1)]);
    const n = 64, dd = new Uint8Array(n * n * 4), r = P.sorteio(3), col = Array.from({ length: n }, () => r());
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = (j * n + i) * 4; dd[k] = dd[k + 1] = dd[k + 2] = 255; dd[k + 3] = 255 * Math.max(0, col[i] - 0.25) * (0.55 + 0.45 * Math.sin(((j / n) + col[(i * 7) % n]) * 12.566)); }
    const tj = new THREE.DataTexture(dd, n, n); tj.wrapS = tj.wrapT = THREE.RepeatWrapping; tj.repeat.set(4, 1); tj.magFilter = tj.minFilter = THREE.LinearFilter; tj.needsUpdate = true;
    const mj = new THREE.Mesh(jatos, new THREE.MeshBasicMaterial({ map: tj, color: 0xeef4f4, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    mj.position.set(P.PRACA.x, 0, P.PRACA.z); mj.renderOrder = 2; mj.name = 'fonte-agua'; grupo.add(mj);
    var texJato = tj;
  }

  // ---- Portais ----
  const luzes = P.portais.map((p) => { const l = criarPortal(THREE, p.x + 0.5, P.altura(p.x + 0.5, p.z + 0.5) + 0.06, p.z + 0.5); grupo.add(l.objeto); return l; });

  for (const g of P.PORTOES) { /* portões de lado: mais alto, para a torre não tapar a placa nem a placa tapar o guarda */ const m = criarPlaca(THREE, g.para, g.x, g.lado % 3 ? 6.2 : 4.6, g.z, { r: g.r, meia: 1.3 }); grupo.add(m); obstrui.push(m); }

  // ---- Luz ----
  grupo.add(new THREE.HemisphereLight(0xf6f7f8, 0xd6cec0, 2.6));
  const sol = new THREE.DirectionalLight(0xfff6ea, 1.55);
  sol.position.set(40 - 42, 70, 40 + 34); sol.target.position.set(40, 0, 40);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.intensity = 0.62;
  Object.assign(sol.shadow.camera, { left: -52, right: 52, top: 48, bottom: -48, near: 5, far: 160 });
  sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.06;
  sol.shadow.autoUpdate = false; sol.shadow.needsUpdate = true; // a sombra é calculada uma vez só
  grupo.add(sol, sol.target);

  return {
    id: 'capital', nome: 'Fronteira', portais: P.portais.map(({ volta, ...p }) => ({ ...p, chega: { ...p.chega } })), grupo, tamanho: P.TAM, anda: P.anda, altura: P.altura, area: P.area, inicio: { ...P.inicio }, pontos: P.pontos.map((p) => ({ ...p })), chao, obstrui,
    atualizar(dt) {
      tempo.value = (tempo.value + dt) % 6283;
      texAgua.offset.y = (texAgua.offset.y - dt * 0.05) % 1;
      texJato.offset.y = (texJato.offset.y + dt * 1.1) % 1;
      for (const l of luzes) l.atualizar(dt);
      for (const g of giros) g.m.rotation[g.eixo] += g.vel * dt;
    },
  };
}
