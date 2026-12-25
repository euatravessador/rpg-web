// Planta do Campo dos Ipês (saída sul): riacho com lagoa, duas pontes e a ruína onde os calangos fazem ninho. O que é comum está em ../comum/planta.js.
import { criarPlanta, ruido } from '../comum/planta.js';

export const RUINA = { x: 68, z: 66.5, r: 9.6 }; // roda de pedra em ruínas; a entrada fica a oeste
// tom: multiplica o verde do chão. terra: quanto o solo aparece. capim: tufos por quadradinho e altura. clareiras: lugares sem árvore, onde podem nascer bichos.
const ZONAS = [
  { id: 'ipes', nome: 'Campo dos Ipês', x: 40, z: 18, rx: 19, rz: 15, tom: [1.04, 1.07, 0.98], terra: 0, capim: [1.0, 0.36], arvores: ['ipe', 'ipe', 'esguia', 'copada'], marcos: [['toca', 3, 0.8], ['florido', 12, 0], ['tronco', 3, 1.2]], flor: 0.55, clareiras: [[33, 9], [52, 10], [46, 19], [33, 20], [25, 28], [39, 28], [48, 29]] },
  { id: 'vereda', nome: 'Vereda dos Buritis', x: 67, z: 20, rx: 13, rz: 15, tom: [0.74, 0.93, 0.88], terra: 0, capim: [1.6, 0.5], arvores: ['buriti', 'esguia'], marcos: [['buriti', 20, 0.4, 2, 6]], clareiras: [[61, 7], [72, 8], [58, 17], [67, 17], [76, 18], [56, 26]] },
  { id: 'pouso', nome: 'Pouso do Carcará', x: 10, z: 20, rx: 13, rz: 19, tom: [1.42, 1.13, 1.1], terra: 0.48, capim: [0.9, 0.42], arvores: ['seca', 'pequi', 'pedra'], marcos: [['poleiro', 6, 1.3], ['seca', 9, 0.4]], clareiras: [[17, 29], [6, 29], [5, 35], [25, 18], [33, 14], [29, 5]] },
  { id: 'dourado', nome: 'Campo Dourado', x: 56, z: 46, rx: 24, rz: 10, tom: [1.68, 1.22, 0.86], terra: 0.06, capim: [2.3, 0.72], arvores: ['pequi', 'ipe-rosa', 'copada'], marcos: [['florido', 8, 0], ['cupim', 13, 0.45], ['lobeira', 10, 0.5]], clareiras: [[45, 43], [55, 39], [65, 41], [75, 39], [52, 49], [62, 51], [73, 49], [42, 53]] },
  { id: 'capinzal', nome: 'Capinzal', x: 13, z: 62, rx: 16, rz: 16, tom: [0.84, 1.04, 0.68], terra: 0, capim: [2.7, 0.92], arvores: ['copada', 'ipe-branco', 'esguia'], marcos: [['florido', 8, 0], ['tronco', 3, 1.2], ['moita', 15, 0.8]], clareiras: [[24, 50], [13, 51], [4, 57], [15, 62], [25, 60], [6, 68], [17, 73]] },
  { id: 'lajedo', nome: 'Lajedo', x: 41, z: 69, rx: 13, rz: 11, tom: [1.5, 1.08, 1.05], terra: 0.86, capim: [0.35, 0.36], arvores: ['pedra', 'mandacaru', 'pequi'], marcos: [['laje', 9, 1.5], ['mandacaru', 9, 0.4]], flor: 2, clareiras: [[36, 62], [28, 71], [38, 73], [46, 64], [49, 75]] },
  { id: 'ruina', nome: 'Ruína dos Calangos', x: 68, z: 66.5, rx: 12, rz: 10, tom: [1.22, 1.04, 0.92], terra: 0.55, capim: [0.6, 0.36], arvores: ['pedra', 'mandacaru', 'pequi'], flor: 2, clareiras: [] },
];
// Riacho de leste a oeste, com uma lagoa na vereda
export const riachoZ = (x) => 36 + 3 * Math.sin(x / 13) - 0.1 * (x - 36);
export const riachoL = (x) => 1.7 + 3.3 * Math.exp(-(((x - 67) / 6.5) ** 2));
export const naEntrada = (x, z) => x < RUINA.x && Math.abs(z - 66.5) < 2.1;
export const COLUNAS = Array.from({ length: 6 }, (_, k) => { const a = 0.52 + (k * Math.PI) / 3; return { x: RUINA.x + Math.sin(a) * 6.6, z: RUINA.z + Math.cos(a) * 6.6, v: [1, 0.35, 0.8, 0.55, 1, 0.45][k] }; });

const planta = criarPlanta({
  id: 'campo', placa: [42.5, 8.5], placaCidade: [38.5, 5.5], miudos: ['arbusto', 'pedrinha', 'florido', 'arbusto'], nome: 'Campo dos Ipês', lado: 'norte', VOLTA: { x: 31, z: 75 }, semente: 4021, ZONAS, RODA: RUINA, arvores: ['arvore', 'pequi', 'ipe'],
  naAgua: (x, z) => Math.abs(z - riachoZ(x)) - riachoL(x) + (ruido(x / 2.3, z / 2.3) - 0.5) * 0.7, // negativo = dentro
  morro: (x, z) => 3.8 * (ruido(x / 12 + 3, z / 12 + 8) - 0.3) + 0.7 * (ruido(x / 4.5, z / 4.5) - 0.5),
  PONTES: [{ nome: 'Ponte do Riacho', x: 40.5, z: riachoZ(40.5), l: 2, r: 4.2 }, { nome: 'Pinguela', x: 12, z: riachoZ(12), l: 2, r: 4 }],
  TRILHAS: [ // uma cruz de braços retos e, do outro lado do riacho, um arco só até a ruína
    { l: 2.9, p: [[40.5, -24], [40.5, 0], [40.5, 12], [40.5, 24], [40.5, 42]] },
    { l: 2.2, p: [[17, 13.5], [10, 13.5], [5, 14], [4.6, 19], [7, 23], [16, 24], [40, 24], [56, 23], [70, 15]] },
    { l: 2.9, p: [[40.5, 40], [41, 50], [44, 59], [51, 65], [60, 66.5]] },
    { l: 2.2, p: [[12, 24], [12, 48], [12, 64]] },
    { l: 2.2, p: [[12, 55], [26, 55], [42, 54]] },
    { l: 2, p: [[41, 46], [58, 45.5], [74, 45]] },
  ],
  ALTOS: [{ nome: 'Chapada do Carcará', x: 21.5, z: 13.5, rx: 10, rz: 5.6, h: 3, semente: 2.2, musgo: '#b9b476', cor: ['#cfa583', '#9a6c50'], SUBIDA: { a: -1.57, rumo: -1.57, l: 2.4, comp: 6.2, tipo: 'rampa' }, covas: [[17, 12], [26, 14]] }],
  CLAREIRAS: ZONAS.flatMap((q) => q.clareiras), FIXAS: [[65, 61], [73, 66], [65, 71]].map(([x, z]) => ({ especie: 'calango-de-pedra', x, z })), // o ninho da ruína
  ESPECIES: [['guara-rubro', 4], ['tartaruga-coral', 8], ['carcara-ligeiro', 6], ['lobo-guara', 5], ['calango-de-pedra', 1]],
  antes({ cadaUm, fecha }) {
    cadaUm((x, z) => Math.abs(Math.hypot(x - RUINA.x, z - RUINA.z) - RUINA.r) < 1 && !naEntrada(x, z)); // a roda fecha tudo, menos a entrada de 4 quadradinhos
    for (const c of COLUNAS) fecha(c.x, c.z, 0.75);
    for (const [x, z, r] of [[RUINA.x, RUINA.z, 1.2], [RUINA.x - 1.6, RUINA.z + 6.6, 0.7], [RUINA.x + 6.4, RUINA.z - 3.2, 0.7]]) fecha(x, z, r); // ninhos
  },
  pontos: () => [...ZONAS.map((q) => ({ nome: q.nome, x: (q.clareiras[0] || [65, 66])[0], z: (q.clareiras[0] || [65, 66])[1] })), { nome: 'Porta da Ruína', x: 58, z: 66 }],
});
export default planta;
export const { anda, altura, solo, coisas, mata, covas, pontos } = planta;
