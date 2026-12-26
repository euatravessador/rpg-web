// Rios de Brasa, a saída de baixo de Cinzal: rocha ferrugem cortada por rios de lava, com oito pontes de metal.
import P from './planta.js';
import { montarMapa } from '../comum/mapa.js';
import { cor } from '../comum/areia.js';
import { tema, vulcao } from '../comum/lava.js';

function extras(A) { // o vulcão do meio escorre dos dois lados
  const v = vulcao(39.6, 61, 4, 3.8, -1.57), y = A.P.altura(v.x, v.z), pts = []; for (let k = 0; k <= 12; k++) { const t = 0.12 + (k / 12) * 1.12, h = t < 0.24 ? 0.86 : Math.max(0, 1 - (t - 0.24) / 0.76) ** 1.35; pts.push([v.x - v.e * t, t > 0.98 ? A.P.AGUA + 0.05 + Math.max(0, 1.05 - t) * 3 : y + v.h * h + 0.17, v.z + 0.15 * Math.sin(k), 0.7 + 0.5 * t]); } A.lavas.push({ pts, v: 0.5 });
}
export const criarBrasa = async (THREE) => montarMapa(THREE, P, tema(
  { pedra: [cor('#3f3535'), cor('#7a6963')], topo: cor('#8b7a72'), brasa: 0.55 },
  { semente: 67, cela: 20, extras, chao: { trilha: [0.50, 0.40, 0.33] }, luz: { ceu: 0xe6dcda, chao: 0xa8705c } }));
