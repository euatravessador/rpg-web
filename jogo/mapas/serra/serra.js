// Serra dos Pinhões, a saída norte: araucárias, campo de altitude florido, pedras altas, lago azul e névoa leve ao longe.
import P, { LAGO } from './planta.js';
import { montarMapa } from '../comum/mapa.js';

const pecas = (A) => {
  const saia = new A.THREE.ConeGeometry(1, 1, 7, 1, true).toNonIndexed(); saia.computeVertexNormals();
  const { C, lin, mist, forma, galho, bola, bolinha, pedras, matriz, bloco } = A, ESC = lin('#47704f'), CLA = lin('#93b57c'), PONTA = lin('#b4cb92'), MUSGO = lin('#9db27c'), PED = [lin('#868a80'), lin('#bdbcae')];
  const copa = (a, b) => (b > 0.62 ? PONTA : mist(ESC, CLA, Math.min(1, Math.max(0, 0.45 + b * 0.6))));
  const rocha = (a, b) => (b > 0.66 ? MUSGO : mist(PED[0], PED[1], Math.min(1, Math.max(0, 0.4 + b))));
  return {
    araucaria(q, y, id, longe) { longe ||= q.fundo; // tronco reto e taça de galhos virados para cima, com tufos nas pontas
      const h = 3.7 + q.v * 1.3; galho(id, [q.x, y - 0.15, q.z], [q.x, y + h, q.z], 0.2, (a, b) => mist(C.casca, C.cascaC, 0.5 + 0.5 * Math.sin(b * 34)));
      for (const [d, r, n, t] of longe ? [[0.75, 1.25, 6, 0.5], [0.1, 0.8, 4, 0.5]] : [[1.35, 0.95, 4, 0.36], [0.75, 1.45, 7, 0.46], [0.1, 1.05, 5, 0.44]]) for (let k = 0; k < n; k++) {
        const a = q.r + (k / n) * 6.283 + d, p = [q.x + Math.sin(a) * r, y + h - d + 0.42, q.z + Math.cos(a) * r];
        if (!longe) galho(id, [q.x, y + h - d - 0.1, q.z], p, 0.055, C.casca, true);
        if (longe) { forma(id, bolinha, matriz(...p, a, t * 0.95, t * 0.5, t * 1.4), copa); continue; }
        for (let i = 0; i < 3; i++) { const s = 0.5 + i * 0.27, b = a + (i - 1) * 0.16 * (k % 2 ? 1 : -1), w = t * (0.5 + i * 0.17); forma(id, bolinha, matriz(q.x + Math.sin(b) * r * s, y + h - d + 0.05 + i * 0.2, q.z + Math.cos(b) * r * s, b, w, w * 0.62, w * 1.1), copa, i === 0); }
      }
      forma(id, longe ? bolinha : bola, matriz(q.x, y + h + 0.4, q.z, 0, 0.55, 0.32, 0.55), copa);
    },
    pinheirinho(q, y, id) { const h = 0.9 + q.v * 0.7; galho(id, [q.x, y - 0.1, q.z], [q.x, y + 0.5, q.z], 0.1, C.casca); for (let k = 0; k < 4; k++) { const t = k / 4, r = 0.62 * (1 - t * 0.75) * (0.8 + h * 0.25); forma(id, saia, matriz(q.x, y + 0.6 + t * h, q.z, q.r + k, r, 0.62, r), (a, b) => mist(ESC, PONTA, b > 0 ? 0.25 : 0.95)); } },
    penedo(q, y, id) { forma(id, pedras[1], matriz(q.x, y + 0.3, q.z, q.r, 0.75, 0.85 + q.v * 0.4, 0.7), rocha); forma(id, pedras[2], matriz(q.x + Math.sin(q.r) * 0.7, y + 0.1, q.z + Math.cos(q.r) * 0.7, q.r, 0.4), rocha); },
    penha(q, y, id) { for (let k = 0; k < 6; k++) { const a = q.r + k * 1.35, d = k ? 0.95 : 0, h = k ? 1.1 + 0.42 * k : 4.4 + q.v; forma(id, pedras[k & 3], matriz(q.x + Math.sin(a) * d, y + h * 0.3, q.z + Math.cos(a) * d, a, k ? 0.72 : 0.95, h, k ? 0.7 : 0.9), rocha); } },
    pinhao(q, y, id) { for (let k = 0; k < 4; k++) forma(id, bolinha, matriz(q.x + Math.sin(q.r + k * 1.6) * 0.2, y + 0.05, q.z + Math.cos(q.r + k * 1.6) * 0.2, k, 0.06, 0.05, 0.12), C.barroE); },
  };
};
function plantio({ rnd, planto, matriz, P, FLORES }) { // taboa e aguapé no lago, casa dos sapos
  for (let i = 0; i < 420; i++) {
    const a = rnd() * 6.283, d = 0.66 + rnd() * 0.5, x = LAGO.x + Math.sin(a) * LAGO.rx * d, z = LAGO.z + Math.cos(a) * LAGO.rz * d, q = P.naAgua(x, z);
    if (q > -0.3 && q < 0.75 && P.ruido(x / 3, z / 3) > 0.42) planto('capim', matriz(x, P.AGUA - 0.1, z, rnd() * 6, 0.6, 1 + rnd() * 0.6, 0.6), [0.2, 0.31, 0.14], x, z);
    else if (q < -0.9 && q > -3 && P.ruido(x / 4, z / 4) > 0.5) { const t = 0.2 + rnd() * 0.24; planto('folha', matriz(x, P.AGUA + 0.03, z, a, t, 1, t), [0.33, 0.45, 0.24], x, z); if (i % 5 === 0) planto('flor', matriz(x, P.AGUA - 0.08, z, 0, 0.9, 0.2, 0.9), FLORES[0], x, z); }
  }
}
function extras({ THREE, tempo, grupo, P }) { // névoa leve ao longe: um pano só, que acompanha o relevo e só aparece perto das bordas do mapa
  const n = 28, L = P.TAM + 48, g = new THREE.PlaneGeometry(L, L, n, n).rotateX(-Math.PI / 2).translate(40, 0, 40), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, Math.max(0, P.relevo(p.getX(i), p.getZ(i))) + 0.75);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: tempo },
    vertexShader: 'varying vec2 v; void main() { v = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 v; uniform float t; float h(vec2 p) { return fract(sin(dot(p, vec2(12.7, 31.1))) * 4375.5); }
      float r(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main() { vec2 q = v + vec2(t * 0.35, t * 0.12); float k = r(q / 11.0) * 0.6 + r(q / 4.6 - t * 0.03) * 0.4;
        gl_FragColor = vec4(0.86, 0.91, 0.91, smoothstep(0.3, 0.8, k) * 0.5 * smoothstep(33.0, 46.0, max(abs(v.x - 40.0), 42.0 - v.y)));
        #include <colorspace_fragment>
      }` }));
  m.name = 'neblina'; m.renderOrder = 1.2; grupo.add(m);
}
export const criarSerra = async (THREE) => montarMapa(THREE, P, {
  semente: 53, sombraPe: 1.7, pecas, plantio, extras, baixas: ['pinhao'], flores: ['#e3a9bd', '#f0ead9', '#b3a3d4', '#ecd07c', '#a9bce0'],
  chao: { trilha: [0.56, 0.45, 0.33], margem: [0.58, 0.55, 0.43] }, agua: { escura: [0.17, 0.36, 0.50], clara: [0.38, 0.58, 0.70], corre: 0.01 },
});
