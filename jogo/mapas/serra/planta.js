// Planta da Serra dos Pinhões (saída norte), o mapa de quem começa: entra-se pelo sul e uma trilha em anel dá a volta no lago. O comum está em ../comum/planta.js.
import { criarPlanta, ruido } from '../comum/planta.js';

export const LAGO = { x: 48, z: 35, rx: 12, rz: 7.5 };
const naAgua = (x, z) => (Math.hypot((x - LAGO.x) / LAGO.rx, (z - LAGO.z) / LAGO.rz) - 1) * 8 + (ruido(x / 3, z / 3) - 0.5) * 2;

export default criarPlanta({
  id: 'serra', nome: 'Serra dos Pinhões', lado: 'sul', placa: [38.5, 8.5], placaCidade: [38.5, 5.5], muro: 6, muroL: 48, VOLTA: { x: 38, z: 3 }, semente: 5519, naAgua, borda: 1.7, mata: 0.24,
  base: { tom: [0.9, 1.06, 0.92], terra: 0.04, capim: [1, 0.38] }, arvores: ['araucaria', 'araucaria', 'pinheirinho', 'penedo'], miudos: ['pedrinha', 'pinhao', 'arbusto', 'florido'], arvoredo: [0.18, 0.045],
  ZONAS: [
    { id: 'pinhal', nome: 'Pinhal', x: 25, z: 60, rx: 24, rz: 15, tom: [0.8, 0.98, 0.78], terra: 0.1, capim: [1, 0.42], flor: 0.66, arvores: ['araucaria', 'araucaria', 'pinheirinho', 'esguia'], marcos: [['araucaria', 14, 0.45, 2.8], ['toca', 4, 0.8, 4]] },
    { id: 'florido', nome: 'Campo Florido', x: 63, z: 60, rx: 16, rz: 15, tom: [1.02, 1.16, 0.82], terra: 0, capim: [1, 0.4], flor: 0.34, arvores: ['copada', 'araucaria', 'esguia'], marcos: [['florido', 16, 0], ['tronco', 3, 1.2], ['toca', 5, 0.8, 5]] },
    { id: 'lago', nome: 'Lago Azul', x: 48, z: 35, rx: 18, rz: 13, tom: [0.84, 1.08, 0.94], terra: 0, capim: [1.4, 0.44], flor: 0.6, arvores: ['araucaria', 'esguia', 'copada'], marcos: [['florido', 8, 0], ['penedo', 5, 0.5, 4, 4]] },
    { id: 'penhas', nome: 'Pedras Altas', x: 14, z: 28, rx: 15, rz: 18, tom: [1, 1.06, 0.9], terra: 0.26, capim: [0.8, 0.36], flor: 0.7, arvores: ['penedo', 'penedo', 'araucaria'], marcos: [['tronco', 2, 1.2], ['penha', 8, 1.4, 4.2]] },
    { id: 'altitude', nome: 'Campo de Altitude', x: 46, z: 10, rx: 34, rz: 11, tom: [1.16, 1.18, 0.86], terra: 0.08, capim: [1.1, 0.46], flor: 0.42, arvores: ['araucaria', 'penedo'], marcos: [['penha', 5, 1.4, 5], ['florido', 10, 0], ['penedo', 6, 0.5, 4]] },
  ],
  morro: (x, z) => 2.9 * (ruido(x / 13 + 2, z / 13 + 6) - 0.26) + 0.7 * (ruido(x / 4.5, z / 4.5) - 0.5),
  TRILHAS: [ // um anel redondo no lago e quatro raios: a entrada, a volta da chapada, o mirante e o campo florido
    { l: 2.6, p: [[40.5, 104], [40.5, 80], [40.5, 66], [41.5, 56], [41.5, 48.5]] },
    { l: 2.4, p: [[48, 49], [56, 47.6], [62.5, 42], [65, 35], [62.5, 28], [56, 22.4], [48, 21], [40, 22.4], [33.5, 28], [31, 35], [33.5, 42], [40, 47.6], [48, 49]] },
    { l: 2, p: [[31.5, 36], [22, 35.5], [11, 33], [6, 27], [7, 20.5], [16, 20], [23, 18]] },
    { l: 2, p: [[59, 24.5], [68, 15], [73, 9]] },
    { l: 2, p: [[60, 45.5], [66, 56], [70, 68]] },
  ],
  ALTOS: [{ nome: 'Chapada do Mirante', x: 22, z: 19, rx: 8, rz: 6.6, h: 2.8, semente: 1.3, musgo: '#a3b86f', cor: ['#c2bdae', '#8c8a7d'], SUBIDA: { a: -1.57, rumo: -1.57, l: 2.4, comp: 6.2, tipo: 'escada' }, covas: [[20, 16], [26, 21]] }],
  bosque: (x, z) => [[14, 54, 7, 4], [28, 72, 6, 3.6], [52, 64, 5, 5.5], [74, 45, 3.5, 7], [36, 9, 5, 3], [12, 73, 6, 3], [60, 73, 6, 3.4], [74, 16, 3.5, 5], [52, 7.5, 5, 2.6]].some(([a, b, c, d]) => Math.hypot((x - a) / c, (z - b) / d) + (ruido(x / 2.6, z / 2.6) - 0.5) * 0.6 < 1), tampa: 'pinheirinho',
  ESPECIES: [['tatu-bolota', 9], ['sapo-lanterna', 8], ['gralha-do-pinhao', 8]],
  pontos: ({ covas }) => [{ nome: 'Mirante', x: 58, z: 15 }, ...[['Pinhal', 2], ['Alto da Serra', 23]].map(([nome, i]) => ({ nome, x: covas[i].x, z: covas[i].z }))],
});
