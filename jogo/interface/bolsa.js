// O que Mochila, Loja, Bancada, Uso automático e atalhos têm em comum: nomes, desenhos, quadradinhos e a ficha do item.
import { EFEITOS, PRECOS, RECEITAS, quantos } from '../regras/itens.js';
import { ITENS, TIPOS, icone } from '../itens/itens.js';
import { conta, el } from './janela.js';

export const ITEM = Object.fromEntries(ITENS.map((i) => [i.id, i]));
export const ehItem = (id) => typeof id === 'string' && Object.hasOwn(ITEM, id);
export const usavel = (id) => ehItem(id) && Object.hasOwn(EFEITOS, id);
export const desenhoDoItem = (id, lado = 96) => icone(id, lado);
export const NOME_AUTO = { vida: 'Vida', sp: 'SP' };
export const curam = (tipo) => Object.keys(EFEITOS).filter((id) => EFEITOS[id][tipo]).sort((a, b) => EFEITOS[a][tipo] - EFEITOS[b][tipo]); // do mais fraco ao mais forte
// O que o botão rápido (e o uso automático) gasta: o escolhido ou o mais fraco que o jogador tem.
export const daVez = (j, tipo) => j.auto?.[tipo].item ?? curam(tipo).find((id) => quantos(j, id)) ?? null;
export const meus = (j, de) => (de === 'materiais' ? ITENS.filter((i) => !usavel(i.id)) : de === 'usar' ? ITENS.filter((i) => usavel(i.id)) : ITENS).filter((i) => quantos(j, i.id)).map((i) => i.id); // de: 'usar', 'materiais' ou nada para tudo
export const cabe = (n) => (n > 999 ? '999+' : String(n)); // no cantinho do desenho
export const patacas = (n) => `${conta(n)} ${n === 1 ? 'pataca' : 'patacas'}`;
export const moeda = (n) => { const m = el('moeda'); m.append(el('disco', '', 'i'), el('', conta(n), 'b')); m.setAttribute('aria-label', patacas(n)); return m; };

// soUso: sem as receitas em que entra.
export function paraQue(id, soUso) {
  const e = EFEITOS[id], linhas = [];
  if (e?.vida) linhas.push(`Recupera ${Math.round(e.vida * 100)}% da vida.`);
  if (e?.sp) linhas.push(`Recupera ${Math.round(e.sp * 100)}% do SP.`);
  if (e?.estado) linhas.push(`${e.texto}.`);
  if (soUso) return linhas.join(' ');
  const faz = [...new Set(Object.values(RECEITAS).filter((r) => r.gasta[id]).map((r) => ITEM[r.faz].nome))];
  if (faz.length) linhas.push(`Na bancada faz: ${faz.join(', ')}.`);
  return linhas.join(' ');
}

// ids: o que mostrar. canto(id): texto do canto. Toque chama tocar(id). grupos: põe o nome de cada grupo de TIPOS antes dos seus.
export function grade(caixa, ids, { escolhido, canto, tocar, vazio, grupos }) {
  let grupo = null;
  caixa.replaceChildren(...(ids.length ? ids.flatMap((id) => {
    const b = el('casa', '', 'button'); b.append(desenhoDoItem(id), el('rotulo', ITEM[id].nome, 'span'), el('canto', canto(id), 'b'));
    b.classList.toggle('escolhida', id === escolhido); b.setAttribute('aria-pressed', id === escolhido); b.setAttribute('aria-label', `${ITEM[id].nome}, ${canto(id)}`); b.addEventListener('click', () => tocar(id));
    if (!grupos || ITEM[id].tipo === grupo) return [b]; grupo = ITEM[id].tipo; return [el('grupo', TIPOS[grupo], 'h3'), b];
  }) : [el('vazio', vazio, 'p')]));
}

// Ficha do item escolhido; `abaixo` são os botões de cada tela.
export function fichaDoItem(caixa, id, abaixo, preco = PRECOS[id].venda ? `Vende por ${patacas(PRECOS[id].venda)}` : 'Não se vende') {
  const topo = el('topo'), texto = el('texto'); texto.append(el('nome', ITEM[id].nome, 'b'), el('preco', preco, 'span'));
  topo.append(desenhoDoItem(id, 120), texto); caixa.replaceChildren(topo, el('diz', ITEM[id].descricao, 'p'), ...(paraQue(id) ? [el('serve', paraQue(id), 'p')] : []), ...abaixo);
}

// − quantidade + e Tudo. aoMudar(n) roda também na montagem.
export function contador(maximo, aoMudar) {
  const caixa = el('contador'), menos = el('botao claro', '−', 'button'), mais = el('botao claro', '+', 'button'), tudo = el('botao claro', 'Tudo', 'button'), n = el('n', '', 'output'); let v = 1;
  menos.setAttribute('aria-label', 'Menos um'); mais.setAttribute('aria-label', 'Mais um'); tudo.setAttribute('aria-label', 'O máximo');
  const por = (x) => { v = Math.max(1, Math.min(maximo, x)); n.textContent = conta(v); menos.disabled = v <= 1; mais.disabled = tudo.disabled = v >= maximo; aoMudar(v); };
  segurar(menos, () => por(v - 1)); segurar(mais, () => por(v + 1)); tudo.addEventListener('click', () => por(maximo));
  caixa.append(menos, n, mais, tudo); por(1); return caixa;
}

// Um toque faz uma vez; segurar repete, cada vez mais rápido. Rolar a lista por cima do botão não conta.
export function segurar(botao, fazer) {
  let relogio = 0, repetiu = false, x = 0, y = 0;
  const parar = () => { clearTimeout(relogio); relogio = 0; };
  botao.addEventListener('pointerdown', (e) => {
    if (e.button) return; parar(); repetiu = false; x = e.clientX; y = e.clientY; let passo = 150;
    relogio = setTimeout(function de_novo() { if (botao.disabled || !botao.isConnected || !botao.offsetWidth) return parar(); repetiu = true; fazer(); passo = Math.max(35, passo * 0.9); relogio = setTimeout(de_novo, passo); }, 380);
  });
  botao.addEventListener('pointermove', (e) => { if (relogio && Math.hypot(e.clientX - x, e.clientY - y) > 12) parar(); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) botao.addEventListener(n, parar);
  botao.addEventListener('contextmenu', (e) => e.preventDefault());
  botao.addEventListener('click', () => { if (!repetiu) fazer(); repetiu = false; });
}

export function abas(caixa, nomes, trocar) {
  const botoes = Object.entries(nomes).map(([id, nome]) => { const b = el('aba', nome, 'button'); b.dataset.aba = id; b.setAttribute('role', 'tab'); b.addEventListener('click', () => ver(id)); return b; });
  caixa.className = 'abas'; caixa.setAttribute('role', 'tablist'); caixa.replaceChildren(...botoes);
  function ver(id) { for (const b of botoes) b.setAttribute('aria-selected', b.dataset.aba === id); trocar(id); }
  return ver;
}
