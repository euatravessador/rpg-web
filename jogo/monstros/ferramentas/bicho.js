// Peças para montar um bicho: bola, tubo, perna e olho. O bicho olha para +z, +x é a esquerda dele, 1 = 1 ponto do quadro.
import * as THREE from 'three';
import { Malha, V, TAU } from '../../personagem/ferramentas/malha.js';
export { V, TAU };

export const mt = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z);
export const em = (pai, ...a) => pai.clone().multiply(mt(...a));

export const ESTADOS = {
  parado: { quadros: 4, fps: 5 },
  andando: { quadros: 6 },
  ataque: { quadros: 6, fps: 11, uma: true, acerto: 3 },
  cai: { quadros: 5, fps: 9, uma: true },
};
export const sen = (t) => Math.sin(t * TAU), LADOS = [1, -1];
// passo de uma pata: [avanço, altura] na fase t
export const pata = (t, longe, alto) => [sen(t + 0.25) * longe, Math.max(0, -sen(t)) * alto];
export const CONTORNO = 0.85;

const I = mt();
const ponta = (v, a, b) => Math.min(v < a ? Math.sqrt(Math.max(0, 1 - ((a - v) / a) ** 2)) : 1, v > 1 - b ? Math.sqrt(Math.max(0, 1 - ((v - 1 + b) / b) ** 2)) : 1);

export class Bicho {
  constructor(id) { this.m = new Malha(); this.m.id = id; this.olhos = []; this.raiz = mt(); }
  // u = 0 é a frente, 0,25 a esquerda dele; v = 0 em cima
  bola(M, x, y, z, rx, ry, rz, mat, op = {}) {
    return this.m.grade(op.nu || 20, op.nv || 14, (u, v, r) => { const t = v * Math.PI, a = u * TAU; r.set(x + Math.sin(a) * Math.sin(t) * rx, y + Math.cos(t) * ry, z + Math.cos(a) * Math.sin(t) * rz).applyMatrix4(M || I); }, { mat, tipo: 'pano', ...op });
  }
  // tubo por uma linha de pontos; u = 0,25 é o dorso e 0,75 a barriga. raio(v) => r ou [lado, dorso]
  tubo(M, pts, raio, mat, op = {}) {
    pts = pts.map((p) => (Array.isArray(p) ? V(...p) : p.clone()).applyMatrix4(M || I));
    const c = V(), t = V(), la = V(), fr = V(), d = V().subVectors(pts.at(-1), pts[0]).normalize(), fixo = Math.abs(d.y) > 0.8 ? V(0, 0, 1) : V(0, 1, 0);
    const curva = pts.length > 2 ? new THREE.CatmullRomCurve3(pts, false, 'centripetal') : new THREE.LineCurve3(...pts);
    return this.m.grade(op.nu || 12, op.nv || 12, (u, v, r) => {
      curva.getPoint(v, c); curva.getTangent(v, t); la.crossVectors(t, op.dorso ? op.dorso(v) : fixo).normalize(); fr.crossVectors(la, t).normalize();
      const q = typeof raio === 'function' ? raio(v) : raio, [a, b] = Array.isArray(q) ? q : [q, q], k = ponta(v, op.e0 ?? 0.12, op.e1 ?? 0.12);
      r.copy(c).addScaledVector(la, Math.cos(u * TAU) * a * k).addScaledVector(fr, Math.sin(u * TAU) * b * k);
    }, { mat, tipo: 'pano', ...op });
  }
  // folha, pena ou língua de fogo: larga no meio e fina na ponta
  lamina(M, pts, larg, esp, mat, op) { return this.tubo(M, pts, (v) => { const k = Math.min(1, 0.45 + v * 2) * (1 - v ** 2.2); return [larg * k + 0.25, esp * k + 0.25]; }, mat, { nu: 8, e0: 0, e1: 0, ...op }); }
  // de (quadril) a (pé), com o joelho saindo `j` para a frente ou para trás
  perna(M, a, b, r0, r1, j, mat, op) { return this.tubo(M, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + j], b], (v) => r0 + (r1 - r0) * v, mat, { nv: 10, ...op }); }
  // caixa com o canto de trás embaixo em (0,0,0) no meio da largura; mat(face, u, v); faces: frente, tras, esq, dir, cima, baixo
  caixa(M, w, h, d, mat, faces = ['frente', 'tras', 'esq', 'dir', 'cima', 'baixo'], op = {}) {
    const x = w / 2, P = { frente: (u, v) => [(u - 0.5) * w, h * (1 - v), d], tras: (u, v) => [(0.5 - u) * w, h * (1 - v), 0], esq: (u, v) => [x, h * (1 - v), d * (1 - u)], dir: (u, v) => [-x, h * (1 - v), d * u], cima: (u, v) => [(u - 0.5) * w, h, d * v], baixo: (u, v) => [(u - 0.5) * w, 0, d * v] };
    let parte; for (const f of faces) parte = this.m.grade(op.nu || 24, op.nv || 18, (u, v, r) => r.set(...P[f](u, v)).applyMatrix4(M), { tipo: 'pano', ...op, mat: (u, v) => mat(f, u, v), parte });
  }
  // carimbo de olho no ponto (x, y, z) da peça M, virado para n; lado +1 = esquerda dele
  olho(M, p, n, tipo, lado) { this.olhos.push({ p: V(...p).applyMatrix4(M), n: V(...n).transformDirection(M), tipo, lado }); }
  par(M, [x, y, z], [nx, ny, nz], tipo) { for (const s of [1, -1]) this.olho(M, [s * x, y, z], [s * nx, ny, nz], tipo, s); }
}
// queda de lado: roda em volta do chão e apoia o corpo, que tem `meia` de largura
export const tomba = (a, meia, y = 0) => mt(Math.sin(a) * meia * 0.7, Math.abs(Math.sin(a)) * meia + y, 0, 0, 0, a);
