// Mochila, comida, frascos, loja e bancada. Nome e desenho de cada item ficam em jogo/itens/itens.js, pelo mesmo id.
// `agora` é o relógio do jogo em segundos, o mesmo de luta.js.
import { ARMAS, FLECHAS, FLECHA_CAI } from './classes.js';
import { ganharArma } from './jogador.js';
import { porEstado, valorDoEstado } from './luta.js';

const ESPERA = 1; // segundos entre um item e outro
const nao = (motivo, texto) => ({ ok: false, motivo, texto });
const tem = (tabela, id) => typeof id === 'string' && Object.hasOwn(tabela, id);
const inteiro = (n) => Number.isSafeInteger(n) && n > 0;

// vida e sp: parte do máximo que volta na hora. estado: { id, dura (s), valor }. tira: estados que somem. acao: quem resolve é o núcleo.
export const EFEITOS = {
  caju: { vida: 0.05 }, goiaba: { vida: 0.08 }, jabuticaba: { vida: 0.1 }, 'pao-de-queijo': { vida: 0.15 }, pamonha: { vida: 0.25 }, moqueca: { vida: 0.4 },
  rapadura: { sp: 0.08 }, 'guarana-em-po': { sp: 0.15 }, 'cafe-coado': { sp: 0.25 },
  'frasco-de-vida-pequeno': { vida: 0.2 }, 'frasco-de-vida-medio': { vida: 0.35 }, 'frasco-de-vida-grande': { vida: 0.6 },
  'frasco-de-sp-pequeno': { sp: 0.15 }, 'frasco-de-sp-medio': { sp: 0.3 }, 'frasco-de-sp-grande': { sp: 0.5 },
  'pena-de-retorno': { acao: 'cidade', texto: 'De volta à cidade' }, 'pena-do-vento': { acao: 'ao-acaso', texto: 'O vento levou você' }, 'isca-de-cheiro': { acao: 'isca', texto: 'Os monstros sentiram o cheiro' },
  'fumo-de-espantar': { estado: { id: 'fumo', dura: 60, valor: 1 }, texto: 'Os bravos vão ignorar você por 60 s' },
  'pimenta-brava': { estado: { id: 'pimenta', dura: 300, valor: 0.1 }, texto: 'Ataque 10% mais rápido por 5 min' },
  'oleo-de-pedra': { estado: { id: 'oleo', dura: 300, valor: 0.1 }, texto: 'Defesa 10% maior por 5 min' },
  'mel-de-jatai': { estado: { id: 'mel', dura: 300, valor: 0.004 }, texto: 'A vida volta aos poucos por 5 min' },
  'cha-de-boldo': { tira: ['veneno', 'lentidao'], texto: 'Veneno e lentidão curados' },
  'trevo-da-sorte': { estado: { id: 'trevo', dura: 300, valor: 0.05 }, texto: '5% mais crítico por 5 min' },
  'lamparina-de-vaga-lume': { estado: { id: 'lamparina', dura: 600, valor: 0.2 }, texto: '20% mais queda de itens por 10 min' },
};

// ---- Mochila ----
export const quantos = (j, id) => (Object.hasOwn(j.mochila, id) ? j.mochila[id] : 0);
// Sem n: um, ou o punhado de flechas que cai no chão.
export function guardar(j, id, n = tem(FLECHAS, id) ? FLECHA_CAI.n : 1) { if (!tem(PRECOS, id) || !inteiro(n)) throw new Error(`item inválido: ${id} ${n}`); j.mochila[id] = quantos(j, id) + n; }
function gastar(j, id, n = 1) { if (!(j.mochila[id] -= n)) delete j.mochila[id]; }

// ---- Usar ----
// { ok: true, texto, vida, sp, acao? } (vida e sp: quanto voltou) ou { ok: false, motivo, texto }, e aí nada foi gasto.
// Quem trata a acao confere antes se ela cabe ali (na cidade não há para onde voltar): o item já sai da mochila.
export function usarItem(j, l, id, agora) {
  if (!quantos(j, id)) return nao('sem-item', 'Você não tem esse item');
  if (!tem(EFEITOS, id)) return nao('nao-usa', 'Serve para a bancada ou para missão');
  if (l.vida <= 0) return nao('caido', 'Você está caído');
  if (l.recargas.item > agora) return nao('espera', 'Espere um instante');
  const e = EFEITOS[id], f = l.ficha;
  if (e.vida && l.vida >= f.vidaMax) return nao('cheio', 'Sua vida já está cheia');
  if (e.sp && l.mana >= f.manaMax) return nao('cheio', 'Seu SP já está cheio');
  if (e.tira && !e.tira.some((x) => valorDoEstado(l, x, agora))) return nao('sem-uso', 'Você não está com veneno nem lentidão');
  gastar(j, id); l.recargas.item = agora + ESPERA;
  const vida = Math.min(f.vidaMax - l.vida, Math.round(f.vidaMax * (e.vida ?? 0))), sp = Math.min(f.manaMax - l.mana, Math.round(f.manaMax * (e.sp ?? 0)));
  l.vida += vida; l.mana += sp;
  if (e.estado) porEstado(l, e.estado, agora);
  for (const x of e.tira ?? []) delete l.estados[x];
  return { ok: true, texto: e.texto ?? (e.vida ? `+${Math.round(vida)} de vida` : `+${Math.round(sp)} de SP`), vida, sp, ...(e.acao && { acao: e.acao }) };
}

// Chamar a cada quadro, com qualquer tela fechada. Usa no máximo um item por vez, a vida primeiro. Devolve o id usado ou null.
export function usarAutomatico(j, l, agora) {
  const cheio = { vida: l.vida / l.ficha.vidaMax, sp: l.mana / l.ficha.manaMax };
  for (const tipo of ['vida', 'sp']) {
    const a = j.auto[tipo];
    if (!a.ligado || cheio[tipo] * 100 > a.porcento) continue;
    const id = a.item ?? Object.keys(j.mochila).filter((i) => EFEITOS[i]?.[tipo]).sort((x, y) => EFEITOS[x][tipo] - EFEITOS[y][tipo])[0];
    if (id && EFEITOS[id]?.[tipo] && usarItem(j, l, id, agora).ok) return id;
  }
  return null;
}

// ---- Preços e loja, em patacas ----
// compra: só do que a loja vende. venda: o que ela paga.
const P = (venda, compra = null) => ({ compra, venda });
// Flecha se compra em maços de `lote` e não se vende de volta.
const FLECHAS_NA_LOJA = Object.fromEntries(Object.values(FLECHAS).map((f) => [f.id, { compra: f.compra, venda: 0, lote: f.lote }]));
export const PRECOS = {
  ...FLECHAS_NA_LOJA,
  caju: P(2, 6), goiaba: P(3, 10), jabuticaba: P(5), 'pao-de-queijo': P(8), pamonha: P(15), moqueca: P(28),
  rapadura: P(4, 14), 'guarana-em-po': P(9), 'cafe-coado': P(16),
  'frasco-de-vida-pequeno': P(8, 30), 'frasco-de-vida-medio': P(18, 75), 'frasco-de-vida-grande': P(40),
  'frasco-de-sp-pequeno': P(10, 40), 'frasco-de-sp-medio': P(24, 100), 'frasco-de-sp-grande': P(50),
  'pena-de-retorno': P(15, 80), 'pena-do-vento': P(12, 60), 'fumo-de-espantar': P(35), 'isca-de-cheiro': P(20), 'pimenta-brava': P(30), 'oleo-de-pedra': P(40), 'mel-de-jatai': P(25), 'cha-de-boldo': P(12), 'trevo-da-sorte': P(40), 'lamparina-de-vaga-lume': P(45),
  'casca-de-tatu': P(2), 'papo-aceso': P(3), 'pinhao-dourado': P(4), 'moeda-enferrujada': P(5), 'pena-rubra': P(6), 'coral-vivo': P(8), 'garra-de-carcara': P(8), 'crina-de-guara': P(9), 'lasca-de-pedra-viva': P(11), 'capim-trancado': P(12), 'fio-de-cipo': P(14), 'pelo-de-onca': P(17),
  'escama-de-areia': P(19), 'orelha-de-feneco': P(20), 'ferrao-de-ambar': P(22), 'pena-cinza': P(23), 'espinho-de-lagarto': P(24), 'dente-de-hiena': P(26), 'caco-de-jarro': P(27), 'atadura-antiga': P(28), 'colar-gasto': P(30), 'osso-de-camelo': P(32), 'couro-de-crocodilo': P(35),
  'olho-do-mapinguari': P(400), 'ponta-de-piramide': P(900),
  'frasco-vazio': P(2), 'semente-de-ipe': P(4), resina: P(4), 'po-de-osso': P(3), 'tecido-de-algodao': P(4), carvao: P(2),
};
const ARMA_VENDA = [15, 90, 350, 1000, 2500], ARMA_COMPRA = [150, 1200]; // por degrau
export const precoDaArma = (id, mais = 0) => {
  const d = ARMAS[id].degrau - 1;
  return { compra: ARMA_COMPRA[d] ?? null, venda: Math.round(ARMA_VENDA[d] * (1 + 0.05 * mais)) };
};
// O que a loja vende, na ordem da vitrine: ids de itens e de armas.
export const LOJA = [...Object.keys(PRECOS).filter((id) => PRECOS[id].compra), ...Object.keys(ARMAS).filter((id) => ARMA_COMPRA[ARMAS[id].degrau - 1])];

export function comprar(j, id, n = 1) {
  if (!LOJA.includes(id) || !inteiro(n)) return nao('nao-vende', 'A loja não vende isso');
  const arma = tem(ARMAS, id), custa = (arma ? precoDaArma(id) : PRECOS[id]).compra * n;
  if (j.patacas < custa) return nao('patacas', `Faltam ${custa - j.patacas} patacas`);
  j.patacas -= custa;
  if (arma) for (let i = 0; i < n; i++) ganharArma(j, id); else guardar(j, id, n * (PRECOS[id].lote ?? 1));
  return { ok: true, texto: `Comprou por ${custa} patacas`, patacas: -custa };
}
export function vender(j, id, n = 1) {
  if (!inteiro(n) || quantos(j, id) < n) return nao('sem-item', 'Você não tem tudo isso');
  if (!PRECOS[id]?.venda || !tem(PRECOS, id)) return nao('nao-compra', 'A loja não compra isso');
  const ganha = PRECOS[id].venda * n;
  gastar(j, id, n); j.patacas += ganha;
  return { ok: true, texto: `Vendeu por ${ganha} patacas`, patacas: ganha };
}
export function venderArma(j, n) { // n do item, como em equipar
  const item = j.itens.find((i) => i.n === n);
  if (!item || !tem(ARMAS, item.id)) return nao('sem-item', 'Você não tem essa arma');
  if (j.arma === n) return nao('na-mao', 'Troque de arma antes de vender esta');
  const ganha = precoDaArma(item.id, item.mais).venda;
  j.itens = j.itens.filter((i) => i !== item); j.patacas += ganha;
  return { ok: true, texto: `Vendeu por ${ganha} patacas`, patacas: ganha };
}

// ---- Bancada ----
const R = (id, faz, n, gasta) => [id, { id, faz, n, gasta }]; // gasta: { id: quantidade }; sai n de `faz`
export const RECEITAS = Object.fromEntries([
  R('isca-de-cheiro', 'isca-de-cheiro', 2, { 'casca-de-tatu': 10, 'po-de-osso': 2 }),
  R('lamparina-de-vaga-lume', 'lamparina-de-vaga-lume', 1, { 'papo-aceso': 10, resina: 1 }),
  R('cafe-coado', 'cafe-coado', 3, { 'pinhao-dourado': 8, carvao: 1 }),
  R('trevo-da-sorte', 'trevo-da-sorte', 1, { 'moeda-enferrujada': 8, 'semente-de-ipe': 1 }),
  R('pena-do-vento', 'pena-do-vento', 3, { 'pena-rubra': 10 }),
  R('frasco-de-vida-medio', 'frasco-de-vida-medio', 3, { 'coral-vivo': 6, 'frasco-vazio': 3 }),
  R('pimenta-brava', 'pimenta-brava', 2, { 'garra-de-carcara': 6, carvao: 1 }),
  R('pena-de-retorno', 'pena-de-retorno', 3, { 'crina-de-guara': 6, 'tecido-de-algodao': 1 }),
  R('oleo-de-pedra', 'oleo-de-pedra', 2, { 'lasca-de-pedra-viva': 10, 'frasco-vazio': 1 }),
  R('fumo-de-espantar', 'fumo-de-espantar', 2, { 'capim-trancado': 8, carvao: 1 }),
  R('frasco-de-sp-grande', 'frasco-de-sp-grande', 2, { 'fio-de-cipo': 8, 'frasco-vazio': 2, 'semente-de-ipe': 1 }),
  R('frasco-de-vida-grande', 'frasco-de-vida-grande', 2, { 'pelo-de-onca': 6, 'frasco-vazio': 2, 'po-de-osso': 1 }),
  R('caldo-do-mapinguari', 'frasco-de-vida-grande', 15, { 'olho-do-mapinguari': 1, 'frasco-vazio': 15, resina: 2 }),
  // areia
  R('oleo-da-escama', 'oleo-de-pedra', 3, { 'escama-de-areia': 6, 'frasco-vazio': 1 }),
  R('fumo-da-orelha', 'fumo-de-espantar', 3, { 'orelha-de-feneco': 4, carvao: 1 }),
  R('sp-do-ferrao', 'frasco-de-sp-grande', 3, { 'ferrao-de-ambar': 5, 'frasco-vazio': 3 }),
  R('pena-cinza-do-vento', 'pena-do-vento', 8, { 'pena-cinza': 5 }),
  R('pimenta-do-espinho', 'pimenta-brava', 4, { 'espinho-de-lagarto': 5, carvao: 1 }),
  R('trevo-do-dente', 'trevo-da-sorte', 3, { 'dente-de-hiena': 4, 'semente-de-ipe': 1 }),
  R('vida-do-jarro', 'frasco-de-vida-grande', 4, { 'caco-de-jarro': 4, 'frasco-vazio': 4 }),
  R('mel-da-atadura', 'mel-de-jatai', 5, { 'atadura-antiga': 4, resina: 2 }),
  R('lamparina-do-colar', 'lamparina-de-vaga-lume', 3, { 'colar-gasto': 4, resina: 1 }),
  R('isca-do-osso', 'isca-de-cheiro', 7, { 'osso-de-camelo': 4, 'po-de-osso': 2 }),
  R('retorno-de-couro', 'pena-de-retorno', 10, { 'couro-de-crocodilo': 4, 'tecido-de-algodao': 1 }),
  R('sp-da-piramide', 'frasco-de-sp-grande', 20, { 'ponta-de-piramide': 1, 'frasco-vazio': 20 }),
  // base
  R('mel-de-jatai', 'mel-de-jatai', 1, { 'semente-de-ipe': 3, resina: 2 }),
  R('cha-de-boldo', 'cha-de-boldo', 1, { 'capim-trancado': 1, 'frasco-vazio': 1 }),
  R('frasco-de-vida-pequeno', 'frasco-de-vida-pequeno', 1, { goiaba: 2, 'frasco-vazio': 1 }),
  R('frasco-de-sp-pequeno', 'frasco-de-sp-pequeno', 1, { rapadura: 2, 'frasco-vazio': 1 }),
]);
// Quantas vezes dá para fazer com o que está na mochila.
export const vezesQueDa = (j, receita) => Math.min(...Object.entries(RECEITAS[receita].gasta).map(([id, n]) => Math.floor(quantos(j, id) / n)));
export function fabricar(j, receita, vezes = 1) {
  if (!tem(RECEITAS, receita) || !inteiro(vezes)) return nao('desconhecida', 'Essa receita não existe');
  if (vezesQueDa(j, receita) < vezes) return nao('material', 'Falta material');
  const { faz, n, gasta } = RECEITAS[receita];
  for (const id in gasta) gastar(j, id, gasta[id] * vezes);
  guardar(j, faz, n * vezes);
  return { ok: true, id: faz, quantos: n * vezes, texto: `Fez ${n * vezes}` };
}
