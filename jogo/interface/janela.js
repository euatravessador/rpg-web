// O que as telas cheias têm em comum: véu, título, fechar, Esc e foco.
import { iconeTela } from './icones.js';

export const el = (classe, texto = '', tag = 'div') => { const e = document.createElement(tag); e.className = classe; e.textContent = texto; if (tag === 'button') e.type = 'button'; return e; };
export const comIcone = (classe, svg, tag = 'span') => { const e = el(classe, '', tag); e.innerHTML = svg; return e; };
export const conta = (n) => Math.round(n).toLocaleString('pt-BR');

// montar(): refaz o conteúdo; roda ao abrir e quem usa pode chamar de novo por `refazer`. presa: só fecha por código. antesDeFechar(): false segura a tela aberta.
export function criarJanela({ id, titulo, miolo, montar, aoFechar, antesDeFechar, presa }) {
  const raiz = el('janela'); raiz.id = id; raiz.hidden = true; raiz.tabIndex = -1;
  raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-modal', 'true'); raiz.setAttribute('aria-label', titulo);
  raiz.innerHTML = `<section class="folha"><header><h2></h2>${presa ? '' : `<button class="fechar" type="button" aria-label="Fechar">${iconeTela('fechar')}</button>`}</header>${miolo}</section>`;
  raiz.querySelector('h2').textContent = titulo; document.body.append(raiz);
  const fechar = () => { if (raiz.hidden || antesDeFechar?.() === false) return; raiz.hidden = true; aoFechar?.(); };
  raiz.querySelector('.fechar')?.addEventListener('click', fechar);
  raiz.addEventListener('click', (e) => { if (e.target === raiz && !presa) fechar(); }); // tocou fora da folha
  raiz.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape' && !presa) fechar(); }); // F1 a F9 não soltam poder com a tela aberta
  return {
    raiz, fechar, q: (s) => raiz.querySelector(s), refazer: montar, get aberto() { return !raiz.hidden; },
    abrir() { if (!raiz.hidden) return; raiz.hidden = false; montar?.(); raiz.focus({ preventScroll: true }); },
  };
}

// Chave de ligar. trocar(): o toque; quem usa põe o estado com por(sim).
export function criarChave(rotulo, trocar) {
  const c = el('chave', '', 'button'); c.append(el('', '', 'i')); c.setAttribute('role', 'switch'); c.setAttribute('aria-label', rotulo); c.addEventListener('click', trocar);
  return { el: c, por(sim) { c.setAttribute('aria-checked', !!sim); } };
}
// Trilho de arrastar: o dedo pega em qualquer lugar dele. aoMudar(v) a cada passo, aoSoltar() no fim. ponto: o de tela.js, para a página girada.
export function criarTrilho({ menor, maior, passo, rotulo, ponto, aoMudar, aoSoltar }) {
  const t = el('trilho'); let dedo = null, v = menor; t.append(el('cheio', '', 'i'), el('bola', '', 'b')); t.tabIndex = 0;
  for (const [n, x] of [['role', 'slider'], ['aria-valuemin', menor], ['aria-valuemax', maior], ['aria-label', rotulo]]) t.setAttribute(n, x);
  const mudar = (x) => { x = Math.max(menor, Math.min(maior, x)); if (x !== v) aoMudar(x); };
  const arrastar = (e) => { const r = t.getBoundingClientRect(), p = ponto(r.left, r.top), q = ponto(r.right, r.bottom), de = Math.min(p.x, q.x) + 22, ate = Math.max(p.x, q.x) - 22; mudar(Math.round((menor + (ponto(e.clientX, e.clientY).x - de) / (ate - de) * (maior - menor)) / passo) * passo); };
  t.addEventListener('pointerdown', (e) => { if (dedo !== null || e.button) return; dedo = e.pointerId; try { t.setPointerCapture(dedo); } catch { /* já saiu */ } arrastar(e); });
  t.addEventListener('pointermove', (e) => { if (e.pointerId === dedo) arrastar(e); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) t.addEventListener(n, (e) => { if (e.pointerId === dedo) { dedo = null; aoSoltar(); } });
  t.addEventListener('keydown', (e) => { const d = { ArrowLeft: -passo, ArrowDown: -passo, ArrowRight: passo, ArrowUp: passo }[e.key]; if (d) { e.preventDefault(); mudar(v + d); aoSoltar(); } });
  return { el: t, get arrastando() { return dedo !== null; }, por(x) { v = x; t.style.setProperty('--k', (Math.max(menor, Math.min(maior, x)) - menor) / (maior - menor)); t.setAttribute('aria-valuenow', x); } };
}
