// Planta do Vale das Tumbas (saída de baixo de Miragem): entra-se pelo norte. É uma garganta só, que vai e volta entre dois paredões:
// primeiro para o oeste, depois para o leste, e o fundo do vale fica embaixo. No Terraço dos Reis só se sobe pelo fundo. O comum está em ../comum/planta.js.
import { criarPlanta, ruido } from '../comum/planta.js';
import { AVISOS } from '../comum/placas.js';
import { cor, murinhos } from '../comum/areia.js';

const PEDRA = ['#c2ab86', '#7d6a50'], TOPO = '#cbb68f';
export const PORTAS = [[33, 36], [45, 36], [58, 36], [68, 36], [16, 60], [36, 60], [47, 60]]; // onde procurar a beira sul do paredão
export default criarPlanta({
  id: 'tumbas', nome: 'Vale das Tumbas', cidade: 'miragem', aviso: AVISOS.tumbas, lado: 'norte', placa: [42.5, 8.5], placaCidade: [38.5, 5.5], muro: 5, muroL: 48, VOLTA: { x: 31, z: 75 }, semente: 5353, naAgua: () => 99, beira: 3.4, borda: 1.3, mata: 0.2,
  base: { tom: cor('#c2aa80'), terra: 0.12, capim: [0.1, 0.32] }, arvores: ['penedo', 'cubos', 'penedo'], miudos: ['seixal', 'cubos', 'seixal', 'arbusto'], arvoredo: [0.08, 0.025],
  ZONAS: [
    { id: 'porta', nome: 'Porta do Vale', x: 44, z: 9, rx: 34, rz: 11, tom: cor('#cbb084'), terra: 0.1, capim: [0.16, 0.34], flor: 2, arvores: ['penedo', 'cacto'], marcos: [['coluna', 5, 0.7, 4], ['vasos', 3, 0], ['cacto', 4, 0.4]] },
    { id: 'curva', nome: 'Curva do Vento', x: 10, z: 28, rx: 11, rz: 15, tom: cor('#bfa273'), terra: 0.05, capim: [0.14, 0.32], flor: 2, arvores: ['penedo'], marcos: [['deitada', 3, 0], ['caveirinha', 3, 0], ['galhada', 2, 0.4]] },
    { id: 'reis', nome: 'Rua dos Reis', x: 50, z: 41, rx: 30, rz: 8, tom: cor('#bda67f'), terra: 0.72, capim: [0.02, 0.3], flor: 2, arvores: ['coluna', 'cubos'], marcos: [['coluna', 8, 0.7, 3.4], ['deitada', 3, 0, 4], ['cubos', 6, 0]] },
    { id: 'fundo', nome: 'Fundo do Vale', x: 40, z: 69, rx: 36, rz: 10, tom: cor('#ad9470'), terra: 0.34, capim: [0.03, 0.3], flor: 2, arvores: ['penedo', 'coluna'], marcos: [['buraco', 5, 1.5, 7], ['coluna', 5, 0.7, 4], ['ossada', 3, 1, 5], ['cubos', 6, 0]] },
  ],
  morro: (x, z) => 2.2 * (ruido(x / 10 + 5, z / 10 + 8) - 0.32) + 0.5 * (ruido(x / 4, z / 4) - 0.5),
  TRILHAS: [
    { l: 3, p: [[40.5, -24], [40.5, 0], [40.5, 8], [36, 14.5], [26, 16], [14, 17], [9.5, 25], [11, 35], [20, 40], [36, 40.5], [54, 40], [66, 41], [71.5, 48], [70, 59], [62, 67], [48, 69.5], [34, 68], [23, 68]] },
    { l: 2.2, p: [[36, 14.5], [50, 14], [66, 13]] },
    { l: 2, p: [[24, 68], [24.5, 61], [25, 53]] },
  ],
  ALTOS: [
    { p: [[18, 22], [30, 20], [46, 21], [60, 19.5], [82, 20], [92, 20], [92, 36], [80, 36], [66, 34.5], [52, 35.5], [38, 34], [26, 35], [17, 32], [15, 27]], h: 5.6, semente: 1.9, musgo: TOPO, cor: PEDRA },
    { nome: 'Terraço dos Reis', p: [[-12, 46], [4, 46.5], [18, 46], [34, 47.5], [48, 46], [62, 47], [64, 52], [60, 58], [46, 58.5], [30, 57.5], [14, 58.5], [-12, 58]], h: 3.8, semente: 4.4, musgo: TOPO, cor: PEDRA, SUBIDA: { em: [24.5, 58], rumo: 0, l: 2.4, comp: 7.4, tipo: 'escada' }, covas: [[15, 52], [40, 52], [55, 52]] },
  ],
  GRANDES: [
    { t: 'estatua', x: 26.5, z: 44, r: 0.15, v: 0.3, fecho: 1.9 }, { t: 'estatua', x: 52, z: 44.6, r: -0.1, v: 0.7, quebra: 'cabeca', fecho: 2 }, { t: 'estatua', x: 73.5, z: 40, r: -0.5, v: 0.5, quebra: 'braco', fecho: 1.9 }, { t: 'estatua', x: 10, z: 65, r: 0.4, v: 0.2, quebra: 'cabeca', fecho: 2 }, { t: 'estatua', x: 57.5, z: 63.5, r: -0.3, v: 0.9, fecho: 1.9 },
    { t: 'cabecona', x: 37, z: 74, r: 0.35, e: 1.1, fecho: 2.9 }, { t: 'casa', x: 47.5, z: 7, w: 4.6, d: 3.8, h: 2.8, cupula: 1.1, fecho: 2.9 }, { t: 'poco', x: 34, z: 9, r: -0.4, fecho: 1.5 }, { t: 'tenda', x: 54, z: 10, r: -0.2, v: 0.8, fecho: 1.9 }, ...murinhos([[37, 2.5, 37, 4], [43.5, 2.5, 43.5, 6], [43.5, 10.5, 50, 10.5]]),
  ],
  limpo: (x, z) => PORTAS.some(([a, b]) => Math.abs(x - a) < 2.8 && z > b - 2 && z < b + 5),
  antes: ({ cadaUm, ALTOS }) => cadaUm((x, z) => PORTAS.some(([a, b]) => Math.abs(x - a) < 3.2 && Math.abs(z - b) < 5) && ALTOS.some((q) => { const s = q.d(x, z); return s > 0 && s < 2.2; })), // as fachadas avançam do paredão
  ESPECIES: [[null, 24]],
  pontos: () => [{ nome: 'Rua dos Reis', x: 54, z: 40 }, { nome: 'Fundo do Vale', x: 40, z: 69 }],
});
