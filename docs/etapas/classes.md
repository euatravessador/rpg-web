# Etapa: classes, armas e skills

Pedido do dono em 25/12/2026. Plano em [classes](../features/classes/design.md).

| # | Tarefa | Agente | Depende de | Como saber que ficou pronta | Situação |
|---|---|---|---|---|---|
| 1 | 30 armas e mostruário | armas | nada | 5 por tipo, da simples à trabalhada, legíveis no tamanho do jogo | pronta, aprovada em 25/12 |
| 2 | Movimentos de espada, magia, tiro, flecha, soco e adaga | movimentacao | nada | lê bem em 8 direções; a mão aponta para o alvo | pronta, aprovada em 25/12 |
| 3 | Efeitos de Tempestário, Bacamarteiro e Ventaneiro | poderes | nada | cada skill se reconhece sem ler o nome | pronta, aprovada em 25/12 |
| 4 | Efeitos de Montante, Ferrabrás e Vulto | poderes | motor de efeitos da 3 | idem | pronta, aprovada em 25/12 |
| 5 | Regras: níveis, classes, dano, progresso | regras-do-jogo | nada | testes passam; do nível 1 ao 20 | pronta, aprovada em 25/12 |
| 6 | Mostrar armas, movimentos e skills ao dono | diretor | 1 a 4 | o dono aprova | a fazer |
| 7 | Juntar no jogo: arma na ação, ataque, skills, escolha de classe, dois mapas, Aprimorador | integrador | 8, 12 e 13 | joga no iPhone | pronta, falta testar no iPhone |
| 8 | Campo com áreas do nível 1 ao 18 e canto do chefe | mapas | nada | tudo alcançável, bonito, leve | pronta |
| 9 | Criar personagem: nome, cabelo e cor | personagem, interface | 6 | aparência salva no aparelho | a fazer |
| 10 | Conta e login | a definir | serviço escolhido pelo dono | entra de outro aparelho e acha tudo | a fazer |
| 11 | Pedras Bless, Soul e Esmeralda, NPC Aprimorador e tela das duas lacunas | regras-do-jogo, npcs-e-missoes, interface | regras e desenho já; ligar no jogo, 7 | arma vai do +0 ao +15 com as cores aprovadas | pronta, no jogo |
| 12 | 6 monstros e 1 chefe: corpo, animação e comportamento | monstros | nada | silhuetas próprias, perseguem e voltam | pronta |
| 13 | Placar, mochila, atributos, escolha de classe, 48 ícones, números de dano | interface | nada | toque em pé, deitado e computador | pronta |
| 14 | Três campos novos: Costa, Mata e Serra | mapas | nada | um por saída, entrada do lado oposto, cenários diferentes | pronta |
| 15 | 7 monstros novos da região 1, com chefe Mapinguari | monstros | nada | silhuetas próprias | pronta |
| 16 | Mulher do teleporte, vendedor de armas e moedas | npcs-e-missoes, regras-do-jogo | cidade 2 | compra e viaja | a fazer |
| 17 | Placas nos portões, trechos altos, vegetação variada, mistura de monstros | mapas | nada | tudo alcançável, trilhas diferentes | pronta |
| 18 | Guia da praça e tamanho dos monstros por força | integrador, monstros | nada | fala sozinho e abre a explicação | pronta |
| 19 | Vídeo por classe: 8 skills com as 5 armas | diretor | nada | o dono vê todas | pronta |
| 20 | Esboço dos 6 bichinhos em 3 formas | monstros | nada | o dono aprova | pronta, aprovada |
| 21 | Desenho dos 44 itens | armas | nada | o dono aprova | pronta, aprovada |
| 22 | Itens, loja, bancada, uso automático, quedas e XP de 15 h até o nível 30 | regras-do-jogo, interface, integrador | 21 | joga e mede | fazendo: regras prontas, telas pela metade |
| 23 | Região 2: cidade Miragem, formato novo, com lista de moradores e falas | mapas | nada | tudo alcançável, sem praça redonda | pronta |
| 24 | Região 2: Dunas, Rochedos, Tumbas e Pirâmides | mapas | nada | caminhos próprios, tudo alcançável | pronta |
| 25 | Roupas do deserto para os moradores e a mulher do teleporte | roupas-e-asas | nada | mesmas pessoas, roupa de deserto | pronta |
| 26 | Várias cidades no jogo, teleporte e região 2 ligada | integrador | 23, 24, 25 | viaja, anda e volta | pronta |
| 27 | Região 3, lava: cidade, 4 mapas, roupas, ligação | os mesmos | 26 | idem | pronta |
| 28 | Região 4, gelo: cidade, 4 mapas, roupas, ligação | os mesmos | 27 | idem | pronta |
| 29 | Placas pequenas penduradas no meio do arco de cada saída, nenhuma no chão | mapas | 28 | legível e discreta nos 16 portões e 16 mapas | pronta |

## Notas para a tarefa 7
- **Ação:** `heroi.preparar(tipo)` ao equipar; `heroi.agir(estado, velocidade)` devolve os instantes do golpe. Folha própria por movimento, baixada só quando usada.
- **Arma:** todo quadro, `a.por(encaixe, camera, opcoes)`. Arco usa `mao2` e `puxar(k)`; soqueira usa as duas mãos; guardada é `costas` com `{ costas: true }`.
- **Efeito:** `poderes.tocar(id, quem, alvos, aoAcertar, semEstado)`. `aoAcertar` dá a hora do dano, mas também dispara em algumas vantagens, que não causam dano. `aquecer(ids)` na escolha da classe. `quem.figura` é preciso para a silhueta.
- **Passo Sombrio:** esconder o boneco em 0,10 s e mostrar atrás do alvo em 0,75 s. **Investida:** parar em 0,30 s, a 2,4 unidades ou menos. **Rasteira:** alvo tomba em 0,40 s.
- **Falta no motor:** `segue: 'alvo'`, para veneno, Marca da Sombra e Quebra-Guarda andarem com o monstro.
- **Interface:** atalhos passam para `j.atalhos`; faltam os ícones das 48 skills.
- Testar no iPhone primeiro: Brado de Guerra, Boca de Canhão, Queda do Céu, Flecha-Furacão.
| 30 | Dano, agilidade, chefes e equilíbrio das 6 classes | regras-do-jogo | 22 | duelos e tempos nas metas | pronta |
| 31 | 12 monstros do deserto | monstros | 24 | o dono aprova no vídeo | pronta |
| 32 | Cabeça nova para todos, corpo de homem e de mulher, 4 cabelos de prova | personagem | nada | igual à arte do dono, 8 direções, todas as ações | pronta |
| 33 | Os 64 cabelos em 8 direções e as 10 cores | personagem | 32 | igual aos catálogos | pronta |
| 34 | Moradores de todas as cidades com a cabeça nova | roupas-e-asas | 32, 33 | nenhum rosto antigo no jogo | pronta |
| 35 | Telas de entrar, criar conta, escolher e criar personagem | interface | nada | toque no iPhone, regras da senha | pronta |
| 36 | Ligar criação, aparência e vários personagens no jogo | integrador | 32, 33, 35 | cria, joga, sai e volta | pronta |
| 37 | Conta de verdade (Firebase) e hospedagem | integrador | o dono criar o projeto | entra de outro aparelho | a fazer |
| 38 | Monstros do deserto nos 4 mapas e itens caindo | integrador | 31 | lutar com todos, apanhar e salvar | fazendo |
| 39 | Desenho dos 12 materiais do deserto | armas | 31 | mesmo estilo dos 44 | pronta |
| 40 | Terminar mochila, atalhos com poção, automático, loja, bancada e atributos | interface | nada | toque no iPhone | fazendo |
| 41 | Ligar as telas, a loja e a bancada nas 4 cidades | integrador | 38, 39, 40 | comprar, vender, fabricar, usar | a fazer |
| 42 | Classe no 10, avançada no 70, nível e pontos de skill, equilíbrio refeito | regras-do-jogo | nada | metas de luta e duelo, 81 pontos no 99 | fazendo |
| 43 | 6 skills novas, uma por classe avançada | poderes | nada | estilo antigo, a mais bonita de cada classe | fazendo |
| 44 | Mestre das Classes, nas 4 roupas | roupas-e-asas | nada | rosto novo, reconhecível de longe | pronta |
| 45 | Botões na borda direita, tela de skills, tela do Mestre e configurações | interface | 42 | toque no iPhone, em pé e deitado | fazendo |
| 46 | Ligar tudo: Mestre nas cidades, pontos, skills novas, som e gráficos | integrador | 38 a 45 | do nível 1 ao 99 sem erro | a fazer |
| 47 | Sons do jogo: bichos, ambiente, golpes, magias e música | sons | 46 | cada categoria no seu volume | a fazer |
| 48 | Salvar o mapa e o ponto onde parou; versão para o GitHub Pages (ramo gh-pages) | diretor | nada | recarregar volta no mesmo lugar | pronta |
| 49 | Ligar as telas novas, Mestre nas cidades, loja e bancada em NPCs que já existem | integrador | 45 | balõezinhos na borda, classe no Mestre | fazendo |
| 50 | Inventário com os lugares do boneco (cabeça, armadura, calça, bota, duas mãos, asa, bichinho) e casas empilháveis | regras-do-jogo, interface | 49 | arco e cajado usam as duas mãos | fazendo |
| 51 | Armas D, C, B, A, S com nível para usar; arma errada ou fraca tira bastante dano; flechas | regras-do-jogo | 49 | equilíbrio refeito | fazendo |
| 52 | Seis bichinhos no jogo | monstros | 50 | aparecem ao lado e ajudam | fazendo |
| 53 | Link do administrador, só do dono, com save à parte: nível 99, sem classe, tudo no máximo, troca de classe à vontade | integrador | 49 a 52 | link privado separado | a fazer |

