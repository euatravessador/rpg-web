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
