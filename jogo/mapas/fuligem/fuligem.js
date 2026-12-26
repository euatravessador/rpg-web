// Campo de Fuligem, a saída de cima de Cinzal: planície de cinza clara, troncos queimados e os primeiros vulcõezinhos.
import P from './planta.js';
import { montarMapa } from '../comum/mapa.js';
import { cor } from '../comum/areia.js';
import { tema } from '../comum/lava.js';

export const criarFuligem = async (THREE) => montarMapa(THREE, P, tema(
  { pedra: [cor('#453f40'), cor('#807775')], topo: cor('#989090'), brasa: 0.12, vento: { corre: [1.4, 0.3], forca: 0.4, cor: cor('#b5aeab') } },
  { semente: 41, cela: 20, chao: { trilha: [0.52, 0.45, 0.40] }, luz: { forca: 2.5, chao: 0xa88f88 } }));
