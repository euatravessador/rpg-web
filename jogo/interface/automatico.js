// Uso automático: em que porcentagem de vida e de SP o jogo usa um item sozinho, e qual.
import { quantos } from '../regras/itens.js';
import { ITEM, NOME_AUTO, curam, desenhoDoItem } from './bolsa.js';
import { conta, criarJanela, el } from './janela.js';

const MENOR = 10, MAIOR = 90, PASSO = 5;

// jogador(): o jogador salvo; muda j.auto e chama guardar(). ponto: o de tela.js.
export function criarAutomatico({ jogador, guardar, ponto }) {
  const janela = criarJanela({ id: 'automatico', titulo: 'Uso automático', miolo: '<p class="diz">O jogo usa o item sozinho quando sua vida ou seu SP fica baixo.</p><div class="rola"></div>', montar });
  const blocos = Object.keys(NOME_AUTO).map((tipo) => {
    const raiz = el(`bloco ${tipo}`), topo = el('topo'), chave = el('chave', '', 'button'), corpo = el('corpo'), frase = el('frase', '', 'p'), trilho = el('trilho'), casas = el('casas'), resta = el('resta', '', 'p');
    const a = () => jogador().auto[tipo], mudar = (o) => { Object.assign(a(), o); guardar(); mostrar(); };
    chave.setAttribute('role', 'switch'); chave.append(el('', '', 'i')); chave.setAttribute('aria-label', `Usar ${NOME_AUTO[tipo]} sozinho`); chave.addEventListener('click', () => mudar({ ligado: !a().ligado }));
    trilho.append(el('cheio', '', 'i'), el('bola', '', 'b')); trilho.tabIndex = 0; trilho.setAttribute('role', 'slider'); trilho.setAttribute('aria-valuemin', MENOR); trilho.setAttribute('aria-valuemax', MAIOR); trilho.setAttribute('aria-label', `Porcentagem de ${NOME_AUTO[tipo]}`);
    topo.append(el('', NOME_AUTO[tipo], 'h3'), el('estado', '', 'span'), chave); corpo.append(frase, trilho, casas, resta); raiz.append(topo, corpo); janela.q('.rola').append(raiz);

    // O dedo pega em qualquer lugar do trilho; só salva ao soltar.
    let dedo = null;
    const por = (e) => { const r = trilho.getBoundingClientRect(), p = ponto(r.left, r.top), q = ponto(r.right, r.bottom), de = Math.min(p.x, q.x) + 22, ate = Math.max(p.x, q.x) - 22, k = (ponto(e.clientX, e.clientY).x - de) / (ate - de);
      a().porcento = Math.max(MENOR, Math.min(MAIOR, Math.round((MENOR + k * (MAIOR - MENOR)) / PASSO) * PASSO)); mostrar(); };
    trilho.addEventListener('pointerdown', (e) => { if (dedo !== null || e.button) return; dedo = e.pointerId; try { trilho.setPointerCapture(dedo); } catch { /* já saiu */ } por(e); });
    trilho.addEventListener('pointermove', (e) => { if (e.pointerId === dedo) por(e); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) trilho.addEventListener(n, (e) => { if (e.pointerId === dedo) { dedo = null; guardar(); } });
    trilho.addEventListener('keydown', (e) => { const d = { ArrowLeft: -PASSO, ArrowDown: -PASSO, ArrowRight: PASSO, ArrowUp: PASSO }[e.key]; if (d) { e.preventDefault(); mudar({ porcento: Math.max(MENOR, Math.min(MAIOR, a().porcento + d)) }); } });

    function mostrar() {
      const j = jogador(), v = a(), total = curam(tipo).reduce((s, id) => s + quantos(j, id), 0), n = v.item ? quantos(j, v.item) : total;
      raiz.classList.toggle('desligado', !v.ligado); chave.setAttribute('aria-checked', v.ligado); topo.children[1].textContent = v.ligado ? 'Ligado' : 'Desligado';
      frase.replaceChildren(tipo === 'vida' ? 'Usar quando a vida chegar a ' : 'Usar quando o SP chegar a ', el('', `${v.porcento}%`, 'b')); trilho.style.setProperty('--k', (Math.max(MENOR, Math.min(MAIOR, v.porcento)) - MENOR) / (MAIOR - MENOR)); trilho.setAttribute('aria-valuenow', v.porcento);
      if (dedo === null) casas.replaceChildren(...[null, ...curam(tipo).filter((id) => quantos(j, id) || id === v.item)].map((id) => { // arrastando, só o número muda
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
