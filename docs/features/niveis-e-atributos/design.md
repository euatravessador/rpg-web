# Níveis e atributos

**Status:** designed · **Updated:** 2026-12-24 · [GDD](../../GDD.md)

Dois níveis sobem ao mesmo tempo, como no Ragnarok clássico: o de base dá pontos de atributo e o de classe dá pontos de skill. O jogador escolhe onde gastar.

## Regras
1. Monstro derrotado dá XP de base e XP de classe.
2. Subir do nível x para x+1 dá `arredonda para baixo(x / 5) + 3` pontos de atributo.
3. Aumentar um atributo de x para x+1 custa `arredonda para baixo((x - 1) / 10) + 2` pontos.
4. Cada nível de classe dá 1 ponto de skill. Algumas skills exigem outra antes.
5. Todo mundo começa Peregrino e escolhe a classe no nível 20 de base: ver [classes](../classes/design.md).

## Atributos (nomes nossos a definir)
| Papel | O que faz |
|---|---|
| Força | dano corpo a corpo, peso que carrega |
| Agilidade | esquiva e velocidade de ataque |
| Vitalidade | vida e defesa |
| Inteligência | dano mágico e mana |
| Destreza | acerto, dano à distância, conjuração mais rápida |
| Sorte | crítico |

## Números
| Nome | Valor | Unidade | O que observar |
|---|---|---|---|
| Pontos no nível 1 | 48 | pontos | |
| Pontos ganhos do 1 ao 99 | 1225 | pontos | |
| Custo de um atributo do 1 ao 99 | 628 | pontos | dá para focar em 2 |
| Nível máximo de base | 99 | nível | |
| Nível de classe do Peregrino | 10 | nível | [ASSUMPTION] |
| Nível máximo de classe | 50 | nível | [ASSUMPTION] |

## Casos especiais
- Vários níveis de uma vez: soma os pontos de todos.
- Trocar equipamento não cura: a vida atual fica como estava, até o novo máximo.

## Open questions
- [ASSUMPTION] zerar pontos: grátis até o nível 20, depois com item.

## History
- 2026-12-24: designed.
