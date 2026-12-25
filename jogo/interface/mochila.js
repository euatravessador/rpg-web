// Mochila: armas e pedras, itens de usar e materiais. Vender é na loja.
import { ARMAS, CLASSES } from '../regras/classes.js';
import { ataqueDaArma } from '../regras/progresso.js';
import { PEDRAS } from '../regras/aprimorar.js';
import { icone as iconeArma } from '../armas/armas.js';
import { icone as iconePedra, pronto as pedrasProntas } from '../itens/pedras.js';
import { abas, fichaDoItem, grade, meus, moeda, usavel } from './bolsa.js';
import { quantos } from '../regras/itens.js';
import { criarJanela, el } from './janela.js';

export const quemUsa = (tipo) => Object.values(CLASSES).find((c) => c.id !== 'peregrino' && c.tipo === tipo).nome;
const guardados = new Map(); // desenho da arma, feito uma vez
export function desenhoDaArma(id, lado) {
  const chave = `${id} ${lado}`; if (!guardados.has(chave)) guardados.set(chave, iconeArma(id, lado));
  const de = guardados.get(chave), c = document.createElement('canvas'); c.width = c.height = lado; c.getContext('2d').drawImage(de, 0, 0); return c;
}

const ABAS = { armas: ['Armas'], itens: ['Itens', ['comida-vida', 'comida-sp', 'frasco', 'uso'], 'Nada para usar por enquanto. Os monstros soltam comida, e a loja vende frascos.'], materiais: ['Materiais', ['material', 'chefe', 'base'], 'Nenhum material ainda. Os monstros soltam bastante.'] };
export function linhaDaArma(i, j) { // i: { n, id, mais }
  const a = ARMAS[i.id], linha = el('linha arma'), quadro = el('quadro'), texto = el('texto'), nome = el('nome'), mais = el('mais', `+${i.mais}`, 'b'), pede = el('pede', '', 'small');
  quadro.append(desenhoDaArma(i.id, 104)); mais.dataset.cor = i.mais >= 12 ? 'vermelho' : i.mais >= 5 ? 'azul' : ''; nome.append(el('', a.nome, 'span'), mais);
  const classe = el('', quemUsa(a.tipo), 'span'), nivel = el('', `Nível ${a.nivel}`, 'span'); classe.classList.toggle('nao', a.tipo !== CLASSES[j.classe].tipo); nivel.classList.toggle('nao', a.nivel > j.nivel); pede.append(classe, nivel);
  texto.append(nome, el('ataque', `Ataque ${ataqueDaArma(a, i.mais)}`), pede); linha.append(quadro, texto); return linha;
}

// jogador(): o jogador salvo. equipar(n) e usar(id): fazem, salvam e devolvem { ok, texto }. Pena e isca fecham a mochila: o resto acontece no mapa.
export function criarMochila({ jogador, equipar, usar }) {
  const janela = criarJanela({ id: 'mochila', titulo: 'Mochila', montar, miolo: '<div class="abas"></div><div class="meio"><div class="pedras"></div><div class="rola"></div><div class="ficha-item" hidden></div></div><p class="recado" role="status"></p>' });
  const { q } = janela, bolso = el('bolso'); q('header h2').after(bolso); let aba = 'armas', escolhido = null;
  const ver = abas(q('.abas'), Object.fromEntries(Object.entries(ABAS).map(([id, [nome]]) => [id, nome])), (id) => { aba = id; escolhido = null; q('.recado').textContent = ''; mostrar(); q('.rola').scrollTop = 0; });
  function montar() { q('.recado').textContent = ''; ver(aba); }
  function mostrar() {
    const j = jogador(), [, tipos, vazio] = ABAS[aba], lista = q('.rola'), ficha = q('.ficha-item');
    bolso.replaceChildren(moeda(j.patacas ?? 0)); q('.pedras').hidden = aba !== 'armas'; lista.className = `rola ${tipos ? 'casas' : 'armas'}`;
    if (tipos) {
      const ids = meus(j, tipos); if (!ids.includes(escolhido)) escolhido = null;
      grade(lista, ids, { escolhido, vazio, canto: (id) => String(quantos(j, id)), tocar(id) { escolhido = id === escolhido ? null : id; q('.recado').textContent = ''; mostrar(); } });
      ficha.hidden = !escolhido; if (!escolhido) return;
      const b = el('botao', 'Usar', 'button'); b.disabled = !usar;
      b.addEventListener('click', () => { const r = usar(escolhido); if (r.acao) return janela.fechar(); mostrar(); q('.recado').textContent = r.texto; q('.recado').classList.toggle('bom', r.ok); });
      fichaDoItem(ficha, escolhido, usavel(escolhido) ? [b] : []); lista.querySelector('.escolhida').scrollIntoView({ block: 'nearest' }); return;
    }
    ficha.hidden = true;
    q('.pedras').replaceChildren(...Object.values(PEDRAS).map((p) => { const d = el('pedra'), n = j.pedras?.[p.id] ?? 0; d.append(iconePedra(p.id, 96, 0.6), el('', p.nome, 'span'), el('', `x${n}`, 'b')); d.classList.toggle('falta', !n); return d; }));
    const serve = (i) => ARMAS[i.id].tipo === CLASSES[j.classe].tipo && ARMAS[i.id].nivel <= j.nivel, forca = (i) => ataqueDaArma(ARMAS[i.id], i.mais);
    lista.replaceChildren(...j.itens.filter((i) => Object.hasOwn(ARMAS, i.id)).sort((x, y) => (y.n === j.arma) - (x.n === j.arma) || serve(y) - serve(x) || forca(y) - forca(x)).map((i) => {
      const linha = linhaDaArma(i, j);
      if (i.n === j.arma) { linha.classList.add('na-mao'); linha.append(el('usando', 'Equipada', 'span')); return linha; }
      const b = el('botao', 'Equipar', 'button'); b.disabled = !serve(i); b.setAttribute('aria-label', `Equipar ${ARMAS[i.id].nome} +${i.mais}`); b.addEventListener('click', () => { const r = equipar(i.n); mostrar(); q('.recado').classList.remove('bom'); q('.recado').textContent = r.ok ? '' : r.texto; }); linha.append(b); return linha;
    }));
  }
  pedrasProntas.then(() => { if (janela.aberto) mostrar(); });
  return janela;
}
