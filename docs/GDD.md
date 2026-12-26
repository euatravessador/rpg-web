# RPG Web (nome a definir): documento do jogo

**Versão:** 0.1 · **Atualizado:** 2026-12-25 · [Features](#feature-index) · [Decisões](#decisions) · [Histórico](#change-log) · [Referências](REFERENCIAS.md)

## Resumo
RPG de navegador no estilo do Ragnarok clássico: você explora campos e masmorras, derrota monstros, sobe de nível, distribui pontos e troca de classe. A diferença é a arma: ela aparece no boneco e muda de cor conforme evolui, e todo mundo vê quem tem uma arma forte.

| | |
|---|---|
| Gênero e câmera | RPG por toque ou clique; mapa 3D com bonecos 2D, câmera do alto que gira |
| Público | fãs do Ragnarok clássico |
| Plataforma | navegador, celular primeiro (toque), depois PC (mouse) |
| Sessão | 10 a 30 minutos, progresso salvo [ASSUMPTION] |
| Tecnologia | three.js [ASSUMPTION] |
| Escopo | primeiro uma versão pequena e jogável; o resto cresce por etapas |
| Referências | Ragnarok (mecânica, câmera, proporção), Lineage 2 (brilho da arma) |

## Pilares
1. **Quem jogou Ragnarok se sente em casa.** Na dúvida sobre regra, câmera ou ritmo, vale o jeito do clássico.
2. **A arma mostra quem você é.** Ela aparece sempre, na mão ou nas costas, e nenhuma roupa esconde o brilho.
3. **Mesma mecânica, arte nossa.** Mapas, bonecos, monstros, nomes, músicas e textos são criados do zero. Nada é extraído nem redesenhado por cima dos arquivos do Ragnarok.
4. **Funciona no dedo.** Se não dá para jogar bem no celular, não entra.

## Ciclo do jogo
```
caçar → ganhar XP e itens → distribuir pontos → evoluir arma → mapa mais difícil → caçar
```
- **Segundos:** andar, atacar, usar skill, pegar item.
- **Minutos:** voltar à cidade, vender, guardar, teleportar.
- **Entre sessões:** trocar de classe, montar o visual, levar a arma até +15.

## Feature index

| Feature | Status | Scope | Summary | Docs |
|---|---|---|---|---|
| Mundo e movimento | designed | MVP | mapas em quadradinhos, toque para andar, portais, teleporte por NPC | [design](features/mundo-e-movimento/design.md) |
| Níveis e atributos | designed | MVP | nível de base, 6 atributos e pontos para distribuir | [design](features/niveis-e-atributos/design.md) |
| Evolução de arma | designed | MVP | arma na mão ou nas costas, +0 a +15 com cor por nível | [design](features/evolucao-de-arma/design.md) |
| Combate | idea | MVP | tocar no monstro ataca; skills em botões | — |
| Classes, armas e skills | designed | MVP | todos começam iguais; no nível 20, uma de 6 classes | [design](features/classes/design.md) |
| Regiões do mundo | designed | MVP: região 1 | 4 cidades e 16 mapas, do mato ao gelo, cada vez mais fortes | [design](features/regioes/design.md) |
| Bichinhos | designed | depois da região 2 | um companheiro por classe, de +0 a +15 | [design](features/bichinhos/design.md) |
| Itens, dinheiro e quedas | designed | MVP | 44 itens úteis, uso automático, bancada, loja | [design](features/itens/design.md) |
| Conta e personagem | designed | MVP | login, nome, cabelo e progresso salvo | [design](features/conta-e-personagem/design.md) |
| Tela e ajustes | designed | MVP | mochila, skills e personagem na borda; som e gráficos no menu | [design](features/tela-e-ajustes/design.md) |
| Itens, mochila e loja | idea | MVP | equipar, vender, comprar poções | — |
| Visual | idea | depois | chapéus, asas, capas, roupas e cores | — |
| Cartas | idea | depois | monstro solta carta que encaixa no equipamento | — |
| Jogo online | idea | depois | outros jogadores, chat, grupo, troca | — |

## Milestones
1. **[M1](etapas/m1-sala-de-teste.md), cidade de teste:** uma cidade pequena com moradores, o boneco andando em 8 direções e a arma na mão e nas costas · pronto quando: o dono aprova no iPhone o tamanho, a silhueta e o jeito de andar.
2. **M2, arma viva:** os brilhos de +0 a +15 · pronto quando: o dono aprova cada cor num mostruário.
3. **M3, primeira caçada:** cidade pequena, campo, 3 monstros, 1 classe, itens e progresso salvo · pronto quando: dá para ir do nível 1 ao 10.
4. **M4, mundo:** mais mapas, masmorra, classes iniciais, roupas e asas · pronto quando: todas as classes iniciais jogam a primeira masmorra.
5. **M5, online:** servidor, contas, jogadores no mesmo mapa · pronto quando: dois celulares se veem com a arma brilhando.

## Decisions

| ID | Date | Decision | Alternatives considered | Why | Affects |
|---|---|---|---|---|---|
| D-001 | 2026-12-24 | Base no Ragnarok clássico | estilo AFK Journey; 3D | escolha do dono | tudo |
| D-002 | 2026-12-24 | Arte, mapas e nomes criados do zero | modificar os mapas originais | os mapas são da Gravity; os projetos abertos liberam só o código | mundo-e-movimento |
| D-003 | 2026-12-24 | Arma na mão em área de risco e nas costas em área segura | só na mão; só nas costas | pedido do dono | evolucao-de-arma |
| D-004 | 2026-12-24 | Arma comum evolui até +15 com cor | criar muitas armas raras | pedido do dono | evolucao-de-arma |
| D-005 | 2026-12-24 | Diretor que só coordena, um agente por função, integrador e testador | um agente só; agentes sem chefe | pedido do dono | [EQUIPE](EQUIPE.md) |
| D-006 | 2026-12-24 | Brilho nasce de dentro da arma e a cor depende só do nível, começando em azul clarinho no +5 | cor por arma; começar em prata; miolo limpo com luz só na borda | imagens e pedido do dono | evolucao-de-arma |
| D-007 | 2026-12-24 | Cores seguem a tabela do Lineage clássico: azul fraco a azul puro, depois vermelho | incluir roxo | pesquisa pedida pelo dono | evolucao-de-arma |
| D-008 | 2026-12-25 | Cenário e bonecos partem de modelos livres (KayKit, CC0), que depois ganham cara própria | desenhar tudo do zero; copiar mapas do Ragnarok | pedido do dono por uma base pronta e parecida | mundo-e-movimento |
| D-009 | 2026-12-25 | Seis classes escolhidas no nível 20, com o mesmo boneco | uma classe só na primeira versão | pedido do dono | classes |
| D-010 | 2026-12-25 | Arma na mão durante a ação e nas costas ou cintura no resto (ajusta a D-003) | na mão o tempo todo em área de risco | pedido do dono | classes, evolucao-de-arma |
| D-011 | 2026-12-25 | Senha nunca no GitHub, no Drive ou em e-mail | guardar no Drive do dono | qualquer jogador conseguiria copiar a chave | conta-e-personagem |
| D-012 | 2026-12-25 | Bless até o +7 sem falha; Soul do +7 ao +15, de 100% a 40%, e a falha volta ao +0; Esmeralda sempre 100% | material e moedas no ferreiro | pedido do dono | evolucao-de-arma |

## Open questions
- **A confirmar com o dono:** quando entra o online; nome do jogo.
- **Riscos:**
  - Arte: cada peça precisa de 8 direções e várias poses. A M1 mede isso com um boneco só.
  - Online: precisa de servidor ligado 24h; o GitHub só hospeda a parte do navegador.
  - Desempenho no iPhone com muitos brilhos. A M2 testa com 20 bonecos na tela.

## Change log
**0.1 (2026-12-24):** primeiro rascunho.
