"""Catálogo cabelos-femininos-2.png. Recorte com `python3 receitas/femininos_vistas.py <id>`, não com `cabelos.py recortar`."""
F2 = 'cabelos-femininos-2.png'
def h(nome, lin, col, tras=None, **k): return dict(nome=nome, sexo='f', arte=(F2, lin, col), tras=tras, **k)
def espelha(c): return [(-x, y) for x, y in c]
COQUE_S, COQUE_N = [(8, -32), (24, -32), (24, -12), (16, -12), (9, -22)], [(7, -32), (25, -32), (25, -10), (12, -10), (7, -18)]
TRANCA_S, TRANCA_N = [(9, 12), (18, 9), (20, 60), (6, 60)], [(5, 14), (16, 12), (16, 60), (5, 60)]
R = {
    'longo-liso-f': h('Longo Liso', 0, 0, 2, orelha=3),
    'longo-ondulado-f': h('Longo Ondulado', 0, 1, 2, orelha=3),
    'longo-cacheado': h('Longo Cacheado', 0, 2, 2, orelha=3),
    'rabo-de-cavalo-alto': h('Rabo de Cavalo Alto', 0, 3, solto='NO', costura_no=(-1, 4), tira=[('O', -30, 12, 12, 60), ('N', -20, 14, -6, 60), ('N', 7, 14, 20, 60)], pecas=[
        ('O', [(8, -30), (8, -21), (13, -14), (14, 0), (13, 20), (13, 60), (30, 60), (30, -30)], {'SO': (15, 0, .9, 'tras')}),
        ('N', [(-7, -34), (-8, -10), (-7, 20), (-3, 60), (4, 60), (7, 20), (9, -10), (7, -34)], {'NO': (9, 0, 1, 'frente')}),
        ('S', [(-8, -36), (-8, -24), (4, -25), (14, -18), (17, -12), (24, -12), (24, -36)], None)]),
    'coque-elegante': h('Coque Elegante', 1, 0, tira=[('NO', 14, 0, 25, 10), ('NE', 14, 0, 25, 10)], pecas=[
        ('O', [(5, -32), (5, -20), (11, -16), (15, -9), (20, -5), (25, -8), (25, -32)], {'SO': (11, -2, .95, 'tras')}),
        ('N', [(-13, -36), (-13, -18), (-8, -9), (8, -9), (13, -18), (13, -36)], {'NO': (8, 0, .95, 'frente')}),
        ('S', [(-11, -36), (-11, -23), (14, -23), (14, -36)], None)]),
    'semi-preso-com-tranca': h('Semi-Preso com Trança', 1, 1, 2),
    'tranca-lateral': h('Trança Lateral', 1, 2, orelha=3, costas='espelha', solto='SON', lado_nu=True, tira=[('S', -30, 21, 8, 60), ('S', -9, 14, 7, 60), ('O', -12, 10, 3, 60), ('O', -12, 15, 16, 60), ('N', 0, 15, 30, 60), ('N', -20, 27, -11, 60)], pecas=[
        ('S', [(9, 12), (20, 12), (22, 60), (8, 60)], {'O': (4, 0, 1, 'frente'), 'SO': (10, 0, .95, 'frente'), 'SE': (-8, 0, .85, 'meio', True)}),
        ('N', [(-15, 10), (1, 10), (1, 60), (-15, 60)], {'NO': (-7, 0, .95, 'meio'), 'NE': (11, 0, .9, 'meio', True)})]),
    'duas-trancas': h('Duas Tranças', 1, 3, orelha=3, solto='SON', tira=[('S', -6, 14, 7, 60), ('S', 9, 1, 12, 11), ('N', -6, 13, 6, 60), ('O', -6, 9, -4, 26), ('O', -6, 15, 0, 26), ('O', 7, 20, 12, 60)], pecas=[
        ('S', TRANCA_S, {'SO': (11, 0, .95, 'frente')}), ('S', espelha(TRANCA_S), {'SO': (-8, 0, .85, 'meio')}), ('O', [(0, 11), (9, 11), (9, 60), (0, 60)], {}),
        ('N', espelha(TRANCA_N), {'NO': (-9, 0, .95, 'meio')}), ('N', TRANCA_N, {'NO': (12, 0, .9, 'meio')})]),
    'curto-bob': h('Curto Bob', 2, 0, orelha=None),
    'chanel-de-bico': h('Chanel de Bico', 2, 1, orelha=None),
    'curto-desfiado-f': h('Curto Desfiado', 2, 2),
    'pixie-feminino': h('Pixie Feminino', 2, 3),
    'franja-reta': h('Franja Reta', 3, 0, 2, orelha=None, franja=True),
    'franja-lateral': h('Franja Lateral', 3, 1, 2, orelha=3),
    'presa-com-laco': h('Presa com Laço', 3, 2, 2, ajuste={'N': (-18, 0)}, enfeite=[('O', 8, -18, 25, 11, 'laco'), ('N', -14, -18, 14, 11, 'laco')]),
    'coque-duplo': h('Coque Duplo (Orelhinhas)', 3, 3, tira=[('NO', 14, 0, 25, 10), ('NE', 14, 0, 25, 10)], pecas=[
        ('O', [(3, -32), (3, -20), (8, -12), (14, -9), (24, -12), (24, -32)], {'SO': (13, 0, .95, 'frente')}),
        ('S', espelha(COQUE_S), {'SO': (-9, 0, .9, 'tras')}), ('S', COQUE_S, None),
        ('N', espelha(COQUE_N), {'NO': (-8, 0, .95, 'frente')}), ('N', COQUE_N, {'NO': (14, 0, .9, 'frente')})]),
}
