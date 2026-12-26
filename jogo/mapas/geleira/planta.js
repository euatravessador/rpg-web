// Planta da Geleira Partida (saída da direita de Alvorada Branca): entra-se pelo oeste. Quatro placas de gelo separadas por fendas:
// as trilhas são raios quebrados que só passam de uma placa para outra pelas pontes de gelo. O comum está em ../comum/planta.js.
import { criarPlanta, faixa, ruido, s01 } from '../comum/planta.js';
import { AVISOS } from '../comum/placas.js';
import { cor } from '../comum/areia.js';
import { restos, parapeitos } from '../comum/gelo.js';

const fendas = [faixa([[29, -12], [31, 8], [33.5, 19], [31, 29], [35, 45], [32.5, 56], [36, 70], [33, 104]], 3.4), faixa([[33.5, 19], [44, 22.5], [54, 24.5], [66, 21.5], [80, 25], [104, 22]], 3), faixa([[35, 45], [46, 41.5], [58, 45], [68, 43.5], [80, 47], [104, 45]], 3.2), faixa([[31.5, 29], [22, 24], [13, 25.5]], 1.9), faixa([[68, 44], [71, 54], [69, 62]], 1.9)];
export const LAGO = { x: 52, z: 64, rx: 11.5, rz: 7 };
export default criarPlanta({
  id: 'geleira', nome: 'Geleira Partida', cidade: 'alvorada', aviso: AVISOS.geleira, lado: 'oeste', muro: 2.5, muroL: 48, VOLTA: { x: 75, z: 37 }, semente: 8303, borda: 1, beira: 3.4, mata: 0.12, fenda: true, fundo: 0, AGUA: -8,
  naAgua: (x, z) => Math.min(...fendas.map((f) => f.d(x, z))) + (ruido(x / 1.9, z / 1.9) - 0.5) * 1.1,
  base: { tom: cor('#afc5db'), terra: 0.2, capim: [0, 0.2] }, arvores: ['serac', 'cristal', 'penedo'], miudos: ['seixal', 'monte', 'seixal', 'seixal'], arvoredo: [0.08, 0.03],
  ZONAS: [
    { id: 'margem', nome: 'Placa da Chegada', x: 13, z: 42, rx: 16, rz: 34, tom: cor('#b0c2d5'), terra: 0.12, capim: [0, 0.2], arvores: ['penedo', 'serac'], marcos: [['monte', 9, 0], ['serac', 5, 1, 4.5], ['pegadas', 3, 0, 5]] },
    { id: 'pontas', nome: 'Placa das Pontas', x: 58, z: 9, rx: 25, rz: 11, tom: cor('#9abcdb'), terra: 0.6, capim: [0, 0.2], arvores: ['cristal', 'cristal', 'serac'], marcos: [['cristal', 13, 0.7, 3.6]] },
    { id: 'meio', nome: 'Placa do Meio', x: 57, z: 33, rx: 24, rz: 9, tom: cor('#b2c9de'), terra: 0.34, capim: [0, 0.2], arvores: ['serac', 'cristal'], marcos: [['serac', 7, 1, 4.5], ['cristal', 4, 0.7, 5]] },
    { id: 'lago', nome: 'Lago Dormido', x: 54, z: 64, rx: 24, rz: 15, tom: cor('#a8c1d8'), terra: 0.24, capim: [0, 0.2], arvores: ['serac', 'penedo'], marcos: [['monte', 6, 0], ['serac', 4, 1, 5]] },
  ],
  limpo: (x, z) => Math.hypot((x - LAGO.x) / LAGO.rx, (z - LAGO.z) / LAGO.rz) < 0.95,
  morro: (x, z) => (2.2 * (ruido(x / 11 + 3, z / 11 + 40) - 0.3) + 0.4 * ruido(x / 4, z / 4)) * s01((Math.hypot((x - LAGO.x) / LAGO.rx, (z - LAGO.z) / LAGO.rz) - 0.9) * 2),
  TRILHAS: [
    { l: 2.8, p: [[-24, 40.5], [0, 40.5], [14, 40.5]] },
    { l: 2.4, p: [[14, 40.5], [19, 36.5], [24, 33.5], [31.6, 33.5], [39, 33.5], [46, 31.5], [52.5, 33], [53, 28], [53, 24], [53, 18], [58, 13.5], [66, 12], [72, 7]] },
    { l: 2.4, p: [[14, 40.5], [17, 49], [23, 56.5], [32.6, 56.5], [40, 56], [46, 53], [56, 53], [63, 50], [63, 44.4], [63, 38], [58, 34], [52.5, 33]] },
    { l: 2, p: [[17, 49], [14, 59], [18, 70]] }, { l: 2, p: [[56, 53], [66, 66], [64, 73]] },
  ],
  PONTES: [{ nome: 'Ponte Azul', x: 32.1, z: 33.5, l: 2, r: 4, eixo: 'x' }, { nome: 'Ponte das Pontas', x: 53, z: 24.3, l: 2, r: 3.8 }, { nome: 'Ponte do Lago', x: 63, z: 44.2, l: 2, r: 3.8 }, { nome: 'Ponte Baixa', x: 32.5, z: 56.5, l: 2, r: 4, eixo: 'x' }],
  ALTOS: [{ nome: 'Dorso da Geleira', p: [[39, 4], [47, 3], [48, 9], [46, 15], [40, 16.5], [37.5, 11]], h: 3, semente: 3.9, musgo: '#bccddb', cor: ['#9cc3dc', '#3f6c98'], SUBIDA: { em: [48, 9], rumo: 1.5708, l: 2.3, comp: 5.6, tipo: 'escada' }, covas: [[42, 9]] },
    { p: [[3, 6], [14, 4], [21, 8], [20, 16], [11, 19], [3, 17]], h: 4, semente: 6.6, musgo: '#bccddb', cor: ['#9cc3dc', '#3f6c98'] }],
  GRANDES: [...restos([['casa', 6.5, 48.3], ['lanterna', 10.5, 44], ['lanterna', 12, 37], ['cristal', 60, 17.5, 0, { h: 4, n: 8, fecho: 1 }], ['cristal', 69, 16, 1, { h: 3.4, n: 7, fecho: 1 }], ['cristal', 44, 37.4, 2, { h: 3, n: 6, fecho: 0.9 }], ['iglu', 22, 63.5, 0.2, { modo: 1 }], ['costelao', 73, 33.5, 0.6], ['lanca', 40.6, 59.5, 0], ['treno', 58.5, 74, 0.9]]), ...parapeitos([[1.5, 43.5, 9, 43.5], [1.5, 37.5, 3.5, 37.5]])],
  ESPECIES: [[null, 25]],
  pontos: () => [{ nome: 'Placa das Pontas', x: 70, z: 9 }, { nome: 'Lago Dormido', x: 52, z: 64 }],
});
