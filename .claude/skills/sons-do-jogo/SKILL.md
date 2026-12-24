---
name: sons-do-jogo
description: Acha, escolhe e encaixa sons no RPG Web, primeiro nos 881 sons livres guardados no projeto e depois no Openverse. Use para golpe, magia, passo, moeda, evolução de arma, monstro, botão, vitória e qualquer som que falte.
---

# Sons do jogo

## 1. Procure no projeto
`bibliotecas/sons/catalogo.csv` tem uma linha por som: arquivo, pacote, segundos, descrição (em inglês). Não leia inteiro; filtre:

    grep -iE "sword|swing" bibliotecas/sons/catalogo.csv

| Precisa de | Palavras | Pacotes |
|---|---|---|
| golpe de arma | swing, sword, knife | `oga-battle`, `oga-rpg-pack`, `rpg-audio` |
| pancada e acerto | impact, hit, punch | `impact-sounds`, `oga-hits-punches` |
| magia | magic, spell, shimmer, whoosh | `oga-rpg-pack`, `sfx-kit` |
| passo | footstep, grass, wood, stone | `impact-sounds`, `oga-footsteps`, `rpg-audio` |
| monstro | npc, zombie, giant, slime | `oga-rpg-pack`, `oga-zombies` |
| moeda, item, roupa | coin, cloth, metal, bottle | `rpg-audio`, `oga-rpg-pack` |
| nível e vitória | levelup, powerup, jingle | `oga-levelup-powerup`, `music-jingles` |
| arma evoluindo | riser, shimmer, sting, metal | `sfx-kit`, `music-jingles` |
| botões | click, confirmation, interface | `interface-sounds`, `oga-gui-lokif` |

Para o `sfx-kit`, o ponto exato de sincronia de cada som está em `bibliotecas/sons/sfx-kit/sounds.json` (`sync.at`). Extraia só o som que precisa.

## 2. Encaixe
- Copie só os sons usados para `jogo/sons/`. Não carregue a biblioteca no jogo.
- Um poder costuma ter 3 momentos: preparar, soltar e acertar. O som do acerto toca no instante de `act.hits[].t` do efeito do pixelfx, menos o tempo até o pico do próprio som.
- Som repetido cansa: use 3 ou mais variações para passo e golpe, e mude um pouco a velocidade (0,95 a 1,05).
- No iPhone, o som só começa depois do primeiro toque na tela.
- Volume e mistura: skill `audio-design`.

## 3. Se faltar, procure no Openverse
Busca de sons livres em https://openverse.org/pt-br/search/audio (ou pela API `https://api.openverse.org/v1/audio/?q=...&category=sound_effect&license=cc0`).
- O terminal só alcança o Openverse se o dono liberar `api.openverse.org` e o site de onde o arquivo é baixado nas configurações do Claude. Sem isso, ache o som pelo navegador e peça ao dono para baixar e anexar aqui.
- Prefira CC0. CC BY exige crédito. Não use NC (proíbe uso comercial) nem ND (proíbe modificar).
- Confira a licença na página de origem e anote em `docs/CREDITOS.md`: título, autor, licença e link.
- Converta para MP3, 44,1 kHz.

## Honestidade
Você não ouve os sons. Escolha pela descrição e pela medida, e mande uma amostra para o dono aprovar de ouvido.
