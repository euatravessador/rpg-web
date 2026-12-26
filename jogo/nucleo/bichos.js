// Os monstros de um mapa: junta a cabeça, o corpo e a barra de cada um. Quem está longe não pensa nem se mexe.
import { criarBicho, pensar } from '../monstros/cabeca.js';
import { ESPECIES } from '../monstros/especies.js';
import { passar, valorDoEstado } from '../regras/luta.js';
import { criarBarraMonstro, numero } from '../interface/luta.js';

const CONHECE = 5; // até aqui o nome aparece sem ser alvo nem estar lutando

const PASSO = 0.15; // segundos que continua andando no desenho depois do último passo, para não tremer
export const longe = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// Cada bicho é o de criarBicho com: corpo, objeto, barra, pendente (dano já feito que ainda não apareceu) e fora (caiu).
export function criarBichos({ corpos, lugar }) {
  const { mapa, assentar } = lugar;
  const todos = mapa.covas.filter((c) => Object.hasOwn(ESPECIES, c.especie)).flatMap((c) => Array.from({ length: c.quantos }, () => {
    const b = criarBicho(c.especie, c, Math.random, mapa.anda), corpo = corpos.criar(c.especie);
    lugar.grupo.add(corpo.objeto); assentar(corpo.objeto, b.x, b.z);
    return Object.assign(b, { corpo, objeto: corpo.objeto, barra: criarBarraMonstro(b.especie), pendente: 0, fora: false, passo: 0, perto: false });
  }));
  const vivo = (b) => !b.fora && b.lutador.vida > 0;
  const esconder = (b) => { b.perto = b.objeto.visible = false; b.barra.esconder(); };
  todos.forEach(esconder);

  return {
    todos, vivo,
    pronto: Promise.all(todos.map((b) => b.corpo.pronto)),
    esconder: () => todos.forEach(esconder),
    tirar() { for (const b of todos) { b.barra.tirar(); b.corpo.soltar(); } },
    // naTela(m, altura): ponto na tela. bater(b): o bicho quer bater no jogador. cair(b): a vida acabou e o último golpe já apareceu.
    atualizar({ dt, agora, camera, jogador, raio, alvo, naTela, bater, cair }) {
      for (const b of todos) if ((longe(b, jogador) < raio) !== b.perto) { if (b.perto) esconder(b); else b.perto = b.objeto.visible = true; }
      const outros = todos.filter((b) => b.perto), fumo = valorDoEstado(jogador.lutador, 'fumo', agora);
      for (const b of outros) {
        const topo = b.corpo.alturaNaTela;
        for (const dano of passar(b.lutador, agora)) { const p = naTela(b, topo + 0.12); numero(p.x, p.y - b.barra.folga, dano, 'dano'); }
        if (!b.fora && b.lutador.vida <= 0 && b.pendente <= 0) { b.fora = true; b.barra.esconder(); b.corpo.cair(); cair(b); }
        if (fumo) b.calmo = Math.max(b.calmo, agora + dt); // Fumo de Espantar: o bravo não ataca primeiro, mas quem apanha revida
        const q = pensar(b, { jogador, dt, agora, anda: mapa.anda, outros });
        if (q.renasceu) { b.fora = false; b.pendente = 0; b.corpo.renascer(); assentar(b.objeto, b.x, b.z); }
        if (q.mover) { b.x = q.mover.x; b.z = q.mover.z; b.passo = PASSO; assentar(b.objeto, b.x, b.z); } else b.passo -= dt;
        if (q.atacar) bater(b);
        b.corpo.mostrar(b.passo > 0 ? 'andando' : 'parado', q.rumo, Math.atan2(camera.position.x - b.x, camera.position.z - b.z));
        b.corpo.atualizar(dt, camera);
        if (b.fora) continue;
        const p = naTela(b, topo + 0.12); b.barra.mostrar(b.lutador.vida + b.pendente, b.lutador.ficha.vidaMax, p.x, p.y, b === alvo, b === alvo || b.estado === 'persegue' || longe(b, jogador) <= CONHECE);
      }
    },
  };
}
