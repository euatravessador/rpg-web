// Mochila: armas, itens de usar, materiais e pedras. Vender é na loja.
import { ARMAS, CLASSES, forcaDaArma } from '../regras/classes.js';
import { bichinhosDoJogador } from '../regras/bichinhos.js';
import { ataqueDaArma } from '../regras/progresso.js';
import { armaNaMao } from '../regras/jogador.js';
import { MAIS_MAXIMO, PEDRAS } from '../regras/aprimorar.js';
import { quantos } from '../regras/itens.js';
import { icone as iconeArma } from '../armas/armas.js';
import { icone as iconePedra, pronto as pedrasProntas } from '../itens/pedras.js';
import { abas, cabe, fichaDoItem, grade, meus, moeda, usavel } from './bolsa.js';
import { conta, criarJanela, el } from './janela.js';

export const quemUsa = (tipo) => Object.values(CLASSES).find((c) => c.id !== 'peregrino' && c.tipo === tipo).nome;
const guardados = new Map(); // desenho da arma, feito uma vez
export function desenhoDaArma(id, lado) {
  const chave = `${id} ${lado}`; if (!guardados.has(chave)) guardados.set(chave, iconeArma(id, lado));
  const de = guardados.get(chave), c = document.createElement('canvas'); c.width = c.height = lado; c.getContext('2d').drawImage(de, 0, 0); return c;
}

const SEM = { usar: 'Nada para usar por enquanto. Os monstros soltam comida, e a loja vende frascos.', materiais: 'Nenhum material ainda. Os monstros soltam bastante.' };
const TROCA = 7; // igual a TROCA de aprimorar.js, que não exporta
const PEDRA = {
  bless: `Sobe a arma até o +${TROCA} e nunca falha.`, soul: `Sobe a arma do +${TROCA} ao +${MAIS_MAXIMO}. Se falhar, ela volta ao +0.`, esmeralda: `Sobe qualquer arma até o +${MAIS_MAXIMO} e nunca falha.`,
};
const forca = (i) => ataqueDaArma(ARMAS[i.id], i.mais);
const serve = (i, j) => ARMAS[i.id].tipo === CLASSES[j.classe].tipo && ARMAS[i.id].nivel <= j.nivel;
// i: { n, id, mais }. Ao lado do ataque vai a diferença para a arma equipada, só entre armas da mesma classe.
export function linhaDaArma(i, j) {
  const a = ARMAS[i.id], linha = el('linha arma'), quadro = el('quadro'), texto = el('texto'), nome = el('nome'), mais = el('mais', `+${i.mais}`, 'b'), ataque = el('ataque', `Ataque ${conta(forca(i))} `), pede = el('pede', '', 'small'), mao = armaNaMao(j);
  quadro.append(desenhoDaArma(i.id, 104)); mais.dataset.cor = i.mais >= 12 ? 'vermelho' : i.mais >= 5 ? 'azul' : ''; nome.append(el('', `[${a.rank}]`, 'b'), el('', a.nome, 'span'), mais);
  if (mao && i.n !== mao.n && ARMAS[mao.id].tipo === a.tipo) { const d = forca(i) - forca(mao), c = el(d > 0 ? 'melhor' : d < 0 ? 'pior' : 'igual', d ? `${d > 0 ? '▲' : '▼'} ${conta(Math.abs(d))}` : 'igual', 'b'); c.setAttribute('aria-label', d ? `${conta(Math.abs(d))} ${d > 0 ? 'a mais' : 'a menos'} que a equipada` : 'igual à equipada'); ataque.append(c); }
  const classe = el('', quemUsa(a.tipo), 'span'), nivel = el('', `Nível ${a.nivel}`, 'span'); classe.classList.toggle('nao', a.tipo !== CLASSES[j.classe].tipo); nivel.classList.toggle('nao', a.nivel > j.nivel); pede.append(classe, nivel);
  const { ideal, potencia } = forcaDaArma(j.nivel, i.id, CLASSES[j.classe].tipo), fraca = a.tipo === CLASSES[j.classe].tipo && potencia < 1;
  texto.append(nome, ataque, pede); if (fraca) texto.append(el('nao', `Só ${Math.round(potencia * 100)}% do dano: seu nível pede rank ${ideal}`, 'small')); linha.append(quadro, texto); return linha;
}

// jogador(): o jogador salvo. equipar(n) e usar(id): fazem, salvam e devolvem { ok, texto }. Pena e isca fecham a mochila: o resto acontece no mapa.
// atalho(id), se vier: fecha a mochila e leva ao painel dos botões, com o item já escolhido.
export function criarMochila({ jogador, equipar, usar, atalho, chamar }) { // chamar(id | null): põe ou tira o bichinho
  const janela = criarJanela({ id: 'mochila', titulo: 'Mochila', montar, aoFechar: () => olhar(jogador()), miolo: '<div class="abas"></div><div class="meio"><div class="rola"></div><div class="ficha-item" hidden></div></div><p class="recado" role="status"></p>' });
  const { q } = janela, bolso = el('bolso'); q('header h2').after(bolso); let aba = 'armas', escolhido = null;
  const ver = abas(q('.abas'), { armas: 'Armas', bichos: 'Bichinhos', usar: 'Usar', materiais: 'Materiais', pedras: 'Pedras' }, (id) => { aba = id; escolhido = null; dizer(); mostrar(); q('.rola').scrollTop = 0; });
  function dizer(r) { q('.recado').textContent = r?.texto ?? ''; q('.recado').classList.toggle('bom', !!r?.ok); }
  function montar() { ver(aba); }
  function mostrar() {
    const j = jogador(); bolso.replaceChildren(moeda(j.patacas)); q('.ficha-item').hidden = true; q('.rola').className = `rola ${SEM[aba] ? 'casas' : 'armas'}`;
    if (aba === 'armas') armas(j); else if (aba === 'bichos') bichos(j); else if (aba === 'pedras') pedras(j); else itens(j);
  }
  function itens(j) {
    const lista = q('.rola'), ficha = q('.ficha-item'), ids = meus(j, aba); if (!ids.includes(escolhido)) escolhido = null;
    grade(lista, ids, { escolhido, vazio: SEM[aba], grupos: aba === 'materiais', canto: (id) => cabe(quantos(j, id)), tocar(id) { escolhido = id === escolhido ? null : id; dizer(); mostrar(); } });
    if (!escolhido) return;
    const id = escolhido, botoes = [];
    if (usavel(id)) {
      const b = el('botao', 'Usar', 'button'), dupla = el('dupla'); b.disabled = !usar; dupla.append(b); botoes.push(dupla);
      b.addEventListener('click', () => { const r = usar(id); if (r.acao) return janela.fechar(); mostrar(); dizer(r); });
      if (atalho) { const a = el('botao claro', 'Pôr no atalho', 'button'); a.addEventListener('click', () => { janela.fechar(); atalho(id); }); dupla.append(a); }
    }
    ficha.hidden = false; fichaDoItem(ficha, id, botoes); lista.querySelector('.escolhida').scrollIntoView({ block: 'nearest' });
  }
  function pedras(j) {
    q('.rola').replaceChildren(...Object.values(PEDRAS).map((p) => {
      const linha = el('linha pedra'), quadro = el('quadro'), texto = el('texto'), n = j.pedras[p.id]; quadro.append(iconePedra(p.id, 104, 0.6));
      texto.append(el('nome', p.nome), el('diz', PEDRA[p.id], 'small')); linha.append(quadro, texto, el('tem', `x${cabe(n)}`, 'b')); linha.classList.toggle('falta', !n); return linha;
    }), el('dica', 'Leve a pedra e a arma ao Aprimorador, na cidade.', 'p'));
  }
  function bichos(j) {
    const meus = bichinhosDoJogador(j);
    q('.rola').replaceChildren(...(meus.length ? meus.map((b) => {
      const linha = el('linha arma'), quadro = el('quadro', b.nome[0]), texto = el('texto'), nome = el('nome'), botao = el('botao', b.ativo ? 'Guardar' : 'Chamar', 'button');
      nome.append(el('', b.nome, 'span'), el('mais', `+${b.mais}`, 'b')); texto.append(nome, el('', ['Filhote', 'Crescido', 'Desperto'][b.forma], 'small'));
      if (!b.pode) texto.append(el('nao', 'É de outra classe', 'small')); botao.disabled = !b.pode || !chamar; linha.classList.toggle('na-mao', b.ativo);
      botao.addEventListener('click', () => { const r = chamar(b.ativo ? null : b.id); mostrar(); dizer(r); }); linha.append(quadro, texto, botao); return linha;
    }) : [el('vazio', 'Você ainda não tem bichinho.', 'p')]));
  }
  function armas(j) {
    const nota = (i) => (i.n === j.arma ? 2 : serve(i, j) ? 1 : 0);
    q('.rola').replaceChildren(...j.itens.filter((i) => Object.hasOwn(ARMAS, i.id)).sort((x, y) => nota(y) - nota(x) || forca(y) - forca(x)).map((i) => {
      const linha = linhaDaArma(i, j);
      if (i.n === j.arma) { linha.classList.add('na-mao'); linha.append(el('usando', 'Equipada', 'span')); return linha; }
      const b = el('botao', 'Equipar', 'button'); b.disabled = !serve(i, j); b.setAttribute('aria-label', `Equipar ${ARMAS[i.id].nome} +${i.mais}`);
      b.addEventListener('click', () => { const r = equipar(i.n); mostrar(); dizer(r); if (r.ok) q('.rola').scrollTop = 0; }); linha.append(b); return linha;
    }));
  }
  // Novidade: um tipo de item, uma pedra ou uma arma que apareceu desde a última vez que a mochila fechou.
  const tudo = (j) => [...Object.keys(j.mochila), ...j.itens.map((i) => `arma ${i.n}`), ...Object.keys(j.pedras).filter((id) => j.pedras[id])];
  let dono = null, vistos = new Set();
  function olhar(j) { dono = j; vistos = new Set(tudo(j)); }
  pedrasProntas.then(() => { if (janela.aberto && aba === 'pedras') mostrar(); });
  Object.defineProperty(janela, 'novidade', { get() { const j = jogador(); if (j !== dono) olhar(j); return tudo(j).some((x) => !vistos.has(x)); } });
  return janela;
}
