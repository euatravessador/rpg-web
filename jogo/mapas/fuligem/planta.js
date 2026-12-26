// Planta do Campo de Fuligem (saída de cima de Cinzal): entra-se pelo sul. A trilha foge para a esquerda e faz um gancho aberto por cima;
// um braço vai para o leste. O fio de lava do norte corta o canto de trás, e a Lombada só se sobe pelo outro lado. O comum está em ../comum/planta.js.
import { criarPlanta, faixa, ruido } from '../comum/planta.js';
import { AVISOS } from '../comum/placas.js';
import { cor, murinhos } from '../comum/areia.js';
import { lavas, vulcao } from '../comum/lava.js';

const rios = [faixa([[53, 49.5], [57, 53], [64, 53.5], [70, 56]], 1.7), faixa([[25, 54.5], [28, 57], [33, 57]], 1.6), faixa([[33.5, 20], [26, 23.5], [20, 24.5], [12, 27.5], [2, 28], [-24, 30]], 1.8)];
export default criarPlanta({
  id: 'fuligem', nome: 'Campo de Fuligem', cidade: 'cinzal', aviso: AVISOS.fuligem, lado: 'sul', placa: [38.5, 8.5], placaCidade: [38.5, 5.5], muro: 5, muroL: 48, VOLTA: { x: 38, z: 3 }, semente: 7331, borda: 0.8, beira: 3.4, mata: 0.16, ...lavas(rios, [[71, 57.5, 2.6], [34.5, 57, 1.7]], ruido),
  base: { tom: cor('#8b8482'), terra: 0.05, capim: [0.12, 0.28] }, arvores: ['carvao', 'penedo', 'carvao'], miudos: ['seixal', 'lasca', 'seixal', 'caido'], arvoredo: [0.12, 0.035],
  ZONAS: [
    { id: 'estrada', nome: 'Estrada de Cinzal', x: 42, z: 73, rx: 24, rz: 9, tom: cor('#8f8580'), terra: 0.3, capim: [0.1, 0.28], arvores: ['penedo', 'carvao'], marcos: [['sucata', 3, 0], ['carvao', 4, 0.4]] },
    { id: 'planicie', nome: 'Planície de Cinza', x: 20, z: 48, rx: 20, rz: 15, tom: cor('#9a9391'), terra: 0, capim: [0.06, 0.26], arvores: ['carvao'], marcos: [['carvao', 10, 0.45, 3], ['caido', 4, 0, 3]] },
    { id: 'queimado', nome: 'Bosque Queimado', x: 62, z: 52, rx: 17, rz: 18, tom: cor('#857b77'), terra: 0.08, capim: [0.14, 0.28], arvores: ['carvao', 'carvao', 'penedo'], marcos: [['carvao', 16, 0.45, 2.6], ['caido', 5, 0, 3]] },
    { id: 'fundo', nome: 'Beira do Fio', x: 34, z: 16, rx: 34, rz: 15, tom: cor('#7e7472'), terra: 0.34, capim: [0.04, 0.26], arvores: ['penedo', 'basalto', 'carvao'], marcos: [['basalto', 6, 1.2, 5], ['ossada', 2, 1.4, 6], ['lasca', 8, 0]] },
  ],
  morro: (x, z) => 2.2 * (ruido(x / 13 + 4, z / 13 + 11) - 0.3) + 0.5 * (ruido(x / 4.5, z / 4.5) - 0.5),
  TRILHAS: [
    { l: 3, p: [[40.5, 104], [40.5, 80], [39, 70], [31, 64.5], [20, 62], [12, 54], [13, 44], [22, 38.5], [35, 40], [46, 37], [53, 29], [54, 18], [47, 10], [36, 9]] },
    { l: 2.2, p: [[39, 69], [49, 66], [60, 64.5], [67, 66]] },
    { l: 2, p: [[22, 38.5], [20, 31], [20, 18], [22, 11], [28, 8]] },
  ],
  PONTES: [{ nome: 'Ponte do Fio', x: 20, z: 24.5, l: 2, r: 3.4 }],
  ALTOS: [{ nome: 'Lombada Queimada', p: [[61, 24], [70, 22.5], [75, 27], [74, 36], [67, 39], [60, 36], [59, 29]], h: 2.7, semente: 3.7, musgo: '#8f8784', cor: ['#7b7270', '#443d3e'], SUBIDA: { em: [67, 22.5], rumo: 3.14159, l: 2.3, comp: 5.4, tipo: 'escada' }, covas: [[66, 32]] }],
  GRANDES: [vulcao(50.5, 45.5, 4.4, 3.6, 0.6), vulcao(23, 50.8, 3.6, 2.9, 0.5), vulcao(37.5, 18.5, 4.6, 4, -1.25), { t: 'guarita', x: 48.5, z: 72.5, fecho: 2.8 }, { t: 'lanterna', x: 43.5, z: 75.5, fecho: 0.6 }, { t: 'lanterna', x: 44.5, z: 68.8, fecho: 0.6 }, { t: 'lanterna', x: 35.5, z: 70.5, fecho: 0.6 }, ...murinhos([[43.5, 78, 43.5, 76.5], [43.5, 74.5, 43.5, 70], [36.5, 78, 36.5, 76]])],
  ESPECIES: [[null, 25]],
  pontos: () => [{ nome: 'Fim do Gancho', x: 36, z: 9 }, { nome: 'Bosque Queimado', x: 66, z: 65 }],
});
