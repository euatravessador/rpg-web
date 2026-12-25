// Os monstros, por mapa (docs/features/regioes/design.md). Vida, ataque e defesa vêm do nível, em jogo/regras/progresso.js.
import { fichaDeMonstro } from '../regras/progresso.js';

// velocidade e visao em quadradinhos (o jogador anda 6,7 por segundo); altura no mundo, que manda no tamanho do desenho
// (o jogador tem 1,8 e o ombro dele fica perto de 1,1; só o lobo e os chefes passam disso);
// corpo = raio que ele ocupa; alcance do golpe só quando foge do comum; voltaEm = segundos para renascer.
const E = (id, nome, nivel, bravo, velocidade, visao, altura, corpo, voltaEm, mais) => ({ id, nome, nivel, chefe: false, bravo, velocidade, visao, altura, corpo, voltaEm, ...mais });
export const ESPECIES = Object.fromEntries([
  // mapa 1, serra
  E('tatu-bolota', 'Tatu-Bolota', 1, false, 2.6, 6, 0.62, 0.42, 8),
  E('sapo-lanterna', 'Sapo-Lanterna', 4, false, 2.8, 6, 0.65, 0.46, 10),
  E('gralha-do-pinhao', 'Gralha do Pinhão', 7, false, 3.6, 6, 0.83, 0.4, 11),
  // mapa 2, costa
  E('caranguejo-bau', 'Caranguejo-Baú', 9, false, 2.6, 6, 0.74, 0.58, 12),
  E('guara-rubro', 'Guará-Rubro', 12, false, 4, 7, 1.07, 0.42, 13),
  E('tartaruga-coral', 'Tartaruga-Coral', 15, true, 1.8, 5.5, 0.9, 0.7, 15),
  // mapa 3, campo
  E('carcara-ligeiro', 'Carcará-Ligeiro', 16, true, 4.6, 7, 1.08, 0.42, 14),
  E('lobo-guara', 'Lobo-Guará', 19, true, 5, 6.5, 1.32, 0.55, 15),
  E('calango-de-pedra', 'Calango de Pedra', 22, true, 2.2, 5.5, 0.83, 0.75, 18),
  // mapa 4, mata
  E('capim-vivo', 'Capim-Vivo', 23, false, 2, 6, 1.04, 0.57, 16, { alcance: 1.8 }),
  E('aranha-cipo', 'Aranha-Cipó', 26, true, 4, 6.5, 0.96, 0.75, 18),
  E('onca-musgo', 'Onça-Musgo', 30, true, 5.6, 7, 1.1, 0.68, 20),
  E('mapinguari', 'Mapinguari', 36, true, 3.8, 8, 3.01, 1.3, 1200, { chefe: true, alcance: 2.8 }),
  // região de gelo, ainda fora dos mapas
  E('boiuna-de-gelo', 'Boiúna de Gelo', 99, true, 5, 9, 3.41, 1.3, 1200, { chefe: true, alcance: 2.8 }),
].map((e) => [e.id, e]));

const CHEFE = { vidaMax: 12, ataque: 1.5, xp: 15 }, RITMO_DO_CHEFE = 2.4; // segundos entre golpes: poucos e pesados. // [ASSUMPTION] quantas vezes a ficha de um monstro comum do nível dele
export function fichaDaEspecie({ nivel, chefe, alcance }) {
  const f = { ...fichaDeMonstro(nivel), chefe, ...(alcance && { alcance }) };
  if (chefe) { f.intervalo = RITMO_DO_CHEFE; for (const k in CHEFE) f[k] = Math.round(f[k] * CHEFE[k]); }
  return f;
}
