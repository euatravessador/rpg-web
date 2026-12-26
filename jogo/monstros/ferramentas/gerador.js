// Gera a folha de um monstro com a mesma pintura dos bonecos. Quadros maiores que o do boneco são pintados em pedaços.
import * as THREE from 'three';
import { BICHOS } from './bichos.js';
import { Bicho, ESTADOS } from './bicho.js';
import { Q, PES, D, L, cam, pintar, rampa, naFolha, distancia } from '../../personagem/ferramentas/pintura.js';

const LADO = 2048, MARGEM = 8, hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const borda = [cam.left, cam.right, cam.top, cam.bottom];
const mover = (x, y) => { [cam.left, cam.right, cam.top, cam.bottom] = [borda[0] + x, borda[1] + x, borda[2] - y, borda[3] - y]; cam.updateProjectionMatrix(); };

// Um quadro inteiro: { w, h, px, pe: [x, y] }, em pontos da folha.
function quadro(b, est, i, dir) {
  const nomes = Object.keys(b.cores), rampas = nomes.map((n) => rampa(b.cores[n], b.vivos?.includes(n), b.contorno)); rampas.pele = -1;
  const c = new Bicho((n) => { const k = nomes.indexOf(n); if (k < 0) throw new Error(`${b.id}: cor ${n} não existe`); return k; });
  b.montar(c, est, i, i / ESTADOS[est].quadros);
  const geo = c.m.geometria(), giro = -dir * Math.PI / 4, R = new THREE.Matrix4().makeRotationY(giro); geo.applyMatrix4(c.raiz);
  const [x0, y0, nx, ny] = b.telas || [-58, -70, 2, 2], util = L - 2 * MARGEM, w = nx * util + 2 * MARGEM, h = ny * util + 2 * MARGEM, px = new Uint8ClampedArray(w * h * 4), Z = new Float32Array(w * h).fill(1e9);
  for (let j = 0; j < ny; j++) for (let k = 0; k < nx; k++) {
    mover(x0 + k * util / D, y0 + j * util / D);
    const im = pintar(geo, rampas, giro, []), a = (q, n) => q ? MARGEM : 0, f = (q, n) => q < n - 1 ? L - MARGEM : L;
    for (let y = a(j); y < f(j, ny); y++) for (let x = a(k); x < f(k, nx); x++) { const p = y * L + x, g = (y + j * util) * w + x + k * util; Z[g] = im.fundo[p]; for (let q = 0; q < 4; q++) px[g * 4 + q] = im[p * 4 + q]; }
  }
  geo.dispose(); mover(x0, y0);
  for (const o of c.olhos) {
    const p = o.p.clone().applyMatrix4(c.raiz).applyMatrix4(R), n = o.n.clone().transformDirection(c.raiz).transformDirection(R).transformDirection(cam.matrixWorldInverse), fundo = distancia(p);
    if (n.z < 0.12) continue;
    let d = b.olhos[o.tipo]; const lado = n.z < 0.6; if (lado && d[0].length > 3) d = d.map((l) => l.slice(0, -1)); // de lado o olho estreita
    const [fx, fy] = naFolha(p), lw = d[0].length, cx = Math.round(fx * D - lw / 2 - (lado ? Math.sign(n.x) : 0)), cy = Math.round(fy * D - d.length / 2);
    d.forEach((l, y) => [...l].forEach((ch, x) => { const g = (cy + y) * w + cx + (o.lado < 0 ? lw - 1 - x : x); if (ch !== '.' && Math.abs(Z[g] - fundo) < (b.fundoOlho || 5)) px.set([...hex(b.tintas[ch]), 255], g * 4); }));
  }
  mover(0, 0);
  return { w, h, px, pe: [(Q / 2 - x0) * D, (PES - y0) * D] };
}
function aparar({ w, h, px, pe }) {
  let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
  if (x0 === 0 || y0 === 0 || x1 === w - 1 || y1 === h - 1) throw new Error('desenho cortado na borda do quadro: aumente `telas`');
  return { im: new ImageData(px, w, h), x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1, ox: x0 - pe[0], oy: y0 - pe[1] };
}
const por = (cx, q, x, y) => cx.putImageData(q.im, x - q.x0, y - q.y0, q.x0, q.y0, q.w, q.h);

// Prova rápida: linhas = [estado, direção], um bicho; devolve png
window.prova = (id, linhas, cel = 200, chao = 40, fundo = '#c9cfa4') => {
  const b = BICHOS.find((x) => x.id === id), cv = document.createElement('canvas'); cv.width = cel * 6; cv.height = cel * linhas.length; const cx = cv.getContext('2d'), t = document.createElement('canvas').getContext('2d');
  cx.fillStyle = fundo; cx.fillRect(0, 0, cv.width, cv.height);
  linhas.forEach(([est, dir], j) => { for (let i = 0; i < ESTADOS[est].quadros; i++) { const q = aparar(quadro(b, est, i, dir)); t.canvas.width = q.w; t.canvas.height = q.h; por(t, q, 0, 0); cx.drawImage(t.canvas, i * cel + cel / 2 + q.ox, (j + 1) * cel - chao + q.oy); } });
  return cv.toDataURL('image/png').slice(22);
};

window.gerar = (id) => {
  const b = BICHOS.find((x) => x.id === id), quadros = {}, todos = [];
  for (const est in ESTADOS) quadros[est] = [0, 1, 2, 3, 4].map((dir) => Array.from({ length: ESTADOS[est].quadros }, (_, i) => { const q = aparar(quadro(b, est, i, dir)); todos.push(q); return q; }));
  // prateleiras: do mais alto ao mais baixo
  const folhas = []; let x = LADO, y = LADO, alto = 0; const V2 = 2; // vão entre quadros
  for (const q of todos.slice().sort((a, c) => c.h - a.h)) {
    if (x + q.w + V2 > LADO) { x = V2; y += alto + V2; alto = q.h; if (y + q.h + V2 > LADO) { const cv = document.createElement('canvas'); cv.width = cv.height = LADO; folhas.push({ cx: cv.getContext('2d'), w: 0, h: 0 }); y = V2; } }
    const f = folhas.at(-1); por(f.cx, q, x, y); q.em = [folhas.length - 1, x, y, q.w, q.h, q.ox, q.oy]; x += q.w + V2; f.w = Math.max(f.w, x); f.h = Math.max(f.h, y + q.h + V2);
  }
  const png = {}, nomes = [], tam = [];
  folhas.forEach((f, i) => { const n = folhas.length > 1 ? `${id}-${i + 1}` : id, cv = document.createElement('canvas'); cv.width = f.w; cv.height = f.h; cv.getContext('2d').drawImage(f.cx.canvas, 0, 0); png[n] = cv.toDataURL('image/png').slice(22); nomes.push(n); tam.push([f.w, f.h]); });
  const alturaPx = Math.round(Math.max(...quadros.parado[0].map((q) => -q.oy)) / D);
  const estados = Object.fromEntries(Object.entries(ESTADOS).map(([k, e]) => [k, { ...e, ...(k === 'andando' && { passo: b.passo, ritmo: b.ritmo }), ...(k === 'ataque' && b.fpsAtaque && { fps: b.fpsAtaque }) }]));
  for (const e in quadros) quadros[e] = quadros[e].map((l) => l.map((q) => q.em));
  return { junta: b.junta || 0, folhas: png, dados: { id, densidade: D, alturaPx, sombra: b.sombra, folhas: nomes, tamanhos: tam, estados, quadros } };
};
window.IDS = BICHOS.map((b) => b.id); window.ok = 1;
// Um desenho parado, para esboços de fora (jogo/bichinhos/): { png, w, h, ox, oy } a partir dos pés.
export function retrato(b, dir = 1) {
  const { im, ...q } = aparar(quadro(b, 'parado', 0, dir)), cv = document.createElement('canvas'); cv.width = q.w; cv.height = q.h; por(cv.getContext('2d'), { im, ...q }, 0, 0);
  return { png: cv.toDataURL('image/png').slice(22), w: q.w, h: q.h, ox: q.ox, oy: q.oy };
}
