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
Cada material tem uso próprio [ASSUMPTION]: por exemplo, 10 Papos Acesos e 1 Resina fazem 1 Lamparina; 10 Lascas de Pedra Viva e 1 Frasco Vazio fazem 2 Óleos de Pedra; 10 Penas Rubras fazem 1 Pena do Vento.

## History
- 2026-12-25: criado a partir do pedido do dono.
