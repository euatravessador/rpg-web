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

| Nível | Cor | Efeito |
|---|---|---|
| +0 a +4 | nenhuma | arma normal |
| +5 | azul clarinho | luz quase sumindo |
| +6 | azul claro | suave |
| +7 | azul claro | firme, já dá para ver de longe |
| +8 | azul | halo do formato da arma |
| +9 | azul médio | halo maior, luz correndo na lâmina |
| +10 | azul forte | ponto de luz no centro da arma |
| +11 | azul escuro | intenso, halo cheio |
| +12 | azul virando roxo | membrana em volta |
| +13 | roxo intenso | membrana e raios saindo do centro |
| +14 | vermelho vivo | membrana pulsando |
| +15 | vermelho e dourado alternando | membrana, raios fortes, faíscas, rastro ao atacar |

Base: Lineage 2. O arquivo de brilho do jogo começa no +4 em cinza azulado fraco e fecha em azul forte por volta do +11; o guia High Five segue com violeta no +12, vermelho no +15 e vermelho escuro com faíscas no +16. Aqui tudo foi encaixado entre +5 e +15.

Esboço para aprovar as cores: [brilho-de-arma.html](../../esbocos/brilho-de-arma.html).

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
- Falha: só perde material (proposta), cai um nível, ou quebra a arma.
- [ASSUMPTION] dano ganho por nível, a definir junto com o combate.

## History
- 2026-12-24: designed.
- 2026-12-24: cores refeitas nível a nível, a partir das imagens do dono.
