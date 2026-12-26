// A luta do jogador: alvo, ordem (atacar ou usar skill), arma na mão, efeito, dano na hora do golpe, queda e o que o monstro larga.
// As contas são de regras/luta.js e saem na hora do pedido; o que o jogador vê (número, barra, queda) espera o golpe chegar.
import { ARMAS, ATAQUE, SKILLS } from '../regras/classes.js';
import { armaNaMao, fichaDoJogador, skillsAbertas } from '../regras/jogador.js';
import { alvosDaSkill, atacar, criarLutador, passar, podeAgir, podeUsar, recargaDaSkill, ritmoDeAndar, tempoDaAcao, trocarFicha, usarSkill, valorDoEstado, velocidadeDaAcao } from '../regras/luta.js';
import { sortearQuedas } from '../regras/quedas.js';
import { numero } from '../interface/luta.js';
import { longe } from './bichos.js';

const MOVIMENTO = { espada: 'espada', cajado: 'magia', pistola: 'tiro', arco: 'flecha', soqueira: 'soco', adaga: 'adaga' };
const GUARDA = 2;            // segundos com a arma na mão depois do último golpe
const PROCURA = 12;          // até onde o botão acha um alvo sozinho
const FRENTE = 1.2;          // radianos para cada lado que contam como "à frente" no direcional
const RECUO = 0.45;          // bicho mais gordo que isto é medido pela beira, não pelo meio
const DESISTE = 1;           // segundos que um pedido espera o golpe anterior terminar
const TARDE = 2.4, SILENCIO = 0.5; // o golpe que o efeito não anunciou aparece até aqui, ou depois deste tempo sem anúncio

// eu: { x, z, rumo, rota, lutador, pendente, caido, corrida }. lugar(): o de lugar.js. direcional(): se o polegar está andando.
export function criarCombate({ eu, jogador, heroi, armas, poderes, camera, lugar, direcional, naTela, avisar, aoMatar, aoLargar, aoCair }) {
  const sorte = Math.random, figura = heroi.objeto.getObjectByName('figura');
  const quem = { get x() { return eu.x; }, get z() { return eu.z; }, get rumo() { return eu.rumo; }, chao: (x, z) => lugar().chao(x, z), figura };
  let agora = 0, agenda = [], abertos = [], alvo = null, ordem = null, espera = 0, ocupado = 0, naMao = 0, plantado = 0, sumido = null, vigiados = [], arma = null, maisNaTela = -1, cena = 0;
  eu.lutador = criarLutador(fichaDoJogador(jogador()), 0); eu.pendente = 0;

  const em = (segundos, fazer) => agenda.push({ t: agora + segundos, fazer });
  const vivos = () => { const b = lugar().bichos; return b ? b.todos.filter((m) => m.perto && b.vivo(m)) : []; };
  // O bicho visto da beira do corpo: é o que vale para o alcance.
  function beira(b) {
    const d = longe(eu, b), k = d > 1e-3 ? Math.min(d, Math.max(0, b.especie.corpo - RECUO)) / d : 0;
    return { x: b.x + (eu.x - b.x) * k, z: b.z + (eu.z - b.z) * k, b };
  }
  const alcanceDe = (id) => (id === ATAQUE ? eu.lutador.ficha.alcance : SKILLS[id].alcance);
  const alcanca = (id, b) => longe(eu, beira(b)) <= alcanceDe(id) * 0.98;
  const virar = (b) => { eu.rumo = Math.atan2(b.x - eu.x, b.z - eu.z); };

  // ---- Arma ----
  const rapidez = () => velocidadeDaAcao(eu.lutador, agora) || 1;
  function vestir() { // a arma da mão ou o nível dela mudou
    const item = armaNaMao(jogador());
    if (arma?.id !== item.id) { arma?.soltar(); arma = armas.criar(item.id); maisNaTela = -1; heroi.objeto.add(arma.objeto); heroi.preparar(MOVIMENTO[arma.tipo]); }
    if (maisNaTela !== item.mais) arma.nivel(maisNaTela = item.mais);
    poderes.aquecer([`ataque-${arma.tipo}`, ...skillsAbertas(jogador()).map((s) => s.id)]);
  }
  function mudou() { trocarFicha(eu.lutador, fichaDoJogador(jogador())); vestir(); }
  function desenharArma(dt) {
    const mao = heroi.encaixe('mao'), mao2 = heroi.encaixe('mao2'), luva = arma.tipo === 'soqueira', guardada = !luva && !heroi.agindo && agora >= naMao;
    arma.puxar(heroi.agindo === 'flecha' ? (Math.hypot(mao.x - mao2.x, mao.y - mao2.y) - 10) / 17 : 0);
    arma.por(guardada ? heroi.encaixe('costas') : arma.tipo === 'arco' ? mao2 : mao, camera, { costas: guardada, mao2: luva ? mao2 : null });
    arma.atualizar(dt);
  }

  // ---- Golpe na tela ----
  // Toca efeito e movimento juntos: o golpe do movimento cai no mesmo instante do efeito, e se repete enquanto houver golpes.
  // As contas saem no tempo de quem tem agilidade 1; `k`, a velocidade da ação, encurta tudo por igual: movimento, efeito e intervalo.
  function encenar(id, { alvos = [], aoAcertar, semEstado } = {}) {
    const mov = MOVIMENTO[arma.tipo], tempos = poderes.tempos(id).filter((t) => t < 1.3), { acertos: [bate], dura } = heroi.agir(mov), t0 = tempos[0] ?? 0;
    const k = rapidez(), cabe = tempoDaAcao(eu.lutador, agora), v = !SKILLS[id] ? Math.max(1, dura / (cabe * k)) : t0 ? Math.min(1.8, Math.max(0.8, bate / t0)) : 1.3, atraso = SKILLS[id]?.alvo === 'si' ? 0 : Math.max(0, bate / v - t0);
    const esta = ++cena, mexer = () => { if (esta === cena) heroi.agir(mov, v * k); }, tocar = () => poderes.tocar(id, quem, alvos, aoAcertar, semEstado, k); // a ação seguinte já começou: o braço é dela
    mexer();
    let livre = dura / v, fim = bate / v;
    for (const t of tempos) if (t + atraso >= livre) { const inicio = Math.max(livre, t + atraso - bate / v); em(inicio / k, mexer); livre = inicio + dura / v; fim = inicio + bate / v; }
    if (atraso) em(atraso / k, tocar); else tocar();
    ocupado = agora + Math.min(cabe, Math.max(fim, (tempos.at(-1) ?? 0) + atraso) / k); plantado = agora + bate / v / k; naMao = agora + fim / k + GUARDA;
  }
  function escrever(m, altura, golpe, tipo, sobe = 0) { // o que tiram de nós é sempre vermelho, até o crítico
    const p = naTela(m, altura); if (p.z > 1) return;
    p.y -= sobe;
    if (golpe.errou) numero(p.x, p.y, 'errou', 'errou'); else if (!golpe.dano && golpe.segurou) numero(p.x, p.y, 'segurou', 'errou'); else numero(p.x, p.y, golpe.dano, golpe.critico && tipo !== 'recebido' ? 'critico' : tipo);
  }
  function mostrar({ b, golpes }) {
    const g = golpes.shift(); if (!g) return;
    b.pendente -= g.dano; escrever(b, b.corpo.alturaNaTela + 0.12, g, 'dano', b.barra.folga); if (!g.errou) b.corpo.piscar();
  }
  // Guarda os golpes já calculados e devolve o aoAcertar que os revela, um por alvo a cada anúncio do efeito.
  function revelar(alvos, golpes, todosJuntos) {
    const pego = { t: agora + TARDE / Math.min(1, rapidez()), partes: alvos.map((b) => ({ b, golpes: golpes.filter((g) => g.alvo === b.lutador) })) };
    for (const g of golpes) alvos.find((b) => b.lutador === g.alvo).pendente += g.dano;
    abertos.push(pego);
    return (_id, _ponto, b) => { const um = !todosJuntos && b && pego.partes.find((p) => p.b === b); if (um) mostrar(um); else pego.partes.forEach(mostrar); pego.t = agora + SILENCIO; };
  }

  // ---- Bater e usar skill ----
  function bater(b) {
    const g = atacar(eu.lutador, b.lutador, agora, sorte); if (!g) return;
    virar(b); encenar(`ataque-${arma.tipo}`, { alvos: [b], aoAcertar: revelar([b], [g]) });
  }
  function lancar(id, b) { // b null: na cidade, ou skill em si mesmo
    const s = SKILLS[id], pode = podeUsar(eu.lutador, id, agora);
    if (!pode.ok) { avisar(pode.texto); return false; }
    if (s.alvo !== 'si' && !b) { eu.lutador.recargas[id] = agora + recargaDaSkill(eu.lutador.ficha, id); eu.lutador.livre = agora + tempoDaAcao(eu.lutador, agora); mover(s, null); encenar(id); return true; } // cidade: só o visual
    const perto = b ? vivos().map(beira) : [], alvos = alvosDaSkill(id, eu, perto, perto.find((p) => p.b === b) ?? null, eu.rumo).map((p) => p.b);
    const r = usarSkill(eu.lutador, id, alvos.map((m) => m.lutador), agora, sorte);
    if (!r.ok) { avisar(r.texto); return false; }
    if (b) virar(b);
    const estado = s.alvo !== 'si' && s.estados?.[0].id;
    mover(s, b);
    encenar(id, { alvos, aoAcertar: alvos.length ? revelar(alvos, r.golpes, s.alvo === 'area') : null, semEstado: estado && !alvos[0].lutador.estados[estado] });
    if (r.cura) em(0.3 / rapidez(), () => { const p = naTela(heroi, 1.8); numero(p.x, p.y, r.cura, 'cura'); });
    if (s.alvo === 'si' && s.estados) vigiados = [...vigiados.filter((v) => v !== id), id];
    return true;
  }
  // Investida corre até o alvo; Passo Sombrio some e aparece atrás dele. Nenhum dos dois passa por parede.
  function mover(s, b) {
    if (!s.move) return;
    const { caminho } = lugar(), gordo = b ? Math.max(0, b.especie.corpo - RECUO) : 0, k = rapidez();
    if (s.move === 'frente') {
      const ate = b ? Math.max(0, longe(eu, b) - gordo - 1.5) : 3, fim = { x: eu.x, z: eu.z };
      for (let d = 0.1; d <= ate; d += 0.1) { const p = { x: eu.x + Math.sin(eu.rumo) * d, z: eu.z + Math.cos(eu.rumo) * d }; if (!caminho.cabe(p.x, p.z)) break; Object.assign(fim, p); }
      eu.corrida = { de: { x: eu.x, z: eu.z }, ate: fim, t: 0, dura: 0.3 / k }; eu.rota = [];
      return;
    }
    sumido = { de: agora + 0.1 / k, ate: agora + 0.36 / k }; // iguais aos de efeitos/vulto.js
    if (b) em(0.36 / k, () => {
      const chega = Math.atan2(b.x - eu.x, b.z - eu.z);
      for (const giro of [0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8]) {
        const p = { x: b.x + Math.sin(chega + giro) * (1.1 + gordo), z: b.z + Math.cos(chega + giro) * (1.1 + gordo) };
        if (caminho.cabe(p.x, p.z) && caminho.retaLivre(b, p) && caminho.achar(eu, p)) { eu.x = p.x; eu.z = p.z; break; }
      }
      eu.rota = []; virar(b);
    });
  }

  // ---- Alvo e ordem ----
  function achar() {
    const l = vivos(), d = new Map(l.map((b) => [b, longe(eu, b)])), perto = l.filter((b) => d.get(b) <= PROCURA).sort((a, b) => d.get(a) - d.get(b));
    if (direcional()) return perto.find((b) => Math.cos(Math.atan2(b.x - eu.x, b.z - eu.z) - eu.rumo) > Math.cos(FRENTE)) ?? perto[0];
    return alvo && l.includes(alvo) && d.get(alvo) <= PROCURA + 2 ? alvo : perto[0];
  }
  function mandar(b, id = ATAQUE) { alvo = b; ordem = { id, b, ate: Infinity }; espera = 0; }
  // Um botão foi apertado. Devolve false se não dá.
  function pedir(id) {
    if (eu.caido) return false;
    const s = SKILLS[id], pode = s ? podeUsar(eu.lutador, id, agora) : { ok: true };
    if (!pode.ok && pode.motivo !== 'ocupado') { avisar(pode.texto); return false; }
    if (s?.alvo === 'si' || !lugar().bichos) { ordem = { id, b: null, ate: agora + DESISTE, depois: ordem?.b && ordem.id === ATAQUE ? ordem : null }; return true; }
    const b = achar();
    if (!b) { avisar('Nenhum monstro por perto'); return false; }
    if (direcional() && !alcanca(id, b)) { alvo = b; avisar('Longe demais'); return false; }
    mandar(b, id); if (direcional()) ordem.ate = agora + DESISTE;
    return true;
  }
  // Cumpre a ordem: chega perto, vira e age. Só mexe na rota; quem anda é o núcleo.
  function cumprir(dt) {
    const o = ordem; if (!o || eu.corrida) return;
    if (agora > o.ate || (o.b && !vivos().includes(o.b))) { ordem = null; eu.rota = []; return; }
    const livre = podeAgir(eu.lutador, agora) && agora >= ocupado;
    if (!o.b) { if (!livre) return; ordem = o.depois ?? null; if (o.id === ATAQUE) { eu.lutador.livre = agora + tempoDaAcao(eu.lutador, agora); encenar(`ataque-${arma.tipo}`); } else lancar(o.id, null); return; }
    if (alcanca(o.id, o.b)) {
      if (!direcional()) eu.rota = [];
      if (!livre) return;
      if (o.id === ATAQUE) bater(o.b); else lancar(o.id, o.b);
      ordem = direcional() ? null : { id: ATAQUE, b: o.b, ate: Infinity }; // depois da skill continua batendo
      return;
    }
    if (direcional()) return;
    const { caminho } = lugar(), alcance = alcanceDe(o.id);
    if (caminho.retaLivre(eu, o.b)) eu.rota = [{ x: o.b.x, z: o.b.z }];
    else if ((espera -= dt) <= 0) {
      espera = 0.3; const perto = caminho.livreMaisProximo(o.b.x, o.b.z, eu), rota = perto && caminho.achar(eu, perto, alcance > 3 ? alcance * 0.8 : 0);
      if (rota) eu.rota = rota; else { ordem = null; avisar('Não dá para chegar até lá'); }
    }
  }

  // ---- Monstros ----
  function apanhar(b) {
    const g = atacar(b.lutador, eu.lutador, agora, sorte); if (!g) return;
    eu.pendente += g.dano;
    em(b.corpo.agir('ataque')?.acertos[0] ?? 0.3, () => { eu.pendente -= g.dano; escrever(heroi, 1.7, g, 'recebido'); });
  }
  function caiu(b) {
    if (alvo === b) alvo = null;
    sortearQuedas(b.especie, eu.lutador, sorte).forEach((coisa, i) => { // em volta de onde ele caiu, cada uma num canto
      const a = i * 2.1 + 0.6, d = 0.5 + 0.2 * i, x = b.x + Math.sin(a) * d, z = b.z + Math.cos(a) * d, ok = lugar().caminho.cabe(x, z); aoLargar(coisa, ok ? x : b.x, ok ? z : b.z);
    });
    aoMatar(b.lutador.ficha.xp, b.especie.nivel);
  }

  // ---- Itens que mexem com os monstros ----
  const porPerto = (raio) => vivos().filter((b) => !b.especie.chefe && longe(eu, b) <= raio);
  const atrair = (raio) => porPerto(raio).forEach((b) => { b.lutador.ultimaLuta = agora; }); // Isca: para a cabeça do bicho é como ter apanhado
  const espantar = () => vivos().forEach((b) => { if (b.estado === 'persegue' && b.lutador.vida === b.lutador.ficha.vidaMax) b.travado = Infinity; }); // Fumo: quem já vinha atrás sem ter apanhado desiste; o resto do tempo é com bichos.js

  mudou();
  return {
    porPerto, atrair, espantar,
    vestir, mudou, pedir, mandar, em, caiu,
    get agora() { return agora; }, get alvo() { return alvo; }, get ordem() { return ordem; },
    parar() { ordem = null; }, // o jogador mandou outra coisa
    ritmo: () => (eu.caido || agora < plantado || sumido ? 0 : ritmoDeAndar(eu.lutador, agora)),
    resta: (id) => Math.max(0, (eu.lutador.recargas[id] ?? 0) - agora),
    pode: (id) => (id === ATAQUE ? { ok: true } : podeUsar(eu.lutador, id, agora)),
    // O que o placar mostra: a vida só baixa quando o golpe chega.
    noPlacar: () => ({ ...eu.lutador, vida: Math.min(eu.lutador.ficha.vidaMax, eu.lutador.vida + eu.pendente) }),
    levantar() { eu.lutador = criarLutador(fichaDoJogador(jogador()), agora); eu.caido = false; eu.pendente = 0; ordem = alvo = null; },
    descansar() { eu.lutador.vida = eu.lutador.ficha.vidaMax; eu.lutador.mana = eu.lutador.ficha.manaMax; },
    // Trocou de mapa: nada do que estava no ar continua.
    limpar() { for (const p of abertos) for (const { b } of p.partes) b.pendente = 0; agenda = []; abertos = []; ordem = alvo = sumido = null; eu.corrida = null; eu.pendente = 0; ocupado = plantado = naMao = 0; poderes.limpar(); },
    // Antes de andar.
    pensar(dt) {
      agora += dt;
      const hora = agenda.filter((a) => a.t <= agora); agenda = agenda.filter((a) => a.t > agora); for (const a of hora.sort((x, y) => x.t - y.t)) a.fazer();
      for (const p of abertos.filter((a) => a.t <= agora)) for (const q of p.partes) while (q.golpes.length) mostrar(q);
      abertos = abertos.filter((a) => a.t > agora);
      if (sumido && agora >= sumido.ate) sumido = null;
      if (eu.caido) return;
      if (eu.lutador.vida <= 0 && eu.pendente <= 0) { eu.caido = true; eu.rota = []; eu.corrida = ordem = alvo = null; aoCair(); return; }
      passar(eu.lutador, agora); if (eu.lutador.vida > 0) cumprir(dt);
      for (const id of vigiados) if (!SKILLS[id].estados.some((e) => valorDoEstado(eu.lutador, e.id, agora))) { poderes.parar(id, quem); vigiados = vigiados.filter((v) => v !== id); }
    },
    // Depois que o boneco já está no lugar.
    desenhar(dt, raio) {
      poderes.atualizar(dt);
      const invisivel = valorDoEstado(eu.lutador, 'invisivel', agora) > 0;
      heroi.objeto.visible = !(sumido && agora >= sumido.de); figura.material.opacity = invisivel ? 0.4 : 1;
      desenharArma(dt); arma.objeto.visible = !invisivel && !eu.caido;
      lugar().bichos?.atualizar({ dt, agora, camera, jogador: eu, raio, alvo, naTela, bater: apanhar, cair: caiu });
    },
  };
}
