// Planta dos Rios de Brasa (saída de baixo de Cinzal): entra-se pelo norte. A lava corta o mapa em ilhas de rocha ligadas por pontes de metal:
// não há um caminho só, escolhe-se por qual ponte passar. O comum está em ../comum/planta.js.
import { criarPlanta, faixa, ruido } from '../comum/planta.js';
import { AVISOS } from '../comum/placas.js';
import { cor, murinhos } from '../comum/areia.js';
import { lavas, vulcao } from '../comum/lava.js';

const rios = [
  faixa([[12, 20], [20, 21], [30, 22.5], [40.5, 21.5], [52, 20], [62, 22], [80, 20], [104, 18]], 2.2), faixa([[69, 43], [60, 42], [52, 43], [40, 45.5], [29, 44], [16, 46], [0, 44.5], [-24, 46]], 2.2),
  faixa([[21, 21.5], [20, 32], [19, 45]], 1.8), faixa([[61, 22], [62.5, 32], [60, 42]], 1.8), faixa([[43, 60.5], [52, 61.5], [61, 62], [63.5, 70], [62, 80], [63, 104]], 2), faixa([[36, 61], [28, 60.5], [17, 61], [13.5, 70], [15, 80], [14, 104]], 2),
];
export default criarPlanta({
  id: 'brasa', nome: 'Rios de Brasa', cidade: 'cinzal', aviso: AVISOS.brasa, lado: 'norte', placa: [42.5, 8.5], placaCidade: [38.5, 5.5], muro: 5, muroL: 48, VOLTA: { x: 31, z: 75 }, semente: 9029, borda: 0.8, beira: 3.4, mata: 0.12, ...lavas(rios, [], ruido),
  base: { tom: cor('#6f625e'), terra: 0.4, capim: [0, 0.2] }, arvores: ['penedo', 'basalto', 'penedo'], miudos: ['seixal', 'lasca', 'seixal', 'sucata'], arvoredo: [0.09, 0.035],
  ZONAS: [
    { id: 'cais', nome: 'Cais de Cinzal', x: 40, z: 9, rx: 38, rz: 12, tom: cor('#7a6d68'), terra: 0.3, capim: [0.04, 0.26], arvores: ['penedo', 'carvao'], marcos: [['carvao', 6, 0.4], ['sucata', 4, 0], ['basalto', 3, 1.2, 5]] },
    { id: 'ilhas', nome: 'Ilhas do Meio', x: 41, z: 33, rx: 24, rz: 11, tom: cor('#75645d'), terra: 0.62, capim: [0, 0.2], arvores: ['basalto', 'penedo'], marcos: [['basalto', 5, 1.2, 5], ['penedo', 4, 0.6, 4]] },
    { id: 'lados', nome: 'Margens Rachadas', x: 40, z: 53, rx: 40, rz: 8, tom: cor('#6b5b56'), terra: 0.5, capim: [0, 0.2], arvores: ['penedo'], marcos: [['fumarola', 4, 0.95, 6], ['ossada', 3, 1.4, 6], ['lasca', 8, 0]] },
    { id: 'fundo', nome: 'Ilha de Trás', x: 38, z: 72, rx: 38, rz: 10, tom: cor('#7b655b'), terra: 0.6, capim: [0, 0.2], arvores: ['basalto', 'penedo'], marcos: [['basalto', 5, 1.2, 5], ['ossada', 2, 1.4, 6]] },
  ],
  morro: (x, z) => 2 * (ruido(x / 10 + 31, z / 10 + 16) - 0.32) + 0.5 * (ruido(x / 4, z / 4) - 0.5),
  TRILHAS: [
    { l: 2.8, p: [[40.5, -24], [40.5, 0], [40.5, 14], [40.5, 27], [40.5, 33]] },
    { l: 2.2, p: [[40.5, 33], [32, 32], [20, 32], [9, 33]] }, { l: 2.2, p: [[40.5, 33], [50, 32], [62, 32], [73, 32]] },
    { l: 2.4, p: [[50, 32], [52, 37], [52, 48], [48, 53], [38, 54], [29, 54], [28, 60], [28, 67], [36, 70]] },
    { l: 2, p: [[9, 33], [8, 40], [8, 50], [18, 54], [29, 54]] },
    { l: 2, p: [[28, 67], [20, 70], [7, 70]] }, { l: 2, p: [[36, 70], [50, 70], [63, 70], [72, 69]] },
  ],
  PONTES: [{ nome: 'Ponte do Cais', x: 40.5, z: 21.5, l: 3, r: 4 }, { nome: 'Ponte do Poente', x: 20.2, z: 32, l: 2, r: 3.6, eixo: 'x' }, { nome: 'Ponte do Nascente', x: 62.4, z: 32, l: 2, r: 3.6, eixo: 'x' }, { nome: 'Ponte do Meio', x: 52, z: 43, l: 2, r: 4 }, { nome: 'Ponte Velha', x: 8, z: 45.2, l: 2, r: 3.8 }, { nome: 'Ponte de Trás', x: 28, z: 60.5, l: 2, r: 3.8 }, { nome: 'Ponte Baixa', x: 13.6, z: 70, l: 2, r: 3.8, eixo: 'x' }, { nome: 'Última Ponte', x: 63.4, z: 70, l: 2, r: 3.8, eixo: 'x' }],
  ALTOS: [
    { nome: 'Rocha do Cais', p: [[51, 6], [60, 4.5], [67, 6.5], [68, 13], [60, 15], [52, 13.5]], h: 2.6, semente: 1.7, musgo: '#80736d', cor: ['#72655f', '#3a3233'], SUBIDA: { em: [68, 10], rumo: 1.5708, l: 2.2, comp: 5, tipo: 'escada' }, covas: [[58, 10]] },
    { p: [[66, 49], [73, 47.5], [76, 53], [73, 59], [67, 57]], h: 3.4, semente: 6.2, colunas: true, musgo: '#80736d', cor: ['#72655f', '#3a3233'] },
  ],
  GRANDES: [vulcao(8.5, 19, 4.4, 3.8, 1.3), vulcao(72.5, 43, 4.2, 3.6, -1.57), vulcao(39.6, 61, 4, 3.8, 1.6, { dois: true }), { t: 'basalto', x: 31, z: 38, n: 12, e: 1.7, h: 3.2, v: 0.4, fecho: 1.9 }, { t: 'guarita', x: 47.5, z: 7, fecho: 2.8 }, { t: 'lanterna', x: 43.8, z: 14, fecho: 0.6 }, { t: 'lanterna', x: 37.2, z: 14, fecho: 0.6 }, { t: 'lanterna', x: 43.8, z: 28.5, fecho: 0.6 }, { t: 'lanterna', x: 37.2, z: 28.5, fecho: 0.6 }, ...murinhos([[37, 2, 37, 4], [44.5, 2.5, 44.5, 6.5]])],
  ESPECIES: [[null, 26]],
  pontos: () => [{ nome: 'Margem do Poente', x: 9, z: 34 }, { nome: 'Margem do Nascente', x: 72, z: 32 }, { nome: 'Ilha de Trás', x: 40, z: 70 }, { nome: 'Fim do Rio', x: 71, z: 69 }],
});
