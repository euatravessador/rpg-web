"""Diagonais por deslize: em vez de costurar três vistas, uma vista só desliza sobre a cabeça, e a mecha continua inteira.
Liga-se na receita com giro={}. Campos:
  NO    'O' (padrão): o cabelo do lado desliza e a orelha fica à esquerda. 'N': desliza o das costas, melhor em cabelo comprido
  gira  com NO='N', quanto o meio das costas anda para a direita (padrão 8)
  alto  (em SO, em NO): quanto o coque ou o tufo do alto anda para a direita (padrão 0, 0)
  SO    altura em que o cabelo de trás da orelha, tirado do lado, aparece por baixo do da frente (padrão -9; 99 = nunca)
"""
import numpy as np
from scipy import ndimage as nd
from cabeca import W, H, AX, AY, cabecas
K = 4
CAB = dict(zip(['S', 'SO', 'O', 'NO', 'N'], [np.repeat(np.repeat(q != '.', K, 0), K, 1) for q in cabecas()[:5]]))
X = (np.arange(W * K) + .5) / K - AX - .5; Y = (np.arange(H * K) + .5) / K - AY - .5


def lisa(ys, v): return nd.gaussian_filter1d(nd.median_filter(np.interp(np.arange(H * K), ys, v), 6 * K), 2 * K)


def perfil(*ms):
    """Borda esquerda e direita de cada linha, lisas: o tufo passa por fora delas, sem entortar o resto."""
    m = np.any(ms, 0); ys = np.flatnonzero(m.any(1)); return [lisa(ys, [f(X[m[y]]) for y in ys]) for f in (np.min, np.max)]


def deslizar(fonte, curva, sobe=np.zeros(H * K)):
    """curva(y) -> (pontos na folha nova, pontos na fonte), crescentes; fora das pontas segue reto."""
    luz, m = fonte; L, M = np.zeros_like(luz), np.zeros_like(m)
    for y in range(H * K):
        a, b = (np.maximum.accumulate(np.array(q, float) + np.arange(len(q)) * 1e-3) for q in curva(y)); a = a + sobe[y]
        x = np.where(X < a[0], b[0] + X - a[0], np.where(X > a[-1], b[-1] + X - a[-1], np.interp(X, a, b)))
        i = np.round((x + AX + .5) * K - .5).astype(int).clip(0, W * K - 1); L[y], M[y] = luz[y, i], m[y, i]
    return L, M


def maior(m): rot, n = nd.label(m); return rot == 1 + np.argmax(nd.sum(m, rot, range(1, n + 1)))


def girar(vista, alta, curto, op):
    S, O, N = alta['S'], alta['O'], alta['N']; baixo = np.clip((Y + 14) / 10, 0, 1)  # 0 no alto da cabeça, 1 da testa para baixo
    sobe = np.clip(((-21 if vista == 'SO' else -17) - Y) / 5, 0, 1) * op.get('alto', (0, 0))[vista == 'NO']; cranio = Y > -22
    if vista == 'SO':
        e, d = perfil(S[1], CAB['S']); eo, do = perfil(O[1], CAB['O']); rs, ro = perfil(CAB['SO'])[1], perfil(CAB['O'])[1]
        def curva(y):  # rosto: a borda esquerda, o meio e a orelha de S vão para o lugar deles em SO
            w = baixo[y]; meio = (e[y] + d[y]) / 2; f = min(1, (d[y] - e[y]) / 28); a = np.array([e[y] + 1, meio - 5.5 * f, max(rs[y], d[y]) if cranio[y] else d[y]]); b = np.array([e[y], meio, d[y]])
            if w == 0: return a, b
            c = np.array([-13.1, -5.5, 7.2]); g = np.array([-11.6, 0, 11.6]); return [*((1 - w) * a[:2] + w * c[:2]), (1 - w) * (a[1] + a[2]) / 2 + w * c[2], max(a[2], 7.5)], [*((1 - w) * b[:2] + w * g[:2]), (1 - w) * (b[1] + b[2]) / 2 + w * g[2], max(b[2], 11.9)]
        L, M = deslizar(S, curva, sobe); k4 = np.searchsorted(Y, 4); fim = rs[np.minimum(np.arange(H * K), k4)] + .7 * np.maximum(do - ro[np.minimum(np.arange(H * K), k4)], 0) if not curto else rs + .8 * np.maximum(do - ro, 0)                 # atrás: a cabeça mais a grossura do cabelo
        Lo, Mo = deslizar(O, lambda y: ([4, 7, max(fim[y], 8)], [-4, 0, max(do[y], 1)]))
        ponha = ~M & Mo & (Y[:, None] > op.get('SO', -9)) & (X > 5)
        if curto: ponha &= X < fim[:, None] + 1
        L[ponha] = Lo[ponha]; M = M | ponha; return L, maior(M) if curto else M
    if op.get('NO', 'O') == 'N':
        e, d = perfil(N[1], CAB['N']); g = op.get('gira', 8); meio = (e + d) / 2; f = np.minimum(1, (d - e) / 28)
        return deslizar(N, lambda y: ([e[y], meio[y] + g * f[y], d[y] + 1], [e[y], meio[y], d[y]]), sobe)
    e, d = perfil(O[1], CAB['O']); en, dn = perfil(N[1], CAB['N']); el = np.where(cranio, np.minimum(en, perfil(CAB['NO'])[0]), en)
    ys = np.flatnonzero(O[1][:, :(AX + 6) * K].any(1) & (Y < -3)); c = (AX + 4) * K          # testa: daqui para trás é tudo cabelo
    raiz = lisa(ys, [X[np.flatnonzero(~O[1][y, :c])[-1] + 1] if not O[1][y, :c].all() else X[0] for y in ys]) if len(ys) else np.full(H * K, -99.)
    def curva(y):
        w = baixo[y]; larg = d[y] - el[y]; ori = w * 2 + (1 - w) * (e[y] + .55 * (d[y] - e[y])); des = w * -8 + (1 - w) * (el[y] + .27 * larg); esq = ori - (des - el[y]) * .8
        if -21 < Y[y] < -3: esq = min(max(esq, raiz[y] + 1), ori - 1)
        return [el[y], des, max(d[y], des + 3)], [esq, ori, max(d[y], ori + 2)]
    L, M = deslizar(O, curva); M = maior(M & ~((X < -4) & ~N[1] & (X[None] < en[:, None] + 3)))
    if curto:  # nuca: até onde há cabelo nas costas, há aqui também
        falta = CAB['NO'] & ~M & (X > -5) & (Y[:, None] > 3) & (Y[:, None] < Y[N[1].any(1)].max()); L[falta] = 58; M = M | falta
        falta = CAB['NO'] & ~M & (Y[:, None] < -2); L[falta] = 66; M = M | falta  # testa e têmpora ficam do outro lado
    return L, M
