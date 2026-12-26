// Peças usadas pelas roupas de mais de uma região. `f` é a Figura; `mat` é sempre o nome de uma cor do traje.
import { V, TAU, lerp, suave } from '../malha.js';
import { M } from '../figura.js';
import { frente } from '../personagens.js';

// Pano preso na cabeça que cai por trás e pelos lados. abre = quanto dá a volta (1 = até a orelha); y em pontos a partir do meio do crânio.
export function veu(f, { mat, de = 9, ate = -30, abre = 1, folga = 1.2, barra = 0, ...op }) {
  const an = f.pose.andar ? 1 : 0, fa = (f.pose.fase - 0.125) * TAU, C = V(0, M.cranio, 0);
  return f.pano(f.m.grade(44, 26, (u, v, r) => {
    const a = Math.PI + (u - 0.5) * Math.PI * 1.12 * abre, y = lerp(de, ate, v), eq = Math.sqrt(Math.max(0.05, 1 - (Math.max(0, y) / 13.4) ** 2)), solto = suave(-6, ate, y);
    const R = 12.6 * eq * 1.08 + folga + barra * solto + 0.7 * solto * Math.sin(u * TAU * 5);
    r.set(Math.sin(a) * R, y, Math.cos(a) * R * 0.98 - an * solto * (2.6 + 1.2 * Math.sin(fa * 2 - v * 3))).add(C); r.x += an * solto * Math.sin(fa);
    const q = r.clone().applyMatrix4(f.Mp); r.applyMatrix4(f.Mc).lerp(q, suave(-8, -20, y)); // em cima segue a cabeça, embaixo as costas
  }, { mat, tipo: 'dobra', ...op }));
}
export function sandalia(f, i, tira = 'couro') { f.perna(i, 0, { mat: 'pele', tipo: 'pele', v0: 0.7 }); f.bota(i, { mat: 'pele', sola: 'sola', listra: tira, punho: tira, alto: 0.12, folga: -0.3, tipo: 'pele' }); }
// calça larga que junta no tornozelo
// de: onde a perna começa; 0.35 quando há saia por cima. sob e ate: cor da saia e até onde ela cobre a perna, para o
// joelho erguido virar uma dobra do pano e não uma mancha
export function larga(f, mat, barra, fim = 0.86, de = 0, sob = mat, ate = 0) {
  for (const i of [0, 1]) f.perna(i, de ? 1.5 : 2.3, { mat: (u, v) => (v > 0.92 ? barra : lerp(de, fim, v) < ate ? sob : mat), v0: de, v1: fim, solta: 1, e0: de && 0.2, e1: 0.08 });
  f.saia(de ? 45.5 : 48, de ? 27 : 33, 9.6, { mat: (u) => (frente(u) > 0.16 && frente(u) < 0.28 ? mat : sob), tipo: 'dobra', aperta: 0.4 });
}
// faixa de pano na cintura com a ponta caída
export function faixa(f, mat, { y = 48.4, alt = 4, u = 0.09, comp = 0.055, ate = 27, barra = mat } = {}) {
  f.cinto(y, alt, { mat, folga: 2.2, tipo: 'dobra', cai: 0.8 });
  f.saia(y, ate, 12, { mat: (x, v) => (Math.abs(((x - u + 0.5) % 1 + 1) % 1 - 0.5) > comp ? null : v > 0.9 ? barra : mat), tipo: 'dobra', aperta: 3.4 });
  f.enfeite(u, y, 2, 2.3, 1.2, 2.8, { mat });
}
export const joia = (f, u, y, r, folga, mat = 'latao') => f.enfeite(u, y, r, r, 0.8, folga, { mat, tipo: 'metal' });
export const pulseira = (f, i, v0, v1, mat = 'latao') => f.braco(i, 0.7, { mat, tipo: 'metal', v0, v1, nv: 5 });
export const zigue = (u, v, n, v0, v1) => v > v0 && v < v1 && Math.abs(((u * n) % 1) - 0.5) * 2 > (v - v0) / (v1 - v0); // triângulos bordados

// ---- frio e forja ----
// perna simples por baixo de casaco; na frente, acima de `ate`, usa a cor do casaco, para o joelho virar dobra e não mancha
export const perna = (f, i, mat, sob = mat, ate = 0, folga = 0.8) => f.perna(i, folga, { mat: (u, v) => (lerp(0.25, 1, v) < ate && u > 0.06 && u < 0.44 ? sob : mat), v0: 0.25, e0: 0.2 });
export const ombreira = (f, i, { mat = 'ferro', borda = 'cobre', r = 5.2, laminas = 2 } = {}) => {
  const b = f.bracos[i], d = b.e.clone().sub(b.o).normalize();
  for (let k = laminas - 1; k >= 0; k--) f.cano([b.o.clone().addScaledVector(d, k * 3 - 3.4), b.o.clone().addScaledVector(d, k * 3 + 3)], () => r - k * 0.45, { ref: b.frente, mat: (u, v) => (v > 0.8 ? borda : mat), tipo: 'metal', e0: 0.55, nv: 12 });
};
// luva grande de punho largo; g é o tamanho da mão
export const luva = (f, i, { mat = 'couro', punho = mat, tipo = 'couro', de = 0.62, folga = 1.2, g = 1 } = {}) => {
  const b = f.bracos[i], c = b.h.clone().addScaledVector(b.d, 2.2), k = (f.fem ? 0.86 : 1) * g;
  f.braco(i, folga, { mat, tipo, v0: de, v1: 1 }); f.braco(i, folga + 0.8, { mat: punho, tipo, v0: de - 0.05, v1: de + 0.07, nv: 5 });
  f.mao(i, { mat, tipo }); f.bola(new f.Mp.constructor(), c.x, c.y, c.z, 2.8 * k, 3.2 * k, 2.8 * k, { mat, tipo });
};
// óculos de forja presos na testa; R é o raio da tira
export const oculos = (f, { y = 7, R = 14.4, tira = 'couro', aro = 'cobre', lente = 'luz' } = {}) => {
  f.chapeu([[0, R - 1, y - 1.3], [0.3, R, y - 1.1], [0.7, R, y + 1.1], [1, R - 1, y + 1.3]], { mat: tira, tipo: 'couro', inclina: -0.12 });
  for (const s of [1, -1]) { const z = Math.sqrt(R * R - 20); f.bola(f.Mc, 4.5 * s, M.cranio + y + 1.6, z, 4, 3.8, 2, { mat: aro, tipo: 'metal' }); f.bola(f.Mc, 4.5 * s, M.cranio + y + 1.7, z + 1.2, 2.6, 2.4, 1.6, { mat: lente, tipo: 'metal' }); }
};
// máscara de respirar pendurada no pescoço
export const mascara = (f, { y = 61, folga = 3, mat = 'grafite', filtro = 'cobre' } = {}) => {
  f.enfeite(0, y, 3.6, 2.9, 1.9, folga, { mat, tipo: 'pano' }); f.enfeite(0, y - 0.6, 1.4, 1.5, 1.2, folga + 1.6, { mat: 'ferro', tipo: 'metal' });
  for (const u of [0.085, -0.085]) f.enfeite(u, y - 1.4, 1.9, 1.9, 1.6, folga + 1.2, { mat: filtro, tipo: 'metal' });
};
// roda de tufos de pelo no tronco, na altura y (corpo em repouso), com raios a e b
export const tufos = (f, { y, a, b, n = 24, mat = 'pelo', outro = mat, comp = 5, larg = 2.5 }) => {
  for (let i = 0; i < n; i++) { const t = (i / n) * TAU, p = (k, d) => f.noTronco(Math.sin(t) * a * k, y - (i % 2) * comp * 0.35 - d, Math.cos(t) * b * k); f.cano([p(0.84, -comp * 0.65), p(1, 0), p(1.04, comp)], (x) => larg * Math.max(0.05, 1 - x * x), { mat: i % 3 ? mat : outro, tipo: 'cabelo', nu: 10, nv: 8, semente: i }); }
};
// capuz fechado em volta do rosto, com roda de pelo na borda
export const capuz = (f, { mat, forro = mat, pelo = 'pelo', volume = 1.26, pico = 3, grosso = 3, borda = 1 }) => {
  f.touca((x) => 7.4 - 23 * Math.min(1, Math.max(0, (Math.abs(x) - 0.11) / 0.13)) ** 1.5, volume, { mat: (u, v) => (v > 0.93 ? forro : mat), tipo: 'dobra', tom: 0.06, pico });
  if (!pelo) return;
  f.m.grade(64, 12, (u, v, r) => { // roda de pelo
    const t = u * TAU, g = grosso * (1 + 0.16 * Math.sin(t * 13) + 0.08 * Math.sin(t * 29)), w = v * TAU, k = 12.6 * borda + Math.cos(w) * g;
    r.set(Math.sin(t) * k, M.cranio - 0.6 + Math.cos(t) * (k + 0.6), 5.2 + 2.2 * Math.cos(t) + Math.sin(w) * g).applyMatrix4(f.Mc);
  }, { mat: pelo, tipo: 'cabelo', nu: 64 });
};
