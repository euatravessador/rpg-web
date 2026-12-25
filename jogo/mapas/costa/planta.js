// Planta da Costa dos Coqueiros (saída leste): entra-se pelo oeste e anda-se até o mar. O comum está em ../comum/planta.js.
import { criarPlanta, ruido } from '../comum/planta.js';

export const marX = (z) => 63 + 4.5 * Math.sin(z / 10 + 0.6) + 2 * Math.sin(z / 4.7) - 9 * Math.exp(-(((z - 57) / 7) ** 2)); // onde a água começa
const LAGOA = { x: 32, z: 20, rx: 8.5, rz: 4.2 };
const naAgua = (x, z) => Math.min(marX(z) - x, (Math.hypot((x - LAGOA.x) / LAGOA.rx, (z - LAGOA.z) / LAGOA.rz) - 1) * 4.6) + (ruido(x / 2.3, z / 2.3) - 0.5) * 0.9;

export default criarPlanta({
  id: 'costa', nome: 'Costa dos Coqueiros', lado: 'oeste', muro: 2.5, muroL: 48, VOLTA: { x: 75, z: 37 }, semente: 7177, naAgua, fundo: 1.5, borda: 0.7, mata: 0.3,
  base: { tom: [1.1, 1.08, 0.86], terra: 0.45, capim: [0.7, 0.42] }, arvores: ['coqueiro', 'cajueiro', 'coqueiro'], miudos: ['restinga', 'pedrinha', 'concha', 'concha'], arvoredo: [0.24, 0.05],
  ZONAS: [
    { id: 'dunas', nome: 'Dunas', x: 18, z: 60, rx: 19, rz: 17, tom: [1.34, 1.2, 0.98], terra: 1, capim: [0.42, 0.5], flor: 0.84, arvores: ['restinga', 'coqueiro', 'cajueiro'], marcos: [['restinga', 18, 0.3, 2.2]] },
    { id: 'restinga', nome: 'Lagoa da Restinga', x: 27, z: 17, rx: 25, rz: 17, tom: [0.92, 1.02, 0.86], terra: 0.2, capim: [1.5, 0.5], flor: 0.62, arvores: ['cajueiro', 'cajueiro', 'coqueiro'], marcos: [['coqueiro', 8, 0.4, 2.2, 5], ['restinga', 12, 0.3, 2.2]] },
    { id: 'coqueiral', nome: 'Coqueiral', x: 45, z: 40, rx: 14, rz: 16, tom: [1.08, 1.1, 0.8], terra: 0.36, capim: [1.1, 0.42], arvores: ['coqueiro'], marcos: [['coqueiro', 16, 0.4, 2.4]] },
    { id: 'praia', nome: 'Praia do Trapiche', x: 65, z: 36, rx: 13, rz: 34, tom: [1.4, 1.26, 1.04], terra: 1, capim: [0.06, 0.3], flor: 2, arvores: ['coqueiro'], marcos: [['jangada', 4, 1.3, 7, 6], ['rochedo', 5, 1.2, 5, 7]] },
    { id: 'costao', nome: 'Costão', x: 51, z: 73, rx: 13, rz: 11, tom: [1.16, 1.12, 1], terra: 0.8, capim: [0.35, 0.4], flor: 2, arvores: ['rochedo', 'coqueiro'], marcos: [['rochedo', 9, 1.2, 3.4]] },
  ],
  morro: (x, z) => 3.4 * (ruido(x / 12 + 5, z / 12 + 1) - 0.32) + 1.5 * Math.exp(-(((x - 17) / 15) ** 4) - ((z - 61) / 13) ** 4) * (0.5 + 0.5 * Math.sin((x * 0.6 + z) / 4.4 + 2 * ruido(x / 9, z / 9))), // dunas em ondas
  PONTES: [{ nome: 'Trapiche', x: marX(37) + 5, z: 37, l: 2, r: 7.5, eixo: 'x', plano: true, h: 0.34 }],
  TRILHAS: [
    { l: 2.8, p: [[-24, 40.5], [0, 40.5], [12, 40.5], [24, 37], [36, 39], [48, 39], [marX(37) - 2, 37]] },
    { l: 2.2, p: [[23, 37], [19, 28], [20, 14], [31, 11], [44, 12], [54, 10]] },
    { l: 2.2, p: [[12, 40.5], [13, 52], [22, 62], [34, 66], [44, 68]] },
    { l: 2.2, p: [[36, 39], [38, 52], [34, 66]] },
  ],
  bosque: (x, z) => [[45, 27, 6, 3.4], [47, 49, 4.5, 4.5], [27, 47, 6, 3.4], [6, 22, 3.5, 7], [6, 64, 3, 8], [28, 74, 7, 3.4], [28, 30, 4, 3]].some(([a, b, c, d]) => Math.hypot((x - a) / c, (z - b) / d) + (ruido(x / 2.6, z / 2.6) - 0.5) * 0.6 < 1), tampa: 'restinga',
  ESPECIES: [['caranguejo-bau', 9], ['guara-rubro', 7], ['tartaruga-coral', 6]],
  pontos: ({ covas }) => [['Dunas', 1], ['Coqueiral', 11], ['Costão', 20]].map(([nome, i]) => ({ nome, x: covas[i].x, z: covas[i].z })),
});
