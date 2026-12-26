// Os monstros, por mapa (docs/features/regioes/design.md). Vida, ataque e defesa vêm do nível, em jogo/regras/progresso.js.
import { fichaDeChefe, fichaDeMonstro } from '../regras/progresso.js';

// velocidade e visao em quadradinhos (o jogador anda 6,7 por segundo); altura no mundo, que manda no tamanho do desenho
// (o jogador tem 1,8 e o ombro dele fica perto de 1,1; na areia os grandes chegam perto da altura dele);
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
  // região de areia, ainda fora dos mapas. Mapa 5, dunas
  E('pangolim-areia', 'Pangolim-Areia', 31, false, 2.8, 6, 0.67, 0.45, 14),
  E('feneco-orelhudo', 'Feneco-Orelhudo', 33, false, 5.4, 7, 0.88, 0.4, 14),
  E('escorpiao-ambar', 'Escorpião-Âmbar', 36, true, 3.4, 6, 1.0, 0.65, 16, { alcance: 1.6 }),
  // mapa 6, rochedos
  E('abutre-careca', 'Abutre-Careca', 38, false, 4.4, 7, 0.96, 0.5, 16),
  E('lagarto-espinhoso', 'Lagarto-Espinhoso', 40, false, 2, 5.5, 0.74, 0.7, 17),
  E('hiena-risonha', 'Hiena-Risonha', 42, true, 5.2, 7, 1.04, 0.6, 17),
  // mapa 7, tumbas
  E('jarro-vivo', 'Jarro-Vivo', 44, false, 2.2, 5.5, 1.2, 0.6, 18, { alcance: 1.7 }),
  E('gato-mumia', 'Gato-Múmia', 45, true, 5.2, 6.5, 1.32, 0.5, 18),
  E('chacal-enfaixado', 'Chacal-Enfaixado', 47, true, 4.2, 7, 1.75, 0.6, 20, { alcance: 1.7 }),
  // mapa 8, pirâmides
  E('camelo-caveira', 'Camelo-Caveira', 49, true, 4.6, 7, 1.8, 0.85, 22, { alcance: 2 }),
  E('crocodilo-de-areia', 'Crocodilo de Areia', 52, true, 4, 6, 0.84, 1, 22, { alcance: 2 }),
  E('carrega-piramide', 'Carrega-Pirâmide', 58, true, 3, 8, 3.2, 1.6, 1200, { chefe: true, alcance: 3.2 }),
  // região de gelo, ainda fora dos mapas
  E('boiuna-de-gelo', 'Boiúna de Gelo', 99, true, 5, 9, 3.41, 1.3, 1200, { chefe: true, alcance: 2.8 }),
].map((e) => [e.id, e]));

// Chefe tem ficha própria: golpes lentos e pesados, e mais vida a cada região.
export const fichaDaEspecie = ({ nivel, chefe, alcance }) => ({ ...(chefe ? fichaDeChefe : fichaDeMonstro)(nivel), chefe, ...(alcance && { alcance }) });
