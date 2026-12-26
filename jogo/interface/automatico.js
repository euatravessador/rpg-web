// Uso automático: em que porcentagem de vida e de SP o jogo usa um item sozinho, e qual.
import { quantos } from '../regras/itens.js';
import { ITEM, NOME_AUTO, curam, desenhoDoItem } from './bolsa.js';
import { conta, criarChave, criarJanela, criarTrilho, el } from './janela.js';

const MENOR = 10, MAIOR = 90, PASSO = 5;

// jogador(): o jogador salvo; muda j.auto e chama guardar(). ponto: o de tela.js.
export function criarAutomatico({ jogador, guardar, ponto }) {
  const janela = criarJanela({ id: 'automatico', titulo: 'Uso automático', miolo: '<p class="diz">O jogo usa o item sozinho quando sua vida ou seu SP fica baixo.</p><div class="rola"></div>', montar });
  const blocos = Object.keys(NOME_AUTO).map((tipo) => {
    const raiz = el(`bloco ${tipo}`), topo = el('topo'), corpo = el('corpo'), frase = el('frase', '', 'p'), casas = el('casas'), resta = el('resta', '', 'p');
    const a = () => jogador().auto[tipo], mudar = (o) => { Object.assign(a(), o); guardar(); mostrar(); };
    const chave = criarChave(`Usar ${NOME_AUTO[tipo]} sozinho`, () => mudar({ ligado: !a().ligado }));
    const trilho = criarTrilho({ menor: MENOR, maior: MAIOR, passo: PASSO, rotulo: `Porcentagem de ${NOME_AUTO[tipo]}`, ponto, aoMudar(v) { a().porcento = v; mostrar(); }, aoSoltar() { guardar(); mostrar(); } });
    topo.append(el('', NOME_AUTO[tipo], 'h3'), el('estado', '', 'span'), chave.el); corpo.append(frase, trilho.el, casas, resta); raiz.append(topo, corpo); janela.q('.rola').append(raiz);

    function mostrar() {
      const j = jogador(), v = a(), total = curam(tipo).reduce((s, id) => s + quantos(j, id), 0), n = v.item ? quantos(j, v.item) : total;
      raiz.classList.toggle('desligado', !v.ligado); chave.por(v.ligado); topo.children[1].textContent = v.ligado ? 'Ligado' : 'Desligado';
      frase.replaceChildren(tipo === 'vida' ? 'Usar quando a vida chegar a ' : 'Usar quando o SP chegar a ', el('', `${v.porcento}%`, 'b')); trilho.por(v.porcento);
      if (!trilho.arrastando) casas.replaceChildren(...[null, ...curam(tipo).filter((id) => quantos(j, id) || id === v.item)].map((id) => { // arrastando, só o número muda
        const b = el('casa', '', 'button'), nome = id ? ITEM[id].nome : 'O mais fraco que sirva'; if (id) b.append(desenhoDoItem(id), el('rotulo', nome, 'span'), el('canto', conta(quantos(j, id)), 'b')); else { b.classList.add('fraco'); b.append(el('rotulo', nome, 'span')); }
        b.classList.toggle('escolhida', id === v.item); b.setAttribute('aria-pressed', id === v.item); b.setAttribute('aria-label', nome); b.addEventListener('click', () => mudar({ item: id })); return b;
      }));
      resta.className = `resta${n ? n <= 5 ? ' pouco' : '' : ' acabou'}`; resta.textContent = n ? `${n === 1 ? 'Resta' : 'Restam'} ${conta(n)}` : v.item ? `Acabou: ${ITEM[v.item].nome}` : `Você não tem nada que recupere ${NOME_AUTO[tipo] === 'SP' ? 'SP' : 'vida'}`;
    }
    return mostrar;
  });
  function montar() { for (const m of blocos) m(); }
  return janela;
}
