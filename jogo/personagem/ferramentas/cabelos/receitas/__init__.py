"""Receita de cada cabelo: de onde recortar e o que acertar à mão. Passo a passo em ../CABELOS.md.

arte    catálogo e célula (linha, coluna), contando de 0: dá as vistas S, O e N de uma vez
vistas  troca ou acrescenta vistas de qualquer arte: vista -> (catálogo, linha, coluna)
        ou (arquivo, caixa, âncora, tamanho de um ponto da folha na arte, espelha)
ajuste  vista -> (dx, dy): quanto empurrar o recorte, em pontos da folha
tras    linha (0 = âncora) a partir da qual há cabelo por trás do pescoço, visto de frente; None = curto
pecas   (vista de origem, contorno, destinos): rabo ou coque que entra inteiro nas outras vistas; destino = vista -> (x do meio, dy, largura, camada)
mecha   vistas em que há mecha clara por cima do rosto: ali o tom de pele sombreada conta como cabelo
tira    retângulos (vista, x0, y0, x1, y1), em pontos a partir da âncora, que não são cabelo: sobrancelha, roupa, ferramenta
giro    diagonais por deslize de uma vista só, sem emenda (campos em ../giro.py); {} liga com o padrão
outro   cabelo de lado marcado (franja, trança): trocas de receita para NE, L e SE, que deixam de ser espelho; {} = mesma receita.
        Ali S e N já estão viradas: o contorno de `pecas` também se escreve virado
orelha  vistas em que a orelha aparece inteira; limpa: vistas (S, O) em que risco fino sobre o rosto sai
cobre   vistas em que a franja tampa mesmo o olho; comprido: vistas de um corte curto em que o cabelo desce pelo pescoço; vira: vistas viradas
pinta   (vista, x, y, linhas): acerto ponto a ponto; "." deixa como está, 0 apaga, 1 a f é o índice da cor
"""
from . import dono, masculinos_1, masculinos_2, femininos_1, femininos_2
RECEITAS = {**dono.R, **masculinos_1.R, **masculinos_2.R, **femininos_1.R, **femininos_2.R}  # a ordem é a da tela de criação
