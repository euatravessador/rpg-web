// Pedras do Aprimorador: onde caem, para que arma servem e o que acontece ao usar. `sorte` é uma função de 0 a 1 (sem o 1).
import { ARMAS, armaDe } from './classes.js';

export const MAIS_MAXIMO = 15;
const TROCA = 7, SEM_RISCO = 9; // Bless leva até o TROCA; dali em diante é Soul, que não falha até o SEM_RISCO

// cai e chefe: chance por monstro comum e por chefe, de 0 a 1. nivel: nível mínimo do monstro. A Esmeralda do chefe depende da região (quedas.js).
export const PEDRAS = {
  bless: { id: 'bless', nome: 'Bless', cai: 1 / 100, nivel: 1, chefe: 1 / 100 },
  soul: { id: 'soul', nome: 'Soul', cai: 1 / 800, nivel: 30, chefe: 1 / 80 },
  esmeralda: { id: 'esmeralda', nome: 'Esmeralda', cai: 0, nivel: 30, chefe: 0.15 },
};

const naoServe = (texto) => ({ pode: false, chance: 0, volta: false, texto });

// arma: o item do jogador ({ n, id, mais }). pedra: o id. chance vem em %, de 0 a 100.
export function avaliar(arma, pedra) {
  if (!arma) return naoServe('Coloque uma arma');
  if (!Object.hasOwn(ARMAS, arma.id)) return naoServe('Este item não é uma arma');
  if (arma.mais >= MAIS_MAXIMO) return naoServe(`Esta arma já está no +${MAIS_MAXIMO}, o máximo`);
  if (!pedra) return naoServe('Coloque uma pedra');
  if (!Object.hasOwn(PEDRAS, pedra)) return naoServe('Este item não é uma pedra de aprimorar');
  if (pedra === 'bless' && arma.mais >= TROCA) return naoServe(`Esta arma já está no +${arma.mais}: use Soul ou Esmeralda`);
  if (pedra === 'soul' && arma.mais < TROCA) return naoServe(`Soul só serve a partir do +${TROCA}: use Bless ou Esmeralda`);
  const chance = pedra === 'soul' ? 100 - 10 * Math.max(0, arma.mais + 1 - SEM_RISCO) : 100, volta = chance < 100;
  return { pode: true, chance, volta, texto: `${chance}% de chance de sucesso${volta ? '. Se falhar, a arma volta ao +0, mas continua com você' : ''}` };
}

// idDoItem: o n do item. Devolve { ok: true, subiu, de, mais, texto } ou { ok: false, motivo, texto }, e aí nada foi gasto.
export function aprimorar(jogador, idDoItem, idDaPedra, sorte) {
  const arma = jogador.itens.find((i) => i.n === idDoItem), { pode, chance, texto } = avaliar(arma, idDaPedra);
  if (!pode) return { ok: false, motivo: 'nao-serve', texto };
  if (!(jogador.pedras[idDaPedra] > 0)) return { ok: false, motivo: 'sem-pedra', texto: `Você não tem ${PEDRAS[idDaPedra].nome}` };
  const de = arma.mais, subiu = sorte() * 100 < chance;
  jogador.pedras[idDaPedra]--;
  arma.mais = subiu ? de + 1 : 0;
  return { ok: true, subiu, de, mais: arma.mais, texto: subiu ? `Deu certo! Sua arma agora é +${arma.mais}` : 'Não deu certo. Sua arma voltou ao +0' };
}

// Os dois sorteios abaixo saem quando o núcleo passar a usar sortearQuedas, de quedas.js.
// Ids das pedras que o monstro soltou, uma de cada no máximo. Cada pedra tem seu próprio sorteio.
export const sorteioDePedras = (nivelDoMonstro, chefe, sorte) => Object.values(PEDRAS)
  .filter((p) => nivelDoMonstro >= p.nivel && sorte() < (chefe ? p.chefe : p.cai)).map((p) => p.id);

// Arma que o monstro soltou, do tipo da classe do jogador, ou null. Chefe sempre larga uma. [ASSUMPTION] chance e degraus.
const ARMA_CAI = 1 / 60;
export const sorteioDeArma = (nivel, chefe, tipo, sorte) => (chefe || sorte() < ARMA_CAI
  ? armaDe(tipo, nivel < 10 ? 1 : nivel < 25 ? 2 : nivel < 40 ? 3 : nivel < 55 ? 4 : 5).id : null);
