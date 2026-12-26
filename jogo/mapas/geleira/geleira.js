// Geleira Partida, a saída da direita de Alvorada Branca: placas de gelo, fendas azuis, pontes de gelo, lago duro e cristais.
import P, { LAGO } from './planta.js';
import { montarMapa } from '../comum/mapa.js';
import { cor } from '../comum/areia.js';
import { tema } from '../comum/gelo.js';

export const criarGeleira = async (THREE) => montarMapa(THREE, P, tema({ flocos: 200, gelo: [cor('#4a83b0'), cor('#a2cfe4')] }, { semente: 93, cela: 20,
  glslChao: `{ // lago congelado: liso, com trincas longas
    vec2 q = (vChao - vec2(${LAGO.x.toFixed(1)}, ${LAGO.z.toFixed(1)})) / vec2(${LAGO.rx.toFixed(1)}, ${LAGO.rz.toFixed(1)}); float d = length(q) + (gr2.a - 0.5) * 0.16, l = smoothstep(1.02, 0.96, d);
    vec2 u = vChao + 1.4 * sin(vChao.yx * 0.55); float t1 = smoothstep(0.045, 0.0, abs(fract(u.x * 0.13 + u.y * 0.07) - 0.5)), t2 = smoothstep(0.035, 0.0, abs(fract(u.y * 0.17 - u.x * 0.06) - 0.5));
    vec3 g = mix(vec3(0.17, 0.36, 0.51), vec3(0.30, 0.51, 0.63), smoothstep(0.2, 0.9, d + (mk.a - 0.5) * 0.7)); g = mix(g, vec3(0.62, 0.77, 0.86), clamp(t1 + t2, 0.0, 1.0) * 0.55); cor = mix(cor, g, l); cor = mix(cor, vec3(0.60, 0.72, 0.80), smoothstep(0.07, 0.0, abs(d - 1.0)) * 0.6); }` }));
