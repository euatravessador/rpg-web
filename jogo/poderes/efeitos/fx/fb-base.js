// Punhos do Socador: punho fechado de lado, virado para a direita, com quatro dedos, polegar, faixa no pulso e soqueira.
import { carimbo } from './mt-base.js';
// e = escuro, m = meio, c = claro, b = brilho, f = ferro, F = brilho do ferro
const PUNHO = [
  '.........cccccc......',
  '.......ccbbbbbbcfF...',
  '......cccccccccmffF..',
  '.....cccceeeeeeeeff..',
  '.....ccccbbbbbbbcfF..',
  'ccc.cccccccccccccffF.',
  'bcmccccceeeeeeeeeffF.',
  'bcmcccccbbbbbbbbcffF.',
  'bcmccceeeeecccccmfff.',
  'ccmccebbbbbeeeeeeff..',
  'cmmccebcccccebbbcfF..',
  'cmmcceccccccecccmffF.',
  'cmmmcceccccmeeeeefff.',
  'mmmmmcceeeeebbbbcfF..',
  'mm..mmmmmmcccccmmff..',
  '......mmmmmmmmmmff...',
  '........eeeeeeee.....',
];
// Punho em (x, y), apontado para o ângulo `giro` da tela; cor = [escuro, meio, claro, brilho, ferro, brilho do ferro].
export function punho(p, x, y, giro, esc, cor) {
  carimbo(p, PUNHO, { e: cor[0], m: cor[1], c: cor[2], b: cor[3], f: cor[4] ?? cor[1], F: cor[5] ?? cor[3] }, x, y, giro, esc * 0.8, Math.cos(giro) < -0.01, 12, 8);
}
