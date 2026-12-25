# Níveis e atributos

**Status:** designed · **Updated:** 2026-12-25 · [GDD](../../GDD.md)

Um nível só, de 1 a 99. Cada nível dá pontos de atributo, que o jogador escolhe onde gastar, e as skills da classe abrem em níveis marcados.

## Regras
1. Monstro derrotado dá XP. Mais de 8 níveis abaixo do jogador, rende 12% menos por nível, até sobrar 4%.
2. Subir do nível x para x+1 dá `arredonda para baixo(x / 5) + 3` pontos de atributo.
3. Aumentar um atributo de x para x+1 custa `arredonda para baixo((x - 1) / 10) + 2` pontos.
4. As skills abrem sozinhas pelo nível, sem pontos de skill.
5. Todo mundo começa Desocupado e escolhe a classe no nível 20: ver [classes](../classes/design.md).

## Atributos (nomes nossos a definir)
| Papel | O que faz |
|---|---|
| Força | dano de espada, soqueira e adaga |
| Agilidade | ataque mais rápido com qualquer arma, skills voltam antes (até 30%), esquiva, anda mais rápido (até 20%) |
| Vitalidade | vida e defesa |
| Inteligência | dano do cajado, SP e recuperação de SP |
| Destreza | dano de pistola e arco, acerto |
| Sorte | crítico e um pouco de queda de itens |

Cada ponto já muda um número, e cada dezena cheia (10, 20, 30...) dá um extra.

## Números
| Nome | Valor | Unidade | O que observar |
|---|---|---|---|
| Pontos no nível 1 | 48 | pontos | |
| Pontos ganhos do 1 ao 99 | 1225 | pontos | |
| Custo de um atributo do 1 ao 99 | 628 | pontos | dá para focar em 2 |
| Nível máximo | 99 | nível | |
| Dano perdido por nível que o monstro tem a mais | 4 | % | para em 70% |

| Nível | Golpe simples | Crítico | Skill mais forte | Vida |
|---|---|---|---|---|
| 1 | 8 | 13 | - | 83 |
| 20 | 69 | 111 | 175 | 633 |
| 30 | 156 | 249 | 394 | 1.134 |
| 50 | 546 | 873 | 2.358 | 2.672 |
| 75 | 1.469 | 2.351 | 6.348 | 5.798 |
| 99 | 2.435 | 3.897 | 10.524 | 10.343 |

Média das 6 classes contra monstro do mesmo nível, com arma +3 no 50, +5 no 75 e +7 no 99.

| Mapa | Níveis | Horas |
|---|---|---|
| verde | 1 a 8 | 1,5 |
| laranja | 8 a 16 | 3,7 |
| vermelho | 16 a 23 | 4,5 |
| proibido | 23 a 30 | 6 |

## Casos especiais
- Vários níveis de uma vez: soma os pontos de todos.
- Trocar equipamento não cura: a vida atual fica como estava, até o novo máximo.

## Open questions
- [ASSUMPTION] zerar pontos: grátis até o nível 20, depois com item.

## History
- 2026-12-24: designed.
- 2026-12-25: saem o nível de classe e os pontos de skill; as skills abrem pelo nível.
- 2026-12-25: dano que chega aos milhares, atributos novos e 15 horas até o nível 30, a pedido do dono.
