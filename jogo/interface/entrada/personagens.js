// Escolher e criar personagem.
import { el } from '../janela.js';
import { SEXOS, lugaresDe, mesmoNome, problemaNoNome } from './regras.js';
import { pintarPedestal } from './cenario.js';
import { botao, botaoIcone, campo, esperar, icone, recado, textoDoErro } from './pecas.js';

const FOLHA = 192; // lado do quadro nas folhas do boneco; o canvas é sempre múltiplo dele, para o ponto ficar nítido
const pontoDoCanvas = (lado) => FOLHA * Math.max(1, Math.min(4, Math.round((lado * devicePixelRatio) / FOLHA)));
const tela2d = (classe, lado) => { const c = el(classe, '', 'canvas'); c.width = c.height = pontoDoCanvas(lado); c.setAttribute('aria-hidden', 'true'); return c; };
const pedestal = () => { const c = el('pedestal', '', 'canvas'); pintarPedestal(c); return c; };
const topo = (titulo, ...botoes) => { const t = el('topo', '', 'header'), h = el('', titulo, 'h1'); t.append(botoes[0], h, botoes[1] ?? el('sobra')); return t; };

// Personagem antigo, sem aparência escolhida, ou com cabelo que saiu da lista: usa o primeiro.
const aparenciaDe = (p, cabelos, cores) => {
  const sexo = p.sexo ?? 'm', doSexo = cabelos.filter((c) => c.sexo === sexo);
  return { sexo, cabelo: (doSexo.find((c) => c.id === p.cabelo) ?? doSexo[0])?.id, cor: (cores.find((c) => c.id === p.cor) ?? cores[0])?.id };
};

export function telaEscolher({ servico, ir, cabelos, cores, classes, mostrar, jogar, escolhido = null }) {
  const tela = el('tela escolher'), grade = el('lugares rola'), ficha = el('ficha', '', 'section'); let lista = [], atual = null;
  const sair = el('botao claro sair', servico.local ? 'Início' : 'Sair da conta', 'button');
  sair.addEventListener('click', async () => { try { await esperar(tela, sair, 'Saindo…', () => servico.sair()); ir('entrar'); } catch (e) { dizer(textoDoErro(e)); } });
  const aviso = recado(), dizer = (t) => { aviso.textContent = t; };
  tela.append(topo('Seus personagens', sair), grade, ficha);

  function ver(p) {
    atual = p; for (const c of grade.children) c.setAttribute?.('aria-pressed', !!p && c.dataset.id === String(p.id)); dizer('');
    if (!p) {
      const cheio = lista.length >= lugaresDe(classes);
      ficha.replaceChildren(el('convite', 'Crie o seu primeiro personagem para começar.', 'p'), aviso, botao('Criar personagem', () => criar(), 'principal')); ficha.lastChild.hidden = cheio; return;
    }
    const quem = el('quem'), nomes = el('nomes'), acoes = el('acoes'), entrar = botao('Jogar', null, 'principal');
    nomes.append(el('nome', p.nome), el('classe', classes[p.classe]?.nome ?? 'Desocupado')); quem.append(el('nivel', `Nível ${p.nivel}`), nomes);
    entrar.addEventListener('click', async () => { dizer(''); try { await esperar(tela, entrar, 'Abrindo…', () => jogar(p)); } catch (e) { dizer(textoDoErro(e)); } });
    const lixo = botaoIcone('apagar', `Apagar ${p.nome}`, () => confirmar(p), 'botao claro lixo'); lixo.append(el('', 'Apagar', 'span'));
    acoes.append(lixo, entrar); ficha.replaceChildren(quem, aviso, acoes);
  }
  const criar = () => ir('criar-personagem', { personagens: lista });

  function montar() {
    const total = Math.max(lugaresDe(classes), lista.length);
    grade.replaceChildren(...Array.from({ length: total }, (_, i) => {
      const p = lista[i], b = el(`lugar${p ? '' : ' vago'}`, '', 'button'), palco = el('palco-pequeno'); palco.append(pedestal());
      if (!p) { palco.append(icone('mais', 'mais')); b.append(palco, el('nome', 'Criar'), el('classe', 'Lugar vazio')); b.setAttribute('aria-label', 'Criar personagem neste lugar'); b.addEventListener('click', criar); return b; }
      const c = tela2d('boneco', 150); palco.append(c, el('grau', `Nv ${p.nivel}`)); mostrar(c, aparenciaDe(p, cabelos, cores), 0);
      b.dataset.id = p.id; b.append(palco, el('nome', p.nome), el('classe', classes[p.classe]?.nome ?? 'Desocupado')); b.addEventListener('click', () => ver(p)); return b;
    }));
    ver(lista.find((p) => p.id === escolhido) ?? lista[0] ?? null);
  }

  // Apagar só depois de escrever o nome.
  function confirmar(p) {
    const veu = el('certeza'), f = el('folha', '', 'form'), nome = campo({ rotulo: `Escreva ${p.nome} para confirmar`, nome: 'confirma', autocomplete: 'off', enterkeyhint: 'done' }), dupla = el('dupla'), nao = botao('Não apagar', () => fechar(), 'claro'), sim = botao('Apagar', null, 'perigo');
    const fechar = () => { veu.remove(); grade.inert = ficha.inert = false; };
    f.noValidate = true; f.setAttribute('role', 'alertdialog'); f.setAttribute('aria-label', `Apagar ${p.nome}`); sim.type = 'submit'; sim.disabled = true;
    nome.input.addEventListener('input', () => { sim.disabled = !mesmoNome(nome.valor, p.nome); });
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); if (sim.disabled) return;
      try { await esperar(f, sim, 'Apagando…', () => servico.apagarPersonagem(p.id)); fechar(); escolhido = null; await buscar(); } catch (e) { nome.erro(textoDoErro(e)); }
    });
    dupla.append(nao, sim); f.append(el('', `Apagar ${p.nome}?`, 'h2'), el('explica', `Nível ${p.nivel}, itens e patacas somem para sempre. Não dá para voltar atrás.`, 'p'), nome.raiz, dupla);
    veu.append(f); grade.inert = ficha.inert = true; tela.append(veu);
  }

  async function buscar() {
    grade.replaceChildren(el('buscando', 'Buscando seus personagens…', 'p')); ficha.replaceChildren();
    try { lista = await servico.personagens(); montar(); } catch (e) { grade.replaceChildren(el('buscando', textoDoErro(e), 'p')); ficha.replaceChildren(botao('Tentar de novo', buscar, 'principal')); }
  }
  buscar(); return tela;
}

export function telaCriar({ servico, ir, cabelos, cores, mostrar, personagens }) {
  const tela = el('tela criar'), um = (l) => l[Math.floor(Math.random() * l.length)], doSexo = (s) => cabelos.filter((c) => c.sexo === s);
  let sexo = 'm', cor = cores[0].id, direcao = 0; const cabelo = { m: doSexo('m')[0].id, f: doSexo('f')[0].id }; // cada um guarda a sua escolha
  const aparencia = () => ({ sexo, cabelo: cabelo[sexo], cor });

  // Palco: arrastar para o lado gira; as setas fazem o mesmo.
  const palco = el('palco'), boneco = tela2d('boneco', 340), pintar = () => mostrar(boneco, aparencia(), direcao);
  const girar = (n) => { direcao = (((direcao + n) % 8) + 8) % 8; pintar(); };
  palco.append(pedestal(), boneco, botaoIcone('esquerda', 'Girar para a esquerda', () => girar(1), 'redondo gira-e'), botaoIcone('direita', 'Girar para a direita', () => girar(-1), 'redondo gira-d'));
  let dedo = null;
  palco.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; dedo = { id: e.pointerId, x: e.clientX }; palco.setPointerCapture(e.pointerId); });
  palco.addEventListener('pointermove', (e) => { if (e.pointerId !== dedo?.id) return; const n = Math.trunc((e.clientX - dedo.x) / 34); if (n) { dedo.x += n * 34; girar(-n); } });
  for (const fim of ['pointerup', 'pointercancel']) palco.addEventListener(fim, () => { dedo = null; });

  const nome = campo({ rotulo: 'Nome, 3 a 14 letras', nome: 'nome', autocomplete: 'off', autocapitalize: 'words', enterkeyhint: 'done', placeholder: 'Nome' });
  const abas = el('abas'), sexos = SEXOS.map(([id, texto]) => { const b = el('aba', texto, 'button'); b.addEventListener('click', () => { if (sexo === id) return; sexo = id; tudo(); }); abas.append(b); return [id, b]; });
  abas.setAttribute('role', 'group'); abas.setAttribute('aria-label', 'Homem ou mulher');
  const dizCabelo = el('', '', 'b'), dizCor = el('', '', 'b'), rotulo = (t, b) => { const p = el('rotulo', `${t} `, 'p'); p.append(b); return p; };

  // São dezenas de cabelos: cada miniatura só é desenhada ao chegar perto da vista, e solta a memória ao sair.
  const mostra = el('cabelos rola'), aVista = new Set();
  const desenhar = (b) => { const c = b.firstChild; if (!c.width) c.width = c.height = FOLHA; mostrar(c, { sexo, cabelo: b.dataset.id, cor }, 0); };
  const vigia = new IntersectionObserver((l) => { for (const { target: b, isIntersecting } of l) if (isIntersecting) { aVista.add(b); desenhar(b); } else { aVista.delete(b); b.firstChild.width = b.firstChild.height = 0; } }, { root: mostra, rootMargin: '80px' });
  function montarCabelos() {
    vigia.disconnect(); aVista.clear();
    mostra.replaceChildren(...doSexo(sexo).map((c) => { const b = el('mecha', '', 'button'), t = el('', '', 'canvas'); t.width = t.height = 0; b.dataset.id = c.id; b.setAttribute('aria-label', c.nome); b.append(t); b.addEventListener('click', () => { cabelo[sexo] = c.id; marcar(); pintar(); }); vigia.observe(b); return b; }));
  }
  const paleta = el('cores'); paleta.setAttribute('role', 'group'); paleta.setAttribute('aria-label', 'Cor do cabelo');
  for (const c of cores) { const b = el('cor', '', 'button'), i = el('', '', 'i'); i.style.setProperty('--amostra', c.amostra); b.dataset.id = c.id; b.setAttribute('aria-label', c.nome); b.append(i); b.addEventListener('click', () => { cor = c.id; marcar(); aVista.forEach(desenhar); pintar(); }); paleta.append(b); }

  function marcar() {
    for (const [id, b] of sexos) b.setAttribute('aria-pressed', id === sexo);
    for (const b of mostra.children) b.setAttribute('aria-pressed', b.dataset.id === cabelo[sexo]); for (const b of paleta.children) b.setAttribute('aria-pressed', b.dataset.id === cor);
    dizCabelo.textContent = cabelos.find((c) => c.id === cabelo[sexo]).nome; dizCor.textContent = cores.find((c) => c.id === cor).nome;
  }
  const mirar = () => { const b = mostra.querySelector('[aria-pressed="true"]'); if (b) mostra.scrollTop = b.offsetTop - (mostra.clientHeight - b.offsetHeight) / 2; };
  function tudo() { montarCabelos(); marcar(); pintar(); requestAnimationFrame(mirar); }
  const sortear = botaoIcone('dado', 'Sortear a aparência', () => { [sexo] = um(SEXOS); cabelo[sexo] = um(doSexo(sexo)).id; cor = um(cores).id; tudo(); }, 'botao claro sortear'); sortear.append(el('', 'Sortear', 'span'));

  const aviso = recado(), pronto = botao('Criar personagem', null, 'principal'), f = el('folha', '', 'form'), linha = el('linha-nome'), fecho = el('fecho'); pronto.type = 'submit'; f.noValidate = true;
  linha.append(nome.raiz, abas); f.append(linha, rotulo('Cabelo:', dizCabelo), mostra, rotulo('Cor:', dizCor), paleta, fecho); fecho.append(aviso, el('definitivo', 'Definitivo: nome e aparência não mudam depois.', 'p'), pronto);
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); aviso.textContent = '';
    const problema = problemaNoNome(nome.valor, personagens); if (problema) { nome.erro(problema); return nome.input.focus(); }
    try { const p = await esperar(f, pronto, 'Criando…', () => servico.criarPersonagem({ nome: nome.valor, ...aparencia() })); ir('escolher', { escolhido: p?.id }); }
    catch (e) { const t = textoDoErro(e); if (e?.codigo?.startsWith('nome')) { nome.erro(t); nome.input.focus(); } else aviso.textContent = t; }
  });
  tela.append(topo('Novo personagem', botaoIcone('voltar', 'Voltar', () => ir('escolher'), 'botao claro seta'), sortear), palco, f);
  tudo(); return tela;
}
