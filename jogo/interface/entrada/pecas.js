// Peças que as telas da entrada repetem: ícones, campos, senha com olho, botões que esperam o serviço.
import { comIcone, el } from '../janela.js';

const svg = (dentro) => `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">${dentro}</svg>`;
const traco = (d, resto = '') => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" ${resto}/>`;
const ICONES = {
  olho: `${traco('M4 24q9-14 20-14t20 14q-9 14-20 14T4 24z')}<circle cx="24" cy="24" r="6.5" fill="currentColor"/>`,
  'olho-fechado': `${traco('M4 24q9-14 20-14t20 14q-9 14-20 14T4 24z')}<circle cx="24" cy="24" r="6.5" fill="currentColor"/>${traco('M8 42 40 6')}`,
  voltar: traco('M29 9 14 24l15 15'), esquerda: traco('M29 9 14 24l15 15'), direita: traco('m19 9 15 15-15 15'), mais: traco('M24 9v30M9 24h30'),
  dado: `<path d="M24 4 42 13v21L24 44 6 34V13z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>${traco('M6 13l18 10 18-10M24 23v21', 'style="stroke-width:3"')}<g fill="currentColor"><circle cx="24" cy="13.5" r="2.8"/><circle cx="12" cy="24" r="2.5"/><circle cx="18" cy="35" r="2.5"/><circle cx="30" cy="35" r="2.5"/><circle cx="33" cy="29.5" r="2.5"/><circle cx="36" cy="24" r="2.5"/></g>`,
  apagar: `${traco('M8 13h32M18 12V7h12v5M12 13l2 28h20l2-28M20 21v12M28 21v12', 'style="stroke-width:4"')}`,
  certo: traco('m10 25 10 10 18-21', 'style="stroke-width:7"'),
};
export const icone = (nome, classe = 'icone', tag = 'span') => { const e = comIcone(classe, svg(ICONES[nome]), tag); if (tag === 'button') e.type = 'button'; return e; };
export const botao = (texto, aoTocar, classe = '') => { const b = el(`botao ${classe}`, texto, 'button'); if (aoTocar) b.addEventListener('click', aoTocar); return b; };
export const botaoIcone = (nome, rotulo, aoTocar, classe = 'redondo') => { const b = icone(nome, classe, 'button'); b.setAttribute('aria-label', rotulo); b.addEventListener('click', aoTocar); return b; };

let serie = 0;
// Campo com rótulo e lugar para o erro. `erro(texto)` mostra; vazio limpa.
export function campo({ rotulo, nome, tipo = 'text', ...atributos }) {
  const raiz = el('campo'), id = `entrada-${nome}-${++serie}`, titulo = el('', rotulo, 'label'), caixa = el('caixa'), input = document.createElement('input'), falha = el('falha', '', 'p');
  titulo.htmlFor = id; falha.id = `${id}-erro`; falha.setAttribute('role', 'alert');
  for (const [k, v] of Object.entries({ id, name: nome, type: tipo, autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false', ...atributos })) input.setAttribute(k, v);
  const erro = (texto = '') => { falha.textContent = texto; input.setAttribute('aria-invalid', !!texto); if (texto) input.setAttribute('aria-describedby', falha.id); else input.removeAttribute('aria-describedby'); };
  input.addEventListener('input', () => erro());
  caixa.append(input); raiz.append(titulo, caixa, falha);
  if (tipo === 'password') {
    const olho = icone('olho', 'olho', 'button'), dizer = () => { const v = input.type === 'text'; olho.replaceChildren(...icone(v ? 'olho-fechado' : 'olho').childNodes); olho.setAttribute('aria-label', v ? 'Esconder a senha' : 'Mostrar a senha'); olho.setAttribute('aria-pressed', v); };
    olho.addEventListener('pointerdown', (e) => e.preventDefault()); // o teclado continua aberto
    olho.addEventListener('click', () => { input.type = input.type === 'text' ? 'password' : 'text'; dizer(); });
    dizer(); caixa.append(olho);
  }
  return { raiz, input, erro, get valor() { return tipo === 'password' ? input.value : input.value.trim(); } };
}

export const recado = () => { const p = el('recado', '', 'p'); p.setAttribute('role', 'alert'); return p; };
export const textoDoErro = (e) => { if (!e?.codigo) console.error(e); return e?.texto ?? 'Algo deu errado. Confira a internet e tente de novo.'; };

// Trava a tela enquanto o serviço responde, para um toque não valer por dois.
export async function esperar(raiz, b, texto, fazer) {
  if (raiz.inert) return;
  const antes = b.textContent; raiz.inert = true; b.textContent = texto; b.classList.add('esperando');
  try { return await fazer(); } finally { raiz.inert = false; b.textContent = antes; b.classList.remove('esperando'); }
}
