// Gera a folha de um boneco: veste a figura em cada pose, gira nas 8 direções e pinta em pixel art.
import * as THREE from 'three';
import { TODOS } from './trajes.js';
import { Figura, M } from './figura.js';
import { parado, andando } from './poses.js';
import { ACOES, poseDeAcao } from './acoes.js';
import { V } from './malha.js';
import { CORES, PADRAO } from '../corpo/aparencia.js';
import { Q, PES, PX, D, L, pintar, rampa, naFolha, distancia, lerCabelo, paletaDoCabelo } from './pintura.js';

const PARADO = 6, ANDANDO = 8, ALTURA_PX = 97;
// Ciclo da caminhada: unidades do mundo por volta dos 8 quadros e limites de voltas por segundo.
const PASSO = 4, RITMO = [1.1, 1.9];
const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100;

function encaixes(f, giro) {
  const R = new THREE.Matrix4().makeRotationY(giro).scale(V(f.escala, f.escala, f.escala)), w = (v) => v.applyMatrix4(R);
  const seg = (a, d) => { const [x, y] = naFolha(a), [x2, y2] = naFolha(a.clone().addScaledVector(d, 10)); return { x: r1(x), y: r1(y), angulo: r2(Math.atan2(y2 - y, x2 - x)), comprimento: r2(Math.hypot(x2 - x, y2 - y) / 10 / PX) }; };
  const centro = w(V(0, 58, 0).applyMatrix4(f.Mp)), costas = w(V(0, 58, -6.5).applyMatrix4(f.Mp)), topo = w(V(0, 68, -6.5).applyMatrix4(f.Mp));
  const mao = (b) => { const p = w(b.h.clone().addScaledVector(b.d, 2.4)), rumo = w(b.cima.clone()).normalize(); return { e: { ...seg(p, rumo), frente: p.z > centro.z }, p, rumo }; };
  const [m2, m] = f.bracos.map(mao);
  return { pontos: { mao: m.e, mao2: m2.e, costas: { ...seg(costas, topo.sub(costas).normalize()), frente: costas.z > centro.z } }, linhas: { mao: m, mao2: m2 }, atras: costas.z - centro.z };
}
// Quanto da arma está na frente do corpo (positivo) ou escondido por ele (negativo), medido ponto a ponto no desenho.
function naFrente({ p, rumo }, [de, ate], im, folga = 3) { // folga: a arma dentro da mão que a segura conta como na frente
  let soma = 0;
  for (let t = de; t <= ate; t++) { const q = p.clone().addScaledVector(rumo, t), [x, y] = naFolha(q), z = im.fundo[Math.floor(y * D) * L + Math.floor(x * D)]; if (z < 1e8) soma += distancia(q) < z + folga ? 1 : -1; }
  return soma;
}
// Escolhe na frente ou atrás para todos os quadros de uma vez: cada troca custa caro, então a arma só passa de lado quando precisa.
function semPiscar(votos, troca) {
  let c = [0, 0]; const de = [];
  for (const v of votos) { const custo = [Math.max(0, v), Math.max(0, -v)], veio = [c[1] + troca < c[0] ? 1 : 0, c[0] + troca < c[1] ? 0 : 1]; de.push(veio); c = [0, 1].map((k) => (veio[k] === k ? c[k] : c[1 - k] + troca) + custo[k]); }
  let k = c[1] <= c[0] ? 1 : 0; const saida = [];
  for (let i = votos.length - 1; i >= 0; i--) { saida[i] = k === 1; k = de[i][k]; }
  return saida;
}
// Monta a figura na pose e devolve a malha e o que a pintura precisa saber da cabeça em cada direção.
function montar(p, pose, num) {
  const f = new Figura(p, pose, num); f.pescoco(); p.vestir(f); p.barba?.(f); const antes = f.m.partes; p.chapeu?.(f);
  const geo = f.m.geometria(); geo.scale(f.escala, f.escala, f.escala);
  const cabeca = (dir, giro) => {
    const R = new THREE.Matrix4().makeRotationY(giro).scale(V(f.escala, f.escala, f.escala)), c = f.ancora().applyMatrix4(R), [x, y] = naFolha(c);
    const cobre = p.cobre ?? (p.chapeu && f.aba ? 'chapeu' : null), aba = f.aba ? naFolha(f.aba.clone().applyMatrix4(R))[1] * D : 0;
    return { dir, jogador: p.jogador, x: Math.round(x * D), y: Math.round(y * D), z: distancia(c), volume: p.volume, cabelo: p.fios, paleta: p.paleta, cobre, aba, chapeu: (q) => q > antes && !f.panos.has(q), pano: (q) => f.panos.has(q) };
  };
  return { f, geo, cabeca };
}

// Uma folha por movimento de ação: quadros na horizontal, direções na vertical.
function acoes(id, p, num, rampas, dados) {
  const folhas = {};
  for (const [nome, a] of Object.entries(ACOES)) {
    const n = a.quadros.length, cv = document.createElement('canvas'), enc = Array.from({ length: 8 }, () => []), cabs = [], votos = { mao: [], mao2: [], costas: [] }; cv.width = L * n; cv.height = L * 8; const cx = cv.getContext('2d');
    for (let i = 0; i < n; i++) {
      const { f, geo, cabeca } = montar(p, poseDeAcao(a, i), num);
      for (const q of f.pernas) if (q.t.distanceTo(V(0, 5, 0).applyMatrix4(q.F)) > 0.6) console.log(`${nome} quadro ${i}: perna ${q.s > 0 ? 'esquerda' : 'direita'} não alcança o pé`);
      for (let dir = 0; dir < 8; dir++) {
        const giro = -dir * Math.PI / 4, c = cabeca(dir, giro), im = pintar(geo, rampas, giro, c); cx.putImageData(new ImageData(im, L, L), i * L, dir * L);
        const e = encaixes(f, giro); enc[dir].push(e.pontos); (cabs[dir] ??= []).push([c.x, c.y]);
        for (const m of ['mao', 'mao2']) (votos[m][dir] ??= []).push(naFrente(e.linhas[m], a.arma[m], im, a.folga)); (votos.costas[dir] ??= []).push(e.atras);
      }
      geo.dispose();
    }
    for (const m in votos) votos[m].forEach((v, dir) => semPiscar(v, m === 'costas' ? 4 : 1 + 0.2 * (a.arma[m][1] - a.arma[m][0])).forEach((fr, i) => { enc[dir][i][m].frente = fr; }));
    dados.estados[nome] = { folha: `${id}-${nome}`, coluna: 0, quadros: n, fps: a.fps, uma: true, acerto: a.acertos[0], acertos: a.acertos, ...(a.corda && { corda: a.corda }) };
    dados.encaixes[nome] = enc; dados.cabeca[nome] = cabs; folhas[`${id}-${nome}`] = cv.toDataURL('image/png').slice(22);
  }
  return folhas;
}

window.gerar = async (id, rapido) => {
  const p = { ...TODOS.find((x) => x.id === id) };
  if (p.fio) { // cabelo da coleção já pintado na folha; a barba usa a mesma cor
    p.fios = await lerCabelo(p.fio[0]); p.paleta = paletaDoCabelo(p.fio[1]); if (p.mechas) paletaDoCabelo(p.mechas).forEach((c, i) => { if (i === 9) { p.paleta[9] = p.paleta[8].map((v, k) => (v + c[k]) / 2 | 0); } });
    const t = CORES.find((c) => c.id === p.fio[1]).tons; p.cores = { ...p.cores, cabelo: t.slice(0, 8) };
  }
  if (p.jogador) p.volume = await lerCabelo(p.feminino ? PADRAO.f : PADRAO.m);
  const cols = PARADO + ANDANDO, nomes = Object.keys(p.cores), rampas = nomes.map((n) => rampa(p.cores[n], p.jogador || n === 'luz', p.contorno));
  nomes.forEach((n, i) => { if (/cabelo/.test(n)) rampas[i].cabelo = true; }); rampas.pele = nomes.indexOf('pele');
  const num = (n) => { const i = nomes.indexOf(n); if (i < 0) throw new Error(`${id}: cor ${n} não existe`); return i; };
  const cv = document.createElement('canvas'); cv.width = L * cols; cv.height = L * 8; const cx = cv.getContext('2d');
  const enc = { parado: Array.from({ length: 8 }, () => []), andando: Array.from({ length: 8 }, () => []) }, ordem = [], cabs = { parado: [], andando: [] }; let topo = Q, fundo = 0, larg = 0;
  for (const [est, qtd, c0, pose] of [['parado', PARADO, 0, parado], ['andando', ANDANDO, PARADO, andando]]) for (let i = 0; i < qtd; i++) {
    const { f, geo, cabeca } = montar(p, pose(i / qtd), num);
    for (let dir = 0; dir < 8; dir++) {
      const giro = -dir * Math.PI / 4, c = cabeca(dir, giro), im = pintar(geo, rampas, giro, c);
      for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) if (im[(y * L + x) * 4 + 3]) { topo = Math.min(topo, y / D); fundo = Math.max(fundo, y / D); larg = Math.max(larg, Math.abs(x / D - 63.5)); }
      cx.putImageData(new ImageData(im, L, L), (c0 + i) * L, dir * L);
      const e = encaixes(f, giro).pontos; ordem[dir] ??= [e.mao.frente, e.mao2.frente]; [e.mao.frente, e.mao2.frente] = ordem[dir]; enc[est][dir].push(e); (cabs[est][dir] ??= []).push([c.x, c.y]); // fixo por direção, para a arma não piscar
    }
    geo.dispose();
  }
  const dados = { id, nome: p.nome, quadro: Q, densidade: D, pixel: true, pes: { x: Q / 2, y: PES }, alturaPx: ALTURA_PX, colunas: cols, estados: { parado: { coluna: 0, quadros: PARADO, fps: 5 }, andando: { coluna: PARADO, quadros: ANDANDO, passo: PASSO, ritmo: RITMO } }, encaixes: enc, cabeca: cabs };
  let retrato = {};
  if (p.jogador) { const r = document.createElement('canvas'); r.width = L * 8; r.height = L; const x = r.getContext('2d'); for (let d = 0; d < 8; d++) x.drawImage(cv, 0, d * L, L, L, d * L, 0, L, L); retrato = { [`${id}-retrato`]: r.toDataURL('image/png').slice(22) }; }
  return { traje: !!p.traje, folhas: { [id]: cv.toDataURL('image/png').slice(22), ...retrato, ...(p.jogador && !rapido && acoes(id, p, num, rampas, dados)) }, dados, medida: { topo, fundo, meiaLargura: larg } };
};
window.IDS = TODOS.map((p) => p.id);
window.ok = 1;
