// Malha solta de um quadro: tudo é grade de pontos com material por quadradinho.
import * as THREE from 'three';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const TAU = Math.PI * 2;
export const lerp = (a, b, t) => a + (b - a) * t;
export const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// interpola uma tabela [[x, a, b...], ...]
export function tabela(t, x) {
  if (x <= t[0][0]) return t[0].slice(1);
  for (let i = 1; i < t.length; i++) if (x <= t[i][0]) { const k = suave(t[i - 1][0], t[i][0], x); return t[i].slice(1).map((v, j) => lerp(t[i - 1][j + 1], v, k)); }
  return t.at(-1).slice(1);
}

export class Malha {
  constructor() { this.pos = []; this.nor = []; this.uv = []; this.info = []; this.n = 0; this.partes = 0; }
  // f(u, v, alvo) dá o ponto; mat é o nome do material ou (u, v) => nome (null = buraco)
  grade(nu, nv, f, { mat, tipo = 'pano', semente = 0, tom = 0, parte } = {}) {
    parte ??= ++this.partes;
    const P = [], N = [], p = V(), a = V(), b = V(), w = nv + 1;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { f(i / nu, j / nv, p); P.push(p.clone()); }
    const fecha = P[Math.floor(nv / 2)].distanceTo(P[nu * w + Math.floor(nv / 2)]) < 1e-3;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const i0 = i > 0 ? i - 1 : fecha ? nu - 1 : 0, i1 = i < nu ? i + 1 : fecha ? 1 : nu;
      a.subVectors(P[i1 * w + j], P[i0 * w + j]); b.subVectors(P[i * w + Math.min(nv, j + 1)], P[i * w + Math.max(0, j - 1)]);
      const n = V().crossVectors(b, a); if (n.lengthSq() < 1e-9) { const q = j ? j - 1 : 1; a.subVectors(P[i1 * w + q], P[i0 * w + q]); n.crossVectors(b, a); } // ponta fechada: usa o anel vizinho
      if (Number.isNaN(n.x)) throw new Error(`ponto inválido em ${typeof mat === 'function' ? mat(0.5, 0.5) : mat} (${tipo})`);
      N.push(n.normalize());
    }
    const T = { pano: 0, pele: 1, cabelo: 2, metal: 3, couro: 4, dobra: 5, manga: 6 }[tipo];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const m = typeof mat === 'function' ? mat((i + 0.5) / nu, (j + 0.5) / nv) : mat; if (!m) continue;
      for (const [x, y] of [[i, j], [i, j + 1], [i + 1, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]) {
        const k = x * w + y; this.pos.push(P[k].x, P[k].y, P[k].z); this.nor.push(N[k].x, N[k].y, N[k].z);
        this.uv.push(x / nu, y / nv, tom, semente); this.info.push(this.id(m), T, parte);
      }
    }
    return parte;
  }
  geometria() {
    const g = new THREE.BufferGeometry(), at = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
    at('position', this.pos, 3); at('normal', this.nor, 3); at('duv', this.uv, 4); at('info', this.info, 3); return g;
  }
}
