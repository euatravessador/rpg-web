"""Catálogo cabelos-masculinos-1.png."""
M1 = 'cabelos-masculinos-1.png'
def h(nome, lin, col, tras=None, giro={}, **k): return dict(nome=nome, sexo='m', arte=(M1, lin, col), tras=tras, giro=giro, **k)
TESTA = [('S', -11, -6, 12, 9), ('S', 11, -1, 20, 9), ('S', -20, -1, -11, 9), ('O', -20, -7, -5, 10)]  # rosto e orelhas livres: sai a sobrancelha
OLHO = [('O', -14, -5, -8, 9), ('O', -8, -3, -6, 9), ('O', -6, -1, -4, 9)]  # de lado, sob a franja: sobrancelha
ROSTO = dict(limpa=['S', 'O'], orelha=['S', 'SO', 'O', 'NO'])  # franja que chega aos olhos, orelha à mostra
LONGE = [('S', -17, 1, -11, 9)]  # orelha de longe, para não sobrar risco dela em SO
LIVRE = dict(tira=TESTA, orelha=['S', 'SO', 'O', 'NO', 'N'])
COSTAS = {'NO': 'N'}
R = {
    'curto-classico': h('Curto Clássico', 0, 0, **ROSTO, tira=OLHO + LONGE),
    'undercut-topete': h('Undercut / Topete', 0, 1, **LIVRE),
    'moicano': h('Moicano', 0, 2, **LIVRE),
    'raspado-militar': h('Raspado (Militar)', 0, 3, **LIVRE),
    'dreadlocks-preso': h('Dreadlocks (Preso)', 1, 0, giro=COSTAS, comprido=['N'], orelha=LIVRE['orelha'], tira=TESTA + [('N', -20, 12, -7, 40), ('N', 7, 12, 20, 40)],
        pecas=[('O', [(9, -34), (9, -24), (13, -17), (17, -13), (17, 6), (32, 6), (32, -34)], {'SO': (15, 1, .9, 'tras')})]),
    'trancas-raiz': h('Tranças Raiz (Cornrows)', 1, 1, **LIVRE),
    'trancas-soltas': h('Tranças (Soltas)', 1, 2, 2, COSTAS, mecha=['O'], limpa=['O'], orelha=['O'], tira=[*OLHO, ('N', 17, 14, 30, 40), ('O', 0, 19, 12, 30), ('O', -9, 9, 2, 17)]),
    'coque-samurai': h('Coque Samurai', 1, 3, giro=dict(NO='N', alto=(6, 7)), **LIVRE),
    'longo-ondulado': h('Longo Ondulado', 2, 0, 2, COSTAS, mecha=['O'], limpa=['O'], orelha=['O'], tira=[*OLHO, ('O', -13, -7, -9, 0), ('N', -30, 21, 30, 40), ('O', -9, 9, 3, 17)]),
    'longo-liso': h('Longo Liso', 2, 1, 2, COSTAS, mecha=['O'], limpa=['O'], tira=[*OLHO, ('O', -5, 4, 3, 12), ('O', -9, 9, 2, 17)]),
    'meio-coque': h('Preso Meio-Coque', 2, 2, 2, dict(NO='N', alto=(6, 7)), mecha=['O'], limpa=['S', 'O'], orelha=['O'], tira=[*OLHO, ('S', -10, -5, 11, 9), ('O', -9, 9, 2, 17)]),
    'cacheado-volumoso': h('Cacheado Volumoso', 2, 3, **ROSTO, tira=[*LONGE, *OLHO, ('O', -14, -7, -9, 0), ('S', -10, -4, -3, 9), ('S', 4, -4, 11, 9)]),
    'afro-curto': h('Espiral / Afro Curto', 3, 0, **LIVRE),
    'franja-longa': h('Franja Longa (Lateral)', 3, 1, 2, COSTAS, cobre=['S', 'O'], mecha=['O'], limpa=['S', 'O'], outro={}, tira=[('S', 4, -9, 12, 9), ('S', 3, -4, 13, 9), ('N', -30, 19, 30, 40), ('O', -9, 9, 2, 17)]),
    'assimetrico': h('Assimétrico', 3, 2, vistas={'O': (M1, 0, 1)}, cobre=['S'], limpa=['S'], orelha=['SO', 'O', 'NO', 'N'], tira=[('S', 1, -6, 20, 9), TESTA[-1]],
        outro=dict(vistas={'O': (M1, 3, 2)}, orelha=['O', 'NO', 'N'], tira=[('S', 1, -6, 20, 9), *OLHO], limpa=['S', 'O'])),
    'duplo-topete': h('Duplo Topete (Bagunçado)', 3, 3, **ROSTO, tira=[*LONGE, ('S', -10, -4, -3, 9), ('S', 4, -4, 11, 9), ('O', -20, -6, -5, 9)]),
}
