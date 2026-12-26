// Mestre das Classes: escolher a classe no 10, evoluir no 70 e, fora disso, dizer em que nível voltar.
import { CLASSES, NIVEL_DA_AVANCADA, NIVEL_DA_ESCOLHA, skillNoNivel } from '../regras/classes.js';
import { nomeDaClasse, podeEscolherClasse, podeEvoluir } from '../regras/jogador.js';
import { criarEscolha } from './escolha.js';
import { CORES } from './icones-skills.js';
import { iconeSkill } from './icones.js';
import { comIcone, criarJanela, el } from './janela.js';
import { cadeado, daClasse } from './skills.js';
import { descrever } from './textos.js';

// jogador(): o jogador salvo. escolher(id) e evoluir(): fazem, salvam e devolvem { ok, texto }.
// livre(id), só no modo administrador: troca para qualquer classe, a qualquer hora.
export function criarMestre({ jogador, escolher, evoluir, livre }) {
  const escolha = criarEscolha({ escolher(id) { const r = escolher(id); if (r.ok) { festa = true; janela.abrir(); } return r; } }); // a escolha fecha e ele dá os parabéns por baixo
  const janela = criarJanela({ id: 'mestre', titulo: 'Mestre das Classes', aoFechar: () => { festa = false; }, montar, miolo: '<div class="rola"></div><p class="recado" role="status"></p><button class="botao" type="button"></button>' });
  const { q, raiz } = janela, botao = q('.botao'); let festa = false, fazer = janela.fechar;
  botao.addEventListener('click', () => fazer());
  function linha(s, fechada) {
    const l = el('linha'), t = el('texto'), arte = comIcone('arte', iconeSkill(s.id)); if (fechada) arte.append(cadeado()); t.append(el('nome', s.nome, 'b'), el('', `${descrever(skillNoNivel(s.id, 1))}.`, 'small')); l.append(arte, t); return l;
  }
  function espera(j, ate) { const b = el('caminho'), f = el('', '', 'i'); f.style.width = `${Math.min(100, j.nivel / ate * 100)}%`; b.append(f, el('', `Nível ${j.nivel} de ${ate}`, 'span')); return b; }
  function montar() {
    const j = jogador(), c = CLASSES[j.classe], duas = daClasse(j.classe, true), pode = podeEvoluir(j), [claro, medio, escuro] = CORES[j.classe]; q('.recado').textContent = '';
    for (const [n, v] of [['--claro', claro], ['--medio', medio], ['--escuro', escuro]]) raiz.style.setProperty(n, v);
    raiz.classList.toggle('brilha', pode || festa); botao.textContent = festa ? 'Continuar' : 'Até logo'; fazer = janela.fechar;
    const faixa = (cima, nome) => { const f = el('faixa'); f.append(el('', cima, 'span'), el('grande', nome, 'b')); return f; }, diz = (t) => el('diz', t, 'p');
    let partes;
    if (livre) partes = [faixa('Você é', nomeDaClasse(j)), diz('Administrador: troque de classe quando quiser. Vem avançada, com todas as skills no máximo.'), ...Object.values(CLASSES).map((c) => {
      const b = el('botao claro', c.avancada ? `${c.avancada} (${c.nome})` : c.nome, 'button'); b.disabled = c.id === j.classe; b.addEventListener('click', () => { const r = livre(c.id); montar(); q('.recado').textContent = r.texto; }); return b;
    })];
    else if (j.classe === 'peregrino') partes = [diz(`Você ainda não tem classe. Volte aqui no nível ${NIVEL_DA_ESCOLHA}: são seis caminhos, cada um com sua arma e suas skills.`), espera(j, NIVEL_DA_ESCOLHA)];
    else if (festa || j.avancada) partes = [faixa(festa ? 'Agora você é' : 'Você já é', nomeDaClasse(j)), diz(festa ? j.avancada ? 'Duas skills novas abriram. Ponha as duas nos botões em Skills, na borda direita.' : `${daClasse(j.classe, false).length} skills abriram. Para ver e melhorar cada uma, toque em Skills, na borda direita. Volte no nível ${NIVEL_DA_AVANCADA} para virar ${c.avancada}.` : 'Você chegou ao fim deste caminho. Não tenho mais nada para ensinar.'), ...(j.avancada ? duas : daClasse(j.classe, false)).map((s) => linha(s))];
    else if (pode) { partes = [faixa(`${c.nome} vira`, c.avancada), diz('Você está pronto. O nome muda, tudo o que você tem continua, e duas skills abrem:'), ...duas.map((s) => linha(s))]; botao.textContent = `Virar ${c.avancada}`; fazer = () => { const r = evoluir(); if (!r.ok) { q('.recado').textContent = r.texto; return; } festa = true; montar(); }; }
    else partes = [diz(`${c.nome} é um bom caminho. Volte no nível ${NIVEL_DA_AVANCADA} para virar ${c.avancada} e abrir estas duas skills:`), espera(j, NIVEL_DA_AVANCADA), ...duas.map((s) => linha(s, true))];
    q('.rola').replaceChildren(...partes); q('.rola').scrollTop = 0;
  }
  return {
    get aberto() { return escolha.aberto || janela.aberto; }, fechar() { escolha.fechar(); janela.fechar(); },
    abrir() { if (!livre && podeEscolherClasse(jogador())) escolha.abrir(); else janela.abrir(); },
  };
}
