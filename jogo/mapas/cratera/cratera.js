// Boca do Vulcão, a saída da esquerda de Cinzal: montanha em dois anéis, lago de lava na cratera e a cascata que transborda até o sopé.
import P, { C } from './planta.js';
import { montarMapa } from '../comum/mapa.js';
import { cor } from '../comum/areia.js';
import { tema } from '../comum/lava.js';

function extras(A) {
  const s = Math.sin(C.canal), c = Math.cos(C.canal), em = (r, y, w) => [C.x + s * r, y, C.z + c * r, w], L = C.lago; A.lavas.push({ disco: [C.x, L, C.z, 12.2] });
  A.lavas.push({ v: 0.7, pts: [em(10.5, L + 0.03, 2.6), em(13, L + 0.02, 2.7), em(16, L, 2.8), em(19, L - 0.05, 2.8), em(22, L - 0.1, 2.9), em(23.6, L - 0.18, 2.9), em(24.5, L - 0.6, 2.9), em(25, 1.4, 3), em(25.3, 0.4, 3.2), em(25.9, -0.3, 3.4), em(27.5, A.P.AGUA + 0.04, 3.4)] });
  const q = A.P.ALTOS[1]; for (const [a, l] of [[2.2, 1.2], [4.1, 1]]) { const p = (r, y, w) => [C.x + Math.sin(a) * r, y, C.z + Math.cos(a) * r, w]; A.lavas.push({ v: 0.6, pts: [p(12.4, q.h + 0.05, l * 0.8), p(11.2, q.h + 0.05, l), p(10.55, q.h - 0.35, l), p(10.25, 4.2, l), p(10.05, 3.5, l), p(9.85, L + 0.05, l), p(9.5, L - 0.05, l)] }); } // filetes que caem da beira para o lago
  for (const a of [0.6, 1.9, 2.9, 4.6, 5.6]) A.fumos.push([C.x + Math.sin(a) * 8.4, L, C.z + Math.cos(a) * 8.4, 0.7]);
}
export const criarCratera = async (THREE) => montarMapa(THREE, P, tema(
  { pedra: [cor('#382f31'), cor('#6f605c')], topo: cor('#7f706b'), brasa: 0.6 },
  { semente: 73, cela: 20, extras, chao: { trilha: [0.46, 0.37, 0.32] }, luz: { ceu: 0xddd2d4, chao: 0xa5664f, brilho: 1.7, forca: 2.3 },
    glslChao: `{ float dc = length(vChao - vec2(${C.x.toFixed(1)}, ${C.z.toFixed(1)})); cor += vec3(0.30, 0.07, 0.02) * smoothstep(3.4, 0.0, abs(dc - 8.4)); }` }));
