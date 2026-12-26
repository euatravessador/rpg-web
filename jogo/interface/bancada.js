// Bancada: cada receita com o que o jogador tem e o que falta.
import { RECEITAS, quantos, vezesQueDa } from '../regras/itens.js';
import { ITEM, desenhoDoItem, paraQue } from './bolsa.js';
import { conta, criarJanela, el } from './janela.js';

// fabricar(receita, vezes): faz, salva e devolve { ok, texto }.
export function criarBancada({ jogador, fabricar }) {
  const janela = criarJanela({ id: 'bancada', titulo: 'Bancada', montar: () => { ordem = null; dizer(); mostrar(); }, miolo: '<div class="rola"></div><p class="recado" role="status"></p>' });
  const { q } = janela; let ordem = null; // a ordem só muda ao abrir: a receita não foge do dedo
  const dizer = (r) => { q('.recado').textContent = r?.texto ?? ''; q('.recado').classList.toggle('bom', !!r?.ok); };
  function mostrar() {
    const j = jogador(); ordem ??= Object.keys(RECEITAS).sort((a, b) => (vezesQueDa(j, b) > 0) - (vezesQueDa(j, a) > 0));
    q('.rola').replaceChildren(...ordem.map((r) => {
      const { faz, n, gasta } = RECEITAS[r], da = vezesQueDa(j, r), linha = el('receita'), topo = el('topo'), texto = el('texto'), pecas = el('pecas'), botoes = el('botoes');
      texto.append(el('nome', `${ITEM[faz].nome}${n > 1 ? ` x${n}` : ''}`, 'b'), el('faz', paraQue(faz, true), 'small')); topo.append(desenhoDoItem(faz), texto, el('vezes', da ? `Dá ${conta(da)} ${da === 1 ? 'vez' : 'vezes'}` : 'Falta material', 'span'));
      for (const [id, pede] of Object.entries(gasta)) { const p = el('peca-receita'), tem = quantos(j, id); p.classList.toggle('falta', tem < pede); p.append(desenhoDoItem(id, 64), el('', ITEM[id].nome, 'span'), el('', `${conta(tem)}/${pede}`, 'b')); pecas.append(p); }
      const fazer = (vezes) => { const f = fabricar(r, vezes); mostrar(); dizer(f.ok ? { ok: true, texto: `Pronto: ${conta(n * vezes)} ${ITEM[faz].nome}` } : f); };
      const um = el('botao', 'Fazer 1', 'button'), todos = el('botao claro', da > 1 ? `Fazer ${conta(da)}` : 'Fazer tudo', 'button'); um.disabled = !da; todos.disabled = da < 2; um.setAttribute('aria-label', `Fabricar ${ITEM[faz].nome} uma vez`);
      um.addEventListener('click', () => fazer(1)); todos.addEventListener('click', () => fazer(da)); botoes.append(um, todos); linha.classList.toggle('da', da > 0); linha.append(topo, pecas, botoes); return linha;
    }));
  }
  return janela;
}
