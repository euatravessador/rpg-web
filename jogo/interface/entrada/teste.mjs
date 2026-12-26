// node jogo/interface/entrada/teste.mjs
import assert from 'node:assert/strict';
import { EXIGENCIAS, problemaNaSenha, problemaNoEmail, problemaNoLogin, problemaNoNome } from './regras.js';
import { criarServicoLocal } from './servico-local.js';
import { abrir, criarJogador, ganharXp, salvar } from '../../regras/jogador.js';

for (const [s, certo] of [['Campo777', true], ['campo777', false], ['Campo77', false], ['Campo77777777', false], ['A1234567', false], ['Campooooo', false], ['Ébano123', true]]) assert.equal(problemaNaSenha(s, s) === '', certo, s);
assert.match(problemaNaSenha('Campo777', 'Campo778'), /iguais/); assert.equal(EXIGENCIAS.at(-1)[1]('', ''), false);
assert.ok(!problemaNoLogin('luis.7') && problemaNoLogin('oi') && problemaNoLogin('com espaço')); assert.ok(!problemaNoEmail('a@b.co') && problemaNoEmail('a@b') && problemaNoEmail(''));
for (const [n, certo] of [['Zé', false], ['Ana', true], [' Tomé ', true], ['Maximilianosss', true], ['Maximilianossss', false], ['Rei1', false], ['Dom João', false], ['', false]]) assert.equal(problemaNoNome(n) === '', certo, n);
assert.match(problemaNoNome('JOÃO', [{ nome: 'João' }]), /já tem/);

function aparelho(inicio = {}) { return Object.create({ getItem(k) { return Object.hasOwn(this, k) ? this[k] : null; }, setItem(k, v) { this[k] = String(v); }, removeItem(k) { delete this[k]; } }, Object.getOwnPropertyDescriptors(inicio)); }
const guarda = aparelho(), s = criarServicoLocal(guarda), novo = (nome) => s.criarPersonagem({ nome, sexo: 'f', cabelo: 'trança', cor: 'ruivo' });
assert.deepEqual(await s.personagens(), []);
const ana = await novo('Ana'); assert.equal(ana.nivel, 1); assert.equal(ana.classe, 'peregrino');
await assert.rejects(novo('ana'), { codigo: 'nome-usado' }); await assert.rejects(novo('X1'), { codigo: 'nome' });
const outra = await novo('Bia'), j = criarJogador(ana); ganharXp(j, 5000); await salvar(j, s.deposito(ana.id));
assert.ok(j.nivel > 1); assert.deepEqual((await s.personagens()).map((p) => p.nivel), [j.nivel, 1]); assert.equal((await abrir(s.deposito(ana.id))).jogador.nome, 'Ana'); assert.equal((await abrir(s.deposito(outra.id))).motivo, 'vazio');
for (const n of ['Caio', 'Dora', 'Enzo', 'Flor']) await novo(n); await assert.rejects(novo('Gil'), { codigo: 'cheio' });
await s.apagarPersonagem(ana.id); assert.equal((await s.personagens()).length, 5); assert.ok(!Object.keys(guarda).some((k) => k.includes(ana.id)));
await assert.rejects(s.entrar('luis', 'Segredo123'), { codigo: 'sem-conta' }); await assert.rejects(s.criarConta({ login: 'luis', email: 'a@b.co', senha: 'Segredo123' }), { codigo: 'sem-conta' }); assert.ok(!JSON.stringify(guarda).includes('Segredo'));

const antes = criarJogador({ nome: 'Aventureiro' }); antes.patacas = 77; const velho = criarServicoLocal(aparelho({ 'rpg-web.jogador': JSON.stringify(antes) }));
const [p] = await velho.personagens(); assert.equal(p.nome, 'Aventureiro'); assert.equal((await abrir(velho.deposito(p.id))).jogador.patacas, 77);
await velho.apagarPersonagem(p.id); assert.deepEqual(await velho.personagens(), []); // apagado não volta
const ruim = aparelho({ 'rpg-web.personagens': '{x' }); assert.deepEqual(await criarServicoLocal(ruim).personagens(), []); assert.equal(ruim['rpg-web.personagens.estragado'], '{x');
console.log('entrada: tudo certo');
