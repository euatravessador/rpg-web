// Loja: comprar o que está na vitrine e vender itens, materiais e armas.
import { ARMAS } from '../regras/classes.js';
import { LOJA, PRECOS, precoDaArma, quantos } from '../regras/itens.js';
import { ITEM, abas, contador, desenhoDoItem, ehItem, fichaDoItem, meus, moeda, patacas, usavel } from './bolsa.js';
import { conta, criarJanela, el } from './janela.js';
import { linhaDaArma } from './mochila.js';

const FIRME = 450; // ms até o "Confirma?" valer: dois toques seguidos sem querer não vendem a arma

// comprar(id, n), vender(id, n) e venderArma(n): fazem, salvam e devolvem { ok, texto, patacas }.
export function criarLoja({ jogador, comprar, vender, venderArma }) {
  const janela = criarJanela({ id: 'loja', titulo: 'Loja', montar, miolo: `<div class="abas"></div><button class="botao claro varios" type="button"></button><div class="meio"><div class="rola"></div><div class="ficha-item" hidden></div></div><p class="recado" role="status"></p>
    <div class="sair" role="alertdialog" aria-label="Confirmar venda" hidden><div class="folha"><h3></h3><p></p><div class="dupla"><button class="botao claro" type="button">Voltar</button><button class="botao" type="button">Vender</button></div></div></div>` });
  const { q } = janela, bolso = el('bolso'), pergunta = q('.sair'); q('header h2').after(bolso); let aba = 'comprar', escolhido = null, marcados = null; // marcados: Set de ids enquanto vende vários
  const ver = abas(q('.abas'), { comprar: 'Comprar', vender: 'Vender itens', armas: 'Vender armas' }, (id) => { aba = id; escolhido = marcados = null; dizer(); mostrar(); q('.rola').scrollTop = 0; });
  function dizer(r) { q('.recado').textContent = r?.texto ?? ''; q('.recado').classList.toggle('bom', !!r?.ok); }
  function montar() { pergunta.hidden = true; ver(aba); }
  function fazer(r) { mostrar(); dizer(r); }
  const vendaveis = (j, de) => meus(j, de).filter((id) => PRECOS[id].venda); // flecha não se vende
  const custo = (id) => (ehItem(id) ? PRECOS[id] : precoDaArma(id)).compra, ganho = (id) => PRECOS[id].venda;
  function linha(id, preco, nota) { // item em linha, com preço
    const b = el('linha produto', '', 'button'), texto = el('texto'); texto.append(el('nome', ITEM[id].nome, 'span'), el('nota', nota, 'small')); b.append(desenhoDoItem(id), texto, moeda(preco)); return b;
  }
  function mostrar() {
    const j = jogador(); bolso.replaceChildren(moeda(j.patacas)); q('.rola').className = 'rola produtos'; q('.ficha-item').hidden = true;
    q('.varios').hidden = aba !== 'vender' || vendaveis(j).length < 2; q('.varios').textContent = marcados ? 'Cancelar' : 'Vender vários de uma vez';
    if (aba === 'armas') armas(j); else if (marcados) varios(j); else itens(j);
  }
  function armas(j) {
    const lista = q('.rola');
    lista.replaceChildren(...j.itens.filter((i) => Object.hasOwn(ARMAS, i.id)).sort((x, y) => (y.n === j.arma) - (x.n === j.arma)).map((i) => {
      const l = linhaDaArma(i, j); if (i.n === j.arma) { l.classList.add('na-mao'); l.append(el('usando', 'Equipada', 'span')); return l; }
      // Arma não volta: o primeiro toque pergunta, o segundo vende.
      const ganha = precoDaArma(i.id, i.mais).venda, b = el('botao vende', '', 'button'); let desde = 0; b.append(el('', 'Vender', 'span'), moeda(ganha)); b.setAttribute('aria-label', `Vender ${ARMAS[i.id].nome} +${i.mais} por ${patacas(ganha)}`);
      b.addEventListener('click', (e) => {
        if (b.classList.contains('certeza-venda')) { if (e.timeStamp - desde > FIRME) fazer(venderArma(i.n)); return; }
        for (const o of lista.querySelectorAll('.certeza-venda')) { o.classList.remove('certeza-venda'); o.firstChild.textContent = 'Vender'; }
        desde = e.timeStamp; b.classList.add('certeza-venda'); b.firstChild.textContent = 'Confirma?';
      });
      l.append(b); return l;
    }));
  }
  function itens(j) {
    const lista = q('.rola'), ficha = q('.ficha-item'), comprando = aba === 'comprar', ids = comprando ? LOJA : vendaveis(j); if (!ids.includes(escolhido)) escolhido = null;
    lista.replaceChildren(...(ids.length ? ids.map((id) => {
      let b;
      if (ehItem(id)) b = linha(id, comprando ? custo(id) : ganho(id), `${PRECOS[id].lote ? `Maço de ${PRECOS[id].lote} · ` : ''}Você tem ${conta(quantos(j, id))}`);
      else { b = el('', '', 'button'); b.append(...linhaDaArma({ id, mais: 0 }, j).childNodes, moeda(custo(id))); b.className = 'linha produto arma'; }
      if (comprando) b.classList.toggle('caro', custo(id) > j.patacas); b.classList.toggle('escolhida', id === escolhido); b.setAttribute('aria-pressed', id === escolhido);
      b.addEventListener('click', () => { escolhido = id === escolhido ? null : id; dizer(); mostrar(); }); return b;
    }) : [el('vazio', 'Você não tem nada para vender agora.', 'p')]));
    if (!escolhido) return;
    const id = escolhido, arma = !ehItem(id), cada = comprando ? custo(id) : ganho(id), maximo = comprando ? Math.min(arma ? 1 : 999, Math.floor(j.patacas / cada)) : quantos(j, id), ok = el('botao', '', 'button'); let n = 1;
    ok.addEventListener('click', () => fazer(comprando ? comprar(id, n) : vender(id, n)));
    const diz = (v) => { n = v; ok.textContent = `${comprando ? 'Comprar' : 'Vender'}${maximo > 1 ? ` ${conta(n)}` : ''} por ${patacas(n * cada)}`; }; diz(1);
    const pe = maximo < 1 ? [el('falta', `Faltam ${patacas(cada - j.patacas)}`, 'p')] : maximo > 1 ? [contador(maximo, diz), ok] : [ok];
    ficha.hidden = false; if (arma) ficha.replaceChildren(el('nome', ARMAS[id].nome, 'b'), ...pe); else fichaDoItem(ficha, id, pe, `${comprando ? 'Custa' : 'Vende por'} ${patacas(cada)}${maximo > 1 && comprando ? ' cada' : ''}`);
    lista.querySelector('.escolhida').scrollIntoView({ block: 'nearest' });
  }

  // ---- Vários de uma vez: marca as pilhas, confere o total e confirma ----
  const total = (j) => [...marcados].reduce((s, id) => s + quantos(j, id) * ganho(id), 0);
  function varios(j) {
    const ids = vendaveis(j), materiais = vendaveis(j, 'materiais'), todos = materiais.length > 0 && materiais.every((id) => marcados.has(id)), ficha = q('.ficha-item');
    q('.rola').replaceChildren(...ids.map((id) => {
      const n = quantos(j, id), b = linha(id, n * ganho(id), `${conta(n)} por ${conta(ganho(id))} cada`), sim = marcados.has(id); b.prepend(el('marca', sim ? '✓' : '', 'i')); b.classList.toggle('escolhida', sim); b.setAttribute('aria-pressed', sim);
      b.addEventListener('click', () => { if (!marcados.delete(id)) marcados.add(id); mostrar(); }); return b;
    }));
    const marca = el('botao claro', todos ? 'Desmarcar materiais' : 'Marcar todos os materiais', 'button'), ok = el('botao', marcados.size ? `Vender ${conta(marcados.size)} ${marcados.size === 1 ? 'pilha' : 'pilhas'} por ${patacas(total(j))}` : 'Toque no que quer vender', 'button');
    marca.disabled = !materiais.length; ok.disabled = !marcados.size;
    marca.addEventListener('click', () => { for (const id of materiais) if (todos) marcados.delete(id); else marcados.add(id); mostrar(); });
    ok.addEventListener('click', () => {
      const nomes = [...marcados].map((id) => `${conta(quantos(j, id))} ${ITEM[id].nome}`), usa = [...marcados].filter(usavel).length;
      pergunta.querySelector('h3').textContent = `Vender por ${patacas(total(j))}?`;
      pergunta.querySelector('p').textContent = `${nomes.slice(0, 4).join(', ')}${nomes.length > 4 ? ` e mais ${nomes.length - 4}` : ''}.${usa ? ' Tem item de usar no meio.' : ''} A loja não devolve.`; pergunta.hidden = false;
    });
    ficha.hidden = false; ficha.replaceChildren(marca, ok);
  }
  q('.varios').addEventListener('click', () => { marcados = marcados ? null : new Set(); escolhido = null; dizer(); mostrar(); });
  const [volta, sim] = pergunta.querySelectorAll('button'); volta.addEventListener('click', () => { pergunta.hidden = true; });
  sim.addEventListener('click', () => {
    let ganhou = 0, pilhas = 0, erro = null; pergunta.hidden = true;
    for (const id of marcados) { const r = vender(id, quantos(jogador(), id)); if (r.ok) { ganhou += r.patacas; pilhas++; marcados.delete(id); } else erro = r; }
    if (!erro) marcados = null; fazer(erro ?? { ok: true, texto: `Vendeu ${conta(pilhas)} ${pilhas === 1 ? 'pilha' : 'pilhas'} por ${patacas(ganhou)}` });
  });
  return janela;
}
