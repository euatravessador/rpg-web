// Abismo Branco, a saída da esquerda de Alvorada Branca: precipícios, trilha na beira, cachoeiras congeladas e a arena da Boiúna de Gelo.
import P, { ARENA } from './planta.js';
import { montarMapa } from '../comum/mapa.js';
import { cor } from '../comum/areia.js';
import { tema } from '../comum/gelo.js';

const G = [cor('#3f78a8'), cor('#9fcbe2')], NEVE = cor('#c6d6e2');
function cachoeira({ em, mist, P }, id, x, z, topo, base, w) { // cortina de colunas de gelo, larga em cima e agarrada embaixo
  const g = em(id, x, 0, z), n = Math.round(w / 0.42), h = topo - base; for (let k = 0; k < n; k++) { const u = (k + 0.5) / n - 0.5, v = P.ruido(k * 1.7 + x, 3), f = v > 0.78 ? 0.62 : 1, c = (a, b) => mist(mist(G[0], G[1], 0.25 + 0.75 * b), NEVE, b > 0.93 ? 0.8 : v * 0.25); g.tubo(u * w, topo - h * f, 0.35 + 0.5 * v, 0.17 + 0.2 * v, h * f + 0.05, c, f < 1 ? 1.9 : 1.15, 6, k); if (f === 1) g.bola(u * w, base + 0.05, 0.6 + 0.6 * v, 0.42, 0.36, 0.5, mist(G[1], NEVE, 0.4)); }
  g.bola(0, topo - 0.02, -0.3, w * 0.52, 0.22, 1.1, mist(G[1], NEVE, 0.5));
}
function enfeites(A) {
  const P1 = A.P, sul = (x, z0) => { const q = P1.ALTOS.find((a) => a.d(x, z0) < 0); let z = z0; while (q.d(x, z) < 0.35) z += 0.1; return z; };
  cachoeira(A, 'alto:queda-0', 11.4, sul(11.4, 38), 4.6, 0, 4.4); cachoeira(A, 'alto:queda-1', 31, sul(31, 38), 4.6, 0, 3.4);
  for (const [x, w] of [[34, 5], [8, 6]]) { let z = 14; while (P1.naAgua(x, z) > 0.1) z += 0.1; cachoeira(A, 'mata:queda', x, z - 0.2, 0.1, -9, w); } // estas despencam no segundo abismo
}
export const criarAbismo = async (THREE) => montarMapa(THREE, P, tema({ flocos: 240, gelo: G, vento: { corre: [-3, 1.2], forca: 0.38 } }, { semente: 107, cela: 20, enfeites, luz: { ceu: 0xdbe6f6, chao: 0x6f8ab4, de: [-20, 42, 58], sol: 0xffead2, brilho: 1.9, forca: 2 },
  glslChao: `{ // arena: anéis de gelo riscado, como o rastro de uma cobra enorme
    vec2 q = vChao - vec2(${ARENA.x.toFixed(1)}, ${ARENA.z.toFixed(1)}); float r = length(q), a = atan(q.y, q.x), dentro = smoothstep(${ARENA.r.toFixed(1)}, ${(ARENA.r - 1.6).toFixed(1)}, r + (gr2.a - 0.5) * 2.4);
    vec3 g = mix(vec3(0.17, 0.33, 0.48), vec3(0.29, 0.48, 0.61), smoothstep(0.2, 0.8, mk.a * 0.6 + gr2.a * 0.5)); float v = abs(fract((r - a * 0.4775) / 3.0) - 0.5) * 3.0; g = mix(g, vec3(0.47, 0.64, 0.74), smoothstep(0.62, 0.3, v) * 0.55 * smoothstep(1.5, 3.0, r) * smoothstep(11.4, 10.0, r)); cor = mix(cor, g, dentro); }` }));
