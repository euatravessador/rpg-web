// Campo da Nevasca, a saída de cima de Alvorada Branca: neve em ondas, poucos iglus vazios, trenó quebrado e pegadas.
import P from './planta.js';
import { montarMapa } from '../comum/mapa.js';
import { tema } from '../comum/gelo.js';

export const criarNevasca = async (THREE) => montarMapa(THREE, P, tema({ flocos: 420, queda: [1.8, 1.7, 0.4], vento: { corre: [3.6, 0.7], forca: 0.45 } }, { semente: 87, cela: 20, luz: { de: [-30, 34, 26], brilho: 2.2, forca: 1.95 } }));
