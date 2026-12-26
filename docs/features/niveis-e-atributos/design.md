# Níveis e atributos

**Status:** designed · **Updated:** 2026-12-26 · [GDD](../../GDD.md)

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
| Agilidade | golpe, tiro, soco e magia mais rápidos, skills voltam antes (até 30%), esquiva, anda mais rápido (até 20%) |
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

| Nível | Golpe simples | Crítico | Skill média | Skill mais forte | Vida | Golpe do monstro em nós |
|---|---|---|---|---|---|---|
| 1 | 8 | 13 | - | - | 83 | 4 |
| 10 | 34 | 55 | - | - | 255 | 15 |
| 20 | 69 | 111 | 155 | 168 | 693 | 59 |
| 30 | 156 | 249 | 340 | 384 | 1.240 | 124 |
| 50 | 546 | 873 | 1.221 | 1.503 | 2.923 | 340 |
| 75 | 1.469 | 2.351 | 3.288 | 4.047 | 6.338 | 790 |
| 99 | 2.435 | 3.897 | 5.451 | 6.710 | 11.304 | 1.547 |

Média das 6 classes contra monstro do mesmo nível, com arma +3 no 50, +5 no 75 e +7 no 99. Skill sem crítico e somando todos os golpes; a mais forte não passa de 7.000 no nível 99, fora o crítico.

### Tempo de luta
| Região | Monstro comum do mesmo nível | Vida perdida por luta | Chefe | Jogador | Tempo com frascos |
|---|---|---|---|---|---|
| Mato | 3 a 7 s | 10% a 37% | Mapinguari 36 | 30 | 2,9 a 3,4 min |
| Areia | 6 a 9 s | 25% a 42% | Carrega-Pirâmide 58 | 52 | 5,1 a 5,9 min |
| Lava | 10 a 11 s | 47% a 49% | nível 82 [ASSUMPTION] | 76 | 6,1 a 7,2 min |
| Gelo | 11 a 13 s | 48% a 50% | Boiúna de Gelo 99 | 99 | 9,2 a 11,2 min |

Metas dos chefes, na ordem: 2 a 4, 4 a 6, 5 a 8 e 8 a 12 minutos. Conferir com `node jogo/regras/equilibrio.mjs`.

### Agilidade
Vale igual para golpe, tiro, soco e magia. Com skill e item juntos, a velocidade para em 2,5 vezes.

| Agilidade | Velocidade da ação | Recarga de 10 s | Andar |
|---|---|---|---|
| 1 | 1x | 10 s | normal |
| 50 | 1,4x | 8,4 s | +10% |
| 99 | 1,77x | 7 s | +20% |
| 99 com Sangue Quente ou Ligeireza | 2,5x | 7 s | +20% (Ligeireza soma 30%) |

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
- 2026-12-26: skills entre 5 e 7 mil no nível 99, tempo de luta por região e chefe, agilidade também na magia, a pedido do dono.
