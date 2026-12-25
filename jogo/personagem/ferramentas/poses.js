// Poses por código. fase de 0 a 1. Pé: x, y, z, bico (positivo = calcanhar no alto), gira.
import { suave, lerp } from './malha.js';
const TAU = Math.PI * 2;
export function parado(fase) {
  const r = Math.sin(fase * TAU), d = Math.sin(fase * TAU - 0.7);
  return {
    fase, andar: false,
    quadril: { x: -0.7, y: 0.4 + 0.12 * r, z: 0, gira: -0.12, tomba: -0.05 },
    peito: { sobe: 0.35 * r, inclina: 0.02, gira: 0.16, tomba: 0.07 }, cabeca: { inclina: 0.03 + 0.012 * d, gira: -0.06, tomba: -0.03 },
    pes: [{ x: 7, y: 0, z: 5, gira: 0.4 }, { x: -6.4, y: 0, z: -4, gira: -0.42 }],
    bracos: [{ balanca: -0.06, abre: 0.17 + 0.015 * d, dobra: 0.34, dentro: 0.2 }, { balanca: 0.02, abre: 0.2 + 0.015 * d, dobra: 0.42, dentro: 0.22 }],
  };
}
// Caminhada de 8 quadros: contato, apoio, passagem, impulso; e o mesmo do outro lado.
const A = 13.5; // meio passo, em pontos
const apoio = (b) => (b > 0 ? 8.5 * Math.sin(b) : -3.6 * Math.sin(b)); // altura para a sola não entrar no chão
function pe(f, s) {
  f = ((f % 1) + 1) % 1;
  if (f < 0.5) { // no chão: vai de frente para trás; no fim o calcanhar solta
    const k = f / 0.5, sola = suave(0.6, 1, k);
    const bico = -0.42 * (1 - suave(0, 0.2, k)) + 0.75 * sola;
    return { x: s * 3.6, y: apoio(bico), z: lerp(A, -A, k), bico, gira: s * 0.08 };
  }
  const k = (f - 0.5) / 0.5; // no ar: calcanhar sobe atrás, joelho dobra e a perna abre para a frente
  const bico = lerp(0.75, -0.42, suave(0.35, 1, k)) + 0.45 * Math.sin(Math.PI * Math.min(1, k * 1.6));
  return { x: s * 3.4, y: apoio(bico) * (1 - 0.5 * k * (1 - k)) + 4.5 * Math.sin(Math.PI * k ** 0.8), z: lerp(-A, A, suave(-0.12, 1, k) * 1.03 - 0.03), bico, gira: s * 0.06 };
}
export function andando(fase, comAntes = true) {
  const s = Math.sin(fase * TAU), c = Math.cos(fase * TAU), braco = (k) => ({ balanca: -0.02 + 0.4 * k, abre: 0.15, dobra: 0.52 + 0.24 * k, dentro: 0.3 });
  return {
    fase, andar: true, antes: comAntes ? andando(fase - 0.125, false) : null,
    quadril: { y: 0.5 - 1.1 * Math.cos(fase * TAU * 2 - 0.5), z: 0, x: 0.5 * s, gira: -0.13 * c, tomba: 0.03 * s, inclina: 0.03 },
    peito: { inclina: 0.1, gira: 0.27 * c, tomba: -0.03 * s }, cabeca: { inclina: -0.08, gira: -0.12 * c },
    pes: [pe(fase, 1), pe(fase + 0.5, -1)], bracos: [braco(-c), braco(c)],
  };
}
