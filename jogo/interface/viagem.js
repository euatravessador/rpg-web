// Tela de Aurora: para qual cidade viajar.
import { criarJanela, el } from './janela.js';

// regioes: a lista de nucleo/regioes.js. aqui(): a cidade desta região. nivel(): o do jogador. livre(): o Modo teste abre todas. viajar(cidade): leva.
export function criarViagem({ regioes, aqui, nivel, livre, viajar }) {
  const janela = criarJanela({ id: 'viagem', titulo: 'Viajar com Aurora', miolo: '<div class="rola"></div><p class="recado" role="status"></p>', montar });
  function montar() {
    janela.q('.recado').textContent = livre() ? 'Modo teste: todas as cidades prontas estão abertas.' : '';
    janela.q('.rola').replaceChildren(...regioes.map((r) => {
      const linha = el(`linha ${r.cidade}`), texto = el('texto'), pronta = !!r.mapas, estou = pronta && r.cidade === aqui(), pode = pronta && !estou && (livre() || nivel() >= r.nivel);
      texto.append(el('nome', r.nome), el('', r.diz, 'small'), el('pede', r.nivel > 1 ? `A partir do nível ${r.nivel}` : 'Aberta para todos', 'small')); linha.append(texto);
      if (pode) { const b = el('botao', 'Viajar', 'button'); b.setAttribute('aria-label', `Viajar para ${r.nome}`); b.addEventListener('click', () => { janela.fechar(); viajar(r.cidade); }); linha.append(b); }
      else { linha.classList.add('fechada'); linha.append(el('selo', !pronta ? 'Em breve' : estou ? 'Você está aqui' : `Nível ${r.nivel}`, 'span')); }
      return linha;
    }));
  }
  return janela;
}
