// Os monstros do campo. Vida, ataque e defesa vêm do nível, em jogo/regras/progresso.js.
import { fichaDeMonstro } from '../regras/progresso.js';

// velocidade e visao em quadradinhos (o jogador anda 6,7 por segundo); altura no mundo (o jogador tem 1,8);
// corpo = raio que ele ocupa; alcance do golpe só quando foge do comum; voltaEm = segundos para renascer.
const E = (id, nome, nivel, bravo, velocidade, visao, altura, corpo, voltaEm, mais) => ({ id, nome, nivel, chefe: false, bravo, velocidade, visao, altura, corpo, voltaEm, ...mais });
export const ESPECIES = Object.fromEntries([
  E('tatu-bolota', 'Tatu-Bolota', 1, false, 2.6, 6, 0.67, 0.45, 8),
  E('sapo-lanterna', 'Sapo-Lanterna', 4, false, 2.8, 6, 0.61, 0.45, 10),
  E('carcara-ligeiro', 'Carcará-Ligeiro', 7, false, 4.6, 7, 1.13, 0.4, 12),
  E('lobo-guara', 'Lobo-Guará', 10, true, 5, 6.5, 1.32, 0.55, 14),
  E('capim-vivo', 'Capim-Vivo', 14, false, 2, 6, 0.91, 0.5, 16, { alcance: 1.8 }),
  E('calango-de-pedra', 'Calango de Pedra', 18, true, 2.2, 5.5, 0.69, 0.65, 18),
  E('boitata', 'Boitatá', 30, true, 4.2, 8, 3.75, 1.3, 300, { chefe: true, alcance: 2.8 }),
].map((e) => [e.id, e]));

export const fichaDaEspecie = ({ nivel, chefe, alcance }) => ({ ...fichaDeMonstro(nivel), chefe, ...(alcance && { alcance }) });
