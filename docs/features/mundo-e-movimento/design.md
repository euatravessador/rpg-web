# Mundo e movimento

**Status:** designed · **Updated:** 2026-12-24 · [GDD](../../GDD.md)

Andar pelo mundo com a sensação do Ragnarok: terreno 3D com relevo, dividido em quadradinhos, e um boneco 2D cabeçudo que vira para 8 lados.

## Regras
1. Tocar no chão faz o boneco andar até lá desviando de obstáculos. Segurar o dedo faz ele seguir o dedo.
2. O boneco anda de quadradinho em quadradinho, sem parar entre eles.
3. Arrastar com dois dedos gira a câmera; pinça aproxima.
4. Na borda do mapa há portais brilhantes. Pisar neles leva ao mapa vizinho.
5. Na cidade, um NPC de transporte teleporta por moedas, guarda itens e salva o ponto de retorno.
6. Um item teleporta para um ponto aleatório do mapa e outro volta à cidade.
7. Cada mapa é **área segura** (cidade) ou **área de risco** (campo, masmorra). Isso decide onde a arma aparece.
8. A estrutura segue a lógica do clássico: capital murada com portões, campos em volta, cidades distantes e masmorras em andares. O desenho de cada mapa é nosso.

## Cenários
Cidades, mapas, níveis e monstros: ver [regiões](../regioes/design.md).

## Números
| Nome | Valor | Unidade | O que observar |
|---|---|---|---|
| Direções do boneco | 8 | lados | virar sem tranco |
| Velocidade inicial | 150 | ms por quadradinho | padrão do servidor aberto rAthena |
| Altura do boneco | 3 | cabeças | [ASSUMPTION] comparar lado a lado na M1 |
| Campo da M1 | 40 x 40 | quadradinhos | [ASSUMPTION] |
| Campos da capital | 80 x 80 | quadradinhos | [ASSUMPTION] atravessar em 12 s |

## Casos especiais
- Toque em lugar bloqueado: anda até o ponto livre mais próximo.
- Portal não dispara de novo ao chegar; o boneco nasce ao lado dele.

## History
- 2026-12-24: designed.
- 2026-12-25: quatro saídas da cidade, um campo por lado, a pedido do dono.
