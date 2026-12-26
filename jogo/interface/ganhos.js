// "+3 Casca de Tatu": o que foi pego do chão, juntando iguais enquanto o aviso está na tela.
import { ARMAS } from '../regras/classes.js';
import { PEDRAS } from '../regras/aprimorar.js';
import { icone as iconePedra } from '../itens/pedras.js';
import { PRECOS } from '../regras/itens.js';
import { ITEM, desenhoDoItem, ehItem } from './bolsa.js';
import { conta, el } from './janela.js';
import { desenhoDaArma } from './mochila.js';

const RARO = 200, FICA = 2600, CABEM = 4, vivos = new Map(); let caixa = null;
// id: de item, pedra ou arma. n: quantos. Devolve nada.
export function pegou(id, n = 1) {
  if (!caixa) { caixa = el('ganhos'); caixa.id = 'ganhos'; caixa.setAttribute('role', 'status'); document.getElementById('rotulos').after(caixa); }
  let g = vivos.get(id);
  if (!g) {
    const pedra = Object.hasOwn(PEDRAS, id), arma = !pedra && Object.hasOwn(ARMAS, id), raro = pedra || arma || (ehItem(id) && PRECOS[id].venda >= RARO), e = el(`ganho${raro ? ' raro' : ''}`);
    e.append(pedra ? iconePedra(id, 56, 0.6) : arma ? desenhoDaArma(id, 56) : desenhoDoItem(id, 56), el('', '', 'b'), el('', pedra ? PEDRAS[id].nome : arma ? ARMAS[id].nome : ITEM[id].nome, 'span'));
    g = { e, n: 0 }; vivos.set(id, g); caixa.append(e); if (vivos.size > CABEM) tirar(vivos.keys().next().value);
  }
  g.n += n; g.e.children[1].textContent = `+${conta(g.n)}`; clearTimeout(g.some); g.some = setTimeout(() => tirar(id), FICA);
}
function tirar(id) { const g = vivos.get(id); clearTimeout(g.some); vivos.delete(id); g.e.remove(); }
