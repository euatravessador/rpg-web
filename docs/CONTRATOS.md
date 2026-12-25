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
| `obstrui` | lista de malhas altas que podem tapar o jogador |
| `atualizar(dt)` | anima água, bandeiras; pode ser vazio |

**`jogo/personagem/corpo/bonecos.js`** exporta `LISTA` (ids) e `async carregarBonecos(THREE)`, que devolve `{criar(id)}`. Cada boneco criado tem:

| Campo | O que é |
|---|---|
| `objeto` | `THREE.Object3D` com os pés na origem, sempre virado para a câmera, e sombra redonda no chão |
| `mostrar(estado, direcaoMundo, anguloCamera)` | `estado` `'parado'` ou `'andando'`; ângulos em radianos em volta de y, 0 = olhando para +z, π/2 = +x; escolhe o quadro da direção vista da câmera |
| `atualizar(dt, camera)` | avança a animação e vira para a câmera |
| `encaixe(ponto)` | `'mao'` ou `'costas'` do quadro atual: `{x, y, angulo, frente}` em pixels do quadro |

`anguloCamera` é a direção da câmera vista do boneco, na mesma medida.
