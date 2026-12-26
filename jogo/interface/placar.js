// Placar do alto: nome, classe, nível, vida, SP, XP e as vantagens que estão valendo.
import { SKILLS } from '../regras/classes.js';
import { nomeDaClasse } from '../regras/jogador.js';
import { xpParaSubir } from '../regras/progresso.js';
import { EFEITOS } from '../regras/itens.js';
import { ITEM, desenhoDoItem } from './bolsa.js';
import { iconeSkill } from './icones.js';
import { comIcone, conta, el } from './janela.js';

const VANTAGENS = Object.values(SKILLS).filter((s) => s.alvo === 'si' && s.estados), DE_ITEM = Object.keys(EFEITOS).filter((id) => EFEITOS[id].estado).map((id) => ({ id, item: true, estados: [EFEITOS[id].estado], nome: ITEM[id].nome }));
const tempo = (s) => (s >= 100 ? `${Math.ceil(s / 60)}m` : String(Math.ceil(s)));

export function criarPlacar() {
  const raiz = document.createElement('div'); raiz.id = 'placar';
  raiz.innerHTML = `<div class="quem"><b class="nivel"></b><span class="nome"></span><span class="classe"></span></div>
    ${[['vida', 'Vida'], ['mana', 'SP'], ['xp', 'XP']].map(([id, nome]) => `<div class="medida ${id}"><i></i><span>${nome}</span><b></b></div>`).join('')}<div class="vantagens"></div>`;
  (document.getElementById('interface') ?? document.body).prepend(raiz);
  const q = (s) => raiz.querySelector(s), escrito = new Map(), chips = q('.vantagens'); let abertas = [];
  const barras = Object.fromEntries(['vida', 'mana', 'xp'].map((id) => [id, { fio: q(`.${id} i`), n: q(`.${id} b`) }]));
  function por(e, texto) { if (escrito.get(e) !== texto) { escrito.set(e, texto); e.textContent = texto; } } // só mexe na tela quando muda
  function barra(id, tem, cabe) {
    const b = barras[id], t = Math.ceil(tem), chave = `${t}/${cabe}`; if (b.chave === chave) return;
    b.chave = chave; b.fio.style.transform = `scaleX(${Number.isFinite(cabe) ? Math.min(1, Math.max(0, tem / cabe)) : 1})`;
    b.n.textContent = Number.isFinite(cabe) ? `${conta(t)} / ${conta(cabe)}` : 'máximo';
    if (id === 'vida') raiz.classList.toggle('perigo', tem / cabe < 0.3);
  }
  return {
    // Chamar a cada quadro. agora: o relógio do jogo, o mesmo dos estados.
    mostrar(j, lutador, agora) {
      por(q('.nome'), j.nome); por(q('.classe'), nomeDaClasse(j)); por(q('.nivel'), String(j.nivel));
      barra('vida', lutador.vida, lutador.ficha.vidaMax); barra('mana', lutador.mana, lutador.ficha.manaMax); barra('xp', j.xp, xpParaSubir(j.nivel));
      const ativas = [...VANTAGENS, ...DE_ITEM].filter((s) => (s.item || s.classe === j.classe) && s.estados.some((e) => lutador.estados[e.id]?.ate > agora));
      if (ativas.length !== abertas.length || ativas.some((s, i) => s !== abertas[i])) { abertas = ativas; chips.replaceChildren(...ativas.map((s) => { const c = s.item ? el('vantagem de-item') : comIcone('vantagem', iconeSkill(s.id)); if (s.item) c.append(desenhoDoItem(s.id, 64)); c.append(document.createElement('b')); return c; })); }
      ativas.forEach((s, i) => por(chips.children[i].lastChild, tempo(Math.max(...s.estados.map((e) => lutador.estados[e.id]?.ate ?? 0)) - agora)));
    },
  };
}
