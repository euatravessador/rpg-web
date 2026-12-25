// Monta o que fica por cima do jogo: direcional, botões de poder, painel de Skills e "Deitar a tela".
import { criarTela } from './tela.js';
import { criarDirecional } from './direcional.js';
import { criarAtalhos, LUGARES } from './atalhos.js';
import { iconeTela } from './icones.js';

const MOLDE = `
<div id="direcional" aria-label="Direcional"><div class="base"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><span class="pino"></span></div></div>
<div id="atalhos" role="group" aria-label="Botões de poder"></div>
<button id="falar" type="button" hidden>${iconeTela('fala')}<span></span></button>
<button id="voltar" class="chapa" type="button">${iconeTela('voltar')}<span>Voltar</span></button>
<div id="cantos">
  <button id="abrir-skills" class="chapa" type="button" aria-expanded="false" aria-controls="skills">${iconeTela('livro')}<span>Skills</span></button>
  <button id="deitar" class="chapa" type="button">${iconeTela('deitar')}<span>Deitar a tela</span></button>
</div>
<section id="skills" aria-label="Skills" hidden>
  <header><h2>Skills <small>de teste</small></h2><button id="fechar-skills" type="button" aria-label="Fechar">${iconeTela('fechar')}</button></header>
  <div class="lista"></div>
  <footer><p></p><button id="tirar" type="button" hidden>Tirar</button></footer>
</section>
<div id="fantasma" aria-hidden="true" hidden></div>`;

// poderes: jogo/poderes/poderes.js. usar(id) -> bool. aoSoltar(): larga também os toques da cena.
export function criarInterface({ poderes, usar, falar, aoComecarAndar, aoSoltar }) {
  const caixa = document.createElement('div'); caixa.id = 'interface'; caixa.innerHTML = MOLDE;
  document.getElementById('carregando').before(caixa);
  const q = (s) => caixa.querySelector(s), painel = q('#skills'), abrir = q('#abrir-skills'), botaoFalar = q('#falar');
  let aberto = false, perto = null;

  const tela = criarTela(() => soltarTudo());
  const direcional = criarDirecional(q('#direcional'), tela.ponto, aoComecarAndar);
  const atalhos = criarAtalhos({
    skills: poderes.skills, barra: q('#atalhos'), painel: painel.querySelector('.lista'), fantasma: q('#fantasma'), dica: painel.querySelector('footer p'), tirar: q('#tirar'),
    ponto: tela.ponto, arrumando: () => aberto,
    resta: (id) => { const falta = poderes.resta(id); return { falta, parte: falta / poderes.recarga(id) }; },
    usar(id, lugar) {
      if (!usar(id)) return false;
      document.dispatchEvent(new CustomEvent('skill-usada', { detail: { id, lugar } }));
      return true;
    },
  });
  function soltarTudo() { direcional?.soltar(); atalhos?.soltar(); aoSoltar?.(); }
  function mostrarPainel(sim) {
    if (sim === aberto) return;
    soltarTudo(); aberto = sim; painel.hidden = !sim; caixa.classList.toggle('arrumando', sim); abrir.setAttribute('aria-expanded', sim);
  }
  // "click" e não "pointerdown": um toque que começou aqui não pode cair no que aparecer embaixo do dedo.
  abrir.addEventListener('click', () => mostrarPainel(!aberto));
  q('#fechar-skills').addEventListener('click', () => mostrarPainel(false));
  q('#deitar').addEventListener('click', () => { mostrarPainel(false); tela.girar(true); });
  q('#voltar').addEventListener('click', () => { mostrarPainel(false); tela.girar(false); });
  botaoFalar.addEventListener('click', () => { if (perto) falar(perto); });
  for (const n of ['touchstart', 'touchmove']) caixa.addEventListener(n, (e) => { if (e.cancelable && !e.target.closest('.chapa, #falar, header, footer')) e.preventDefault(); }, { passive: false });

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
    get lugares() { return atalhos.lugares; },
    // vizinho: morador com quem dá para falar daqui, ou null
    atualizar(vizinho) {
      atalhos.atualizar();
      const novo = tela.modo === 'deitado' && !aberto ? vizinho : null;
      if (novo === perto) return;
      perto = novo; botaoFalar.hidden = !perto;
      if (perto) botaoFalar.lastElementChild.textContent = `Falar com ${perto.nome}`;
    },
  };
}
