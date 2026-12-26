// Monta o que fica por cima do jogo: direcional, botões de poder, balõezinhos da borda, Menu (Configurações) e o painel de arrumar os botões.
import { criarTela } from './tela.js';
import { criarDirecional } from './direcional.js';
import { criarAtalhos, LUGARES } from './atalhos.js';
import { abas, usavel } from './bolsa.js';
import { criarConfiguracoes } from './configuracoes.js';
import { iconeTela } from './icones.js';

const MOLDE = `
<div id="direcional" aria-label="Direcional"><div class="base"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><span class="pino"></span></div></div>
<div id="rapidos" role="group" aria-label="Recuperar vida e SP"></div>
<div id="atalhos" role="group" aria-label="Botões de poder"></div>
<button id="falar" type="button" hidden>${iconeTela('fala')}<span></span></button>
<div id="cantos">
  <button id="abrir-menu" class="chapa" type="button" >${iconeTela('menu')}<span>Menu</span></button>
  <button id="voltar" class="chapa" type="button">${iconeTela('voltar')}<span>Voltar</span></button>
</div>
<nav id="borda" aria-label="Mochila, skills e personagem"></nav>
<section id="skills" aria-label="Arrumar os botões" hidden>
  <header><div></div><button id="fechar-skills" type="button" aria-label="Fechar">${iconeTela('fechar')}</button></header>
  <div class="lista"></div>
  <footer><p></p><button id="tirar" type="button" hidden>Tirar</button></footer>
</section>
<div id="fantasma" aria-hidden="true" hidden></div>`;

// jogador(): o jogador salvo. usar(id) -> bool. pode(id): resultado de podeUsar ('ataque' também). resta(id): segundos de recarga. guardar(): salva.
// usarItem(id) -> bool: gasta o item, salva e avisa o jogador. resta('item'): segundos até poder usar outro. Sem usarItem, itens não vão para os botões.
// borda: os balõezinhos, [{ nome, icone, abrir, marca?(), retrato?(canvas, aparencia) }]; com retrato, desenha a cabeça do personagem no lugar do ícone.
// menu: o que vai em Configurações além de som, gráficos, deitar e arrumar os botões: [{ nome, icone, abrir, visivel?(), provisorio? }]. aoMudar(ajustes): som ou gráfico mudou.
// aoSoltar(): larga também os toques da cena.
export function criarInterface({ jogador, usar, pode, resta, guardar, borda = [], menu = [], aoMudar, usarItem, falar, aoComecarAndar, aoSoltar }) {
  const caixa = document.createElement('div'); caixa.id = 'interface'; caixa.innerHTML = MOLDE;
  document.getElementById('carregando').before(caixa);
  const q = (s) => caixa.querySelector(s), painel = q('#skills'), botaoFalar = q('#falar');
  let aberto = false, perto = null, vez = 0;

  const tela = criarTela(() => soltarTudo());
  const direcional = criarDirecional(q('#direcional'), tela.ponto, aoComecarAndar);
  const atalhos = criarAtalhos({
    jogador, pode, resta, guardar, barra: q('#atalhos'), rapidos: q('#rapidos'), usarItem: usarItem && ((id) => { const foi = usarItem(id); if (foi) document.dispatchEvent(new CustomEvent('item-usado', { detail: { id } })); return foi; }), painel: painel.querySelector('.lista'), fantasma: q('#fantasma'), dica: painel.querySelector('footer p'), tirar: q('#tirar'),
    ponto: tela.ponto, arrumando: () => aberto,
    usar(id, lugar) {
      if (!usar(id)) return false;
      document.dispatchEvent(new CustomEvent('skill-usada', { detail: { id, lugar } }));
      return true;
    },
  });
  const verAba = abas(painel.querySelector('header div'), usarItem ? { skills: 'Skills', itens: 'Itens' } : { skills: 'Skills' }, atalhos.mostrar); verAba('skills');
  function soltarTudo() { direcional?.soltar(); atalhos?.soltar(); aoSoltar?.(); }
  function mostrarPainel(sim) {
    if (sim === aberto) return;
    soltarTudo(); aberto = sim; painel.hidden = !sim; if (sim) verAba('skills'); caixa.classList.toggle('arrumando', sim);
  }
  const girar = (sim) => { mostrarPainel(false); configuracoes.fechar(); tela.girar(sim); }; // false desfaz o "Deitar a tela"
  const configuracoes = criarConfiguracoes({ aoMudar, ponto: tela.ponto, acoes: [
    { nome: 'Deitar a tela', icone: 'deitar', abrir: () => girar(true), visivel: () => tela.modo === 'em-pe' }, { nome: 'Voltar a tela em pé', icone: 'voltar', abrir: () => girar(false), visivel: () => tela.girado },
    { nome: 'Arrumar os botões', icone: 'botoes', abrir: () => mostrarPainel(true) }, ...menu,
  ] });
  // "click" e não "pointerdown": um toque que começou aqui não pode cair no que aparecer embaixo do dedo.
  const abre = (fazer) => () => { soltarTudo(); mostrarPainel(false); fazer(); };
  q('#abrir-menu').addEventListener('click', abre(configuracoes.abrir));
  const baloes = borda.map((i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'balao'; b.innerHTML = `<i>${iconeTela(i.icone)}</i><span></span>`; b.lastChild.textContent = i.nome;
    b.addEventListener('click', abre(i.abrir)); q('#borda').append(b); return { ...i, el: b, marcado: false, de: null };
  });
  function retratar(b) { // só quando a aparência muda; até o desenho chegar fica o ícone
    const { aparencia } = jogador(); if (!b.retrato || b.de === aparencia) return; b.de = aparencia;
    const c = document.createElement('canvas'); c.width = c.height = 192;
    Promise.resolve(b.retrato(c, aparencia)).then(() => { if (b.de === aparencia) b.el.firstChild.replaceChildren(c); }, () => setTimeout(() => { if (b.de === aparencia) b.de = null; }, 5000)); // sem rede: tenta de novo
  }
  function conferirBorda() { for (const b of baloes) { retratar(b); const m = !!b.marca?.(); if (m !== b.marcado) { b.marcado = m; b.el.classList.toggle('marcado', m); } } }
  q('#fechar-skills').addEventListener('click', () => mostrarPainel(false));
  q('#voltar').addEventListener('click', () => girar(false));
  botaoFalar.addEventListener('click', () => { if (perto) falar(perto); });
  for (const n of ['touchstart', 'touchmove']) caixa.addEventListener(n, (e) => { if (e.cancelable && !e.target.closest('.chapa, .balao, #falar, #virar-pagina, header, footer') && !(e.target.closest('.lista') && !e.target.closest('.skill:not(.fechada) .arte'))) e.preventDefault(); }, { passive: false });

  // F1 a F9, ou 1 a 9.
  const lugarDaTecla = (e) => { const m = /^(?:F|Digit|Numpad)([1-9])$/.exec(e.code || ''); return m && !e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey ? +m[1] - 1 : -1; };
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return mostrarPainel(false);
    const l = lugarDaTecla(e); if (l < 0 || l >= LUGARES) return;
    e.preventDefault(); // F1, F3, F5 e outras têm função no navegador
    if (!e.repeat) { atalhos.apertar(l, true); atalhos.disparar(l); }
  });
  addEventListener('keyup', (e) => { const l = lugarDaTecla(e); if (l >= 0) atalhos.apertar(l, false); });
  addEventListener('blur', soltarTudo);
  document.addEventListener('visibilitychange', () => { if (document.hidden) soltarTudo(); });
  tela.conferir();

  return {
    ponto: tela.ponto,
    get modo() { return tela.modo; },
    get girado() { return tela.girado; },
    get direcao() { return direcional.direcao; },
    girar,
    porNoAtalho(id) { mostrarPainel(true); verAba(usavel(id) ? 'itens' : 'skills'); atalhos.escolher(id); }, // item ou skill já vem escolhido: falta tocar no botão
    get aberto() { return configuracoes.aberto; }, // Configurações por cima: o mundo espera, como nas outras telas
    encaixar: atalhos.encaixar, // ids das skills que acabaram de abrir
    get lugares() { return atalhos.lugares; },
    // vizinho: morador com quem dá para falar daqui, ou null
    atualizar(vizinho) {
      atalhos.atualizar();
      if (vez++ % 15 === 0) conferirBorda();
      const novo = tela.modo === 'deitado' && !aberto ? vizinho : null;
      if (novo === perto) return;
      perto = novo; botaoFalar.hidden = !perto;
      if (perto) botaoFalar.lastElementChild.textContent = `Falar com ${perto.nome}`;
    },
  };
}
