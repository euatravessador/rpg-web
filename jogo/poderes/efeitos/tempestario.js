// Partes de cada skill do Tempestário. Formato no começo de ../poderes.js.
const AZUL = ['#3e4777', '#5e6db0', '#8aa0dd', '#b5cbf3', '#dcebfb', '#ffffff'];
const GELO = ['#4a6088', '#6f90b5', '#8fb2cd', '#b3d2e0', '#d9ecef', '#ffffff'];
const FOGO = ['#7d3a30', '#a94f38', '#cf7442', '#e5a155', '#f3cd82', '#fdf0c8'];
const CINZA = ['#4a3a36', '#6b4c40', '#b06a40', '#e0a05a', '#f7dc9c', '#fff6dc'];
const VENTO = ['#5b7470', '#86a39a', '#abc4b4', '#cfe0cd', '#ecf4e4', '#ffffff'];
const OURO = ['#7a4f2a', '#b27a35', '#d9a548', '#edc76c', '#f9e6a4', '#fffbe4'];
const TERRA = ['#4a3d36', '#6e5d50', '#a48e79', '#bfa98f', '#efe4cb', '#fff8e8'];
const mao = { onde: 'a-frente', distancia: 0.55, altura: 1.15 };
const chao = (tipo, raio, dura, palette, mais) => ({ nome: 'marca', deitado: true, dura, ...mais, opcoes: { tipo, raio, tempo: dura, palette } });
const noAlvo = (atraso = 0, mais) => ({ onde: 'no-alvo', atraso, ...mais });

export default {
  'ataque-cajado': [
    { nome: 'bala', atraso: 0.2, onde: 'projetil', velocidade: 15, altura: 1.1, vira: 'gira', luz: 0.6, acerto: true, opcoes: { palette: AZUL, raio: 4, rastro: 24 },
      aoChegar: [{ nome: 'impacto', onde: 'no-alvo', altura: 1, luz: 0.6, opcoes: { palette: AZUL, tam: 0.7 } }] },
  ],
  'brasa-viva': [
    { nome: 'carga', ...mao, luz: 0.6, opcoes: { palette: FOGO, raio: 8 } },
    { nome: 'fire/fireball', atraso: 0.4, onde: 'projetil', velocidade: 13, altura: 1.05, vira: 'gira', luz: 0.55, contorno: '#7d3a30', acerto: true, sombra: 0.32,
      opcoes: { palette: ['#7d3a30', '#8f4334', '#a94f38', '#c4633d', '#d98348', '#e8a85c', '#f3cd82', '#fae3aa', '#fffaf0'] },
      aoChegar: [{ nome: 'explosao', onde: 'no-alvo', luz: 0.7, treme: 0.45, opcoes: { tam: 0.85, pedacos: 8 } }, chao('queimado', 30, 2.2, CINZA, noAlvo(0, { luz: 0.5 }))] },
  ],
  'folego-novo': [{ nome: 'folego', segue: true, luz: 0.6, acerto: true }, { silhueta: '#edc76c', atraso: 0.15, dura: 1.4, grossura: 3 }],
  'espinho-de-pedra': [
    chao('rachado', 58, 2.9, TERRA, noAlvo()), { nome: 'pedra', onde: 'no-alvo', luz: 0.5 },
    chao('anel', 66, 0.45, TERRA, noAlvo(0.34, { treme: 0.55, acerto: true })),
  ],
  'coroa-de-gelo': [
    chao('gelo', 66, 2.6, GELO), chao('anel', 84, 0.5, GELO, { atraso: 0.28, treme: 0.4, acerto: true }), { nome: 'coroa', luz: 0.5 },
  ],
  'vendaval': [
    { ...chao('circulo', 48, 0.6, VENTO, noAlvo()) },
    { nome: 'furacao', atraso: 0.4, onde: 'no-alvo', dura: 2.4, luz: 0.5, treme: 0.35, acerto: true, opcoes: { folhas: 20 } },
    ...[0.4, 1, 1.6, 2.2].map((a) => chao('anel', 62, 0.6, VENTO, noAlvo(a))), chao('rachado', 40, 3, TERRA, noAlvo(0.5)),
  ],
  'redoma-dourada': [ // a silhueta segue o corpo; a bolha fica leve por fora
    chao('anel', 52, 0.5, OURO), chao('circulo', 30, 0.5, OURO, { acerto: true }),
    { silhueta: '#e9bb55', dura: 5, grossura: 4 },
    { nome: 'holy/divine-shield', segue: true, dura: 5, luz: 0.6, contorno: '#8f6536', opcoes: { radius: 29, palette: ['#4d3630', '#6e4a30', '#8f6536', '#ab7d3e', '#c79a50', '#e0b968', '#f4dc9c', '#fff6d8'] } },
  ],
  'raio-partido': [
    { nome: 'carga', ...mao, luz: 0.6, opcoes: { palette: AZUL, raio: 6 } },
    chao('circulo', 36, 0.45, AZUL, noAlvo()),
    { nome: 'raio', atraso: 0.5, onde: 'no-alvo', luz: 0.7, treme: 0.8, acerto: true },
    chao('anel', 66, 0.45, AZUL, noAlvo(0.52)),
    chao('queimado', 34, 2.2, ['#403f52', '#5d5c74', '#6f80bd', '#9db4e6', '#dcebfb', '#ffffff'], noAlvo(0.54)),
  ],
  'queda-do-ceu': [
    chao('circulo', 72, 0.95, FOGO, noAlvo()),
    { nome: 'meteoro', atraso: 0.4, onde: 'no-alvo', luz: 0.6 },
    { nome: 'explosao', atraso: 1, onde: 'no-alvo', escala: 1.12, luz: 0.7, treme: 1, acerto: true, opcoes: { tam: 1.45, pedacos: 26 } },
    chao('anel', 98, 0.6, FOGO, noAlvo(1)), chao('queimado', 62, 3.2, CINZA, noAlvo(1.02, { luz: 0.5 })),
  ],
  // Arquimago: Quatro Elementos. Acertos em 0,85 (fogo), 1,2 (gelo), 1,55 (pedra) e 1,95 s (raio).
  'quatro-elementos': [
    { nome: 'av-elementos', onde: 'no-alvo', luz: 0.4 },
    ...[0.85, 1.2, 1.55, 1.95].map((atraso, i) => ({ onde: 'no-alvo', atraso, acerto: true, treme: [0.45, 0.45, 0.65, 1][i] })),
  ],
};
