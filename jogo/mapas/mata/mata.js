// Mata Fechada, a saída oeste: verde-escuro, árvores gigantes de raiz à mostra, cogumelos, teias, cachoeira e a toca do Mapinguari.
import P, { POCO, TOCA } from './planta.js';
import { montarMapa } from '../comum/mapa.js';
import { folhudas } from '../comum/plantas.js';

function garra({ caixa, C }, id, x, y, z, s) { for (const k of [-1, 0, 1]) caixa(id, x + k * s * 0.55, y - s * 1.3, z, s * 0.22, s * (2.6 - Math.abs(k) * 0.5), 0.03, C.osso, 0, 0, 0.22); }
const pecas = (A) => {
  const { THREE, C, lin, mist, forma, caixa, galho, bola, bolinha, cilR, pedras, matriz, degrade } = A, F = folhudas(A), feto = [lin('#3f6b4a'), lin('#8fb377')], MUSGO = lin('#6f8a4f'), chapeus = ['#b9685a', '#c79a5f', '#8d7fa8', '#c98f86'].map(lin);
  const chapeu = (id, x, y, z, h, r, cor) => { galho(id, [x, y - 0.05, z], [x + 0.05, y + h, z], r * 0.3, C.osso); forma(id, r < 0.3 ? bolinha : bola, matriz(x + 0.05, y + h, z, 0, r, r * 0.62, r), (a, b) => (b < -0.2 ? C.palha : b > 0.55 ? mist(cor, [1, 1, 1], 0.22) : cor)); };
  return {
    feto(q, y, id, longe) { F.coqueiro(id, q, y, feto, { h: 1.3 + q.v * 1.1, l: 1.45, pende: 0.3, n: 9, cocos: false, longe: longe || q.fundo }); },
    samambaia(q, y, id) { F.coroa(id, q.x, y + 0.06, q.z, q.r, q.fundo ? 3 : 5, 0.85 + q.v * 0.35, feto, 2.4, true); },
    cogumelo(q, y, id) { for (let k = 0; k < 3; k++) chapeu(id, q.x + Math.sin(q.r + k * 2) * 0.24, y, q.z + Math.cos(q.r + k * 2) * 0.24, 0.13 + 0.07 * k, 0.12 + 0.03 * k, chapeus[Math.floor(q.v * 4)]); },
    cogumelao(q, y, id) { const c = chapeus[Math.floor(q.v * 4)]; chapeu(id, q.x, y, q.z, 1.3 + q.v * 0.5, 0.95, c); chapeu(id, q.x + Math.sin(q.r) * 0.75, y, q.z + Math.cos(q.r) * 0.75, 0.7, 0.5, c); for (let k = 0; k < 6; k++) forma(id, bolinha, matriz(q.x + 0.05 + Math.sin(k * 1.05) * 0.55, y + 1.3 + q.v * 0.5 + 0.44, q.z + Math.cos(k * 1.05) * 0.55, 0, 0.1, 0.06, 0.1), C.osso); },
    raiz(q, y, id) { // raízes velhas em arco, com musgo em cima
      for (let k = 0; k < 4; k++) { const a = q.r + k * 1.6, l = 1.1 + 0.3 * (k % 2), p = [q.x + Math.sin(a) * 0.25, y + 0.95 - k * 0.12, q.z + Math.cos(a) * 0.25], m = [q.x + Math.sin(a) * l * 0.6, y + 0.75 - k * 0.08, q.z + Math.cos(a) * l * 0.6], f = [q.x + Math.sin(a + 0.25) * l, y - 0.1, q.z + Math.cos(a + 0.25) * l]; galho(id, m, p, 0.2, C.casca); galho(id, f, m, 0.17, C.casca); }
      forma(id, bola, matriz(q.x, y + 0.85, q.z, q.r, 0.5, 0.42, 0.5), (a, b) => (b > 0.1 ? MUSGO : C.casca)); F.coroa(id, q.x, y + 1.15, q.z, q.r, 5, 0.5, feto, 2, true);
    },
    tronco(q, y, id) { const c = Math.cos(0.4), s = Math.sin(0.4); forma(id, cilR, matriz(q.x - c * 1.5, y + 0.36, q.z + s * 1.5, 0.4, 0.42, 3, 0.42, 0, -Math.PI / 2), (a, b, e) => (b > 0.98 || b < 0.02 ? C.palha : a < -0.2 ? MUSGO : C.casca)); chapeu(id, q.x + 0.3, y + 0.7, q.z, 0.2, 0.2, chapeus[1]); chapeu(id, q.x - 0.2, y + 0.7, q.z + 0.1, 0.14, 0.15, chapeus[1]); },
    pedramusgo(q, y, id) { for (let k = 0; k < 3; k++) forma(id, pedras[k], matriz(q.x + Math.sin(q.r + k * 2) * 0.55 * (k ? 1 : 0), y + 0.3, q.z + Math.cos(q.r + k * 2) * 0.55 * (k ? 1 : 0), q.r + k, k ? 0.55 : 0.85, k ? 0.7 : 1.4, k ? 0.55 : 0.8), (a, b) => (b > 0.4 ? MUSGO : mist(C.pedraE, C.pedra, 0.4 + b * 0.5))); },
    teia(q, y, id) { // dois troncos com uma teia esticada entre eles
      const w = 1.05, h = 2.3; for (const s of [-1, 1]) { galho(id, [q.x + s * w, y - 0.1, q.z], [q.x + s * w * 0.85, y + h + 0.4, q.z], 0.16, C.casca); galho(id, [q.x + s * w * 0.88, y + h * 0.8, q.z], [q.x + s * (w + 0.5), y + h + 0.5, q.z + 0.2], 0.07, C.casca); }
      const c = [q.x, y + 1.35, q.z], fio = lin('#e6e8e2'), p = (k, r) => [c[0] + Math.cos(k * 0.785) * r * 0.95, c[1] + Math.sin(k * 0.785) * r, c[2]];
      for (let k = 0; k < 8; k++) { galho(id, c, p(k, 0.98), 0.016, fio); for (const r of [0.35, 0.65, 0.92]) galho(id, p(k, r), p(k + 1, r), 0.013, fio); }
    },
    garras(q, y, id) { galho(id, [q.x, y - 0.1, q.z], [q.x + 0.1, y + 2.2, q.z], 0.42, C.casca); for (let k = 0; k < 4; k++) galho(id, [q.x + 0.1, y + 2.1, q.z], [q.x + Math.sin(k * 1.6) * 0.4, y + 2.5 + 0.2 * (k % 2), q.z + Math.cos(k * 1.6) * 0.4], 0.12, C.cascaC); garra(A, id, q.x + 0.06, y + 1.25, q.z + 0.42, 0.36); },
  };
};
function enfeites(A) {
  const { C, P, lin, mist, forma, pedras, matriz, rnd, caveira, galho, bola, ruido } = A, MUSGO = lin('#6c8850');
  for (let k = 0; k < 46; k++) { // paredão da cachoeira, com um vão estreito para a água
    const x = 7 + (k % 23) * 1.5, f = k > 22, h = (f ? 3.6 : 6) + 1.6 * P.ruido(x / 3 + k, 4) - (Math.abs(x - POCO.x) < 1.5 ? 1.2 : 0), z = (f ? 4.9 : 2) + Math.sin(x / 2.3) * 0.8 + (Math.abs(x - POCO.x) < 2 ? -1.6 : 0), w = 1.25 + rnd() * 0.35;
    forma(`alto:paredao${x < 24 ? 0 : 1}`, pedras[k & 3], matriz(x, h * 0.28, z, k * 1.7, w, h * 0.85, w), (a, b) => (b > 0.5 ? MUSGO : mist(lin('#7b7f74'), lin('#aaa797'), Math.max(0, Math.min(1, 0.4 + b)))));
  }
  for (let k = 0; k < 7; k++) { const a = -1.2 + k * 0.4, x = POCO.x + Math.sin(a) * 4.4, z = 8 + Math.cos(a) * 1.2 - 1.6; forma('baixo:poco', pedras[k & 3], matriz(x, -0.25, z, k, 0.6, 0.7, 0.6), (i, b) => (b > 0.3 ? MUSGO : lin('#8b8d82'))); }
  // toca: cama de galhos, ossos e o tronco riscado no fundo
  const { x, z } = TOCA, y = P.relevo(x, z);
  for (let k = 0; k < 26; k++) { const a = k * 0.62, d = 1.7 + (k % 3) * 0.25, b = a + 1.2; galho('baixo:toca', [x - 1 + Math.sin(a) * d, y + 0.12 + (k % 4) * 0.09, z + Math.cos(a) * d], [x - 1 + Math.sin(b) * d, y + 0.16 + (k % 3) * 0.1, z + Math.cos(b) * d], 0.09, k % 2 ? C.casca : C.cascaC); }
  for (const [a, b] of [[3.5, -4], [-4.6, 3.5], [2, 5.2]]) caveira('baixo:toca', x + a, P.relevo(x + a, z + b) + 0.25, z + b, 0.36);
}
function plantio({ rnd, planto, matriz, P, chaoDe, geoCapim, GEO }) {
  GEO.samambaia = geoCapim(7, 0.15, 0.75, 0.75, [1.35, 1.4, 1.2]);
  for (let i = 0; i < 500; i++) { const x = rnd() * 80, z = rnd() * 80; if (P.naAgua(x, z) < 0.8 || P.beiraDaTrilha(x, z) < 0.5 || Math.hypot(x - TOCA.x, z - TOCA.z) < 8) continue; planto('samambaia', matriz(x, chaoDe(x, z), z, rnd() * 6, 0.55, 0.5 + rnd() * 0.25, 0.55), [0.13, 0.24 + rnd() * 0.05, 0.11], x, z); }
}
function extras({ THREE, tempo, grupo, P }) { // véu da cachoeira e a espuma embaixo
  const g = new THREE.PlaneGeometry(3, 1, 6, 15), p = g.attributes.position, y1 = P.AGUA, y0 = 4.95;
  for (let i = 0; i < p.count; i++) { const c = 0.5 - p.getY(i), t = Math.max(0, c - 0.4) / 0.6, u = p.getX(i); /* os primeiros 40% são o córrego em cima do paredão */ p.setXYZ(i, u * (1 + t * 0.35), y0 + (y1 - y0) * t ** 1.5, 3.6 - Math.max(0, 0.4 - c) * 40 + Math.sqrt(t) * 3 + Math.cos(u * 1.6) * 0.25); }
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: tempo },
    vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 v; uniform float t; float s(float x) { return fract(sin(x * 91.7) * 437.5); }
      void main() { float c = v.x * 16.0, i = floor(c), f = smoothstep(0.0, 1.0, fract(c)), k = mix(s(i), s(i + 1.0), f), cai = 0.5 + 0.5 * sin((v.y + t * (0.75 + 0.1 * k)) * 13.0 + k * 40.0);
        float pe = smoothstep(0.22, 0.0, v.y), a = (0.5 + 0.35 * k + 0.2 * cai) * smoothstep(0.0, 0.12, v.x) * smoothstep(1.0, 0.88, v.x);
        gl_FragColor = vec4(mix(vec3(0.42, 0.60, 0.64), vec3(0.86, 0.92, 0.92), clamp(k * 0.5 + cai * 0.4 + pe, 0.0, 1.0)), min(1.0, a + pe * 0.4));
        #include <colorspace_fragment>
      }` }));
  m.position.x = POCO.x; m.name = 'cachoeira'; m.renderOrder = 1; grupo.add(m);
}
export const criarMata = async (THREE) => montarMapa(THREE, P, {
  semente: 31, cela: 15, celaBaixa: 22, copa: { leve: true, tufos: 0, ramos: 9, ramo: 2 }, sombraPe: 2, pecas, enfeites, plantio, extras, marca: garra, baixas: ['samambaia', 'cogumelo', 'tronco'], flores: ['#c9b6d8', '#efe7d8', '#d99aa6', '#c9b6d8', '#e6d38a'],
  folhas: { arvore: [['#40654a', '#83a56c'], ['#4c6f47', '#93ab6b']], gigante: [['#2f5a45', '#6f9a66'], ['#3a6340', '#7fa35f'], ['#2f5650', '#6b9678']], arbusto: [['#44694a', '#83a56c'], ['#4f7048', '#93ab6b']] },
  estilos: { gigante: { h: 2.5, r: 1.45, n: 6, e: 0.7 } },
  chao: { barro: [0.33, 0.27, 0.19], margem: [0.40, 0.38, 0.28], trilha: [0.42, 0.34, 0.24] }, agua: { escura: [0.12, 0.28, 0.29], clara: [0.30, 0.48, 0.46], corre: 0.09 },
  luz: { ceu: 0xe6f1e8, chao: 0xb9c0a6, forca: 2.35, brilho: 1.5 },
  glslChao: `{ // folhas secas no chão e o círculo pisado da toca
        float solta = smoothstep(0.72, 0.8, gr.a * 0.6 + mk.a * 0.5); cor = mix(cor, vec3(0.42, 0.33, 0.18), solta * 0.35);
        float d = length(vChao - vec2(${TOCA.x.toFixed(1)}, ${TOCA.z.toFixed(1)})); cor = mix(cor, barro * 1.15, smoothstep(8.2, 5.0, d + (gr2.a - 0.5) * 3.0) * 0.8); }`,
});
