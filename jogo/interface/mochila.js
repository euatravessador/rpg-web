// Mochila: o boneco cercado dos lugares do corpo e, embaixo, a grade de casas. Vender é na loja.
import { ARMAS, BICHINHOS, CLASSES, duasMaos, forcaDaArma, valorDoBichinho } from '../regras/classes.js';
import { casas, equipamento } from '../regras/mochila.js';
import { formaDoBichinho } from '../bichinhos/companheiro.js';
import { mostrarRetrato } from '../personagem/corpo/retrato.js';
import { iconeLugar } from './icones.js';
import { bichinhosDoJogador } from '../regras/bichinhos.js';
import { ataqueDaArma } from '../regras/progresso.js';
import { armaNaMao } from '../regras/jogador.js';
import { MAIS_MAXIMO, PEDRAS } from '../regras/aprimorar.js';
import { icone as iconeArma } from '../armas/armas.js';
import { icone as iconePedra, pronto as pedrasProntas } from '../itens/pedras.js';
import { ITEM, cabe, desenhoDoItem, fichaDoItem, moeda, usavel } from './bolsa.js';
import { conta, criarJanela, el } from './janela.js';

export const quemUsa = (tipo) => Object.values(CLASSES).find((c) => c.id !== 'peregrino' && c.tipo === tipo).nome;
const guardados = new Map(); // desenho da arma, feito uma vez
export function desenhoDaArma(id, lado) {
  const chave = `${id} ${lado}`; if (!guardados.has(chave)) guardados.set(chave, iconeArma(id, lado));
  const de = guardados.get(chave), c = document.createElement('canvas'); c.width = c.height = lado; c.getContext('2d').drawImage(de, 0, 0); return c;
}

const TROCA = 7; // igual a TROCA de aprimorar.js, que não exporta
const PEDRA = {
  bless: `Sobe a arma até o +${TROCA} e nunca falha.`, soul: `Sobe a arma do +${TROCA} ao +${MAIS_MAXIMO}. Se falhar, ela volta ao +0.`, esmeralda: `Sobe qualquer arma até o +${MAIS_MAXIMO} e nunca falha.`,
};
// O que cada um faz, com o número do + dele (a conta de verdade está em regras/luta.js).
const pct = (v) => `${Math.round(v * 100)}%`, seg = (v) => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
const FAZ = {
  'galo-de-guerra': (v) => `+${pct(v)} de ataque por 8 s, a cada 30 s.`, 'coruja-lume': (v) => `Devolve ${pct(v)} do SP a cada monstro derrotado.`,
  'mico-polvora': (v) => `Joga uma bomba de ${pct(v)} do ataque a cada 8 s.`, 'falcao-do-vento': (v) => `${pct(v)} de chance de deixar o alvo lento por 2 s.`,
  'besouro-tambor': (v) => `+${pct(v)} de velocidade por soco seguido, até 5.`, 'gato-fumaca': (v) => `Com menos de 25% de vida, esconde você por ${seg(v)} s (a cada 120 s).`,
};
const FORMA = ['Filhote', 'Crescido', 'Desperto'];
// Publicado, o código vira um jogo.js só e as folhas ficam em folhas/.
const PASTA = import.meta.url.includes('/interface/') ? '../bichinhos/folhas/' : './folhas/';
const daPasta = (arq) => new URL(PASTA + arq, import.meta.url).href;
let folhas; const imagens = new Map();
export function desenhoDoBicho(id, mais, lado = 96) { // o primeiro quadro, de frente; chega um instante depois
  const c = document.createElement('canvas'), chave = `${id}-${formaDoBichinho(mais)}`; c.width = c.height = lado;
  folhas ??= fetch(daPasta('folhas.json')).then((r) => r.json());
  if (!imagens.has(chave)) { const i = new Image(); i.src = daPasta(`${chave}.webp`); imagens.set(chave, i.decode().then(() => i)); }
  Promise.all([folhas, imagens.get(chave)]).then(([d, i]) => { const [w, h] = d[chave].celula, k = lado / Math.max(w, h); c.getContext('2d').drawImage(i, 0, 0, w, h, (lado - w * k) / 2, (lado - h * k) / 2, w * k, h * k); })
    .catch(() => { folhas = null; imagens.delete(chave); });
  return c;
}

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

// Os lugares do corpo, na ordem das duas colunas ao lado do boneco.
const LUGARES = { cabeca: 'Cabeça', armadura: 'Armadura', calca: 'Calça', bota: 'Bota', maoDireita: 'Mão dir.', maoEsquerda: 'Mão esq.', asa: 'Asa', bichinho: 'Bichinho' };
const CASAS_NO_MINIMO = 30;
const chaveDe = (c) => `${c.tipo} ${c.id} ${c.mais}`;
const nomeDe = (c) => (c.tipo === 'arma' ? `${ARMAS[c.id].nome} +${c.mais}` : c.tipo === 'bichinho' ? `${BICHINHOS[c.id].nome} +${c.mais}` : c.tipo === 'pedra' ? PEDRAS[c.id].nome : ITEM[c.id].nome);
const figura = (c, lado) => (c.tipo === 'arma' ? desenhoDaArma(c.id, lado) : c.tipo === 'bichinho' ? desenhoDoBicho(c.id, c.mais, lado) : c.tipo === 'pedra' ? iconePedra(c.id, lado, 0.6) : desenhoDoItem(c.id, lado));

// jogador(): o jogador salvo. equipar(n) e usar(id): fazem, salvam e devolvem { ok, texto }. Pena e isca fecham a mochila: o resto acontece no mapa.
// atalho(id), se vier: fecha a mochila e leva ao painel dos botões, com o item já escolhido.
export function criarMochila({ jogador, equipar, usar, atalho, chamar }) { // chamar(id | null): põe ou tira o bichinho
  const janela = criarJanela({ id: 'mochila', titulo: 'Mochila', montar, aoFechar: () => olhar(jogador()), miolo: '<div class="inv"><div class="corpo"><canvas class="boneco" width="384" height="384"></canvas></div><div class="rola bau"></div><div class="ficha-item"></div></div><p class="recado" role="status"></p>' });
  const { q } = janela, bolso = el('bolso'); q('header h2').after(bolso); let escolhido = null; // { chave, corpo }: corpo diz se foi tocado no boneco
  const lugares = Object.fromEntries(Object.keys(LUGARES).map((id, k) => { const b = el(`lugar ${k < 4 ? 'esq' : 'dir'}`, '', 'button'); b.dataset.lugar = id; b.style.gridRow = k % 4 + 1; q('.corpo').append(b); return [id, b]; }));
  function dizer(r) { q('.recado').textContent = r?.texto ?? ''; q('.recado').classList.toggle('bom', !!r?.ok); }
  function montar() { escolhido = null; dizer(); mostrar(); q('.bau').scrollTop = 0; }

  // O que está no corpo, no mesmo formato das casas.
  function vestido(j) {
    const e = equipamento(j), arma = (a) => a && { tipo: 'arma', id: a.id, mais: a.mais, ns: [a.n], segunda: a.segunda };
    return { maoDireita: arma(e.maoDireita), maoEsquerda: arma(e.maoEsquerda), bichinho: e.bichinho && { tipo: 'bichinho', ...e.bichinho } };
  }
  // Armas da classe primeiro, cada tipo do mais fraco ao mais forte; depois bichinhos, itens e pedras.
  function guardado(j) {
    const meu = CLASSES[j.classe].tipo, peso = (c) => { const a = ARMAS[c.id]; return [a.tipo === meu ? 0 : 1, a.tipo, forca(c)]; };
    const todas = casas(j), armas = todas.filter((c) => c.tipo === 'arma').sort((x, y) => { const [a, b, f] = peso(x), [d, e, g] = peso(y); return a - d || b.localeCompare(e) || f - g; });
    return [...armas, ...todas.filter((c) => c.tipo !== 'arma')];
  }
  function tocar(c, corpo) {
    const chave = chaveDe(c), de_novo = escolhido?.chave === chave && escolhido.corpo === corpo; escolhido = de_novo ? null : { chave, corpo }; dizer();
    // tocar num bichinho guardado já o chama
    if (escolhido && !corpo && c.tipo === 'bichinho' && chamar) { const r = chamar(c.id); if (r.ok) escolhido.corpo = true; dizer(r.ok ? { ok: true, texto: `${BICHINHOS[c.id].nome} está com você` } : r); }
    mostrar();
  }
  function casa(c, j) {
    const b = el(`vaga ${c.tipo}`, '', 'button'), marcada = escolhido && !escolhido.corpo && escolhido.chave === chaveDe(c); b.append(figura(c, 96));
    if (c.tipo === 'arma') { b.append(el('rank', ARMAS[c.id].rank, 'i')); b.classList.toggle('nao-serve', !serve(c, j)); }
    if (c.tipo === 'arma' || c.tipo === 'bichinho') b.append(el('grau', `+${c.mais}`, 'i'));
    if (c.n > 1) b.append(el('canto', cabe(c.n), 'b'));
    b.classList.toggle('escolhida', !!marcada); b.setAttribute('aria-pressed', !!marcada); b.setAttribute('aria-label', `${nomeDe(c)}${c.n > 1 ? `, ${c.n}` : ''}`); b.addEventListener('click', () => tocar(c, false)); return b;
  }
  for (const [id, b] of Object.entries(lugares)) b.addEventListener('click', () => { const c = vestido(jogador())[id]; if (c) tocar(c, true); else { escolhido = null; dizer({ ok: true, texto: `${LUGARES[id]}: vazio por enquanto` }); mostrar(); } });

  function mostrar() {
    const j = jogador(), no = vestido(j), minhas = guardado(j); bolso.replaceChildren(moeda(j.patacas));
    mostrarRetrato(q('.boneco'), j.aparencia, 0).catch(() => {});
    for (const [id, b] of Object.entries(lugares)) {
      const c = no[id], marcada = !!c && !!escolhido?.corpo && escolhido.chave === chaveDe(c);
      if (c) b.replaceChildren(figura(c, 96), el('grau', `+${c.mais}`, 'i')); else { b.innerHTML = iconeLugar(id); b.append(el('diz', LUGARES[id], 'small')); }
      b.classList.toggle('com', !!c); b.classList.toggle('segunda', !!c?.segunda); b.classList.toggle('escolhida', marcada); b.setAttribute('aria-pressed', marcada);
      b.setAttribute('aria-label', `${LUGARES[id]}: ${c ? nomeDe(c) : 'vazio'}`);
    }
    q('.bau').replaceChildren(...minhas.map((c) => casa(c, j)), ...Array.from({ length: Math.max(5, CASAS_NO_MINIMO - minhas.length) }, () => el('vaga livre')));
    ficha(j, no, minhas);
  }

  function ficha(j, no, minhas) {
    const caixa = q('.ficha-item'), noCorpo = Object.values(no).find((c) => c && chaveDe(c) === escolhido?.chave), noBau = minhas.find((c) => chaveDe(c) === escolhido?.chave);
    const c = escolhido?.corpo ? noCorpo ?? noBau : noBau ?? noCorpo; // equipou ou usou o último: a ficha acompanha
    caixa.classList.toggle('vazia', !c);
    if (!c) { escolhido = null; caixa.replaceChildren(el('dica', 'Toque numa casa para ver o que é.', 'p')); return; }
    if (c === noCorpo && !noBau) escolhido.corpo = true;
    const botao = (nome, claro, fazer) => { const b = el(claro ? 'botao claro' : 'botao', nome, 'button'); b.addEventListener('click', fazer); return b; };
    const topo = (nome, sub) => { const t = el('topo'), texto = el('texto'); texto.append(el('nome', nome, 'b'), el('preco', sub, 'span')); t.append(figura(c, 120), texto); return t; };
    if (c.tipo === 'arma') {
      const linha = linhaDaArma({ n: escolhido.corpo ? no.maoDireita.ns[0] : c.ns[0], id: c.id, mais: c.mais }, j); linha.classList.toggle('na-mao', !!escolhido.corpo);
      let pe;
      if (escolhido.corpo) pe = el('usando', duasMaos(ARMAS[c.id].tipo) ? 'Equipada nas duas mãos' : 'Equipada', 'p');
      else { pe = botao('Equipar', false, () => { const r = equipar(c.ns[0]); if (r.ok) escolhido.corpo = true; dizer(r); mostrar(); }); pe.disabled = !serve(c, j); }
      caixa.replaceChildren(linha, pe);
    } else if (c.tipo === 'bichinho') {
      const b = bichinhosDoJogador(j).find((x) => x.id === c.id), m = botao(b.ativo ? 'Guardar' : 'Chamar', b.ativo, () => { const r = chamar(b.ativo ? null : b.id); if (r.ok) escolhido.corpo = !b.ativo; dizer(r); mostrar(); });
      m.disabled = !b.pode || !chamar;
      caixa.replaceChildren(topo(`${b.nome} +${b.mais}`, `${FORMA[b.forma]}${b.ativo ? ', ao seu lado' : ''}`), el('serve', FAZ[b.id](valorDoBichinho(b.id, b.mais)), 'p'), ...(b.pode ? [] : [el('falta', 'É de outra classe', 'p')]), m);
    } else if (c.tipo === 'pedra') {
      caixa.replaceChildren(topo(PEDRAS[c.id].nome, `Você tem ${conta(c.n)}`), el('diz', PEDRA[c.id], 'p'), el('serve', 'Leve a pedra e a arma ao Aprimorador, na cidade.', 'p'));
    } else {
      const botoes = [];
      if (usavel(c.id)) {
        const dupla = el('dupla'), b = botao('Usar', false, () => { const r = usar(c.id); if (r.acao) return janela.fechar(); dizer(r); mostrar(); }); b.disabled = !usar; dupla.append(b); botoes.push(dupla);
        if (atalho) dupla.append(botao('Pôr no atalho', true, () => { janela.fechar(); atalho(c.id); }));
      }
      fichaDoItem(caixa, c.id, botoes, `Você tem ${conta(c.n)}`);
    }
  }
  // Novidade: um tipo de item, uma pedra ou uma arma que apareceu desde a última vez que a mochila fechou.
  const tudo = (j) => [...Object.keys(j.mochila), ...j.itens.map((i) => `arma ${i.n}`), ...Object.keys(j.pedras).filter((id) => j.pedras[id])];
  let dono = null, vistos = new Set();
  function olhar(j) { dono = j; vistos = new Set(tudo(j)); }
  pedrasProntas.then(() => { if (janela.aberto) mostrar(); });
  Object.defineProperty(janela, 'novidade', { get() { const j = jogador(); if (j !== dono) olhar(j); return tudo(j).some((x) => !vistos.has(x)); } });
  return janela;
}
