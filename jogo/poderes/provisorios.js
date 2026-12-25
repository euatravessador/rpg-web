// PROVISÓRIO: seis poderes de teste, só para experimentar os botões. Saem quando as classes existirem.
// Formato em docs/CONTRATOS.md, "Skills e atalhos".
export const SKILLS = [
  { id: 'giro-de-lamina', nome: 'Giro de Lâmina', icone: 'giro-de-lamina', recarga: 2,
    efeito: { nome: 'spin-slash', onde: 'em-volta', segue: true, luz: 0.7, opcoes: { radius: 40, palette: ['#33476a', '#44678f', '#5d8db3', '#86b4cf', '#b9d8e4', '#e6f2f2', '#ffffff'], sparks: ['#fff6d2', '#f0dc9a', '#d9a45c', '#b8683e'] } } },
  { id: 'coroa-de-gelo', nome: 'Coroa de Gelo', icone: 'coroa-de-gelo', recarga: 8,
    efeito: { nome: 'frost-nova', onde: 'em-volta', segue: false, luz: 0.5, opcoes: { reach: 74, palette: ['#3b4a70', '#4c6592', '#6288b4', '#7fabcf', '#a3cbe0', '#c9e5ec', '#e9f6f5', '#ffffff'] } } },
  { id: 'folego-novo', nome: 'Fôlego Novo', icone: 'folego-novo', recarga: 6,
    efeito: { nome: 'heal', onde: 'em-volta', segue: true, luz: 0.6, opcoes: { palette: ['#5a3a42', '#94584f', '#cc8763', '#e8b27a', '#f3d3a0', '#fbecd0', '#fffaf0', '#ffffff'] } } },
  { id: 'redoma-dourada', nome: 'Redoma Dourada', icone: 'redoma-dourada', recarga: 10,
    efeito: { nome: 'divine-shield', onde: 'em-volta', segue: true, dura: 5, luz: 0.6, opcoes: { radius: 29, palette: ['#4d3630', '#6e4a30', '#8f6536', '#ab7d3e', '#c79a50', '#e0b968', '#f4dc9c', '#fff6d8'] } } },
  { id: 'ciranda-de-folhas', nome: 'Ciranda de Folhas', icone: 'ciranda-de-folhas', recarga: 7,
    efeito: { nome: 'leaf-storm', onde: 'em-volta', segue: true, dura: 4, luz: 0.5, opcoes: { palette: ['#3d5148', '#557061', '#7a9a80', '#a3bf9f', '#cfdfbf', '#f4f6e4'], leaves: ['#3f5c39', '#5f8a4c', '#90b364', '#d3dd98', '#6b4c2c', '#a87d43', '#d6ae62', '#f3df9f', '#5e3630', '#a25b48', '#cf8763', '#eec09b'] } } },
  { id: 'espinho-de-pedra', nome: 'Espinho de Pedra', icone: 'espinho-de-pedra', recarga: 4,
    efeito: { nome: 'earth-spike', onde: 'a-frente', segue: false, luz: 0.5, opcoes: { height: 44, palette: ['#3b322f', '#51453f', '#6b5b50', '#877364', '#a48e79', '#bfa98f', '#d8c6a9', '#f1e6cc'], glow: ['#7a4a32', '#b46d43', '#dda062', '#f2cf94', '#fdf0d2'] } } },
];
