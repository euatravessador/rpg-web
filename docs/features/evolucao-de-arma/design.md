# Evolução de arma

**Status:** designed · **Updated:** 2026-12-24 · [GDD](../../GDD.md)

A arma é o cartão de visita do jogador. Ela sempre aparece no boneco e vai de +0 a +15, mudando de cor como no Lineage 2.

## Regras
1. **Na ação:** arma na mão, com a mão fechada nela.
2. **No resto do tempo:** arma nas costas ou na cintura, balançando de leve com o passo.
3. Um botão deixa sacar a arma na cidade para exibir.
4. O brilho aparece nos dois casos, para todos os jogadores.
5. Nas costas, a arma fica por cima da capa e das asas.
6. O **Aprimorador**, NPC na praça da cidade central, sobe +1 por tentativa, gastando uma pedra.
7. **Bless**, pedra roxa apagada, serve até o +7 e nunca falha. **Soul**, pedra rosa brilhante e rara, serve do +7 ao +15.
8. Qualquer arma pode chegar ao +15; a cor depende do nível, não da arma.

## Cores
O brilho parece nascer de dentro da arma: a peça acende por dentro, o contorno segue o formato dela e a luz vaza em volta, ficando fraca nas pontas. A cor vem só do nível; a mesma arma passa por todas.

| Nosso nível | Equivale no Lineage | Cor | Efeito |
|---|---|---|---|
| +0 a +4 | +0 a +3 | nenhuma | arma normal |
| +5 | +4 | azul acinzentado | luz quase sumindo |
| +6 | +6 | azul clarinho | suave |
| +7 | +7 e +8 | azul claro | já dá para ver de longe |
| +8 | +9 | azul médio | halo do formato da arma |
| +9 | +10 e +11 | azul forte | luz no centro da arma |
| +10 | +12 e +13 | azul escuro forte | membrana em volta |
| +11 | +15 | azul puro | o azul mais intenso |
| +12 | +16 | vermelho escuro | troca de cor: todo mundo nota |
| +13 | +18 | vermelho forte | raios saindo do centro |
| +14 | +20 | vermelho vivo | membrana pulsando |
| +15 | nosso | vermelho com clarão branco e dourado | raios fortes, faíscas, rastro ao atacar |

### De onde vêm as cores
Tabela do próprio Lineage 2 clássico (Interlude), em vermelho/verde/azul de 0 a 255, [publicada no L2JBrasil](https://www.l2jbrasil.com/topic/116641-alterando-o-glow-hero/) e conferida com fotos no Google Imagens em 24/12/2026.

| Lineage | R, G, B | Força |
|---|---|---|
| +4 | 30, 30, 40 | 0,1 |
| +5 | 35, 45, 60 | 0,1 |
| +6 | 35, 65, 90 | 0,1 |
| +7 | 40, 87, 126 | 0,4 |
| +8 | 30, 80, 135 | 0,5 |
| +9 | 20, 70, 145 | 0,6 |
| +10 | 10, 60, 160 | 0,7 |
| +11 | 0, 50, 180 | 0,8 |
| +12 | 0, 40, 200 | 0,9 |
| +13 a +15 | 0, 30, 220 a 255 | 1 |
| +16 | 160, 20, 20 | 1 |
| +17 | 180, 10, 10 | 1 |
| +18 a +20 | 200 a 220, 0, 0 | 1 |

Roxo não faz parte dessa sequência. Nas fotos ele aparece em armas com um segundo efeito (augmentation), em armas épicas e em outras versões do jogo.

**Aprovado pelo dono em 24/12/2026:** [brilho-de-arma.html](../../esbocos/brilho-de-arma.html). É a referência do visual; no jogo, o brilho deve ficar igual a ele. Não altere sem o dono pedir.

## Tela do Aprimorador
Duas lacunas lado a lado: a arma e a pedra. Assim que as duas estão no lugar, a tela diz se aquela pedra serve para aquela arma. Se servir, mostra embaixo a chance de sucesso e o botão OK; se não, explica o motivo ("Esta arma já está no +7: use Soul").

## Números
| Para chegar a | Pedra | Chance | Soul gastas, em média, desde o +7 |
|---|---|---|---|
| +1 a +7 | 1 Bless cada | 100% | 0 |
| +8 | 1 Soul | 100% | 1 |
| +9 | 1 Soul | 100% | 2 |
| +10 | 1 Soul | 90% | 3,1 |
| +11 | 1 Soul | 80% | 4,4 |
| +12 | 1 Soul | 70% | 5,8 |
| +13 | 1 Soul | 60% | 7,5 |
| +14 | 1 Soul | 50% | 9,5 |
| +15 | 1 Soul | 40% | 12 |

A média vale para falha que só perde a pedra [ASSUMPTION]. Se a arma também cair de nível, o +15 fica bem mais caro.

| Pedra | Onde cai | Chance por monstro [ASSUMPTION] | Tempo caçando sem parar |
|---|---|---|---|
| Bless | qualquer monstro | 1 em 100 | perto de 25 minutos cada |
| Soul | monstro de nível 30 ou mais; chefe tem chance maior | 1 em 800 | perto de 3 horas cada |

Contas com cerca de 250 monstros por hora. Do +0 ao +7 dá umas 3 horas; do +7 ao +15, umas 38 horas.

## Casos especiais
- Arco vai nas costas com aljava; adagas na cintura; escudo nas costas sob a arma.
- Muitos jogadores na tela: brilhos distantes ficam simples, sem faíscas.

## Open questions
- Teto: +15 com as cores encaixadas (proposta) ou +20 igual ao Lineage.
- Falha com Soul: só perde a pedra (proposta), cai um nível, ou quebra a arma.
- [ASSUMPTION] dano ganho por nível, a definir junto com o combate.

## History
- 2026-12-24: designed.
- 2026-12-24: cores refeitas pela tabela do Lineage clássico; roxo retirado.
- 2026-12-24: miolo limpo e luz na borda e para fora, a pedido do dono.
- 2026-12-24: meio termo entre arma toda acesa e miolo limpo, a pedido do dono.
- 2026-12-24: mais cor dentro da arma, a pedido do dono.
- 2026-12-24: dono escolheu a primeira versão das cores do Lineage; as três seguintes foram descartadas.
- 2026-12-25: pedras Bless e Soul, NPC Aprimorador e chances novas, a pedido do dono.
