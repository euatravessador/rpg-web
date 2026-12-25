// Monta o que fica por cima do jogo: direcional, botões de poder, menu, painel de Skills e "Deitar a tela".
import { criarTela } from './tela.js';
import { criarDirecional } from './direcional.js';
import { criarAtalhos, LUGARES } from './atalhos.js';
import { abas } from './bolsa.js';
import { iconeTela } from './icones.js';

const MOLDE = `
<div id="direcional" aria-label="Direcional"><div class="base"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><span class="pino"></span></div></div>
<div id="rapidos" role="group" aria-label="Recuperar vida e SP"></div>
<div id="atalhos" role="group" aria-label="Botões de poder"></div>
<button id="falar" type="button" hidden>${iconeTela('fala')}<span></span></button>
<div id="cantos">
  <button id="abrir-menu" class="chapa" type="button" aria-expanded="false" aria-controls="menu">${iconeTela('menu')}<span>Menu</span></button>
  <button id="deitar" class="chapa" type="button">${iconeTela('deitar')}<span>Deitar</span></button>
  <button id="voltar" class="chapa" type="button">${iconeTela('voltar')}<span>Voltar</span></button>
</div>
<nav id="menu" aria-label="Menu" hidden></nav>
<section id="skills" aria-label="Skills" hidden>
  <header><div></div><button id="fechar-skills" type="button" aria-label="Fechar">${iconeTela('fechar')}</button></header>
  <div class="lista"></div>
  <footer><p></p><button id="tirar" type="button" hidden>Tirar</button></footer>
</section>
<div id="fantasma" aria-hidden="true" hidden></div>`;

// jogador(): o jogador salvo. usar(id) -> bool. pode(id): resultado de podeUsar ('ataque' também). resta(id): segundos de recarga. guardar(): salva.
// usarItem(id) -> bool: gasta o item, salva e avisa o jogador. resta('item'): segundos até poder usar outro. Sem usarItem, itens não vão para os botões.
// menu: [{ nome, icone, abrir, visivel?(), marca?(), provisorio? }], além de Skills. aoSoltar(): larga também os toques da cena.
export function criarInterface({ jogador, usar, pode, resta, guardar, menu, usarItem, falar, aoComecarAndar, aoSoltar }) {
  const caixa = document.createElement('div'); caixa.id = 'interface'; caixa.innerHTML = MOLDE;
  document.getElementById('carregando').before(caixa);
  const q = (s) => caixa.querySelector(s), painel = q('#skills'), abrirMenu = q('#abrir-menu'), lista = q('#menu'), botaoFalar = q('#falar');
  let aberto = false, perto = null, marcado = false;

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
  function mostrarMenu(sim) {
    if (sim) { soltarTudo(); mostrarPainel(false); for (const i of entradas) { i.el.hidden = !(i.visivel?.() ?? true); i.el.classList.toggle('marcado', !!i.marca?.()); } }
    lista.hidden = !sim; abrirMenu.setAttribute('aria-expanded', sim);
  }
  const entradas = [{ nome: 'Skills', icone: 'livro', abrir: () => mostrarPainel(true) }, ...menu].map((i) => {
    const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `${iconeTela(i.icone)}<span></span>`; b.lastChild.textContent = i.nome;
    if (i.provisorio) { const s = document.createElement('small'); s.textContent = 'provisório'; b.lastChild.append(s); }
    b.addEventListener('click', () => { mostrarMenu(false); i.abrir(); }); lista.append(b); return { ...i, el: b };
  });
  // "click" e não "pointerdown": um toque que começou aqui não pode cair no que aparecer embaixo do dedo.
  abrirMenu.addEventListener('click', () => mostrarMenu(lista.hidden));
  document.addEventListener('pointerdown', (e) => { if (!lista.hidden && !e.target.closest('#menu, #abrir-menu')) mostrarMenu(false); }, true);
  q('#fechar-skills').addEventListener('click', () => mostrarPainel(false));
  q('#deitar').addEventListener('click', () => { mostrarPainel(false); mostrarMenu(false); tela.girar(true); });
  q('#voltar').addEventListener('click', () => { mostrarPainel(false); mostrarMenu(false); tela.girar(false); });
  botaoFalar.addEventListener('click', () => { if (perto) falar(perto); });
  for (const n of ['touchstart', 'touchmove']) caixa.addEventListener(n, (e) => { if (e.cancelable && !e.target.closest('.chapa, #falar, #menu, #virar-pagina, header, footer') && !(e.target.closest('.lista') && !e.target.closest('.skill:not(.fechada) .arte'))) e.preventDefault(); }, { passive: false });

  // F1 a F9, ou 1 a 9.
  const lugarDaTecla = (e) => { const m = /^(?:F|Digit|Numpad)([1-9])$/.exec(e.code || ''); return m && !e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey ? +m[1] - 1 : -1; };
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { mostrarMenu(false); return mostrarPainel(false); }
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
    encaixar: atalhos.encaixar, // ids das skills que acabaram de abrir
    get lugares() { return atalhos.lugares; },
    // vizinho: morador com quem dá para falar daqui, ou null
    atualizar(vizinho) {
      atalhos.atualizar();
      const marca = entradas.some((i) => (i.visivel?.() ?? true) && i.marca?.()); if (marca !== marcado) { marcado = marca; abrirMenu.classList.toggle('marcado', marca); }
      const novo = tela.modo === 'deitado' && !aberto ? vizinho : null;
      if (novo === perto) return;
      perto = novo; botaoFalar.hidden = !perto;
      if (perto) botaoFalar.lastElementChild.textContent = `Falar com ${perto.nome}`;
    },
  };
}
