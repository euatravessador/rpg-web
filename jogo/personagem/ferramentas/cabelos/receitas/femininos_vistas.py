"""Recorte dos cabelos femininos, com as diagonais e os enfeites que o `recortar` comum não faz. Rode em ferramentas/cabelos/:
  python3 receitas/femininos_vistas.py <id>...   arte -> fonte/<id>.png, com 8 vistas (S SO O NO N NE L SE); refaz a fonte pronta

Usa a leitura e o acabamento de cabelos.py e os mesmos campos de receita, com estas diferenças:
diagonais  duas vistas da arte, entortadas para o ângulo, unidas numa costura que segue os riscos do cabelo
solto      vistas em que o cabelo passa pela frente do pescoço (trança e rabo compridos em penteado preso)
pecas      (vista, contorno, destinos): destinos podem citar as 8 vistas; NE, L e SE são medidos no espelho (como NO, O e SO) e, se faltarem, são o espelho de NO, O e SO. `None` como destino só tira a peça
           destino = (x do meio, dy, largura, camada) e, se quiser, True no fim para espelhar a peça
enfeite    (vista, x0, y0, x1, y1, 'claro' ou 'laco'): ali o que não é marrom de cabelo ganha cor que não muda; 'claro!' e 'laco!' valem para a caixa toda
orelha     linhas de cima da orelha que somem debaixo da mecha (nas diagonais, some toda): 0 (padrão) = inteira à mostra; None = coberta
franja     True = a franja cobre a testa de lado: não há pele nem sobrancelha a limpar
camadas    'tras' atrás do corpo, 'frente' por cima de tudo, 'meio' na frente do corpo e atrás da cabeça e do cabelo
costas     'espelha' vira a vista de costas da arte (trança que a arte pôs em lados diferentes)
baixo      largura do cabelo comprido visto de costas na diagonal: (borda esquerda, meio, borda direita)
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
import cabelos as K
from cabelos import W, H, AX, AY, ESCALA, LUZ
k = 4; OITO = ['S', 'SO', 'O', 'NO', 'N', 'NE', 'L', 'SE']; PAR = {'NE': 'NO', 'L': 'O', 'SE': 'SO', 'S': 'S', 'N': 'N'}
XS = (np.arange(W * k) + .5) / k - AX - .5; YS = (np.arange(H * k) + .5) / k - AY - .5
vira = lambda a: np.roll(a[:, ::-1], k, 1)                                 # espelho em alta, com a âncora no lugar
vira1 = lambda a: np.roll(a[:, ::-1], 1, 1)
# de onde sai cada ponto: x na arte -> x na diagonal, na altura do rosto
S_SO = [(-22, -19), (-15, -14.8), (-7, -11), (0, -6), (7, .5), (12, 5), (20, 13)]
O_SO = [(-20, -8), (-11, 0), (-4, 5), (2.5, 9.5), (16, 16.5), (24, 23)]
N_NO = [(-22, -20), (-16, -14.5), (0, 3.5), (8, 10.5), (16, 15.8), (24, 23)]
O_NO = [(-22, -21), (-15, -16.5), (-8, -13), (2.5, -7.5), (16, 3), (24, 9)]


def raio(m):
    """Curva do alto da cabeça: meio e meia largura de cada linha, só acima da testa. Sem isto a diagonal fica com o alto chato."""
    n = H * k; e, d = np.full(n, np.nan), np.full(n, np.nan)
    for y in np.flatnonzero(m.any(1)): i = np.flatnonzero(m[y]); e[y], d[y] = XS[i[0]], XS[i[-1]]
    ref = (YS > -13) & (YS < -9); E, D = np.nanmedian(e[ref]), np.nanmedian(d[ref]); r = np.ones(n); c = np.zeros(n); meio = (E + D) / 2; larg = (D - E) / 2
    y0 = np.flatnonzero(~np.isnan(e))[0]
    for y in range(n):
        if YS[y] > -11: break
        q = max(y, y0); r[y], c[y] = np.clip((d[q] - e[q]) / 2 / larg, .12, 1), (d[q] + e[q]) / 2 - meio
    r = nd.gaussian_filter1d(r, 2); return r, nd.gaussian_filter1d(c, 5)


def entorta(v, mapa, rd, baixo=None):
    l, m, e = v; r, c = raio(m); de, para = map(np.array, zip(*mapa)); X = np.empty((H * k, W * k)); xs = XS
    for y in range(H * k):
        p = para
        if baixo is not None: t = np.clip((YS[y] - 2) / 14, 0, 1); t = t * t * (3 - 2 * t); p = para * (1 - t) + np.interp(de, *zip(*baixo)) * t
        X[y] = np.interp((xs - .6 * (1 - rd[y])) / rd[y], p, de, left=-99, right=99) * r[y] + c[y]
    i = np.round((X + AX + .5) * k - .5).astype(int); ok = (i >= 0) & (i < W * k); i = i.clip(0, W * k - 1); y = np.arange(H * k)[:, None]
    return l[y, i], m[y, i] & ok, np.where(ok, e[y, i], 0)


def costura(a, b, x0, x1):
    """Une a (à esquerda) e b (à direita) pelo caminho, de cima a baixo, em que os dois desenhos mais se parecem."""
    i0, i1 = np.searchsorted(XS, [x0, x1]); f = lambda v: nd.gaussian_filter(np.where(v[1], v[0], 0.), 1.5)
    A, B = f(a)[:, i0:i1], f(b)[:, i0:i1]; q = np.abs(A - B) + .25 * np.minimum(A, B) + 60 * (a[1] ^ b[1])[:, i0:i1]; q = q + 3 * np.abs(np.linspace(-1, 1, i1 - i0)); ac = q.copy(); de = np.zeros(q.shape, int); n = q.shape[1]
    for y in range(1, len(q)):
        op = np.stack([np.r_[np.inf, ac[y - 1, :-1]], ac[y - 1] - .5, np.r_[ac[y - 1, 1:], np.inf]]); j = op.argmin(0); de[y] = j - 1; ac[y] += op[j, np.arange(n)]
    x = int(ac[-1].argmin()); dir = np.zeros((H * k, W * k), bool)
    for y in range(len(q) - 1, -1, -1): dir[y, i0 + x:] = True; x += de[y, x]
    return tuple(np.where(dir, q, p) for p, q in zip(a, b))


def pontos(v):
    """Alta -> pontos da folha, com o enfeite nas cores que não mudam."""
    l, m, e = v; t = K.reduzir(np.where(e > 0, 100, l), m); s = l.reshape(H, k, W, k).mean((1, 3))
    for c, base, cortes in ((1, 10, (100, 160)), (2, 13, (62, 98))):
        q = ((e == c).reshape(H, k, W, k).mean((1, 3)) >= .5) & (t > 0); t[q] = base + np.digitize(s[q], cortes)
    return t


def fundo(t, linha):
    """De frente, por trás do pescoço, o cabelo comprido continua, no escuro, até perto da ponta mais curta."""
    f = np.zeros_like(t); x = np.arange(W) - AX; lados = [np.flatnonzero((t[:, q] > 0).any(1))[-1] for q in (x < -8, x > 8)]; fim = min(lados) - 4 - (x * 5) % 7
    for y in range(AY + linha, min(lados)):
        i = np.flatnonzero(t[y])
        if len(i): z = (x > x[i[0]] + 1) & (x < x[i[-1]] - 1) & (y < fim); f[y, z] = np.where((x[z] + y // 5) % 4 < 1, 1, 2)
    return f


def aparar(t, f):
    """Tira fiapo de um ponto só nas pontas de baixo e pedaço solto, e tapa furinho."""
    baixo = np.arange(H)[:, None] > AY + 14
    for q in (t, f):
        for _ in range(3):
            m = q > 0; viz = nd.convolve(m.astype(int), [[1, 1, 1], [1, 0, 1], [1, 1, 1]]); lados = np.roll(m, 1, 1) | np.roll(m, -1, 1); q[m & baixo & ((viz <= 2) | ~lados)] = 0
    m = (t > 0) | (f > 0); rot, n = nd.label(m); tam = nd.sum(m, rot, range(1, n + 1)); fora = np.isin(rot, 1 + np.flatnonzero(tam < 40)); t[fora] = 0; f[fora] = 0
    rot, n = nd.label(t > 0); tam = nd.sum(t > 0, rot, range(1, n + 1)); t[np.isin(rot, 1 + np.flatnonzero(tam < 9))] = 0
    rot, n = nd.label(t == 0); tam = nd.sum(t == 0, rot, range(1, n + 1))   # furinho de pele no meio do cabelo
    for i in np.flatnonzero(tam < 4) + 1: q = rot == i; t[q] = max(2, int(np.median(t[nd.binary_dilation(q) & ~q])))
    return t, f


def orelha(t, vista, some):
    """Orelha à mostra na arte aparece inteira, menos as `some` linhas de cima, que ficam debaixo da mecha; None = o cabelo cobre tudo."""
    q = t.copy()
    for c, ox, oy in K.CARIMBOS[vista][1]:
        if 'c' in ''.join(c): continue                                    # olho
        so = np.zeros_like(t, bool); so[AY + oy:AY + oy + len(c), AX + ox:AX + ox + len(c[0])] = [[ch != '.' for ch in l] for l in c]
        if some is None or (some and vista != 'O'): q[so & (t == 0)] = 3; continue  # orelha pela metade só fica clara de lado
        q[so & (t < 10)] = 0; cima = so.copy(); cima[AY + oy + some:] = False; q[cima] = np.where(t[cima] > 0, t[cima], 3)
        if some: borda = so.copy(); borda[:AY + oy + some - 1] = borda[AY + oy + some:] = False; q[borda] = 1
    return q


def ler(r):
    curto = r['tras'] is None; orig = K.do_catalogo(*r['arte'])
    for v, q in r.get('vistas', {}).items(): orig[v] = K.do_catalogo(*q)[v]
    alta = {}
    for v, (a, ox, oy, s) in orig.items():
        dx, dy = r.get('ajuste', {}).get(v, (0, 0)); ox -= dx / s; oy -= dy / s; a = np.pad(a[:-3], ((0, round(7 / s)), (0, 0), (0, 0)), 'symmetric'); orig[v] = (a, ox, oy, s); a = a.copy(); f = a.astype(float); e = np.zeros(a.shape[:2])
        yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; X, Y = (xx - ox) * s, (yy - oy) * s; luz = f @ LUZ; R, G, B = (f[..., i] for i in range(3)); dentro = np.zeros(e.shape, bool)
        for onde, x0, y0, x1, y1, tipo in r.get('enfeite', []):
            if onde != v: continue
            cx = (X >= x0) & (X < x1) & (Y >= y0) & (Y < y1); claro = tipo.startswith('claro')
            q = cx & (luz > 40) if tipo[-1] == '!' else cx & ((R > 170) & (B > 118) & (G > 140) if claro else ((R / (G + 1) > 2.3) & (R > 80) | (R / (G + 1) > 1.95) & (R > 165)))
            q = nd.binary_closing(q, iterations=2) & cx if tipo[-1] != '!' else q; e[q] = 1 if claro else 2; dentro |= q
        a[dentro] = (150, 90, 60)                                          # a separação trata o enfeite como cabelo
        guarda = K.PESCOCO[v]; K.PESCOCO[v] = (0, 99, 0, 99) if v in r.get('solto', '') or v == 'O' else guarda
        m = K.separar(a, v, ox, oy, s, curto and v not in r.get('solto', ''), v in r.get('mecha', [])); K.PESCOCO[v] = guarda
        if v == 'O':                                                       # a costeleta desce em ponta por cima do pescoço; pele de testa, orelha e nuca sai
            cx = lambda x0, y0, x1, y1: (X >= x0) & (X < x1) & (Y >= y0) & (Y < y1)
            pele = nd.binary_opening((R > 218) & (G > 152) & (B > 108), iterations=1) & (cx(-7, 0, 8, 20) | cx(-17, -13, -9, 1 - 99 * r.get('franja', False)))
            rot, n = nd.label(pele); pele = np.isin(rot, 1 + np.flatnonzero(nd.sum(pele, rot, range(1, n + 1)) * s * s > 3))
            pele = nd.binary_closing(pele, iterations=2); sobra = nd.binary_dilation(pele, iterations=3) & (R > 175) & (G > 108) & (B > 80) & (Y > 9); m &= ~(pele | sobra)
            if not r.get('franja'): m &= ~cx(-14, -7, -9.5, -1.5)            # sobrancelha
            if 'O' not in r.get('solto', ''): m &= ~cx(-9, 17, 5, 60)
            l_ear = nd.binary_dilation(pele, iterations=2) & cx(-3, 0, 8, 12)
            bico = nd.binary_dilation((R > 212) & (G > 140) & (B > 100) & cx(-17, -17, -9, -10), iterations=2)
            i = nd.distance_transform_edt(bico, return_distances=False, return_indices=True); m |= bico & ~pele; orig[v] = (orig[v][0][i[0], i[1]], ox, oy, s)  # bico de testa entre as mechas vira cabelo
        elif v == 'S': m &= ~((np.abs(X) < 10) & (Y > 0) & (Y < 13))      # rosto livre
        if any(q[0] == v and q[-1] == 'claro' for q in r.get('enfeite', [])): m |= nd.binary_closing(m | dentro, iterations=4) & (Y > 5) & (luz > 12) & (Y < 34)  # contorno das contas
        if v in r.get('solto', ''):                                         # o contorno escuro da trança é quase da cor do lenço
            escuro = (luz < 85) & (luz > 28) & (R > B + 14) & (Y > 9); m |= nd.binary_dilation(m, iterations=3) & escuro; m = K.grandes(m, .03)
        elif v == 'S' and not curto: m &= (Y < 18) | (np.abs(X) > np.where(Y > 21, 16, 13))  # peito, gola e manga
        m = K.pontas(m | dentro, s) if v not in r.get('inteiro', '') else m | dentro
        if curto and v not in r.get('solto', ''): m &= Y < 21               # daqui para baixo é ombro
        if v == 'O' and r.get('orelha', 0) != 0:                           # onde a arte mostra um pedaço de orelha, primeiro se completa o cabelo
            i = nd.distance_transform_edt(~m | l_ear, return_distances=False, return_indices=True); orig[v] = (np.where(l_ear[..., None], orig[v][0][i[0], i[1]], orig[v][0]), ox, oy, s); m |= l_ear
        l, m2 = K.plano(orig[v][0], m, ox, oy, s); i = K.plano(np.repeat(e[..., None], 3, 2), m, ox, oy, s)[0]; alta[v] = (l, m2, np.round(i))
    if r.get('costas') == 'espelha': alta['N'] = tuple(vira(q) for q in alta['N'])
    return alta


def recortar(r):
    curto = r['tras'] is None; alta = ler(r); cab = dict(zip(OITO, K.cabecas())); fr, tr = {}, {}
    def tirar(d, vs):
        for v, x0, y0, x1, y1 in r.get('tira', []):
            if v in vs and v in d: d[v][1][(AY + y0) * k:(AY + y1) * k, (AX + x0) * k:(AX + x1) * k] = False
    tirar(alta, 'SON'); nua = dict(alta); soltas, furos = [], {}
    for de, contorno, destinos in r.get('pecas', []):
        buraco = furos.setdefault(de, np.zeros((H * k, W * k), bool)); l, m, e = alta[de]; im = Image.new('1', m.shape[::-1]); ImageDraw.Draw(im).polygon([((AX + .5 + x) * k, (AY + .5 + y) * k) for x, y in contorno], 1); so = m & np.asarray(im)
        nua[de] = (nua[de][0], nua[de][1] & ~so, nua[de][2]); buraco |= so; i = np.flatnonzero(so.any(0))
        if destinos: soltas.append(((l, so, e), (i[0] + i[-1]) / 2 / k - AX, destinos, de))
    for de, buraco in furos.items():                                       # debaixo da peça, no crânio, continua o cabelo de perto
        l, m, e = nua[de]; cr = np.repeat(np.repeat(cab[de] != '.', k, 0), k, 1); cr = nd.binary_dilation(cr, iterations=2 * k) & (YS[:, None] < 13)
        i = nd.distance_transform_edt(~m, sampling=(1, 2.5), return_distances=False, return_indices=True); q = buraco & cr & ~m; nua[de] = (np.where(q, l[i[0], i[1]], l), m | q, np.where(q, 0, e))
    lisa = {}
    for lado in (0, 1):
        g = (lambda v: tuple(vira(q) for q in v)) if lado else (lambda v: v); s, o, n = g(nua['S']), nua['O'], g(nua['N'])
        rs, rn = raio(s[1])[0], raio(n[1])[0]
        so = costura(entorta(s, S_SO, rs), entorta(o, O_SO, rs), *r.get('costura_so', (-1, 8)))
        b = r.get('baixo', None if curto else (-9, 6, 20)); b = b and [(-21, b[0]), (0, b[1]), (21, b[2])]
        no = costura(entorta(o, O_NO, rn), entorta(n, N_NO, rn, b), *r.get('costura_no', (-9, -1)))
        longe = None
        if not curto or r.get('mecha_longe'):  # a mecha da frente do lado de longe desce por trás do rosto
            q = entorta(s, S_SO, rs); corta = (YS[:, None] > -6) & (XS[None] < -5); q = (q[0], q[1] & corta, q[2])
            anda = np.round(np.clip((YS - 5) / 12, 0, 1) * 4 * k).astype(int); longe = tuple(np.stack([np.roll(l, a) for l, a in zip(p, anda)]) for p in q)  # e encosta no ombro
            for p in (so,): p[1][(YS[:, None] > 9) & (XS[None] < 6)] = False
        else: so[1][(YS[:, None] > 12) & (XS[None] < 8)] = False
        a, c = ('SE', 'NE') if lado else ('SO', 'NO'); lisa[a], lisa[c] = so, no
        lisa['longe' + a] = longe
    lisa.update(S=alta['S'], N=alta['N'], O=alta['O'], L=alta['O'])
    if r.get('lado_nu'): lisa['L'] = nua['O']                            # penteado de um lado só: do outro não se vê
    tirar({v: q for v, q in lisa.items() if v in ('SO', 'NO', 'SE', 'NE')}, ('SO', 'NO', 'SE', 'NE'))
    for v in OITO:
        base = PAR.get(v, v); esp = v in ('NE', 'L', 'SE'); c = cab[base]; t = K.tampar(pontos(lisa[v]), base, c, not curto)
        if base in ('SO', 'O', 'NO'): t = orelha(t, base, r.get('orelha', 0))
        elif curto: t = K.orelha_livre(t, base, c)
        f = np.zeros_like(t)
        if base == 'S' and not curto: f = fundo(t, r['tras'])
        if base == 'SO':
            q = lisa['longe' + v]
            if q is not None: f = pontos(q); f = np.where((f > 3) & (f < 10), f - 1, f)
            if not curto and (t[AY + 24:] > 0).any():
                x = np.arange(W) - AX; ys = np.flatnonzero((t[:, AX + 6:] > 0).any(1)); fim = ys[-1] - 4 - (x * 5) % 7
                for y in range(AY + 8, ys[-1]):
                    i = np.flatnonzero(t[y, AX + 6:])
                    if len(i): z = (x > (-12 if y < AY + 20 else -8)) & (x < i[0] + 9) & (f[y] == 0) & (y < fim); f[y, z] = np.where((x[z] + y // 5) % 4 < 1, 1, 2)
        for (l, m, e), meio, destinos, de in soltas:
            if v in destinos: d = destinos[v]
            elif esp and base in destinos and not r.get('lado_nu'): d = destinos[base]
            else: continue
            if d is None: continue
            for d in (d if isinstance(d, list) else [d]):
                x, dy, larg, camada, *esp2 = d; X = np.round((XS - x) / larg * k * (-1 if esp2 else 1) + (meio + AX + .5) * k).astype(int); Y = np.arange(H * k) - round(dy * k); ok = (X >= 0) & (X < W * k) & ((Y >= 0) & (Y < H * k))[:, None]
                g = np.ix_(Y.clip(0, H * k - 1), X.clip(0, W * k - 1)); q = pontos((l[g], m[g] & ok, e[g])); alvo = f if camada == 'tras' else t
                if camada == 'frente':
                    so = q > 0; um = nd.binary_dilation(so); dois = nd.binary_dilation(um); t[um & (t > 0)] = 1; sob = dois & ~um & (t > 0) & (t < 10); t[sob] = np.maximum(t[sob].astype(int) - 2, 2)
                if camada == 'meio': q[(t > 0) | (c != '.')] = 0
                alvo[q > 0] = q[q > 0]
        for onde, x, y, linhas in r.get('pinta', []):
            if onde != v: continue
            for j, l in enumerate(linhas):
                for i, ch in enumerate(l):
                    if ch != '.': t[AY + y + j, AX + x + i] = int(ch, 16)
        t, f = aparar(t, f); fr[v], tr[v] = (vira1(t), vira1(f)) if esp else (t, f)
    return np.vstack([np.hstack([d[v] for v in OITO]) for d in (fr, tr)])


if __name__ == '__main__':
    for id in sys.argv[1:]: K.gravar_fonte(id, recortar(K.RECEITAS[id])); print(id)
