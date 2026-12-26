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
| Skill e atalhos | formato em [Skills e atalhos](#skills-e-atalhos) | regras-do-jogo | poderes, interface |
| Acontecimentos | nomes como `golpe`, `acerto`, `passo`, `subiu-nivel`, `arma-evoluiu`, `skill-usada` | integrador | sons, poderes, interface |
| Nomes de arquivo | minúsculas, sem acento, com hífen | todos | todos |

## Módulos da M1

Tudo em JavaScript de navegador (ES modules, sem compilar), three.js r187 em `jogo/vendor/three/`. O `index.html` tem um import map: `three` → `./vendor/three/three.module.js` e `three/addons/` → `./vendor/three/addons/`. Os módulos importam só esses nomes, e todo caminho de arquivo usa `new URL('...', import.meta.url)`.

**Eixos:** y para cima, 1 unidade = 1 quadradinho. Coluna `x` e linha `z` de 0 a `tamanho-1`; o centro do quadradinho (x, z) fica em (x + 0.5, altura, z + 0.5). O sul (frente, para a câmera inicial) é +z e o leste é +x.

**`jogo/mapas/capital/capital.js`** exporta `async criarCapital(THREE)` e devolve:

| Campo | O que é |
|---|---|
| `grupo` | `THREE.Group` com terreno, prédios, enfeites e luzes |
| `tamanho` | quadradinhos por lado |
| `anda(x, z)` | `true` se dá para pisar |
| `altura(x, z)` | altura do chão, aceita fração |
| `area(x, z)` | `'segura'` ou `'risco'` |
| `inicio` | `{x, z}` onde o jogador nasce, livre |
| `pontos` | lista de `{nome, x, z}` livres e ligados entre si, para os moradores passearem |
| `chao` | malha para o toque acertar com raycast |
| `obstrui` | lista de malhas que podem tapar o jogador, cada uma com material próprio; `userData.vazado` marca as que não escondem morador (varal) |
| `atualizar(dt)` | anima água, bandeiras; pode ser vazio |

**`jogo/personagem/corpo/bonecos.js`** exporta `LISTA` (ids que baixam na abertura), `SOB_DEMANDA` (ids que só baixam quando usados) e `async carregarBonecos(THREE)`, que devolve `{criar(id), preparar(ids)}`. `criar` responde na hora; quem é sob demanda mostra só a sombra até a folha chegar. `await preparar(ids)` espera as folhas, para a cidade abrir com todos vestidos; sem rede ele tenta a cada 3 s e não termina. Id de roupa de região: `<figura>-<regiao>` (`deserto`, `lava`, `gelo`), como `guarda-lava`; tem só a folha `.webp` e usa o `.json` da figura, por isso os encaixes são os mesmos. Cada boneco criado tem:

| Campo | O que é |
|---|---|
| `objeto` | `THREE.Object3D` com os pés na origem, sempre virado para a câmera, e sombra redonda no chão |
| `mostrar(estado, direcaoMundo, anguloCamera)` | `estado` `'parado'` ou `'andando'`; ângulos em radianos em volta de y, 0 = olhando para +z, π/2 = +x; escolhe o quadro da direção vista da câmera |
| `atualizar(dt, camera)` | avança a animação e vira para a câmera |
| `encaixe(ponto)` | `'mao'` ou `'costas'` do quadro atual: `{x, y, angulo, frente}` em pixels do quadro |

`anguloCamera` é a direção da câmera vista do boneco, na mesma medida.

**Aparência do jogador.** `criar('aventureiro', { sexo: 'm' | 'f', cabelo: id, cor: id })`. O que faltar vem do padrão: homem, cabelo do dono, castanho; cabelo que não é do sexo escolhido também cai no padrão. O corpo de mulher é a folha `aventureira`, com encaixes próprios e os mesmos movimentos.

| Peça | Uso |
|---|---|
| `CABELOS` `[{ id, nome, sexo }]` e `CORES` `[{ id, nome, amostra, tons }]` | de `corpo/aparencia.js`, sem three.js e sem imagem; `bonecos.js` também exporta |
| `boneco.vestir({ sexo, cabelo, cor })` | muda só o que vier. Troca de uma vez, quando os arquivos chegam; devolve uma Promise |
| `boneco.aparencia` | como ele está: `{ sexo, cabelo, cor }`, o mesmo formato que se salva |
| `boneco.largar()` | solta a memória de um boneco que não volta mais |
| `mostrarRetrato(canvas, { sexo, cabelo, cor }, direcao)` | de `corpo/retrato.js`, para tela sem 3D; canvas quadrado, de lado múltiplo de 192 |

A folha do jogador é careca. O cabelo é `folhas/cabelo-<id>.webp`, colado na âncora `cabeca[estado][direcao][quadro]` do JSON (`[x, y]` em pontos da folha), por `GLSL_CABELO`, de `bonecos.js`. Quem desenha outra coisa com o corpo do jogador, como a silhueta de um poder, usa esse trecho com `figura.userData.cabelo` como `uniforms`; só com o `map`, sai careca. A folha do morador já vem com cabelo. Fazer cabelo: `personagem/ferramentas/CABELOS.md`.

Folha de cada boneco: `folhas/<id>.webp` e `<id>.json`. No JSON, `densidade` 1,5 = pontos da folha por pixel do quadro (128 lógicos = 192 na folha; encaixes sempre em pixels lógicos); `pixel: true` = ponto nítido na tela; `estados.andando.passo` = unidades do mundo por volta dos 8 quadros (4) e `ritmo` = [mínimo, máximo] de voltas por segundo (1,1 a 1,9).

## Núcleo

`jogo/index.html` abre a página e `jogo/nucleo/` junta as peças. A pasta `jogo/` é publicada por `ferramentas/publicar.mjs`.

| Arquivo | O que faz |
|---|---|
| `principal.js` | entrada, laço, toque, telas, progresso de cada personagem, troca de mapa e de personagem |
| `lugar.js` | um mapa e o que só existe nele: caminho, prédio transparente, moradores, monstros; tira da placa de vídeo ao sair |
| `combate.js` | alvo, ordem, arma na mão, skills, dano na hora do golpe, queda, o que cai do monstro |
| `bichos.js` | cabeça, corpo e barra de cada monstro; longe do jogador ninguém pensa |
| `achados.js` | pedra e arma no chão |
| `caminho.js`, `toque.js`, `camera.js`, `moradores.js`, `avisos.js` | por onde andar; dedos e mouse; câmera; quem mora na cidade; nomes, balão e recados |

- **Região nova:** completar a linha dela em `jogo/nucleo/regioes.js` com `mapas` (`[id, nome, do nível, ao nível]`, na ordem cima, direita, baixo, esquerda). A partir daí a cidade abre na viagem, a guia explica as saídas, os moradores vestem `<figura><traje>` e quem cai volta para ela. Precisa existir: `jogo/mapas/<cidade>/moradores.js` com `PARADOS` e `PASSEANTES`, e as folhas do traje em `SOB_DEMANDA`, de `bonecos.js`.
- **Abrir e trocar de personagem:** a página abre na entrada; o mundo é montado uma vez, no primeiro Jogar, por `criarMundo`, e serve a todos. `jogarCom(personagem)` abre o progresso dele, veste o boneco (`vestir`), zera a luta e entra na cidade dele, atrás da cortina. Nada recarrega a página. Peça nova que guarde algo do jogador deve ler sempre `jogador()`, nunca guardar o objeto: ele muda. Salvar é sempre por `guardar()`, que sabe de quem é o depósito.
- **Cortinas:** `#carregando` (com barra, `__aviso.abrir(frase)` até `__aviso.pronto()`) na primeira vez, `#troca` nas outras. As duas têm `z-index` 8, acima da entrada (7) e das telas (5).
- **Mapa:** `jogo/mapas/<id>/<id>.js` exporta `criar<Id>(THREE)`. Portal para mapa sem arquivo avisa "Caminho em obras". Espécie de cova desconhecida ou `null` é ignorada; mapa sem nenhum bicho funciona como a cidade: skill é só visual. Fora da cidade, a altura do chão é guardada a cada meio quadradinho.
- **Dano:** a conta sai no pedido; número, barra e queda esperam o `acerto` do efeito. `pendente` é o dano já feito que ainda não apareceu.
- **Morador que abre tela:** campo `abre` em `moradores.js` (`aprimorador`, `guia`, `teleporte`, `classes`, `loja` ou `bancada`). Em toda cidade: `classes` é o Mestre Tibério (`id: 'mestre'`), `loja` é Zeca Trigueiro e `bancada` é Torvaldo. `sozinha`: frases que ele troca em balão a cada 6 s, sem ninguém tocar; um por mapa.
- **Progresso:** `j.cidade` é a cidade da região em que o jogador está; o jogo reabre nela. Sem o campo, ou com cidade que não existe, abre na Fronteira.
- **Tamanho do monstro:** `altura` em `especies.js` manda no desenho, na sombra e na barra; `corpo` é o espaço que ele ocupa.
- **Tela aberta** (mochila, skills, atributos, Mestre, loja, bancada, uso automático, Configurações, Aprimorador, Modo teste): o mundo espera.
- **Borda direita e Menu:** Mochila, Skills e Person. são os balõezinhos (`borda`); o `menu` são as Configurações. Classe se escolhe e se evolui só no Mestre: subir de nível apenas avisa.
- **Gráficos:** `lerAjustes().graficos` vai para `qualidade.mudar` na abertura e a cada `aoMudar`. O som dos ajustes ainda não tem quem toque.
- **Ordem de desenho** (`renderOrder`): cenário 0, sombra e marca do destino 1, bonecos 2, prédio transparente 3. Efeitos e armas novos ficam entre 2 e 3.
- **Boneco no chão:** o núcleo inclina `objeto` como o piso e o põe 0,08 acima de `altura`, porque ponte, cais e portões são desenhados até 0,1 acima dela.
- **Morador que passeia** com figura igual à de um parado tem `rota`, uma lista de `pontos` longe dele.
- **Morador parado** ocupa o quadradinho: o caminho desvia dele. Quem passeia não bloqueia ninguém.
- **Tela:** `jogo/interface/tela.js` põe no `<html>` a classe `computador`, `em-pe` ou `deitado` (e `girado` no "Deitar a tela"). Todo ponto de toque passa por `ponto(x, y)`, e o CSS usa `--rc`, `--rd`, `--rb` e `--re` (recorte de cima, direita, baixo e esquerda) no lugar de `env()`; largura cheia é `100%`, não `100vw`.
- **Efeito de poder** usa `renderOrder` 1,5 atrás do boneco e 2,5 na frente.
- **Teste:** `window.__jogo` tem `pronto` (só com um personagem jogando), `aparencia`, `jogador` (com `salvo` e `lutador`), `mapa`, `trocando`, `moradores`, `monstros`, `alvo`, `achados`, `camera`, `tela`, `memoria`, `fps`, e as funções `irPara(x, z)`, `por(x, z)`, `irParaMapa(id)`, `atacar(bicho)`, `usar(id)`, `ganhar(xp)`, `nivel(n, classe)`, `largar(tipo, id)`, `naTela(x, z)`, `girar`, `pausar(sim)`, `avancar(segundos)` e `desenhar()`. Com `pausar(true)`, `avancar` adianta o relógio sem esperar.

## Skills e atalhos

**Skill**, igual para todas as classes. A lista é `SKILLS` em `jogo/regras/classes.js`, um objeto com o `id` como chave:

| Campo | O que é |
|---|---|
| `id` | nome fixo, minúsculo, com hífen; é o que fica salvo |
| `nome` | texto que o jogador lê |
| `classe`, `nivel` | quem usa; `nivel` é 10 (abre ao escolher a classe) ou 70 (abre ao virar avançado no Mestre, não só pelo nível) |
| `recarga`, `mana` | segundos até poder usar de novo e custo |
| `alvo`, `alcance`, `raio`, `limite` | quem ela pega; os valores estão comentados em `classes.js` |
| `golpes`, `dano`, `cura`, `move`, `estados` | o que ela faz **no nível 10 da skill**; no nível `n` use `skillNoNivel(id, n)`, que devolve o mesmo formato |
| `momentos` | só nas 6 novas: segundos, na velocidade 1, em que o efeito anuncia cada golpe. Um por `golpes` |

**Skills novas da classe avançada**, para quem faz o visual. Dano igual em todos os pegos, centro no alvo tocado, menos a última, em volta de quem usa:

| id | alvo | alcance | raio | pega até | golpes em (s) |
|---|---|---|---|---|---|
| `sentenca-do-rei` | area | 6 | 3 | 6 | 1,1 |
| `quatro-elementos` | area | 8 | 3 | 6 | 0,8; 0,95; 1,1; 1,25 |
| `navio-fantasma` | area | 8 | 3 | 6 | 0,8; 0,9; 1; 1,1; 1,2 |
| `ipe-gigante` | area | 9 | 3 | 6 | 0,7; 0,95; 1,2 |
| `punho-da-montanha` | area | 4 | 3 | 6 | 1,1 |
| `noite-sem-lua` | volta | 4 (é o raio) | - | 6 | 0,7; 0,8; 0,9; 1; 1,1; 1,2 |

O visual não fica na skill e é achado pelo mesmo `id`: o ícone em `jogo/interface/icones.js` e o efeito em `jogo/poderes/efeitos/<classe>.js`. Interface e poderes não calculam dano, custo nem alcance: usam `podeUsar`, `alvosDaSkill` e `usarSkill` de `jogo/regras/luta.js`. Enquanto dura, um estado fica em `lutador.estados[id]`, com `ate` (relógio do jogo em segundos).

**Atalhos:** 9 lugares, os mesmos em todas as telas. O lugar 0 é o botão grande e o F1; 1 a 6 são os botões menores e F2 a F7; 7 e 8 (F8 e F9) ficam, no celular, na segunda página de botões. Ficam no jogador, em `j.atalhos` (`[id ou null, 9 vezes]`), e são salvos com ele por `salvar(j)` de `jogo/regras/jogador.js`. O `id` `ataque` é o ataque simples e começa no lugar 0. A chave antiga `rpg-web.atalhos` deixa de valer. Uma skill ocupa um lugar só; `id` desconhecido é ignorado.

**Uso:** o botão chama `combate.pedir(id)`, que devolve `false` se não dá. Quando vale, a interface avisa com `document` → `CustomEvent('skill-usada', { detail: { id, lugar } })`, que os sons podem ouvir.

## Classe avançada e nível das skills

Tudo em `jogo/regras/jogador.js`, menos onde diz outra coisa.

| Função | Uso |
|---|---|
| `NIVEL_DA_ESCOLHA` (10), `NIVEL_DA_AVANCADA` (70), `SKILL_MAXIMA` (10), `CLASSES[id].avancada` | de `classes.js`; o último é o nome novo (Marechal...) |
| `podeEscolherClasse(j)`, `podeEvoluir(j)` | `true` enquanto o Mestre das Classes tem algo para fazer |
| `escolherClasse(j, id)` | como antes, `{ ok, texto? }`; abre 7 skills |
| `evoluirClasse(j)` | `{ ok: true, nome, skills }`, com as 2 skills que abriram, ou `{ ok: false, motivo, texto }` |
| `nomeDaClasse(j)` | o nome para mostrar, já com a avançada |
| `skillsAbertas(j)` | as que ele já tem. `Object.values(SKILLS)` da classe tem 9: 7 de nível 10 e 2 de nível 70 |
| `nivelDaSkill(j, id)` | 1 a 10; 0 se está fechada |
| `pontosDeSkillLivres(j)` | quantos faltam gastar. `pontosDeSkill(nivel)`, de `progresso.js`, é o total do nível |
| `subirSkill(j, id)` | gasta 1: `{ ok: true, nivel, texto }` ou `{ ok: false, motivo, texto }`. Depois, salvar e chamar `combate.mudou()`, que refaz a ficha |
| `previaDaSkill(j, id)` | o que muda no próximo nível: `[{ nome, de, para }]`, em texto pronto (`Dano`, `152%`, `161%`); `[]` se fechada ou no máximo |
| `skillNoNivel(id, n)`, de `classes.js` | a skill com os números do nível `n`, no formato de `SKILLS`, para descrever |
| `ganharXp(j, ...)` | devolve também `pontosDeSkill` (ganhos agora), `podeEscolher` e `podeEvoluir` (só na subida em que passam a valer). `skills` vem sempre vazio: skill abre no Mestre |

Salvo em `j`: `avancada` (`true` ou `false`) e `skills` (`{ id: nível }`, só acima de 1). Quem mudar `j.nivel` ou `j.classe` por fora (modo teste) zera os dois. `escolherClasse` já zera.

## Itens, atributos e quedas nas regras

| Função | Uso |
|---|---|
| `previa(j, atributo)`, de `jogador.js` | o que muda ao pôr +1: `[{ nome, de, para }]`, já arredondado; `[]` no máximo |
| `ganharXp(j, xp, nivelDoMonstro)` | com o nível do monstro, desconta o XP dos fracos demais |
| `velocidadeDeAndar(ficha)`, de `progresso.js` | 1 a 1,2. `ritmoDeAndar(lutador, agora)` já multiplica por ela: use um só |
| `velocidadeDaAcao(lutador, agora)`, de `luta.js` | quantas vezes mais rápido que com agilidade 1, de 1 a 2,5, já com as vantagens (menos que 1 com lentidão, 0 atordoado). Vale igual para golpe, tiro, soco e magia: o combate multiplica por ela o movimento e passa a mesma em `poderes.tocar(id, quem, alvos, aoAcertar, semEstado, velocidade)`, que encurta o efeito e os golpes juntos. O que dura com uma vantagem ou um estado fica no tempo normal |
| `tempoDaAcao(lutador, agora)`, de `luta.js` | segundos do começo de uma ação ao da próxima; o jogador nunca fica ocupado além disso |
| `recargaDaSkill(ficha, id)`, de `luta.js` | recarga de verdade, já com a agilidade, para a sombra do botão |
| `usarItem(j, lutador, id, agora)`, de `itens.js` | `{ ok, texto, vida, sp, acao? }`; `acao` é `cidade`, `ao-acaso` ou `isca`, e o núcleo confere se cabe antes de chamar |
| `usarAutomatico(j, lutador, agora)` | a cada quadro; devolve o id usado ou `null` |
| `guardar(j, id, n)`, `quantos(j, id)` | pôr na mochila e contar |
| `comprar(j, id, n)`, `vender(j, id, n)`, `venderArma(j, n)` | `{ ok, texto, patacas }`; `LOJA` é a vitrine, `PRECOS[id]` e `precoDaArma(id, mais)` têm `{ compra, venda }` |
| `fabricar(j, receita, vezes)`, `vezesQueDa(j, receita)` | `RECEITAS[receita]` é `{ id, faz, n, gasta }` |
| `sortearQuedas(especie, lutador, sorte)`, de `quedas.js` | lista de `{ tipo, id, mais? }`, tipo `item`, `pedra` ou `arma`; `lutador` é o do jogador |

**Salvo em `j` (versão 3):** `mochila` `{ id: quantidade }`, `patacas` e `auto` `{ vida: { ligado, porcento, item }, sp: { ... } }`, com `item: null` para o mais fraco que houver.

**Estados de item**, em `lutador.estados`: `fumo` (monstro bravo não ataca primeiro), `pimenta`, `oleo`, `mel`, `trevo` e `lamparina`.

## Classes: quem escreve o quê

| Peça | Onde | Formato |
|---|---|---|
| Arma | `jogo/armas/armas.js` | `ARMAS`: `{ id, nome, tipo, degrau }`; `criarArmas(THREE).criar(id)` tem `objeto`, `por(encaixe, camera, { costas, mao2 })`, `puxar(k)` no arco, `nivel(n)`, `atualizar(dt)` e `soltar()`; `icone(id, lado)` devolve canvas com a mesma arte |
| Movimento de ação | `jogo/personagem/` | estados novos na folha do aventureiro: `espada`, `magia`, `tiro`, `flecha`, `soco`, `adaga`; cada um com `quadros`, `fps`, `uma: true` (não repete) e `acerto` (quadro do golpe). `encaixes` ganha `mao2`, a mão esquerda |
| Ação no boneco | `bonecos.js` | `preparar(estado)` baixa a folha; `agir(estado, velocidade)` toca uma vez, volta ao que estava e devolve `{ acertos: [segundos], dura }`; `agindo` diz se está em ação |
| Regras | `jogo/regras/` | sem desenho e sem three.js: `CLASSES`, `SKILLS`, níveis, dano, `estado` do jogador que se salva |
| Efeito | `jogo/poderes/efeitos/<classe>.js` | `export default { 'id-da-skill': [partes] }` |

**Parte de efeito:** `nome` (efeito do pixelfx ou nosso) e, opcionais, `atraso` (s), `onde` (`em-volta`, `a-frente`, `no-alvo`, `projetil`), `distancia`, `altura` (unidades acima do chão), `velocidade` (projétil), `angulo` (graus a partir do rumo, para leques), `aoChegar` (lista de partes no fim do projétil), `vira` (`gira` ou `espelha` conforme a direção na tela), `escala`, `segue`, `dura`, `luz`, `opcoes`. `segue: 'alvo'` acompanha o monstro e acaba quando ele cai. Efeitos do pixelfx são desenhados virados para a direita.

**Encaixe da arma:** a arte aponta para a direita, com a empunhadura na origem. `angulo` e `comprimento` do encaixe giram e encurtam a arma.

## Campo, monstros e telas de luta

**Mapa:** todo mapa devolve os mesmos campos da capital, mais `id`, `nome` e `portais` (`[{ x, z, para, chega: { x, z } }]`). O campo é `jogo/mapas/campo/campo.js`, `criarCampo(THREE)`, e também devolve `covas`: `[{ especie, x, z, raio, quantos }]`, os lugares onde cada monstro nasce.

**Monstros:** `jogo/monstros/`.
- `especies.js`: `ESPECIES`, por id: `{ id, nome, nivel, chefe, bravo, velocidade, visao, altura, voltaEm }`. Os números de luta vêm de `fichaDeMonstro(nivel)`.
- `corpos.js`: `async carregarMonstros(THREE)` devolve `{ criar(especie) }`, com a mesma forma do boneco: `objeto`, `mostrar(estado, direcao, anguloCamera)`, `atualizar(dt, camera)`, `agir('ataque')`, `piscar()` ao apanhar, `cair()` que devolve uma Promise, `alturaNaTela`.
- `cabeca.js`: a cabeça do bicho, sem desenho e sem three.js. `criarBicho(especie, cova, sorte)` e `pensar(bicho, { jogador, dt, agora, anda })`, que devolve o que ele quer: `{ mover: { x, z } | null, atacar: bool, rumo }`.

**Telas:** `jogo/interface/`. O exemplo completo de ligação é o script de `teste-telas.html`. Os textos de tela usam as medidas de `avisos.naTela`.

| Peça | Uso |
|---|---|
| `interface.js` | `criarInterface({ jogador, usar, pode, resta, guardar, borda, menu, aoMudar, usarItem, falar, aoComecarAndar, aoSoltar })`; `encaixar(ids)` põe skills novas nos lugares livres |
| `placar.js` | `criarPlacar()`, depois da interface; `mostrar(j, lutador, agora)` |
| `mochila.js`, `atributos.js`, `escolha.js` | `criarMochila({ jogador, equipar })`, `criarAtributos({ jogador, gastar })`, `criarMestre({ jogador, escolher, evoluir })`, `criarSkills({ jogador, subir, atalho })`, `criarLoja`, `criarBancada`, `criarAutomatico`; todas com `abrir()`, `fechar()`, `aberto` |
| `luta.js` | `numero(x, y, texto, tipo)`; `criarBarraMonstro({ nome, nivel, chefe })`; `criarAvisosDeLuta({ voltar })` |
| `modo-teste.js` | `criarModoTeste({ nivel, classe, pedras, armas })`, provisório |
| `aprimorador.js` | `criarAprimorador({ jogador, avaliar, aprimorar, ponto, aoFechar })`; salvar logo depois de `aprimorar`, antes da cena |
| `icones.js` | `iconeSkill(id)`; no ataque, `iconeSkill('ataque', tipoDaArma)` |

**Itens:** `jogo/itens/itens.js` tem `ITENS` (`{ id, nome, tipo, descricao }`), `TIPOS` e `icone(id, lado)`, que devolve canvas. Os números de efeito ficam nas regras.

## Bichinhos de companhia

**Onde:** `jogo/bichinhos/`. `companheiro.js` só desenha e move; número, recarga e efeito são das regras (`docs/features/bichinhos/design.md`).

| Peça | Uso |
|---|---|
| `BICHINHO_DA_CLASSE` | `{ idDaClasse: idDoBicho }`: `galo-de-guerra`, `coruja-lume`, `mico-polvora`, `falcao-do-vento`, `besouro-tambor`, `gato-fumaca`. Desocupado não tem |
| `formaDoBichinho(mais)` | 0 filhote (+0 a +6), 1 crescido (+7 a +9), 2 desperto (+10 a +15) |
| `await carregarCompanheiros(THREE)` | devolve `{ criar(id, { mais }) }`; `id` desconhecido dá erro |
| `bicho.objeto` | pôr na cena (não dentro do boneco) |
| `bicho.atualizar(dt, camera, dono, giro)` | a cada quadro. `dono` = `{ x, y, z, rumo }` do jogador (`y` é a altura do chão, ex.: `heroi.objeto.position.y`; `rumo` como `eu.rumo`); `giro` = `vista.giro`. Ele segue sozinho e salta junto em troca de mapa ou teleporte |
| `bicho.nivel(mais)` | muda o contorno (a partir de +5) e, se for o caso, a forma; devolve a Promise da folha |
| `bicho.habilidade()` | toca a animação curta uma vez; devolve `{ acertos: [segundos], dura }`, para a regra soltar o efeito junto |
| `bicho.pronto`, `forma`, `usando` | folha carregada; forma na tela; animando |
| `bicho.soltar()` | sai da cena e libera a folha (trocou de classe ou de personagem) |

Folhas em `folhas/<id>-<forma>.webp` e `folhas/folhas.json`, geradas por `node jogo/bichinhos/ferramentas/gerar.mjs`. Prova com o dedo: `ferramentas/teste.html`.

## Entrada

`jogo/interface/entrada/entrada.js` exporta `criarEntrada({ servico, cabelos, cores, classes, mostrar, aoJogar })`, que devolve `{ abrir(tela), fechar(), aberto }`. `abrir()` começa em `'entrar'`; `abrir('escolher')` vai direto aos personagens, para quem já entrou ou saiu do jogo. Precisa de `interface.css`, `telas.css` e depois `entrada.css`. Exemplo ligado: `teste-entrada.html`.

| Peça | Formato |
|---|---|
| `cabelos` | `[{ id, nome, sexo }]`, com `sexo` `'m'` ou `'f'` (`SEXOS`, em `regras.js`) |
| `cores` | `[{ id, nome, amostra }]`, com `amostra` em cor do CSS |
| `classes` | `CLASSES`; os lugares são todas menos `peregrino` |
| `mostrar(canvas, { sexo, cabelo, cor }, direcao)` | apaga e desenha o quadro inteiro do boneco (128 x 128, pés na linha 112) do tamanho do canvas, que é quadrado e múltiplo de 192. `direcao` de 0 a 7. Pode demorar, mas vale só o último pedido de cada canvas, e canvas de largura 0 é para ignorar |
| `aoJogar(personagem)` | recebe `{ id, nome, sexo, cabelo, cor, classe, nivel }`; pode devolver promessa: a entrada fecha quando ela termina e mostra `texto` se falhar |

**Serviço**, tudo assíncrono: `entrar(login, senha)`, `criarConta({ login, email, senha })`, `esqueci(loginOuEmail)`, `sair()`, `personagens()`, `criarPersonagem({ nome, sexo, cabelo, cor })` (devolve o criado) e `apagarPersonagem(id)`. `criarConta` já deixa a pessoa dentro. Erro: `erro(codigo, texto)`, de `regras.js`; o texto aparece na tela, e os códigos `senha-errada`, `login-desconhecido`, `login-usado`, `email-usado` e `nome-usado` marcam o campo. As conferências de senha, login, e-mail e nome estão em `regras.js`; o serviço de verdade precisa repetir todas.

**Sem conta:** `criarServicoLocal()`, de `servico-local.js`, tem `local: true` e troca o login por "Jogar neste aparelho". `servico.deposito(id)` é o depósito daquele personagem para `salvar(j, deposito)`, `recomecar(j, deposito)` e `abrir(deposito)`; nível e classe da lista vêm dali. O progresso antigo, de um jogador só, vira o primeiro personagem na primeira vez; o original fica onde estava. Se o navegador não deixa gravar, `temporario` é `true` e tudo fica na memória até fechar a página.

**Nome do jogo:** `NOME_DO_JOGO`, em `regras.js`.

## Equipamento, casas, rank, flechas, bichinhos e administrador (salvo versão 4)

| Função | De | Uso |
|---|---|---|
| `equipamento(j)` | `regras/mochila.js` | `{ cabeca, armadura, calca, bota, maoDireita, maoEsquerda, asa, bichinho }`; vazio é `null`. Mão: `{ n, id, mais }`; com cajado ou arco, `maoEsquerda` é a mesma arma com `segunda: true` (desenhar apagada). Bichinho: `{ id, mais }`. Armadura e asa ainda não têm item |
| `casas(j)` | `regras/mochila.js` | o que está guardado, fora o que está no corpo: `[{ tipo: 'arma' \| 'bichinho' \| 'item' \| 'pedra', id, mais, n, ns }]`; `n` é a quantidade da pilha e `ns` (só arma) os `n` para `equipar`/`venderArma`. Mesma arma com o mesmo + empilha |
| `duasMaos(tipo)` | `regras/classes.js` | `true` para cajado e arco |
| `ARMAS[id].rank` | `regras/classes.js` | `'D'`, `'C'`, `'B'`, `'A'` ou `'S'` |
| `forcaDaArma(nivel, id)` | `regras/classes.js` | `{ rank, ideal, potencia }`; `ideal` é o rank que o nível pede e `potencia` (0,45 a 1) já entra no dano. Menor que 1: avisar na tela |
| `FLECHAS[id]`, `flechaEmUso(j.mochila, j.nivel)` | `regras/classes.js` | `{ id, nome, rank, nivel, lote }` e `{ id, fator, quantas }` (`id: null`: sem flecha, dano 0,6). O gasto é automático, em `atacar` e `usarSkill`. O melhor rank que o nível deixa é usado |
| `BICHINHOS[id]` | `regras/classes.js` | `{ id, nome, classe, de, ate }`, os mesmos ids de `jogo/bichinhos/folhas` |
| `bichinhosDoJogador(j)` | `regras/bichinhos.js` | `[{ id, nome, mais, forma (0 filhote, 1 crescido, 2 desperto), ativo, pode }]` |
| `ativarBichinho(j, id \| null)`, `subirBichinho(j, id)`, `ganharBichinho(j, id)` | `regras/bichinhos.js` | `{ ok, texto? }`; subir gasta 1 Esmeralda. Depois, `salvar` e `combate.mudou()` |
| `criarAdministrador({ nome, sexo, cabelo, cor })` | `regras/admin.js` | jogador pronto, `j.admin === true`; salvar em depósito separado do jogo normal |
| `trocarClasseLivre(j, classe)` | `regras/admin.js` | `{ ok, texto }`; só com `j.admin`. Depois, `salvar`, `combate.mudou()` e encaixar skills |

Efeitos do bichinho são automáticos. No que `atacar` devolve pode vir `bomba` (dano do Mico, já somado em `dano`); em `usarSkill`, a bomba é um golpe a mais em `golpes`, com `bichinho: true`. O Gato usa o estado `invisivel`.

Flechas: os 5 itens estão em `jogo/itens/` (tipo `flecha`); a loja vende em maços e não compra de volta.

**Ligado no núcleo:** o bichinho ativo (`j.bichinho`) voa ao lado; `habilidade()` toca quando `lutador.recargas.bichinho` avança. A Mochila escolhe o ativo tocando na casa dele na Mochila.

**Modo administrador:** existe só com `window.__admin === true`. As chaves salvas começam por `rpg-web.admin.` (`criarServicoLocal(undefined, 'rpg-web.admin')`), já há um personagem pronto, o Mestre Tibério troca de classe livre e Começar de novo refaz o administrador. `ferramentas/publicar.mjs <saida>` gera também `<saida>/admin/index.html` (com `<base href="../">`, mesmos arquivos); com `--admin`, o `index.html` principal já é o do administrador.
