// Skills: as 9 da classe, o nível de cada uma, o que muda ao subir e o caminho para o botão.
import { ARMAS, ATAQUE, CLASSES, NIVEL_DA_AVANCADA, NIVEL_DA_ESCOLHA, SKILLS, SKILL_MAXIMA, skillNoNivel } from '../regras/classes.js';
import { armaNaMao, fichaDoJogador, nivelDaSkill, pontosDeSkillLivres, previaDaSkill } from '../regras/jogador.js';
import { recargaDaSkill } from '../regras/luta.js';
import { iconeSkill, iconeTela } from './icones.js';
import { comIcone, conta, criarJanela, el } from './janela.js';
import { descrever } from './textos.js';

const AVANCADA = `Classe avançada, nível ${NIVEL_DA_AVANCADA}`;
export const daClasse = (classe, avancada) => Object.values(SKILLS).filter((s) => s.classe === classe && (s.nivel === NIVEL_DA_AVANCADA) === avancada);
export const cadeado = () => comIcone('cadeado', iconeTela('cadeado'));

// jogador(): o jogador salvo. subir(id): gasta um ponto, salva e devolve { ok, texto }. atalho(id): fecha e leva ao painel dos botões, com a skill já escolhida.
export function criarSkills({ jogador, subir, atalho }) {
  const janela = criarJanela({ id: 'livro', titulo: 'Skills', montar, miolo: '<div class="meio"><div class="rola"></div><div class="ficha-item"></div></div><p class="recado" role="status"></p>' });
  const { q } = janela, livres = el('bolso'); q('header h2').after(livres); let escolhida = null;
  const dizer = (r) => { q('.recado').textContent = r?.texto ?? ''; q('.recado').classList.toggle('bom', !!r?.ok); };
  function montar() { dizer(); mostrar(); }
  function casa(j, id, nome, n) {
    const b = el('casa', '', 'button'), arte = comIcone('arte', iconeSkill(id, ARMAS[armaNaMao(j)?.id]?.tipo)); b.append(arte, el('rotulo', nome, 'span'));
    if (n === 0) { b.classList.add('fechada'); arte.append(cadeado()); } else if (n) { const c = el('canto', n, 'b'); c.classList.toggle('cheio', n === SKILL_MAXIMA); b.append(c); }
    b.classList.toggle('escolhida', id === escolhida); b.setAttribute('aria-pressed', id === escolhida); b.setAttribute('aria-label', `${nome}${n ? `, nível ${n}` : n === 0 ? `, fechada: ${AVANCADA}` : ''}`);
    b.addEventListener('click', () => { escolhida = id; dizer(); mostrar(); }); return b;
  }
  function mostrar() {
    const j = jogador(), pontos = pontosDeSkillLivres(j), primeiras = daClasse(j.classe, false), ultimas = daClasse(j.classe, true), ficha = q('.ficha-item'), lista = q('.rola');
    livres.textContent = `${conta(pontos)} ${pontos === 1 ? 'ponto livre' : 'pontos livres'}`; livres.classList.toggle('tem', pontos > 0); livres.hidden = ficha.hidden = !primeiras.length;
    if (!primeiras.length) { lista.className = 'rola'; return lista.replaceChildren(el('vazio', `Suas skills chegam com a classe. No nível ${NIVEL_DA_ESCOLHA}, fale com o Mestre das Classes, em qualquer cidade.`, 'p')); }
    if (escolhida !== ATAQUE && SKILLS[escolhida]?.classe !== j.classe) escolhida = primeiras[0].id;
    const deCima = lista.scrollTop; lista.className = 'rola casas';
    lista.replaceChildren(...primeiras.map((s) => casa(j, s.id, s.nome, nivelDaSkill(j, s.id))), casa(j, ATAQUE, 'Ataque simples'), el('grupo', AVANCADA, 'h3'), ...ultimas.map((s) => casa(j, s.id, s.nome, nivelDaSkill(j, s.id)))); lista.scrollTop = deCima;
    detalhar(j, pontos, ficha);
  }
  function detalhar(j, pontos, ficha) {
    const id = escolhida, s = SKILLS[id], n = nivelDaSkill(j, id), topo = el('topo'), texto = el('texto'), por = el('botao claro', 'Pôr no atalho', 'button'), dupla = el('dupla'); dupla.append(por); por.addEventListener('click', () => { janela.fechar(); atalho(id); });
    topo.append(comIcone('arte', iconeSkill(id, ARMAS[armaNaMao(j)?.id]?.tipo)), texto); texto.append(el('nome', s?.nome ?? 'Ataque simples', 'b'));
    if (!s) { texto.append(el('preco', 'Não gasta SP', 'span')); return ficha.replaceChildren(topo, el('diz', 'O golpe da sua arma. Fica mais forte com a arma e os atributos, não com pontos de skill.', 'p'), dupla); }
    const volta = recargaDaSkill(fichaDoJogador(j), id), espera = +volta.toFixed(volta < 10 ? 1 : 0), agora = skillNoNivel(id, n || 1), barra = el('barrinha'); for (let i = 1; i <= SKILL_MAXIMA; i++) barra.append(el(i <= n ? 'cheia' : '', '', 'i'));
    texto.append(el('preco', `${n ? `Nível ${n} de ${SKILL_MAXIMA}` : AVANCADA} · SP ${s.mana} · volta em ${espera.toLocaleString('pt-BR')} s`, 'span')); if (n) texto.append(barra);
    const partes = [topo, el('diz', `${descrever(agora)}.`, 'p')];
    if (!n) { ficha.replaceChildren(...partes, el('serve', `No nível ${NIVEL_DA_AVANCADA}, fale com o Mestre das Classes e vire ${CLASSES[j.classe].avancada}.`, 'p')); return; }
    const muda = el('muda'), sobe = el('botao subir', n < SKILL_MAXIMA ? `Subir para ${n + 1}` : 'No máximo', 'button'); sobe.disabled = n >= SKILL_MAXIMA || !pontos; dupla.append(sobe);
    if (n < SKILL_MAXIMA) muda.append(el('', pontos ? `Subindo para o nível ${n + 1}:` : `No nível ${n + 1}, quando você tiver um ponto:`, 'b'));
    muda.append(...previaDaSkill(j, id).map((m) => { const l = el('', `${m.nome.startsWith('Duração') ? 'Dura' : m.nome} `, 'span'); l.append(el('', `${m.de} → ${m.para}`, 'b')); return l; }));
    sobe.addEventListener('click', () => { const r = subir(id); mostrar(); dizer(r.ok ? null : r); });
    ficha.replaceChildren(...partes, muda, dupla);
  }
  return janela;
}
