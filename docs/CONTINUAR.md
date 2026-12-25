# Continuar daqui

Resumo para uma conversa nova. Quem trabalhar no projeto atualiza este arquivo ao fim de cada rodada e apaga o que já passou. **Atualizado:** 25/12/2026, 16h.

## Onde estamos
- Ramo `etapa/classes`, que inclui `etapa/m1`. Nada disso foi para o `main`.
- **No jogo e na página do dono:** cidade Fronteira com 4 saídas, 4 mapas da região 1 com placas, 13 monstros (chefe Mapinguari), luta, 6 classes, 48 skills, 30 armas, atributos, mochila, pedras, Aprimorador, guia da praça, Modo teste, progresso salvo no aparelho.
- **Desenhado e fora do jogo:** 44 itens (`jogo/itens/`), esboço dos 6 bichinhos em 3 formas (`jogo/bichinhos/`), Boiúna de Gelo.
- Tarefas: [etapas/classes.md](etapas/classes.md). Mundo: [regiões](features/regioes/design.md). [Itens](features/itens/design.md). [Bichinhos](features/bichinhos/design.md).

## Decidido pelo dono
- Força sobe cima, direita, baixo, esquerda, e de uma região para a outra: mato, areia, obscura, gelo.
- Um chefe só por região, no mapa proibido. Nenhum monstro é outro com cor trocada.
- Cerca de 15 horas de jogo até o nível 30. Esmeralda só cai de chefe.
- Pedras com a arte dele. Falha da Soul volta ao +0 e o item fica.
- Mostrar imagens e vídeos para o dono aprovar antes de colocar no jogo. Dar opções quando a ideia estiver aberta.

## Falta o dono responder
1. Aprova os 6 bichinhos e os 44 itens?
2. O jogo vai se chamar Shamangnarok?
3. Conta e login por Firebase ou Supabase, no nome dele?

## Próximo passo
Com o ok: tarefa 22 (itens, loja, bancada, uso automático, quedas, XP de 15 h). Depois região 2, o deserto: cidade, teleporte, 4 mapas, monstros. Depois os bichinhos no jogo, que dependem de itens do deserto.

## Página do jogo
Gerar com `ferramentas/publicar.mjs` e atualizar o artefato "RPG Web" que já existe, sem criar outro: `09337479-b789-42a9-a498-728d7b4bcb27`.
