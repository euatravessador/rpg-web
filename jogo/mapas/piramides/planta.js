// Planta das Pirâmides Soterradas (saída da esquerda de Miragem): entra-se pelo leste. O mapa são três patamares, cada um mais alto:
// o caminho corta para o norte, sobe, desce o segundo patamar inteiro, sobe de novo e acaba no canto do chefe. O comum está em ../comum/planta.js.
import { criarPlanta, ruido } from '../comum/planta.js';
import { cor, murinhos } from '../comum/areia.js';

const PEDRA = ['#b3925f', '#6f573c'], TOPO = '#cba96c';
const pir = (x, z, s, h, r, o = {}) => ({ t: 'piramide', x, z, s, h, r, fecho: s * 0.6, ...o });
export default criarPlanta({
  id: 'piramides', nome: 'Pirâmides Soterradas', cidade: 'miragem', lado: 'leste', muro: 2.5, muroL: 48, VOLTA: { x: 4, z: 46 }, semente: 6464, naAgua: () => 99, beira: 3.4, borda: 0.9, mata: 0.16,
  base: { tom: cor('#c9ac79'), terra: 0.05, capim: [0.08, 0.3] }, arvores: ['penedo', 'cubos'], miudos: ['seixal', 'cubos', 'seixal', 'caveirinha'], arvoredo: [0.06, 0.02],
  ZONAS: [
    { id: 'baixo', nome: 'Areal da Chegada', x: 66, z: 44, rx: 13, rz: 36, tom: cor('#d0b688'), terra: 0.06, capim: [0.14, 0.32], flor: 2, arvores: ['penedo', 'cacto'], marcos: [['cubos', 8, 0], ['cacto', 3, 0.4], ['galhada', 2, 0.4]] },
    { id: 'meio', nome: 'Patamar das Pontas', x: 38, z: 34, rx: 15, rz: 36, tom: cor('#c7aa76'), terra: 0.16, capim: [0.04, 0.3], flor: 2, arvores: ['cubos', 'penedo'], marcos: [['cubos', 12, 0], ['coluna', 4, 0.7, 5], ['deitada', 3, 0]] },
    { id: 'esquecido', nome: 'Canto Esquecido', x: 10, z: 13, rx: 13, rz: 12, tom: cor('#be9e6c'), terra: 0.1, capim: [0.04, 0.3], flor: 2, arvores: ['penedo'], marcos: [['ossada', 2, 1, 4], ['cubos', 4, 0]] },
    { id: 'trono', nome: 'Trono Soterrado', x: 13, z: 56, rx: 14, rz: 24, tom: cor('#a98963'), terra: 0.4, capim: [0, 0.3], flor: 2, arvores: ['penedo', 'cubos'], marcos: [['ossada', 3, 1, 5], ['caveirinha', 6, 0], ['cubos', 6, 0]] },
  ],
  morro: (x, z) => 2.4 * (ruido(x / 10 + 15, z / 10 + 4) - 0.3) + 0.5 * (ruido(x / 4.5, z / 4.5) - 0.5),
  limpo: (x, z) => Math.hypot(x - 13, z - 63) < 9,
  TRILHAS: [
    { l: 3, p: [[104, 40.5], [80, 40.5], [70, 40.5], [64, 35], [63.5, 25], [61, 17.5], [52, 16]] },
    { l: 2.6, p: [[53, 16], [43, 17], [36.5, 24], [38, 34], [46, 42], [46, 52], [40, 61], [30, 64]] },
    { l: 2.6, p: [[32, 64], [22, 64], [17, 63]] },
    { l: 2, p: [[38, 18], [26, 14], [14, 15]] },
    { l: 2, p: [[64, 33], [68, 50], [63, 64]] },
  ],
  ALTOS: [
    { nome: 'Patamar do Trono', p: [[-26, 28], [6, 29], [16, 27.5], [23, 33], [22, 44], [25, 54], [24.5, 68], [27, 80], [25, 106], [-26, 106]], base: 2, h: 4.2, semente: 6.1, musgo: TOPO, cor: PEDRA, SUBIDA: { em: [25, 64], rumo: 1.5708, l: 2.6, comp: 6, tipo: 'escada' }, covas: [[9, 37], [17, 47], [19, 75]] },
    { nome: 'Patamar das Pontas', p: [[-26, -26], [53, -26], [51.5, 4], [54, 14], [52, 24], [55.5, 34], [53, 46], [56, 58], [52, 70], [54, 106], [-26, 106]], h: 2, semente: 3.3, musgo: TOPO, cor: PEDRA, SUBIDA: { em: [54, 16], rumo: 1.5708, l: 2.8, comp: 5.4, tipo: 'escada' }, covas: [[42, 26]] },
  ],
  GRANDES: [
    pir(44, 73, 8, 5.4, 0.3, { rz: 0.1 }), pir(30.5, 47, 8.5, 5.6, 0.12, { boca: true }), pir(29, 25, 5.4, 3.8, 0.6, { rx: 0.1 }), pir(45.5, 7.5, 5, 3.2, 0.25, { rz: -0.12 }), pir(68, 23, 5.6, 3.8, 0.35, { rz: -0.1 }), pir(71, 60, 7.6, 5.2, -0.2, {}), pir(59, 73, 4, 2.6, 0.7, { rz: 0.15 }), pir(9, 8.5, 5, 3.4, -0.3, { faltam: 0.5 }), pir(11, 53.5, 10, 7.6, 0, { boca: true, some: 0.9 }),
    { t: 'obeliscoPartido', x: 58.5, z: 47, r: -0.25, fecho: 1.6 }, { t: 'obelisco', x: 57, z: 21.5, h: 3.8, torto: 0.08, fecho: 1.2 }, { t: 'obelisco', x: 21, z: 59.5, h: 4.4, torto: -0.1, quebrado: true, fecho: 1.2 }, { t: 'obelisco', x: 21, z: 69, h: 4.8, torto: 0.05, fecho: 1.2 }, { t: 'boca', x: 38, z: 7.5, fecho: 2.8 }, { t: 'boca', x: 62.5, z: 7, r: 0.1, fecho: 2.8 }, { t: 'cabecona', x: 5.5, z: 72, r: 0.7, e: 1.2, fecho: 3.1 }, { t: 'cubos', x: 6, z: 62, v: 0.95, fecho: 1 },
    { t: 'poco', x: 61.5, z: 42.5, r: 0.5, fecho: 1.5 }, ...murinhos([[77.5, 43, 71, 43], [77.5, 38, 76, 38], [70, 44, 70, 47.5]]), { t: 'casa', x: 74.5, z: 48, w: 4.6, d: 3.8, h: 2.8, fecho: 2.9 },
  ],
  CHEFE: { especie: 'carrega-piramide', chefe: true, x: 13, z: 63, raio: 3 },
  ESPECIES: [['chacal-enfaixado', 3], ['camelo-caveira', 11], ['crocodilo-de-areia', 9]],
  pontos: () => [{ nome: 'Trono Soterrado', x: 15, z: 64 }, { nome: 'Canto Esquecido', x: 14, z: 15 }],
});
