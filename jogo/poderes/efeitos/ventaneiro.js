// Partes de cada skill do Ventaneiro. Formato no começo de ../poderes.js.
const VENTO = ['#5b7470', '#86a39a', '#abc4b4', '#cfe0cd', '#ecf4e4', '#ffffff'];
const TERRA = ['#6d6257', '#8d8172', '#b0a48f', '#c9bea6', '#efe6d0', '#ffffff'];
const batida = (tam = 0.65, seed = 3) => ({ nome: 'impacto', onde: 'no-alvo', altura: 1, luz: 0.5, opcoes: { tam, seed, palette: ['#4f4438', '#8d7350', '#c2a26c', '#e0cb98', '#f5ebcc', '#ffffff'] } });
const flecha = (mais) => ({ nome: 'flecha', onde: 'projetil', distancia: 1, velocidade: 17, altura: 1.08, vira: 'gira', luz: 0.4, sombra: 0.2, acerto: true, aoChegar: [batida()], ...mais });
const chao = (tipo, raio, dura, palette, mais) => ({ nome: 'marca', deitado: true, dura, ...mais, opcoes: { tipo, raio, tempo: dura, palette } });
const sopro = (raio, dura = 0.4, mais) => chao('anel', raio, dura, VENTO, mais);
const noAlvo = { onde: 'no-alvo' };
const rajada = (altura, topo, folhas, dura) => ({ nome: 'furacao', ...noAlvo, dura, luz: 0.4, opcoes: { altura, topo, folhas, base: topo * 0.35, faixas: 7 } });
const corda = (raio, escala = 1) => ({ nome: 'carga', onde: 'a-frente', distancia: 1, altura: 1.1, luz: 0.5, escala, opcoes: { palette: VENTO, raio } });

// A flecha sai 0,2 s depois de o movimento começar; as carregadas, 0,4 s.
const SAI = 0.2, depois = (partes) => partes.map((p) => ({ ...p, atraso: (p.atraso || 0) + SAI }));

export default {
  'ataque-arco': depois([flecha()]),
  'flechada-dupla': depois([flecha({ altura: 1.14 }), flecha({ atraso: 0.17, altura: 0.98, aoChegar: [{ ...batida(0.95, 5), altura: 0.9, treme: 0.2 }] })]),
  'leque-de-flechas': depois([sopro(34, 0.4, { treme: 0.12 }), ...[0, 18, -18].map((angulo, i) => flecha({ angulo, alvo: i, alcance: i ? 5.4 : undefined, aoChegar: [batida(0.8, 4 + i)] }))]),
  'flecha-de-vento': [
    corda(4), sopro(40, 0.4, { atraso: 0.38 }),
    flecha({ nome: 'flecha-vento', atraso: 0.4, velocidade: 14, sombra: 0.3, aoChegar: [{ ...batida(1.2), treme: 0.35 }, rajada(42, 22, 9, 0.5), sopro(46, 0.4, noAlvo)] }),
  ],
  'manto-de-folhas': [ // as folhas chegam num redemoinho e ficam poucas, rente ao corpo
    sopro(50, 0.45, { acerto: true }),
    { nome: 'furacao', dura: 0.75, segue: true, luz: 0.4, opcoes: { altura: 58, base: 30, topo: 24, folhas: 22, faixas: 6, corpo: 0.12, balanco: 0, achata: 0.6 } },
    { nome: 'furacao', atraso: 0.6, segue: true, dura: 11.4, luz: 0.3, opcoes: { altura: 44, base: 16, topo: 13, folhas: 7, faixas: 2, corpo: 0, balanco: 0, achata: 0.5, giro: 0.45 } },
    { silhueta: '#8fb36c', atraso: 0.5, dura: 11.5, grossura: 2 },
  ],
  'passo-de-brisa': [ // o sopro da partida e, enquanto dura, folhas baixas nos pés
    sopro(48, 0.4, { acerto: true }), { nome: 'furacao', dura: 0.7, segue: true, luz: 0.4, opcoes: { altura: 62, base: 20, topo: 27, folhas: 16, faixas: 8, corpo: 0.16, balanco: 2 } },
    { nome: 'furacao', atraso: 0.5, segue: true, dura: 14.5, luz: 0.3, opcoes: { altura: 12, base: 17, topo: 21, folhas: 8, faixas: 4, corpo: 0, balanco: 0, achata: 0.74 } },
  ],
  'flecha-raiz': [
    corda(4), flecha({ atraso: 0.4, velocidade: 16, opcoes: { palette: ['#4a6140', '#6f8f56', '#93b371', '#bed297', '#e6eec6', '#ffffff'] }, aoChegar: [
      batida(0.9), { nome: 'raizes', ...noAlvo, segue: 'alvo', dura: 3, luz: 0.3, treme: 0.3 }, chao('rachado', 34, 3.2, TERRA, noAlvo),
    ] }),
  ],
  'chuva-de-flechas': [
    chao('circulo', 54, 1.2, VENTO, noAlvo), { nome: 'chuva-de-flechas', ...noAlvo, luz: 0.4, treme: 0.1 },
    ...[0.35, 0.65, 0.95].map((atraso) => sopro(54, 0.35, { ...noAlvo, atraso, treme: 0.22, acerto: atraso === 0.35 })),
  ],
  'flecha-furacao': [
    corda(8, 1.3), { nome: 'furacao', dura: 0.35, segue: true, luz: 0.4, opcoes: { altura: 40, base: 24, topo: 32, folhas: 10, faixas: 7, corpo: 0.14, balanco: 0 } },
    sopro(64, 0.4, { atraso: 0.4, treme: 0.4 }),
    flecha({ nome: 'flecha-furacao', atraso: 0.42, velocidade: 11.5, alcance: 9, sombra: 0.7, some: true, aoChegar: [],
      aoPassar: [{ ...batida(1.6), treme: 0.8 }, sopro(76, 0.5, noAlvo), rajada(66, 34, 14, 0.8), chao('rachado', 40, 1.8, TERRA, noAlvo)] }),
  ],
  // Sentinela: Ipê Gigante. A flecha sai em 0,4 s; acertos na chegada e 0,5 / 0,85 / 1,2 s depois dela (o redemoinho).
  'ipe-gigante': [
    corda(8, 1.3), sopro(64, 0.4, { atraso: 0.4, treme: 0.3 }),
    flecha({ atraso: 0.4, velocidade: 17, opcoes: { palette: ['#8f5f2c', '#c98d30', '#eab943', '#f8dc78', '#fdf2bd', '#ffffff'], raio: 9, comprimento: 40, folhas: 5 }, aoChegar: [
      { nome: 'av-ipe', ...noAlvo, luz: 0.4, treme: 0.7 }, ...[0.5, 0.85, 1.2].map((atraso, i) => ({ ...noAlvo, atraso, acerto: i > 0, treme: 0.45 })),
    ] }),
  ],
};
