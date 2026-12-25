// Placar do alto: nome, classe, nível, vida, mana, XP e as vantagens que estão valendo.
import { CLASSES, SKILLS } from '../regras/classes.js';
import { xpParaSubir } from '../regras/progresso.js';
import { iconeSkill } from './icones.js';
import { comIcone, conta } from './janela.js';

const VANTAGENS = Object.values(SKILLS).filter((s) => s.alvo === 'si' && s.estados);

export function criarPlacar() {
  const raiz = document.createElement('div'); raiz.id = 'placar';
  raiz.innerHTML = `<div class="quem"><b class="nivel"></b><span class="nome"></span><span class="classe"></span></div>
    ${[['vida', 'Vida'], ['mana', 'Mana'], ['xp', 'XP']].map(([id, nome]) => `<div class="medida ${id}"><i></i><span>${nome}</span><b></b></div>`).join('')}<div class="vantagens"></div>`;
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
      por(q('.nome'), j.nome); por(q('.classe'), CLASSES[j.classe].nome); por(q('.nivel'), String(j.nivel));
      barra('vida', lutador.vida, lutador.ficha.vidaMax); barra('mana', lutador.mana, lutador.ficha.manaMax); barra('xp', j.xp, xpParaSubir(j.nivel));
      const ativas = VANTAGENS.filter((s) => s.classe === j.classe && s.estados.some((e) => lutador.estados[e.id]?.ate > agora));
      if (ativas.length !== abertas.length || ativas.some((s, i) => s !== abertas[i])) { abertas = ativas; chips.replaceChildren(...ativas.map((s) => { const c = comIcone('vantagem', iconeSkill(s.id)); c.append(document.createElement('b')); return c; })); }
      ativas.forEach((s, i) => por(chips.children[i].lastChild, `${Math.ceil(Math.max(...s.estados.map((e) => lutador.estados[e.id]?.ate ?? 0)) - agora)}`));
    },
  };
}
