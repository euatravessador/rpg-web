"""Transforma a arte dos catálogos em cabelo do jogo.
  python3 cabelos.py recortar <id>...   arte -> fonte/<id>.png (5 vistas, frente em cima e parte de trás embaixo)
  python3 cabelos.py montar [<id>...]   fonte/<id>.png -> ../../corpo/folhas/cabelo-<id>.webp e a lista ../../corpo/aparencia.js
  python3 cabelos.py ver <id>... --para=arquivo.png   prova ampliada, na cabeça base
Acertos ponto a ponto se fazem na fonte, em qualquer editor, só com as cores da paleta. `recortar` não apaga fonte pronta sem --de-novo.
"""
import json, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from cabeca import W, H, AX, AY, ORELHA_LADO, VISTAS as CARIMBOS, cabecas, pintura
from giro import girar
from receitas import RECEITAS
AQUI = pathlib.Path(__file__).parent; ARTE = AQUI.parents[3] / 'docs/referencias/personagem'; FONTE = AQUI / 'fonte'; CORPO = AQUI.parents[1] / 'corpo'
VISTAS = ['S', 'SO', 'O', 'NO', 'N']
# Índices: 0 vazio; 1 a 9 cabelo, do contorno à luz; 10 a 12 enfeite claro (elástico, conta); 13 a 15 laço vermelho.
CORES = json.loads((AQUI / 'cores.json').read_text())  # 10 cores tiradas de cores-homem.png e cores-mulher.png, do contorno à luz
CASTANHO = [tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for h in CORES[0]['tons']]
FIXAS = [(122, 82, 58), (190, 142, 100), (226, 184, 140), (104, 38, 40), (172, 62, 60), (214, 92, 82)]
PALETA = np.array([(0, 0, 0), *CASTANHO, *FIXAS], np.uint8)
SOMBRA = np.array([.89, .74, .68])
LUZ = np.array([.3, .59, .11]); NIVEIS = np.array([37, 46, 57, 72, 96, 121, 144, 157, 176])  # claridade da arte que cai em cada tom
ESCALA = 0.41  # ponto da folha por ponto do catálogo


# ---- leitura da arte ----
def classes(a):
    """Separa o recorte em fundo, pele, roupa e cabelo."""
    r, g, b = (a[..., i].astype(float) for i in range(3)); luz = a @ LUZ
    fundo = (luz < 30) & (r - b < 16)
    pele = (r > 222) & (g > 160) & (b > 118)
    roupa = ((b >= g) & (luz > 34)) | ((r / (g + 1) > 2.05) & (r > 60) & (g - b < 4)) | ((r / (g + 1) > 2.7) & (r > 90)) | (b > 178)  # azul, lenço, camisa
    return fundo, pele, roupa


def recorte_catalogo(arte, lin, col):
    im = np.asarray(Image.open(ARTE / arte).convert('RGB'))
    x0 = 24 + col * 378 if col else 20
    # a faixa do nome fica logo abaixo dos bustos
    faixa = {'cabelos-masculinos-1.png': [192, 427, 660, 905], 'cabelos-masculinos-2.png': [195, 422, 650, 881], 'cabelos-femininos-1.png': [197, 428, 657, 885], 'cabelos-femininos-2.png': [196, 427, 657, 886]}[arte][lin]
    c = im[faixa - 166:faixa - 1, x0:min(1520, x0 + 378)]
    ocupado = (c @ LUZ > 40).sum(0) > 2
    rot, n = nd.label(ocupado); partes = [(s[0].start, s[0].stop) for s in nd.find_objects(rot)]
    partes = [p for p in partes if p[1] - p[0] > 30]
    if len(partes) != 3:  # bustos encostados: corta nos dois vales mais vazios
        s = nd.uniform_filter1d((c @ LUZ > 40).sum(0).astype(float), 5); i0, i1 = np.flatnonzero(ocupado)[[0, -1]]; t = (i1 - i0) / 3
        v = [int(i0 + t * k - 25 + np.argmin(s[int(i0 + t * k - 25):int(i0 + t * k + 25)])) for k in (1, 2)]; partes = [(i0, v[0]), (v[0], v[1]), (v[1], i1 + 1)]
    return [c[:, a:b] for a, b in partes]


def marcos(f, l, n):
    """Pontos de registro: meio e queixo da frente, ponta do nariz do lado, meio das costas."""
    def rosto(a):
        p = classes(a)[1]; p[:35] = False; rot, k = nd.label(p); t = nd.sum(p, rot, range(1, k + 1)); q = rot == 1 + int(np.argmax(t)); return np.argwhere(q)
    q = rosto(f); queixo = q[:, 0].max(); meio = (q[:, 1].min() + q[:, 1].max()) / 2
    nariz = rosto(l)[:, 1].max()
    b = n.astype(int); branco = np.argwhere((b.min(2) > 150)[-22:]); costas = (branco[:, 1].min() + branco[:, 1].max()) / 2 if len(branco) else n.shape[1] / 2
    return meio, queixo, nariz, costas


# Onde a pele pode aparecer em cada vista, em pontos a partir da âncora (x0, y0, x1, y1): rosto, orelhas, pescoço.
# Fora daqui, claro é brilho do cabelo. O pescoço é sempre do corpo, nunca do cabelo.
PELE_EM = {'S': [(-13, -14, 14, 18), (-19, -2, -10, 12), (11, -2, 20, 12)], 'O': [(-22, -14, 7, 18), (-6, 9, 7, 26)], 'N': [(-19, -2, -9, 14), (10, -2, 20, 14)],
           'SO': [(-20, -14, 13, 18)], 'NO': [(-20, -4, 0, 18)]}
PESCOCO = {'S': (-8, 14, 9, 40), 'SO': (-9, 15, 6, 40), 'O': (-8, 10, 5, 40), 'NO': (-6, 14, 9, 40), 'N': (-8, 14, 9, 40)}
SEMENTE = {'S': [(0, 8), (0, -7)], 'SO': [(-7, 8), (-9, -7)], 'O': [(-10, 10), (-12, -7)]}  # bochecha e testa: a sobrancelha pode separar as duas
OLHOS = {'S': (-13, -8, 14, 9), 'SO': (-16, -8, 6, 9), 'O': (-18, -8, -4, 9)}  # aqui o preto é olho ou sobrancelha


def grandes(m, parte):
    rot, k = nd.label(m); t = nd.sum(m, rot, range(1, k + 1)); return np.isin(rot, [i + 1 for i, v in enumerate(t) if v > parte * t.max()])


def pontas(m, s):
    """Cabelo cortado pela moldura do catálogo: acaba em pontas, não em linha reta."""
    alto, larg = m.shape
    if m[-3:].any(0).sum() * s < 4: return m
    x = np.arange(larg) * s; fim = alto - 1 - (1 - np.abs(np.sin(x * np.pi / 7.3 + np.sin(x / 5)))) * 6 / s - np.sin(x / 9) ** 2 * 3 / s
    return m & (np.arange(alto)[:, None] < fim)


def separar(a, vista, ox, oy, s, curto=True, mecha=False, cobre=False):
    """Máscara do cabelo no recorte, no tamanho original: tudo que é marrom e não é rosto, pescoço nem roupa."""
    fundo, pele, roupa = classes(a); luz = a @ LUZ; r, g, b = (a[..., i].astype(float) for i in range(3)); e = max(1, round(1 / s / 3))
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; X, Y = (xx - ox) * s, (yy - oy) * s
    caixa = lambda q: (X >= q[0]) & (Y >= q[1]) & (X < q[2]) & (Y < q[3])
    pode = np.any([caixa(q) for q in PELE_EM[vista]], 0); pele = nd.binary_opening(pele & pode, iterations=1)
    if vista in SEMENTE:  # do rosto vale o pedaço ligado à bochecha; das orelhas, tudo
        rot, _ = nd.label(pele); rosto = np.zeros_like(pele)
        for sx, sy in SEMENTE[vista]: n = rot[np.hypot(X - sx, Y - sy) < 3]; n = n[n > 0]; q = rot == (np.bincount(n).argmax() if len(n) else -1); rosto |= q & (q.sum() * s * s > 25)
        orelha = np.any([caixa(q) for q in PELE_EM[vista][1:]] or [caixa((3, -2, 13, 12))], 0) if vista != 'O' else caixa((-6, -2, 7, 14)); pele = rosto | (pele & orelha)
    perto = nd.binary_dilation(pele, iterations=2 * e) & pode
    if not mecha: pele |= perto & (r > 185) & (g > 118) & (b > 88)              # sombra de pele encostada na pele
    pele = nd.binary_fill_holes(nd.binary_closing(np.pad(pele, 9), iterations=e))[9:-9, 9:-9]
    m = ~(fundo | pele | (roupa & (Y > 9)))
    vao = nd.binary_fill_holes(m) & ~m & ~pele; rot, k = nd.label(vao); t = nd.sum(vao, rot, range(1, k + 1)); m |= np.isin(rot, [i + 1 for i, v in enumerate(t) if v * s * s < 6])  # risco escuro entre mechas não é buraco
    if curto or vista in 'SO': x0, y0, x1, y1 = PESCOCO[vista]; m &= ~(caixa((-1, y0, x1, y1)) | caixa((x0, y0 + 5, x1, y1))) if mecha else ~caixa(PESCOCO[vista])
    if vista == 'O': m &= ~caixa((-24, 6, -6, 40))                          # risco do queixo não é cabelo
    if vista in OLHOS and not cobre:  # `cobre`: a franja da arte tampa mesmo o olho
        olho = caixa(OLHOS[vista]); q = grandes((m & ~olho) | nd.binary_opening(m & (luz > 66), iterations=e), .02); m &= ~olho | nd.binary_dilation(q, iterations=e)
    return grandes(nd.binary_opening(m, iterations=max(1, e - 1)), .06)


def plano(a, m, ox, oy, s=ESCALA, sobra=1):
    """Leva o recorte (cor, máscara) para a grade da folha, em alta (4 pontos por ponto), com (ox, oy) do recorte na âncora."""
    k = 4; yy, xx = np.mgrid[0:H * k, 0:W * k]; X = np.round(((xx + .5) / k - AX - .5) / s + ox).astype(int); Y = np.round(((yy + .5) / k - AY - .5) / s + oy).astype(int)
    ok = (X >= 0) & (Y >= 0) & (X < a.shape[1]) & (Y < a.shape[0]); X, Y = X.clip(0, a.shape[1] - 1), Y.clip(0, a.shape[0] - 1)
    return (a @ LUZ)[Y, X] * 1.0, m[Y, X] & ok


# ---- diagonais: as três vistas embrulham um corpo de secção oval, linha por linha ----
def diagonal(vistas, volta):
    """volta 45 = SO (frente + lado), 135 = NO (lado + costas). Cada vista é (luz, máscara) em alta; o lado olha para a esquerda."""
    k = 4; (fl, fm), (ll, lm), (cl, cm) = vistas; alt, larg = fl.shape; L = np.zeros_like(fl); M = np.zeros_like(fm); cx = (AX + .5) * k
    def borda(m):  # alcance de cada linha a partir do eixo; linha vazia = 0
        e, d = np.zeros(alt), np.zeros(alt)
        for y in np.flatnonzero(m.any(1)): i = np.flatnonzero(m[y]); e[y], d[y] = cx - i[0], i[-1] + 1 - cx
        return e, d
    (fe, fd), (le, ld), (ce, cd) = map(borda, (fm, lm, cm)); th = np.radians(volta); co, se = np.cos(th), np.sin(th); mx = np.maximum
    base = [np.repeat(np.repeat(q != '.', k, 0), k, 1) for q in cabecas()]; (be, bd), (bl, br) = borda(base[0]), borda(base[2])
    fi = np.radians(np.linspace(-110, 290, 2400)); sn, cs = np.sin(fi), np.cos(fi); u = np.arange(larg) + .5 - cx; g = np.degrees(fi)
    suave = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    longe = suave(50, 100, np.where(g > 180, 360 - g, np.abs(g)))                       # 0 no rosto, 1 atrás
    corte, nuca = (34, 135) if volta < 90 else (-999, 116)
    linhas, a_ = [], np.zeros(alt)
    for y in range(alt):
        v = y / k - AY; abaixo = suave(-15, -9, v)                                      # da franja para baixo, na frente, o cabelo encosta no rosto
        w = 1 - abaixo * (1 - longe)
        a = np.where(sn > 0, mx(fd[y], bd[y]), mx(fe[y], be[y])); a = a * w + (min(bd[y] + 2 * k, a.max()) if bd[y] else a) * (1 - w)
        z = np.where(cs > 0, mx(le[y], bl[y]), mx(ld[y], br[y])); z = z * w + np.where(bl[y] > 0, bl[y] + k, z) * (1 - w)
        linhas.append((a * sn, z * cs)); a_[y] = max(cd[y], ce[y], 1)
    for y, (xs, zs) in enumerate(linhas):
        if not (fm[y].any() or lm[y].any() or cm[y].any()): continue
        tela, prof = xs * co - zs * se, xs * se + zs * co
        for i in range(larg):
            perto = np.flatnonzero(np.abs(tela - u[i]) < .9)
            if not len(perto): continue
            j = perto[np.argmax(prof[perto])]
            qual, x = ((fl, fm), cx + xs[j]) if g[j] < corte else ((ll, lm), cx - zs[j]) if g[j] < nuca else ((cl, cm), cx - (xs[j] if g[j] > 180 else a_[y] * (180 - g[j]) / 90))
            x = int(np.clip(x, 0, larg - 1)); L[y, i], M[y, i] = qual[0][y, x], qual[1][y, x]
    return L, M


# ---- alta -> pontos da folha ----
def reduzir(luz, m):
    k = 4; f = m.reshape(H, k, W, k).mean((1, 3)); s = (np.where(m, luz, 0)).reshape(H, k, W, k).mean((1, 3)) / np.maximum(f, 1e-6)
    M = f >= .5; s = np.where(M, s, 0); viz = nd.uniform_filter(s, 3) / np.maximum(nd.uniform_filter(M.astype(float), 3), 1e-6)
    s = s + .55 * (s - viz)                                                # devolve o risco que a redução amacia
    ys = np.flatnonzero(M.any(1)); y = (np.arange(H) - ys[0]) / max(24, ys[-1] - ys[0]) if len(ys) else np.zeros(H); s = s - 16 * np.clip((y - .55) / .45, 0, 1)[:, None]  # pontas mais escuras
    t = np.where(M, 1 + np.abs(s[..., None] - NIVEIS).argmin(-1), 0)
    return limpar(t)


def limpar(t):
    M = t > 0; rot, n = nd.label(M, np.ones((3, 3))); tam = nd.sum(M, rot, range(1, n + 1)); M &= np.isin(rot, [i + 1 for i, v in enumerate(tam) if v > 6])
    M |= nd.binary_fill_holes(M) & (nd.convolve(M.astype(int), np.ones((3, 3), int)) >= 7); t = np.where(M, np.maximum(t, 1), 0)
    so = nd.convolve(M.astype(int), [[0, 1, 0], [1, 0, 1], [0, 1, 0]]); t[(so <= 1) & M & (nd.convolve(M.astype(int), np.ones((3, 3), int)) <= 2)] = 0; M = t > 0
    fora = M & ~nd.binary_erosion(M)                                       # contorno escuro do dono, mais leve do lado da luz
    luzlado = fora & (np.roll(M, -1, 0) & np.roll(M, -1, 1))
    t[fora] = np.minimum(t[fora], 1); t[luzlado & ~(np.roll(~M, 1, 0) & np.roll(~M, 1, 1))] = 2
    return t.astype(np.uint8)


def tampar(t, vista, cab, comprido=False):
    """Careca nunca: ponto do crânio que sobrou por fora do cabelo, acima da testa ou atrás, vira cabelo."""
    c = cab != '.'; m = t > 0; y, x = np.arange(H)[:, None] - AY, np.arange(W)[None] - AX
    acima = np.maximum.accumulate(m, 0); lado = np.maximum.accumulate(m, 1) & np.maximum.accumulate(m[:, ::-1], 1)[:, ::-1]
    atras = {'S': x > 99, 'SO': x > 12, 'O': x > 2, 'NO': x > -3, 'N': x > -99}[vista]
    falta = c & ~m & (((y < -13) & (~acima | ~lado)) | ((y < (99 if comprido else -2)) & (atras if vista != 'NO' or not comprido else x > -9))); q = t.copy(); q[falta] = 3
    return q


def orelha_livre(t, vista, cab, diagonal_de=None, livre=False):
    """Orelha meio à mostra aparece inteira, limpa de risco da arte. Na diagonal feita por conta, vale o que se vê de lado."""
    q = t.copy(); y, x = np.arange(H)[:, None] - AY, np.arange(W)[None] - AX
    for c, ox, oy in CARIMBOS[vista][1]:
        if 'c' in ''.join(c): continue                                    # olho
        so = np.zeros_like(t, bool); so[AY + oy:AY + oy + len(c), AX + ox:AX + ox + len(c[0])] = [[ch != '.' for ch in l] for l in c]
        if livre or (t[so] > 0).mean() < .62 or (diagonal_de is not None and (diagonal_de[AY + 3:AY + 10, AX + 1:AX + 6] > 0).mean() < .5): q[so] = 0
        elif vista == 'O': return q
        if vista == 'NO' and not q[so].any(): q[(x < ox + 1) & (x > -18) & (y > 1)] = 0; q[(q == 0) & (cab != '.') & (x > ox + 5) & (y < 12)] = 3
    return q


def fundo_de_tras(t, linha):
    """Cabelo comprido visto de frente: por trás do pescoço e dos ombros continua cabelo, no escuro."""
    q = np.zeros_like(t)
    if linha is None: return q
    m = t > 0; ys = np.flatnonzero(m.any(1)); fim = ys[-1]
    for y in range(AY + linha, fim - 1):
        i = np.flatnonzero(m[y])
        if len(i): x = np.arange(i[0] + 2, i[-1] - 1); x = x[y < fim - 4 - (x * 5) % 7]; q[y, x] = np.where((x + y // 5) % 4 < 1, 1, 2)
    return q


def do_catalogo(arte, lin, col):
    f, l, n = recorte_catalogo(arte, lin, col); meio, queixo, nariz, costas = marcos(f, l, n); l = l[:, ::-1]; nariz = l.shape[1] - 1 - nariz; oy = queixo - 16 / ESCALA
    return {'S': (f, meio, oy, ESCALA), 'O': (l, nariz + 4 + 16 / ESCALA, oy, ESCALA), 'N': (n, costas, oy, ESCALA)}


def recortar(id):
    """5 vistas. Cabelo de lado marcado (campo `outro`): 8, e o outro lado sai da mesma arte, sem espelhar a franja."""
    r = RECEITAS[id]; um = cinco(r)
    if 'outro' not in r: return um
    dois = cinco({**r, **r['outro']}, True); vira = lambda q: np.roll(q[:, ::-1], 1, 1); return np.hstack([um, *(vira(dois[:, c * W:(c + 1) * W]) for c in (3, 2, 1))])


def cinco(r, vira=False):
    aj = r.get('ajuste', {}); orig = {}; curto = r['tras'] is None
    if 'arte' in r:
        orig = do_catalogo(*r['arte'])
    for v, q in r.get('vistas', {}).items():
        if len(q) == 3: orig[v] = do_catalogo(*q)[v]; continue
        arq, (x0, y0, x1, y1), (ax, ay), ponto, espelha = q
        a = np.asarray(Image.open(ARTE / arq).convert('RGB'))[y0:y1, x0:x1]; ox = ax - x0
        if espelha: a = a[:, ::-1]; ox = a.shape[1] - 1 - ox
        orig[v] = (a, ox, ay - y0, 1 / ponto)
    alta = {}
    for v, (a, ox, oy, s) in orig.items():
        dx, dy = aj.get(v, (0, 0)); ox -= dx / s; oy -= dy / s; alta[v] = plano(a, pontas(separar(a, v, ox, oy, s, curto and v not in r.get('comprido', []), v in r.get('mecha', []), v in r.get('cobre', [])), s), ox, oy, s)
    def tirar(so):
        for v, x0, y0, x1, y1 in r.get('tira', []):
            if v in so: alta[v][1][(AY + y0) * 4:(AY + y1) * 4, (AX + x0) * 4:(AX + x1) * 4] = False
    tirar(['S', 'O', 'N'])
    for v in r.get('limpa', []):  # risco fino sobre o rosto: resto de sobrancelha ou de sombra
        l, m = alta[v]; x0, y0, x1, y1 = OLHOS[v]; q = np.hypot(*np.mgrid[-4:5, -4:5]) <= 3.6; grosso = nd.binary_dilation(nd.binary_opening(m, q), iterations=2)
        cx = np.zeros_like(m); cx[(AY + y0) * 4:(AY + 16) * 4, (AX + x0) * 4:(AX + x1 + 2) * 4] = True; alta[v] = (l, m & (grosso | ~cx))
    for v in {*r.get('vira', []), *('SN' if vira else '')} - ({*r.get('vira', [])} if vira else set()):
        alta[v] = tuple(np.roll(q[:, ::-1], 4, 1) for q in alta[v])
    soltas, inteira = [], {}
    for de, contorno, destinos in r.get('pecas', []):  # rabo, coque: sai da vista de origem e entra inteiro nas outras
        l, m = alta[de]; im = Image.new('1', m.shape[::-1]); ImageDraw.Draw(im).polygon([((AX + .5 + x) * 4, (AY + .5 + y) * 4) for x, y in contorno], 1); so = m & np.asarray(im)
        i = np.flatnonzero(so.any(0)); soltas.append((l, so, (i[0] + i[-1]) / 8 - AX, destinos)); inteira[de] = alta[de]; alta[de] = (l, m & ~so)
    for v, volta in (('SO', 45), ('NO', 135)):
        if v not in alta: alta[v] = girar(v, alta, curto, r['giro']) if 'giro' in r else diagonal((alta['S'], alta['O'], alta['N']), volta)
    for v, (l, m) in inteira.items(): alta[v] = (l, m)
    tirar(['SO', 'NO'])
    cab = dict(zip(VISTAS, cabecas())); frente, tras = [], []
    for v in VISTAS:
        t = tampar(reduzir(*alta[v]), v, cab[v], not curto)
        if v in ('NO', 'N') and not curto: t[nd.binary_fill_holes(t > 0) & (t == 0)] = 2  # nem pescoço nem roupa aparecem entre as mechas
        if curto and v != 'S' and 'giro' in r:  # furo entre mechas não é pele
            y, x = np.mgrid[0:H, 0:W]; y, x = y - AY, x - AX; furo = (nd.binary_fill_holes(t > 0) & (y < -3)) | ((v in 'NO' and v != 'O') & nd.binary_closing(t > 0, np.ones((1, 5))) & (y < 9) & (x > -7) & (x < 9)) | ((v == 'O') & (cab[v] != '.') & (x > 7) & (y < 7)); t[furo & (t == 0)] = 3
        if v in r.get('orelha', []): t = orelha_livre(t, v, cab[v], livre=True)
        elif curto or v == 'O': t = orelha_livre(t, v, cab[v], reduzir(*alta['O']) if v in ('SO', 'NO') and v not in orig else None)
        f = fundo_de_tras(t, r['tras']) if v in ('S', 'SO') else np.zeros_like(t)
        for l, m, meio, destinos in soltas:
            if v not in destinos: continue
            x, dy, larg, camada = destinos[v]; X = np.round(((np.arange(W * 4) + .5) / 4 - AX - .5 - x) / larg * 4 + (meio + AX + .5) * 4).astype(int); Y = np.arange(H * 4) - round(dy * 4); ok = (X >= 0) & (X < W * 4) & ((Y >= 0) & (Y < H * 4))[:, None]
            q = reduzir(l[Y.clip(0, H * 4 - 1)][:, X.clip(0, W * 4 - 1)], m[Y.clip(0, H * 4 - 1)][:, X.clip(0, W * 4 - 1)] & ok); alvo = f if camada == 'tras' else t
            if camada != 'tras':  # a peça se destaca do cabelo de baixo: mais luz nela, risco e sombra em volta
                so = q > 0; um = nd.binary_dilation(so); dois = nd.binary_dilation(um); t[um & (t > 0)] = 1; sob = dois & ~um & (t > 0); t[sob] = np.maximum(t[sob].astype(int) - 2, 2); q = np.where(q >= 4, np.minimum(q + 1, 9), q)
            alvo[q > 0] = q[q > 0]
        if v == 'SO' and not curto:  # do lado de longe, o que passa do queixo cai atrás do corpo, e não vira barba
            y, x = np.mgrid[0:H, 0:W]; longe = (y > AY + 9) & (x < AX - 2); f[(f > 0) & longe & (x > AX - 11)] = 0; f[longe & (t > 0)] = t[longe & (t > 0)]; t[longe] = 0
        if 'giro' in r:  # farelo solto sai; na nuca curta, borda clara é resto de pele
            rot, n = nd.label((t > 0) | (f > 0), np.ones((3, 3))); tam = nd.sum(rot > 0, rot, range(n + 1)); farelo = (rot > 0) & (tam[rot] < 20); t[farelo] = 0; f[farelo] = 0
            if curto and v in ('NO', 'N') and 'N' not in r.get('comprido', []): y = np.arange(H)[:, None] - AY; t[(t > 4) & (y > 3) & ~nd.binary_erosion(t > 0, iterations=2)] = 2
        for onde, x, y, linhas in r.get('pinta', []):
            if onde != v: continue
            for j, l in enumerate(linhas):
                for i, ch in enumerate(l):
                    if ch != '.': t[AY + y + j, AX + x + i] = int(ch, 16)
        frente.append(t); tras.append(f)
    return np.vstack([np.hstack(frente), np.hstack(tras)])


def gravar_fonte(id, t):
    FONTE.mkdir(exist_ok=True); im = Image.fromarray(t, 'P'); im.putpalette([*PALETA.ravel()]); im.save(FONTE / f'{id}.png', transparency=0)


def ler_fonte(id):
    s = np.asarray(Image.open(FONTE / f'{id}.png').convert('RGBA')).astype(int); t = np.abs(s[..., None, :3] - PALETA[1:].astype(int)).sum(-1).argmin(-1) + 1
    t[s[..., 3] < 128] = 0; return [[t[l * H:(l + 1) * H, c * W:(c + 1) * W] for c in range(t.shape[1] // W)] for l in (0, 1)]


def sombra(t, cab):
    """O cabelo escurece a pele logo abaixo dele."""
    m = t > 0; perto = np.roll(m, 1, 0) | np.roll(m, 2, 0) | np.roll(np.roll(m, 1, 0), 1, 1); return perto & ~m & np.isin(cab, list('3456'))


def oito(l):  # 5 vistas viram 8; quem desenhar as 8 à mão, na ordem S SO O NO N NE L SE, usa as 8
    e = lambda q: np.roll(q[:, ::-1], 1, 1); return l if len(l) == 8 else [*l, e(l[3]), e(l[2]), e(l[1])]


def ver(ids, para, z=4, n=8):
    k = int(z); y0, y1 = 0, 104; g = Image.new('RGB', (W * k * n, (y1 - y0) * k * len(ids)), '#96b46e')
    for j, id in enumerate(ids):
        fr, tr = map(oito, ler_fonte(id))
        for i, c in enumerate(cabecas()[:n]):
            q = np.zeros((H, W, 4), np.uint8)
            for t in (tr[i], None, fr[i]):
                if t is None: p = pintura(c); so = sombra(fr[i], c); p[so, :3] = p[so, :3] * SOMBRA; q[p[..., 3] > 0] = p[p[..., 3] > 0]
                else: q[t > 0] = np.dstack([PALETA[t], np.full(t.shape, 255, np.uint8)])[t > 0]
            f = Image.fromarray(q[y0:y1]).resize((W * k, (y1 - y0) * k), 0); g.paste(f, (i * W * k, j * (y1 - y0) * k), f)
    g.save(para)


def montar(ids):
    # Um arquivo por cabelo: 8 direções lado a lado; vermelho = índice da frente x 16, verde = índice da parte de trás x 16, azul = sombra do cabelo no rosto.
    for id in ids:
        fr, tr = (np.hstack(oito(l)) for l in ler_fonte(id)); p = CORPO / f'folhas/cabelo-{id}.webp'
        so = np.hstack([sombra(a, b) for a, b in zip(np.hsplit(fr, 8), cabecas())])
        Image.fromarray(np.dstack([fr * 16, tr * 16, so * 255]).astype(np.uint8)).save(p, lossless=True, quality=100, method=6); print(id, p.stat().st_size, 'bytes')
    cab = [dict(id=i, nome=r['nome'], sexo=r['sexo']) for i, r in RECEITAS.items() if (CORPO / f'folhas/cabelo-{i}.webp').exists()]
    linhas = lambda l: ''.join('  ' + json.dumps(x, ensure_ascii=False) + ',\n' for x in l)
    (CORPO / 'aparencia.js').write_text(f'''// Escrito por ferramentas/cabelos/cabelos.py montar. Não edite: mude receitas/ ou cores.json.
export const CABELOS = [ // sexo: 'm' ou 'f'
{linhas(cab)}];
export const CORES = [ // amostra: cor do botão; tons: do contorno à luz
{linhas(CORES)}];
export const SOMBRA = {json.dumps(list(SOMBRA))}; // sombra do cabelo na pele
export const ENFEITES = {json.dumps(['#%02x%02x%02x' % c for c in FIXAS])}; // elástico, conta e laço: não mudam com a cor do cabelo
export const PADRAO = {{ m: 'aventureiro', f: 'rabo-ondulado', cor: 'castanho' }};
export const CABECA = {{ largura: {W}, altura: {H}, x: {AX}, y: {AY} }}; // quadro de cada direção no arquivo do cabelo e a âncora dentro dele
''')


if __name__ == '__main__':
    cmd, *a = sys.argv[1:]; op = dict(x[2:].partition('=')[::2] for x in a if x.startswith('--')); ids = [x for x in a if not x.startswith('--')] or list(RECEITAS)
    if cmd == 'recortar' and 'de-novo' in op and not any(not x.startswith('--') for x in a): sys.exit('Diga quais cabelos: --de-novo apaga acerto feito na fonte, inclusive de outra pessoa.')
    if cmd == 'recortar':
        for id in ids:
            if (FONTE / f'{id}.png').exists() and 'de-novo' not in op: print(id, 'já tem fonte; use --de-novo para refazer'); continue
            gravar_fonte(id, recortar(id))
    elif cmd == 'montar': montar(ids)
    elif cmd == 'ver': ver(ids, op.get('para', '/tmp/cabelos.png'), op.get('zoom', 4), int(op.get('vistas', 8)))
