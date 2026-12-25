// Receita de cada boneco. Cores por parte: a chave é o quadradinho da paleta do KayKit
// (textura 8 x 4, contado da esquerda para a direita e de cima para baixo).
// `null` esconde a peça. Final 'm' = metal. O primeiro da lista é o jogador.
const PELE = '#ffd9b8', PELE_MORENA = '#d99a6c', PELE_ESCURA = '#a4683f', PELE_ROSADA = '#ffcfb0';

export const PERSONAGENS = [
  {
    id: 'aventureiro', nome: 'Aventureiro', corpo: 'Rogue', pele: PELE, olhos: '#2f7fd6',
    cabelo: { estilo: 'espetado', cor: '#a8562a' }, faixa: '#e23d3d',
    cores: {
      Body: { 3: '#ffd45e m', 5: '#8a4f2b', 6: '#a9653a', 8: '#3f86e0', 9: '#f6f1e4', 15: '#4a3a55' },
      Arm: { 5: '#a9653a', 8: '#f6f1e4', 9: '#3f86e0', 21: '#8a4f2b' },
      Leg: { 0: '#f6f1e4', 15: '#efe2c6', 19: '#9a5a30' },
    },
  },
  {
    id: 'cavaleiro', nome: 'Cavaleiro', corpo: 'Knight', pele: PELE, olhos: '#3a9a62',
    cabelo: { estilo: 'penteado', cor: '#f2c04a' }, capa: '#d42f45',
    cores: {
      Body: { 3: '#c9d6ea m', 6: '#a8603a', 7: '#eef4ff m', 8: '#c9d6ea m', 9: '#c9d6ea m', 10: '#e8b23c m', 15: '#4b5170' },
      Arm: { 3: '#c9d6ea m', 4: '#4b5170', 6: '#e8b23c m', 7: '#eef4ff m' },
      Leg: { 3: '#c9d6ea m', 6: '#a8603a', 7: '#e8b23c m', 15: '#4b5170' },
    },
  },
  {
    id: 'maga', nome: 'Maga', corpo: 'Mage', pele: PELE_ROSADA, olhos: '#b04fd0', feminino: true, saia: 1,
    cabelo: { estilo: 'longo', cor: '#f08bb4' }, chapeu: { tipo: 'mago', 9: '#6a45b8', 5: '#ffc94a', 3: '#fff1b0 m' },
    cores: {
      Body: { 3: '#ffd45e m', 4: '#ffd45e', 5: '#ffc94a', 8: '#7d55cf', 15: '#4a3a6a', 16: null, 18: null },
      Arm: { 4: '#ffd45e', 8: '#7d55cf', 23: 'pele' },
      Leg: { 15: '#f6ecff', 19: '#5b3a9e' },
    },
  },
  {
    id: 'cacadora', nome: 'Caçadora', corpo: 'Rogue', pele: PELE, olhos: '#3c9b45', feminino: true,
    cabelo: { estilo: 'rabo', cor: '#ef7f2d' }, faixa: '#f7f0d8', capa: '#2f8f4e',
    cores: {
      Body: { 3: '#e6e2d0 m', 5: '#7a4526', 6: '#7a4526', 8: '#58b04a', 9: '#fff3cf', 15: '#5a3b2c' },
      Arm: { 5: '#7a4526', 8: '#fff3cf', 9: '#58b04a', 21: '#a05f34' },
      Leg: { 0: '#fff3cf', 15: '#7a4a34', 19: '#a05f34' },
    },
  },
  {
    id: 'guarda', nome: 'Guarda da cidade', corpo: 'Knight', pele: PELE_MORENA, olhos: '#4a3424',
    cabelo: { estilo: 'raspado', cor: '#3a2a26' }, capa: '#2d62c4', elmo: { 3: '#aab6cc m', 7: '#f0c04a m' },
    cores: {
      Body: { 3: '#3a72d8', 6: '#6b4630', 7: '#c4cfe2 m', 8: '#ffd45e', 9: '#ffffff', 10: '#6b4630', 15: '#33395a' },
      Arm: { 3: '#aab6cc m', 4: '#33395a', 6: '#6b4630', 7: '#c4cfe2 m' },
      Leg: { 3: '#aab6cc m', 6: '#6b4630', 7: '#c4cfe2 m', 15: '#33395a' },
    },
  },
  {
    id: 'moradora', nome: 'Moradora', corpo: 'Mage', pele: PELE, olhos: '#8a5a2c', feminino: true, saia: 1,
    cabelo: { estilo: 'coques', cor: '#7a4630' }, laco: '#ff6f8e',
    cores: {
      Body: { 3: '#fff7ea', 4: '#ffffff', 5: '#fff7ea', 8: '#f0637c', 15: '#8a4a5a', 16: null, 18: null },
      Arm: { 4: '#ffffff', 8: '#f0637c', 23: 'pele' },
      Leg: { 15: '#fff7ea', 19: '#9a5138' },
    },
  },
  {
    id: 'andarilho', nome: 'Andarilho encapuzado', corpo: 'Rogue_Hooded', pele: PELE_MORENA, olhos: '#d8a02c',
    cabelo: { estilo: 'franja', cor: '#e8e4f2' }, capuz: '#8c3a4e', capa: '#8c3a4e',
    cores: {
      Body: { 3: '#d9c08a m', 5: '#4a3340', 6: '#6a4a48', 8: '#54506e', 9: '#8c3a4e', 15: '#332c40' },
      Arm: { 5: '#6a4a48', 8: '#54506e', 9: '#8c3a4e', 21: '#4a3340' },
      Leg: { 0: '#d9c08a', 15: '#3e3850', 19: '#5c4040' },
    },
  },
  {
    id: 'barbaro', nome: 'Bárbaro', corpo: 'Barbarian', pele: PELE_MORENA, olhos: '#3f7fb0', forte: true,
    cabelo: { estilo: 'nenhum', cor: '#c4502a' }, barba: '#d9622c', capa: '#3f6fa8',
    urso: { 7: '#8b6248', 10: '#c49a72', 2: '#2a1c22' },
    cores: {
      Body: { 3: '#e8c25a m', 6: '#8a4a2a', 7: '#8b6248', 8: '#d95f3a', 9: '#fff3df', 10: '#5c3a2c', 15: '#4a3230' },
      Arm: { 3: '#e8c25a m', 6: '#8a4a2a', 9: '#fff3df', 10: '#5c3a2c', 23: 'pele', 8: '#d95f3a' },
      Leg: { 6: '#8a4a2a', 10: '#fff3df', 15: '#c9a27a', 19: '#5c3a2c' },
    },
  },
  {
    id: 'comerciante', nome: 'Comerciante', corpo: 'Rogue', pele: PELE_ROSADA, olhos: '#4a3424', forte: true,
    cabelo: { estilo: 'raspado', cor: '#6b4226' }, bigode: '#6b4226', chapeu: { tipo: 'palha', 9: '#f2cf72', 5: '#d8483c', 3: null },
    cores: {
      Body: { 3: '#ffd45e m', 5: '#7a4526', 6: '#a9653a', 8: '#f0a63a', 9: '#fff7ea', 15: '#6a4a30' },
      Arm: { 5: '#fff7ea', 8: '#fff7ea', 9: '#fff7ea', 21: 'pele' },
      Leg: { 0: '#fff7ea', 15: '#4f7a52', 19: '#7a4526' },
    },
  },
  {
    id: 'sabio', nome: 'Sábio', corpo: 'Mage', pele: PELE_ROSADA, olhos: '#5a6a8a', saia: 1.25,
    cabelo: { estilo: 'careca', cor: '#f2f3fa' }, barba: '#f2f3fa', barbaLonga: true,
    cores: {
      Body: { 3: '#fff1b0 m', 4: '#ffd45e', 5: '#ffd45e', 8: '#2f9a94', 15: '#2a4a55', 16: '#fff7ea', 18: '#b5483a' },
      Arm: { 4: '#ffd45e', 8: '#2f9a94', 23: 'pele' },
      Leg: { 15: '#2a4a55', 19: '#6b4630' },
    },
  },
  {
    id: 'aprendiz', nome: 'Aprendiz', corpo: 'Rogue', pele: PELE_ESCURA, olhos: '#6a3a1c', feminino: true,
    cabelo: { estilo: 'chanel', cor: '#34283e' }, laco: '#ffd23e',
    cores: {
      Body: { 3: '#ffd45e m', 5: '#7a4526', 6: '#a9653a', 8: '#ffd23e', 9: '#ffffff', 15: '#3d6fb8' },
      Arm: { 5: '#ffffff', 8: '#ffffff', 9: '#ffd23e', 21: 'pele' },
      Leg: { 0: '#ffffff', 15: '#3d6fb8', 19: '#d8483c' },
    },
  },
];
