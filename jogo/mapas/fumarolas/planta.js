// Planta do Morro das Fumarolas (saída da direita de Cinzal): entra-se pelo oeste. O morro são três patamares de basalto no nordeste:
// o caminho passa por baixo dele, sobe pela ponta de trás e volta por cima, em zigue-zague. O comum está em ../comum/planta.js.
import { criarPlanta, faixa, ruido } from '../comum/planta.js';
import { AVISOS } from '../comum/placas.js';
import { cor, murinhos } from '../comum/areia.js';
import { lavas, vulcao } from '../comum/lava.js';

const rios = [faixa([[66, 63.5], [60, 61], [53, 61.5]], 1.8), faixa([[18.5, 66.5], [17, 62], [20, 58]], 1.7)], COL = { colunas: true, musgo: '#7f7674', cor: ['#756c6b', '#3b3537'] };
export default criarPlanta({
  id: 'fumarolas', nome: 'Morro das Fumarolas', cidade: 'cinzal', aviso: AVISOS.fumarolas, lado: 'oeste', muro: 2.5, muroL: 48, VOLTA: { x: 75, z: 37 }, semente: 8117, borda: 1, beira: 3.4, mata: 0.12, ...lavas(rios, [[50, 61, 3], [21, 56.5, 2.6], [43, 48.2, 2.5], [73, 53, 2]], ruido),
  base: { tom: cor('#746b69'), terra: 0.15, capim: [0.05, 0.26] }, arvores: ['basalto', 'penedo'], miudos: ['seixal', 'lasca', 'seixal', 'lasca'], arvoredo: [0.1, 0.03],
  ZONAS: [
    { id: 'pe', nome: 'Pé do Morro', x: 11, z: 42, rx: 13, rz: 20, tom: cor('#7c726d'), terra: 0.3, capim: [0.1, 0.28], arvores: ['penedo', 'carvao'], marcos: [['sucata', 3, 0], ['carvao', 3, 0.4]] },
    { id: 'pocas', nome: 'Poças Quentes', x: 46, z: 62, rx: 30, rz: 16, tom: cor('#6d5f5b'), terra: 0.45, capim: [0, 0.2], arvores: ['penedo', 'basalto'], marcos: [['fumarola', 9, 0.95, 4.5], ['basalto', 6, 1.2, 4.5], ['ossada', 2, 1.4, 5]] },
    { id: 'degraus', nome: 'Patamares', x: 52, z: 24, rx: 28, rz: 22, tom: cor('#7b706c'), terra: 0.62, capim: [0, 0.2], arvores: ['basalto', 'penedo'], marcos: [['fumarola', 9, 0.95, 5], ['basalto', 7, 1.2, 4.5]] },
    { id: 'tras', nome: 'Vão do Vento', x: 12, z: 12, rx: 13, rz: 13, tom: cor('#857a76'), terra: 0.1, capim: [0.08, 0.26], arvores: ['basalto', 'penedo'], marcos: [['basalto', 5, 1.2, 4.5], ['fumarola', 2, 0.95, 5]] },
  ],
  morro: (x, z) => 2.4 * (ruido(x / 11 + 21, z / 11 + 6) - 0.3) + 0.5 * (ruido(x / 4.5, z / 4.5) - 0.5),
  TRILHAS: [
    { l: 3, p: [[-24, 40.5], [0, 40.5], [12, 41], [21, 47], [32, 53.5], [46, 54.5], [58, 54.5], [65, 51.5], [66.5, 44], [66, 37.5], [57, 35.5], [44, 36.5], [35, 33], [31.5, 24], [36, 17.5], [46, 17], [55, 20.5], [64, 24], [70, 21.5], [70, 14], [65, 9.5]] },
    { l: 2.2, p: [[32, 53.5], [31, 62], [38, 69.5], [52, 70.5]] },
    { l: 2.2, p: [[12, 41], [13.5, 30], [11, 18], [17, 10]] },
  ],
  ALTOS: [
    { nome: 'Alto das Fumarolas', p: [[59, 17], [59, 7], [64, 2], [82, 0], [92, 0], [92, 17], [78, 16.5], [68, 16.5]], base: 3.8, h: 5.5, semente: 5.1, ...COL, SUBIDA: { em: [70, 16.5], rumo: 0, l: 2.4, comp: 5.2, tipo: 'escada' }, covas: [[68, 9]] },
    { nome: 'Segundo Patamar', p: [[41, 28], [40, 18], [41, 8], [46, -26], [92, -26], [92, 30], [78, 29], [66, 29.5], [52, 28]], base: 1.9, h: 3.8, semente: 2.9, ...COL, SUBIDA: { em: [40.5, 17], rumo: -1.5708, l: 2.4, comp: 5.4, tipo: 'escada' }, covas: [[52, 13], [58, 25]] },
    { nome: 'Primeiro Patamar', p: [[24, 40], [23, 28], [25, 14], [24, -26], [92, -26], [92, 45], [76, 44], [62, 44.5], [48, 43.5], [34, 44]], h: 1.9, semente: 7.3, ...COL, SUBIDA: { em: [66.5, 44], rumo: 0, l: 2.6, comp: 5, tipo: 'escada' }, covas: [[30, 36], [74, 36], [31, 12]] },
  ],
  GRANDES: [vulcao(70, 65.5, 4.6, 3.9, -2), vulcao(20, 70, 4, 3.4, 3.55), vulcao(50, 7, 3.6, 3.2, 3.3, { seco: true }), { t: 'basalto', x: 26.5, z: 48.5, n: 12, e: 1.7, h: 3.4, v: 0.3, fecho: 1.9 }, { t: 'basalto', x: 55, z: 47.5, n: 10, e: 1.5, h: 2.8, v: 0.7, fecho: 1.7 },
    { t: 'guarita', x: 6.5, z: 48.5, fecho: 2.8 }, { t: 'lanterna', x: 10.5, z: 44, fecho: 0.6 }, { t: 'lanterna', x: 13.5, z: 37, fecho: 0.6 }, ...murinhos([[1.5, 43.5, 9, 43.5], [1.5, 37.5, 3.5, 37.5]])],
  ESPECIES: [[null, 25]],
  pontos: () => [{ nome: 'Alto do Morro', x: 66, z: 10 }, { nome: 'Poças Quentes', x: 50, z: 70 }, { nome: 'Vão do Vento', x: 16, z: 11 }],
});
