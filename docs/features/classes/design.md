# Classes, armas e skills

**Status:** designed · **Updated:** 2026-12-26 · [GDD](../../GDD.md)

Todo mundo começa igual: o mesmo boneco, só com a espada e a pancada simples. No nível 20 o jogador escolhe uma de seis classes, e a escolha traz arma, jeito de lutar e skills próprias. O boneco continua o mesmo.

## Regras
1. Antes da escolha a classe é **Desocupado**: ataque simples de espada, nenhuma skill.
2. No nível 20 de base abre a escolha. Só dá para trocar depois com item [ASSUMPTION].
3. Cada classe usa um tipo de arma. O ataque simples muda junto e fica no botão grande.
4. As duas primeiras skills vêm na escolha; as outras abrem nos níveis da tabela.
5. **Arma no boneco:** aparece na mão durante a ação, com a mesma aparência do item equipado, e volta para as costas 2 segundos depois do último golpe [ASSUMPTION]. Pistola e adaga voltam para a cintura; soqueira fica nas mãos.
6. **Cada classe tem 8 skills de três tipos:** dano, vantagem própria (cura, proteção, velocidade) e enfraquecimento do inimigo. Vantagem forte dura de 9 a 19 segundos e leva de 28 a 79 para voltar.
7. Skill em área acerta até 4 monstros, salvo quando a tabela diz outra coisa.

## Evolução de classe e pontos de skill (pedido do dono em 26/12)
Vale no lugar do que as outras partes deste documento dizem sobre o nível em que as skills abrem.

1. **Primeira classe no nível 10,** com o **Mestre das Classes** (Mestre Tibério), que fica em toda cidade. O jogo avisa quando dá para ir. Não se escolhe mais pelo menu.
2. Ao escolher, **7 das 8 skills abrem de uma vez**, no nível 1 de skill.
3. **Classe avançada no nível 70,** com o mesmo Mestre: é a continuação da classe, com nome novo. Abre 2 skills: a mais forte de antes, que fica guardada até lá, e uma **nova, a mais bonita e mais forte da classe**.
4. **Cada skill vai do nível 1 ao 10.** Subir aumenta o dano, a cura, a duração ou o efeito. A tela mostra o que muda antes de gastar.
5. **Pontos de skill: 81 no total,** o bastante para deixar as 9 skills no 10 ao chegar no 99. Vêm mais devagar no começo e mais rápido no fim, quando cada nível demora: 1 a cada 2 níveis do 11 ao 40 (15), 1 por nível do 41 ao 70 (30), e 36 do 71 ao 99.
6. Com tudo no máximo no 99 valem os danos já aprovados: skills entre 5 e 7 mil. A nova passa um pouco disso e tem recarga longa.

| Classe | Avançada | Skill guardada para o 70 | Skill nova | O que se vê |
|---|---|---|---|---|
| Espadeiro | **Marechal** | Racha-Chão | `sentenca-do-rei` Sentença do Rei | espada gigante de luz cai do céu, crava no chão e racha tudo em volta |
| Feiticeiro | **Arquimago** | Queda do Céu | `quatro-elementos` Quatro Elementos | fogo, gelo, pedra e raio giram juntos sobre o alvo e desabam |
| Pistoleiro | **Xerife** | Boca de Canhão | `navio-fantasma` Navio Fantasma | navio transparente surge da névoa e dispara uma salva de canhões |
| Arqueiro | **Sentinela** | Flecha-Furacão | `ipe-gigante` Ipê Gigante | a flecha crava, um ipê enorme brota e solta um redemoinho de folhas verdes e laranja |
| Socador | **Titã** | Mil Murros | `punho-da-montanha` Punho da Montanha | punho colossal de pedra sobe do chão e esmaga |
| Lâmina | **Espectro** | Dança do Vulto | `noite-sem-lua` Noite Sem Lua | o chão escurece e dezenas de lâminas de sombra cortam de todos os lados |

O visual segue os poderes antigos, aprovados: pixel, cores opacas, no tom do mapa.

## Classes
Nomes escolhidos pelo dono em 25/12/2026. O `id` é interno, o jogador nunca vê.

| id | Nome | Arma (`tipo`) | Jeito de lutar | Vantagem própria |
|---|---|---|---|---|
| `peregrino` | Desocupado | espada | corpo a corpo simples | nenhuma |
| `montante` | Espadeiro | espada | forte e resistente, de perto | Muralha: defesa em dobro |
| `tempestario` | Feiticeiro | cajado | elementos, de longe | Fôlego Novo: cura |
| `bacamarteiro` | Pistoleiro | pistola | tiro rápido e tiro de canhão | Mira Firme: crítico |
| `ventaneiro` | Arqueiro | arco | flechas com vento e folhas | Manto de Folhas: esquiva |
| `ferrabras` | Socador | soqueira | socos em sequência | Sangue Quente: velocidade de ataque |
| `vulto` | Lâmina | adaga | rápido, crítico e veneno | Ligeireza: agilidade |

## Skills
`Nv` = nível de base em que abre. Dano em vezes o ataque. Números de 26/12, conferidos por `jogo/regras/equilibrio.mjs`.

| Classe | id | Nome | Nv | Alvo | Dano | Recarga | Mana | O que se vê |
|---|---|---|---|---|---|---|---|---|
| Espadeiro | `corte-partido` | Corte Partido | 20 | um | 2,2 | 3 | 6 | corte pesado de cima para baixo |
| | `meia-lua` | Meia-Lua | 20 | área à frente | 1,8 | 5 | 7 | arco largo de aço |
| | `giro-de-lamina` | Giro de Lâmina | 25 | área em volta | 1,9 | 6 | 9 | anel de corte |
| | `investida` | Investida | 30 | um | 2 | 8 | 8 | avança com a ponta da espada |
| | `brado-de-guerra` | Brado de Guerra | 35 | si mesmo | mais 20% de ataque por 15 s | 40 | 15 | onda vermelha e dourada |
| | `racha-chao` | Racha-Chão | 40 | área à frente | 2,45 | 13 | 18 | golpe abre fenda no chão |
|  | `muralha` | Muralha | 28 | si mesmo | defesa em dobro por 12 s | 69 | 30 | silhueta de escudo em volta do corpo inteiro |
|  | `quebra-guarda` | Quebra-Guarda | 33 | um | 1,2 e alvo com menos 30% de defesa por 7 s | 15 | 20 | pancada que racha um escudo sobre o alvo |
| Feiticeiro | `brasa-viva` | Brasa Viva | 20 | um | 2 | 2 | 6 | bola de fogo |
| | `folego-novo` | Fôlego Novo | 20 | si mesmo | cura 17% da vida | 28 | 15 | luz dourada subindo |
| | `espinho-de-pedra` | Espinho de Pedra | 24 | área no alvo | 1,8 | 5 | 9 | pedra brota do chão |
| | `coroa-de-gelo` | Coroa de Gelo | 28 | área em volta | 1,8 e lentidão de 50% por 2,5 s | 10 | 12 | cristais em círculo |
| | `vendaval` | Vendaval | 30 | área no alvo | 2,2 | 11 | 15 | furacão |
| | `redoma-dourada` | Redoma Dourada | 36 | si mesmo | segura 40% da vida por 5 s | 56 | 20 | bolha de proteção |
| | `raio-partido` | Raio Partido | 40 | um | 2,3 | 7 | 14 | raio que cai do céu |
| | `queda-do-ceu` | Queda do Céu | 45 | área no alvo | 2,45 | 16 | 28 | meteoro |
| Pistoleiro | `tiro-certeiro` | Tiro Certeiro | 20 | um | 2 | 3 | 6 | um tiro só, com clarão |
| | `tiro-triplo` | Tiro Triplo | 20 | um | 3 de 0,7 | 5 | 8 | três tiros seguidos |
| | `ricochete` | Ricochete | 25 | até 3 | 1,6 | 9 | 9 | bala salta entre alvos |
| | `chumbo-grosso` | Chumbo Grosso | 30 | área à frente | 2 | 6 | 10 | leque de chumbo |
| | `barril-de-polvora` | Barril de Pólvora | 35 | área no alvo | 2,3 | 13 | 15 | barril arremessado explode |
| | `boca-de-canhao` | Boca de Canhão | 40 | área no alvo | 2,45 | 21 | 22 | tiro enorme com recuo |
|  | `mira-firme` | Mira Firme | 28 | si mesmo | mais 25% de crítico por 16 s | 50 | 28 | mira girando e brilho no cano |
|  | `bala-de-rede` | Bala de Rede | 33 | um | 0,8 e prende por 3 s | 20 | 20 | tiro que abre uma rede no alvo |
| Arqueiro | `flechada-dupla` | Flechada Dupla | 20 | um | 2 de 1,1 | 3 | 6 | flechas em sequência |
| | `leque-de-flechas` | Leque de Flechas | 20 | até 4 à frente | 1,6 | 5 | 7 | três flechas abertas |
| | `flecha-de-vento` | Flecha de Vento | 25 | um | 2,2 | 6 | 8 | flecha com redemoinho curto e folhas |
| | `passo-de-brisa` | Passo de Brisa | 33 | si mesmo | mais 25% de velocidade de ataque por 11 s e mais 25% de velocidade de andar por 19 s | 59 | 12 | folhas nos pés |
| | `chuva-de-flechas` | Chuva de Flechas | 35 | área no alvo | 2,3 | 9 | 15 | flechas caindo |
| | `flecha-furacao` | Flecha-Furacão | 40 | todos na linha | 2,45 | 17 | 22 | flecha dentro de um furacão de folhas |
|  | `manto-de-folhas` | Manto de Folhas | 28 | si mesmo | mais 25% de esquiva por 12 s | 78 | 28 | folhas girando rente ao corpo |
|  | `flecha-raiz` | Flecha-Raiz | 30 | um | 1 e prende por 2,5 s | 15 | 20 | raízes sobem e seguram o alvo |
| Socador | `murro-em-serie` | Murro em Série | 20 | um | 4 de 0,55 | 3 | 6 | quatro socos |
| | `gancho` | Gancho | 20 | um | 2 e atordoa por 1 s | 6 | 8 | soco de baixo para cima |
| | `punho-em-brasa` | Punho em Brasa | 25 | um | 2,2 | 6 | 8 | soco com fogo |
| | `casca-grossa` | Casca Grossa | 30 | si mesmo | menos 20% de dano por 9 s | 28 | 14 | pele de pedra |
| | `onda-de-choque` | Onda de Choque | 35 | área à frente | 2,2 | 7 | 14 | soco no chão, onda correndo |
| | `mil-murros` | Mil Murros | 40 | um | 10 de 0,24 | 16 | 20 | rajada de punhos de luz |
|  | `sangue-quente` | Sangue Quente | 28 | si mesmo | mais 45% de velocidade de ataque por 10 s | 63 | 28 | vapor e brilho vermelho saindo dos punhos |
|  | `rasteira` | Rasteira | 33 | um | 1,2 e derruba por 1,5 s | 12 | 20 | varrida baixa com poeira; alvo tomba |
| Lâmina | `corte-duplo` | Corte Duplo | 20 | um | 2 de 1,1 | 3 | 5 | dois cortes cruzados |
| | `lamina-de-veneno` | Lâmina de Veneno | 20 | um | 1,4 e veneno de 6 s (0,07 por segundo) | 5 | 8 | corte verde |
| | `passo-sombrio` | Passo Sombrio | 25 | um | 2 | 7 | 8 | some e aparece atrás do alvo |
| | `leque-de-adagas` | Leque de Adagas | 30 | até 4 à frente | 1,8 | 9 | 10 | adagas arremessadas |
| | `cortina-de-fumaca` | Cortina de Fumaça | 35 | si mesmo | invisível por 6 s | 27 | 14 | nuvem escura |
| | `danca-do-vulto` | Dança do Vulto | 40 | área em volta | 6 de 0,4 | 17 | 20 | cópias de sombra cortando |
|  | `ligeireza` | Ligeireza | 28 | si mesmo | mais 45% de velocidade de ataque por 11 s e mais 30% de velocidade de andar por 15 s | 79 | 28 | rastros do próprio corpo e riscos de vento |
|  | `marca-da-sombra` | Marca da Sombra | 33 | um | alvo recebe mais 25% de dano por 6 s | 25 | 20 | marca escura girando sobre o alvo |

## Equilíbrio
Contra monstro, a diferença entre as classes fica na vida, na defesa e nas skills. Entre jogadores, cada classe passa só parte do dano (`duelo`), a esquiva pesa um quarto e prender ou derrubar dura a metade, para o duelo não acabar em duas skills. Magia só erra quem está com o Manto de Folhas.

| Classe | Vida | Defesa | Golpe | Segundos entre golpes | Duelo: 20 / 30 / 50 / 75 / 99 |
|---|---|---|---|---|---|
| Espadeiro | 1,37 | 1,12 | 1 | 1,05 | 33 / 33 / 33 / 31 / 30% |
| Feiticeiro | 1,06 | 0,83 | 0,95 | 1,2 | 31 / 32 / 32 / 38 / 37% |
| Pistoleiro | 1,17 | 0,80 | 0,75 | 1 | 37 / 37 / 36 / 34 / 34% |
| Arqueiro | 1,13 | 0,83 | 1,3 | 1,05 | 35 / 34 / 33 / 35 / 34% |
| Socador | 1,13 | 1,02 | 0,85 | 0,85 | 34 / 33 / 34 / 34 / 35% |
| Lâmina | 1,47 | 0,87 | 0,45 | 0,8 | 30 / 31 / 31 / 29 / 30% |

| Meta | Valor |
|---|---|
| Tempo de luta e vida perdida, contra monstro comum, forte e chefe | até 20% da média das 6 |
| Vitórias em duelo, somando todas as rivais | de 40% a 60% |
| Vitórias em duelo contra uma rival | pelo menos 30% |

Todas as metas passam, sem exceção (26/12/2026). Arqueiro é medido com a flecha do nível; bichinhos ficam fora da medida.

## Armas
30 armas, 5 por tipo, da mais simples à mais trabalhada. O `id` é o nome em minúsculas, sem acento, com hífen.

| Tipo | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| espada | Espada de Treino | Lâmina de Ferro | Espada do Ipê | Corta-Névoa | Aurora Partida |
| cajado | Galho Torto | Bastão de Âmbar | Cajado da Maré | Vara do Trovão | Olho da Tormenta |
| pistola | Garrucha Velha | Pederneira de Latão | Canela-Seca | Dragonete | Estrondo Real |
| arco | Arco de Bambu | Arco de Caça | Asa de Gavião | Arco do Cipó | Voz do Vento |
| soqueira | Faixas de Couro | Soqueira de Ferro | Garra de Onça | Punho de Basalto | Mão de Trovoada |
| adaga | Faca de Trilha | Adaga de Ferro | Espinho de Mandacaru | Meia-Noite | Beijo de Cobra |

| Degrau | Rank | Nível para usar | Ataque |
|---|---|---|---|
| 1 | D | 1 (espada), 10 (demais) | 5 |
| 2 | C | 20 | 24 |
| 3 | B | 30 | 55 |
| 4 | A | 42 | 180 |
| 5 | S | 55 | 420 |

**Rank e nível (pedido do dono em 26/12):** usar rank abaixo do que o nível pede corta o dano: 80% um abaixo, 65% dois, 55% três, 45% quatro (ou arma de outra classe, que nem dá para equipar). Somado ao ataque menor da arma, a skill com um rank abaixo faz de 53% a 70% do dano.

**Mãos:** cajado e arco usam as duas; espada, pistola, adaga e soqueira, a direita.

O brilho de +5 a +15 vale para todas: ver [evolução de arma](../evolucao-de-arma/design.md).

## Open questions
- O dono aprova os nomes das classes avançadas e das 6 skills novas?

## History
- 2026-12-25: criado a partir do pedido do dono.
- 2026-12-25: mais 10 skills de vantagem e enfraquecimento, a pedido do dono; são 48.
- 2026-12-25: nomes das classes trocados pela lista do dono.
- 2026-12-26: dano das skills entre 5 e 7 mil no nível 99 e classes equilibradas contra monstro e em duelo, a pedido do dono. Vendaval e Flecha-Raiz abrem no 30, Passo de Brisa no 33.
- 2026-12-26: primeira classe no 10, avançada no 70 com 2 skills, nível e pontos de skill, Mestre das Classes nas cidades.
