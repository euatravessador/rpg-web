// Atributos: onde gastar os pontos de cada nível.
import { CLASSES, TIPOS } from '../regras/classes.js';
import { ATRIBUTOS, ATRIBUTO_MAXIMO, custoDoPonto } from '../regras/progresso.js';
import { fichaDoJogador, pontosLivres } from '../regras/jogador.js';
import { conta, criarJanela, el } from './janela.js';

const TEXTO = {
  forca: ['Força', 'Dano de espada, soqueira e adaga'], agilidade: ['Agilidade', 'Bater mais rápido e desviar mais'], vitalidade: ['Vitalidade', 'Mais vida e mais defesa'],
  inteligencia: ['Inteligência', 'Dano do cajado e mais mana'], destreza: ['Destreza', 'Errar menos; dano de pistola e arco'], sorte: ['Sorte', 'Mais golpes críticos'],
};

// jogador(): o jogador salvo. gastar(atributo): soma, salva e devolve { ok, texto }.
export function criarAtributos({ jogador, gastar }) {
  const janela = criarJanela({ id: 'atributos', titulo: 'Atributos', miolo: '<p class="livres" role="status"><b></b><span></span></p><div class="rola lista"></div><div class="ficha"></div>', montar });
  const linhas = Object.fromEntries(ATRIBUTOS.map((a) => {
    const linha = el('linha'), texto = el('texto'), nome = el('nome'), valor = el('valor', '', 'b'), mais = el('botao somar', '', 'button'), custo = el('custo', '', 'small'), bom = el('bom', 'Da sua classe', 'em');
    nome.append(el('', TEXTO[a][0], 'span'), bom); texto.append(nome, el('faz', TEXTO[a][1], 'small')); mais.append(el('', '+', 'b'), custo); linha.append(valor, texto, mais); janela.q('.lista').append(linha);
    mais.addEventListener('click', () => { gastar(a); montar(); });
    return [a, { valor, mais, custo, bom }];
  }));
  function montar() {
    const j = jogador(), livres = pontosLivres(j), f = fichaDoJogador(j), t = TIPOS[CLASSES[j.classe].tipo];
    janela.q('.livres b').textContent = livres; janela.q('.livres span').textContent = livres === 1 ? 'ponto livre' : 'pontos livres'; janela.q('.livres').classList.toggle('zero', !livres);
    for (const a of ATRIBUTOS) {
      const v = j.atributos[a], custo = custoDoPonto(v), cheio = v >= ATRIBUTO_MAXIMO, l = linhas[a];
      l.valor.textContent = v; l.custo.textContent = cheio ? 'máximo' : `${custo} pontos`; l.mais.disabled = cheio || livres < custo; l.bom.hidden = a !== t.principal;
      l.mais.setAttribute('aria-label', cheio ? `${TEXTO[a][0]} no máximo` : `Aumentar ${TEXTO[a][0]}, custa ${custo} pontos`);
    }
    janela.q('.ficha').replaceChildren(...[['Vida', conta(f.vidaMax)], ['Mana', conta(f.manaMax)], ['Ataque', conta(f.ataque)], ['Defesa', conta(f.defesa)], ['Crítico', `${conta(f.critico)}%`], ['Golpes por segundo', (1 / f.intervalo).toFixed(2).replace('.', ',')]]
      .map(([n, v]) => { const d = el('dado'); d.append(el('', n, 'span'), el('', v, 'b')); return d; }));
  }
  return janela;
}
