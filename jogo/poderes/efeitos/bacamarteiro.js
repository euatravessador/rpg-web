// Partes de cada skill do Bacamarteiro. Formato no começo de ../poderes.js.
const FOGO = ['#7d3a30', '#a94f38', '#cf7442', '#e5a155', '#f3cd82', '#fdf0c8'];
const CINZA = ['#4a3a36', '#6b4c40', '#b06a40', '#e0a05a', '#f7dc9c', '#fff6dc'];
const LATAO = ['#5e3a30', '#a8683c', '#d49a4e', '#ecc475', '#fae6b2', '#fffaf0'];
const PO = ['#776a5c', '#988975', '#b7a88e', '#d2c5aa', '#e6dcc6', '#fff8ea'];
const mao = { onde: 'a-frente', distancia: 0.75, altura: 1.08, vira: 'gira', luz: 0.6 };
const boca = (tam = 1, seed = 6) => ({ nome: 'boca-de-fogo', ...mao, opcoes: { tam, seed } });
const batida = (tam = 0.8, seed = 3) => ({ nome: 'impacto', onde: 'no-alvo', altura: 1, luz: 0.6, opcoes: { tam, seed } });
const bala = (mais) => ({ nome: 'bala', onde: 'projetil', distancia: 0.9, velocidade: 24, altura: 1.08, vira: 'gira', luz: 0.6, sombra: 0.12, acerto: true, aoChegar: [batida()], ...mais });
const chao = (tipo, raio, dura, palette, mais) => ({ nome: 'marca', deitado: true, dura, ...mais, opcoes: { tipo, raio, tempo: dura, palette } });
const salto = (de, resto) => bala({ de, alvo: de + 1, angulo: de ? 105 : -118, alcance: 2.6, distancia: 0.2, velocidade: 17, opcoes: { raio: 3.2, rastro: 40 }, aoChegar: [batida(0.9, 5 + de), ...resto] });
const estouro = (tam, seed, mais) => ({ nome: 'explosao', onde: 'no-alvo', luz: 0.7, opcoes: { tam, pedacos: 24, seed, ...mais } });

// O tiro sai 0,12 s depois de o movimento começar; os carregados, 0,4 s.
const SAI = 0.12, depois = (partes) => partes.map((p) => ({ ...p, atraso: (p.atraso || 0) + SAI }));

export default {
  'ataque-pistola': depois([boca(0.7), bala({ aoChegar: [batida(0.6)] })]),
  'tiro-certeiro': [
    { nome: 'carga', ...mao, distancia: 0.95, opcoes: { palette: LATAO, raio: 4 } },
    { ...boca(1.25), atraso: 0.4, treme: 0.2 },
    bala({ atraso: 0.42, velocidade: 30, opcoes: { raio: 3.6, rastro: 96 }, aoChegar: [{ ...batida(1.35), treme: 0.35 }] }),
  ],
  'tiro-triplo': depois([0, 0.17, 0.34].flatMap((atraso, i) => [{ ...boca(0.85, 6 + i), atraso }, bala({ atraso: atraso + 0.02, altura: 1.08 + (i - 1) * 0.07, aoChegar: [{ ...batida(0.7 + i * 0.2, 3 + i), altura: 0.85 + i * 0.16, treme: 0.12 + i * 0.1 }] })])),
  'ricochete': depois([boca(1), bala({ opcoes: { raio: 3.2, rastro: 54 }, aoChegar: [batida(1), salto(0, [salto(1, [])])] })]),
  'mira-firme': [ // a mira fecha no corpo e fica pequena no chão, com o contorno fino
    { nome: 'mira', altura: 0.95, segue: true, luz: 0.5, acerto: true }, chao('anel', 46, 0.4, LATAO, { atraso: 0.38 }),
    { nome: 'marca', deitado: true, segue: true, atraso: 0.35, dura: 14.6, luz: 0.4, opcoes: { tipo: 'mira', raio: 17, palette: LATAO } },
    { silhueta: '#e2ab58', atraso: 0.4, dura: 14.6, grossura: 2 },
  ],
  'chumbo-grosso': depois([
    { ...boca(1.7), treme: 0.4 },
    ...[-24, -16, -8, 0, 8, 16, 24].map((angulo, i) => bala({ angulo, alcance: i % 2 ? 4.7 : 5, atraso: 0.02 + (i % 3) * 0.015, velocidade: 21 + (i % 3) * 2, acerto: i === 3, opcoes: { raio: 2.3, rastro: 26 }, aoChegar: [{ ...batida(0.55, i + 1), opcoes: { tam: 0.55, seed: i + 1, aro: 0, lascas: 5 } }] })),
  ]),
  'bala-de-rede': depois([
    { ...boca(1.1), treme: 0.15 },
    bala({ velocidade: 17, sombra: 0.2, opcoes: { raio: 5, rastro: 34, palette: ['#54432f', '#8d7350', '#b99c6c', '#dcc698', '#f1e5c8', '#fffaf0'] }, aoChegar: [
      { nome: 'rede', onde: 'no-alvo', segue: 'alvo', dura: 3, luz: 0.3 }, { ...chao('anel', 44, 0.4, PO), onde: 'no-alvo', atraso: 0.26, treme: 0.3 },
    ] }),
  ]),
  'barril-de-polvora': depois([
    { nome: 'barril', onde: 'projetil', distancia: 0.4, velocidade: 7.5, altura: 1.1, arco: 2.2, luz: 0.6, sombra: 0.34, acerto: true, aoChegar: [
      { ...estouro(1.2, 21, { pedra: ['#46301f', '#7a5233', '#a8764a', '#cf9f66', '#ecd2a2'] }), treme: 0.75 },
      chao('anel', 80, 0.55, FOGO, { onde: 'no-alvo' }), chao('queimado', 48, 2.6, CINZA, { onde: 'no-alvo', luz: 0.5 }),
    ] },
  ]),
  'boca-de-canhao': [
    chao('circulo', 30, 0.5, FOGO), { nome: 'carga', ...mao, distancia: 1, opcoes: { palette: FOGO, raio: 11 } },
    { ...boca(2.1), atraso: 0.42, treme: 0.7 }, chao('anel', 46, 0.5, PO, { atraso: 0.42 }),
    { nome: 'bala', atraso: 0.45, onde: 'projetil', distancia: 1, velocidade: 14, altura: 1.05, vira: 'gira', luz: 0.6, sombra: 0.5, acerto: true, opcoes: { raio: 12, rastro: 64, metal: 1, fumaca: 60, palette: FOGO, velocidade: 280 }, aoChegar: [
      { ...estouro(1.45, 31), escala: 1.1, treme: 1 }, chao('anel', 98, 0.6, FOGO, { onde: 'no-alvo' }), chao('queimado', 58, 3, CINZA, { onde: 'no-alvo', luz: 0.5 }),
    ] },
  ],
  // Xerife: Navio Fantasma. Acertos em 1 / 1,13 / 1,26 / 1,39 / 1,52 (um por canhão) e 1,98 s (a salva).
  'navio-fantasma': [
    { nome: 'av-navio', onde: 'no-alvo', luz: 0.4 },
    ...[1, 1.13, 1.26, 1.39, 1.52, 1.98].map((atraso, i) => ({ onde: 'no-alvo', atraso, acerto: i !== 4, treme: i === 5 ? 1 : 0.4 })),
  ],
};
