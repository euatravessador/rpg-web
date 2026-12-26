// Bichinhos de companhia: quais o jogador tem, o +0 a +15 e qual está ao lado. O efeito de cada um está em luta.js.
import { BICHINHOS } from './classes.js';
import { MAIS_MAXIMO } from './aprimorar.js';

const ok = { ok: true }, nao = (motivo, texto) => ({ ok: false, motivo, texto });
const tem = (tabela, id) => typeof id === 'string' && Object.hasOwn(tabela, id);
const pode = (j, id) => j.admin || BICHINHOS[id].classe === j.classe;

export const bichinhosDoJogador = (j) => Object.entries(j.bichinhos).map(([id, mais]) => ({ id, nome: BICHINHOS[id].nome, mais, forma: mais >= 10 ? 2 : mais >= 7 ? 1 : 0, ativo: j.bichinho === id, pode: pode(j, id) }));

export function ganharBichinho(j, id) {
  if (!tem(BICHINHOS, id)) return nao('desconhecido', 'Esse bichinho não existe');
  if (tem(j.bichinhos, id)) return nao('ja-tem', `Você já tem ${BICHINHOS[id].nome}`);
  j.bichinhos[id] = 0;
  return ok;
}

export function ativarBichinho(j, id) { // null guarda o que está ao lado
  if (id === null) { j.bichinho = null; return ok; }
  if (!tem(j.bichinhos, id)) return nao('sem-bichinho', 'Você não tem esse bichinho');
  if (!pode(j, id)) return nao('classe', 'Esse bichinho é de outra classe');
  j.bichinho = id;
  return ok;
}

// Só com Esmeralda, sempre com 100%.
export function subirBichinho(j, id) {
  if (!tem(j.bichinhos, id)) return nao('sem-bichinho', 'Você não tem esse bichinho');
  if (j.bichinhos[id] >= MAIS_MAXIMO) return nao('maximo', 'Já está no máximo');
  if (!(j.pedras.esmeralda > 0)) return nao('sem-pedra', 'Você não tem Esmeralda');
  j.pedras.esmeralda--; j.bichinhos[id]++;
  return { ok: true, mais: j.bichinhos[id], texto: `${BICHINHOS[id].nome} agora é +${j.bichinhos[id]}` };
}
