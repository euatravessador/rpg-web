// Planta das Trincheiras Geladas (saída de baixo de Alvorada Branca): entra-se pelo norte. Duas valas em zigue-zague cortam o mapa de lado a lado:
// só se cruza cada uma onde o fundo sobe. As trilhas formam losangos entre as passagens, e dá para andar por dentro das valas. O comum está em ../comum/planta.js.
import { criarPlanta, faixa, ruido, s01 } from '../comum/planta.js';
import { AVISOS } from '../comum/placas.js';
import { cor } from '../comum/areia.js';
import { restos, parapeitos } from '../comum/gelo.js';

export const VALAS = [faixa([[4, 30], [16, 26.5], [28, 32], [40, 27.5], [52, 32], [64, 26.5], [76, 30]], 5.4), faixa([[4, 53], [18, 57], [31, 51], [44, 56], [57, 50], [70, 54], [77, 52]], 5.4)];
const PASSOS = [[16, 26.5], [64, 26.5], [6, 53], [44, 56], [74, 53]]; // onde o fundo sobe e se atravessa
export const vala = (x, z) => Math.min(...VALAS.map((v) => v.d(x, z)));
const rasa = (x, z) => s01((Math.min(...PASSOS.map(([a, b]) => Math.hypot(x - a, z - b))) - 2.2) / 5);
// muretes de neve na beira das valas, com falhas
const beiradas = VALAS.flatMap((v, l) => v.s.slice(0, -1).flatMap(([x, z], i) => { const [a, b] = v.s[i + 1], h = Math.hypot(a - x, b - z) || 1, X = x + ((b - z) / h) * 3.75, Z = z - ((a - x) / h) * 3.75; return rasa(x, z) > 0.97 && i % 9 < 6 && vala(X, Z) > 0.8 ? parapeitos([[X, Z, X + (a - x) * 0.05, Z + (b - z) * 0.05]]).slice(0, 1).map((q) => ({ ...q, r: Math.atan2(-(b - z), a - x), v: (i * 0.37 + l * 0.61) % 1 })) : []; }));
export default criarPlanta({
  id: 'trincheira', nome: 'Trincheiras Geladas', cidade: 'alvorada', aviso: AVISOS.trincheira, lado: 'norte', placa: [42.5, 8.5], placaCidade: [38.5, 5.5], muro: 5, muroL: 48, VOLTA: { x: 31, z: 75 }, semente: 8821, naAgua: () => 99, AGUA: -4, borda: 1, beira: 3.4, ingreme: 0.6, mata: 0.12,
  base: { tom: cor('#a7b9cc'), terra: 0.08, capim: [0, 0.2] }, arvores: ['penedo', 'serac'], miudos: ['seixal', 'flechas', 'monte', 'flechas'], arvoredo: [0.05, 0.018],
  ZONAS: [
    { id: 'retaguarda', nome: 'Retaguarda', x: 40, z: 11, rx: 38, rz: 13, tom: cor('#a8bacd'), terra: 0.08, capim: [0, 0.2], arvores: ['penedo'], marcos: [['caixas', 5, 0.8, 5], ['fogueira', 3, 0.5, 5], ['monte', 6, 0]] },
    { id: 'terra', nome: 'Terra de Ninguém', x: 40, z: 41, rx: 40, rz: 9, tom: cor('#9babbe'), terra: 0.05, capim: [0, 0.2], arvores: ['penedo'], marcos: [['barricada', 9, 1.1, 3.6], ['lanca', 11, 0.4, 3], ['escudo', 9, 0, 2.6], ['flechas', 14, 0], ['bandeira', 4, 0.45, 5]] },
    { id: 'aldeia', nome: 'Aldeia Vazia', x: 38, z: 69, rx: 38, rz: 12, tom: cor('#acc0d4'), terra: 0.1, capim: [0, 0.2], arvores: ['penedo', 'serac'], marcos: [['lanca', 6, 0.4, 4], ['escudo', 5, 0, 3], ['caixas', 4, 0.8, 5], ['fogueira', 3, 0.5, 5], ['flechas', 7, 0]] },
  ],
  morro: (x, z) => (1.9 * (ruido(x / 11 + 13, z / 11 + 22) - 0.3) + 0.4 * ruido(x / 4.5, z / 4.5)) * s01((vala(x, z) - 1) / 4),
  plato: (x, z) => -1.6 * s01((0.75 - vala(x, z)) / 1.35) * rasa(x, z) + 0.3 * Math.exp(-(((vala(x, z) - 1.9) / 0.9) ** 2)) * rasa(x, z),
  sombra: (x, z) => s01((0.9 - vala(x, z)) / 1.6) * rasa(x, z) * 0.95,
  TRILHAS: [
    { l: 2.8, p: [[40.5, -24], [40.5, 0], [40.5, 13]] },
    { l: 2.2, p: [[40.5, 13], [28, 17], [18, 22], [16, 27], [18, 34], [28, 39.5], [40.5, 42.5]] }, { l: 2.2, p: [[40.5, 13], [53, 17], [62, 22], [64, 27], [62, 34], [53, 39.5], [40.5, 42.5]] },
    { l: 2.4, p: [[40.5, 42.5], [43.5, 49], [44, 56], [42, 63], [34, 67], [22, 68], [12, 72]] }, { l: 2, p: [[42, 63], [52, 67], [58, 74]] }, { l: 1.9, p: [[18, 34], [8, 42], [6, 53], [9, 62], [22, 68]] },
  ],
  ALTOS: [
    { nome: 'Posto da Guarda', p: [[61, 61], [70, 59.5], [75, 64], [74, 71], [66, 73], [60, 69]], h: 2.7, semente: 4.8, musgo: '#bac8d6', cor: ['#a3bdd2', '#53718f'], SUBIDA: { em: [60, 67], rumo: -1.5708, l: 2.3, comp: 5, tipo: 'escada' }, covas: [[67, 65]] },
    { p: [[2, 5], [11, 4], [16, 8], [13, 14], [3, 15]], h: 3.6, semente: 1.6, musgo: '#bac8d6', cor: ['#a3bdd2', '#53718f'] },
  ],
  GRANDES: [
    ...restos([['casa', 47.7, 6.6], ['lanterna', 43.8, 11.5], ['lanterna', 37.2, 11.5], ['iglu', 31, 10, 0.4, { modo: 0 }], ['iglu', 55, 11, -0.3, { modo: 1 }], ['iglu', 66, 15.5, 0.2, { modo: 2 }], ['iglu', 26, 23.4, 0.3, { modo: 1, e: 1.5 }], ['iglu', 47, 21.8, 0, { modo: 0, e: 1.6 }],
      ['iglu', 27, 61.3, 0, { modo: 1, e: 1.9 }], ['iglu', 33.5, 74, 0.3, { modo: 2 }], ['iglu', 17, 63, -0.4, { modo: 0 }], ['iglu', 48.6, 73.3, 0.2, { modo: 1 }], ['iglu', 52.5, 61, -0.2, { modo: 2, e: 1.9 }], ['iglu', 23.5, 74.5, 0.1, { modo: 2, e: 1.5 }], ['iglu', 6.5, 67, 0.5, { modo: 1, e: 1.6 }], ['iglu', 40.5, 69.5, 0, { modo: 0, e: 1.6 }], ['iglu', 72, 43, -0.5, { modo: 2 }],
      ['bandeira', 36, 46, 0, { h: 3.8, v: 0.2 }], ['bandeira', 46.5, 38.6, 1, { h: 3.6, v: 0.7 }], ['bandeira', 13, 33, 2, { v: 0.4 }], ['bandeira', 67.5, 33.5, 0, { v: 0.85 }], ['bandeira', 70, 62, 0, { h: 4.2, v: 0.1, torto: 0.08, fecho: 0.45 }], ['treno', 35, 36.5, 0.7], ['treno', 60, 44, 2.2, { v: 0.4 }], ['barricada', 38, 23, 0.1], ['barricada', 56, 23, -0.2], ['barricada', 30, 46.5, -0.3], ['barricada', 52, 46, 0.4], ['barricada', 25, 37.5, 0.2], ['fogueira', 45.5, 12.6, 0, { acesa: true }]]),
    ...beiradas, ...parapeitos([[44.5, 2.5, 44.5, 4], [37, 2, 37, 4]]),
  ],
  ESPECIES: [[null, 26]],
  pontos: () => [{ nome: 'Terra de Ninguém', x: 40, z: 42 }, { nome: 'Aldeia Vazia', x: 34, z: 67 }, { nome: 'Fundo da Vala', x: 28, z: 31 }],
});
