// O que vem antes do jogo: entrar, criar conta, escolher e criar personagem. Contrato em docs/CONTRATOS.md, "Entrada".
import { el } from '../janela.js';
import { pintarCena, pintarNuvens } from './cenario.js';
import { telaCriarConta, telaEntrar, telaEsqueci } from './conta.js';
import { telaCriar, telaEscolher } from './personagens.js';

const TELAS = { entrar: telaEntrar, 'criar-conta': telaCriarConta, esqueci: telaEsqueci, escolher: telaEscolher, 'criar-personagem': telaCriar };

// aoJogar(personagem) pode devolver promessa: a entrada fecha quando ela termina, e mostra o erro se falhar.
export function criarEntrada({ servico, cabelos, cores, classes, mostrar, aoJogar }) {
  const raiz = el('janela entrada'), cena = el('cena', '', 'canvas'), nuvens = el('nuvens', '', 'canvas'); raiz.hidden = true; raiz.tabIndex = -1;
  raiz.append(cena, nuvens); document.body.append(raiz);
  raiz.addEventListener('keydown', (e) => e.stopPropagation()); // letra digitada aqui não é atalho do jogo
  const ir = (nome, dados = {}) => {
    raiz.querySelector('.tela')?.remove(); raiz.dataset.tela = nome;
    raiz.append(TELAS[nome]({ servico, cabelos, cores, classes, mostrar, ir, jogar: async (p) => { await aoJogar(p); fechar(); }, ...dados }));
    raiz.focus({ preventScroll: true });
  };

  let feito = '';
  function pintar() {
    const l = raiz.clientWidth, a = raiz.clientHeight; if (!l || !a || feito === `${l}x${a}`) return; feito = `${l}x${a}`;
    const ponto = Math.max(2, Math.ceil(Math.max(l, a) / 460)), L = Math.ceil(l / ponto), A = Math.ceil(a / ponto), deitado = l > a; // ponto: quantos px da tela tem cada ponto da arte
    const agua = deitado ? Math.min(A - 20, 146) : Math.round(A * 0.42), margem = deitado ? Math.min(A - 8, agua + 26) : Math.round(A * 0.6);
    pintarCena(cena, L, A, { cx: Math.round(L * (deitado ? 0.27 : 0.5)), agua, margem }); pintarNuvens(nuvens, L + 40, Math.round(agua * 0.55));
    for (const [c, w, h] of [[cena, L, A], [nuvens, L + 40, Math.round(agua * 0.55)]]) { c.style.width = `${w * ponto}px`; c.style.height = `${h * ponto}px`; }
  }

  // No iPhone o teclado cobre a página sem encolher: a entrada acompanha a parte que sobrou e traz o campo para o meio dela.
  const vista = window.visualViewport; let coberto = 0;
  const mirar = () => { if (coberto && raiz.contains(document.activeElement)) document.activeElement.scrollIntoView({ block: 'center' }); };
  function teclado() {
    const some = vista.scale > 1.01 ? 0 : Math.round(raiz.clientHeight - vista.height), antes = coberto; coberto = some > 90 ? some : 0; // menos que isso é a barra do navegador
    raiz.style.transform = coberto ? `translateY(${vista.offsetTop}px)` : '';
    if (coberto !== antes) { raiz.style.setProperty('--teclado', `${coberto}px`); raiz.classList.toggle('com-teclado', !!coberto); mirar(); }
  }
  for (const e of ['resize', 'scroll']) vista.addEventListener(e, teclado);
  raiz.addEventListener('focusin', mirar);
  new ResizeObserver(pintar).observe(raiz);

  function fechar() { raiz.hidden = true; raiz.querySelector('.tela')?.remove(); }
  return { abrir(tela = 'entrar') { raiz.hidden = false; pintar(); ir(tela); }, fechar, get aberto() { return !raiz.hidden; } };
}
