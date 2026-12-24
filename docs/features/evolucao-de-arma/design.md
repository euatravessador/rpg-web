# Evolução de arma

**Status:** designed · **Updated:** 2026-12-24 · [GDD](../../GDD.md)

A arma é o cartão de visita do jogador. Ela sempre aparece no boneco e vai de +0 a +15, mudando de cor como no Lineage 2.

## Regras
1. **Área de risco:** arma na mão, com a mão fechada nela, parado, andando e atacando.
2. **Área segura:** arma presa nas costas, balançando de leve com o passo.
3. Um botão deixa sacar a arma na cidade para exibir.
4. O brilho aparece nos dois casos, para todos os jogadores.
5. Nas costas, a arma fica por cima da capa e das asas.
6. O ferreiro evolui +1 por tentativa, gastando material e moedas.
7. Até +5 é garantido. De +6 em diante pode falhar.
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

## Números
| Tentativa para | Chance | Média acumulada de tentativas desde +5 |
|---|---|---|
| +6 | 60% | 1,7 |
| +7 | 50% | 3,7 |
| +8 | 40% | 6,2 |
| +9 | 30% | 9,5 |
| +10 | 25% | 13,5 |
| +11 | 20% | 18,5 |
| +12 | 15% | 25,2 |
| +13 | 12% | 33,5 |
| +14 | 10% | 43,5 |
| +15 | 8% | 56 |

Chances são [ASSUMPTION] e valem para falha que só gasta o material. Se a arma puder quebrar ou cair de nível, precisam ser refeitas.

## Casos especiais
- Arco vai nas costas com aljava; adagas na cintura; escudo nas costas sob a arma.
- Muitos jogadores na tela: brilhos distantes ficam simples, sem faíscas.

## Open questions
- Teto: +15 com as cores encaixadas (proposta) ou +20 igual ao Lineage.
- Falha: só perde material (proposta), cai um nível, ou quebra a arma.
- [ASSUMPTION] dano ganho por nível, a definir junto com o combate.

## History
- 2026-12-24: designed.
- 2026-12-24: cores refeitas pela tabela do Lineage clássico; roxo retirado.
- 2026-12-24: miolo limpo e luz na borda e para fora, a pedido do dono.
- 2026-12-24: meio termo entre arma toda acesa e miolo limpo, a pedido do dono.
- 2026-12-24: mais cor dentro da arma, a pedido do dono.
- 2026-12-24: dono escolheu a primeira versão das cores do Lineage; as três seguintes foram descartadas.
