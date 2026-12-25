# Níveis e atributos

**Status:** designed · **Updated:** 2026-12-25 · [GDD](../../GDD.md)

Um nível só, de 1 a 99. Cada nível dá pontos de atributo, que o jogador escolhe onde gastar, e as skills da classe abrem em níveis marcados.

## Regras
1. Monstro derrotado dá XP.
2. Subir do nível x para x+1 dá `arredonda para baixo(x / 5) + 3` pontos de atributo.
3. Aumentar um atributo de x para x+1 custa `arredonda para baixo((x - 1) / 10) + 2` pontos.
4. As skills abrem sozinhas pelo nível, sem pontos de skill.
5. Todo mundo começa Zé Ruela Desocupado e escolhe a classe no nível 20: ver [classes](../classes/design.md).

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
| Nível máximo | 99 | nível | |

## Casos especiais
- Vários níveis de uma vez: soma os pontos de todos.
- Trocar equipamento não cura: a vida atual fica como estava, até o novo máximo.

## Open questions
- [ASSUMPTION] zerar pontos: grátis até o nível 20, depois com item.

## History
- 2026-12-24: designed.
- 2026-12-25: saem o nível de classe e os pontos de skill; as skills abrem pelo nível.
