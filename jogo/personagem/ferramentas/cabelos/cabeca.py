"""Cabeça base do RPG Web, sem cabelo: a mesma para homem, mulher e moradores.
Uso: python3 cabeca.py   -> escreve cabeca.json (o gerador lê) e gabarito.png (para quem desenha cabelo)

Um ponto aqui é um ponto da folha. O quadro da cabeça tem W x H pontos e a âncora (o centro da cabeça, que o
gerador prende ao pescoço) fica em (AX, AY). Direções na ordem do jogo: S SO O NO N NE L SE.
SO, O e NO olham para a esquerda; NE, L e SE são o espelho de NO, O e SO.
Letras: 0 a 7 = tom da pele (0 contorno, 5 principal, 7 luz); olho: c preto, e escuro, i marrom, p meio, g cinza, b branco.
"""
import json, pathlib
import numpy as np
W, H, AX, AY = 96, 128, 48, 40
AQUI = pathlib.Path(__file__).parent

# Silhueta: linha y (0 = âncora) -> borda esquerda e direita. Entre as linhas a curva é suave.
CRANIO = [(-23, -6, 6), (-22, -9, 9), (-20, -12, 12), (-17, -14, 14), (-13, -15, 15), (-8, -14.8, 14.8), (-4, -13.4, 13.4)]
S = [*CRANIO, (-1, -11.9, 11.9), (3, -11.6, 11.6), (6, -11.6, 11.6), (8, -11, 11), (9, -10.4, 10.4), (10, -9.6, 9.6), (11, -8.4, 8.4), (12, -6.8, 6.8), (13, -5, 5), (14, -2.8, 2.8)]
SO = [(-23, -6, 7), (-22, -9, 10), (-20, -12, 12.6), (-17, -13.6, 14.8), (-13, -14, 16), (-8, -14, 16), (-3, -13.4, 14.6), (0, -13, 13.2), (3.4, -13, 11), (4.6, -13.4, 10.2), (5.4, -14.4, 9.6), (7.6, -14.4, 8.2),
      (8.6, -14, 7.4), (10, -12.6, 6), (11, -11.4, 5), (12, -9.8, 3.4), (13, -7.8, 0.6), (14, -5.4, -2.4)]
# De lado, copiado de cores-homem.png reduzida: a testa recua, a bochecha faz um bico redondo logo abaixo do olho e o queixo volta para dentro.
O = [(-23, -7, 6), (-22, -10, 9), (-20, -12.4, 12), (-17, -14, 14.4), (-13, -14.8, 15.8), (-8, -15, 16), (-3, -15.6, 15.4), (1, -16, 14.4), (5, -16, 11), (5.6, -16.9, 10.6), (6.6, -17.9, 9.8), (8.4, -17.9, 8.4),
     (9.4, -16.9, 7), (10.4, -16.6, 5.4), (11.4, -15.8, 4), (12.4, -14.6, 2.4), (13.4, -13.4, -0.6), (14.2, -12, -3), (15, -10.4, -4.6)]
NO = [(-23, -7, 6), (-22, -10, 9), (-20, -12.6, 12), (-17, -14.8, 14), (-13, -16, 15), (-8, -16, 15), (-3, -15, 14.6), (1, -13.8, 13.8), (4, -13.8, 12.2), (5.4, -14.6, 11.4), (7.4, -14.6, 10),
      (9, -13, 8.4), (11, -9.8, 6), (12.6, -5.6, 3.2), (13.4, -2.6, 1)]
N = [*CRANIO, (1, -12.4, 12.4), (5, -11.6, 11.6), (8, -10, 10), (10.6, -7.6, 7.6), (12.4, -4.4, 4.4), (13, -3, 3)]

# Carimbos, com o canto de cima à esquerda em (x, y) da âncora. '.' não pinta.
ORELHA_LADO = ['..222.', '.24662', '233362', '233362', '.33362', '.33562', '.45652', '35542.', '.222..']
ORELHA_FRENTE = ['.222.', '24662', '23562', '23352', '.2342', '.2452', '..22.']  # à esquerda de quem olha
ORELHA_COSTAS = ['.222.', '24442', '24542', '24542', '.2442', '.2342', '..22.']
OLHO_LADO = ['ccccc.', '..ccg.', '..ccgb', '..ccbb', '..ccbb', '..eebb', '..ii..', '..p...']
OLHO_FRENTE = ['.cccc', 'cccc.', 'gccc.', 'bccc.', 'bccc.', 'bccc.', 'beee.', '.iii.']  # à esquerda de quem olha
OLHO_LONGE = ['.cc', 'ccc', 'gcc', 'bcc', 'bcc', 'bcc', 'bee', '.ii']
espelho = lambda c: [l[::-1] for l in c]
VISTAS = {
    'S': (S, [(ORELHA_FRENTE, -16, 1), (espelho(ORELHA_FRENTE), 12, 1), (OLHO_FRENTE, -9, -1), (espelho(OLHO_FRENTE), 5, -1)], (-5, 8)),
    'SO': (SO, [(ORELHA_LADO, 7, 0), (OLHO_LONGE, -12, -1), (espelho(OLHO_FRENTE), -3, -1)], (-8, 8)),
    'O': (O, [(ORELHA_LADO, 0, 2), (OLHO_LADO, -14, 0)], (-12, 9)),
    'NO': (NO, [(ORELHA_LADO, -10, 1)], (-12, 8)),
    'N': (N, [(ORELHA_COSTAS, -16, 1), (espelho(ORELHA_COSTAS), 12, 1)], (0, -40)),
}


def desenhar(tabela, carimbos, luz):
    ys, e, d = map(np.array, zip(*tabela)); y, x = np.mgrid[0:H, 0:W]; y, x = y - AY, x - AX
    a, b = np.interp(y, ys, e), np.interp(y, ys, d); m = (y >= ys[0]) & (y <= round(ys[-1])) & (x > a - .5) & (x < b + .5)
    viz = lambda q, dy, dx: np.roll(q, (dy, dx), (0, 1))
    encolhe = lambda q: q & viz(q, 1, 0) & viz(q, -1, 0) & viz(q, 0, 1) & viz(q, 0, -1)
    dentro = encolhe(m); fundo = encolhe(dentro); miolo = encolhe(fundo)
    # sombra leve na lateral de trás e debaixo da bochecha, luz na bochecha
    t = np.where(np.hypot((x - luz[0]) / 7, (y - luz[1]) / 4.2) < 1, 6, 5); t[(y < -4) | ~miolo] = 5
    t[(x > (a + b) / 2 + (b - a) * .30) & (y > -4)] = 4; t[(y > 8) & ~(miolo & viz(miolo, -1, 0))] = 4; t[(y > 9) & ~viz(dentro, -1, 0)] = 3; t[y < -12] = 4
    im = np.full((H, W), '.', object); im[dentro] = t[dentro].astype(str); im[m & ~dentro] = '1'
    for c, cx, cy in carimbos:
        for j, l in enumerate(c):
            for i, ch in enumerate(l):
                if ch != '.': im[AY + cy + j, AX + cx + i] = ch
    return im


def cabecas():
    v = {k: desenhar(*c) for k, c in VISTAS.items()}
    espelhar = lambda q: np.roll(q[:, ::-1], 1, 1)  # a coluna AX fica no lugar
    return [v['S'], v['SO'], v['O'], v['NO'], v['N'], espelhar(v['NO']), espelhar(v['O']), espelhar(v['SO'])]


PELE = ['#4a2822', '#8a4a3a', '#ae5f48', '#da8666', '#eba47f', '#f6c6a2', '#fad3b3', '#ffe6cf']
COR = {**{str(i): c for i, c in enumerate(PELE)}, 'c': '#1f1414', 'e': '#47251e', 'i': '#6b3a2e', 'p': '#a07c6c', 'g': '#b3a49e', 'b': '#f4efe6'}
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def pintura(im):
    s = np.zeros((*im.shape, 4), np.uint8)
    for ch, c in COR.items(): s[im == ch] = (*rgb(c), 255)
    return s


if __name__ == '__main__':
    from PIL import Image, ImageDraw
    t = cabecas()
    (AQUI / 'cabeca.json').write_text(json.dumps({'largura': W, 'altura': H, 'ancora': [AX, AY], 'direcoes': [[''.join(l) for l in q] for q in t]}))
    k = 6; g = Image.new('RGB', (W * k * 4, 64 * k * 2), '#7d8a6a'); d = ImageDraw.Draw(g)
    for i, q in enumerate(t):
        x, y = i % 4 * W * k, i // 4 * 64 * k
        f = Image.fromarray(pintura(q)[8:72]).resize((W * k, 64 * k), 0); g.paste(f, (x, y), f)
        d.line([(x + AX * k, y), (x + AX * k, y + 9)], '#fff'); d.line([(x, y + (AY - 8) * k), (x + 9, y + (AY - 8) * k)], '#fff'); d.text((x + 14, y + 4), 'S SO O NO N NE L SE'.split()[i], '#fff')
    g.save(AQUI / 'gabarito.png')
