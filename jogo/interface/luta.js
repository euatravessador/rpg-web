// O que a luta escreve na tela: números, barra do monstro, subida de nível e a queda. Medidas em px do jogo, as de `naTela`.
import { SKILLS } from '../regras/classes.js';
import { iconeSkill } from './icones.js';
import { comIcone, conta, criarJanela, el } from './janela.js';

const camada = () => { let c = document.getElementById('luta'); if (!c) { c = el('luta'); c.id = 'luta'; c.setAttribute('aria-hidden', 'true'); document.getElementById('rotulos').after(c); } return c; };

// ---- Números ---- os mesmos 32 elementos, sempre reaproveitados: em luta cheia o mais antigo some antes.
const QUANTOS = 32, numeros = []; let vez = 0;
// tipo: 'dano' | 'critico' | 'recebido' | 'cura' | 'errou'. texto: número ou palavra.
export function numero(x, y, texto, tipo) {
  if (!numeros.length) for (let i = 0; i < QUANTOS; i++) { const e = el('numero', '', 'b'); camada().append(e); numeros.push(e); }
  const e = numeros[vez = (vez + 1) % QUANTOS], n = tipo === 'critico' ? 1 : 0, lado = (vez % 5 - 2) * 9, em = (dx, dy, k) => `translate3d(${(x + dx).toFixed(1)}px,${(y + dy).toFixed(1)}px,0) translate(-50%,-50%) scale(${k})`;
  e.className = `numero ${tipo}`; e.textContent = typeof texto === 'number' ? `${tipo === 'cura' ? '+' : ''}${conta(texto)}` : texto;
  for (const a of e.getAnimations()) a.cancel();
  e.animate([{ transform: em(lado * 0.3, 0, n ? 1.9 : 0.6), opacity: 1 }, { transform: em(lado * 0.6, -16, n ? 1 : 1.12), offset: 0.16 }, { transform: em(lado * 0.8, -30, 1), opacity: 1, offset: 0.6 }, { transform: em(lado, -46, 0.94), opacity: 0 }], { duration: n ? 1100 : 850, easing: 'ease-out' });
}

// ---- Monstro ---- uma por monstro. x, y: um ponto acima da cabeça. alvo: true no monstro escolhido.
export function criarBarraMonstro({ nome, nivel, chefe }) {
  const raiz = el(`monstro${chefe ? ' chefe' : ''}`), titulo = el('nome'), fio = el('', '', 'i'), barra = el('barra'); let parte = -1;
  titulo.append(el('', `Nv ${nivel}`, 'b'), ` ${nome}`); barra.append(fio); raiz.append(el('seta'), titulo, barra); raiz.style.visibility = 'hidden'; camada().append(raiz);
  return {
    mostrar(vida, vidaMax, x, y, alvo) {
      const p = Math.max(0, Math.min(1, vida / vidaMax)); if (p !== parte) { parte = p; fio.style.transform = `scaleX(${p})`; raiz.classList.toggle('ferido', p < 1); }
      raiz.classList.toggle('alvo', !!alvo); raiz.style.visibility = 'visible'; raiz.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    },
    esconder() { raiz.style.visibility = 'hidden'; },
    tirar() { raiz.remove(); },
  };
}

// ---- Subida de nível e queda ---- voltar(): leva para a cidade e devolve a vida.
export function criarAvisosDeLuta({ voltar }) {
  const festa = el('festa'); festa.hidden = true; festa.setAttribute('role', 'status'); document.body.append(festa); let some = 0;
  const queda = criarJanela({ id: 'queda', titulo: 'Você caiu', presa: true, miolo: '<p>Descanse um pouco e tente de novo.</p><button class="botao" type="button">Voltar para a cidade</button>' });
  queda.q('.botao').addEventListener('click', () => { queda.fechar(); voltar(); });
  return {
    cair: queda.abrir, levantar: queda.fechar, get caido() { return queda.aberto; },
    // nivel: o novo. r: o que ganharXp devolveu.
    subiu(nivel, { pontos = 0, skills = [] } = {}) {
      const novas = el('novas'); novas.append(...skills.map((s) => { const d = el('nova'); d.append(comIcone('arte', iconeSkill(s.id)), el('', SKILLS[s.id].nome, 'span')); return d; }));
      festa.replaceChildren(el('grande', `Nível ${nivel}`, 'b'), ...(pontos ? [el('', `+${pontos} pontos de atributo`, 'span')] : []), ...(skills.length ? [el('', skills.length > 1 ? 'Skills novas' : 'Skill nova', 'small'), novas] : []));
      festa.hidden = true; void festa.offsetWidth; festa.hidden = false; clearTimeout(some); some = setTimeout(() => { festa.hidden = true; }, skills.length ? 4200 : 2800);
    },
  };
}
