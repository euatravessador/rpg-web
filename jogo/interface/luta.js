// O que a luta escreve na tela: números, barra do monstro, subida de nível e a queda. Medidas em px do jogo, as de `naTela`.
import { SKILLS } from '../regras/classes.js';
import { iconeSkill } from './icones.js';
import { comIcone, conta, criarJanela, el } from './janela.js';

const camada = () => { let c = document.getElementById('luta'); if (!c) { c = el('luta'); c.id = 'luta'; c.setAttribute('aria-hidden', 'true'); document.getElementById('rotulos').after(c); } return c; };

// ---- Números ---- os mesmos 32 elementos, sempre reaproveitados: em luta cheia o mais antigo some antes.
const QUANTOS = 32, numeros = []; let vez = 0, recentes = []; // recentes: { x, y, larg, t } dos que ainda estão no mesmo lugar
const comNome = new Set(); // nomes de monstro à vista: { x, y, larg, topo }
const VAGAS = [[0, 0], [1, 0], [-1, 0], [0, -1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, -2], [1, -2], [-1, -2], [0, -3], [0, -4]]; // onde tentar, em larguras e alturas
// tipo: 'dano' | 'critico' | 'recebido' | 'cura' | 'sp' | 'errou'. texto: número ou palavra.
export function numero(x, y, texto, tipo) {
  if (!numeros.length) for (let i = 0; i < QUANTOS; i++) { const e = el('numero', '', 'b'); camada().append(e); numeros.push(e); }
  const n = tipo === 'critico' ? 1 : 0, escrito = typeof texto === 'number' ? `${tipo === 'cura' || tipo === 'sp' ? '+' : ''}${conta(texto)}` : texto, larg = escrito.length * (n ? escrito.length > 5 ? 17 : 20 : 13) + 8, t = performance.now(), sobe = (r) => Math.min(30, (t - r.t) / 17);
  recentes = recentes.filter((r) => t - r.t < 600);
  const [dx0, dy0] = VAGAS.find(([a, c]) => recentes.every((r) => Math.abs(x + a * larg - r.x) > (larg + r.larg) / 2 || Math.abs(y + c * 26 - r.y + sobe(r)) > (n ? 30 : 24))
    && [...comNome].every((b) => Math.abs(x + a * larg - b.x) > (larg + b.larg) / 2 || y + c * 26 - 44 > b.y || y + c * 26 + 12 < b.topo)) ?? [0, 0]; // nem parado nem subindo passa por cima de um nome
  const meia = larg / 2 + 4, cabe = document.documentElement.classList.contains('girado') ? innerHeight : innerWidth;
  x = Math.min(cabe - meia, Math.max(meia, x + dx0 * larg)); y = Math.max(34, y + dy0 * 26); // inteiro na tela, mesmo com o monstro na beira
  recentes.push({ x, y, larg, t });
  const e = numeros[vez = (vez + 1) % QUANTOS], em = (dx, dy, k) => `translate3d(${(x + dx).toFixed(1)}px,${(y + dy).toFixed(1)}px,0) translate(-50%,-50%) scale(${k})`;
  e.className = `numero ${tipo}${escrito.length > 5 ? ' longo' : ''}`; e.textContent = escrito;
  for (const a of e.getAnimations()) a.cancel();
  e.animate([{ transform: em(0, 0, n ? 1.9 : 0.6), opacity: 1 }, { transform: em(0, -16, n ? 1 : 1.12), offset: 0.16 }, { transform: em(0, -30, 1), opacity: 1, offset: 0.6 }, { transform: em(0, -46, 0.94), opacity: 0 }], { duration: n ? 1100 : 850, easing: 'ease-out' });
}

// ---- Monstro ---- uma por monstro. x, y: um ponto acima da cabeça. alvo: true no monstro escolhido. nome: se é para escrever o nome.
export function criarBarraMonstro({ nome, nivel, chefe }) {
  const nomeInteiro = `Nv ${nivel} ${nome}`;
  const raiz = el(`monstro${chefe ? ' chefe' : ''}`), titulo = el('nome'), fio = el('', '', 'i'), barra = el('barra'); let parte = -1;
  titulo.append(el('', `Nv ${nivel}`, 'b'), ` ${nome}`); barra.append(fio); raiz.append(el('seta'), titulo, barra); raiz.style.visibility = 'hidden'; camada().append(raiz);
  const onde = { x: 0, y: 0, larg: 0, topo: 0 };
  return {
    folga: 0, // px acima de y em que um número não cobre o nome
    mostrar(vida, vidaMax, x, y, alvo, nome) {
      const p = Math.max(0, Math.min(1, vida / vidaMax)); if (p !== parte) { parte = p; fio.style.transform = `scaleX(${p})`; raiz.classList.toggle('ferido', p < 1); }
      raiz.classList.toggle('alvo', !!alvo); raiz.classList.toggle('calado', !nome); this.folga = nome ? chefe ? 54 : alvo ? 50 : 44 : 14;
      if (nome) { onde.x = x; onde.y = y - 11; onde.larg = (nomeInteiro.length + 1) * (alvo ? 7.6 : 6.6); onde.topo = y - this.folga + 13; comNome.add(onde); } else comNome.delete(onde); raiz.style.visibility = 'visible'; raiz.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    },
    esconder() { comNome.delete(onde); raiz.style.visibility = 'hidden'; },
    tirar() { comNome.delete(onde); raiz.remove(); },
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
    subiu(nivel, { pontos = 0, pontosDeSkill = 0, podeEscolher, podeEvoluir, skills = [] } = {}) {
      const novas = el('novas'); novas.append(...skills.map((s) => { const d = el('nova'); d.append(comIcone('arte', iconeSkill(s.id)), el('', SKILLS[s.id].nome, 'span')); return d; }));
      festa.replaceChildren(el('grande', `Nível ${nivel}`, 'b'), ...(pontos ? [el('', `+${pontos} pontos de atributo`, 'span')] : []), ...(pontosDeSkill ? [el('', `+${pontosDeSkill} ${pontosDeSkill === 1 ? 'ponto' : 'pontos'} de skill`, 'span')] : []), ...(podeEscolher || podeEvoluir ? [el('mestre', `Você já pode ${podeEscolher ? 'escolher sua classe' : 'evoluir de classe'}. Fale com o Mestre das Classes, na cidade.`, 'span')] : []), ...(skills.length ? [el('', skills.length > 1 ? 'Skills novas' : 'Skill nova', 'small'), novas] : []));
      festa.hidden = true; void festa.offsetWidth; festa.hidden = false; clearTimeout(some); some = setTimeout(() => { festa.hidden = true; }, podeEscolher || podeEvoluir ? 6500 : skills.length ? 4200 : 2800);
    },
  };
}
