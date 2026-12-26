// As regiões do mundo, uma linha cada. Níveis em docs/features/regioes/design.md.
// cidade: jogo/mapas/<cidade>/<cidade>.js, com os moradores em moradores.js ao lado (os da Fronteira ficam em nucleo/moradores.js).
// traje: fim do nome da folha dos moradores, `<figura><traje>`. nivel: o mínimo para viajar até lá.
// mapas: [id, nome, do nível, ao nível], na ordem cima, direita, baixo, esquerda. Sem `mapas`, a cidade aparece como "Em breve".
export const REGIOES = [
  { cidade: 'capital', nome: 'Fronteira', nivel: 1, traje: '', diz: 'Mato, rio e pedra clara', mapas: [['serra', 'Serra dos Pinhões', 1, 7], ['costa', 'Costa dos Coqueiros', 7, 15], ['campo', 'Campo dos Ipês', 12, 22], ['mata', 'Mata Fechada', 22, 30]] },
  { cidade: 'miragem', nome: 'Miragem', nivel: 30, traje: '-deserto', diz: 'Areia, tumbas e pirâmides', mapas: [['dunas', 'Dunas Douradas', 31, 36], ['rochedos', 'Rochedos do Vento', 36, 42], ['tumbas', 'Vale das Tumbas', 41, 47], ['piramides', 'Pirâmides Soterradas', 47, 52]] },
  { cidade: 'cinzal', nome: 'Cinzal', nivel: 52, traje: '-lava', diz: 'Pedra escura e lava', mapas: [['fuligem', 'Campo de Fuligem', 54, 59], ['fumarolas', 'Morro das Fumarolas', 59, 65], ['brasa', 'Rios de Brasa', 64, 70], ['cratera', 'Boca do Vulcão', 70, 76]] },
  { cidade: 'alvorada', nome: 'Alvorada Branca', nivel: 76, traje: '-gelo', diz: 'Gelo e vento', mapas: [['nevasca', 'Campo da Nevasca', 78, 83], ['geleira', 'Geleira Partida', 83, 89], ['trincheira', 'Trincheiras Geladas', 88, 94], ['abismo', 'Abismo Branco', 94, 99]] },
];

const prontas = REGIOES.filter((r) => r.mapas);
export const cidadePronta = (id) => prontas.find((r) => r.cidade === id);
export const regiaoDe = (mapa) => prontas.find((r) => r.cidade === mapa || r.mapas.some(([id]) => id === mapa));
// Nome para a cortina, ou undefined se o jogo não conhece o mapa.
export const nomeDoMapa = (mapa) => { const r = regiaoDe(mapa); return r && (r.cidade === mapa ? r.nome : r.mapas.find(([id]) => id === mapa)[1]); };
