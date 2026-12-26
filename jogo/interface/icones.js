// Ícones desenhados aqui, em SVG de 48 x 48. Os de skill estão em icones-skills.js.
import { SKILLS } from '../regras/classes.js';
import { desenhoAtaque, desenhoSkill } from './icones-skills.js';

const svg = (dentro) => `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">${dentro}</svg>`;

const TELA = {
  livro: '<path d="M6 11c7-3 13-2 18 2v26c-5-4-11-5-18-2zM42 11c-7-3-13-2-18 2v26c5-4 11-5 18-2z" fill="currentColor" opacity=".92"/><path d="m33 17 1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#c9a765"/>',
  deitar: '<rect x="5" y="22" width="36" height="20" rx="4" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M12 15C16 8 25 5 33 9" fill="none" stroke="#c9a765" stroke-width="3.5" stroke-linecap="round"/><path d="m31 3 7 9-11 1z" fill="#c9a765"/>',
  cadeado: '<path d="M14 22v-7a10 10 0 0 1 20 0v7" fill="none" stroke="currentColor" stroke-width="5"/><rect x="8" y="20" width="32" height="23" rx="5" fill="currentColor"/><path d="M24 28v7" stroke="#c9a765" stroke-width="5" stroke-linecap="round"/>',
  som: '<path d="M5 18h8L25 8v32L13 30H5z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M32 17q6 7 0 14M37 11q11 13 0 26" fill="none" stroke="#a8772f" stroke-width="4" stroke-linecap="round"/>',
  mudo: '<path d="M5 18h8L25 8v32L13 30H5z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m32 18 12 12M44 18 32 30" stroke="#a5281c" stroke-width="4.5" stroke-linecap="round"/>',
  botoes: '<circle cx="31" cy="31" r="12" fill="currentColor"/><circle cx="11" cy="37" r="6" fill="currentColor"/><circle cx="14" cy="19" r="6" fill="#c9a765"/><circle cx="31" cy="10" r="6" fill="currentColor"/>',
  voltar: '<path d="M20 10 8 22l12 12M9 22h20c7 0 11 4 11 13" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>',
  fechar: '<path d="m13 13 22 22M35 13 13 35" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  fala: '<path d="M6 10h36v23H23l-9 8v-8H6z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M15 21.5h.1M24 21.5h.1M33 21.5h.1" stroke="#c9a765" stroke-width="5" stroke-linecap="round"/>',
  menu: '<path d="M8 13h32M8 24h32M8 35h32" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  mochila: '<path d="M16 14V10a8 8 0 0 1 16 0v4" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M9 20Q9 12 17 12h14q8 0 8 8v18q0 4-4 4H13q-4 0-4-4z" fill="currentColor"/><path d="M9 25h30" stroke="#f9f2e0" stroke-width="2.5"/><rect x="19" y="22" width="10" height="9" rx="2.5" fill="#c9a765" stroke="#f9f2e0" stroke-width="2"/>',
  atributos: '<path d="M7 28h8v13H7zM20 18h8v23h-8zM33 25h8v16h-8z" fill="currentColor"/><path d="m24 3 2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#c9a765"/>',
  classe: '<path d="M24 5q9 5 17 4 1 24-17 34Q6 33 7 9q8 1 17-4z" fill="currentColor"/><path d="m24 13 3 7 7 .6-5.3 4.9L30.4 33 24 29l-6.4 4 1.7-7.5L14 20.6l7-.6z" fill="#c9a765"/>',
  pessoa: '<circle cx="24" cy="15" r="10" fill="currentColor"/><path d="M5 43q0-16 19-16t19 16z" fill="currentColor"/>',
  troca: '<circle cx="15" cy="16" r="7" fill="currentColor"/><path d="M3 38q0-13 12-13t12 13z" fill="currentColor"/><path d="M28 12h14l-5-6M42 24H30l5 6" fill="none" stroke="#a8772f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  recomecar: '<path d="M38 14A17 17 0 1 0 41 27" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/><path d="m41 5-1 13-12-3z" fill="#c9a765"/>',
  automatico: '<path d="M19 5h10v8l7 9v17q0 4-4 4H16q-4 0-4-4V22l7-9z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/><path d="M14 27h20v11q0 3-3 3H17q-3 0-3-3z" fill="currentColor"/><path d="m27 19-9 12h6l-3 9 10-13h-6z" fill="#c9a765" stroke="#f9f2e0" stroke-width="1.5"/>',
  loja: '<path d="M8 20h32v21H8z" fill="currentColor"/><path d="M7 8h34l4 12q-4 5-8 0-4 5-8.5 0-4.5 5-9 0-4 5-8 0-4 5-8.5 0z" fill="#c9a765"/><path d="M20 28h9v13h-9z" fill="#f9f2e0"/>',
  bancada: '<path d="M5 24h38v7H5zM9 31h6v12H9zM33 31h6v12h-6z" fill="currentColor"/><path d="m17 21 9-9M22 6l10 10-4 4L18 10z" fill="#c9a765" stroke="#c9a765" stroke-width="3" stroke-linecap="round"/>',
  teste: '<path d="M18 6h12M21 6v13L9 38q-2 5 4 5h22q6 0 4-5L27 19V6" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 30h16l5 9q0 1.5-2 1.5H13q-2 0-2-1.5z" fill="#c9a765"/>',
};
// id de SKILLS, ou 'ataque' com o tipo da arma na mão.
export const iconeSkill = (id, tipo = 'espada') => svg(id === 'ataque' ? desenhoAtaque(tipo) : desenhoSkill(id, SKILLS[id]?.classe));
export const iconeTela = (nome) => svg(TELA[nome]);
