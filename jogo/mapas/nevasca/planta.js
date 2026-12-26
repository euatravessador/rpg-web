// Planta do Campo da Nevasca (saída de cima de Alvorada Branca): entra-se pelo sul. A trilha é um oito: dois laços que se cruzam no meio.
// Na Crista do Vigia só se sobe por trás, pelo norte. O comum está em ../comum/planta.js.
import { criarPlanta, ruido, s01 } from '../comum/planta.js';
import { AVISOS } from '../comum/placas.js';
import { cor } from '../comum/areia.js';
import { restos, parapeitos } from '../comum/gelo.js';

const COR = { musgo: '#c3d0dc', cor: ['#9fbfd6', '#4f7295'] };
export default criarPlanta({
  id: 'nevasca', nome: 'Campo da Nevasca', cidade: 'alvorada', aviso: AVISOS.nevasca, lado: 'sul', placa: [38.5, 8.5], placaCidade: [38.5, 5.5], muro: 5, muroL: 48, VOLTA: { x: 38, z: 3 }, semente: 7801, naAgua: () => 99, borda: 1, beira: 3.4, mata: 0.12,
  base: { tom: cor('#b3c5d8'), terra: 0, capim: [0, 0.2] }, arvores: ['penedo', 'serac', 'penedo'], miudos: ['seixal', 'monte', 'seixal', 'monte'], arvoredo: [0.07, 0.022],
  ZONAS: [
    { id: 'estrada', nome: 'Estrada de Alvorada', x: 42, z: 73, rx: 26, rz: 9, tom: cor('#afbecf'), terra: 0.08, capim: [0, 0.2], arvores: ['penedo'], marcos: [['caixas', 2, 0.8, 5], ['monte', 6, 0]] },
    { id: 'ondas', nome: 'Ondas de Neve', x: 40, z: 38, rx: 40, rz: 22, tom: cor('#b9cbdd'), terra: 0, capim: [0, 0.2], arvores: ['penedo', 'serac'], marcos: [['monte', 16, 0], ['pegadas', 7, 0, 5], ['lanca', 3, 0.4, 7]] },
    { id: 'lagoa', nome: 'Poça Dura', x: 14, z: 24, rx: 9, rz: 7, tom: cor('#a6c1d9'), terra: 0.95, capim: [0, 0.2], arvores: ['serac'], marcos: [['cristal', 3, 0.7, 4]] },
    { id: 'alto', nome: 'Boca do Vento', x: 44, z: 8, rx: 34, rz: 9, tom: cor('#abc2d8'), terra: 0.12, capim: [0, 0.2], arvores: ['serac', 'penedo'], marcos: [['serac', 6, 1, 4.5], ['cristal', 3, 0.7, 6]] },
  ],
  morro: (x, z) => 3.1 * (0.5 + 0.5 * Math.sin((x * 0.35 + z * 0.94) / 3.7 + 2.6 * ruido(x / 14 + 3, z / 14))) * s01((ruido(x / 11 + 6, z / 11 + 2) - 0.25) * 2.6) * 0.42 + 0.4 * ruido(x / 5, z / 5),
  TRILHAS: [
    { l: 2.8, p: [[40.5, 104], [40.5, 80], [40.5, 68]] },
    { l: 2.4, p: [[40.5, 68], [52, 64.5], [58, 56], [52, 47], [40.5, 41], [28, 35], [22, 25], [28, 15], [40.5, 11.5], [53, 15], [59, 25], [53, 35], [40.5, 41], [29, 47], [23, 56], [29, 64.5], [40.5, 68]] },
    { l: 2, p: [[58, 56], [67, 57], [73, 64]] }, { l: 2, p: [[23, 56], [13, 54], [7, 46]] },
  ],
  ALTOS: [
    { nome: 'Crista do Vigia', p: [[65, 25], [73, 23], [76, 30], [74, 41], [68, 45], [63, 40], [62, 31]], h: 2.9, semente: 2.3, ...COR, SUBIDA: { em: [70, 23], rumo: 3.14159, l: 2.4, comp: 5.6, tipo: 'escada' }, covas: [[69, 33]] },
    { p: [[3, 60], [11, 61], [15, 66], [12, 72], [2, 73]], h: 3.6, semente: 5.9, ...COR },
  ],
  GRANDES: [...restos([['casa', 48.5, 73.2], ['lanterna', 43.6, 69.8], ['lanterna', 37.2, 70.5], ['lanterna', 43.8, 76.4], ['iglu', 41, 25.5, 0.3, { e: 2 }], ['iglu', 47.5, 28.5, -0.5, { modo: 1 }], ['iglu', 40.5, 55, 0, { modo: 0, e: 1.8 }], ['iglu', 12, 40, 0.5, { modo: 2 }], ['treno', 34, 57.5, 0.8], ['treno', 48.8, 21.5, -0.6, { v: 0.6 }], ['fogueira', 36.5, 28.5], ['caixas', 44.6, 52, 0.4], ['bandeira', 35.6, 23.4, 1], ['pegadas', 44, 62, 3.4], ['pegadas', 45.5, 58.6, 3.9], ['pegadas', 34.6, 31.5, 0.8], ['pegadas', 62, 60, 2.2], ['lanca', 16.5, 43.5, 1]]), ...parapeitos([[44.5, 78, 44.5, 77], [44.5, 75, 44.5, 71.5], [36.5, 78, 36.5, 76]])],
  ESPECIES: [[null, 25]],
  pontos: () => [{ nome: 'Cruzamento', x: 40, z: 41 }, { nome: 'Boca do Vento', x: 40, z: 11 }, { nome: 'Poça Dura', x: 14, z: 24 }],
});
