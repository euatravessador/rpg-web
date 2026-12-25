# M1: sala de teste

**Situação:** esperando o dono aprovar o começo · [GDD](../GDD.md)

**O que o dono recebe:** uma página para abrir no iPhone, com um campo pequeno, o boneco andando pelo toque em 8 direções e a espada na mão ou nas costas.

**Pronta quando:** o dono aprova no celular o tamanho, a silhueta e o jeito de andar.

| # | Tarefa | Agente | Depende de | Pronta quando | Situação |
|---|---|---|---|---|---|
| 1 | Corpo do boneco parado, nas 8 direções | `personagem` | — | silhueta reconhecível nas 8, no tamanho combinado | a fazer |
| 2 | Campo de 40 x 40 com grama, relevo leve, árvores e uma área segura | `mapas` | — | o mapa abre na câmera do jogo e informa onde dá para pisar | a fazer |
| 3 | Andar e parar, com pontos da mão e das costas em cada quadro | `movimentacao` | 1 | caminhada sem tranco e tabela de encaixe completa | a fazer |
| 4 | Uma espada simples, na mão e nas costas, com o brilho aprovado | `armas` | 3 | a mão segura o cabo em todos os quadros | a fazer |
| 5 | Sons de passo e de sacar a espada | `sons` | 3 | som no momento certo, depois do primeiro toque | a fazer |
| 6 | Juntar tudo: tocar para andar, desviar, trocar a espada de lugar por área | `integrador` | 2, 4, 5 | anda pelo mapa todo, a espada troca ao entrar na área segura | a fazer |
| 7 | Jogar em tela de iPhone e apontar defeitos | `testador` | 6 | lista de defeitos entregue | a fazer |
| 8 | Revisar, devolver o que ficou ruim e mostrar ao dono | diretor | 7 | dono recebe a página | a fazer |

As tarefas 1 e 2 rodam ao mesmo tempo, e depois a 4 e a 5.

**Fora desta etapa:** monstros, combate, níveis, roupas, online.
