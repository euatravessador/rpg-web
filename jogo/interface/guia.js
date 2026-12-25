// O que a guia da praça explica: as quatro saídas e como jogar. Níveis e cores em docs/features/regioes/design.md.
import { NIVEL_DA_ESCOLHA } from '../regras/classes.js';
import { criarJanela, el } from './janela.js';

const SAIDAS = [
  ['verde', '\u2191', 'Para cima', 'Níveis 1 a 7', 'Monstros fáceis. Comece por aqui.'],
  ['laranja', '\u2192', 'Para a direita', 'Níveis 7 a 15', 'Monstros médios.'],
  ['vermelha', '\u2193', 'Para baixo', 'Níveis 12 a 22', 'Monstros difíceis. O Boitatá mora lá.'],
  ['xis', '\u2190', 'Para a esquerda', 'Níveis 22 a 30', 'Não vá ainda! Eles são fortes demais.'],
];
const DICAS = [
  ['Lutar', 'Toque num monstro. O boneco vai até ele e bate sozinho até ele cair. O botão da arma ataca o mais perto.'],
  ['Subir de nível', 'Cada monstro que cai dá XP. Ao subir, abra o Menu, Atributos, e gaste seus pontos.'],
  ['Escolher a classe', `No nível ${NIVEL_DA_ESCOLHA} você escolhe uma de seis classes e ganha arma e skills.`],
  ['Melhorar a arma', 'Os monstros soltam pedras. Leve ao Aprimorador, aqui ao lado: a arma fica mais forte e brilha.'],
  ['Se você cair', 'Volta para a cidade sem perder nada.'],
];
export function criarGuia() {
  const janela = criarJanela({ id: 'guia', titulo: 'Capitã Iara', miolo: '<div class="rola"></div>' }), rola = janela.q('.rola');
  rola.append(el('', 'As quatro saídas da cidade', 'h3'), ...SAIDAS.map(([cor, seta, lado, niveis, diz]) => {
    const l = el('linha'), placa = el(`placa ${cor}`, cor === 'xis' ? '\u2715' : seta), t = el('texto'), n = el('nome');
    placa.setAttribute('aria-hidden', 'true'); n.append(el('', cor === 'xis' ? `${seta} ${lado}` : lado, 'span'), el('', niveis, 'b')); t.append(n, el('', diz, 'small')); l.append(placa, t); return l;
  }), el('', 'Como jogar', 'h3'), ...DICAS.map(([nome, diz]) => { const p = el('dica', '', 'p'); p.append(el('', `${nome}. `, 'b'), diz); return p; }));
  return janela;
}
