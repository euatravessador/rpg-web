// Planta das Dunas Douradas (saída de cima de Miragem): entra-se pelo sul; a trilha abre logo para a direita e sobe em S entre cristas de areia.
// A face íngreme das dunas não se sobe: anda-se em volta. O comum está em ../comum/planta.js.
import { criarPlanta, faixa, ruido, s01 } from '../comum/planta.js';
import { AVISOS } from '../comum/placas.js';
import { cor, murinhos } from '../comum/areia.js';

export const OASIS = { x: 17, z: 34, rx: 7.5, rz: 4.8 };
const naAgua = (x, z) => (Math.hypot((x - OASIS.x) / OASIS.rx, (z - OASIS.z) / OASIS.rz) - 1) * 5.2 + (ruido(x / 2.4, z / 2.4) - 0.5) * 1;
const TRILHAS = [
  { l: 3, p: [[40.5, 104], [40.5, 80], [41, 69], [47, 61.5], [57, 59], [67, 54], [70, 46], [64, 39], [53, 37], [45, 31], [47, 22], [56, 16], [66, 11]] },
  { l: 2.2, p: [[53, 37], [42, 41], [33, 42], [27, 39]] },
  { l: 2, p: [[47, 22], [38, 15.5], [27, 14]] },
];
const trilha = TRILHAS.map((t) => faixa(t.p, t.l)), daTrilha = (x, z) => Math.min(...trilha.map((t) => t.d(x, z)));
export function duna(x, z) { // cristas compridas e tortas: sobe devagar do noroeste e cai depressa para o sudeste
  const u = (x * 0.42 + z * 0.9) / 15 + 0.9 * ruido(x / 17 + 3, z / 17 + 1), f = ((u % 1) + 1) % 1, perfil = f < 0.7 ? (f / 0.7) ** 1.5 : ((1 - f) / 0.3) ** 1.15, alto = s01((ruido(x / 10 + 20, z / 10 + 40) - 0.26) * 3);
  return 4.3 * perfil * alto * s01((daTrilha(x, z) - 0.6) / 4.5) + 0.5 * ruido(x / 5, z / 5);
}
export default criarPlanta({
  id: 'dunas', nome: 'Dunas Douradas', cidade: 'miragem', aviso: AVISOS.dunas, lado: 'sul', placa: [38.5, 8.5], placaCidade: [38.5, 5.5], muro: 5, muroL: 48, VOLTA: { x: 38, z: 3 }, semente: 3107, naAgua, beira: 3.4, borda: 0.9, ingreme: 0.58, mata: 0.12,
  base: { tom: cor('#dabd88'), terra: 0, capim: [0.12, 0.34] }, arvores: ['penedo', 'cacto', 'penedo'], miudos: ['seixal', 'agave', 'arbusto', 'seixal'], arvoredo: [0.05, 0.012],
  ZONAS: [
    { id: 'estrada', nome: 'Estrada de Miragem', x: 40, z: 74, rx: 26, rz: 9, tom: cor('#cbb086'), terra: 0.12, capim: [0.18, 0.32], flor: 2, arvores: ['cacto', 'penedo'], marcos: [['vasos', 2, 0], ['cacto', 4, 0.4]] },
    { id: 'cristas', nome: 'Cristas Altas', x: 58, z: 48, rx: 24, rz: 15, tom: cor('#e2c68e'), terra: 0, capim: [0.05, 0.3], flor: 2, arvores: ['penedo'], marcos: [['costelas', 1, 2.2, 5]] },
    { id: 'oasis', nome: 'Oásis Pequeno', x: 18, z: 35, rx: 13, rz: 10, tom: cor('#c8b27e'), terra: 0, capim: [0.75, 0.46], flor: 0.62, arvores: ['palmeira'], marcos: [['palmeira', 7, 0.4, 2.2, 4], ['agave', 6, 0]] },
    { id: 'ossario', nome: 'Ossário', x: 24, z: 57, rx: 17, rz: 9, tom: cor('#dec596'), terra: 0, capim: [0.06, 0.3], flor: 2, arvores: ['penedo'], marcos: [['ossada', 4, 1, 4], ['caveirinha', 7, 0, 3], ['galhada', 2, 0.4, 4]] },
    { id: 'sopro', nome: 'Alto do Sopro', x: 46, z: 12, rx: 32, rz: 13, tom: cor('#e6cd98'), terra: 0, capim: [0.05, 0.3], flor: 2, arvores: ['penedo', 'cacto'], marcos: [['loca', 3, 1.7, 8], ['penedo', 4, 0.6, 5]] },
  ],
  morro: duna, TRILHAS,
  ALTOS: [{ nome: 'Pedra do Vigia', p: [[14, 9], [22, 5.5], [32, 6], [34, 10], [27, 11], [20, 15], [15, 21], [9, 20], [8, 13]], h: 2.9, semente: 2.1, musgo: '#dcc493', cor: ['#cfa777', '#93694a'], SUBIDA: { em: [13, 21], rumo: 0.35, l: 2.2, comp: 5.4, tipo: 'rampa' }, covas: [[13, 14], [25, 8]] }],
  GRANDES: [{ t: 'casa', x: 48.5, z: 72, w: 4.6, d: 3.8, h: 2.7, cupula: 1.2, fecho: 2.9 }, { t: 'poco', x: 34, z: 69.5, r: 0.3, fecho: 1.5 }, { t: 'costelas', x: 27.5, z: 56.5, r: 0.5, e: 1.25, fecho: 3.2 }, { t: 'palmeira', x: 52.5, z: 74, fecho: 0.5, v: 0.6, r: 1 }, ...murinhos([[43.5, 77.5, 43.5, 70], [37, 77.5, 37, 75], [44.5, 67.5, 52.5, 67.5]])],
  ESPECIES: [[null, 27]],
  pontos: () => [{ nome: 'Oásis Pequeno', x: 27, z: 38 }, { nome: 'Alto do Sopro', x: 64, z: 12 }],
});
