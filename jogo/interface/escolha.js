// Escolha de classe com o Mestre das Classes: tela cheia, uma classe por vez, com confirmação.
import { CLASSES, NIVEL_DA_AVANCADA, SKILLS, armaDe, skillNoNivel } from '../regras/classes.js';
import { CORES } from './icones-skills.js';
import { iconeSkill } from './icones.js';
import { criarJanela, comIcone, el } from './janela.js';
import { desenhoDaArma } from './mochila.js';
import { cadeado, daClasse } from './skills.js';
import { descrever } from './textos.js';

const NOME_DO_TIPO = { espada: 'Espada', cajado: 'Cajado', pistola: 'Pistola', arco: 'Arco', soqueira: 'Soqueira', adaga: 'Adaga' };
const JEITO = {
  montante: ['Forte e resistente. Luta de perto, com golpes pesados.', 'muralha'], tempestario: ['Fogo, gelo, pedra e raio, sempre de longe.', 'folego-novo'],
  bacamarteiro: ['Tiro rápido de longe e estrago de canhão.', 'mira-firme'], ventaneiro: ['Flechas de longe, levadas por vento e folhas.', 'manto-de-folhas'],
  ferrabras: ['Socos em sequência, colado no inimigo.', 'sangue-quente'], vulto: ['Rápido e traiçoeiro: crítico, veneno e sombra.', 'ligeireza'],
};
const DESTAQUE = 5; // degrau da arma mostrada: a mais trabalhada da classe

// escolher(id): troca a classe, salva e devolve { ok, texto }. Fechar sem escolher é permitido: o Mestre abre de novo.
export function criarEscolha({ escolher }) {
  const janela = criarJanela({ id: 'escolha', titulo: 'Escolha sua classe', montar: () => ver(atual), miolo: `
    <div class="classes" role="tablist" aria-label="Classes"></div>
    <div class="palco"><div class="raios"></div><div class="arma"></div><div class="titulo"><h3></h3><span></span><small></small></div></div>
    <div class="sobre"><p class="jeito"></p><div class="propria"></div><div class="oito"></div><p class="diz" role="status"></p></div>
    <button class="botao confirmar" type="button"></button>
    <div class="certeza" role="alertdialog" aria-label="Confirmar a classe" hidden><div class="folha"><div class="arma"></div><h3></h3><p>Não dá para trocar depois.</p><p class="erro" role="status"></p><div class="dupla"><button class="botao claro" type="button">Ver de novo</button><button class="botao sim" type="button"></button></div></div></div>` });
  const { q, raiz } = janela, classes = Object.values(CLASSES).filter((c) => c.id !== 'peregrino'), certeza = q('.certeza'); let atual = classes[0].id;
  const abas = classes.map((c) => { const b = el('aba', '', 'button'); b.setAttribute('role', 'tab'); b.style.setProperty('--cor', CORES[c.id][1]); b.append(desenhoDaArma(armaDe(c.tipo, DESTAQUE).id, 104), el('', c.nome, 'span')); b.addEventListener('click', () => ver(c.id)); q('.classes').append(b); return b; });
  function falar(s, b) { q('.diz').replaceChildren(el('', `${s.nome}${s.nivel === NIVEL_DA_AVANCADA ? ', da classe avançada' : ''}. `, 'b'), `${descrever(skillNoNivel(s.id, 1))}.`); for (const o of q('.oito').children) o.classList.toggle('vista', o === b); }
  function ver(id) {
    atual = id; certeza.hidden = true;
    const c = CLASSES[id], [jeito, propria] = JEITO[id], [claro, medio, escuro] = CORES[id], skills = [...daClasse(id, false), ...daClasse(id, true)];
    for (const [n, v] of [['--claro', claro], ['--medio', medio], ['--escuro', escuro]]) raiz.style.setProperty(n, v);
    abas.forEach((b, i) => { b.setAttribute('aria-selected', classes[i].id === id); });
    q('.palco .arma').replaceChildren(desenhoDaArma(armaDe(c.tipo, DESTAQUE).id, 360)); q('.palco h3').textContent = c.nome; q('.palco .titulo span').textContent = `Arma: ${NOME_DO_TIPO[c.tipo]}`; q('.palco small').textContent = `No nível ${NIVEL_DA_AVANCADA} vira ${c.avancada}`;
    q('.jeito').textContent = jeito;
    const p = el('', '', 'p'); p.append(el('', `${SKILLS[propria].nome}: `, 'b'), descrever(skillNoNivel(propria, 1))); q('.propria').replaceChildren(comIcone('arte', iconeSkill(propria)), p);
    q('.oito').replaceChildren(...skills.map((s) => { const b = comIcone('arte', iconeSkill(s.id), 'button'); b.type = 'button'; b.setAttribute('aria-label', s.nome); if (s.nivel === NIVEL_DA_AVANCADA) b.append(cadeado(), el('', `Nível ${s.nivel}`, 'small')); b.addEventListener('click', () => falar(s, b)); return b; }));
    falar(skills[0], q('.oito').firstChild); q('.confirmar').textContent = `Quero ser ${c.nome}`;
  }
  q('.confirmar').addEventListener('click', () => { const c = CLASSES[atual]; q('.certeza .arma').replaceChildren(desenhoDaArma(armaDe(c.tipo, DESTAQUE).id, 240)); q('.certeza h3').textContent = `Virar ${c.nome}?`; q('.sim').textContent = `Sim, ${c.nome}`; q('.erro').textContent = ''; certeza.hidden = false; });
  q('.claro').addEventListener('click', () => { certeza.hidden = true; });
  q('.sim').addEventListener('click', () => { const r = escolher(atual); if (r.ok) janela.fechar(); else q('.erro').textContent = r.texto; });
  return janela;
}
