// O que a guia da praça explica: as quatro saídas da cidade em que ela está e como jogar.
import { NIVEL_DA_ESCOLHA } from '../regras/classes.js';
import { criarJanela, el } from './janela.js';

const SAIDAS = [
  ['verde', '\u2191', 'Para cima', 'Comece por aqui.'],
  ['laranja', '\u2192', 'Para a direita', 'Monstros médios.'],
  ['vermelha', '\u2193', 'Para baixo', 'Difícil: vá com arma boa.'],
  ['xis', '\u2190', 'Para a esquerda', 'Não vá ainda!'],
];
const DICAS = [
  ['Lutar', 'Toque num monstro. O boneco vai até ele e bate sozinho até ele cair. O botão da arma ataca o mais perto.'],
  ['Subir de nível', 'Cada monstro que cai dá XP. Ao subir, toque em Person., na borda direita, e gaste seus pontos.'],
  ['Escolher a classe', `No nível ${NIVEL_DA_ESCOLHA}, fale com o Mestre das Classes, na cidade. São seis, cada uma com sua arma e suas skills.`],
  ['Melhorar as skills', 'Toque em Skills, na borda direita: cada ponto sobe uma skill, até o nível 10.'],
  ['Melhorar a arma', 'Os monstros soltam pedras. Leve ao Aprimorador, aqui ao lado: a arma fica mais forte e brilha.'],
  ['Viajar', 'Aurora, também aqui na praça, leva você para outra cidade quando tiver nível para isso.'],
  ['Se você cair', 'Volta para a cidade sem perder nada.'],
];
// regiao(): a linha de nucleo/regioes.js de onde o jogador está.
export function criarGuia({ regiao }) {
  const janela = criarJanela({ id: 'guia', titulo: 'Capitã Iara', miolo: '<div class="rola"></div>', montar });
  function montar() {
    const { nome: cidade, mapas } = regiao(), rola = janela.q('.rola'); rola.scrollTop = 0;
    rola.replaceChildren(el('', `As quatro saídas de ${cidade}`, 'h3'), ...SAIDAS.map(([cor, seta, lado, diz], i) => {
      const [, lugar, de, ate] = mapas[i], l = el('linha'), placa = el(`placa ${cor}`, cor === 'xis' ? '\u2715' : seta), t = el('texto'), n = el('nome');
      placa.setAttribute('aria-hidden', 'true'); n.append(el('', cor === 'xis' ? `${seta} ${lado}` : lado, 'span'), el('', `Níveis ${de} a ${ate}`, 'b')); t.append(n, el('', `${lugar}. ${diz}`, 'small')); l.append(placa, t); return l;
    }), el('', 'Como jogar', 'h3'), ...DICAS.map(([nome, diz]) => { const p = el('dica', '', 'p'); p.append(el('', `${nome}. `, 'b'), diz); return p; }));
  }
  return janela;
}
