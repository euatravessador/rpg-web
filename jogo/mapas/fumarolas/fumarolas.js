// Morro das Fumarolas, a saída da direita de Cinzal: patamares de basalto em colunas, poças de lava e buracos que soltam fumaça.
import P from './planta.js';
import { montarMapa } from '../comum/mapa.js';
import { cor } from '../comum/areia.js';
import { tema } from '../comum/lava.js';

function extras(A) { // a lava do segundo patamar desce pela frente do morro até a poça
  const y = 1.9; A.lavas.push({ v: 0.6, pts: [[43, y + 0.1, 40, 1.2], [43, y + 0.1, 42.6, 1.4], [43, y + 0.02, 44, 1.5], [43, y - 0.5, 44.8, 1.5], [43, 0.4, 45.1, 1.6], [43, -0.35, 45.6, 1.8], [43, A.P.AGUA + 0.03, 47, 2]] }); A.lavas.push({ disco: [43, y + 0.09, 39.6, 1] });
}
export const criarFumarolas = async (THREE) => montarMapa(THREE, P, tema(
  { pedra: [cor('#3b3537'), cor('#756c6b')], topo: cor('#867d7a'), brasa: 0.3 },
  { semente: 59, cela: 20, extras, chao: { trilha: [0.47, 0.40, 0.35] } }));
