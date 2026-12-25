# Continuar daqui

Resumo para uma conversa nova. Quem trabalhar no projeto atualiza este arquivo ao fim de cada rodada e apaga o que já passou. **Atualizado:** 25/12/2026.

## Onde estamos
- Ramo `etapa/classes`, que inclui `etapa/m1`. Nada disso foi para o `main`.
- **No jogo, já na página privada do dono:** cidade, 11 bonecos, caminhada, controles em pé, deitado e no computador, 6 poderes de teste.
- **Pronto e fora do jogo:** 30 armas, 6 movimentos de luta, 48 skills, regras de nível, classe e dano, pedras e tela do Aprimorador.
- Tarefas e situação: [etapas/classes.md](etapas/classes.md). Regras: [classes](features/classes/design.md) e [evolução de arma](features/evolucao-de-arma/design.md).

## Decidido pelo dono
- Classes: Desocupado (inicial), Espadeiro, Feiticeiro, Pistoleiro, Arqueiro, Socador e Lâmina; escolha no nível 20.
- Falha da Soul: a arma volta ao +0 e o item fica. Esmeralda sempre 100%.
- Mostrar imagens e vídeos para o dono aprovar antes de colocar no jogo.

- Pedras: arte feita pelo dono (`docs/esbocos/classes/pedras-do-dono.jpg`). Bless sem brilho, Soul com reflexos suaves, Esmeralda com vários pontos acendendo e apagando.

## Falta o dono responder
1. Aprova armas, skills e a tela do Aprimorador?
2. O jogo vai se chamar Shamangnarok?
3. Aprova os bonecos, as cores e o ritmo da caminhada?
4. Conta e login por Firebase ou Supabase, no nome dele?

## Próximo passo
Com o ok dele: tarefa 7 (arma na ação, ataque, escolha de classe), depois 8 (campo com monstros) e 9 (criar personagem).

## Página do jogo
Gerar com `ferramentas/publicar.mjs` e atualizar o artefato "RPG Web" que já existe, sem criar outro: `09337479-b789-42a9-a498-728d7b4bcb27`.
