// Mochila: pedras com quantidade e armas com o botão Equipar.
import { ARMAS, CLASSES } from '../regras/classes.js';
import { ataqueDaArma } from '../regras/progresso.js';
import { PEDRAS } from '../regras/aprimorar.js';
import { icone as iconeArma } from '../armas/armas.js';
import { icone as iconePedra, pronto as pedrasProntas } from '../itens/pedras.js';
import { criarJanela, el } from './janela.js';

export const quemUsa = (tipo) => Object.values(CLASSES).find((c) => c.id !== 'peregrino' && c.tipo === tipo).nome;
const guardados = new Map(); // desenho da arma, feito uma vez
export function desenhoDaArma(id, lado) {
  const chave = `${id} ${lado}`; if (!guardados.has(chave)) guardados.set(chave, iconeArma(id, lado));
  const de = guardados.get(chave), c = document.createElement('canvas'); c.width = c.height = lado; c.getContext('2d').drawImage(de, 0, 0); return c;
}

// jogador(): o jogador salvo. equipar(n): troca, salva e devolve { ok, texto }.
export function criarMochila({ jogador, equipar }) {
  const janela = criarJanela({ id: 'mochila', titulo: 'Mochila', miolo: '<div class="pedras"></div><div class="rola armas"></div><p class="recado" role="status"></p>', montar });
  function montar() {
    const j = jogador(), meu = CLASSES[j.classe].tipo; janela.q('.recado').textContent = '';
    janela.q('.pedras').replaceChildren(...Object.values(PEDRAS).map((p) => { const d = el('pedra'), n = j.pedras?.[p.id] ?? 0; d.append(iconePedra(p.id, 96, 0.6), el('', p.nome, 'span'), el('', `x${n}`, 'b')); d.classList.toggle('falta', !n); return d; }));
    const itens = j.itens.filter((i) => Object.hasOwn(ARMAS, i.id)).map((i) => ({ ...i, a: ARMAS[i.id], ataque: ataqueDaArma(ARMAS[i.id], i.mais) }));
    const serve = (i) => i.a.tipo === meu && i.a.nivel <= j.nivel;
    itens.sort((x, y) => (y.n === j.arma) - (x.n === j.arma) || serve(y) - serve(x) || y.ataque - x.ataque);
    janela.q('.armas').replaceChildren(...itens.map((i) => {
      const linha = el('linha'), quadro = el('quadro'), texto = el('texto'), nome = el('nome'), mais = el('mais', `+${i.mais}`, 'b'), pede = el('pede', '', 'small');
      quadro.append(desenhoDaArma(i.id, 104)); mais.dataset.cor = i.mais >= 12 ? 'vermelho' : i.mais >= 5 ? 'azul' : ''; nome.append(el('', i.a.nome, 'span'), mais);
      const classe = el('', quemUsa(i.a.tipo), 'span'), nivel = el('', `Nível ${i.a.nivel}`, 'span'); classe.classList.toggle('nao', i.a.tipo !== meu); nivel.classList.toggle('nao', i.a.nivel > j.nivel); pede.append(classe, nivel);
      texto.append(nome, el('ataque', `Ataque ${i.ataque}`), pede); linha.append(quadro, texto);
      if (i.n === j.arma) { linha.classList.add('na-mao'); linha.append(el('usando', 'Equipada', 'span')); }
      else { const b = el('botao', 'Equipar', 'button'); b.disabled = !serve(i); b.setAttribute('aria-label', `Equipar ${i.a.nome} +${i.mais}`); b.addEventListener('click', () => { const r = equipar(i.n); montar(); if (!r.ok) janela.q('.recado').textContent = r.texto; }); linha.append(b); }
      return linha;
    }));
  }
  pedrasProntas.then(() => { if (janela.aberto) montar(); });
  return janela;
}
