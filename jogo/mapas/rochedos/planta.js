// Planta dos Rochedos do Vento (saída da direita de Miragem): entra-se pelo oeste e dá-se de cara com a Mesa do Vento, que obriga a escolher um lado.
// O alto da Mesa só se alcança por trás. O comum está em ../comum/planta.js.
import { criarPlanta, ruido } from '../comum/planta.js';
import { cor, murinhos } from '../comum/areia.js';

const PEDRA = ['#c98f66', '#83503a'], CLARA = ['#d9a879', '#96634a'], TOPO = '#d9ae7e';
export default criarPlanta({
  id: 'rochedos', nome: 'Rochedos do Vento', cidade: 'miragem', lado: 'oeste', muro: 2.5, muroL: 48, VOLTA: { x: 75, z: 37 }, semente: 4242, naAgua: () => 99, beira: 3.4, borda: 1.1, mata: 0.1,
  base: { tom: cor('#d0a57a'), terra: 0.05, capim: [0.14, 0.34] }, arvores: ['penedo', 'penedo', 'agulha'], miudos: ['seixal', 'arbusto', 'seixal', 'agave'], arvoredo: [0.12, 0.03],
  ZONAS: [
    { id: 'pouso', nome: 'Pouso dos Viajantes', x: 9, z: 40, rx: 12, rz: 15, tom: cor('#d4b187'), terra: 0.12, capim: [0.2, 0.34], flor: 2, arvores: ['penedo', 'cacto'], marcos: [['vasos', 2, 0], ['cacto', 4, 0.4]] },
    { id: 'arcos', nome: 'Passagem dos Arcos', x: 42, z: 14, rx: 26, rz: 11, tom: cor('#d9ae7f'), terra: 0.08, capim: [0.1, 0.32], flor: 2, arvores: ['penedo', 'cacto'], marcos: [['agulha', 3, 1, 5], ['cacto', 5, 0.4]] },
    { id: 'locas', nome: 'Locas de Areia', x: 38, z: 66, rx: 28, rz: 11, tom: cor('#cb9d6e'), terra: 0, capim: [0.12, 0.3], flor: 2, arvores: ['penedo'], marcos: [['loca', 6, 1.7, 6], ['galhada', 3, 0.4]] },
    { id: 'agulhas', nome: 'Bosque de Agulhas', x: 69, z: 44, rx: 11, rz: 26, tom: cor('#c59369'), terra: 0.3, capim: [0.08, 0.3], flor: 2, arvores: ['agulha', 'penedo'], marcos: [['agulha', 7, 1, 4.8]] },
  ],
  morro: (x, z) => 2.6 * (ruido(x / 11 + 13, z / 11 + 2) - 0.3) + 0.6 * (ruido(x / 4.5, z / 4.5) - 0.5),
  TRILHAS: [
    { l: 3, p: [[-24, 40.5], [0, 40.5], [12, 40.5], [18, 39]] },
    { l: 2.6, p: [[18, 39], [21, 31], [23, 21], [31, 14.5], [42, 13], [52, 16], [62, 13], [73, 14]] }, // por cima, embaixo dos arcos
    { l: 2.6, p: [[18, 39], [20, 50], [27, 60], [39, 64], [52, 62], [60, 53], [63.5, 44], [62, 37.5], [52, 36.5]] }, // por baixo, até a rampa de trás da Mesa
    { l: 2, p: [[39, 64], [40, 72], [30, 75]] },
  ],
  ALTOS: [
    { nome: 'Mesa do Vento', p: [[27, 27], [36, 22], [47, 23.5], [54, 29], [55, 39], [53, 49], [45, 54], [35, 53], [28, 47], [25.5, 37]], h: 4.2, semente: 1.2, musgo: TOPO, cor: PEDRA, SUBIDA: { em: [55, 37], rumo: 1.5708, l: 2.4, comp: 7.8, tipo: 'rampa' }, covas: [[34, 33], [44, 45]] },
    { p: [[8, 8], [17, 4], [22, 9], [17, 16], [11, 25], [5, 26], [5, 15]], h: 5, semente: 3.1, musgo: TOPO, cor: CLARA },
    { p: [[57, 21.5], [66, 20.5], [70, 25], [66, 30], [59, 30]], h: 5.4, semente: 5.3, musgo: TOPO, cor: CLARA },
    { p: [[6, 58], [13, 54], [18, 60], [20, 69], [14, 74], [6, 72]], h: 4.4, semente: 7.7, musgo: TOPO, cor: PEDRA },
    { p: [[52, 71], [62, 67], [71, 69], [73, 75], [62, 77], [53, 76]], h: 3.6, semente: 8.4, musgo: TOPO, cor: CLARA },
    { p: [[34, 2], [44, 3.5], [55, 2], [66, 3.5], [66, -6], [34, -6]], h: 6, semente: 2.6, musgo: TOPO, cor: PEDRA },
  ],
  GRANDES: [
    { t: 'arco', x: 31, z: 14.6, r: 1.25, s: 4.2, h: 4.8, fecho: 0 }, { t: 'arco', x: 57, z: 14.6, r: 1.75, s: 4, h: 4.4, fecho: 0 }, { t: 'arco', x: 59.6, z: 54.5, r: -0.72, s: 4.2, h: 5, fecho: 0 },
    { t: 'tenda', x: 12, z: 35, r: 0.25, v: 0.2, fecho: 1.9 }, { t: 'poco', x: 13.5, z: 45.2, r: 0.5, fecho: 1.5 }, { t: 'casa', x: 6, z: 48.5, w: 4.4, d: 3.8, h: 2.8, fecho: 2.8 }, ...murinhos([[2, 43, 9, 43], [1.5, 38, 4, 38], [9.5, 44, 9.5, 48]]),
  ],
  antes({ fecha }) { for (const [x, z, r, s] of [[31, 14.6, 1.25, 4.2], [57, 14.6, 1.75, 4], [59.6, 54.5, -0.72, 4.2]]) for (const l of [-1, 1]) fecha(x + l * s * Math.cos(r), z - l * s * Math.sin(r), 1.5); }, // só os pés dos arcos fecham
  ESPECIES: [['escorpiao-ambar', 3], ['abutre-careca', 10], ['lagarto-espinhoso', 8], ['hiena-risonha', 5]],
  pontos: () => [{ nome: 'Fim dos Arcos', x: 71, z: 14 }, { nome: 'Atrás da Mesa', x: 63, z: 43 }],
});
