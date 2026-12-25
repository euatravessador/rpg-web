// Figuras da Lâmina: a sombra encapuzada que corta e a adaga. Desenho nosso.
import { cores, hex, carimbo } from './mt-base.js';
export const ROXO = cores('#2e2543', '#4a3b66', '#6e5b90', '#a08fbe', '#d6cbe4', '#fbf6f4'), TINTA = hex('#221a35');
// Sombra com os pés em (x, y), virada para `lado`; `corte` 0 a 1 estica o braço.
export function vulto(q, x, y, lado, corte, cor = ROXO, e = 1) {
  const P = (l) => l.map(([a, b]) => [x + a * lado * e, y + b * e]), av = corte * 4;
  q.poly(P([[-15 + av * 0.5, -1], [-11, -14], [-6 + av, -25], [3 + av, -27], [7 + av, -17], [4 + av, -8], [10 + av, 0], [5 + av, 0], [0, -8], [-4, 0], [-8, 0], [-9, -4]]), cor[0]);
  q.poly(P([[-8, -12], [-4 + av, -25], [2 + av, -25], [2 + av, -14], [-3, -7]]), cor[1]);
  q.poly(P([[-6 + av, -25], [-5 + av, -33], [1 + av, -39], [8 + av, -33], [8 + av, -27], [3 + av, -23]]), cor[0]);
  q.poly(P([[-4 + av, -28], [-3 + av, -33], [1 + av, -37], [4 + av, -34], [1 + av, -28]]), cor[1]);
  q.px(x + (5 + av) * lado * e, y - 30 * e, cor[5]); q.px(x + (7 + av) * lado * e, y - 30 * e, cor[5]);
  q.poly(P([[4 + av, -22], [12 + corte * 6, -20 + corte * 3], [12 + corte * 6, -17 + corte * 3], [4 + av, -17]]), cor[1]);
  q.poly(P([[12 + corte * 6, -21 + corte * 3], [25 + corte * 8, -17 + corte * 4], [12 + corte * 6, -16 + corte * 3]]), cor[4]);
}
const ADAGA = ['...f.............', '...ff.bbbbbbb....', 'cccfFbbbbbbbbbbb.', 'eeefFmmmmmmmmmmmm', '...ff.mmmmmmm....', '...f.............'];
export const adaga = (q, x, y, giro, esc = 1, cor = ROXO) => carimbo(q, ADAGA, { c: cor[2], e: cor[1], f: hex('#b98a58'), F: hex('#ecc98a'), b: cor[5], m: cor[3] }, x, y, giro, esc, false, 9, 3);
