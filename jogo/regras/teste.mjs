// node jogo/regras/teste.mjs  (acrescente --tabela para ver os 99 níveis; lutas, chefes e duelos: equilibrio.mjs)
import assert from 'node:assert/strict';
import { ARMAS, BICHINHOS, CLASSES, FLECHAS, RANKS, SKILLS, armaDe, duasMaos, flechaEmUso, forcaDaArma, skillNoNivel, valorDoBichinho } from './classes.js';
import * as B from './bichinhos.js';
import * as M from './mochila.js';
import * as Adm from './admin.js';
import * as P from './progresso.js';
import * as L from './luta.js';
import * as J from './jogador.js';
import * as A from './aprimorar.js';
import * as I from './itens.js';
import { QUEDAS, sortearQuedas } from './quedas.js';
import { ESPECIES, fichaDaEspecie } from '../monstros/especies.js';
import { ITENS } from '../itens/itens.js';
import { MAPAS, SEIS, ate, minutosDoNivel, novo, pronto, semente } from './simulacao.mjs';

const meio = () => 0.5;

// ---- Dados ----
assert.equal(Object.keys(CLASSES).length, 7);
assert.equal(Object.keys(SKILLS).length, 54);
for (const c of Object.keys(CLASSES).slice(1)) assert.equal(Object.values(SKILLS).filter((s) => s.classe === c).length, 9, c);
assert.equal(Object.keys(ARMAS).length, 30);
for (const id of ['lamina-de-ferro', 'corta-nevoa', 'cajado-da-mare', 'canela-seca', 'voz-do-vento', 'garra-de-onca', 'mao-de-trovoada', 'beijo-de-cobra']) assert.ok(ARMAS[id], id);
assert.deepEqual([ARMAS['espada-de-treino'].nivel, ARMAS['galho-torto'].nivel, ARMAS['aurora-partida'].ataque], [1, 10, 420]);

// ---- Pontos e XP ----
assert.equal(P.pontosTotais(1), 48);
assert.equal(P.pontosTotais(99) - 48, 1225);
assert.equal(P.pontosGastos({ forca: 99, agilidade: 1, vitalidade: 1, inteligencia: 1, destreza: 1, sorte: 1 }), 628);
for (let n = 2; n < 99; n++) assert.ok(P.xpParaSubir(n) > P.xpParaSubir(n - 1));

let j = novo();
assert.equal(j.nome, 'Zé');
assert.deepEqual(J.ganharXp(j, NaN), { subiu: 0, pontos: 0, pontosDeSkill: 0, podeEscolher: false, podeEvoluir: false, skills: [] });
assert.equal(J.ganharXp(j, -5).subiu, 0);
const pulo = J.ganharXp(j, P.xpParaSubir(1) + P.xpParaSubir(2) + P.xpParaSubir(3) + 2);
assert.deepEqual([pulo.subiu, pulo.pontos, j.nivel, j.xp], [3, 9, 4, 2]);
J.ganharXp(j, 1e12);
assert.deepEqual([j.nivel, j.xp], [99, 0]);
J.ganharXp(j, 50); assert.equal(j.xp, 0);

// ---- XP por diferença de nível ----
assert.deepEqual([[30, 30], [22, 30], [21, 30], [17, 30], [1, 30], [40, 30]].map(([m, eu]) => +P.parteDoXp(m, eu).toFixed(2)), [1, 1, 0.88, 0.4, 0.04, 1]);
j = ate(novo(), 30); J.ganharXp(j, 1000, 21); assert.equal(j.xp, 880); J.ganharXp(j, 1, 1); assert.equal(j.xp, 881); J.ganharXp(j, 1000); assert.equal(j.xp, 1881);

// ---- Quinze horas até o nível 30, mapa por mapa ----
const horas = {}, risco = {}, luta = {}, med = (l) => l.reduce((s, v) => s + v, 0) / l.length;
console.log('Nível  minutos  segundos por luta  vida perdida  mapa');
for (let n = 1; n < 30; n++) {
  const r = minutosDoNivel(n); horas[r.mapa] = (horas[r.mapa] ?? 0) + r.minutos / 60; (risco[r.mapa] ??= []).push(r.perdida); (luta[r.mapa] ??= []).push(r.luta);
  console.log(`${String(n).padStart(5)}${r.minutos.toFixed(0).padStart(9)}${r.luta.toFixed(1).padStart(12)}${r.perdida.toFixed(0).padStart(14)}%       ${r.mapa}`);
}
const mapas = MAPAS.map((m) => m.nome), total = Object.values(horas).reduce((s, h) => s + h, 0);
console.log(mapas.map((m) => `${m}: ${horas[m].toFixed(1)} h, ${med(luta[m]).toFixed(1)} s por luta, ${med(risco[m]).toFixed(0)}% de vida`).join(' | '), `| total ${total.toFixed(1)} h`);
assert.ok(total > 14 && total < 16.5);
for (let i = 1; i < 4; i++) { const [a, b] = [mapas[i - 1], mapas[i]]; assert.ok(horas[b] > horas[a] && med(risco[b]) > med(risco[a]) && med(luta[b]) > med(luta[a]), b); }

j = ate(novo(), 9); assert.equal(J.escolherClasse(j, 'montante').motivo, 'nivel'); assert.equal(J.podeEscolherClasse(j), false);
assert.equal(J.ganharXp(j, P.xpParaSubir(9)).podeEscolher, true); assert.equal(J.ganharXp(j, P.xpParaSubir(10)).podeEscolher, false); assert.equal(J.podeEscolherClasse(j), true); ate(j, 20);

// ---- Troca de classe e arma ----
assert.equal(J.skillsAbertas(j).length, 0);
assert.equal(J.escolherClasse(j, 'nada').ok, false);
assert.equal(J.escolherClasse(j, 'toString').ok, false);
assert.equal(J.escolherClasse(j, 'peregrino').ok, false);
assert.ok(J.escolherClasse(j, 'tempestario').ok);
assert.equal(J.escolherClasse(j, 'vulto').motivo, 'ja-escolheu');
assert.equal(J.armaNaMao(j).id, 'galho-torto');
assert.deepEqual(J.skillsAbertas(j).map((s) => s.id), ['brasa-viva', 'folego-novo', 'espinho-de-pedra', 'coroa-de-gelo', 'vendaval', 'redoma-dourada', 'raio-partido']);
assert.equal(J.equipar(j, 1).motivo, 'classe');
assert.equal(J.equipar(j, J.ganharArma(j, 'cajado-da-mare').n).motivo, 'nivel');
assert.equal(J.equipar(j, 999).motivo, 'item');
const antes = J.fichaDoJogador(j), galho = j.arma;
J.equipar(j, J.ganharArma(j, 'bastao-de-ambar', 15).n);
assert.ok(Math.abs(J.fichaDoJogador(j).ataque - antes.ataque - (24 * 1.75 - 5) * 1.012) <= 1);
J.equipar(j, galho); assert.deepEqual(J.fichaDoJogador(j), antes);
const mt = ate(novo(), 20); J.escolherClasse(mt, 'montante');
assert.deepEqual([mt.itens.length, mt.arma], [1, 1]); // já tinha a espada
assert.deepEqual(J.ganharXp(mt, [20, 21, 22, 23, 24].reduce((s, n) => s + P.xpParaSubir(n), 0)).pontosDeSkill, 2); // 22 e 24

// ---- Limites das skills ----
const mago = () => L.criarLutador(J.fichaDoJogador(j)), saco = (n = 20) => L.criarLutador({ ...P.fichaDeMonstro(n), vidaMax: 1e6 });
let a = mago(), b = saco();
assert.equal(L.podeUsar(a, 'xx', 0).motivo, 'desconhecida');
assert.equal(L.podeUsar(a, 'corte-duplo', 0).motivo, 'classe');
assert.equal(L.podeUsar(a, 'queda-do-ceu', 0).motivo, 'nivel');
a.mana = 5; assert.equal(L.usarSkill(a, 'brasa-viva', [b], 0, meio).motivo, 'mana'); assert.equal(b.vida, 1e6);
a = mago();
assert.equal(L.usarSkill(a, 'brasa-viva', [], 0, meio).motivo, 'sem-alvo'); assert.equal(a.mana, a.ficha.manaMax);
assert.ok(L.usarSkill(a, 'brasa-viva', [b], 0, meio).ok);
assert.deepEqual([L.podeUsar(a, 'brasa-viva', 1.5).motivo, L.podeUsar(a, 'folego-novo', 0.1).motivo], ['recarga', 'ocupado']);
assert.ok(L.podeUsar(a, 'brasa-viva', 2).ok);
const errado = L.criarLutador({ ...a.ficha, tipo: 'espada' }); assert.equal(L.podeUsar(errado, 'brasa-viva', 0).motivo, 'arma');
a.vida = 0; assert.equal(L.podeUsar(a, 'brasa-viva', 9).motivo, 'caido'); assert.equal(L.atacar(a, b, 9, meio), null);

// ---- Golpes e estados ----
const noDez = Object.fromEntries(Object.keys(SKILLS).map((id) => [id, 10]));
const de = (classe) => L.criarLutador({ ...J.fichaDoJogador(pronto(classe, 70)), skills: noDez, encurta: 0, andar: 1 }); // sem a agilidade, para os números abaixo ficarem redondos
const est = (id, i = 0) => SKILLS[id].estados[i]; // dura e valor, para o teste não quebrar a cada ajuste
const seguro = () => 0.5, critica = () => 0;
a = de('ferrabras'); b = saco(70);
assert.equal(L.usarSkill(a, 'mil-murros', [b], 0, seguro).golpes.length, 10);
assert.ok(L.golpear(a, saco(70), 1, 0, critica).critico);
assert.ok(L.golpear(a, saco(70), 1, 0, () => 0.999).errou);
b = saco(70); L.usarSkill(a, 'gancho', [b], 5, seguro);
assert.deepEqual([L.podeAgir(b, 5.5), L.podeAgir(b, 6)], [false, true]);
const golpe = L.golpear(b, a, 1, 7, seguro).dano; L.usarSkill(a, 'casca-grossa', [], 7, seguro);
assert.ok(Math.abs(L.golpear(b, a, 1, 7.1, seguro).dano / golpe - (1 - est('casca-grossa').valor)) < 0.03);
a = de('vulto'); b = saco(70); L.usarSkill(a, 'lamina-de-veneno', [b], 0.1, seguro);
let doses = []; for (let t = 0.1; t < 10; t += 0.1) doses.push(...L.passar(b, t));
assert.deepEqual([doses.length, doses[0]], [6, Math.round(a.ficha.ataque * SKILLS['lamina-de-veneno'].estados[0].valor)]);
b.vida = 1000; L.passar(b, 20); assert.equal(b.vida > 1000, true); // descansa fora da luta
b.vida = 0; L.passar(b, 30); assert.equal(b.vida, 0);
L.usarSkill(a, 'cortina-de-fumaca', [], 1.2, seguro); assert.ok(L.valorDoEstado(a, 'invisivel', 2));
L.atacar(a, saco(), 3, seguro); assert.equal(L.valorDoEstado(a, 'invisivel', 3), 0);
a = de('tempestario'); b = saco(70); L.usarSkill(a, 'redoma-dourada', [], 0, seguro);
assert.ok(L.golpear(b, a, 1, 1, seguro).segurou > 0); assert.equal(a.vida, a.ficha.vidaMax);
L.golpear(b, a, 50, 2, seguro); assert.ok(a.vida < a.ficha.vidaMax && !a.estados.redoma);
a.vida = 1; const cura = L.usarSkill(a, 'folego-novo', [], 3, seguro).cura; assert.equal(cura, Math.round(a.ficha.vidaMax * SKILLS['folego-novo'].cura));
L.usarSkill(a, 'coroa-de-gelo', [b], 6, seguro); assert.deepEqual([L.ritmoDeAtaque(b, 7), L.ritmoDeAndar(b, 7), L.ritmoDeAndar(b, 6.1 + est('coroa-de-gelo').dura)], [1 - est('coroa-de-gelo').valor, 1 - est('coroa-de-gelo').valor, 1]);
a = de('ventaneiro'); L.usarSkill(a, 'passo-de-brisa', [], 0, seguro); assert.deepEqual([L.ritmoDeAtaque(a, 1), L.ritmoDeAndar(a, 1)], [1 + est('passo-de-brisa').valor, 1 + est('passo-de-brisa', 1).valor]);
a = de('montante'); b = saco(70); const d1 = L.golpear(a, b, 1, 0, seguro).dano; L.usarSkill(a, 'brado-de-guerra', [], 0, seguro);
assert.ok(Math.abs(L.golpear(a, b, 1, 1, seguro).dano / d1 - 1.2) < 0.02);
a.vida = 100; L.trocarFicha(a, { ...a.ficha, vidaMax: 9999 }); assert.equal(a.vida, 100);

// ---- Velocidade da ação: igual para golpe e skill, com teto ----
for (const c of SEIS) {
  const l = L.criarLutador(J.fichaDoJogador(pronto(c, 99, 7, 'ligeiro'))), lento = L.criarLutador(J.fichaDoJogador({ ...pronto(c, 99), atributos: { ...novo().atributos } }));
  assert.equal(+L.velocidadeDaAcao(lento, 0).toFixed(2), 1.01); assert.ok(L.velocidadeDaAcao(l, 0) > 1.5);
  assert.ok(Math.abs(L.tempoDaAcao(lento, 0) / L.tempoDaAcao(l, 0) - L.velocidadeDaAcao(l, 0) / L.velocidadeDaAcao(lento, 0)) < 1e-9);
  const s = Object.values(SKILLS).find((x) => x.classe === c && x.nivel === 10 && x.dano); L.usarSkill(l, s.id, [saco(99)], 0, meio); assert.ok(Math.abs(l.livre - L.tempoDaAcao(l, 0)) < 1e-9); // a 2ª skill sai mais cedo
  l.estados.pressa = { ate: 9, valor: 5 }; assert.ok(Math.abs(L.velocidadeDaAcao(l, 1) - 2.5) < 1e-9);
}
// ---- Entre jogadores ----
{
  const [x, y] = [J.fichaDoJogador(pronto('tempestario', 50)), J.fichaDoJogador(pronto('ventaneiro', 50))];
  const d = CLASSES.tempestario.duelo, em = (n) => L.parteDoDano({ ...x, nivel: n }, { ...y, nivel: n });
  for (const n in d) assert.ok(Math.abs(em(+n) - d[n]) < 1e-9); assert.equal(em(10), d[Object.keys(d)[0]]); assert.equal(em(99), d[99] ?? d[Object.keys(d).at(-1)]); assert.equal(L.parteDoDano(x, P.fichaDeMonstro(50)), 1);
  assert.equal(L.chanceDeAcerto(x, y, 0.4), 60); assert.equal(L.chanceDeAcerto(x, P.fichaDeMonstro(50)), 100);
  const l = L.criarLutador(y); L.porEstado(l, { id: 'preso', dura: 3, valor: 1 }, 0); assert.equal(l.estados.preso.ate, 1.5);
}

// ---- Vantagens e enfraquecimentos ----
const usa = (classe, id, alvo, agora = 0) => { const l = de(classe); assert.ok(L.usarSkill(l, id, alvo ? [alvo] : [], agora, seguro).ok, id); return l; };
const bate = (x, y, t = 1) => L.golpear(x, y, 1, t, seguro).dano;
const esperado = (l, def) => l.ficha.ataque * 100 / (100 + def), quase = (x, y) => assert.ok(Math.abs(x - y) <= 1, `${x} ${y}`);
a = usa('montante', 'muralha'); quase(bate(saco(70), a), esperado(saco(70), a.ficha.defesa * 2)); quase(bate(saco(70), a, 12), esperado(saco(70), a.ficha.defesa));
b = saco(70); a = usa('montante', 'quebra-guarda', b); quase(bate(a, b), esperado(a, 70 * 0.7)); quase(bate(a, b, est('quebra-guarda').dura), esperado(a, 70));
b = saco(70); a = usa('vulto', 'marca-da-sombra', b); assert.equal(b.vida, 1e6); quase(bate(a, b), esperado(a, 70) * 1.25);
b.estados.veneno = { ate: 6, valor: 100, proximo: 1 }; assert.deepEqual(L.passar(b, 1), [125]);
a = usa('vulto', 'ligeireza'); assert.deepEqual([L.ritmoDeAtaque(a, 1), L.ritmoDeAndar(a, 1), L.ritmoDeAtaque(a, 15)], [1 + est('ligeireza').valor, 1 + est('ligeireza', 1).valor, 1]);
a = usa('ferrabras', 'sangue-quente'); assert.deepEqual([L.ritmoDeAtaque(a, 1), L.ritmoDeAndar(a, 1)], [1 + est('sangue-quente').valor, 1]);
a = usa('bacamarteiro', 'mira-firme'); const quaseCritico = () => (a.ficha.critico + est('mira-firme').valor * 100 - 1) / 100;
assert.deepEqual([L.golpear(a, saco(70), 1, 1, quaseCritico).critico, L.golpear(a, saco(70), 1, est('mira-firme').dura, quaseCritico).critico], [true, false]);
a = usa('ventaneiro', 'manto-de-folhas'); const c0 = L.chanceDeAcerto(saco(70).ficha, a.ficha) / 100 - 0.01;
assert.deepEqual([L.golpear(saco(70), a, 1, 1, () => c0).errou, L.golpear(saco(70), a, 1, 12, () => c0).errou], [true, false]);
for (const [classe, id] of [['ventaneiro', 'flecha-raiz'], ['bacamarteiro', 'bala-de-rede'], ['ferrabras', 'rasteira']]) for (const chefe of [false, true]) {
  b = saco(70); b.ficha.chefe = chefe; usa(classe, id, b); const { dura } = est(id), fim = chefe ? dura / 2 : dura;
  assert.deepEqual([L.ritmoDeAndar(b, fim - 0.1), L.ritmoDeAndar(b, fim), L.podeAgir(b, fim - 0.1)], [0, 1, id !== 'rasteira'], id);
}
a = de('montante'); a.estados.preso = { ate: 3, valor: 1 }; assert.equal(L.podeUsar(a, 'investida', 1).motivo, 'preso'); assert.ok(L.podeUsar(a, 'corte-partido', 1).ok);
a = usa('ferrabras', 'sangue-quente'); a.recargas = {}; a.livre = 0; L.usarSkill(a, 'sangue-quente', [], 5, seguro);
assert.deepEqual([L.ritmoDeAtaque(a, 4.9 + est('sangue-quente').dura), L.ritmoDeAtaque(a, 5 + est('sangue-quente').dura)], [1 + est('sangue-quente').valor, 1]); // renova, não soma
a = de('ventaneiro'); a.estados.pressa = { ate: 9, valor: 0.6 }; L.usarSkill(a, 'passo-de-brisa', [], 0, seguro); assert.equal(L.ritmoDeAtaque(a, 1), 1.6); // a mais forte fica

// ---- Áreas ----
const em = (x, z) => ({ x, z }), eu = em(0, 0), perto = [em(0, 1), em(0, 2), em(1, 1), em(-1, 1), em(0.5, 1), em(0, -1)];
assert.equal(L.alvosDaSkill('giro-de-lamina', eu, perto).length, 4);
assert.ok(!L.alvosDaSkill('meia-lua', eu, perto).includes(perto[5]));
assert.equal(L.alvosDaSkill('meia-lua', eu, perto, perto[5])[0], perto[5]);
assert.equal(L.alvosDaSkill('meia-lua', eu, [perto[0], perto[5]], null, Math.PI)[0], perto[5]);
assert.deepEqual(L.alvosDaSkill('corte-partido', eu, perto, em(0, 5)), []);
const fila = Array.from({ length: 8 }, (_, i) => em(0, i + 1));
assert.equal(L.alvosDaSkill('flecha-furacao', eu, [...fila, em(3, 3), em(0, -2)], fila[0]).length, 8);
assert.deepEqual(L.alvosDaSkill('ricochete', eu, fila, fila[2]).length, 3);
assert.equal(L.alvosDaSkill('vendaval', eu, fila, fila[5])[0], fila[5]);
assert.equal(L.usarSkill(de('montante'), 'giro-de-lamina', [1, 2, 3, 4, 5].map(() => saco()), 0, seguro).golpes.length, 4);

// ---- Salvar e abrir ----
const caixa = (d = {}) => ({ d, ler: async (c) => d[c] ?? null, gravar: async (c, t) => { d[c] = t; } });
const CH = 'rpg-web.jogador';
let c = caixa();
assert.deepEqual(await J.abrir(c), { jogador: null, motivo: 'vazio' });
j.atalhos = ['ataque', 'brasa-viva', null, 'folego-novo', null, null, null, null, null];
assert.ok((await J.salvar(j, c)).ok);
assert.deepEqual(await J.abrir(c), { jogador: j, motivo: null });
J.ganharXp(j, 10); await J.salvar(j, c);
for (const lixo of ['{"versao":1,"ni', 'null', '[]', '{"versao":1}', JSON.stringify({ ...j, nivel: 500 }), JSON.stringify({ ...j, classe: 'constructor' })]) {
  const k = caixa({ ...c.d, [CH]: lixo }), r = await J.abrir(k);
  assert.deepEqual([r.motivo, r.jogador.xp, k.d[`${CH}.estragado`]], ['copia', j.xp - 10, lixo]);
  assert.deepEqual(await J.abrir(caixa({ [CH]: lixo })), { jogador: null, motivo: 'estragado' });
  await J.salvar(r.jogador, k); assert.equal((await J.abrir(k)).motivo, null); // a cópia boa não é trocada pelo lixo
  assert.equal(k.d[`${CH}.copia`], c.d[`${CH}.copia`]);
}
let r = (await J.abrir(caixa({ [CH]: JSON.stringify({ ...j, arma: 77, atributos: { forca: 99 }, atalhos: ['x', 'brasa-viva', 'brasa-viva'], itens: [...j.itens, null, { n: 1, id: 'faca-de-trilha', mais: 99 }, { n: 50, id: 'pocao-futura', qtd: 3 }] }) }))).jogador;
assert.equal(J.armaNaMao(r).id, 'galho-torto'); assert.equal(J.pontosLivres(r), P.pontosTotais(20));
assert.deepEqual(r.atalhos.slice(0, 3), [null, 'brasa-viva', null]); assert.deepEqual(r.itens.at(-1), { n: 50, id: 'pocao-futura', qtd: 3 });
c = caixa({ [CH]: JSON.stringify({ ...j, versao: 5 }) });
assert.equal((await J.abrir(c)).motivo, 'versao-nova'); assert.equal((await J.salvar(j, c)).motivo, 'versao-nova'); assert.equal(JSON.parse(c.d[CH]).versao, 5);
J.MIGRACOES[0] = ({ level, ...d }) => ({ ...d, nivel: level });
for (const [sexo, vem] of [['f', 'f'], ['m', 'm'], [undefined, 'm'], ['x', 'm']]) { // progresso antigo não tem sexo
  assert.equal(J.criarJogador({ nome: 'Bia', sexo }).aparencia.sexo, vem);
  assert.deepEqual((await J.abrir(caixa({ [CH]: JSON.stringify({ ...j, aparencia: { sexo, cabelo: 'curto', cor: 'castanho' } }) }))).jogador.aparencia, { sexo: vem, cabelo: 'curto', cor: 'castanho' });
}
r = await J.abrir(caixa({ [CH]: JSON.stringify({ ...j, versao: 0, nivel: undefined, level: 20 }) })); delete J.MIGRACOES[0];
assert.deepEqual(r, { jogador: j, motivo: null });
assert.equal((await J.abrir()).motivo, 'sem-acesso'); assert.equal((await J.salvar(j)).motivo, 'sem-acesso'); // Node sem localStorage

// ---- Aprimorar ----
const TABELA = { bless: [100, 100, 100, 100, 100, 100, 100, 0, 0, 0, 0, 0, 0, 0, 0, 0], soul: [0, 0, 0, 0, 0, 0, 0, 100, 100, 90, 80, 70, 60, 50, 40, 0], esmeralda: [...Array(15).fill(100), 0] };
for (const [pedra, chances] of Object.entries(TABELA)) chances.forEach((chance, mais) => {
  const p = novo(), item = p.itens[0], v = A.avaliar({ ...item, mais }, pedra), caso = `${pedra} no +${mais}`;
  assert.deepEqual([v.pode, v.chance, v.volta], [chance > 0, chance, chance > 0 && chance < 100], caso);
  assert.equal(v.texto.includes('volta ao +0'), v.volta, caso);
  for (const [n, sobe] of [[(chance - 0.01) / 100, true], [chance / 100, false]]) {
    if (n >= 1) continue; // com 100% não existe sorte ruim
    item.mais = mais; p.pedras[pedra] = 2;
    const r = A.aprimorar(p, 1, pedra, () => n);
    assert.deepEqual([r.ok, item.mais, p.pedras[pedra], p.itens.length], chance ? [true, sobe ? mais + 1 : 0, 1, 1] : [false, mais, 2, 1], caso);
    if (chance) assert.deepEqual([r.subiu, r.de, r.mais], [sobe, mais, item.mais], caso);
  }
});
const p7 = novo(); p7.itens[0].mais = 7; p7.pedras.bless = 1;
assert.equal(A.aprimorar(p7, 1, 'bless', meio).texto, 'Esta arma já está no +7: use Soul ou Esmeralda');
assert.equal(A.aprimorar(p7, 1, 'soul', meio).motivo, 'sem-pedra');
p7.itens.push({ n: 2, id: 'pocao', mais: 0 });
for (const [n, pedra] of [[2, 'bless'], [9, 'bless'], [1, null], [1, 'toString']]) assert.equal(A.aprimorar(p7, n, pedra, meio).motivo, 'nao-serve');
assert.deepEqual([p7.pedras, p7.itens.map((i) => i.mais)], [{ bless: 1, soul: 0, esmeralda: 0 }, [7, 0]]);
assert.equal((await J.salvar(p7, c = caixa())).ok, true); assert.deepEqual((await J.abrir(c)).jogador, p7);
for (const [pedras, bless] of [[undefined, 0], [null, 0], [{ bless: -3 }, 0], [{ bless: 1.5 }, 0], [{ bless: 4 }, 4]]) assert.deepEqual((await J.abrir(caixa({ [CH]: JSON.stringify({ ...p7, pedras }) }))).jogador.pedras, { bless, soul: 0, esmeralda: 0 });

for (const lixo of ['{{', '{"versao":99}']) { const k = caixa({ [CH]: lixo, [`${CH}.copia`]: 'x' }), z = novo(); assert.equal((await J.recomecar(z, k)).ok, true); assert.deepEqual([await J.abrir(k), k.d[`${CH}.antigo`]], [{ jogador: z, motivo: null }, lixo]); }
// ---- Classe avançada, pontos e nível das skills ----
{
  assert.deepEqual([1, 10, 11, 12, 20, 30, 40, 41, 50, 70, 71, 75, 99].map(P.pontosDeSkill), [0, 0, 0, 1, 5, 10, 15, 16, 25, 45, 46, 51, 81]);
  const g = ate(novo(), 69); assert.equal(J.pontosDeSkillLivres(g), 0); assert.equal(J.evoluirClasse(g).motivo, 'sem-classe'); J.escolherClasse(g, 'montante');
  assert.deepEqual([J.nomeDaClasse(g), J.skillsAbertas(g).length, J.pontosDeSkillLivres(g), J.nivelDaSkill(g, 'corte-partido'), J.nivelDaSkill(g, 'racha-chao'), J.nivelDaSkill(g, 'brasa-viva'), J.nivelDaSkill(g, 'toString')], ['Espadeiro', 7, 44, 1, 0, 0, 0]);
  assert.equal(J.evoluirClasse(g).motivo, 'nivel'); const sobe = J.ganharXp(g, P.xpParaSubir(69)); assert.deepEqual([sobe.podeEvoluir, sobe.pontosDeSkill, sobe.podeEscolher], [true, 1, false]);
  assert.equal(L.podeUsar(L.criarLutador(J.fichaDoJogador(g)), 'racha-chao', 0).motivo, 'avancada'); assert.equal(J.subirSkill(g, 'racha-chao').motivo, 'fechada');
  assert.deepEqual([J.podeEvoluir(g), J.evoluirClasse(g).skills.map((s) => s.id), J.nomeDaClasse(g), J.podeEvoluir(g), J.evoluirClasse(g).motivo], [true, ['racha-chao', 'sentenca-do-rei'], 'Marechal', false, 'ja-evoluiu']);
  assert.ok(L.podeUsar(L.criarLutador(J.fichaDoJogador(g)), 'sentenca-do-rei', 0).ok);
  for (let n = 2; n <= 10; n++) assert.deepEqual([J.previaDaSkill(g, 'corte-partido').length, J.subirSkill(g, 'corte-partido').nivel], [1, n]);
  assert.equal(J.subirSkill(g, 'corte-partido').motivo, 'maximo'); assert.deepEqual(J.previaDaSkill(g, 'corte-partido'), []); assert.deepEqual(J.previaDaSkill(g, 'nada'), []);
  const lg = L.criarLutador(J.fichaDoJogador(g)), um = saco(70), dez = saco(70); L.usarSkill(lg, 'corte-partido', [dez], 0, meio); lg.livre = 0; lg.recargas = {}; lg.ficha = { ...lg.ficha, skills: {} }; L.usarSkill(lg, 'corte-partido', [um], 0, meio);
  assert.ok(Math.abs((1e6 - um.vida) / (1e6 - dez.vida) - 0.65) < 0.01);
  while (J.pontosDeSkillLivres(g)) J.subirSkill(g, J.skillsAbertas(g).find((s) => J.nivelDaSkill(g, s.id) < 10).id); assert.equal(J.subirSkill(g, 'sentenca-do-rei').motivo, 'pontos');
  ate(g, 99); for (const s of J.skillsAbertas(g)) while (J.subirSkill(g, s.id).ok); assert.deepEqual([J.pontosDeSkillLivres(g), J.skillsAbertas(g).every((s) => J.nivelDaSkill(g, s.id) === 10)], [0, true]);
  for (const s of Object.values(SKILLS)) { // cada nível melhora alguma coisa, e o 10 é a tabela
    assert.equal(skillNoNivel(s.id, 10), s); const soma = (x) => x.dano * x.golpes + (x.cura ?? 0) + (x.estados ?? []).reduce((v, e) => v + e.valor + e.dura, 0);
    for (let n = 1; n < 10; n++) assert.ok(soma(skillNoNivel(s.id, n + 1)) > soma(skillNoNivel(s.id, n)), `${s.id} ${n}`);
    if (s.momentos) assert.equal(s.momentos.length, s.golpes, s.id);
  }
  // Salvar, abrir e quem já jogava
  const cx = caixa(); await J.salvar(g, cx); assert.deepEqual((await J.abrir(cx)).jogador, g);
  const abre = async (d) => (await J.abrir(caixa({ [CH]: JSON.stringify(d) }))).jogador, antigo = (nivel, classe) => { const { skills, avancada, ...d } = ate(novo(), nivel); return { ...d, classe, versao: 2 }; };
  const a55 = await abre(antigo(55, 'vulto')), a80 = await abre(antigo(80, 'vulto')), a15 = await abre(antigo(15, 'peregrino'));
  assert.deepEqual([a55.avancada, J.skillsAbertas(a55).length, J.pontosDeSkillLivres(a55), a80.avancada, J.skillsAbertas(a80).length, J.nomeDaClasse(a80), J.podeEscolherClasse(a15)], [false, 7, 30, true, 9, 'Espectro', true]);
  const sujo = await abre({ ...g, nivel: 50, avancada: true, skills: { 'corte-partido': 10, 'racha-chao': 5, 'brasa-viva': 4, investida: 99, x: 2 } }); assert.deepEqual([sujo.avancada, sujo.skills], [false, { 'corte-partido': 10 }]);
  assert.deepEqual((await abre({ ...g, nivel: 20 })).skills, {}); // gastou mais do que tem: devolve tudo
}

// ---- Atributos: cada ponto aparece, e a dezena rende extra ----
{
  const p = (atributo, valor = 1, classe = 'peregrino') => { const q = ate(novo(), 60); if (classe !== 'peregrino') J.escolherClasse(q, classe); q.atributos[atributo] = valor; return J.previa(q, atributo); };
  const nomes = (l) => l.map((x) => x.nome);
  assert.deepEqual(nomes(p('forca')), ['Ataque']);
  assert.deepEqual(nomes(p('agilidade')), ['Esquiva', 'Golpes por minuto', 'Recarga das skills (%)', 'Velocidade de andar (%)']);
  assert.deepEqual(nomes(p('inteligencia', 1, 'tempestario')), ['Ataque', 'SP', 'SP por segundo']);
  assert.ok(['Vida', 'Vida por segundo'].every((n) => nomes(p('vitalidade')).includes(n))); assert.ok(nomes(p('vitalidade', 9)).includes('Defesa'));
  assert.ok(nomes(p('destreza', 1, 'ventaneiro')).includes('Ataque') && nomes(p('destreza')).includes('Acerto'));
  assert.deepEqual(nomes(p('sorte')), ['Crítico (%)', 'Sorte de achar itens (%)']);
  const salto = (v) => { const [l] = p('forca', v); return l.para - l.de; }; assert.ok(salto(9) > salto(8) * 1.5 && salto(19) > salto(18) * 1.5);
  assert.deepEqual([p('forca', 99), J.previa(novo(), 'x')], [[], []]);
  const cru = novo(), antes = JSON.stringify(cru); assert.ok(J.previa(cru, 'forca').length); assert.equal(JSON.stringify(cru), antes); // no nível 1 já se sente, e olhar não gasta
  for (const classe of SEIS) { // agilidade serve para todas as armas
    const ficha = (agilidade) => { const q = pronto(classe, 60); return J.fichaDoJogador({ ...q, atributos: { ...q.atributos, agilidade } }); }, lento = ficha(1), veloz = ficha(99);
    assert.ok(veloz.intervalo < lento.intervalo * 0.6 && veloz.encurta === 0.3 && P.velocidadeDeAndar(veloz) === 1.2 && veloz.esquiva > lento.esquiva + 90, classe);
  }
  const l = L.criarLutador(J.fichaDoJogador(Object.assign(pronto('vulto', 60), { atributos: { forca: 1, agilidade: 99, vitalidade: 1, inteligencia: 1, destreza: 1, sorte: 1 } })));
  assert.equal(L.ritmoDeAndar(l, 0), 1.2); L.usarSkill(l, 'ligeireza', [], 0, meio); assert.equal(+l.recargas.ligeireza.toFixed(6), +(SKILLS.ligeireza.recarga * 0.7).toFixed(6));
}

// ---- Diferença de nível ----
{
  const eu = L.criarLutador(J.fichaDoJogador(pronto('montante', 30))), em = (n, mais) => L.criarLutador({ ...P.fichaDeMonstro(n), defesa: 0, esquiva: 0, vidaMax: 1e6, ...mais });
  const dano = (n) => L.golpear(eu, em(n), 1, 0, meio).dano, cheio = dano(30);
  assert.deepEqual([1, 20, 31, 35, 40, 60, 99].map((n) => +(dano(n) / cheio).toFixed(2)), [1, 1, 0.96, 0.8, 0.6, 0.3, 0.3]);
  assert.equal(L.parteDoDano(P.fichaDeMonstro(1), P.fichaDeMonstro(30)), 1); // entre monstros não há corte
  assert.ok(L.chanceDeAcerto(P.fichaDeMonstro(40), eu.ficha) > L.chanceDeAcerto(P.fichaDeMonstro(30), eu.ficha) + 5); // e o mais forte acerta mais
}

// ---- Dano por nível: média das 6 classes contra monstro do mesmo nível ----
console.log('\nNível  golpe simples  crítico  skill mais forte (tudo junto / maior número)  vida');
const danos = {};
for (const n of [1, 5, 9, 10, 15, 20, 30, 42, 50, 55, 70, 75, 99]) {
  const linhas = (n === 1 ? [novo()] : n < 10 ? [pronto('peregrino', n)] : SEIS.map((c) => pronto(c, n))).map((q) => {
    const eu = L.criarLutador(J.fichaDoJogador(q)), bate = (vezes) => L.golpear(eu, L.criarLutador({ ...P.fichaDeMonstro(n), vidaMax: 1e9 }), vezes, 0, meio).dano;
    const s = J.skillsAbertas(q).map((x) => skillNoNivel(x.id, J.nivelDaSkill(q, x.id))), simples = bate(eu.ficha.golpe);
    return [simples, Math.round(simples * 1.6), s.length ? Math.max(...s.map((x) => (x.dano ? bate(x.dano) * x.golpes : 0))) : 0, s.length ? Math.max(...s.map((x) => (x.dano ? bate(x.dano) : 0))) : 0, eu.ficha.vidaMax];
  });
  const [simples, critico, junto, maior, vida] = danos[n] = [0, 1, 2, 3, 4].map((i) => Math.round(med(linhas.map((l) => l[i]))));
  console.log([n, simples, critico, `${junto} / ${maior}`, vida].map((v, i) => String(v).padStart([5, 15, 9, 28, 20][i])).join(''));
}
for (const [n, alvo] of [[1, 8], [20, 70], [30, 160], [50, 500], [75, 1300], [99, 2500]]) assert.ok(Math.abs(danos[n][0] / alvo - 1) < 0.2, `dano no nível ${n}: ${danos[n][0]}`);

assert.ok(danos[99][2] >= 7000 && danos[99][2] <= 8000, `skill mais forte no 99: ${danos[99][2]}`);
for (const s of Object.values(SKILLS)) assert.ok(s.dano * s.golpes <= (s.momentos ? 2.9 : 2.5), `${s.nome} passa do teto no nível 99`);

// ---- Itens ----
{
  assert.deepEqual(Object.keys(I.PRECOS).sort(), [...new Set([...ITENS.map((i) => i.id), ...Object.keys(FLECHAS)])].sort()); // todo item tem preço, nome e desenho (as flechas: pedido a jogo/itens)
  for (const { id, tipo } of ITENS) assert.equal(!['material', 'chefe', 'base', 'flecha'].includes(tipo), Object.hasOwn(I.EFEITOS, id), id);
  const gastos = Object.values(I.RECEITAS).flatMap((r) => Object.keys(r.gasta)); for (const { id, tipo } of ITENS) if (['material', 'chefe', 'base'].includes(tipo)) assert.ok(gastos.includes(id), `${id} sem uso na bancada`);
  const custo = (id) => I.PRECOS[id].compra ?? Infinity;
  for (const id in I.PRECOS) { const { compra, venda } = I.PRECOS[id]; assert.ok((venda > 0 || id in FLECHAS) && (!compra || venda < compra / 2), id); }
  for (const r of Object.values(I.RECEITAS)) {
    assert.ok(I.PRECOS[r.faz].venda * r.n < Object.entries(r.gasta).reduce((s, [id, n]) => s + custo(id) * n, 0), `${r.id}: comprar tudo, fazer e vender dá lucro`);
    assert.ok(I.PRECOS[r.faz].venda * r.n > 0.5 * Object.entries(r.gasta).reduce((s, [id, n]) => s + I.PRECOS[id].venda * n, 0), `${r.id}: joga dinheiro fora`);
  }
  const q = pronto('montante', 30), l = L.criarLutador(J.fichaDoJogador(q)), usa = (id, t) => { I.guardar(q, id); return I.usarItem(q, l, id, t); };
  assert.equal(I.usarItem(q, l, 'caju', 0).motivo, 'sem-item'); assert.equal(I.usarItem(q, l, 'toString', 0).motivo, 'sem-item');
  assert.equal(usa('caju', 0).motivo, 'cheio'); assert.equal(I.quantos(q, 'caju'), 1);
  l.vida = 10; let r = I.usarItem(q, l, 'caju', 0); assert.deepEqual([r.ok, r.vida, l.vida, q.mochila], [true, Math.round(l.ficha.vidaMax * 0.05), 10 + Math.round(l.ficha.vidaMax * 0.05), {}]);
  assert.equal(usa('goiaba', 0.9).motivo, 'espera'); assert.ok(I.usarItem(q, l, 'goiaba', 1).ok);
  assert.equal(usa('resina', 5).motivo, 'nao-usa'); assert.equal(usa('cha-de-boldo', 5).motivo, 'sem-uso');
  l.estados.veneno = { ate: 99, valor: 1, proximo: 9 }; assert.ok(I.usarItem(q, l, 'cha-de-boldo', 5).ok); assert.equal(l.estados.veneno, undefined);
  for (const [id, acao] of [['pena-de-retorno', 'cidade'], ['pena-do-vento', 'ao-acaso'], ['isca-de-cheiro', 'isca']]) assert.equal(usa(id, l.recargas.item).acao, acao);
  for (const [id, estado, dura] of [['fumo-de-espantar', 'fumo', 60], ['pimenta-brava', 'pimenta', 300], ['oleo-de-pedra', 'oleo', 300], ['mel-de-jatai', 'mel', 300], ['trevo-da-sorte', 'trevo', 300], ['lamparina-de-vaga-lume', 'lamparina', 600]]) {
    const t = l.recargas.item; assert.ok(usa(id, t).ok); assert.equal(l.estados[estado].ate, t + dura);
  }
  const t = l.recargas.item, m = L.criarLutador({ ...P.fichaDeMonstro(30), acerto: 999 }), semNada = L.criarLutador(l.ficha);
  assert.equal(+L.ritmoDeAtaque(l, t).toFixed(2), 1.1);
  const couro = L.criarLutador({ ...l.ficha, vidaMax: 1e9 }), liso = L.criarLutador(couro.ficha); couro.estados = l.estados; assert.ok(L.golpear(m, couro, 100, t, () => 0.9).dano < L.golpear(m, liso, 100, t, () => 0.9).dano);
  l.vida = 100; l.ultimaLuta = t; l.relogio = t; L.passar(l, t + 1); assert.ok(l.vida > 100 + l.ficha.vidaMax * 0.004);
  l.ficha.critico = 0; assert.ok(L.golpear(l, m, 1, t, () => 0.04).critico); assert.ok(!L.golpear(semNada, m, 1, t, () => 0.04).critico);
  l.vida = 0; assert.equal(usa('moqueca', 9999).motivo, 'caido');

  // Uso automático
  const u = pronto('montante', 30), k = L.criarLutador(J.fichaDoJogador(u)); u.mochila = { moqueca: 1, caju: 1, goiaba: 1, rapadura: 2 };
  k.vida = k.ficha.vidaMax * 0.4; k.mana = 1; assert.equal(I.usarAutomatico(u, k, 0), null); // desligado
  u.auto.vida.ligado = true; assert.equal(I.usarAutomatico(u, k, 0), 'caju'); assert.equal(I.usarAutomatico(u, k, 0.5), null); assert.equal(I.usarAutomatico(u, k, 1), 'goiaba');
  assert.ok(k.vida > k.ficha.vidaMax / 2); assert.equal(I.usarAutomatico(u, k, 2), null); // passou dos 50%
  k.vida = 1; u.auto.vida.item = 'goiaba'; assert.equal(I.usarAutomatico(u, k, 3), null); // o escolhido acabou: não gasta outro
  u.auto.vida.item = 'moqueca'; u.auto.sp = { ligado: true, porcento: 30, item: null }; assert.deepEqual([I.usarAutomatico(u, k, 4), I.usarAutomatico(u, k, 5)], ['moqueca', 'caju'].map((x, i) => (i ? 'rapadura' : x)));

  // Loja e bancada
  const b = novo(); assert.equal(I.comprar(b, 'caju').texto, 'Faltam 6 patacas'); b.patacas = 1500;
  assert.ok(I.comprar(b, 'frasco-de-vida-pequeno', 3).ok); assert.deepEqual([b.patacas, b.mochila], [1410, { 'frasco-de-vida-pequeno': 3 }]);
  for (const [id, n] of [['moqueca', 1], ['caju', 0], ['caju', -5], ['caju', 1.5], ['aurora-partida', 1], ['constructor', 1]]) assert.equal(I.comprar(b, id, n).ok, false, id);
  assert.ok(I.comprar(b, 'lamina-de-ferro').ok); assert.equal(b.patacas, 210); assert.equal(I.LOJA.filter((id) => ARMAS[id]).length, 12);
  assert.equal(I.vender(b, 'frasco-de-vida-pequeno', 4).ok, false); assert.equal(I.vender(b, 'frasco-de-vida-pequeno', -1).ok, false); assert.ok(I.vender(b, 'frasco-de-vida-pequeno', 3).ok); assert.deepEqual([b.patacas, b.mochila], [234, {}]);
  assert.equal(I.venderArma(b, 1).motivo, 'na-mao'); assert.equal(I.venderArma(b, 2).patacas, 90); assert.equal(I.venderArma(b, 2).ok, false);
  b.mochila = { 'papo-aceso': 25, resina: 2 }; assert.equal(I.vezesQueDa(b, 'lamparina-de-vaga-lume'), 2); assert.equal(I.fabricar(b, 'lamparina-de-vaga-lume', 3).motivo, 'material');
  assert.ok(I.fabricar(b, 'lamparina-de-vaga-lume', 2).ok); assert.deepEqual(b.mochila, { 'papo-aceso': 5, 'lamparina-de-vaga-lume': 2 }); assert.equal(I.fabricar(b, 'x').ok, false); assert.equal(I.fabricar(b, 'mel-de-jatai', 0).ok, false);

  // Salvar: ida e volta, save da versão 1 e lixo
  b.auto.vida = { ligado: true, porcento: 70, item: 'caju' }; const cx = caixa(); await J.salvar(b, cx); assert.deepEqual((await J.abrir(cx)).jogador, b);
  const { mochila, patacas, auto, ...v1 } = b, abre = async (d) => (await J.abrir(caixa({ [CH]: JSON.stringify(d) }))).jogador;
  assert.deepEqual(await abre({ ...v1, versao: 1 }), { ...b, mochila: {}, patacas: 0, auto: novo().auto });
  const sujo = await abre({ ...b, mochila: { caju: 2, goiaba: -1, rapadura: 1.5, '<b>': 3, 'item-futuro': 4 }, patacas: -9, auto: { vida: { ligado: 'sim', porcento: 900, item: 3 } } });
  assert.deepEqual([sujo.mochila, sujo.patacas, sujo.auto], [{ caju: 2, 'item-futuro': 4 }, 0, novo().auto]);
}

// ---- Quedas ----
{
  const l = L.criarLutador({ ...J.fichaDoJogador(pronto('ventaneiro', 30)), queda: 1 }), sorte = semente(3), N = 40000;
  for (const [id, e] of Object.entries(ESPECIES)) {
    assert.ok(QUEDAS[id], id); assert.equal(Object.values(I.PRECOS).length > 0 && QUEDAS[id].itens.every(([i]) => I.PRECOS[i]), true, id);
    const chance = QUEDAS[id].itens[0][1]; assert.ok(e.chefe ? chance === 1 : chance >= 0.3 && chance <= 0.4, id);
    const conta = {}; for (let i = 0; i < N; i++) for (const q of sortearQuedas(e, l, sorte)) { const k = q.tipo === 'item' ? q.id : `${q.tipo}:${q.id}`; conta[k] = (conta[k] ?? 0) + 1 / N; if (q.mais) assert.ok(q.mais >= 7 && q.mais <= 9); }
    for (const [i, c] of QUEDAS[id].itens) assert.ok(Math.abs(conta[i] - c) < 0.015, `${id} ${i}`);
    assert.ok(Math.abs((conta['pedra:esmeralda'] ?? 0) - ({ mapinguari: 0.15, 'carrega-piramide': 0.35, 'boiuna-de-gelo': 1.4 }[id] ?? 0)) < 0.02, `${id} ${conta['pedra:esmeralda']}`);
    assert.ok(Math.abs(conta['pedra:bless'] - 0.01) < 0.004, id); assert.equal(!!conta['pedra:soul'], e.nivel >= 30, id);
    if (id === 'mapinguari') assert.ok(Math.abs(conta['arma:asa-de-gaviao'] - 0.25) < 0.02 && conta['arma:arco-de-caca'] > 0.7);
    if (e.chefe) assert.equal(e.voltaEm, 1200);
  }
  const materiais = Object.values(QUEDAS).filter((q) => q.regiao === 1).map((q) => q.itens[0][0]); assert.equal(new Set(materiais).size, 13); // cada espécie, o seu
  assert.equal(new Set(Object.values(QUEDAS).filter((q) => q.regiao === 2).map((q) => q.itens[0][0])).size, 12);
  const casca = (luta) => { let n = 0; for (let i = 0; i < N; i++) n += sortearQuedas(ESPECIES['tatu-bolota'], luta, sorte).some((q) => q.id === 'casca-de-tatu') / N; return n; };
  l.estados.lamparina = { ate: 9, valor: 0.2 }; assert.ok(Math.abs(casca(l) - 0.48) < 0.015); l.relogio = 9; assert.ok(Math.abs(casca(l) - 0.4) < 0.015);
}

// ---- Rank ----
{
  assert.deepEqual([1, 2, 3, 4, 5].map((d) => armaDe('arco', d).rank), RANKS);
  for (const t of ['espada', 'cajado', 'pistola', 'arco', 'soqueira', 'adaga']) for (let d = 2; d <= 5; d++) assert.ok(armaDe(t, d).ataque >= 2 * armaDe(t, d - 1).ataque && armaDe(t, d).nivel > armaDe(t, d - 1).nivel);
  assert.deepEqual([forcaDaArma(55, 'voz-do-vento'), forcaDaArma(55, 'arco-do-cipo').potencia, forcaDaArma(99, 'arco-de-bambu').potencia, forcaDaArma(55, 'voz-do-vento', 'espada').potencia], [{ rank: 'S', ideal: 'S', potencia: 1 }, 0.8, 0.45, 0.45]);
  const dano = (nivel, degrau, classe = 'montante', tipo = 'espada') => { const q = pronto(classe, nivel); J.equipar(q, J.ganharArma(q, armaDe(tipo, degrau).id, 0).n); const l = L.criarLutador(J.fichaDoJogador(q)), m = L.criarLutador({ ...P.fichaDeMonstro(nivel), vidaMax: 1e9 }); return L.usarSkill(l, 'corte-partido', [m], 0, meio).golpes[0].dano; };
  for (const [n, d, max] of [[20, 2, 0.8], [30, 3, 0.8], [55, 5, 0.7], [99, 5, 0.75]]) assert.ok(dano(n, d - 1) / dano(n, d) <= max, `nível ${n}: arma um rank abaixo ainda dá ${(dano(n, d - 1) / dano(n, d)).toFixed(2)}`);
  console.log('\nSkill com a arma do rank abaixo, em parte do dano: ' + [20, 30, 42, 55, 99].map((n) => { const d = n >= 55 ? 5 : n >= 42 ? 4 : n >= 30 ? 3 : 2; return `${n}: ${(dano(n, d - 1) / dano(n, d) * 100).toFixed(0)}%`; }).join(', '));
}

// ---- Flechas ----
{
  const q = ate(novo(), 30); J.escolherClasse(q, 'ventaneiro'); J.equipar(q, J.ganharArma(q, 'asa-de-gaviao').n);
  assert.equal(q.mochila['flecha-de-bambu'], 500);
  q.mochila = { 'flecha-de-bambu': 3, 'flecha-do-futuro': 1, 'flecha-de-pena-rubra': 1, 'flecha-de-trovoada': 9 };
  const l = L.criarLutador(J.fichaDoJogador(q)), tiro = (t) => { l.livre = 0; l.recargas = {}; const m = L.criarLutador({ ...P.fichaDeMonstro(30), vidaMax: 1e9, esquiva: 0 }); return L.atacar(l, m, t, () => 0.5).dano; };
  const b = tiro(0); assert.equal(q.mochila['flecha-de-pena-rubra'], undefined); // a do nível primeiro; a S ele ainda não usa
  const ruim = tiro(1); assert.equal(q.mochila['flecha-de-bambu'], 2); assert.ok(Math.abs(ruim / b - 0.82) < 0.01);
  L.usarSkill(l, 'brado-de-guerra', [], 2, meio); l.livre = 0; L.usarSkill(l, 'flechada-dupla', [L.criarLutador(P.fichaDeMonstro(30))], 2, meio); assert.equal(q.mochila['flecha-de-bambu'], 1); // uma por skill
  tiro(3); const sem = tiro(4); assert.equal(flechaEmUso(q.mochila, 30).id, null); assert.ok(sem > 0 && Math.abs(sem / b - 0.6) < 0.01); assert.equal(q.mochila['flecha-de-trovoada'], 9);
  I.guardar(q, 'flecha-de-ferro'); assert.equal(q.mochila['flecha-de-ferro'], 15);
  q.patacas = 10; assert.ok(I.comprar(q, 'flecha-de-bambu').ok); assert.deepEqual([q.patacas, q.mochila['flecha-de-bambu']], [0, 100]); assert.equal(I.vender(q, 'flecha-de-bambu').motivo, 'nao-compra');
  const sorte = semente(5); let flechas = 0; for (let i = 0; i < 4000; i++) for (const d of sortearQuedas(ESPECIES['tatu-bolota'], l, sorte)) if (d.id === 'flecha-de-bambu') flechas += d.n;
  assert.ok(flechas / 4000 > 2.5 && flechas / 4000 < 3.5);
  // Quem já era Arqueiro ganha o maço; os outros não
  const { bichinhos, bichinho, admin, ...v3 } = { ...q, versao: 3, mochila: {} }, abre = async (d) => (await J.abrir(caixa({ [CH]: JSON.stringify(d) }))).jogador;
  assert.deepEqual((await abre(v3)).mochila, { 'flecha-de-bambu': 500 }); assert.deepEqual((await abre({ ...v3, classe: 'vulto' })).mochila, {});
}

// ---- Corpo, casas e bichinhos ----
{
  const q = ate(novo(), 20); J.escolherClasse(q, 'tempestario');
  let e = M.equipamento(q); assert.deepEqual([e.maoDireita.id, e.maoEsquerda.segunda, e.cabeca, e.armadura, e.calca, e.bota, e.asa, e.bichinho], ['galho-torto', true, null, null, null, null, null, null]);
  assert.equal(M.equipamento(novo()).maoEsquerda, null); assert.deepEqual(['cajado', 'arco', 'espada', 'pistola', 'adaga', 'soqueira'].map(duasMaos), [true, true, false, false, false, false]);
  J.ganharArma(q, 'espada-de-treino'); J.ganharArma(q, 'galho-torto', 3); I.guardar(q, 'caju', 5);
  assert.deepEqual(M.casas(q).map((c) => [c.id, c.mais, c.n]), [['espada-de-treino', 0, 2], ['galho-torto', 3, 1], ['caju', 0, 5]]);
  assert.equal(B.ativarBichinho(q, 'coruja-lume').motivo, 'sem-bichinho'); assert.ok(B.ganharBichinho(q, 'coruja-lume').ok); assert.ok(B.ganharBichinho(q, 'gato-fumaca').ok); assert.equal(B.ativarBichinho(q, 'gato-fumaca').motivo, 'classe'); assert.ok(B.ativarBichinho(q, 'coruja-lume').ok);
  assert.equal(B.subirBichinho(q, 'coruja-lume').motivo, 'sem-pedra'); q.pedras.esmeralda = 20; for (let i = 0; i < 15; i++) assert.ok(B.subirBichinho(q, 'coruja-lume').ok); assert.equal(B.subirBichinho(q, 'coruja-lume').motivo, 'maximo'); assert.equal(q.pedras.esmeralda, 5);
  assert.deepEqual([B.bichinhosDoJogador(q)[0].forma, M.equipamento(q).bichinho], [2, { id: 'coruja-lume', mais: 15 }]);
  const cx = caixa(); await J.salvar(q, cx); assert.deepEqual((await J.abrir(cx)).jogador, q);

  // Cada efeito, no +15
  assert.deepEqual(Object.keys(BICHINHOS).map((id) => +valorDoBichinho(id, 0).toFixed(2)), [0.06, 0.02, 0.6, 0.15, 0.01, 2]);
  const com = (classe, id) => { const g = pronto(classe, 70); g.bichinhos[id] = 15; assert.ok(B.ativarBichinho(g, id).ok); return L.criarLutador(J.fichaDoJogador(g)); };
  const saco = (n = 70, mais) => L.criarLutador({ ...P.fichaDeMonstro(n), vidaMax: 1e9, esquiva: 0, ...mais }), bate = (l, m, t, sorte = () => 0.5) => { l.livre = 0; return L.atacar(l, m, t, sorte); };
  let l = com('montante', 'galo-de-guerra'), m = saco(); const d1 = bate(l, m, 0).dano; assert.ok(Math.abs(bate(l, m, 1).dano / d1 - 1.25) < 0.01); assert.ok(Math.abs(bate(l, m, 9).dano - d1) <= 1); bate(l, m, 30); assert.ok(L.valorDoEstado(l, 'canto', 31));
  l = com('tempestario', 'coruja-lume'); l.mana = 0; bate(l, saco(70, { vidaMax: 1 }), 0); assert.ok(Math.abs(l.mana - l.ficha.manaMax * 0.08) < 1e-9);
  l = com('bacamarteiro', 'mico-polvora'); m = saco(); let g = bate(l, m, 0); assert.ok(Math.abs(g.bomba / (g.dano - g.bomba) - 2.2 / 0.75) < 0.05); assert.equal(1e9 - m.vida, g.dano); assert.equal(bate(l, m, 1).bomba, undefined); assert.ok(bate(l, m, 8).bomba);
  l.recargas = {}; l.livre = 0; assert.ok(L.usarSkill(l, 'tiro-certeiro', [m], 20, meio).golpes.at(-1).bichinho);
  l = com('ventaneiro', 'falcao-do-vento'); m = saco(); bate(l, m, 0, () => 0.46); assert.equal(m.estados.lentidao, undefined); bate(l, m, 1, () => 0.44); assert.equal(L.ritmoDeAndar(m, 2), 0.7);
  l = com('ferrabras', 'besouro-tambor'); m = saco(); const r0 = L.ritmoDeAtaque(l, 0); for (let t = 0; t < 8; t++) bate(l, m, t); assert.ok(Math.abs(L.ritmoDeAtaque(l, 7) - r0 - 0.25) < 1e-9); assert.equal(L.ritmoDeAtaque(l, 11), r0);
  l = com('vulto', 'gato-fumaca'); m = saco(); l.vida = l.ficha.vidaMax * 0.26; L.golpear(m, l, 1, 0, meio); assert.ok(L.valorDoEstado(l, 'invisivel', 4.9)); bate(l, m, 1); assert.ok(L.valorDoEstado(l, 'invisivel', 4.9)); assert.equal(L.valorDoEstado(l, 'invisivel', 5.1), 0); L.golpear(m, l, 1, 60, meio); assert.equal(L.valorDoEstado(l, 'invisivel', 61), 0);
}

// ---- Administrador ----
{
  const a = Adm.criarAdministrador({ nome: 'Dono', sexo: 'm', cabelo: 'curto', cor: 'castanho' });
  assert.deepEqual([a.nivel, a.classe, a.admin, a.itens.length, a.itens.every((i) => i.mais === 15), J.armaNaMao(a).id, Object.keys(a.bichinhos).length, Object.values(a.bichinhos).every((n) => n === 15), a.pedras.esmeralda > 0, a.patacas > 0], [99, 'peregrino', true, 30, true, 'aurora-partida', 6, true, true, true]);
  assert.deepEqual(Object.keys(a.mochila).sort(), Object.keys(I.PRECOS).sort()); assert.equal(a.atributos.forca, 99); assert.ok(J.pontosLivres(a) >= 0 && J.pontosLivres(a) < 12);
  const cx = caixa(); await J.salvar(a, cx); assert.deepEqual((await J.abrir(cx)).jogador, a);
  assert.equal(Adm.trocarClasseLivre(novo(), 'vulto').motivo, 'nao-pode'); assert.equal(Adm.trocarClasseLivre(a, 'x').motivo, 'desconhecida');
  for (const c of [...SEIS, 'peregrino', 'tempestario']) {
    assert.ok(Adm.trocarClasseLivre(a, c).ok);
    assert.deepEqual([a.classe, J.skillsAbertas(a).length, J.skillsAbertas(a).every((s) => J.nivelDaSkill(a, s.id) === 10), J.pontosDeSkillLivres(a), J.armaNaMao(a).mais, ARMAS[J.armaNaMao(a).id].tipo], [c, c === 'peregrino' ? 0 : 9, true, 0, 15, CLASSES[c].tipo]);
    assert.equal(a.bichinho && BICHINHOS[a.bichinho].classe, c === 'peregrino' ? null : c);
    await J.salvar(a, cx); assert.deepEqual((await J.abrir(cx)).jogador, a);
  }
  assert.equal(a.atributos.inteligencia, 99); assert.ok(B.ativarBichinho(a, 'galo-de-guerra').ok);
}

if (process.argv.includes('--tabela')) {
  console.log('\nNível  XP p/ subir  Total de XP  Pontos  Peregrino: vida  mana  ataque  defesa');
  let total = 0;
  for (let n = 1; n <= 99; n++) {
    const p = pronto('peregrino', n), f = J.fichaDoJogador(p);
    console.log([n, n < 99 ? P.xpParaSubir(n) : '-', total, P.pontosTotais(n), f.vidaMax, f.manaMax, f.ataque, f.defesa].map((v) => String(v).padStart(9)).join(''));
    if (n < 99) total += P.xpParaSubir(n);
  }
}
console.log('\nTudo certo.');
