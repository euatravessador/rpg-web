// Rochedos do Vento, a saída da direita de Miragem: arenito alaranjado em mesas e paredões, arcos por cima do caminho, agulhas e locas.
import P from './planta.js';
import { montarMapa } from '../comum/mapa.js';
import { cor, tema } from '../comum/areia.js';

export const criarRochedos = async (THREE) => montarMapa(THREE, P, tema(
  { areia: cor('#cc9a68'), pedra: [cor('#83503a'), cor('#c98f66')], pedra2: [cor('#96634a'), cor('#dcab7c')], bloco: [cor('#96634a'), cor('#d2a57c')], vento: { corre: [4, 0.6], forca: 0.42 } },
  { semente: 83, cela: 20, chao: { trilha: [0.76, 0.52, 0.31] }, luz: { chao: 0xcf9c74, de: [-14, 48, 74], brilho: 1.9, forca: 2.05 } }));
