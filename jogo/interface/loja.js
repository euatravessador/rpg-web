// Loja: comprar o que está na vitrine e vender itens, materiais e armas.
import { ARMAS } from '../regras/classes.js';
import { LOJA, PRECOS, precoDaArma, quantos } from '../regras/itens.js';
import { ITEM, abas, contador, desenhoDoItem, ehItem, fichaDoItem, meus, moeda, patacas } from './bolsa.js';
import { conta, criarJanela, el } from './janela.js';
import { linhaDaArma } from './mochila.js';

const TODOS = ['comida-vida', 'comida-sp', 'frasco', 'uso', 'material', 'chefe', 'base'];

// comprar(id, n), vender(id, n) e venderArma(n): fazem, salvam e devolvem { ok, texto }.
export function criarLoja({ jogador, comprar, vender, venderArma }) {
  const janela = criarJanela({ id: 'loja', titulo: 'Loja', montar, miolo: '<div class="abas"></div><div class="meio"><div class="rola"></div><div class="ficha-item" hidden></div></div><p class="recado" role="status"></p>' });
  const { q } = janela, bolso = el('bolso'); q('header h2').after(bolso); let aba = 'comprar', escolhido = null;
  const ver = abas(q('.abas'), { comprar: 'Comprar', vender: 'Vender itens', armas: 'Vender armas' }, (id) => { aba = id; escolhido = null; dizer(); mostrar(); q('.rola').scrollTop = 0; });
  function dizer(r) { q('.recado').textContent = r?.texto ?? ''; q('.recado').classList.toggle('bom', !!r?.ok); }
  function montar() { ver(aba); }
  function fazer(r) { mostrar(); dizer(r); }
  const custo = (id) => (ehItem(id) ? PRECOS[id] : precoDaArma(id)).compra;
  function linha(id, preco, nota) { // item em linha, com preço
    const b = el('linha produto', '', 'button'), texto = el('texto'); texto.append(el('nome', ITEM[id].nome, 'span'), el('nota', nota, 'small')); b.append(desenhoDoItem(id), texto, moeda(preco)); return b;
  }
  function mostrar() {
    const j = jogador(), lista = q('.rola'), ficha = q('.ficha-item'), comprando = aba === 'comprar'; bolso.replaceChildren(moeda(j.patacas));
    lista.className = 'rola produtos'; ficha.hidden = true;
    if (aba === 'armas') {
      const armas = j.itens.filter((i) => Object.hasOwn(ARMAS, i.id));
      lista.replaceChildren(...armas.map((i) => {
        const l = linhaDaArma(i, j); if (i.n === j.arma) { l.classList.add('na-mao'); l.append(el('usando', 'Equipada', 'span')); return l; }
        // Arma não volta: o primeiro toque pergunta, o segundo vende.
        const ganha = precoDaArma(i.id, i.mais).venda, b = el('botao vende', '', 'button'); b.append(el('', 'Vender', 'span'), moeda(ganha)); b.setAttribute('aria-label', `Vender ${ARMAS[i.id].nome} +${i.mais} por ${patacas(ganha)}`);
        b.addEventListener('click', () => { if (!b.classList.contains('certeza-venda')) { for (const o of lista.querySelectorAll('.certeza-venda')) { o.classList.remove('certeza-venda'); o.firstChild.textContent = 'Vender'; } b.classList.add('certeza-venda'); b.firstChild.textContent = 'Confirma?'; } else fazer(venderArma(i.n)); });
        l.append(b); return l;
      }));
      return;
    }
    const ids = comprando ? LOJA : meus(j, TODOS); if (!ids.includes(escolhido)) escolhido = null;
    lista.replaceChildren(...(ids.length ? ids.map((id) => {
      let b;
      if (ehItem(id)) b = linha(id, comprando ? custo(id) : PRECOS[id].venda, `Você tem ${conta(quantos(j, id))}`);
      else { b = el('', '', 'button'); b.append(...linhaDaArma({ id, mais: 0 }, j).childNodes, moeda(custo(id))); b.className = 'linha produto arma'; }
      if (comprando) b.classList.toggle('caro', custo(id) > j.patacas); b.classList.toggle('escolhida', id === escolhido); b.setAttribute('aria-pressed', id === escolhido);
      b.addEventListener('click', () => { escolhido = id === escolhido ? null : id; dizer(); mostrar(); }); return b;
    }) : [el('vazio', 'Você não tem nada para vender agora.', 'p')]));
    if (!escolhido) return;
    const id = escolhido, arma = !ehItem(id), tem = arma ? 0 : quantos(j, id), cada = comprando ? custo(id) : PRECOS[id].venda, maximo = comprando ? Math.min(arma ? 1 : 999, Math.floor(j.patacas / cada)) : tem, ok = el('botao', '', 'button'); let n = 1;
    ok.addEventListener('click', () => fazer(comprando ? comprar(id, n) : vender(id, n)));
    const pe = maximo < 1 ? [el('falta', `Faltam ${patacas(cada - j.patacas)}`, 'p')] : [...(maximo > 1 ? [contador(maximo, (v) => { n = v; ok.textContent = `${comprando ? 'Comprar' : 'Vender'} ${conta(n)} por ${conta(n * cada)}`; })] : []), ok];
    if (maximo === 1) ok.textContent = `${comprando ? 'Comprar' : 'Vender'} por ${conta(cada)}`;
    if (!comprando && tem > 1) { const t = el('botao claro todos', `Vender todos deste (${conta(tem)}) por ${conta(tem * cada)}`, 'button'); t.addEventListener('click', () => fazer(vender(id, tem))); pe.push(t); }
    ficha.hidden = false; if (arma) ficha.replaceChildren(el('nome', ARMAS[id].nome, 'b'), ...pe); else fichaDoItem(ficha, id, pe, `${comprando ? 'Custa' : 'Vende por'} ${patacas(cada)}`);
    lista.querySelector('.escolhida').scrollIntoView({ block: 'nearest' });
  }
  return janela;
}
