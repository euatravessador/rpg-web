// Cabeça, cabelos e enfeites próprios do RPG Web, feitos por código.
// Medidas no corpo original do KayKit: pescoço em y = 1,24 e topo do crânio perto de 2,08.
import * as THREE from 'three';

const C = new THREE.Vector3(0, 1.66, 0.01);
const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Ponto do crânio na direção (teta a partir do topo, fi a partir da frente, +x = esquerda do boneco).
function cranio(teta, fi, folga = 1, alvo = new THREE.Vector3()) {
  const s = Math.sin(teta), y = Math.cos(teta);
  const queixo = y < 0 ? 1 - 0.24 * y * y - 0.06 * -y : 1;
  alvo.set(Math.sin(fi) * s * 0.475 * queixo, y * (y < 0 ? 0.42 : 0.43), Math.cos(fi) * s * 0.455 * (y < 0 ? 1 - 0.1 * y * y : 1));
  return alvo.multiplyScalar(folga).add(C);
}

function grade(nu, nv, f, fechado = true) {
  const pos = [], idx = [], p = new THREE.Vector3();
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { f(i / nu, j / nv, p); pos.push(p.x, p.y, p.z); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i * (nv + 1) + j, b = a + nv + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  if (fechado) { // costura das normais
    const n = g.attributes.normal;
    for (let j = 0; j <= nv; j++) {
      const a = j, b = nu * (nv + 1) + j;
      const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
      n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);
    }
  }
  return g;
}

const elipsoide = (x, y, z, rx, ry, rz) => { const g = new THREE.SphereGeometry(1, 20, 14); g.scale(rx, ry, rz); g.translate(x, y, z); return g; };

// Mecha de cabelo: sai de `a`, passa por `b` e termina em ponta em `c`.
function mecha(a, b, c, larg, grosso = 0.6, ponta = 0.02) {
  const curva = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3(...b), new THREE.Vector3(...c));
  const eixo = new THREE.Vector3(), lado = new THREE.Vector3(), cima = new THREE.Vector3(), p = new THREE.Vector3();
  const fora = new THREE.Vector3(...b).sub(C).normalize();
  return grade(12, 10, (u, v, r) => {
    curva.getPoint(v, p); curva.getTangent(v, eixo);
    lado.crossVectors(eixo, fora).normalize(); cima.crossVectors(lado, eixo).normalize();
    const l = Math.max(ponta * (v < 1 ? 1 : 0), larg * Math.pow(1 - v, 0.75) * (0.75 + 0.6 * Math.sin(Math.PI * Math.min(1, v * 1.3)) * 0.5));
    r.copy(p).addScaledVector(lado, -Math.cos(u * TAU) * l).addScaledVector(cima, Math.sin(u * TAU) * l * grosso);
  });
}

// Touca de cabelo. `fim(fi)` dá a altura y onde o cabelo termina em cada lado.
function touca(fim, { folga = 1.09, volume = 0, abre = 0 } = {}) {
  return grade(120, 26, (u, v, r) => {
    const fi = u * TAU, y1 = fim(fi > Math.PI ? fi - TAU : fi);
    const cos = (y1 - C.y) / (0.43 * folga);
    const tMax = cos > -0.2 ? Math.acos(Math.min(1, cos)) : Math.PI * 0.564;
    const f = folga + volume * Math.sin(Math.min(1, v * 1.2) * Math.PI);
    if (cos > -0.2) { cranio(v * tMax, fi, f, r); return; }
    const corte = 0.68;
    if (v <= corte) { cranio(v / corte * tMax, fi, f, r); return; }
    cranio(tMax, fi, f, r);
    const k = (v - corte) / (1 - corte), yy = lerp(r.y, y1, k);
    const s = 1 + abre * Math.sin(k * 2.2) - 0.1 * k * k;
    r.x = r.x * s; r.z = (r.z - C.z) * s + C.z; r.y = yy;
  });
}
const zig = (x, n) => { const t = x * n - Math.floor(x * n); return Math.abs(t * 2 - 1); }; // 1 nas pontas, 0 no meio
// Linha do cabelo: franja na frente, lateral na altura da orelha, nuca atrás.
function linha({ franja = 1.80, dente = 0.09, dentes = 5, lado = 1.52, nuca = 1.34, reparte = 0 }) {
  return (fi) => {
    const a = Math.abs(fi);
    const frente = franja - dente * (1 - zig(fi / 1.9 + 0.5 + reparte, dentes)) + 0.03 * Math.cos(fi * 2);
    const lat = lado - 0.05 * (1 - zig(fi / 1.2, 3));
    const tras = nuca - 0.05 * (1 - zig(fi / 1.6, 4));
    return a < 0.95 ? frente : a < 1.12 ? lerp(frente, lat, suave(0.95, 1.12, a)) : a < 1.75 ? lat : lerp(lat, tras, suave(1.75, 2.3, a));
  };
}

const ESTILOS = {
  espetado() {
    const g = [touca(linha({ franja: 1.86, dente: 0.05, lado: 1.6, nuca: 1.4 }), { folga: 1.07 })];
    const L = [ // a, meio, ponta, largura
      [[0.05, 2.0, 0.28], [0.12, 2.02, 0.52], [0.2, 1.74, 0.5], 0.13],
      [[-0.08, 2.0, 0.28], [-0.12, 2.04, 0.54], [-0.04, 1.75, 0.53], 0.13],
      [[-0.22, 1.98, 0.22], [-0.34, 1.98, 0.45], [-0.3, 1.72, 0.45], 0.12],
      [[0.26, 1.96, 0.2], [0.42, 1.94, 0.33], [0.44, 1.7, 0.27], 0.1],
      [[-0.32, 1.9, 0.0], [-0.52, 1.84, 0.1], [-0.51, 1.54, 0.06], 0.11],
      [[0.34, 1.9, -0.02], [0.56, 1.84, 0.06], [0.53, 1.5, 0.03], 0.11],
      [[0.0, 2.02, 0.1], [0.06, 2.3, 0.12], [0.2, 2.42, -0.04], 0.17],
      [[-0.18, 2.0, 0.05], [-0.3, 2.24, 0.06], [-0.4, 2.3, -0.12], 0.16],
      [[0.22, 1.98, 0.0], [0.42, 2.16, 0.0], [0.56, 2.14, -0.14], 0.15],
      [[0.0, 1.98, -0.16], [0.02, 2.24, -0.34], [0.0, 2.24, -0.6], 0.17],
      [[-0.26, 1.92, -0.12], [-0.5, 2.04, -0.22], [-0.64, 1.96, -0.38], 0.15],
      [[0.28, 1.9, -0.14], [0.5, 1.96, -0.28], [0.62, 1.84, -0.44], 0.15],
      [[0.12, 1.8, -0.34], [0.16, 1.88, -0.6], [0.2, 1.72, -0.74], 0.16],
      [[-0.14, 1.78, -0.34], [-0.2, 1.8, -0.6], [-0.26, 1.6, -0.7], 0.16],
      [[0.3, 1.66, -0.26], [0.46, 1.64, -0.42], [0.46, 1.42, -0.52], 0.13],
      [[-0.32, 1.64, -0.24], [-0.48, 1.6, -0.36], [-0.48, 1.38, -0.44], 0.13],
      [[0.0, 1.6, -0.38], [0.0, 1.54, -0.58], [0.02, 1.32, -0.58], 0.15],
    ];
    return g.concat(L.map((l) => mecha(...l)));
  },
  penteado() {
    const g = [touca(linha({ franja: 1.87, dente: 0.03, dentes: 3, lado: 1.52, nuca: 1.36 }), { folga: 1.09 })];
    return g.concat([
      mecha([0.14, 2.04, 0.24], [-0.02, 2.16, 0.56], [-0.34, 1.8, 0.47], 0.17),
      mecha([0.16, 2.05, 0.1], [-0.16, 2.24, 0.42], [-0.5, 1.94, 0.26], 0.18),
      mecha([0.2, 2.0, 0.24], [0.36, 2.02, 0.46], [0.47, 1.72, 0.34], 0.13),
      mecha([0.1, 2.06, -0.08], [-0.24, 2.26, 0.04], [-0.54, 1.96, -0.1], 0.18),
      mecha([0.1, 1.6, -0.38], [0.12, 1.46, -0.52], [0.18, 1.28, -0.56], 0.14),
      mecha([-0.12, 1.6, -0.38], [-0.14, 1.46, -0.52], [-0.16, 1.26, -0.54], 0.14),
    ]);
  },
  longo() {
    const f = linha({ franja: 1.83, dente: 0.1, dentes: 5, lado: 1.2, nuca: 0.82 });
    return [
      touca(f, { folga: 1.1, abre: 0.06 }),
      mecha([0.42, 1.82, 0.2], [0.58, 1.5, 0.3], [0.42, 0.98, 0.26], 0.1),
      mecha([-0.42, 1.82, 0.2], [-0.58, 1.5, 0.3], [-0.42, 0.98, 0.26], 0.1),
      mecha([0.0, 1.4, -0.42], [0.0, 1.0, -0.62], [0.06, 0.6, -0.52], 0.2),
      mecha([0.26, 1.4, -0.34], [0.34, 1.0, -0.52], [0.32, 0.66, -0.44], 0.17),
      mecha([-0.26, 1.4, -0.34], [-0.34, 1.0, -0.52], [-0.32, 0.64, -0.44], 0.17),
    ];
  },
  rabo() {
    return [
      touca(linha({ franja: 1.84, dente: 0.1, dentes: 4, lado: 1.56, nuca: 1.42, reparte: 0.12 }), { folga: 1.08 }),
      mecha([0.4, 1.84, 0.2], [0.56, 1.56, 0.3], [0.43, 1.22, 0.3], 0.085),
      mecha([-0.4, 1.84, 0.2], [-0.56, 1.56, 0.3], [-0.43, 1.22, 0.3], 0.085),
      elipsoide(0, 1.98, -0.42, 0.13, 0.13, 0.12),
      mecha([0, 1.98, -0.4], [0.02, 2.18, -0.9], [0.06, 0.95, -0.8], 0.24, 0.8),
      mecha([0.04, 1.96, -0.42], [0.26, 1.9, -0.84], [0.24, 1.2, -0.72], 0.15, 0.8),
      mecha([-0.04, 1.96, -0.42], [-0.24, 1.9, -0.84], [-0.2, 1.12, -0.74], 0.15, 0.8),
    ];
  },
  coques() {
    return [
      touca(linha({ franja: 1.82, dente: 0.08, dentes: 6, lado: 1.42, nuca: 1.36 }), { folga: 1.09 }),
      elipsoide(0.36, 2.1, -0.12, 0.2, 0.2, 0.2), elipsoide(-0.36, 2.1, -0.12, 0.2, 0.2, 0.2),
      mecha([0.42, 1.8, 0.16], [0.56, 1.5, 0.26], [0.45, 1.22, 0.26], 0.075),
      mecha([-0.42, 1.8, 0.16], [-0.56, 1.5, 0.26], [-0.45, 1.22, 0.26], 0.075),
    ];
  },
  chanel() {
    return [touca(linha({ franja: 1.78, dente: 0.03, dentes: 6, lado: 1.27, nuca: 1.2 }), { folga: 1.12, abre: 0.12 })];
  },
  franja() { // para aparecer sob o capuz
    return [
      touca(linha({ franja: 1.84, dente: 0.06, lado: 1.6, nuca: 1.5 }), { folga: 1.05 }),
      mecha([0.0, 1.98, 0.3], [0.06, 1.96, 0.54], [0.12, 1.7, 0.5], 0.12),
      mecha([-0.16, 1.96, 0.3], [-0.2, 1.96, 0.54], [-0.16, 1.68, 0.5], 0.12),
      mecha([-0.3, 1.9, 0.2], [-0.4, 1.84, 0.44], [-0.36, 1.58, 0.42], 0.11),
      mecha([0.26, 1.92, 0.24], [0.38, 1.88, 0.44], [0.36, 1.6, 0.42], 0.11),
    ];
  },
  raspado: () => [touca(linha({ franja: 1.88, dente: 0, lado: 1.56, nuca: 1.42 }), { folga: 1.04 })],
  careca() { // só dos lados e atrás
    const g = [];
    for (const s of [1, -1]) g.push(
      mecha([0.4 * s, 1.78, 0.02], [0.6 * s, 1.66, 0.0], [0.56 * s, 1.36, -0.06], 0.13),
      mecha([0.36 * s, 1.74, -0.18], [0.54 * s, 1.6, -0.3], [0.46 * s, 1.26, -0.36], 0.15),
      mecha([0.16 * s, 1.68, -0.36], [0.22 * s, 1.52, -0.56], [0.18 * s, 1.18, -0.54], 0.17));
    return g;
  },
  nenhum: () => [],
};

export function montarCabeca(p) {
  const partes = []; // { geo, cor, tipo }
  const pele = p.pele, tom = p.cabelo.cor;
  partes.push({ tipo: 'rosto', cor: pele, geo: grade(48, 36, (u, v, r) => {
    cranio(v * Math.PI, u * TAU, 1, r);
    const nx = r.x / 0.035, ny = (r.y - 1.475) / 0.035; // nariz pequenino
    if (r.z > 0.2) r.z += 0.035 * Math.exp(-(nx * nx + ny * ny));
  }) });
  if (!['chanel', 'longo'].includes(p.cabelo.estilo) && !p.capuz) for (const s of [1, -1]) partes.push({ tipo: 'pele', cor: pele, geo: elipsoide(0.475 * s, 1.555, -0.02, 0.06, 0.1, 0.07) });
  partes.push({ tipo: 'pele', cor: pele, geo: elipsoide(0, 1.24, -0.02, 0.17, 0.2, 0.16) }); // pescoço
  for (const geo of ESTILOS[p.cabelo.estilo]()) partes.push({ tipo: 'cabelo', cor: tom, geo });
  if (p.faixa) {
    partes.push({ tipo: 'liso', cor: p.faixa, geo: grade(48, 3, (u, v, r) => cranio(lerp(0.98, 1.17, v) + 0.16 * (1 - Math.cos(u * TAU)) / 2, u * TAU, 1.115, r)) });
    if (!p.feminino) partes.push(
      { tipo: 'liso', cor: p.faixa, geo: mecha([0.05, 1.72, -0.5], [0.14, 1.66, -0.76], [0.2, 1.3, -0.78], 0.08, 0.3) },
      { tipo: 'liso', cor: p.faixa, geo: mecha([-0.03, 1.72, -0.5], [-0.02, 1.6, -0.74], [0.02, 1.2, -0.72], 0.08, 0.3) });
  }
  if (p.laco) {
    const [x, y, z] = p.cabelo.estilo === 'coques' ? [0, 2.12, 0.1] : [0.3, 2.06, 0.2];
    for (const s of [1, -1]) partes.push({ tipo: 'liso', cor: p.laco, geo: elipsoide(x + 0.115 * s, y + 0.03, z, 0.11, 0.085, 0.06) });
    partes.push({ tipo: 'liso', cor: p.laco, geo: elipsoide(x, y + 0.02, z + 0.02, 0.05, 0.055, 0.06) });
  }
  if (p.barba) { // volta do rosto e mechas que descem do queixo
    const d = p.barbaLonga ? 0.52 : 0.2, cor = p.barba, por = (geo) => partes.push({ tipo: 'cabelo', cor, geo });
    por(grade(40, 12, (u, v, r) => {
      const fi = lerp(-1.5, 1.5, u), sobe = 1.4 + 0.2 * Math.pow(Math.abs(fi) / 1.5, 2.5);
      cranio(Math.acos(Math.max(-0.97, (lerp(sobe, 1.25, v) - C.y) / 0.42)), fi, 1.03 + 0.12 * Math.sin(Math.min(1, v * 1.4) * Math.PI / 2), r);
    }, false));
    for (const s of [1, -1]) {
      por(mecha([0.3 * s, 1.4, 0.3], [0.32 * s, 1.24, 0.46], [0.2 * s, 1.18 - d * 0.55, 0.5], 0.12));
      por(mecha([0.15 * s, 1.36, 0.42], [0.17 * s, 1.18, 0.58], [0.09 * s, 1.14 - d * 0.85, 0.56], 0.13));
    }
    por(mecha([0, 1.36, 0.44], [0, 1.16, 0.64], [0, 1.12 - d, 0.6], 0.15));
  }
  if (p.barba || p.bigode) for (const s of [1, -1])
    partes.push({ tipo: 'cabelo', cor: p.barba || p.bigode, geo: mecha([-0.02 * s, 1.425, 0.45], [0.13 * s, 1.45, 0.45], [0.22 * s, 1.36, 0.36], 0.05, 0.5) });
  return partes;
}
