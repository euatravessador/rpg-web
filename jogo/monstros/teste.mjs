// node jogo/monstros/teste.mjs
import assert from 'node:assert/strict';
import { ESPECIES, fichaDaEspecie } from './especies.js';
import { criarBicho, pensar } from './cabeca.js';
import { atacar, criarLutador, golpear, passar } from '../regras/luta.js';

const semente = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
const DT = 1 / 30, cova = { x: 40, z: 40, raio: 3 }, C = { x: 40.5, z: 40.5 };
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

function cena(ids, { x = 60, z = 60, anda = () => true, vida = 1e6, s = 7 } = {}) {
  const sorte = semente(s), jogador = { x, z, lutador: criarLutador({ ...fichaDaEspecie(ESPECIES['lobo-guara']), vidaMax: vida }) };
  const bichos = ids.map((id) => criarBicho(id, cova, sorte, anda)), w = { jogador, bichos, agora: 0, golpes: [], renasceu: 0, maior: 0, sorte };
  w.rodar = (seg, cada) => {
    for (const fim = w.agora + seg; w.agora < fim - 1e-9;) {
      w.agora += DT; passar(jogador.lutador, w.agora); cada?.();
      for (const b of bichos) {
        passar(b.lutador, w.agora);
        const q = pensar(b, { jogador, dt: DT, agora: w.agora, anda, outros: bichos });
        if (q.mover) { assert(anda(q.mover.x, q.mover.z), 'pisou onde não pode'); w.maior = Math.max(w.maior, dist(b, q.mover)); b.x = q.mover.x; b.z = q.mover.z; }
        if (q.atacar) { assert(dist(b, jogador) <= b.lutador.ficha.alcance); const g = atacar(b.lutador, jogador.lutador, w.agora, sorte); assert(g, 'pediu golpe fora de hora'); w.golpes.push(w.agora); }
        if (q.renasceu) w.renasceu++;
      }
    }
    return w;
  };
  w.apanha = (b = bichos[0], dano = 1) => golpear({ ficha: { ...fichaDaEspecie(ESPECIES.mapinguari), ataque: dano, critico: 100 }, estados: {} }, b.lutador, 1, w.agora, () => 0.5);
  w.perto = (d) => { jogador.x = bichos[0].x + d; jogador.z = bichos[0].z; };
  return w;
}

const testes = {
  'passeia sem sair da cova e sem brigar com ninguém'() {
    for (const id in ESPECIES) { const w = cena([id]), b = w.bichos[0]; let andou = 0, a = { ...b }; w.rodar(60, () => { andou += dist(a, b); a = { ...b }; assert(dist(b, C) <= cova.raio + 0.1); }); assert(andou > 1, id); assert.equal(w.golpes.length, 0); }
  },
  'manso ignora quem passa; bravo ataca quem entra na visão'() {
    for (const [id, e] of Object.entries(ESPECIES)) { const w = cena([id]); w.perto(e.visao - 1); w.rodar(6); assert.equal(w.golpes.length > 0, e.bravo, id); }
  },
  'bravo não vê além da visão'() { const w = cena(['lobo-guara'], { x: 53, z: 40.5 }); w.rodar(20); assert.equal(w.golpes.length, 0); },
  'manso reage quando apanha, até de um golpe que errou'() {
    const w = cena(['tatu-bolota']); w.perto(2); w.rodar(1); w.bichos[0].lutador.ultimaLuta = w.agora; w.rodar(4); assert(w.golpes.length > 0);
  },
  'bate no ritmo da ficha'() {
    const w = cena(['lobo-guara']); w.perto(1); w.rodar(12.5); const dif = w.golpes.slice(1).map((t, i) => t - w.golpes[i]);
    assert(w.golpes.length >= 9 && w.golpes.length <= 11, String(w.golpes.length)); assert(dif.every((d) => d >= 1.2 - 1e-6));
  },
  'desiste longe da cova, volta e se cura'() {
    const w = cena(['lobo-guara']), b = w.bichos[0]; w.perto(3); w.rodar(1); assert.equal(b.estado, 'persegue'); w.apanha(b, 60); const ferido = b.lutador.vida; assert(ferido < b.lutador.ficha.vidaMax);
    let max = 0, voltou = false; w.rodar(12, () => { w.jogador.x += 4 * DT; max = Math.max(max, dist(b, C)); voltou ||= b.estado === 'volta'; });
    assert(voltou); assert(max < cova.raio + 11.6); w.rodar(8); assert.equal(b.estado, 'passeia'); assert(dist(b, C) <= cova.raio); assert.equal(b.lutador.vida, b.lutador.ficha.vidaMax);
  },
  'não mira invisível nem caído, e larga quem some'() {
    const w = cena(['lobo-guara']), b = w.bichos[0]; w.jogador.lutador.estados.invisivel = { ate: 5, valor: 1 }; w.perto(2); w.rodar(4); assert.equal(w.golpes.length, 0);
    w.rodar(4); assert(w.golpes.length > 0); const n = w.golpes.length; w.jogador.lutador.estados.invisivel = { ate: w.agora + 6, valor: 1 }; w.rodar(5); assert.equal(w.golpes.length, n); assert.notEqual(b.estado, 'persegue');
    w.jogador.lutador.estados = {}; w.jogador.lutador.vida = 0; w.rodar(3); assert.equal(w.golpes.length, n);
  },
  'preso não anda mas bate; derrubado e atordoado não fazem nada; lento anda menos'() {
    const longe = (est) => { const w = cena(['lobo-guara']), b = w.bichos[0]; w.perto(5); w.rodar(DT * 2); const a = { ...b }; if (est) b.lutador.estados[est] = { ate: 99, valor: est === 'lentidao' ? 0.5 : 1 }; w.rodar(0.6); return dist(a, b); };
    const livre = longe(); assert(livre > 2); for (const e of ['preso', 'derruba', 'atordoa']) assert.equal(longe(e), 0, e); assert(Math.abs(longe('lentidao') / livre - 0.5) < 0.05);
    for (const [e, bate] of [['preso', true], ['derruba', false], ['atordoa', false]]) { const w = cena(['lobo-guara']); w.perto(1); w.bichos[0].lutador.estados[e] = { ate: 99, valor: 1 }; w.rodar(3); assert.equal(w.golpes.length > 0, bate, e); }
  },
  'morre e renasce na cova, com a vida cheia'() {
    const w = cena(['tatu-bolota']), b = w.bichos[0]; w.rodar(1); w.apanha(b, 1e6); assert.equal(b.lutador.vida, 0); w.rodar(ESPECIES['tatu-bolota'].voltaEm - 0.5); assert.equal(w.renasceu, 0); assert.equal(b.estado, 'morto');
    w.rodar(1); assert.equal(w.renasceu, 1); assert.equal(b.lutador.vida, b.lutador.ficha.vidaMax); assert(dist(b, C) <= cova.raio); assert.equal(b.estado, 'passeia');
  },
  'seis em volta não empilham, nem saindo do mesmo ponto'() {
    for (const s of [1, 2, 3, 4]) {
      const w = cena(Array(6).fill('lobo-guara'), { x: 44, z: 40.5, s }); for (const b of w.bichos) { b.x = 40.5; b.z = 40.5; } w.rodar(8);
      let min = 9; w.bichos.forEach((a, i) => w.bichos.slice(i + 1).forEach((b) => { min = Math.min(min, dist(a, b)); })); assert(min > 0.6, `semente ${s}: ${min.toFixed(2)}`); assert(w.bichos.every((b) => dist(b, w.jogador) < 2.4));
    }
  },
  'contorna obstáculo e, se não dá, desiste sem ficar tremendo'() {
    const muro = (x, z) => !(x > 42 && x < 43 && Math.abs(z - 40.5) < 1.5), w = cena(['lobo-guara'], { anda: muro, x: 45, z: 40.5 }); w.bichos[0].x = 41; w.bichos[0].z = 40.5; w.rodar(8); assert(w.golpes.length > 0);
    const rio = (x) => x < 43 || x > 44, v = cena(['lobo-guara'], { anda: rio, x: 46.5, z: 40.5 }); let desistiu = false; v.rodar(20, () => { desistiu ||= v.bichos[0].estado === 'volta'; }); assert(desistiu, 'não desistiu'); assert(v.bichos[0].x < 43, 'atravessou o rio');
  },
  'nenhum passo maior que a velocidade permite'() { const w = cena(['carcara-ligeiro', 'lobo-guara', 'mapinguari']); w.perto(3); w.rodar(10); assert(w.maior <= 5 * 1.2 * DT + 1e-9, String(w.maior)); },
};
let mal = 0;
for (const [nome, f] of Object.entries(testes)) try { f(); console.log('ok  ', nome); } catch (e) { mal++; console.log('FALHA', nome, '\n     ', e.message.split('\n')[0], e.stack.split('\n').find((l) => /teste\.mjs/.test(l))); }
process.exit(mal ? 1 : 0);
