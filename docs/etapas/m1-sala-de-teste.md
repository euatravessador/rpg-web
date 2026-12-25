# M1: cidade de teste

**Situação:** em andamento, ramo `etapa/m1` · [GDD](../GDD.md) · Em 25/12/2026 o dono trocou o campo vazio por uma cidade com personagens.

**O que o dono recebe:** uma página para abrir no iPhone, com uma cidade medieval no espírito das capitais do Ragnarok, um boneco que anda pelo toque e outros personagens pela cidade.

**Pronta quando:** o dono aprova no celular a cidade, o tamanho e a silhueta dos bonecos e o jeito de andar.

| # | Tarefa | Agente | Depende de | Situação |
|---|---|---|---|---|
| 1 | Cidade murada, com praça, ruas, casas, igreja, castelo e feira | `mapas` | — | pronta |
| 2 | Bonecos 2D em 8 direções, parado e andando, a partir dos modelos livres | `personagem` | — | pronta |
| 3 | Juntar: câmera, tocar para andar, desviar, moradores passeando | `integrador` | 1, 2 | em revisão |
| 4 | Jogar em tela de iPhone e apontar defeitos | `testador` | 3 | pronta, falta o dono testar no iPhone |
| 5 | Revisar e mostrar ao dono | diretor | 4 | a fazer |
| 6 | Espada na mão e nas costas, com o brilho aprovado | `armas` | dono gostar da base | a fazer |
| 7 | Sons de passo e de sacar a espada | `sons` | 6 | a fazer |

A tarefa 2 inclui parado e andando porque os modelos já vêm animados; os próximos movimentos são do agente `movimentacao`.

**Fora desta etapa:** monstros, combate, níveis, loja funcionando, online.

## Pedidos do dono em 25/12

| Tarefa | Agente | Como saber que ficou pronta | Situação |
|---|---|---|---|
| Bonecos na proporção e no tom do print dele (3 primeiros) | personagem | silhueta de cerca de 3,2 cabeças, corpo fino, pixel pintado | pronta, falta o dono aprovar |
| Refazer os outros 8 no mesmo estilo | personagem | nenhum boneco antigo na cidade | pronta, falta o dono aprovar |
| Cores da cidade mais suaves e opacas | mapas | tom claro, pouca saturação | pronta, falta o dono aprovar |
| Controles com o celular deitado | interface | direcional à esquerda, botões de poder à direita, arrastar skill para o botão; em pé segue o toque no chão; no computador só a barra F1 a F9 | pronta, falta o dono testar no iPhone |
