// Costa dos Coqueiros, a saída leste: areia clara, dunas, lagoa, coqueiral e mar com espuma.
import P, { marX } from './planta.js';
import { montarMapa } from '../comum/mapa.js';
import { folhudas } from '../comum/plantas.js';

const VERDE = ['#6f9160', '#b9c983'];
const pecas = (A) => {
  const { C, lin, mist, forma, caixa, galho, bloco, bola, bolinha, pedras, matriz, degrade, pedraCor } = A, F = folhudas(A), palma = VERDE.map(lin), rest = [lin('#7f9b72'), lin('#bccb98')], MAR = [lin('#a39c94'), lin('#6f7274')];
  return {
    coqueiro(q, y, id, longe) { F.coqueiro(id, q, y, palma, { longe }); },
    restinga(q, y, id) { const c = degrade(rest); for (let k = 0; k < 4; k++) { const t = 0.3 + 0.12 * ((q.v * (k + 3) * 7) % 1); forma(id, k ? bolinha : bola, matriz(q.x + Math.sin(q.r + k * 2.1) * (k ? 0.42 : 0), y + t * 0.5, q.z + Math.cos(q.r + k * 2.1) * (k ? 0.42 : 0), k, t * 1.25, t, t * 1.25), c); } F.coroa(id, q.x, y + 0.2, q.z, q.r, 5, 0.75, rest, 2, true); },
    rochedo(q, y, id) { for (let k = 0; k < 5; k++) { const a = q.r + k * 1.7, d = k ? 0.8 : 0, h = k ? 0.7 + 0.3 * k : 2.1 + q.v; forma(id, pedras[k & 3], matriz(q.x + Math.sin(a) * d, y + h * 0.3, q.z + Math.cos(a) * d, a, k ? 0.75 : 1.05, h, k ? 0.7 : 0.95), (i, j) => (j < -0.25 ? lin('#6f7d6a') : mist(MAR[1], MAR[0], Math.min(1, 0.45 + j)))); } },
    concha(q, y, id) { const e = q.v < 0.5; for (let k = 0; k < (e ? 5 : 3); k++) { const a = q.r + k * (e ? 1.2566 : 2.1), d = e ? 0.13 : 0.24; forma(id, bolinha, matriz(q.x + Math.sin(a) * d, y + 0.03, q.z + Math.cos(a) * d, a, e ? 0.06 : 0.09, 0.05, e ? 0.14 : 0.1), e ? lin('#d98f72') : lin(k % 2 ? '#efe2cf' : '#dfb9ae')); } },
    jangada(q, y, id) { // tábuas, mastro e vela triangular, puxada para a areia
      const s = Math.sin(0.5), c = Math.cos(0.5), em = (a, b) => [q.x + a * c + b * s, q.z - a * s + b * c];
      for (let k = 0; k < 6; k++) { const [a, b] = em(-0.75 + k * 0.3, 0); galho(id, [a - s * 1.7, y + 0.2, b - c * 1.7], [a + s * 1.7, y + 0.32, b + c * 1.7], 0.17, mist(C.tabuaE, C.tabua, k % 2)); }
      for (const d of [-1, 0.8]) { const [a, b] = em(0, d); caixa(id, a, y + 0.38, b, 1.9, 0.1, 0.2, C.tabuaE, 0.5); }
      const [m, n] = em(0, 0.5); galho(id, [m, y + 0.3, n], [m, y + 3.3, n], 0.07, C.casca);
      const v = new A.THREE.BufferGeometry(); v.setAttribute('position', new A.THREE.Float32BufferAttribute([0, 0, 0, 1.7, 0.15, 0.5, 0, 2.7, 0, 0.75, 1.2, 0.55], 3)); v.setAttribute('normal', new A.THREE.Float32BufferAttribute([0, 0.6, 0.8, 0, 0.6, 0.8, 0, 0.6, 0.8, 0, 0.6, 0.8], 3)); v.setIndex([0, 1, 3, 1, 2, 3, 0, 3, 2]);
      forma(id, v, matriz(m, y + 0.55, n, 0.1), (a, h) => (h > 1 && h < 1.5 ? lin('#c98270') : lin('#e9dfca')));
    },
  };
};
function enfeites({ P, C, lin, forma, caixa, galho, bolinha, matriz, pedras, mist, rnd }) {
  const t = P.PONTES[0], x = t.x + t.r - 0.6, y = 0.34; // ponta do trapiche: caixotes, cesto e lampião
  galho('baixo:cais', [x, y, t.z - 1], [x, y + 2.1, t.z - 1], 0.08, C.tabuaE); caixa('baixo:cais', x - 0.25, y + 1.9, t.z - 1, 0.7, 0.07, 0.07, C.tabuaE); caixa('baixo:cais', x - 0.5, y + 1.55, t.z - 1, 0.22, 0.3, 0.22, [1.3, 1.1, 0.7]);
  for (let k = 0; k < 16; k++) { // pedras no mar
    const z = 4 + rnd() * 76, a = P.fora, d = 3 + rnd() * 9, px = marX(z) + d, s = 0.5 + rnd() * 0.9; if (Math.abs(z - t.z) < 5) continue;
    forma('baixo:mar', pedras[k & 3], matriz(px, P.AGUA + 0.05, z, k, s, s * 0.9, s), (i, j) => (j < 0.05 ? lin('#7e8c78') : mist(lin('#6f7274'), lin('#a39c94'), 0.5 + j * 0.6)));
  }
}
function plantio({ rnd, planto, matriz, P, FLORES }) {
  for (let i = 0; i < 260; i++) { const a = rnd() * 6.283, d = 0.85 + rnd() * 0.3, x = 32 + Math.sin(a) * 8.5 * d, z = 20 + Math.cos(a) * 4.2 * d, q = P.naAgua(x, z); if (q > -0.3 && q < 0.8) planto('capim', matriz(x, P.AGUA - 0.1, z, rnd() * 6, 0.6, 0.9 + rnd() * 0.6, 0.6), [0.24, 0.34, 0.16], x, z); else if (q < -1 && i % 2) { const t = 0.2 + rnd() * 0.2; planto('folha', matriz(x, P.AGUA + 0.03, z, a, t, 1, t), [0.33, 0.45, 0.24], x, z); } }
}
export const criarCosta = async (THREE) => montarMapa(THREE, P, {
  semente: 17, pecas, enfeites, plantio, baixas: ['concha', 'restinga'], flores: ['#e6b9c4', '#efe7d8', '#e9c96f', '#b7a2cc', '#efe7d8'],
  folhas: { cajueiro: [['#6d8b5b', '#b4c48a'], ['#7c935c', '#c3c98c']] }, estilos: { cajueiro: { h: 1.2, r: 1.25, n: 5, e: 0.55 } },
  chao: { barro: [0.80, 0.68, 0.49], margem: [0.80, 0.69, 0.51], trilha: [0.70, 0.56, 0.38] }, luz: { sol: 0xfff3dc },
  agua: { escura: [0.20, 0.44, 0.47], clara: [0.38, 0.62, 0.62], fundo: [0.42, 0.66, 0.86], opaca: 0.8, corre: 0.02,
    glsl: `{ // espuma: duas línguas que vão e vêm na areia
      float beira = 1.6 - 3.0 * texture2D(tMapa, (vMar + 24.0) / 128.0).b, vai = sin(uTempo * 0.7 + vMar.y * 0.16) * 0.4, renda = 0.5 + 0.22 * sin(vMar.y * 1.3 + uTempo * 0.3) + 0.16 * sin(vMar.y * 3.1 - vMar.x * 1.7 - uTempo * 0.5) + 0.5 * (texture2D(map, vMar / 9.0, 2.5).r - 0.6);
      float mar = smoothstep(44.0, 50.0, vMar.x) * smoothstep(-1.38, -1.2, beira), linha = beira + vai + (renda - 0.5) * 0.8;
      float e = smoothstep(0.42, 0.08, abs(linha + 0.3)) + 0.5 * smoothstep(0.22, 0.04, abs(linha + 1.05 + 0.2 * sin(uTempo * 0.4 + vMar.y * 0.4)));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.84, 0.82), clamp(e, 0.0, 1.0) * 0.8 * mar); diffuseColor.a = max(diffuseColor.a, e * mar * 0.9); }` },
  glslChao: `{ // areia ondulada pelo vento
        float onda = sin((vChao.y + vChao.x * 0.35) * 5.0 + gr2.a * 7.0); cor *= 1.0 + 0.035 * onda * seco * (1.0 - smoothstep(0.2, 0.35, mk.b)); }`,
});
