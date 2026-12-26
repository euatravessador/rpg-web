# Itens, dinheiro e quedas

**Status:** designed · **Updated:** 2026-12-25 · [GDD](../../GDD.md)

Todo item serve para alguma coisa além de vender: comer, usar, fabricar ou completar missão.

## Regras
1. A moeda é a **pataca**. Vem da venda de itens na loja; monstro não solta moeda direto [ASSUMPTION].
2. **Vida e SP:** tocar no item usa na hora. No Menu, em "Uso automático", o jogador liga e escolhe a porcentagem de vida e de SP em que o item é usado, e qual item. Desligado, tudo é manual. Espera de 1 s entre um uso e outro [ASSUMPTION].
3. Material de monstro cai com frequência e se junta em pilhas. Vira outra coisa na **bancada** ou entra em missão.
4. **Bless** e **Soul** seguem [evolução de arma](../evolucao-de-arma/design.md). **Esmeralda** só cai do chefe de cada região, o do lado proibido, e em maior quantidade nas regiões mais fortes.
5. **Arma:** cada região solta com frequência o degrau dela. O chefe solta, às vezes, a do degrau seguinte, que nenhum outro monstro da região dá e que facilita o começo da próxima.

| Região | Degrau comum | Do chefe | Esmeralda por chefe [ASSUMPTION] |
|---|---|---|---|
| Mato | 1 e 2 | 3 | 15% de cair 1 |
| Areia | 3 | 4 | 35% de cair 1 |
| Obscura | 4 | 5 | 60% de cair 1 |
| Gelo | 5 | 5 com +7 a +9 | 1 certa, 40% de cair outra |

## Os 44 primeiros itens
| Tipo | Itens e para que servem |
|---|---|
| Comida, vida | Caju 5%, Goiaba 8%, Jabuticaba 10%, Pão de Queijo 15%, Pamonha 25%, Moqueca 40% |
| Comida, SP | Rapadura 8%, Guaraná em Pó 15%, Café Coado 25% |
| Frasco | de Vida pequeno, médio e grande: 20%, 35%, 60%; de SP pequeno, médio e grande: 15%, 30%, 50% |
| Uso | Pena de Retorno (volta à cidade), Pena do Vento (vai para um ponto ao acaso do mapa), Fumo de Espantar (bravos ignoram você por 60 s), Isca de Cheiro (junta monstros), Pimenta Brava (ataca 10% mais rápido por 5 min), Óleo de Pedra (10% mais defesa por 5 min), Mel de Jataí (recupera vida aos poucos por 5 min), Chá de Boldo (tira veneno e lentidão), Trevo da Sorte (5% mais crítico por 5 min), Lamparina de Vaga-Lume (20% mais queda de itens por 10 min) |
| Material da floresta | Casca de Tatu, Papo Aceso, Pinhão Dourado, Moeda Enferrujada, Pena Rubra, Coral Vivo, Garra de Carcará, Crina de Guará, Lasca de Pedra Viva, Capim Trançado, Fio de Cipó, Pelo de Onça |
| Do chefe | Olho do Mapinguari |
| Base da bancada | Frasco Vazio, Semente de Ipê, Resina, Pó de Osso, Tecido de Algodão, Carvão |

## Bancada
Cada material tem uso próprio [ASSUMPTION]. Fazer rende mais do que vender o material e comprar pronto.

| Gasta | Faz |
|---|---|
| 10 Casca de Tatu, 2 Pó de Osso | 2 Isca de Cheiro |
| 10 Papo Aceso, 1 Resina | 1 Lamparina de Vaga-Lume |
| 8 Pinhão Dourado, 1 Carvão | 3 Café Coado |
| 8 Moeda Enferrujada, 1 Semente de Ipê | 1 Trevo da Sorte |
| 10 Pena Rubra | 3 Pena do Vento |
| 6 Coral Vivo, 3 Frasco Vazio | 3 Frasco de Vida Médio |
| 6 Garra de Carcará, 1 Carvão | 2 Pimenta Brava |
| 6 Crina de Guará, 1 Tecido de Algodão | 3 Pena de Retorno |
| 10 Lasca de Pedra Viva, 1 Frasco Vazio | 2 Óleo de Pedra |
| 8 Capim Trançado, 1 Carvão | 2 Fumo de Espantar |
| 8 Fio de Cipó, 2 Frasco Vazio, 1 Semente de Ipê | 2 Frasco de SP Grande |
| 6 Pelo de Onça, 2 Frasco Vazio, 1 Pó de Osso | 2 Frasco de Vida Grande |
| 1 Olho do Mapinguari, 15 Frasco Vazio, 2 Resina | 15 Frasco de Vida Grande |
| 3 Semente de Ipê, 2 Resina | 1 Mel de Jataí |
| 1 Capim Trançado, 1 Frasco Vazio | 1 Chá de Boldo |
| 2 Goiaba, 1 Frasco Vazio | 1 Frasco de Vida Pequeno |
| 2 Rapadura, 1 Frasco Vazio | 1 Frasco de SP Pequeno |

## Loja e quedas
| A loja vende | Patacas | Paga por ele |
|---|---|---|
| Caju | 6 | 2 |
| Goiaba | 10 | 3 |
| Rapadura | 14 | 4 |
| Frasco de Vida Pequeno | 30 | 8 |
| Frasco de Vida Médio | 75 | 18 |
| Frasco de SP Pequeno | 40 | 10 |
| Frasco de SP Médio | 100 | 24 |
| Pena de Retorno | 80 | 15 |
| Pena do Vento | 60 | 12 |
| Arma de degrau 1 | 150 | 15 |
| Arma de degrau 2 | 1.200 | 90 |

| O que cai | Chance por monstro comum [ASSUMPTION] |
|---|---|
| Material próprio da espécie | 30% a 40% |
| Comida, base e frasco | 2% a 15% cada |
| Arma do degrau da região | 2% |
| Bless | 1% |
| Soul, nível 30 ou mais | 1 em 800; chefe 1 em 80 |

O chefe larga sempre o material dele e uma arma, que em 25% das vezes é a do degrau seguinte. A Sorte e a Lamparina aumentam item e arma, nunca pedra. A tabela por espécie está em `jogo/regras/quedas.js`.

## History
- 2026-12-25: criado a partir do pedido do dono.

## Flechas (pedido do dono em 26/12)
O Arqueiro gasta 1 por golpe ou skill de dano; o jogo usa sozinho a melhor que o nível deixa. Rank do nível: dano inteiro. Um abaixo 90%, dois 82%, três 76%, quatro 70%. Sem flecha: 60%, mas continua jogando.

| Flecha | Rank | Nível | 100 na loja |
|---|---|---|---|
| Bambu | D | 10 | 10 patacas |
| Ferro | C | 20 | 20 |
| Pena Rubra | B | 30 | 40 |
| Cipó | A | 42 | 80 |
| Trovoada | S | 55 | 150 |

Ao virar Arqueiro ganha 500 de Bambu. Monstro solta, só para Arqueiro, 15 flechas do nível dele em 20% das vezes (chefe sempre). Flecha não se vende.
