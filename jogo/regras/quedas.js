// O que cada monstro solta. `sorte` é uma função de 0 a 1 (sem o 1), sorteada uma vez para cada coisa.
import { CLASSES, FLECHA_CAI, armaDe, flechaDoNivel } from './classes.js';
import { PEDRAS } from './aprimorar.js';
import { valorDoEstado } from './luta.js';

// Por região: arma dos monstros comuns e do chefe (degraus), e a chance de cada Esmeralda do chefe.
const REGIOES = {
  1: { esmeraldas: [0.15], doChefe: 3 },
  2: { esmeraldas: [0.35], doChefe: 4 },
  3: { esmeraldas: [0.6], doChefe: 5 },
  4: { esmeraldas: [1, 0.4], doChefe: 5, mais: [7, 9] },
};
const ARMA_COMUM = 1 / 50, ARMA_CHEFE = 0.25; // [ASSUMPTION]

// itens: [id, chance], o primeiro é o material próprio. arma: degrau que ele solta.
const Q = (regiao, arma, ...itens) => ({ regiao, arma, itens });
export const QUEDAS = {
  'tatu-bolota': Q(1, 1, ['casca-de-tatu', 0.4], ['caju', 0.15], ['frasco-vazio', 0.1]),
  'sapo-lanterna': Q(1, 1, ['papo-aceso', 0.4], ['goiaba', 0.12], ['resina', 0.08]),
  'gralha-do-pinhao': Q(1, 1, ['pinhao-dourado', 0.38], ['rapadura', 0.1], ['semente-de-ipe', 0.08]),
  'caranguejo-bau': Q(1, 1, ['moeda-enferrujada', 0.38], ['jabuticaba', 0.1], ['frasco-vazio', 0.1]),
  'guara-rubro': Q(1, 2, ['pena-rubra', 0.36], ['pao-de-queijo', 0.08], ['tecido-de-algodao', 0.08]),
  'tartaruga-coral': Q(1, 2, ['coral-vivo', 0.36], ['guarana-em-po', 0.08], ['frasco-vazio', 0.12], ['moqueca', 0.02]),
  'carcara-ligeiro': Q(1, 2, ['garra-de-carcara', 0.35], ['pao-de-queijo', 0.08], ['po-de-osso', 0.1]),
  'lobo-guara': Q(1, 2, ['crina-de-guara', 0.35], ['pamonha', 0.06], ['tecido-de-algodao', 0.1], ['cha-de-boldo', 0.03]),
  'calango-de-pedra': Q(1, 2, ['lasca-de-pedra-viva', 0.34], ['carvao', 0.12], ['frasco-de-vida-pequeno', 0.06]),
  'capim-vivo': Q(1, 2, ['capim-trancado', 0.33], ['semente-de-ipe', 0.12], ['cafe-coado', 0.05], ['mel-de-jatai', 0.02]),
  'aranha-cipo': Q(1, 2, ['fio-de-cipo', 0.32], ['resina', 0.12], ['frasco-de-sp-pequeno', 0.06]),
  'onca-musgo': Q(1, 2, ['pelo-de-onca', 0.3], ['po-de-osso', 0.12], ['moqueca', 0.05], ['frasco-de-vida-medio', 0.04]),
  mapinguari: Q(1, 2, ['olho-do-mapinguari', 1], ['frasco-de-vida-grande', 0.5], ['trevo-da-sorte', 0.3]),
  // areia
  'pangolim-areia': Q(2, 3, ['escama-de-areia', 0.36], ['caju', 0.1], ['frasco-vazio', 0.12]),
  'feneco-orelhudo': Q(2, 3, ['orelha-de-feneco', 0.35], ['rapadura', 0.1], ['tecido-de-algodao', 0.1]),
  'escorpiao-ambar': Q(2, 3, ['ferrao-de-ambar', 0.35], ['resina', 0.12], ['cha-de-boldo', 0.05]),
  'abutre-careca': Q(2, 3, ['pena-cinza', 0.34], ['po-de-osso', 0.12], ['pao-de-queijo', 0.08]),
  'lagarto-espinhoso': Q(2, 3, ['espinho-de-lagarto', 0.34], ['guarana-em-po', 0.08], ['frasco-de-sp-pequeno', 0.06]),
  'hiena-risonha': Q(2, 3, ['dente-de-hiena', 0.33], ['pamonha', 0.08], ['frasco-de-vida-medio', 0.05]),
  'jarro-vivo': Q(2, 3, ['caco-de-jarro', 0.33], ['frasco-vazio', 0.15], ['frasco-de-sp-medio', 0.05]),
  'gato-mumia': Q(2, 3, ['atadura-antiga', 0.32], ['tecido-de-algodao', 0.12], ['cafe-coado', 0.06]),
  'chacal-enfaixado': Q(2, 3, ['colar-gasto', 0.32], ['moqueca', 0.05], ['frasco-de-vida-medio', 0.06]),
  'camelo-caveira': Q(2, 3, ['osso-de-camelo', 0.31], ['po-de-osso', 0.15], ['frasco-de-vida-grande', 0.04]),
  'crocodilo-de-areia': Q(2, 3, ['couro-de-crocodilo', 0.3], ['moqueca', 0.06], ['frasco-de-vida-grande', 0.05]),
  'carrega-piramide': Q(2, 3, ['ponta-de-piramide', 1], ['frasco-de-vida-grande', 1], ['frasco-de-sp-grande', 0.5], ['trevo-da-sorte', 0.3]), // a ponta entra na missão do bichinho
  'boiuna-de-gelo': Q(4, 5, ['frasco-de-vida-grande', 1], ['frasco-de-sp-grande', 0.5]), // o material dela nasce com a região
};

// especie: de ESPECIES. l: o lutador do jogador, de onde vêm a sorte, a classe e a Lamparina.
// Devolve [{ tipo: 'item' | 'pedra' | 'arma', id, mais? }]; mais só vem em arma que já cai melhorada.
// Sorte e Lamparina valem para item e arma, nunca para pedra.
export function sortearQuedas({ id, nivel, chefe }, l, sorte) {
  const { regiao, arma, itens } = QUEDAS[id], r = REGIOES[regiao], cai = [];
  const vezes = (l.ficha.queda ?? 1) * (1 + valorDoEstado(l, 'lamparina', l.relogio)), tipo = CLASSES[l.ficha.classe].tipo;
  for (const [item, chance] of itens) if (sorte() < chance * vezes) cai.push({ tipo: 'item', id: item });
  for (const p of [PEDRAS.bless, PEDRAS.soul]) if (nivel >= p.nivel && sorte() < (chefe ? p.chefe : p.cai)) cai.push({ tipo: 'pedra', id: p.id });
  // Arqueiro acha flechas do nível do monstro; o chefe sempre larga.
  if (tipo === 'arco' && sorte() < (chefe ? 1 : FLECHA_CAI.chance * vezes)) cai.push({ tipo: 'item', id: flechaDoNivel(nivel), n: FLECHA_CAI.n });
  if (!chefe) { if (sorte() < ARMA_COMUM * vezes) cai.push({ tipo: 'arma', id: armaDe(tipo, arma).id }); return cai; }
  for (const chance of r.esmeraldas) if (sorte() < chance) cai.push({ tipo: 'pedra', id: 'esmeralda' }); else break;
  const melhor = sorte() < ARMA_CHEFE * vezes, [de, ate] = r.mais ?? [0, 0]; // chefe sempre larga arma: às vezes a melhor, senão a comum da região
  cai.push({ tipo: 'arma', id: armaDe(tipo, melhor ? r.doChefe : arma).id, ...(melhor && r.mais && { mais: de + Math.floor(sorte() * (ate - de + 1)) }) });
  return cai;
}
