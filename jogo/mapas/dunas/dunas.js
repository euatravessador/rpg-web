// Dunas Douradas, a saída de cima de Miragem: cristas altas de areia clara, ossadas e um oásis pequeno.
import P, { OASIS } from './planta.js';
import { montarMapa } from '../comum/mapa.js';
import { cor, tema } from '../comum/areia.js';

function plantio({ rnd, planto, matriz, P }) { // junco e aguapé do oásis
  for (let i = 0; i < 300; i++) { const a = rnd() * 6.283, d = 0.8 + rnd() * 0.35, x = OASIS.x + Math.sin(a) * OASIS.rx * d, z = OASIS.z + Math.cos(a) * OASIS.rz * d, q = P.naAgua(x, z); if (q > -0.3 && q < 0.7 && P.ruido(x / 2.5, z / 2.5) > 0.4) planto('capim', matriz(x, P.AGUA - 0.1, z, rnd() * 6, 0.6, 1.1 + rnd() * 0.7, 0.6), [0.30, 0.33, 0.13], x, z); else if (q < -1 && i % 3 === 0) { const t = 0.18 + rnd() * 0.18; planto('folha', matriz(x, P.AGUA + 0.03, z, a, t, 1, t), [0.33, 0.42, 0.22], x, z); } }
}
export const criarDunas = async (THREE) => montarMapa(THREE, P, tema(
  { areia: cor('#d6ba88'), pedra: [cor('#9c7250'), cor('#d2ab7c')], pedra2: [cor('#a77c57'), cor('#dcb98a')], bloco: [cor('#a48a65'), cor('#d5bd92')], palma: ['#87905a', '#c3bf82'] },
  { semente: 71, cela: 20, plantio, flores: ['#d98f86', '#efe2c4', '#d9b45c', '#d98f86', '#efe2c4'], chao: { trilha: [0.64, 0.46, 0.27], margem: [0.44, 0.35, 0.19] }, agua: { escura: [0.16, 0.40, 0.42], clara: [0.38, 0.60, 0.56], corre: 0.01 }, luz: { de: [-24, 40, 14], brilho: 2.5, forca: 1.95 } }));
