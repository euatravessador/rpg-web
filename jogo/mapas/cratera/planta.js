// Planta da Boca do Vulcão (saída da esquerda de Cinzal): entra-se pelo leste. Uma montanha redonda: sobe-se a leste, dá-se a volta inteira por trás
// (a lava que transborda fecha o lado do sul), sobe-se de novo e atravessa-se a ponte de corrente até a ilha do chefe, no meio da cratera.
import { criarPlanta, faixa, ruido } from '../comum/planta.js';
import { AVISOS } from '../comum/placas.js';
import { cor, murinhos } from '../comum/areia.js';
import { lavas, vulcao } from '../comum/lava.js';

export const C = { x: 33, z: 41, lago: 2.95, canal: 0.85 }; // centro, altura da lava dentro da cratera e rumo por onde ela transborda
const em = (a, r) => [C.x + Math.sin(a) * r, C.z + Math.cos(a) * r], roda = (r, a0, a1, n) => Array.from({ length: n }, (_, k) => em(a0 + ((a1 - a0) * k) / (n - 1), r));
const rios = [faixa([em(C.canal, 25), em(C.canal + 0.05, 29), [59, 67], [63, 76], [64, 104]], 2.6), faixa([[68, 17.5], [62, 20], [60.5, 24]], 1.7), faixa([[16.5, 72], [23, 75], [27, 82], [28, 104]], 1.8)];
const COR = { musgo: '#7b6b66', cor: ['#6d5d59', '#352c2e'] }, dist = (x, z) => Math.hypot(x - C.x, z - C.z), deLado = (x, z) => Math.abs((x - C.x) * Math.cos(C.canal) - (z - C.z) * Math.sin(C.canal)), adiante = (x, z) => (x - C.x) * Math.sin(C.canal) + (z - C.z) * Math.cos(C.canal);
export default criarPlanta({
  id: 'cratera', nome: 'Boca do Vulcão', cidade: 'cinzal', aviso: AVISOS.cratera, lado: 'leste', muro: 2.5, muroL: 48, VOLTA: { x: 4, z: 46 }, semente: 6661, borda: 1.1, beira: 3.4, mata: 0.12, ...lavas(rios, [[60, 25.5, 2]], ruido),
  fechado: (x, z, folga) => (dist(x, z) < 11.4 + folga && dist(x, z) > 5.4 && !(folga === 0 && Math.abs(x - C.x) < 1.2 && z < C.z)) || (adiante(x, z) > 9 && adiante(x, z) < 25 && deLado(x, z) < 1.7 + folga),
  base: { tom: cor('#62524f'), terra: 0.35, capim: [0, 0.2] }, arvores: ['penedo', 'basalto', 'penedo'], miudos: ['seixal', 'lasca', 'seixal', 'lasca'], arvoredo: [0.08, 0.025],
  ZONAS: [
    { id: 'pe', nome: 'Sopé', x: 69, z: 44, rx: 12, rz: 34, tom: cor('#70625d'), terra: 0.25, capim: [0.04, 0.24], arvores: ['penedo', 'carvao'], marcos: [['carvao', 6, 0.4], ['ossada', 2, 1.4, 6], ['basalto', 4, 1.2, 5], ['sucata', 3, 0]] },
    { id: 'encosta', nome: 'Encosta', x: 33, z: 41, rx: 23, rz: 23, tom: cor('#6e5a54'), terra: 0.62, capim: [0, 0.2], arvores: ['penedo'], marcos: [['fumarola', 6, 0.95, 5], ['lasca', 14, 0], ['basalto', 5, 1.1, 4.5]] },
    { id: 'volta', nome: 'Volta de Baixo', x: 34, z: 72, rx: 34, rz: 8, tom: cor('#65544f'), terra: 0.4, capim: [0, 0.2], arvores: ['penedo', 'basalto'], marcos: [['ossada', 2, 1.4, 6], ['fumarola', 3, 0.95, 5]] },
    { id: 'costas', nome: 'Costas do Vulcão', x: 28, z: 9, rx: 34, rz: 9, tom: cor('#6b5d5a'), terra: 0.3, capim: [0, 0.2], arvores: ['basalto', 'penedo'], marcos: [['basalto', 5, 1.2, 5], ['carvao', 4, 0.4]] },
  ],
  morro: (x, z) => 2.2 * (ruido(x / 10 + 41, z / 10 + 26) - 0.32) + 0.5 * (ruido(x / 4, z / 4) - 0.5),
  TRILHAS: [
    { l: 2.8, p: [[104, 40.5], [80, 40.5], [66, 40.5], [58, 40.7], [54, 39]] },
    { l: 2.4, p: [em(1.6, 20.5), em(2, 20.5), em(2.5, 20.6), em(3, 20.6), em(3.5, 20.6), em(4, 20.6), em(4.5, 20.6), em(4.95, 20.8), em(5.28, 22), em(5.5, 21.5), em(5.5, 17), em(5.4, 14), em(5, 13.8), em(4.5, 14), em(4, 14), em(3.5, 14), em(3.14, 13.6), em(3.14, 5)] },
    { l: 2, p: [[66, 40.5], [65, 34], [58, 30], [54.5, 22], [51, 12], [40, 8], [28, 7.5], [17, 11]] },
    { l: 2, p: [[66, 40.5], [69, 52], [69, 62], [65, 68], [56, 68], [46, 71], [32, 70], [18, 65.5], [8, 57], [6, 44]] },
  ],
  PONTES: [{ nome: 'Ponte da Corrente', x: C.x, z: C.z - 8.4, l: 2, r: 4.9, plano: true, h: 5.28, alta: true, corrente: true }, { nome: 'Ponte do Transbordo', x: 60.4, z: 68, l: 2, r: 4.4, eixo: 'x', corrente: true }],
  ALTOS: [
    { p: roda(5.6, 0, 5.6, 9), base: 2.6, h: 5.2, semente: 4.3, torto: 0.4, pisa: true, ...COR },
    { nome: 'Beira da Cratera', p: [...roda(16.5, C.canal + 0.2, C.canal + 6.08, 22), ...roda(11, C.canal + 5.95, C.canal + 0.33, 16)], base: 2.6, h: 5.2, semente: 8.8, torto: 0.5, ...COR, SUBIDA: { em: em(5.5, 16.5), rumo: 5.5, l: 2.3, comp: 4.7, tipo: 'escada' }, covas: [em(4.2, 14).map(Math.floor)] },
    { nome: 'Encosta do Vulcão', p: roda(24, 0, 5.98, 21), h: 2.6, semente: 1.1, torto: 0.8, ...COR, SUBIDA: { em: em(1.5708, 24), rumo: 1.5708, l: 2.6, comp: 5.6, tipo: 'escada' }, covas: [em(2.3, 20.5), em(3.2, 20.5), em(4.2, 20.5), em(0.1, 20.5), em(5.9, 20.5)].map((p) => p.map(Math.floor)) },
  ],
  GRANDES: [vulcao(71.5, 16, 4, 3.6, -1.3), vulcao(12.5, 71.5, 4.2, 3.6, 1.5), { t: 'guarita', x: 74, z: 47.8, fecho: 2.8 }, { t: 'lanterna', x: 68.5, z: 43.4, fecho: 0.6 }, { t: 'lanterna', x: 62.5, z: 37.8, fecho: 0.6 }, { t: 'lanterna', x: 62.5, z: 43.4, fecho: 0.6 }, { t: 'lanterna', x: C.x - 2.4, z: C.z - 15.4, fecho: 0.5 }, { t: 'lanterna', x: C.x + 2.4, z: C.z - 15.4, fecho: 0.5 }, ...murinhos([[78, 43.5, 71, 43.5], [78, 37.5, 76, 37.5]])],
  CHEFE: { especie: null, chefe: true, x: C.x, z: C.z, raio: 2 },
  ESPECIES: [[null, 24]],
  pontos: () => [{ nome: 'Ilha do Chefe', x: C.x, z: C.z }, { nome: 'Costas do Vulcão', x: 20, z: 9 }, { nome: 'Volta de Baixo', x: 32, z: 70 }],
});
