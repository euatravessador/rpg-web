# Classes, armas e skills

**Status:** designed · **Updated:** 2026-12-25 · [GDD](../../GDD.md)

Todo mundo começa igual: o mesmo boneco, só com a espada e a pancada simples. No nível 20 o jogador escolhe uma de seis classes, e a escolha traz arma, jeito de lutar e skills próprias. O boneco continua o mesmo.

## Regras
1. Antes da escolha a classe é **Peregrino**: ataque simples de espada, nenhuma skill.
2. No nível 20 de base abre a escolha. Só dá para trocar depois com item [ASSUMPTION].
3. Cada classe usa um tipo de arma. O ataque simples muda junto e fica no botão grande.
4. As duas primeiras skills vêm na escolha; as outras abrem nos níveis da tabela.
5. **Arma no boneco:** aparece na mão durante a ação, com a mesma aparência do item equipado, e volta para as costas 2 segundos depois do último golpe [ASSUMPTION]. Pistola e adaga voltam para a cintura; soqueira fica nas mãos.
6. Skill em área acerta até 4 monstros, salvo quando a tabela diz outra coisa.

## Classes
| id | Nome | Arma (`tipo`) | Jeito de lutar | De onde vem o nome |
|---|---|---|---|---|
| `peregrino` | Peregrino | espada | corpo a corpo simples | quem está começando a jornada |
| `montante` | Montante | espada | forte e resistente, de perto | espada grande de duas mãos |
| `tempestario` | Tempestário | cajado | elementos, cura e proteção, de longe | mago que comandava o tempo |
| `bacamarteiro` | Bacamarteiro | pistola | tiro rápido e tiro de canhão | quem atira de bacamarte |
| `ventaneiro` | Ventaneiro | arco | flechas com vento e folhas | quem vive na ventania |
| `ferrabras` | Ferrabrás | soqueira | socos em sequência | valentão das histórias antigas |
| `vulto` | Vulto | adaga | rápido, crítico e veneno | sombra que mal se vê |

## Skills
`Nv` = nível de base em que abre. Dano em vezes o ataque da arma. Tudo é ponto de partida [ASSUMPTION].

| Classe | id | Nome | Nv | Alvo | Dano | Recarga | O que se vê |
|---|---|---|---|---|---|---|---|
| Montante | `corte-partido` | Corte Partido | 20 | um | 2,2 | 3 | corte pesado de cima para baixo |
| | `meia-lua` | Meia-Lua | 20 | área à frente | 1,6 | 5 | arco largo de aço |
| | `giro-de-lamina` | Giro de Lâmina | 25 | área em volta | 1,8 | 6 | anel de corte |
| | `investida` | Investida | 30 | um | 2 | 8 | avança com a ponta da espada |
| | `brado-de-guerra` | Brado de Guerra | 35 | si mesmo | mais 20% de ataque por 20 s | 40 | onda vermelha e dourada |
| | `racha-chao` | Racha-Chão | 40 | área à frente | 3 | 14 | golpe abre fenda no chão |
| Tempestário | `brasa-viva` | Brasa Viva | 20 | um | 2 | 2 | bola de fogo |
| | `folego-novo` | Fôlego Novo | 20 | si mesmo | cura 25% da vida | 10 | luz dourada subindo |
| | `espinho-de-pedra` | Espinho de Pedra | 24 | área no alvo | 1,8 | 5 | pedra brota do chão |
| | `coroa-de-gelo` | Coroa de Gelo | 28 | área em volta | 1,8 e lentidão de 3 s | 9 | cristais em círculo |
| | `vendaval` | Vendaval | 32 | área no alvo | 2,4 | 10 | furacão |
| | `redoma-dourada` | Redoma Dourada | 36 | si mesmo | segura 30% da vida por 5 s | 25 | bolha de proteção |
| | `raio-partido` | Raio Partido | 40 | um | 3,2 | 8 | raio que cai do céu |
| | `queda-do-ceu` | Queda do Céu | 45 | área no alvo | 4 | 20 | meteoro |
| Bacamarteiro | `tiro-certeiro` | Tiro Certeiro | 20 | um | 2 | 3 | um tiro só, com clarão |
| | `tiro-triplo` | Tiro Triplo | 20 | um | 3 de 0,8 | 5 | três tiros seguidos |
| | `ricochete` | Ricochete | 25 | até 3 | 1,4 | 7 | bala salta entre alvos |
| | `chumbo-grosso` | Chumbo Grosso | 30 | área à frente | 2 | 8 | leque de chumbo |
| | `barril-de-polvora` | Barril de Pólvora | 35 | área no alvo | 2,6 | 12 | barril arremessado explode |
| | `boca-de-canhao` | Boca de Canhão | 40 | área no alvo | 4 | 18 | tiro enorme com recuo |
| Ventaneiro | `flechada-dupla` | Flechada Dupla | 20 | um | 2 de 1,1 | 3 | flechas em sequência |
| | `leque-de-flechas` | Leque de Flechas | 20 | até 4 à frente | 1,3 | 5 | três flechas abertas |
| | `flecha-de-vento` | Flecha de Vento | 25 | um | 2,2 | 6 | flecha com redemoinho curto e folhas |
| | `passo-de-brisa` | Passo de Brisa | 30 | si mesmo | mais 25% de velocidade por 15 s | 35 | folhas nos pés |
| | `chuva-de-flechas` | Chuva de Flechas | 35 | área no alvo | 2,6 | 12 | flechas caindo |
| | `flecha-furacao` | Flecha-Furacão | 40 | todos na linha | 3,8 | 18 | flecha dentro de um furacão de folhas |
| Ferrabrás | `murro-em-serie` | Murro em Série | 20 | um | 4 de 0,6 | 3 | quatro socos |
| | `gancho` | Gancho | 20 | um | 2 e atordoa 1 s | 6 | soco de baixo para cima |
| | `punho-em-brasa` | Punho em Brasa | 25 | um | 2,4 | 6 | soco com fogo |
| | `casca-grossa` | Casca Grossa | 30 | si mesmo | menos 30% de dano por 12 s | 30 | pele de pedra |
| | `onda-de-choque` | Onda de Choque | 35 | área à frente | 2,4 | 10 | soco no chão, onda correndo |
| | `mil-murros` | Mil Murros | 40 | um | 10 de 0,42 | 16 | rajada de punhos de luz |
| Vulto | `corte-duplo` | Corte Duplo | 20 | um | 2 de 1,1 | 2 | dois cortes cruzados |
| | `lamina-de-veneno` | Lâmina de Veneno | 20 | um | 1,4 e veneno de 6 s | 7 | corte verde |
| | `passo-sombrio` | Passo Sombrio | 25 | um | 2 | 8 | some e aparece atrás do alvo |
| | `leque-de-adagas` | Leque de Adagas | 30 | até 4 à frente | 1,7 | 8 | adagas arremessadas |
| | `cortina-de-fumaca` | Cortina de Fumaça | 35 | si mesmo | invisível por 6 s | 30 | nuvem escura |
| | `danca-do-vulto` | Dança do Vulto | 40 | área em volta | 6 de 0,65 | 16 | cópias de sombra cortando |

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

| Degrau | Nível para usar | Ataque |
|---|---|---|
| 1 | 1 (espada), 20 (demais) | 12 |
| 2 | 20 | 28 |
| 3 | 30 | 52 |
| 4 | 42 | 84 |
| 5 | 55 | 125 |

O brilho de +5 a +15 vale para todas: ver [evolução de arma](../evolucao-de-arma/design.md).

## Open questions
- Segunda troca de classe, mais forte, como no Ragnarok: em que nível.

## History
- 2026-12-25: criado a partir do pedido do dono.
