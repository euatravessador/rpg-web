// Gera a folha de um boneco: veste a figura em cada pose, gira nas 8 direções e pinta em pixel art.
import * as THREE from 'three';
import { PERSONAGENS } from './personagens.js';
import { Figura, M } from './figura.js';
import { parado, andando } from './poses.js';
import { V } from './malha.js';
import { Q, PES, PX, D, L, pintar, rampa, naFolha } from './pintura.js';

const PARADO = 6, ANDANDO = 8, ALTURA_PX = 97;
// Ciclo da caminhada: unidades do mundo por volta dos 8 quadros e limites de voltas por segundo.
const PASSO = 4, RITMO = [1.1, 1.9];
const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100;

function encaixes(f, giro) {
  const R = new THREE.Matrix4().makeRotationY(giro).scale(V(f.escala, f.escala, f.escala)), w = (v) => v.applyMatrix4(R), b = f.bracos[1];
  const seg = (a, d) => { const [x, y] = naFolha(a), [x2, y2] = naFolha(a.clone().addScaledVector(d, 10)); return { x: r1(x), y: r1(y), angulo: r2(Math.atan2(y2 - y, x2 - x)), comprimento: r2(Math.hypot(x2 - x, y2 - y) / 10 / PX) }; };
  const centro = w(V(0, 58, 0).applyMatrix4(f.Mp)), mao = w(b.h.clone().addScaledVector(b.d, 2.4)), costas = w(V(0, 58, -6.5).applyMatrix4(f.Mp)), topo = w(V(0, 68, -6.5).applyMatrix4(f.Mp));
  return { mao: { ...seg(mao, w(b.cima.clone()).normalize()), frente: mao.z > centro.z }, costas: { ...seg(costas, topo.sub(costas).normalize()), frente: costas.z > centro.z } };
}
function olhos(f, giro, dir, mat) {
  const R = new THREE.Matrix4().makeRotationY(giro).scale(V(f.escala, f.escala, f.escala)), saida = [];
  for (const s of [1, -1]) {
    const p = f.cranio(-3.2, s * 0.43).applyMatrix4(f.Mc).applyMatrix4(R), n = f.cranio(-3.2, s * 0.43).sub(V(0, M.cranio - 3.2, 0)).transformDirection(f.Mc).transformDirection(R);
    if (n.z < 0.12) continue; const [x, y] = naFolha(p);
    const lado = n.z < 0.62; // de perfil o olho entra um pouco, para o contorno não comer
    saida.push({ x: (lado ? x - 1.2 * Math.sign(n.x) : x) * D, y: y * D, parte: f.rosto, mat, tipo: lado ? 'lado' : f.fem ? 'femFrente' : 'frente', espelha: s > 0 });
  }
  return saida;
}

window.gerar = async (id) => {
  const p = PERSONAGENS.find((x) => x.id === id), cols = PARADO + ANDANDO, nomes = Object.keys(p.cores), rampas = nomes.map((n) => rampa(p.cores[n], n === 'olhos', p.contorno));
  nomes.forEach((n, i) => { if (/cabelo/.test(n)) rampas[i].cabelo = true; }); rampas.pele = nomes.indexOf('pele');
  const num = (n) => { const i = nomes.indexOf(n); if (i < 0) throw new Error(`${id}: cor ${n} não existe`); return i; };
  const cv = document.createElement('canvas'); cv.width = L * cols; cv.height = L * 8; const cx = cv.getContext('2d');
  const enc = { parado: Array.from({ length: 8 }, () => []), andando: Array.from({ length: 8 }, () => []) }, ordem = []; let topo = Q, fundo = 0, larg = 0;
  for (const [est, qtd, c0, pose] of [['parado', PARADO, 0, parado], ['andando', ANDANDO, PARADO, andando]]) for (let i = 0; i < qtd; i++) {
    const f = new Figura(p, pose(i / qtd), num); f.cabeca(); p.vestir(f); const geo = f.m.geometria(); geo.scale(f.escala, f.escala, f.escala);
    for (let dir = 0; dir < 8; dir++) {
      const giro = -dir * Math.PI / 4, im = pintar(geo, rampas, giro, olhos(f, giro, dir, num('olhos')));
      for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) if (im[(y * L + x) * 4 + 3]) { topo = Math.min(topo, y / D); fundo = Math.max(fundo, y / D); larg = Math.max(larg, Math.abs(x / D - 63.5)); }
      cx.putImageData(new ImageData(im, L, L), (c0 + i) * L, dir * L);
      const e = encaixes(f, giro); ordem[dir] ??= e.mao.frente; e.mao.frente = ordem[dir]; enc[est][dir].push(e); // fixo por direção, para a arma não piscar
    }
    geo.dispose();
  }
  return { png: cv.toDataURL('image/png').slice(22), dados: { id, nome: p.nome, quadro: Q, densidade: D, pixel: true, pes: { x: Q / 2, y: PES }, alturaPx: ALTURA_PX, colunas: cols, estados: { parado: { coluna: 0, quadros: PARADO, fps: 5 }, andando: { coluna: PARADO, quadros: ANDANDO, passo: PASSO, ritmo: RITMO } }, encaixes: enc }, medida: { topo, fundo, meiaLargura: larg } };
};
window.IDS = PERSONAGENS.map((p) => p.id);
window.ok = 1;
