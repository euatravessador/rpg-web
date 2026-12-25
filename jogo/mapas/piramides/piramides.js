// Pirâmides Soterradas, a saída da esquerda de Miragem: fim de tarde, patamares de areia escura e só as pontas de fora.
import P from './planta.js';
import { montarMapa } from '../comum/mapa.js';
import { cor, tema } from '../comum/areia.js';

export const criarPiramides = async (THREE) => montarMapa(THREE, P, tema(
  { areia: cor('#c09c60'), pedra: [cor('#6b533a'), cor('#ac8c5c')], pedra2: [cor('#7a6044'), cor('#bb9a66')], bloco: [cor('#937a58'), cor('#d2b98c')], vento: { corre: [-3.4, 1], forca: 0.5 } },
  { semente: 113, cela: 20, chao: { trilha: [0.60, 0.44, 0.25] }, luz: { ceu: 0xf6e6d2, chao: 0xa98a62, de: [-26, 34, 62], sol: 0xffdfae, brilho: 2.3, forca: 1.75 } }));
