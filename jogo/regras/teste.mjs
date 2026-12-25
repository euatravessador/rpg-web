// node jogo/regras/teste.mjs  (acrescente --tabela para ver os 99 níveis)
import assert from 'node:assert/strict';
import { ARMAS, CLASSES, SKILLS, armaDe } from './classes.js';
import * as P from './progresso.js';
import * as L from './luta.js';
import * as J from './jogador.js';
import * as A from './aprimorar.js';

const semente = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
const meio = () => 0.5;
const novo = () => J.criarJogador({ nome: ' Zé ', cabelo: 'curto', cor: 'castanho' });
const ate = (j, nivel) => { while (j.nivel < nivel) J.ganharXp(j, P.xpParaSubir(j.nivel) - j.xp); return j; };

// Gasta os pontos sempre no atributo mais atrasado em relação ao peso.
function distribuir(j, pesos) {
  for (;;) {
    const a = Object.keys(pesos).sort((x, y) => j.atributos[x] / pesos[x] - j.atributos[y] / pesos[y]).find((x) => J.gastarPonto(j, x).ok);
    if (!a) return j;
  }
}
const PESOS = {
  peregrino: { forca: 3, agilidade: 2, vitalidade: 1.5, destreza: 1 },
  montante: { forca: 3, agilidade: 1.5, vitalidade: 2, destreza: 1 },
  tempestario: { inteligencia: 3, destreza: 2, vitalidade: 1.5, agilidade: 1 },
  bacamarteiro: { destreza: 3, agilidade: 2, vitalidade: 1.5, sorte: 1 },
  ventaneiro: { destreza: 3, agilidade: 2, vitalidade: 1.5, forca: 1 },
  ferrabras: { forca: 3, agilidade: 2, vitalidade: 1.5, destreza: 1 },
  vulto: { forca: 3, agilidade: 2, vitalidade: 1, sorte: 1, destreza: 1 },
};

// Uma luta a partir do instante t0. Um monstro começa a 8 quadradinhos e se aproxima; quatro já começam em volta.
// O jogador liga vantagens e enfraquecimentos assim que pode e depois usa a skill mais forte que alcança.
const ENFRAQUECE = ['abre', 'marca'];
const ordem = (s) => (s.alvo === 'si' || s.estados?.some((e) => ENFRAQUECE.includes(e.id)) ? 100 : s.dano * s.golpes);
function lutar(eu, skills, t0, vezesVida, sorte, quantos = 1) {
  const fm = P.fichaDeMonstro(eu.ficha.nivel), passo = 0.05, aqui = { x: 0, z: 0 };
  const ms = Array.from({ length: quantos }, (_, i) => ({ ...L.criarLutador({ ...fm, vidaMax: Math.round(fm.vidaMax * vezesVida) }, t0), longe: quantos > 1 ? 1.2 : 8, rumo: i * Math.PI / 2 }));
  let perdida = 0, t = t0;
  for (; ms.some((m) => m.vida > 0) && t < t0 + 300; t += passo) {
    L.passar(eu, t);
    for (const m of ms) {
      L.passar(m, t);
      if (m.longe > eu.ficha.alcance) m.longe -= 4 * passo * L.ritmoDeAndar(eu, t);
      if (m.longe > m.ficha.alcance) m.longe -= 2.5 * passo * L.ritmoDeAndar(m, t);
      m.x = Math.sin(m.rumo) * m.longe; m.z = Math.cos(m.rumo) * m.longe;
    }
    const vivos = ms.filter((m) => m.vida > 0), m = vivos[0];
    if (!m) break;
    if (L.podeAgir(eu, t)) {
      const alvos = (s) => L.alvosDaSkill(s.id, aqui, vivos, m);
      const s = skills.find((s) => {
        if (s.id === 'cortina-de-fumaca' || !L.podeUsar(eu, s.id, t).ok) return false;
        if (s.cura || s.id === 'redoma-dourada') return eu.vida < eu.ficha.vidaMax * 0.6;
        if (s.estados?.[0].id === 'preso' && m.longe < 2) return false; // prender só ajuda quem está longe
        return s.alvo === 'si' ? m.longe <= eu.ficha.alcance + 2 : alvos(s).length > 0;
      });
      if (s) { const r = L.usarSkill(eu, s.id, alvos(s), t, sorte); assert.ok(r.ok); perdida -= r.cura; } // vida perdida já descontada a cura
      else if (m.longe <= eu.ficha.alcance) L.atacar(eu, m, t, sorte);
    }
    for (const m of vivos) if (m.longe <= m.ficha.alcance) perdida += L.atacar(m, eu, t, sorte)?.dano ?? 0;
    if (eu.vida <= 0) eu.vida = eu.ficha.vidaMax; // cai e levanta: a luta vai até o fim para `perdida` contar tudo
  }
  return { segundos: t - t0, perdida: perdida / eu.ficha.vidaMax * 100, fim: t };
}
// Lutas em sequência com a mesma pessoa, para a recarga longa pesar como pesa no jogo.
function media(j, vezesVida, n = 2000, { pausa = vezesVida > 1 ? 60 : 8, quantos = 1 } = {}) {
  const sorte = semente(7), soma = { segundos: 0, perdida: 0 }, eu = L.criarLutador(J.fichaDoJogador(j));
  const skills = J.skillsAbertas(j).sort((a, b) => ordem(b) - ordem(a));
  for (let i = 0, t = 0; i < n; i++) { const r = lutar(eu, skills, t, vezesVida, sorte, quantos); soma.segundos += r.segundos / n; soma.perdida += r.perdida / n; t = r.fim + pausa; }
  return soma;
}

// ---- Dados ----
assert.equal(Object.keys(CLASSES).length, 7);
assert.equal(Object.keys(SKILLS).length, 48);
for (const c of Object.keys(CLASSES).slice(1)) assert.equal(Object.values(SKILLS).filter((s) => s.classe === c).length, 8, c);
assert.equal(Object.keys(ARMAS).length, 30);
for (const id of ['lamina-de-ferro', 'corta-nevoa', 'cajado-da-mare', 'canela-seca', 'voz-do-vento', 'garra-de-onca', 'mao-de-trovoada', 'beijo-de-cobra']) assert.ok(ARMAS[id], id);
assert.deepEqual([ARMAS['espada-de-treino'].nivel, ARMAS['galho-torto'].nivel, ARMAS['aurora-partida'].ataque], [1, 20, 125]);

// ---- Pontos e XP ----
assert.equal(P.pontosTotais(1), 48);
assert.equal(P.pontosTotais(99) - 48, 1225);
assert.equal(P.pontosGastos({ forca: 99, agilidade: 1, vitalidade: 1, inteligencia: 1, destreza: 1, sorte: 1 }), 628);
for (let n = 2; n < 99; n++) assert.ok(P.xpParaSubir(n) > P.xpParaSubir(n - 1));

let j = novo();
assert.equal(j.nome, 'Zé');
assert.deepEqual(J.ganharXp(j, NaN), { subiu: 0, pontos: 0, skills: [] });
assert.equal(J.ganharXp(j, -5).subiu, 0);
const pulo = J.ganharXp(j, P.xpParaSubir(1) + P.xpParaSubir(2) + P.xpParaSubir(3) + 2);
assert.deepEqual([pulo.subiu, pulo.pontos, j.nivel, j.xp], [3, 9, 4, 2]);
J.ganharXp(j, 1e12);
assert.deepEqual([j.nivel, j.xp], [99, 0]);
J.ganharXp(j, 50); assert.equal(j.xp, 0);

// ---- Do 1 ao 20, com o tempo de luta medido, 8 s para achar o próximo monstro e descanso até encher a vida ----
j = novo();
let tempo = 0, mortes = 0;
for (let n = 1; n < 20; n++) {
  distribuir(j, PESOS.peregrino);
  const r = media(j, 1, 60), quantos = P.xpParaSubir(n) / P.xpDoMonstro(n);
  if (process.env.V) console.log(n, r.segundos.toFixed(1), r.perdida.toFixed(0));
  tempo += quantos * (r.segundos + Math.max(8, 5 + r.perdida / 5)); if (r.perdida > 90) mortes++;
  assert.equal(J.escolherClasse(j, 'montante').motivo, 'nivel');
  ate(j, n + 1);
}
console.log(`Do nível 1 ao 20: ${(tempo / 60).toFixed(0)} minutos`);
assert.ok(tempo >= 40 * 60 && tempo <= 60 * 60); assert.equal(mortes, 0);

// ---- Troca de classe e arma ----
assert.equal(J.skillsAbertas(j).length, 0);
assert.equal(J.escolherClasse(j, 'nada').ok, false);
assert.equal(J.escolherClasse(j, 'toString').ok, false);
assert.equal(J.escolherClasse(j, 'peregrino').ok, false);
assert.ok(J.escolherClasse(j, 'tempestario').ok);
assert.equal(J.escolherClasse(j, 'vulto').motivo, 'ja-escolheu');
assert.equal(J.armaNaMao(j).id, 'galho-torto');
assert.deepEqual(J.skillsAbertas(j).map((s) => s.id), ['brasa-viva', 'folego-novo']);
assert.equal(J.equipar(j, 1).motivo, 'classe');
assert.equal(J.equipar(j, J.ganharArma(j, 'cajado-da-mare').n).motivo, 'nivel');
assert.equal(J.equipar(j, 999).motivo, 'item');
const antes = J.fichaDoJogador(j), galho = j.arma;
J.equipar(j, J.ganharArma(j, 'bastao-de-ambar', 15).n);
assert.equal(J.fichaDoJogador(j).ataque - antes.ataque, Math.round(28 * 1.75) - 12);
J.equipar(j, galho); assert.deepEqual(J.fichaDoJogador(j), antes);
const mt = ate(novo(), 20); J.escolherClasse(mt, 'montante');
assert.deepEqual([mt.itens.length, mt.arma], [1, 1]); // já tinha a espada
assert.deepEqual(J.ganharXp(mt, [20, 21, 22, 23, 24].reduce((s, n) => s + P.xpParaSubir(n), 0)).skills.map((s) => s.id), ['giro-de-lamina']);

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
const pronto = (classe, nivel) => {
  const p = ate(novo(), nivel); J.escolherClasse(p, classe);
  J.equipar(p, J.ganharArma(p, armaDe(CLASSES[classe].tipo, nivel >= 42 ? 4 : nivel >= 30 ? 3 : 2).id).n);
  return distribuir(p, PESOS[classe]);
};
const de = (classe) => L.criarLutador(J.fichaDoJogador(pronto(classe, 45)));
const seguro = () => 0.5, critica = () => 0;
a = de('ferrabras'); b = saco(45);
assert.equal(L.usarSkill(a, 'mil-murros', [b], 0, seguro).golpes.length, 10);
assert.ok(L.golpear(a, saco(45), 1, 0, critica).critico);
assert.ok(L.golpear(a, saco(45), 1, 0, () => 0.999).errou);
b = saco(45); L.usarSkill(a, 'gancho', [b], 5, seguro);
assert.deepEqual([L.podeAgir(b, 5.5), L.podeAgir(b, 6)], [false, true]);
const golpe = L.golpear(b, a, 1, 7, seguro).dano; L.usarSkill(a, 'casca-grossa', [], 7, seguro);
assert.ok(Math.abs(L.golpear(b, a, 1, 7.1, seguro).dano / golpe - 0.7) < 0.03);
a = de('vulto'); b = saco(45); L.usarSkill(a, 'lamina-de-veneno', [b], 0.1, seguro);
let doses = []; for (let t = 0.1; t < 10; t += 0.1) doses.push(...L.passar(b, t));
assert.deepEqual([doses.length, doses[0]], [6, Math.round(a.ficha.ataque * 0.2)]);
b.vida = 1000; L.passar(b, 20); assert.equal(b.vida > 1000, true); // descansa fora da luta
b.vida = 0; L.passar(b, 30); assert.equal(b.vida, 0);
L.usarSkill(a, 'cortina-de-fumaca', [], 1.2, seguro); assert.ok(L.valorDoEstado(a, 'invisivel', 2));
L.atacar(a, saco(), 3, seguro); assert.equal(L.valorDoEstado(a, 'invisivel', 3), 0);
a = de('tempestario'); b = saco(45); L.usarSkill(a, 'redoma-dourada', [], 0, seguro);
assert.ok(L.golpear(b, a, 1, 1, seguro).segurou > 0); assert.equal(a.vida, a.ficha.vidaMax);
L.golpear(b, a, 50, 2, seguro); assert.ok(a.vida < a.ficha.vidaMax && !a.estados.redoma);
a.vida = 1; const cura = L.usarSkill(a, 'folego-novo', [], 3, seguro).cura; assert.equal(cura, Math.round(a.ficha.vidaMax / 4));
L.usarSkill(a, 'coroa-de-gelo', [b], 6, seguro); assert.deepEqual([L.ritmoDeAtaque(b, 7), L.ritmoDeAndar(b, 7), L.ritmoDeAndar(b, 9.1)], [0.5, 0.5, 1]);
a = de('ventaneiro'); L.usarSkill(a, 'passo-de-brisa', [], 0, seguro); assert.deepEqual([L.ritmoDeAtaque(a, 1), L.ritmoDeAndar(a, 1)], [1.25, 1.25]);
a = de('montante'); b = saco(45); const d1 = L.golpear(a, b, 1, 0, seguro).dano; L.usarSkill(a, 'brado-de-guerra', [], 0, seguro);
assert.ok(Math.abs(L.golpear(a, b, 1, 1, seguro).dano / d1 - 1.2) < 0.02);
a.vida = 100; L.trocarFicha(a, { ...a.ficha, vidaMax: 9999 }); assert.equal(a.vida, 100);

// ---- Vantagens e enfraquecimentos ----
const usa = (classe, id, alvo, agora = 0) => { const l = de(classe); assert.ok(L.usarSkill(l, id, alvo ? [alvo] : [], agora, seguro).ok, id); return l; };
const bate = (x, y, t = 1) => L.golpear(x, y, 1, t, seguro).dano;
const esperado = (l, def) => l.ficha.ataque * 100 / (100 + def), quase = (x, y) => assert.ok(Math.abs(x - y) <= 1, `${x} ${y}`);
a = usa('montante', 'muralha'); quase(bate(saco(45), a), esperado(saco(45), a.ficha.defesa * 2)); quase(bate(saco(45), a, 12), esperado(saco(45), a.ficha.defesa));
b = saco(45); a = usa('montante', 'quebra-guarda', b); quase(bate(a, b), esperado(a, 45 * 0.7)); quase(bate(a, b, 8), esperado(a, 45));
b = saco(45); a = usa('vulto', 'marca-da-sombra', b); assert.equal(b.vida, 1e6); quase(bate(a, b), esperado(a, 45) * 1.25);
b.estados.veneno = { ate: 6, valor: 100, proximo: 1 }; assert.deepEqual(L.passar(b, 1), [125]);
a = usa('vulto', 'ligeireza'); assert.deepEqual([L.ritmoDeAtaque(a, 1), L.ritmoDeAndar(a, 1), L.ritmoDeAtaque(a, 15)], [1.6, 1.3, 1]);
a = usa('ferrabras', 'sangue-quente'); assert.deepEqual([L.ritmoDeAtaque(a, 1), L.ritmoDeAndar(a, 1)], [1.5, 1]);
a = usa('bacamarteiro', 'mira-firme'); const quaseCritico = () => (a.ficha.critico + 29) / 100;
assert.deepEqual([L.golpear(a, saco(45), 1, 1, quaseCritico).critico, L.golpear(a, saco(45), 1, 15, quaseCritico).critico], [true, false]);
a = usa('ventaneiro', 'manto-de-folhas'); const c0 = L.chanceDeAcerto(saco(45).ficha, a.ficha) / 100 - 0.01;
assert.deepEqual([L.golpear(saco(45), a, 1, 1, () => c0).errou, L.golpear(saco(45), a, 1, 12, () => c0).errou], [true, false]);
for (const [classe, id, dura] of [['ventaneiro', 'flecha-raiz', 3], ['bacamarteiro', 'bala-de-rede', 3], ['ferrabras', 'rasteira', 2]]) for (const chefe of [false, true]) {
  b = saco(45); b.ficha.chefe = chefe; usa(classe, id, b); const fim = chefe ? dura / 2 : dura;
  assert.deepEqual([L.ritmoDeAndar(b, fim - 0.1), L.ritmoDeAndar(b, fim), L.podeAgir(b, fim - 0.1)], [0, 1, id !== 'rasteira'], id);
}
a = de('montante'); a.estados.preso = { ate: 3, valor: 1 }; assert.equal(L.podeUsar(a, 'investida', 1).motivo, 'preso'); assert.ok(L.podeUsar(a, 'corte-partido', 1).ok);
a = usa('ferrabras', 'sangue-quente'); a.recargas = {}; a.livre = 0; L.usarSkill(a, 'sangue-quente', [], 5, seguro);
assert.deepEqual([L.ritmoDeAtaque(a, 19), L.ritmoDeAtaque(a, 20)], [1.5, 1]); // renova, não soma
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
c = caixa({ [CH]: JSON.stringify({ ...j, versao: 2 }) });
assert.equal((await J.abrir(c)).motivo, 'versao-nova'); assert.equal((await J.salvar(j, c)).motivo, 'versao-nova'); assert.equal(JSON.parse(c.d[CH]).versao, 2);
J.MIGRACOES[0] = ({ level, ...d }) => ({ ...d, nivel: level });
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
const zero = () => 0;
assert.deepEqual([A.sorteioDePedras(1, false, zero), A.sorteioDePedras(29, true, zero), A.sorteioDePedras(30, false, zero), A.sorteioDePedras(99, true, () => 0.999)], [['bless'], ['bless'], ['bless', 'soul', 'esmeralda'], []]);
for (const [chefe, vezes] of [[false, 1], [true, 10]]) for (const [id, cai] of [['bless', 1 / 100], ['soul', vezes / 800], ['esmeralda', vezes / 4400]])
  for (const [n, cabe] of [[cai * 0.999, true], [cai * 1.001, false]]) assert.equal(A.sorteioDePedras(30, chefe, () => n).includes(id), cabe, `${id} ${chefe}`);

assert.deepEqual([A.sorteioDeArma(1, false, 'espada', zero), A.sorteioDeArma(18, false, 'arco', zero), A.sorteioDeArma(30, true, 'adaga', () => 0.99), A.sorteioDeArma(18, false, 'arco', () => 1 / 60)], ['espada-de-treino', 'arco-de-caca', 'espinho-de-mandacaru', null]);

// ---- Equilíbrio: monstro comum e monstro forte (3 vezes a vida) ----
let fora = 0;
for (const nivel of [20, 30, 45]) for (const [nome, vezes] of [['comum', 1], ['forte', 3]]) {
  const linhas = Object.keys(CLASSES).slice(1).map((k) => ({ k, ...media(pronto(k, nivel), vezes) }));
  const m = (campo) => linhas.reduce((s, l) => s + l[campo], 0) / linhas.length, ms = m('segundos'), mp = m('perdida');
  console.log(`\nNível ${nivel}, monstro ${nome} | média ${ms.toFixed(1)} s | vida perdida ${mp.toFixed(0)}%`);
  for (const l of linhas) {
    const ds = l.segundos / ms * 100 - 100, dp = l.perdida / mp * 100 - 100;
    if (Math.abs(ds) > 25 || Math.abs(dp) > 25) fora++;
    console.log(`  ${CLASSES[l.k].nome.padEnd(13)}${l.segundos.toFixed(1).padStart(6)} s ${ds.toFixed(0).padStart(4)}%  ${l.perdida.toFixed(0).padStart(4)}% ${dp.toFixed(0).padStart(5)}%`);
  }
}

for (const nivel of [30, 45]) {
  console.log(`\nNível ${nivel}, 4 monstros comuns em volta (só para informar)`);
  for (const k of Object.keys(CLASSES).slice(1)) { const r = media(pronto(k, nivel), 1, 200, { quantos: 4, pausa: 60 }); console.log(`  ${CLASSES[k].nome.padEnd(13)}${r.segundos.toFixed(1).padStart(6)} s  ${r.perdida.toFixed(0).padStart(4)}%`); }
}

if (process.argv.includes('--tabela')) {
  console.log('\nNível  XP p/ subir  Total de XP  Pontos  Peregrino: vida  mana  ataque  defesa');
  let total = 0;
  for (let n = 1; n <= 99; n++) {
    const p = distribuir(ate(novo(), n), PESOS.peregrino), f = J.fichaDoJogador(p);
    console.log([n, n < 99 ? P.xpParaSubir(n) : '-', total, P.pontosTotais(n), f.vidaMax, f.manaMax, f.ataque, f.defesa].map((v) => String(v).padStart(9)).join(''));
    if (n < 99) total += P.xpParaSubir(n);
  }
}
assert.equal(fora, 0, `${fora} linhas passaram de 25% da média`);
console.log('\nTudo certo.');
