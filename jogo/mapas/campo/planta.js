// Planta do Campo dos Ipês (saída sul): riacho com lagoa, duas pontes e a ruína do chefe. O que é comum está em ../comum/planta.js.
import { criarPlanta, ruido } from '../comum/planta.js';

export const RUINA = { x: 68, z: 66.5, r: 9.6 }; // roda de pedra do chefe; a entrada fica a oeste
// tom: multiplica o verde do chão. terra: quanto o solo aparece. capim: tufos por quadradinho e altura. clareiras: lugares sem árvore, onde podem nascer bichos.
const ZONAS = [
  { id: 'ipes', nome: 'Campo dos Ipês', x: 40, z: 18, rx: 19, rz: 15, tom: [1.04, 1.07, 0.98], terra: 0, capim: [1.0, 0.36], arvores: ['ipe', 'ipe', 'ipe', 'arvore'], marcos: [['toca', 9, 0.8]], flor: 0.55, clareiras: [[28, 9], [52, 10], [46, 19], [31, 19], [25, 28], [39, 28], [48, 29]] },
  { id: 'vereda', nome: 'Vereda dos Buritis', x: 67, z: 20, rx: 13, rz: 15, tom: [0.74, 0.93, 0.88], terra: 0, capim: [1.6, 0.5], arvores: ['buriti', 'arvore'], marcos: [['buriti', 20, 0.4, 2, 6]], clareiras: [[61, 7], [72, 8], [58, 17], [67, 17], [76, 18], [56, 26]] },
  { id: 'pouso', nome: 'Pouso do Carcará', x: 10, z: 20, rx: 13, rz: 19, tom: [1.42, 1.13, 1.1], terra: 0.48, capim: [0.9, 0.42], arvores: ['seca', 'pequi', 'pedra'], marcos: [['poleiro', 6, 1.3], ['seca', 9, 0.4]], clareiras: [[16, 8], [5, 12], [16, 18], [6, 23], [16, 28], [5, 33]] },
  { id: 'dourado', nome: 'Campo Dourado', x: 56, z: 46, rx: 24, rz: 10, tom: [1.68, 1.22, 0.86], terra: 0.06, capim: [2.3, 0.72], arvores: ['pequi', 'ipe-rosa'], marcos: [['cupim', 13, 0.45], ['lobeira', 10, 0.5]], clareiras: [[45, 43], [55, 39], [65, 41], [75, 39], [52, 49], [62, 51], [73, 49], [42, 53]] },
  { id: 'capinzal', nome: 'Capinzal', x: 13, z: 62, rx: 16, rz: 16, tom: [0.84, 1.04, 0.68], terra: 0, capim: [2.7, 0.92], arvores: ['arvore', 'ipe-branco', 'arvore'], marcos: [['moita', 15, 0.8]], clareiras: [[24, 50], [13, 51], [4, 57], [15, 62], [25, 60], [6, 68], [17, 73]] },
  { id: 'lajedo', nome: 'Lajedo', x: 41, z: 69, rx: 13, rz: 11, tom: [1.5, 1.08, 1.05], terra: 0.86, capim: [0.35, 0.36], arvores: ['pedra', 'mandacaru', 'pequi'], marcos: [['laje', 9, 1.5], ['mandacaru', 9, 0.4]], flor: 2, clareiras: [[36, 62], [28, 71], [38, 73], [46, 64], [49, 75]] },
  { id: 'ruina', nome: 'Ruína do Boitatá', x: 68, z: 66.5, rx: 12, rz: 10, tom: [0.82, 0.68, 0.74], terra: 0.8, capim: [0.22, 0.3], arvores: ['queimada', 'pedra'], flor: 2, clareiras: [] },
];
// Riacho de leste a oeste, com uma lagoa na vereda
export const riachoZ = (x) => 36 + 3 * Math.sin(x / 13) - 0.1 * (x - 36);
export const riachoL = (x) => 1.7 + 3.3 * Math.exp(-(((x - 67) / 6.5) ** 2));
export const naEntrada = (x, z) => x < RUINA.x && Math.abs(z - 66.5) < 2.1;
export const COLUNAS = Array.from({ length: 6 }, (_, k) => { const a = 0.52 + (k * Math.PI) / 3; return { x: RUINA.x + Math.sin(a) * 6.6, z: RUINA.z + Math.cos(a) * 6.6, v: [1, 0.35, 0.8, 0.55, 1, 0.45][k] }; });

const planta = criarPlanta({
  id: 'campo', nome: 'Campo dos Ipês', lado: 'norte', VOLTA: { x: 31, z: 75 }, semente: 4021, ZONAS, RODA: RUINA, arvores: ['arvore', 'pequi', 'ipe'],
  naAgua: (x, z) => Math.abs(z - riachoZ(x)) - riachoL(x) + (ruido(x / 2.3, z / 2.3) - 0.5) * 0.7, // negativo = dentro
  morro: (x, z) => 3.8 * (ruido(x / 12 + 3, z / 12 + 8) - 0.3) + 0.7 * (ruido(x / 4.5, z / 4.5) - 0.5),
  PONTES: [{ nome: 'Ponte do Riacho', x: 36, z: riachoZ(36), l: 3, r: 4.2 }, { nome: 'Pinguela', x: 12, z: riachoZ(12), l: 2, r: 4 }],
  TRILHAS: [
    { l: 2.9, p: [[40, -24], [40, 0], [40, 12], [37, 22], [36, 33], [36, 42], [38, 50], [40, 58], [45, 65], [52, 67], [60, 66.5]] },
    { l: 2.2, p: [[39.5, 14], [50, 16], [60, 21], [70, 19]] },
    { l: 2.2, p: [[37, 22], [27, 21], [15, 23], [12, 33], [12, 47], [13, 57]] },
    { l: 2.2, p: [[38, 50], [27, 54], [13, 57], [10, 66]] },
    { l: 2, p: [[37.5, 47], [48, 46], [60, 45], [71, 44]] },
  ],
  CLAREIRAS: ZONAS.flatMap((q) => q.clareiras), CHEFE: { especie: 'boitata', x: 65, z: 66, raio: 4 },
  ESPECIES: [['carcara-ligeiro', 9], ['lobo-guara', 8], ['calango-de-pedra', 7]],
  antes({ cadaUm, fecha, poe }) {
    cadaUm((x, z) => Math.abs(Math.hypot(x - RUINA.x, z - RUINA.z) - RUINA.r) < 1 && !naEntrada(x, z)); // a roda fecha tudo, menos a entrada de 4 quadradinhos
    for (const c of COLUNAS) fecha(c.x, c.z, 0.75);
    fecha(RUINA.x, RUINA.z, 1.2); // fogueira do centro
    // aviso antes da entrada: braseiros, estacas com pano vermelho, ossada e troncos queimados
    for (const [t, x, z] of [['braseiro', 55.5, 63.5], ['braseiro', 55.5, 69.5], ['estaca', 52.5, 63.5], ['estaca', 52.5, 70.5], ['ossada', 50.5, 71.5], ['queimada', 55.5, 60.5], ['queimada', 56.5, 73.5], ['queimada', 49.5, 61.5]])
      if (!poe(t, x, z, { fecho: t === 'ossada' ? 1 : 0.45, folga: 1, ruina: true, trilha: 0.1 })) throw new Error('campo: sem lugar para ' + t);
  },
  pontos: () => [...ZONAS.map((q) => ({ nome: q.nome, x: (q.clareiras[0] || [65])[0], z: (q.clareiras[0] || [0, 66])[1] })), { nome: 'Porta da Ruína', x: 58, z: 66 }],
});
export default planta;
export const { anda, altura, solo, coisas, mata, covas, pontos } = planta;
