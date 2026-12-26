# Continuar daqui

Resumo para uma conversa nova. Quem trabalhar no projeto atualiza este arquivo ao fim de cada rodada e apaga o que já passou. **Atualizado:** 26/12/2026, 10h20.

## Onde estamos
- Ramo `etapa/classes`, que inclui `etapa/m1`. Nada disso foi para o `main`.
- **No jogo e na página do dono:** cidade Fronteira com 4 saídas, 4 mapas da região 1 com placas, 13 monstros (chefe Mapinguari), luta, 6 classes, 48 skills, 30 armas, atributos, mochila, pedras, Aprimorador, guia da praça, Modo teste, progresso salvo no aparelho.
- **Regiões 2, 3 e 4 no jogo, ainda sem monstros:** cidades Miragem, Cinzal e Alvorada Branca, 12 mapas, moradores com roupa do lugar, viagem com Aurora. Uma linha por região em `jogo/nucleo/regioes.js`.
- **Desenhado e fora do jogo:** 44 itens (`jogo/itens/`), esboço dos 6 bichinhos em 3 formas (`jogo/bichinhos/`), Boiúna de Gelo.
- Tarefas: [etapas/classes.md](etapas/classes.md). Mundo: [regiões](features/regioes/design.md). [Itens](features/itens/design.md). [Bichinhos](features/bichinhos/design.md).

## Decidido pelo dono
- Força sobe cima, direita, baixo, esquerda, e de uma região para a outra: mato, areia, obscura, gelo.
- Um chefe só por região, no mapa proibido. Nenhum monstro é outro com cor trocada.
- Cerca de 15 horas de jogo até o nível 30. Esmeralda só cai de chefe.
- Pedras com a arte dele. Falha da Soul volta ao +0 e o item fica.
- Mostrar imagens e vídeos para o dono aprovar antes de colocar no jogo. Dar opções quando a ideia estiver aberta.

- Itens e bichinhos aprovados em 25/12. Monstros da floresta aprovados, com a sombra embaixo quase sumindo (`jogo/monstros/corpos.js`).
- Dano dado em branco, crítico maior e laranja, dano recebido sempre vermelho. Agilidade acelera ataque, magia e andar.

- Poderes: ficam os antigos, em pixel e opacos. Effekseer não entra.
- **No jogo:** entrada ("Jogar neste aparelho"), escolher e criar personagem (6 lugares, homem ou mulher, 66 cabelos, 10 cores), rosto novo em todos, moradores também, agilidade acelerando golpe e magia. [Conta e personagem](features/conta-e-personagem/design.md). Falta o login de verdade: Firebase escolhido.

## Falta o dono responder
1. Aprova o equilíbrio final das classes e dos chefes? ([níveis](features/niveis-e-atributos/design.md); teste em `jogo/regras/equilibrio.mjs`)
2. Aprova os 12 monstros do deserto? (vídeo enviado em 26/12)
3. O jogo vai se chamar Shamangnarok? O dinheiro vai se chamar pataca?
4. Conta e login pelo Firebase, no nome dele? Falta ele criar o projeto, com passo a passo nosso.

## Próximo passo
- **Tarefa 22 parada no meio.** As regras (`jogo/regras/`) estão prontas e testadas em `teste.mjs`. As telas (`jogo/interface/`) foram interrompidas pelo dono: mochila em abas, loja, bancada e uso automático estão escritos, mas ninguém conferiu. Só retomar se ele pedir. Falta depois ligar tudo em `jogo/nucleo/` (`sortearQuedas`, nível do monstro em `ganharXp`, `usarAutomatico`).
- Dano aprovado em 26/12: golpe 2.435 no 99, skills em média 5 a 7 mil. Monstro e chefe dos últimos mapas nunca caem na hora. Agilidade acelera golpe, magia e recarga. As 6 classes equilibradas.
- Depois: monstros da região 2 (`covas` com `especie: null` nos 12 mapas novos) e bichinhos no jogo.

## Página do jogo
Gerar com `ferramentas/publicar.mjs` e atualizar o artefato "RPG Web" que já existe, sem criar outro: `09337479-b789-42a9-a498-728d7b4bcb27`.
