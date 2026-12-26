# Como fazer um cabelo

Um cabelo é um arquivo de 4 a 7 KB, `corpo/folhas/cabelo-<id>.webp`, com 8 direções. Serve para homem, mulher e moradores, porque a cabeça é a mesma e não gira com a pose: em cada quadro o cabelo é colado na âncora da cabeça. A cor entra na hora. Precisa de Python com numpy, scipy e Pillow.

## Passo a passo

Tudo se roda em `jogo/personagem/ferramentas/cabelos/`.

1. **Receita.** Escreva no arquivo do catálogo em `receitas/` (`masculinos_1.py`, `masculinos_2.py`, `femininos_1.py`, `femininos_2.py`). Uma pessoa por arquivo, para trabalhar em paralelo sem atropelo. O mínimo é `'longo-liso-f': dict(nome='Longo Liso', sexo='f', arte=(F2, 0, 0), tras=2)`: catálogo, linha e coluna contando de 0. O nome é o do catálogo; o id é minúsculo, sem acento, com hífen, e não repete entre homem e mulher.
2. **Recorte:** `python3 cabelos.py recortar longo-liso-f`. Sai `fonte/longo-liso-f.png` com cinco vistas (S, SO, O, NO, N): em cima a frente, embaixo a parte de trás.
3. **Olhe:** `python3 cabelos.py ver longo-liso-f --zoom=5 --vistas=5 --para=/tmp/ver.png`, ao lado da arte do dono ampliada.
4. **Acerte** a receita e recorte de novo com `--de-novo`, até ficar igual. `--de-novo` exige os ids: diga só os seus.
5. **Monte:** `python3 cabelos.py montar`. Escreve o `.webp` e a lista `corpo/aparencia.js`. Com mais gente trabalhando, só uma pessoa monta, no fim.
6. **Prova no jogo:** `corpo/teste-aparencia.html` mostra as 8 direções, com corpo, cabelo, cor e movimento à escolha.

## Gabarito

`gabarito.png` mostra a cabeça base nas 8 direções e `cabeca.json` tem os pontos. Cada vista tem 96 x 128 pontos, com a âncora em (48, 40). As medidas das receitas partem da âncora: x para a direita, y para baixo.

| O quê | S (frente) | O (lado, olhando para a esquerda) | N (costas) |
|---|---|---|---|
| Alto do crânio | y -23 | y -23 | y -23 |
| Largura do crânio | x -15 a 15 | x -15 a 16 | x -15 a 15 |
| Olhos | y -1 a 6, x -9 a -5 e 5 a 9 | y 0 a 7, x -14 a -9 | |
| Orelha | y 1 a 7, x -16 a -12 e 12 a 16 | y 2 a 10, x 0 a 5 | y 1 a 7, x -16 a -12 e 12 a 16 |
| Queixo | y 14 | y 15, x -10 a -5 | y 13 |
| Pescoço | abaixo do queixo, x -4 a 4 | abaixo do queixo, x -4 a 4 | abaixo do queixo, x -4 a 4 |

NE, L e SE são o espelho de NO, O e SO. Se o espelho ficar errado (trança de um lado só), monte a fonte com 8 vistas, na ordem S SO O NO N NE L SE: `montar` aceita 5 ou 8.

## O que o recorte faz

1. Acha os três bustos da célula e alinha pelo queixo, meio do rosto, ponta do nariz e mangas.
2. Separa cabelo de pele, roupa e fundo, no tamanho original. Só aceita pele onde pode haver pele, porque brilho de cabelo tem a mesma cor.
3. Reduz a 0,41, quase um ponto da arte para um do jogo, devolve o contraste e troca cada ponto por um dos 9 tons. Não sobra cor misturada, então não borra.
4. Cria as diagonais: embrulha frente, lado e costas num corpo oval, linha por linha, e olha dele a 45 graus.
5. Refaz o contorno, limpa ponto solto, escurece as pontas, tampa careca, mostra a orelha inteira e guarda a sombra do cabelo no rosto.

## Acertos

Os campos estão explicados em `receitas/__init__.py`. Os mais usados:

- Sobrou sobrancelha, olho ou roupa: `tira`, um retângulo por vista. Vale para SO e NO também.
- De lado, mecha clara sobre o rosto sumiu ou virou caixinha: `mecha=['O']`.
- Rabo de cavalo, coque ou trança solta: `pecas`. A diagonal oval estraga o que sai da cabeça; a peça sai de uma vista e entra inteira nas outras. Exemplo: `rabo-ondulado`, em `receitas/dono.py`.
- Ficou alto, baixo ou torto: `ajuste={'O': (1, -2)}`.
- Detalhe de poucos pontos (elástico, conta, ponta de mecha): `pinta`, um algarismo por ponto.

Tons: 1 contorno, 2 a 4 sombra, 5 e 6 meio, 7 a 9 luz; a, b, c enfeite claro (elástico, conta); d, e, f laço vermelho. Enfeite não muda com a cor do cabelo.

Também dá para acertar `fonte/<id>.png` num editor, só com as cores que já estão nele. Nesse caso não recorte com `--de-novo`, que apaga o acerto.

## Antes de entregar

- Compare com a arte nas 5 vistas e olhe parado, andando, espada e magia.
- Nenhuma careca acima da testa ou na nuca, nenhum ponto solto, olhos livres (a não ser que a arte os cubra).
- Comprido: de lado e de costas passa na frente do corpo; de frente, o que fica atrás do pescoço vai em `tras`.
- Olhe em preto e em branco, que mostram melhor os defeitos.

## Mudar a cabeça ou as cores

`cabeca.py` desenha o rosto: tabelas de contorno e carimbos de olho e orelha. Depois de mexer: `python3 cabeca.py`, recortar com `--de-novo`, montar e gerar de novo as folhas. As cores ficam em `cores.json`, tiradas de `cores-homem.png` e `cores-mulher.png`; depois de mexer, basta montar.

## Femininos
Refaça com `python3 receitas/femininos_vistas.py <id>` e depois `python3 cabelos.py montar <id>`. Não use `recortar --de-novo` neles: volta ao recorte antigo e perde as 8 vistas. Exceção: `rabo-ondulado`, que segue no recorte comum.
