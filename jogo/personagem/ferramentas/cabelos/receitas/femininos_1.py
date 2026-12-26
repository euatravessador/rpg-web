"""Catálogo cabelos-femininos-1.png. Recorte com `python3 receitas/femininos_vistas.py <id>`, não com `cabelos.py recortar`."""
F1 = 'cabelos-femininos-1.png'
def h(nome, lin, col, tras=None, **k): return dict(nome=nome, sexo='f', arte=(F1, lin, col), tras=tras, **k)
def espelha(c): return [(-x, y) for x, y in c]
RABO_S, RABO_N, RABO_O = [(8, -30), (28, -30), (28, 20), (15, 20), (15, 0), (14, -14), (8, -20)], [(6, -28), (24, -28), (24, 22), (12, 22), (10, 0), (11, -10), (8, -19)], [(6, -28), (6, -20), (10, -14), (12, 0), (13, 12), (17, 24), (24, 24), (26, -28)]
R = {
    'longo-em-camadas': h('Longo em Camadas', 0, 0, 2, orelha=3),
    'ondulado-com-franja': h('Ondulado com Franja', 0, 1, 2, orelha=3, franja=True),
    'coque-alto-despojado': h('Coque Alto Despojado', 0, 2, pecas=[
        ('O', [(3, -30), (3, -21), (8, -16), (11, -10), (18, -9), (25, -12), (26, -30)], {'SO': (10.5, -2, .95, 'tras')}),
        ('N', [(-14, -36), (-14, -20), (-8, -13), (0, -11), (8, -13), (14, -20), (14, -36)], {'NO': (8, 1, .95, 'frente')}),
        ('S', [(-12, -36), (-12, -22), (-6, -23), (6, -23), (16, -20), (16, -36)], None)]),
    'tranca-coroa': h('Trança Coroa', 0, 3),
    'meio-coque-f': h('Meio-Coque (Half Bun)', 1, 0, 2, pecas=[
        ('O', [(4, -30), (4, -20), (9, -18), (13, -11), (19, -11), (23, -16), (23, -30)], {'SO': (9.5, -1, .95, 'tras')}),
        ('N', [(-11, -36), (-11, -20), (-6, -15), (6, -15), (11, -20), (11, -36)], {'NO': (8, 1, 1, 'frente')}),
        ('S', [(-9, -36), (-9, -24), (11, -24), (11, -36)], None)]),
    'box-braids-f': h('Box Braids', 1, 1, 2, orelha=None, enfeite=[('N', -25, 8, 25, 32, 'claro'), ('O', 9, 8, 26, 32, 'claro'), ('S', -25, 14, -17, 22, 'claro'), ('S', 17, 14, 25, 22, 'claro')]),
    'tranca-espinha-de-peixe': h('Trança Espinha de Peixe', 1, 2, orelha=3, solto='N', tira=[('N', -20, 16, -6, 60), ('N', 7, 16, 20, 60)], pecas=[
        ('N', [(-9, 5), (9, 5), (8, 60), (-8, 60)], {'O': (12, 1, .8, 'meio'), 'NO': (8, 0, .9, 'frente'), 'SO': (12, 1, .8, 'tras')})]),
    'rabo-de-cavalo-lateral': h('Rabo de Cavalo Lateral', 1, 3, orelha=3, ajuste={'N': (13, 0)}, solto='SN', lado_nu=True, tira=[('N', -7, 14, 30, 60), ('S', -30, 21, 13, 60), ('S', -12, 14, 12, 60), ('S', 11, 26, 16, 60)],
        enfeite=[('S', 15, 5, 22, 12, 'laco'), ('N', -16, 8, -5, 16, 'laco')], pecas=[
        ('S', [(13, 8), (15, 4), (23, 4), (31, 12), (31, 60), (13, 60)], {'O': (8, 1, .9, 'frente'), 'SO': (15, 1, .9, 'frente'), 'SE': (-13, 0, .8, 'meio', True)}),
        ('N', [(-16, 8), (-4, 8), (-4, 17), (-7, 60), (-26, 60), (-26, 12)], {'NO': (-9, 0, .95, 'frente'), 'NE': (14, 0, .9, 'frente', True)})]),
    'curto-assimetrico': h('Curto Assimétrico', 2, 0, orelha=3),
    'shag-repicado': h('Shag / Repicado', 2, 1, 2, orelha=3, franja=True, tira=[('S', -30, 20, 30, 60)]),
    'wolf-cut-f': h('Wolf Cut (Desfiado Longo)', 2, 2, 2, orelha=3),
    'curtinho-texturizado': h('Curtinho Texturizado', 2, 3),
    'presa-com-presilhas': h('Presa com Presilhas', 3, 0, 2, enfeite=[('O', 14, -11, 21, -1, 'claro!'), ('N', -5, -2, -1, 1, 'claro!')]),
    'coque-baixo-trancado': h('Coque Baixo Trançado', 3, 1, orelha=3),
    'cachos-em-camadas': h('Cachos em Camadas', 3, 2, 2),
    'maria-chiquinha-alta': h('Maria Chiquinha Alta', 3, 3, enfeite=[(v, *c, 'laco') for v in 'S' for c in [(-19, -21, -11, -11), (-11, -25, -6, -19), (12, -21, 20, -11), (7, -25, 13, -19)]] + [('O', 7, -20, 11, -15, 'laco!'), ('N', 6, -21, 10, -16, 'laco!'), ('N', -10, -21, -6, -16, 'laco!')], pecas=[
        ('O', RABO_O, {'SO': (14, 0, .95, 'frente')}), ('S', espelha(RABO_S), {'SO': (-13, 0, .85, 'tras')}), ('S', RABO_S, None),
        ('N', espelha(RABO_N), {'NO': (-5, 0, .9, 'frente')}), ('N', RABO_N, {'NO': (15, 0, .9, 'frente')})]),
}
