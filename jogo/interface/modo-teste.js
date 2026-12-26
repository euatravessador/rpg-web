// PROVISÓRIO: atalhos para experimentar o jogo. Sai antes de abrir para outras pessoas.
import { CLASSES } from '../regras/classes.js';
import { criarJanela, el } from './janela.js';

// Cada função muda o jogador e salva. nivel(n), classe(id), pedras(), armas().
export function criarModoTeste({ nivel, classe, pedras, armas }) {
  const janela = criarJanela({ id: 'modo-teste', titulo: 'Modo teste', miolo: '<p>Provisório. Serve só para experimentar o jogo.</p><div class="rola"></div><p class="recado" role="status"></p>', montar: () => { janela.q('.recado').textContent = ''; } });
  const grupo = (titulo, botoes) => { const g = el('grupo'); g.append(...botoes.map(([texto, fazer]) => { const b = el('botao claro', texto, 'button'); b.addEventListener('click', () => { fazer(); janela.q('.recado').textContent = `Feito: ${texto}`; }); return b; })); janela.q('.rola').append(el('', titulo, 'h3'), g); };
  grupo('Nível', [1, 10, 20, 45, 70, 99].map((n) => [`Ir para o nível ${n}`, () => nivel(n)]));
  grupo('Classe', Object.values(CLASSES).map((c) => [c.nome, () => classe(c.id)]));
  grupo('Itens', [['Ganhar pedras', pedras], ['Ganhar armas', armas]]);
  return janela;
}
