# Contratos entre as partes

O que os agentes combinam para as peças se encaixarem. O integrador cuida deste arquivo. Os valores são o ponto de partida e serão confirmados na M1.

| Assunto | Combinado | Quem entrega | Quem usa |
|---|---|---|---|
| Medida | 1 quadradinho = 1 unidade | mapas | todos |
| Direções | 8, na ordem S, SO, O, NO, N, NE, L, SE, numeradas de 0 a 7 | movimentacao | armas, roupas-e-asas, monstros |
| Quadro do boneco | 128 x 128 px, pés no centro da linha y = 112 | personagem | movimentacao, armas, roupas-e-asas |
| Encaixe | por quadro: `mao` e `costas`, cada um com x, y, ângulo e se fica na frente do corpo | movimentacao | armas |
| Camadas, de trás para frente, visto de frente | asas, arma nas costas, corpo, roupa, cabelo, chapéu, arma na mão | integrador | todos os visuais |
| Camadas, visto de costas | corpo, roupa, cabelo, chapéu, asas, arma nas costas | integrador | todos os visuais |
| Área do mapa | `segura` ou `risco` | mapas | armas, monstros |
| Nível da arma | número de 0 a 15 vindo das regras | regras-do-jogo | armas, interface, sons |
| Acontecimentos | nomes como `golpe`, `acerto`, `passo`, `subiu-nivel`, `arma-evoluiu`, `skill-usada` | integrador | sons, poderes, interface |
| Nomes de arquivo | minúsculas, sem acento, com hífen | todos | todos |
