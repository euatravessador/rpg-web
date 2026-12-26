// Moradores: quem são os da Fronteira, onde ficam e o que dizem; e como os de qualquer cidade param e passeiam.
import { seguirRota } from './caminho.js';

const S = 0, SE = Math.PI / 4, O = -Math.PI / 2, SO = -Math.PI / 4;
const PASSEIO = 2.5;   // unidades por segundo
const ESPACO = 0.95;   // distância que um guarda do outro

// Parados: quadradinho (x, z) e para onde olham. abre: a tela que a conversa abre. sozinha: frases que diz em balão sem ninguém tocar.
export const PARADOS = [
  { id: 'guarda', nome: 'Bento', x: 28, z: 76, olha: SE, falas: ['Placa vermelha! Para baixo os monstros são difíceis: nível 12 a 22.', 'Voltou inteiro? Então o dia foi bom.'] },
  { id: 'guarda', nome: 'Ramiro', x: 33, z: 76, olha: SO, falas: ['Aqui é a saída vermelha. Vá só depois do nível 12.', 'Os calangos fizeram ninho numa ruína lá embaixo. Pise de leve.'] },
  { id: 'guarda', nome: 'Elói', x: 36, z: 9, olha: S, falas: ['Placa verde: bom para começar! Monstros do nível 1 ao 7.', 'É novo por aqui? Comece por este portão.'] },
  { id: 'guarda', nome: 'Caio', x: 70, z: 35, olha: S, falas: ['Placa laranja: monstros médios, do nível 7 ao 15.', 'Passe primeiro pelo portão de cima, o verde. Depois volte aqui.'] },
  { id: 'guarda', nome: 'Otávio', x: 9, z: 44, olha: SE, falas: ['Está vendo o X na placa? Não vá! Lá é do nível 22 ao 30.', 'Já vi gente forte sair por aqui e voltar correndo.'] },
  { id: 'cavaleiro', nome: 'Dom Valério', x: 61, z: 21, olha: SE, falas: ['O castelo está em reunião. Volte outro dia.', 'Uma boa lâmina brilha porque foi bem cuidada.'] },
  { id: 'comerciante', nome: 'Zeca Trigueiro', x: 54, z: 53, olha: SE, abre: 'loja', falas: ['Fruta fresca! Colhida hoje, vendida hoje.', 'Pode olhar à vontade. Apertar o pêssego, não.'] },
  { id: 'moradora', nome: 'Lila', x: 44, z: 58, olha: S, falas: ['Tecido bom é aquele que aguenta chuva.', 'Hoje a feira está cheia. Adoro assim.'] },
  { id: 'sabio', nome: 'Mestre Anselmo', x: 30, z: 26, olha: S, falas: ['Toda arma guarda uma luz. Poucos sabem acordá-la.', 'Ouça o sino antes de sair da cidade.'] },
  { id: 'cacadora', nome: 'Capitã Iara', x: 43, z: 46, olha: S, abre: 'guia', falas: [], sozinha: ['Cuidado com os monstros lá fora!', 'Placa verde: monstros fáceis.', 'Placa laranja: médios.', 'Placa vermelha: difíceis.', 'Placa com X: não vá, eles são fortes demais!', 'Toque em mim para saber mais.'] },
  { id: 'mestre', nome: 'Mestre Tibério', x: 40, z: 50, olha: SE, abre: 'classes', falas: ['Do nível 10 em diante eu mostro o seu caminho.', 'Todo grande guerreiro já foi um desocupado.'] },
  { id: 'teleporte', nome: 'Aurora', x: 41, z: 46, olha: S, abre: 'teleporte', falas: ['O mundo é maior que esta muralha. Quer ver?', 'Um passo de luz e você está em outra cidade.'] },
  { id: 'sabio', nome: 'Aprimorador', x: 45, z: 47, olha: SO, abre: 'aprimorador', falas: ['Mostre a arma. A luz dela quer sair.', 'Traga pedras e eu acordo a sua arma.'] },
  { id: 'aprendiz', nome: 'Nina', x: 39, z: 47, olha: SE, falas: ['Joguei uma moeda na fonte. Não conto o pedido!', 'Se você toca no chão, seus pés obedecem. Legal, né?'] },
  { id: 'barbaro', nome: 'Torvaldo', x: 64, z: 40, olha: SO, abre: 'bancada', falas: ['A forja está quente. Meu humor também.', 'Traga ferro bom que a gente conversa.'] },
  { id: 'andarilho', nome: 'Sombra', x: 36, z: 51, olha: SE, falas: ['A taverna tem a melhor sopa. E os piores bancos.', 'Já vi estradas demais. Esta cidade é diferente.'] },
];

// Passeiam entre os pontos da cidade. "rota": só por estes, longe do parado de mesma figura; começam no primeiro.
// Sem rota, a figura é única e passeia pela cidade toda a partir de "sai".
export const PASSEANTES = [
  { id: 'maga', nome: 'Serena', sai: 'Largo da Igreja', falas: ['Estou contando as pedras da rua. Já perdi a conta.', 'O canal reflete as estrelas. De dia, os patos.'] },
  { id: 'moradora', nome: 'Rosália', rota: ['Rua dos Artesãos', 'Ferreiro', 'Escadaria do Castelo', 'Quartel'], falas: ['Bom dia! Esqueci o pão de novo.', 'Você já subiu a escadaria do castelo? Que vista!'] },
  { id: 'aprendiz', nome: 'Dorinha', rota: ['Moinho de Vento', 'Ferreiro', 'Portão Leste'], falas: ['Quando eu crescer, vou ter uma espada azul!', 'Aposto que chego na fonte antes de você.'] },
  { id: 'cavaleiro', nome: 'Leandro', rota: ['Portão Sul', 'Fim da Feira', 'Ponte dos Barqueiros'], falas: ['Ronda de rotina. Tudo em paz.', 'Esta armadura é linda e nada confortável.'] },
  { id: 'andarilho', nome: 'Cinza', rota: ['Largo da Igreja', 'Ponte do Moinho', 'Portão Norte'], falas: ['Só estou de passagem. Há três anos.', 'Quem anda devagar escuta mais.'] },
  { id: 'comerciante', nome: 'Abílio', rota: ['Ponte Grande', 'Portão Oeste', 'Beira do Canal', 'Ponte dos Barqueiros'], falas: ['Três pontes, uma só feira. Bom negócio!', 'Deixei a barraca com meu primo. Que perigo.'] },
];

// parados e passeantes: listas como as de cima, com `figura` = a folha que cada um veste.
export function criarMoradores({ parados, passeantes, cidade, bonecos, caminho, assentar, acaso = Math.random }) {
  const pontos = cidade.pontos.filter((p) => cidade.area(p.x + 0.5, p.z + 0.5) === 'segura');
  const todos = [];
  const novo = (q, x, z, anda) => {
    const b = bonecos.criar(q.figura);
    const m = { id: q.id, nome: q.nome, falas: q.falas, abre: q.abre, sozinha: q.sozinha, pontos: q.rota ? pontos.filter((p) => q.rota.includes(p.nome)) : pontos, fala: 0, boneco: b, objeto: b.objeto, x, z, anda, rumo: q.olha || 0, casa: q.olha || 0, rota: [], estado: 'parado', pausa: acaso() * 5, preso: 0, vigia: 0, vx: x, vz: z, atento: 0, destino: null };
    assentar(b.objeto, x, z);
    todos.push(m);
  };
  for (const q of parados) novo(q, q.x + 0.5, q.z + 0.5, false);
  for (const q of passeantes) {
    const p = pontos.find((r) => r.nome === (q.sai || q.rota[0])), l = vaga(p.x + 0.5, p.z + 0.5, null) || { x: p.x + 0.5, z: p.z + 0.5 };
    novo(q, l.x, l.z, true);
  }

  // Lugar livre perto do ponto, longe dos outros e de onde eles vão parar.
  function vaga(x, z, eu) {
    const lugares = [];
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
      const a = Math.floor(x) + i + 0.5, b = Math.floor(z) + j + 0.5;
      if (!caminho.pisa(Math.floor(a), Math.floor(b)) || cidade.area(a, b) !== 'segura') continue;
      if (todos.every((m) => m === eu || (Math.hypot(m.x - a, m.z - b) > 1.6 && (!m.destino || Math.hypot(m.destino.x - a, m.destino.z - b) > 1.6)))) lugares.push({ x: a, z: b });
    }
    return lugares[Math.floor(acaso() * lugares.length)];
  }
  function passear(m) {
    const perto = m.pontos.map((p) => ({ p, d: Math.hypot(p.x - m.x, p.z - m.z) })).filter((q) => q.d > 5).sort((a, b) => a.d - b.d).slice(0, 6);
    const { p } = perto[Math.floor(acaso() * perto.length)], l = vaga(p.x, p.z, m);
    m.rota = (l && caminho.achar(m, l)) || []; m.destino = m.rota.length ? l : null; m.preso = 0; m.vigia = 0; m.vx = m.x; m.vz = m.z; m.pausa = 1 + acaso() * 2;
  }

  function mover(m, dt, jogador) {
    if (m.atento > 0) { m.atento -= dt; m.estado = 'parado'; return; }
    if (!m.rota.length) {
      m.estado = 'parado'; m.destino = null;
      if ((m.pausa -= dt) <= 0) passear(m);
    } else {
      const pos = { x: m.x, z: m.z }, rumo = seguirRota(pos, m.rota, PASSEIO * dt);
      if (rumo !== null) m.rumo = rumo;
      m.estado = 'andando';
      if ((m.vigia += dt) > 1.5) { // empacou com alguém num aperto: desiste e muda de destino
        if (Math.hypot(m.x - m.vx, m.z - m.vz) < 1) { m.rota = []; m.destino = null; m.pausa = 0.3 + acaso(); m.estado = 'parado'; }
        m.vigia = 0; m.vx = m.x; m.vz = m.z;
        if (!m.rota.length) return;
      }
      if (caminho.cabe(pos.x, pos.z, 0.15)) { m.x = pos.x; m.z = pos.z; m.preso = 0; }
      else if ((m.preso += dt) > 0.3) { m.rota = (m.destino && caminho.achar(m, m.destino)) || []; m.preso = 0; } // foi empurrado para trás de uma quina
      if (!m.rota.length) { m.pausa = 3 + acaso() * 7; m.estado = 'parado'; }
    }
    // afasta de quem está perto, escorregando de lado para não travar de frente
    let ex = 0, ez = 0;
    for (const o of [...todos, jogador]) {
      if (o === m) continue;
      const dx = m.x - o.x, dz = m.z - o.z, d = Math.hypot(dx, dz);
      if (d >= ESPACO) continue;
      const f = (ESPACO - d) / ESPACO, a = d > 1e-3 ? dx / d : 1, b = d > 1e-3 ? dz / d : 0;
      ex += (a + b * 0.8) * f; ez += (b - a * 0.8) * f;
    }
    if (ex || ez) {
      const e = Math.hypot(ex, ez), v = Math.min(1, e * 3) * PASSEIO * 1.2 * dt;
      const x = m.x + (ex / e) * v, z = m.z + (ez / e) * v;
      if (caminho.cabe(x, z)) { m.x = x; m.z = z; }
    }
  }

  return {
    todos,
    atualizar(dt, camera, jogador) {
      for (const m of todos) {
        if (m.anda) mover(m, dt, jogador);
        else if (m.atento > 0) { m.atento -= dt; if (m.atento <= 0) m.rumo = m.casa; }
        if (m.anda) assentar(m.objeto, m.x, m.z);
        m.boneco.mostrar(m.estado, m.rumo, Math.atan2(camera.position.x - m.x, camera.position.z - m.z));
        m.boneco.atualizar(dt, camera);
      }
    },
    // Para e olha para alguém por alguns segundos.
    olharPara(m, quem, segundos) { m.atento = segundos; m.estado = 'parado'; if (quem) m.rumo = Math.atan2(quem.x - m.x, quem.z - m.z); },
    frase: (m) => m.falas[m.fala++ % m.falas.length],
  };
}
