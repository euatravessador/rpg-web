// Planta do Abismo Branco (saída da esquerda de Alvorada Branca): entra-se pelo leste e dá-se com o precipício. A trilha segue a beira para o norte,
// atravessa no estreito, volta pela beirada do outro lado e cruza o segundo abismo até a arena, no fundo. O comum está em ../comum/planta.js.
import { criarPlanta, faixa, ruido, s01 } from '../comum/planta.js';
import { AVISOS } from '../comum/placas.js';
import { cor } from '../comum/areia.js';
import { restos, parapeitos } from '../comum/gelo.js';

export const ARENA = { x: 20, z: 57, r: 13 };
const g2 = (x, z, a, b, r) => Math.exp(-((Math.hypot(x - a, z - b) / r) ** 2)), grande = faixa([[60, -6], [58, 10], [51, 22], [53, 36], [45, 50], [47, 64], [44, 80], [46, 104]], 12.5), corte = faixa([[51, 23], [38, 26], [24, 25.5], [10, 28], [-24, 26]], 7);
const COR = { musgo: '#b9cbda', cor: ['#98bfda', '#3b648e'] };
export default criarPlanta({
  id: 'abismo', nome: 'Abismo Branco', cidade: 'alvorada', aviso: AVISOS.abismo, lado: 'leste', muro: 2.5, muroL: 48, VOLTA: { x: 4, z: 46 }, semente: 9901, borda: 1.2, beira: 3.4, mata: 0.1, fenda: true, fundo: 0, AGUA: -12,
  naAgua: (x, z) => Math.min(grande.d(x, z) + 3.6 * g2(x, z, 58, 9.5, 5.5), corte.d(x, z) + 1 * g2(x, z, 22, 25.6, 5)) + (ruido(x / 2.1, z / 2.1) - 0.5) * 1.2,
  base: { tom: cor('#a2b9d1'), terra: 0.15, capim: [0, 0.2] }, arvores: ['serac', 'penedo', 'cristal'], miudos: ['seixal', 'seixal', 'monte', 'seixal'], arvoredo: [0.06, 0.02],
  limpo: (x, z) => Math.hypot(x - ARENA.x, z - ARENA.z) < ARENA.r,
  ZONAS: [
    { id: 'beira', nome: 'Beira do Abismo', x: 67, z: 44, rx: 12, rz: 36, tom: cor('#a8bbce'), terra: 0.12, capim: [0, 0.2], arvores: ['penedo', 'serac'], marcos: [['serac', 5, 1, 5], ['monte', 6, 0], ['bandeira', 2, 0.45, 8], ['lanca', 3, 0.4, 6]] },
    { id: 'parapeito', nome: 'Beirada de Trás', x: 26, z: 12, rx: 26, rz: 11, tom: cor('#98b4cf'), terra: 0.4, capim: [0, 0.2], arvores: ['serac', 'cristal'], marcos: [['cristal', 6, 0.7, 4.5], ['serac', 5, 1, 4.5]] },
    { id: 'arena', nome: 'Arena da Boiúna', x: 20, z: 57, rx: 19, rz: 20, tom: cor('#8eadcc'), terra: 0.55, capim: [0, 0.2], arvores: ['cristal', 'serac'], marcos: [['cristal', 5, 0.7, 5]] },
  ],
  morro: (x, z) => (2.2 * (ruido(x / 11 + 53, z / 11 + 12) - 0.3) + 0.4 * ruido(x / 4, z / 4)) * s01((Math.hypot(x - ARENA.x, z - ARENA.z) - ARENA.r) / 5),
  TRILHAS: [
    { l: 2.8, p: [[104, 40.5], [80, 40.5], [70, 40.5], [64, 37], [62, 29], [62.5, 20], [66, 13], [64.5, 9.5], [58, 9.5], [50, 9.5], [43, 13], [38, 19], [30, 19.5], [22, 17], [22, 26], [22, 34], [21, 43]] },
    { l: 2.2, p: [[70, 40.5], [63.5, 47], [57.5, 56], [60, 68], [68, 72]] },
    { l: 2, p: [[43, 13], [34, 8], [20, 8], [9, 14]] },
  ],
  PONTES: [{ nome: 'Ponte do Estreito', x: 58, z: 9.5, l: 2, r: 5.2, eixo: 'x' }, { nome: 'Ponte da Boiúna', x: 22, z: 25.6, l: 2.8, r: 4.8 }],
  ALTOS: [
    { p: [[-10, 33], [8, 33.5], [16.5, 34.5], [17.5, 39], [11, 42], [4, 46], [-10, 48]], h: 4.6, semente: 3.2, ...COR }, { p: [[26.5, 34.5], [34, 33], [38, 36], [36.5, 43], [32.5, 46.5], [27, 41]], h: 4.6, semente: 7.1, ...COR },
    { nome: 'Ombro do Abismo', p: [[66, 54], [73, 52], [76, 58], [74, 65], [67, 65], [64, 60]], h: 2.8, semente: 5.5, ...COR, SUBIDA: { em: [68.5, 53], rumo: 3.14159, l: 2.3, comp: 5.4, tipo: 'escada' }, covas: [[70, 59]] },
  ],
  GRANDES: [...restos([['casa', 75, 47.6], ['lanterna', 65, 43.5], ['lanterna', 68.4, 37], ['lanterna', 25.6, 31.5], ['lanterna', 18.4, 31.5], ['costelao', 31, 66.5, 0.9, { e: 1.7 }], ['costelao', 8.5, 52.5, 2, { e: 1.4 }], ['bandeira', 66.4, 7, 0, { v: 0.2 }], ['lanca', 49.5, 6.4, 0, { n: 3 }], ['escudo', 28, 48.5, 1], ['cristal', 8, 67, 0, { h: 4.2, n: 8, fecho: 1 }], ['cristal', 33.5, 56, 1, { h: 3.6, n: 7, fecho: 1 }], ['cristal', 20, 72.5, 1, { h: 4.4, n: 9, fecho: 1 }], ['iglu', 71.5, 27, 0.2, { modo: 2 }]]), ...parapeitos([[78, 43.5, 71, 43.5], [78, 37.5, 76, 37.5]])],
  CHEFE: { especie: null, chefe: true, x: ARENA.x, z: ARENA.z, raio: 4 },
  ESPECIES: [[null, 23]],
  pontos: () => [{ nome: 'Arena da Boiúna', x: 20, z: 57 }, { nome: 'Beirada de Trás', x: 20, z: 8 }, { nome: 'Fim da Beira', x: 66, z: 71 }],
});
