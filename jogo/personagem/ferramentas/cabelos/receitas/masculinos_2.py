"""Catálogo cabelos-masculinos-2.png."""
from .masculinos_1 import TESTA, COSTAS, ROSTO, LIVRE, OLHO, LONGE
M2 = 'cabelos-masculinos-2.png'
def h(nome, lin, col, tras=None, giro={}, **k): return dict(nome=nome, sexo='m', arte=(M2, lin, col), tras=tras, giro=giro, **k)
TRANCA = lambda s, y=7: [(s * 8, y), (s * 8, 40), (s * 22, 40), (s * 22, y)]
R = {
    'crespo-longo': h('Crespo Longo', 0, 0, 2, COSTAS, mecha=['O'], limpa=['O'], orelha=['O'], tira=[*OLHO, ('O', -9, 9, 3, 17)]),
    'afro-volumoso': h('Afro Volumoso', 0, 1, giro=COSTAS, orelha=['S', 'SO', 'O'], tira=[TESTA[0], TESTA[-1]]),
    'rastafari-solto': h('Rastafári (Solto)', 0, 2, 2, COSTAS, mecha=['O'], limpa=['O'], tira=[('S', 4, 23, 12, 40)]),
    'rabo-de-cavalo': h('Rabo de Cavalo', 0, 3, giro=COSTAS, comprido=['N'], **ROSTO, tira=[*LONGE, *OLHO, ('N', -20, 12, -3, 40), ('N', -20, 15, -1, 40), ('N', 5, 14, 20, 40)],
        pecas=[('O', [(11, -34), (12, -22), (14, -17), (17, -12), (17, 10), (32, 10), (32, -34)], {'SO': (17, 0, .95, 'tras')})]),
    'coque-alto': h('Coque Alto (Despojado)', 1, 0, giro=dict(NO='N', alto=(6, 7)), limpa=['O'], orelha=['O', 'NO', 'N'], tira=[*OLHO, ('SO', 18, -13, 30, -3)]),
    'topete-alto': h('Topete Alto', 1, 1, **{**LIVRE, 'tira': TESTA + [('SO', 17, -10, 30, 0)]}),
    'liso-dividido': h('Liso Dividido (Centro)', 1, 2, giro=COSTAS, limpa=['O'], tira=[*OLHO, ('O', -14, -7, -9, 0)]),
    'franja-curta': h('Franja Curta (Reta)', 1, 3, limpa=['S', 'O'], orelha=LIVRE['orelha'], tira=[*TESTA[1:3], ('S', -11, -5, 12, 9)]),
    'franja-desfiada': h('Franja Desfiada', 2, 0, **ROSTO, tira=[*LONGE, *OLHO, ('S', 1, -1, 11, 9)]),
    'ondulado-baguncado': h('Ondulado Bagunçado', 2, 1, limpa=['S', 'O'], orelha=['O', 'NO'], tira=OLHO),
    'curto-texturizado': h('Curto Texturizado', 2, 2, **LIVRE),
    'espetado-anime': h('Espetado (Anime)', 2, 3, limpa=['S', 'O'], orelha=LIVRE['orelha'], tira=[*TESTA[1:3], ('S', 3, -5, 12, 9), *OLHO, ('O', -14, -7, -9, 0)]),
    'cabeludo-selvagem': h('Cabeludo Selvagem', 3, 0, 2, COSTAS, mecha=['O'], limpa=['O'], orelha=['O'], tira=[*OLHO, ('N', -30, 23, 30, 40), ('O', -9, 9, 3, 17)]),
    'semi-preso': h('Semi-Preso (Bagunçado)', 3, 1, 2, dict(NO='N', alto=(5, 0)), mecha=['O'], limpa=['O'], orelha=['O'], tira=[*OLHO, ('N', -30, 19, -9, 40), ('N', -9, 21, -4, 40), ('N', -30, 23, 30, 40), ('N', 5, 21, 30, 40), ('O', -9, 9, 3, 17)]),
    # A arte mostra a trança num ombro de frente e no outro de costas. Vale o da frente: as costas são viradas.
    'tranca-lateral-m': h('Trança Lateral', 3, 2, giro=COSTAS, vira=['N'], comprido=['N'], **ROSTO, tira=[*LONGE, *OLHO, ('O', 4, 11, 22, 40), *(('N', x0, y0, x1, y1) for y0, y1, a, b in ((12, 17, -3, 7), (17, 22, 0, 10), (22, 27, 3, 12), (27, 60, 7, 13)) for x0, x1 in ((-25, a), (b, 25)))],
        pecas=[('S', TRANCA(1), {'SO': (9, 0, 1, 'frente'), 'O': (4, 0, 1, 'frente')})],
        outro=dict(pecas=[('S', TRANCA(-1, 13), {'SO': (-9, 0, .85, 'frente')}), ('S', TRANCA(-1), {})])),
    'undercut-desenhado': h('Undercut Desenhado', 3, 3, outro={}, **LIVRE),
}
