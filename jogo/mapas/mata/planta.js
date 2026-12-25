// Planta da Mata Fechada (saída oeste): entra-se pelo leste; trilhas entre paredes de árvore, clareiras, cachoeira e a toca do chefe.
import { criarPlanta, faixa, ruido, s01 } from '../comum/planta.js';

export const POCO = { x: 23, z: 10.5, r: 4.6 }, TOCA = { x: 13, z: 66, r: 8.2 }; // poço da cachoeira e clareira do chefe
const rio = faixa([[23, 11], [23, 18], [26, 27], [31, 36], [33, 46], [34, 56], [41, 66], [47, 80], [50, 104]], 3.2);
const naAgua = (x, z) => Math.min(rio.d(x, z), Math.hypot((x - POCO.x) * 0.8, z - POCO.z) - POCO.r) + (ruido(x / 2.3, z / 2.3) - 0.5) * 0.7;
export const paredao = (x, z, folga = 0) => z > -1 && z < 6.2 + folga + 1.2 * Math.sin(x / 2.3) && x > 6 - folga && x < 41 + folga; // rocha de onde a água cai
const naToca = (x, z) => Math.hypot(x - TOCA.x, z - TOCA.z);
const entrada = (x, z) => x > TOCA.x + 2 && Math.abs(z - 63.5) < 2.2;

export default criarPlanta({
  id: 'mata', nome: 'Mata Fechada', lado: 'leste', muro: 2.5, muroL: 48, VOLTA: { x: 4, z: 46 }, semente: 9311, naAgua, fechado: paredao, mata: 0.22, borda: 0.8,
  base: { tom: [0.52, 0.72, 0.5], terra: 0.2, capim: [0.8, 0.42] }, arvores: ['gigante', 'arvore', 'gigante', 'feto'], miudos: ['samambaia', 'cogumelo', 'samambaia', 'pedrinha'], arvoredo: [0.42, 0.1],
  limpo: (x, z) => naToca(x, z) < TOCA.r || (entrada(x, z) && naToca(x, z) < 15),
  ZONAS: [
    { id: 'clareira', nome: 'Clareiras do Capim', x: 63, z: 38, rx: 16, rz: 24, tom: [0.6, 0.8, 0.5], terra: 0.08, capim: [1.5, 0.66], flor: 0.6, arvores: ['copada', 'esguia', 'gigante', 'feto'], marcos: [['florido', 12, 0], ['raiz', 8, 1], ['tronco', 5, 1.2]] },
    { id: 'teias', nome: 'Mata das Teias', x: 41, z: 26, rx: 14, rz: 22, tom: [0.46, 0.66, 0.52], terra: 0.26, capim: [0.7, 0.4], arvores: ['gigante', 'esguia', 'feto'], marcos: [['cogumelao', 9, 0.6], ['teia', 7, 1.1], ['raiz', 5, 1]] },
    { id: 'poco', nome: 'Cachoeira', x: 18, z: 22, rx: 14, rz: 15, tom: [0.5, 0.78, 0.62], terra: 0.05, capim: [1.1, 0.5], flor: 0.64, arvores: ['feto', 'gigante'], marcos: [['feto', 12, 0.4, 2.2, 6], ['pedramusgo', 7, 1]] },
    { id: 'velha', nome: 'Mata Velha', x: 52, z: 66, rx: 24, rz: 13, tom: [0.44, 0.62, 0.42], terra: 0.24, capim: [0.7, 0.44], arvores: ['gigante', 'esguia', 'copada'], marcos: [['raiz', 7, 1], ['cogumelao', 6, 0.6], ['tronco', 4, 1.2]] },
    { id: 'toca', nome: 'Toca do Mapinguari', x: 13, z: 65, rx: 11, rz: 11, tom: [0.52, 0.58, 0.4], terra: 0.75, capim: [0.35, 0.34], flor: 2, arvores: ['gigante', 'queimada'] },
  ],
  morro: (x, z) => 3.6 * (ruido(x / 11 + 9, z / 11 + 2) - 0.32) + 0.8 * (ruido(x / 4.5, z / 4.5) - 0.5),
  plato: (x, z) => 4.6 * s01((3 - z) / 2.2) * s01((x + 6) / 8) * s01((52 - x) / 8), // o alto do paredão
  PONTES: [{ nome: 'Ponte do Cipó', x: 25.5, z: 25.5, l: 2, r: 4.4, eixo: 'x' }, { nome: 'Ponte Velha', x: 40, z: 65.5, l: 2, r: 4.8, eixo: 'x' }],
  TRILHAS: [ // um caracol: a volta de fora passa pela toca e pela cachoeira e termina no meio, onde se sobe a Pedra do Musgo
    { l: 2.4, p: [[104, 40.5], [80, 40.5], [71, 41.5], [68, 51], [63, 62], [53, 68], [44, 66.5], [36, 64.5], [29.5, 61], [25, 54.5], [17, 51], [10, 43], [8, 33], [11, 24], [19, 25.5], [30, 25.5], [40, 20], [50, 17], [59, 22], [62, 31], [61, 42], [57, 52], [51, 57], [47.4, 54.5], [47, 49], [47, 44]] },
    { l: 1.9, p: [[70, 40.5], [65, 37], [61.5, 35]] },
    { l: 2, p: [[29.5, 61], [27, 63], [22, 63.5]] },
  ],
  ALTOS: [{ nome: 'Pedra do Musgo', x: 47, z: 40, rx: 8, rz: 6.4, h: 3, semente: 0.7, musgo: '#6f8f4c', cor: ['#9a9c8c', '#64685c'], SUBIDA: { a: 0, rumo: 0, l: 2.4, comp: 6.4, tipo: 'troncos' }, covas: [[43, 40], [51, 39]] }],
  bosque: (x, z) => ruido(x / 5.2 + 11, z / 5.2 + 3) + 0.35 * (ruido(x / 2.2, z / 2.2) - 0.5) > 0.435 || Math.abs(naToca(x, z) - TOCA.r - 2) < 2, tampa: 'samambaia',
  antes({ cadaUm, poe }) {
    cadaUm((x, z) => Math.abs(naToca(x, z) - TOCA.r - 1) < 1 && !entrada(x, z)); // a toca só tem uma boca, a leste
    for (const [t, x, z] of [['estaca', 24.5, 60.5], ['estaca', 24.5, 66.5], ['ossada', 29.5, 66.5], ['queimada', 32.5, 60.5], ['queimada', 22.5, 68.5], ['garras', 23.5, 58.5]])
      if (!poe(t, x, z, { fecho: t === 'ossada' ? 1 : 0.45, folga: 0.8, trilha: 0 })) throw new Error('mata: sem lugar para ' + t);
  },
  CHEFE: { especie: 'mapinguari', x: 12, z: 65, raio: 3 },
  ESPECIES: [['calango-de-pedra', 4], ['capim-vivo', 8], ['aranha-cipo', 7], ['onca-musgo', 6]],
  pontos: ({ covas }) => [{ nome: 'Poço da Cachoeira', x: 28, z: 22 }, { nome: 'Boca da Toca', x: 22, z: 63 }, ...[['Clareira do Capim', 1], ['Mata das Teias', 12], ['Mata Velha', 7]].map(([nome, i]) => ({ nome, x: covas[i].x, z: covas[i].z }))],
});
