// Desenho dos ícones de skill, em SVG de 48 x 48. O fundo é cheio: quem mostra recorta em círculo ou quadrado.
// Tudo que importa fica a até 21 do centro (24, 24). Ângulos em graus, 0 = direita, crescendo para baixo.
const TRACO = '#1c1830', RAD = Math.PI / 180, n1 = (v) => +v.toFixed(1);
export const CORES = { // [claro, médio, escuro] do fundo de cada classe
  peregrino: ['#8d9bb0', '#5f7089', '#3b485e'], montante: ['#d0736a', '#a1423f', '#64232b'], tempestario: ['#6f9ae0', '#3c62b0', '#213a78'], bacamarteiro: ['#dcab63', '#a87236', '#64401f'],
  ventaneiro: ['#8cc07a', '#508a50', '#285336'], ferrabras: ['#5fb6b4', '#2b8085', '#164c57'], vulto: ['#a183cf', '#6a4c9c', '#3a2663'],
};
const FOGO = ['#b5371c', '#f28a2e', '#ffe9a0'], ACO = ['#4a78ad', '#a8d0ec', '#ffffff'], OURO = ['#a06a22', '#f0bd4c', '#fff3bd'], VENTO = ['#6fa79b', '#c4e8dc', '#ffffff'], ROSA = ['#8e3a72', '#ee9cc4', '#fff4fb'], VERDE = ['#4d7f1c', '#a5d93e', '#f1ffc0'], AREIA = ['#94683c', '#e2bd85', '#fff6df'];

// ---- Traços ----
const p = (d, c, mais = '') => `<path d="${d}" fill="${c}"${mais}/>`;
const o = (d, c, w = 2.6) => p(d, c, ` stroke="${TRACO}" stroke-width="${w}" stroke-linejoin="round" paint-order="stroke"`); // com contorno
const l = (d, c, w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const lo = (d, c, w = 2) => l(d, TRACO, w + 2.6) + l(d, c, w);
const b = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const bo = (x, y, r, c) => b(x, y, r + 1.3, TRACO) + b(x, y, r, c);
const em = (x, y, giro, k, s) => `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${k})">${s}</g>`;
const some = (k, s) => `<g opacity="${k}">${s}</g>`;

// ---- Formas ----
function lua(x, y, R, de, ate, larg, c, achata = 1) { // corte em arco, fino nas pontas
  const fio = (k) => { const fora = [], dentro = []; for (let i = 0; i <= 18; i++) { const t = i / 18, a = (de + (ate - de) * t) * RAD, r = R - larg * k * Math.sin(Math.PI * t); fora.push(`${n1(x + Math.cos(a) * R)} ${n1(y + Math.sin(a) * R * achata)}`); dentro.unshift(`${n1(x + Math.cos(a) * r)} ${n1(y + Math.sin(a) * r * achata)}`); } return `M${fora.join('L')}L${dentro.join('L')}z`; };
  return o(fio(1), c[0]) + p(fio(0.72), c[1]) + p(fio(0.36), c[2]);
}
function fuso(x0, y0, x1, y1, larg, c) { // risco reto, fino nas pontas
  const d = Math.hypot(x1 - x0, y1 - y0), px = -(y1 - y0) / d, py = (x1 - x0) / d, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, f = (w) => `M${x0} ${y0}Q${n1(mx + px * w)} ${n1(my + py * w)} ${x1} ${y1}Q${n1(mx - px * w)} ${n1(my - py * w)} ${x0} ${y0}z`;
  return o(f(larg), c[0]) + p(f(larg * 0.72), c[1]) + p(f(larg * 0.34), c[2]);
}
const pontas = (x, y, R, r, n, giro = 0) => `M${Array.from({ length: n * 2 }, (_, i) => { const a = (giro + i * 180 / n) * RAD, q = i % 2 ? r : R * (n > 5 && i % 4 ? 0.78 : 1); return `${n1(x + Math.cos(a) * q)} ${n1(y + Math.sin(a) * q)}`; }).join('L')}z`;
const estouro = (x, y, R, c, n = 8, giro = 0) => o(pontas(x, y, R, R * 0.52, n, giro), c[0]) + p(pontas(x, y, R * 0.76, R * 0.38, n, giro), c[1]) + p(pontas(x, y, R * 0.46, R * 0.22, n, giro), c[2]);
const faisca = (x, y, R, c = '#fff8dc') => p(pontas(x, y, R, R * 0.24, 4), c);
const nuvem = (bolas, c) => bolas.map(([x, y, r]) => b(x, y, r + 1.3, TRACO)).join('') + bolas.map(([x, y, r]) => b(x, y, r, c[0])).join('') + bolas.map(([x, y, r]) => b(n1(x - r * 0.12), n1(y - r * 0.16), n1(r * 0.76), c[1])).join('') + bolas.map(([x, y, r]) => b(n1(x - r * 0.28), n1(y - r * 0.36), n1(r * 0.38), c[2])).join('');

// ---- Peças que se repetem; as três primeiras apontam para cima, as outras para a direita ----
const espada = (x, y, giro, k = 1) => em(x, y, giro, k, o('M-3.4 6V-13L0-18.5 3.4-13V6z', '#dfeaf2') + p('M0-18.5 3.4-13V6H0z', '#9db8cc') + o('M-1.9 9H1.9V16H-1.9z', '#7b4a34') + o('M-7.5 5.5H7.5L6.5 9H-6.5z', '#f0bd4c') + bo(0, 17, 1.7, '#f0bd4c'));
const adaga = (x, y, giro, k = 1, c = ['#e6e4f5', '#a29ac8']) => em(x, y, giro, k, o('M-3.6 4C-4.2-4-2-10 0-15 2-10 4.2-4 3.6 4z', c[0]) + p('M0-15C2-10 4.2-4 3.6 4H0z', c[1]) + o('M-1.8 6H1.8V12.5H-1.8z', '#5b3a4c') + o('M-6 3.5H6V6.5H-6z', '#e3b14c'));
const chama = (x, y, k, c = FOGO, giro = 0) => em(x, y, giro, k, o('M0-15C2-8 10-5 9.5 4 9.5 10 5 14 0 14S-9.5 10-9 3C-8.7-1-5.5-1.5-5-7-2.5-8.5-1.5-11 0-15z', c[0]) + p('M.5-8C2-3 7-1 6.5 5.5 6 10 3 12 0 12S-6.5 9.5-6 5C-5.5 2-3 1-2.5-3-1-4 0-5.5.5-8z', c[1]) + p('M0 0C1 3 4 4 3.5 7.5 3 10 1.5 11 0 11S-3.5 9.5-3.5 7.5C-3 5-1 4 0 0z', c[2]));
const flecha = (x, y, giro, k = 1) => em(x, y, giro, k, lo('M-13 0H9', '#b97c42', 2) + o('M8.5-4.8 17 0 8.5 4.8 10.5 0z', '#e4eef4') + p('M10.5 0 17 0 8.5 4.8z', '#93afc2') + o('M-9-1-12.5-5H-18L-15 0-18 5H-12.5L-9 1z', '#e2574d') + p('M-9 1-12.5 5H-18L-15 0H-9z', '#aa3236'));
const punho = (x, y, giro, k = 1, c = ['#f3c391', '#cf8f5c', '#8c6a4a']) => em(x, y, giro, k, o('M-15-6.5H-7V7H-15z', c[2]) + o('M-9-8.5H3V9H-7Q-10 9-10 5V-5z', c[1]) + [-8.5, -4.2, 0.1, 4.4].map((t) => `<rect x="-1.5" y="${t}" width="11.5" height="4.9" rx="2.3" fill="${c[0]}" stroke="${TRACO}" stroke-width="1.5"/>`).join('') + o('M-7-7.5C-2-8.5 2-5.5 3-1.5 1.5.8-1 .5-2.5-1.5L-7-2z', c[0], 2) );
const folha = (x, y, giro, k = 1, c = ['#8fcf58', '#4f9340']) => em(x, y, giro, k, o('M-7.5 0Q0-7 7.5 0 0 7-7.5 0z', c[0], 2.4) + p('M-7.5 0Q0 7 7.5 0z', c[1]));
const OUTONO = ['#f2b04c', '#c97a2b'], BRASIL = ['#e8735a', '#b5443c'];
const bala = (x, y, giro, k = 1) => em(x, y, giro, k, o('M-7-3.6H1.5Q7-3.2 9 0 7 3.2 1.5 3.6H-7z', '#f6cb62') + p('M-7 0H9Q7 3.2 1.5 3.6H-7z', '#c98a32') + p('M-7-3.6H-4V3.6H-7z', '#8a5524') + p('M-2.5-2.6H1.5Q4.5-2.4 6-1.2H-2.5z', '#fff3c4'));
const vulto = (x, y, k, c = ['#4a3570', '#2b1d47']) => em(x, y, 0, k, o('M0-14C7-13 8.5-6 7.5-1.5L12 13Q6 10.5 3 13.5 0 10.5-3 13.5-6 10.5-12 13L-7.5-1.5C-8.5-6-7-13 0-14z', c[0]) + p('M0-14C7-13 8.5-6 7.5-1.5L12 13Q6 10.5 3 13.5L1 4z', c[1]) + p('M0-9.5C4.5-9 5-4 3.5-1Q0 1.5-3.5-1C-5-4-4.5-9 0-9.5z', '#120c22') + p('M-3.4-5.5-.6-4.2-3-3.3zM3.4-5.5.6-4.2 3-3.3z', '#ffd9f0'));
const pistola = (x, y, giro, k = 1) => em(x, y, giro, k, o('M-13-3.5H-4L-6.5 11Q-10 13-14 10.5z', '#8a4f2c') + lo('M-4.5 3Q0 6 1.5 1', '#e8b34c', 1.6) + o('M-13.5-7H11V1H-10.5Q-14-1-13.5-7z', '#c9d5de') + p('M-11-3H11V1H-10.5z', '#8097aa') + o('M10-8.5 16.5-10V4L10 2.5z', '#f0bd4c') + o('M-3-7.5H1V1.5H-3z', '#f0bd4c', 2) + o('M-10-7Q-12-12-8-12.5L-6-7z', '#8097aa', 2));
const bota = (x, y, giro, k = 1, c = ['#c98d55', '#8f5a34']) => em(x, y, giro, k, o('M-6-13H5L5.5-1Q6 2.5 11 3.5 15.5 5 15 10H-7.5z', c[0]) + p('M-6-13H-1L-1 10H-7.5z', c[1]) + o('M-8 9.5H15.5V13H-8z', '#4f3428', 2) + o('M-7.5-15.5H6.5V-10.5H-7.5z', '#f3e3bd', 2));
const escudo = (x, y, k, c) => em(x, y, 0, k, o('M0-18Q8-13.5 16-14 17 7 0 19-17 7-16-14-8-13.5 0-18z', c[0]) + p('M0-13.5Q6-10.5 12-10.5 12.5 4.5 0 14-12.5 4.5-12-10.5-6-10.5 0-13.5z', c[1]) + p('M0-13.5Q6-10.5 12-10.5 12.5 4.5 0 14z', c[2]));
const pedra = (x, y, k, giro = 0, c = ['#a79f98', '#726a69']) => em(x, y, giro, k, o('M-6-3-1-6.5 5-5 7 1 3 6-4 5.5-7 1z', c[0]) + p('M7 1 3 6-4 5.5-7 1-1 2z', c[1]));

const arte = {
  // ---- Espadeiro ----
  'corte-partido': lua(14, 27, 24, -112, 22, 9, FOGO) + espada(17, 20, 138, 0.82) + estouro(32, 36, 10.5, FOGO, 8, 12),
  'meia-lua': lua(22, 17, 23, -22, 172, 12, ACO) + estouro(36, 15, 7, ACO, 6, 10) + faisca(14, 13, 5.5, '#ffffff') + faisca(24, 22, 4, '#ffffff'),
  'giro-de-lamina': lua(24, 24, 20.5, -170, 120, 7, ACO, 0.86) + lua(24, 25, 13, 10, 190, 4, OURO, 0.86) + espada(23, 23, 48, 0.82),
  investida: l('M4 14H19M3 24H13M4 34H19', '#ffd9cf', 2.4) + fuso(3, 19, 34, 23, 5, ACO) + fuso(3, 29, 34, 25, 5, ACO) + espada(20, 24, 90, 0.95) + estouro(37, 24, 8.5, ACO, 7),
  'brado-de-guerra': o(pontas(24, 25, 22, 16, 12, 8), '#7c1f24') + p(pontas(24, 25, 18, 13, 12, 8), '#e8622c') + p(pontas(24, 25, 13.5, 10, 12, 8), '#ffd676') + p(pontas(24, 25, 9.5, 7, 12, 8), '#c23a2a') + espada(24, 23, 0, 0.95),
  'racha-chao': o('M3 31 11 26 38 24 45 30 42 40 26 44 8 41z', '#8a7565') + p('M3 31 8 41 26 44 42 40 45 30 40 36 25 39 9 37z', '#5a4940') + o('M7 32 16 29 20 32 28 27 33 30 43 27 35 34 29 32 22 38 16 33z', FOGO[1]) + p('M12 31.5 16 30.5 20 33.5 28 29 33 31 35 31 34 32.5 28 31 22 36 17 32z', FOGO[2]) + chama(22, 23, 0.62) + chama(33, 22, 0.42) + pedra(11, 17, 0.72, 20, ['#a08a78', '#66544a']) + pedra(36, 10, 0.6, 60, ['#a08a78', '#66544a']) + pedra(24, 8, 0.45, 0, ['#a08a78', '#66544a']),
  muralha: some(0.55, b(24, 24, 21, '#ffd980')) + escudo(24, 24, 1, ['#f0bd4c', '#9fc3dc', '#6f97b8']) + o('M21.5 14H26.5V21H33V26H26.5V34H21.5V26H15V21H21.5z', '#fff3bd', 2),
  'quebra-guarda': em(-2.5, 1, -7, 1, `<g>${o('M24 6Q16 10.5 8 10 7 31 24 43L21 34 26 27 20 20 25 13z', '#a3a9b6')}${p('M20 12Q15 13.5 12 13.5 11.5 26 19 34L22 27 17 20z', '#747c8d')}</g>`) + em(3, -1, 7, 1, o('M24 6Q32 10.5 40 10 41 31 24 43L21 34 26 27 20 20 25 13z', '#858d9d') + p('M29 13Q33 14 36 14 36 26 28 35L30 27 24 20z', '#5b6374')) + estouro(24, 23, 12.5, FOGO, 8, 20),

  // ---- Feiticeiro ----
  'brasa-viva': o('M42 5C31 8 27 5 18 13 8 18 5 27 9 35 14 44 27 44 33 36 38 30 34 26 40 19 36 20 34 18 35 15 38 13 40 9 42 5z', FOGO[0]) + p('M36 10C29 12 26 11 19 16 11 21 9 28 12 33 16 40 26 40 30 33 33 27 30 24 34 19 30 20 29 17 31 14z', FOGO[1]) + b(20, 28, 8, '#ffd35e') + b(18.5, 27, 4.6, '#fffbe0'),
  'folego-novo': some(0.75, p('M10 45V14Q10 5 24 5T38 14V45z', '#ffe08a')) + lo('M10 38Q24 47 38 38', OURO[1], 2.6) + lo('M10 13Q24 3 38 13', OURO[1], 2) + o('M19.5 12H28.5V20H36V29H28.5V37H19.5V29H12V20H19.5z', OURO[1]) + p('M21.5 14H26.5V22H34V24H14V22H21.5z', '#fff8d8') + faisca(37, 14, 5) + faisca(11, 31, 4.5),
  'espinho-de-pedra': o('M4 38 9 22 15 34 21 5 29 32 36 14 44 38Q24 46 4 38z', '#c3ab8d') + p('M21 5 29 32 26 41H22zM36 14 44 38 38 40zM9 22 15 34 14 40 11 40z', '#7b6451') + p('M21 5 18 32 20 40H17.5L16 34zM36 14 32 33 33 40H31L30 33z', '#efdfc4') + l('M4 41Q24 47 44 41', '#4d3b34', 3) + pedra(39, 9, 0.38, 0, ['#c3ab8d', '#7b6451']) + pedra(9, 13, 0.42, 30, ['#c3ab8d', '#7b6451']),
  'coroa-de-gelo': `<ellipse cx="24" cy="35" rx="20" ry="8" fill="#bfe6f5" stroke="${TRACO}" stroke-width="1.5"/><ellipse cx="24" cy="35" rx="14" ry="4.5" fill="#6fa8d0"/>` + [[24, 32, 1, 0], [13.5, 33, 0.78, -12], [34.5, 33, 0.78, 12], [6.5, 36, 0.55, -20], [41.5, 36, 0.55, 20]].map(([x, y, k, g]) => em(x, y, g, k, o('M0-27 5.5-11 4 3H-4L-5.5-11z', '#dff6ff') + p('M0-27 5.5-11 4 3H0z', '#79b6de') + p('M0-27-2-11-1 3H-4L-5.5-11z', '#ffffff'))).join(''),
  vendaval: [[7, 24, 9, 17.5, 4.8], [6, 23, 16, 14.5, 4.2], [5, 25, 23, 11.5, 3.6], [4, 23.5, 29.5, 8.5, 3], [3, 25, 35.5, 5.5, 2.4], [2, 24, 40.5, 3, 1.8]].map(([, x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#b9ddd8" stroke="${TRACO}" stroke-width="1.5"/><path d="M${x - rx + 1} ${y}A${rx - 1} ${ry - 0.8} 0 0 0 ${x + rx - 1} ${y}" fill="none" stroke="#fff" stroke-width="1.8"/>`).join('') + p('M13 9A11.5 2.6 0 0 0 35 9 11.5 2.6 0 0 0 13 9z', '#4d7f94') + folha(39, 22, 30, 0.6) + folha(9, 27, -40, 0.55, OUTONO) + folha(35, 36, -20, 0.5, BRASIL),
  'redoma-dourada': b(24, 24, 19.5, '#f3d587') + vulto(24, 28, 0.85, ['#6f9ae0', '#2f569e']) + `<circle cx="24" cy="24" r="19.5" fill="none" stroke="${TRACO}" stroke-width="5"/><circle cx="24" cy="24" r="19.5" fill="none" stroke="${OURO[1]}" stroke-width="2.8"/>` + l('M10 19Q13 10.5 21 8.5', '#ffffff', 3.2) + l('M36 33Q33 37 29 38.5', '#fff3bd', 2) + faisca(36, 12, 6.5, '#ffffff') + faisca(10, 33, 4.5),
  'raio-partido': some(0.55, p('M30 2 10 27H21L15 46 39 18H27L34 2z', '#cfe3ff', ' stroke="#9cc4ff" stroke-width="6" stroke-linejoin="round"')) + o('M31 3 11 27H21L15 45 38 19H27L35 3z', '#ffe15e') + p('M31 3 11 27H17L30 8z', '#fffbd0') + p('M38 19 15 45 24 25z', '#f0a52c') + lo('M35 25 42 31 39 34 44 40', '#e8f3ff', 1.5),
  'queda-do-ceu': o('M45 2C36 5 32 3 22 12L8 27 24 42 37 27C43 20 38 17 44 11 41 11 42 6 45 2z', FOGO[0]) + p('M39 7C32 9 28 10 21 18L13 27 24 37 34 26C38 21 34 18 39 13 37 13 37 10 39 7z', FOGO[1]) + p('M32 14C27 16 25 19 20 24L25 32 30 25C33 21 30 20 32 14z', FOGO[2]) + em(16, 32, 0, 1, o('M-11-3-5-10.5 4-10 11-2 9 7 1 11-8 8z', '#7d6660') + p('M11-2 9 7 1 11-8 8-11-3-2 2z', '#4c3b3c') + l('M-6-4-2-1-3 4M3-6 5-1 3 5', '#ff9a3c', 1.8)) + faisca(38, 37, 5, '#ffe9a0') + faisca(7, 12, 4, '#ffe9a0'),

  // ---- Pistoleiro ----
  'tiro-certeiro': fuso(2, 25, 24, 24, 3.6, OURO) + estouro(34, 24, 13.5, OURO, 4, 0) + p(pontas(34, 24, 10, 3, 4, 45), '#ffffff') + bala(17, 24, 0, 1.25),
  'tiro-triplo': [[23, 11], [31, 24], [23, 37]].map(([x, y]) => l(`M4 ${y}H${x - 9}`, '#ffe6a8', 2.6) + bala(x, y, 0, 1.25)).join(''),
  ricochete: lo('M4 37 20 12 30 34 40 16', '#ffdc7e', 2.4) + estouro(20, 11, 7, FOGO, 7) + estouro(30, 36, 7, FOGO, 7, 20) + bala(39, 16, -61, 1.05),
  'chumbo-grosso': [-34, -17, 0, 17, 34].map((a) => em(9, 24, a, 1, l('M12 0H25', '#ffcf6e', 2.6) + bo(30, 0, 2.9, '#5a5f70') + b(29.2, -0.9, 1, '#d5dbe6'))).join('') + estouro(14, 24, 11, FOGO, 8, 0) + o('M1 18H9L13 15V33L9 30H1z', '#c9d5de') + p('M1 24H13V33L9 30H1z', '#8097aa'),
  'barril-de-polvora': o('M11 14Q24 9 37 14 41 28 36 41 24 46 12 41 7 28 11 14z', '#b8743c') + p('M27 11.5Q33 12 37 14 41 28 36 41 32 43 27 43.5 30 28 27 11.5z', '#7d4626') + l('M18.5 13Q15 28 19 43', '#7d4626', 1.5) + lo('M10.5 19.5Q24 24.5 37.5 19.5M10.5 35.5Q24 40.5 37.5 35.5', '#aeb9c6', 2.6) + `<ellipse cx="24" cy="13.5" rx="12" ry="3.2" fill="#5b321d" stroke="${TRACO}" stroke-width="1.3"/>` + lo('M24 13Q24 7 31 8', '#efe0ba', 1.8) + estouro(34, 8, 6.5, FOGO, 7),
  'boca-de-canhao': nuvem([[35, 11, 6], [40, 20, 5], [40, 34, 5.5], [33, 40, 5]], ['#a99c8c', '#d8cdbb', '#fbf5e6']) + estouro(24, 25, 17, FOGO, 9, 5) + o('M1 13H11L17 9V39L11 35H1z', '#f0bd4c') + p('M1 25H17V39L11 35H1z', '#b57b2c') + bo(30, 25, 9.5, '#454b5e') + b(28, 22.5, 6, '#69728a') + b(26.5, 20.5, 2.2, '#eef3fb'),
  'mira-firme': some(0.4, b(24, 24, 19, '#fff0b8')) + `<circle cx="24" cy="24" r="14.5" fill="none" stroke="${TRACO}" stroke-width="6"/><circle cx="24" cy="24" r="14.5" fill="none" stroke="#fff0b8" stroke-width="3.2"/>` + lo('M24 3V16M24 32V45M3 24H16M32 24H45', '#fff0b8', 2.8) + bo(24, 24, 3.2, '#e2453a') + faisca(35, 12, 5.5, '#ffffff'),
  'bala-de-rede': o('M24 5C36 6 38 20 41 38Q24 45 7 38C10 20 12 6 24 5z', '#7b5a30b0') + l('M24 5C16 14 14 28 16 41M24 5C32 14 34 28 32 41M24 5V42M15 11Q24 15 33 11M11 20Q24 26 37 20M9 30Q24 37 39 30M7 38Q24 45 41 38M24 5C12 7 9 24 7 38M24 5C36 7 39 24 41 38', TRACO, 3.2) + l('M24 5C16 14 14 28 16 41M24 5C32 14 34 28 32 41M24 5V42M15 11Q24 15 33 11M11 20Q24 26 37 20M9 30Q24 37 39 30M7 38Q24 45 41 38M24 5C12 7 9 24 7 38M24 5C36 7 39 24 41 38', '#ffe6a8', 1.6) + [[7, 38], [16, 41.5], [24, 42.5], [32, 41.5], [41, 38]].map(([x, y]) => bo(x, y, 2.2, '#6d7589')).join('') + bo(24, 6, 3, '#f0bd4c'),

  // ---- Arqueiro ----
  'flechada-dupla': l('M5 30 13 22M12 44 18 38', '#e4f6d8', 2) + flecha(20, 20, -45, 1.05) + flecha(30, 31, -45, 1.05),
  'leque-de-flechas': [-30, 30, 0].map((a) => em(6, 24, a, 1, flecha(20, 0, 0, 1.05))).join(''),
  'flecha-de-vento': flecha(24, 24, -25, 1.25) + [[15, 28, 9], [24, 24, 7.5], [32, 20.5, 5.5]].map(([x, y, r]) => em(x, y, -25, 1, lo(`M-1.5 ${-r}Q5 0-1.5 ${r}`, '#f4fffb', 2.4))).join('') + folha(12, 13, 30, 0.75) + folha(33, 36, -20, 0.75, OUTONO),
  'passo-de-brisa': bota(26, 22, 0, 1.05) + lo('M3 15H12Q16 15 15 11.5M3 24H14M3 33H12Q16 33 15 37', '#f4fffb', 2.4) + folha(39, 13, -35, 0.7) + folha(24, 41, 12, 0.75, OUTONO) + folha(38, 41, -15, 0.65),
  'chuva-de-flechas': `<ellipse cx="24" cy="38" rx="20" ry="6.5" fill="#d9f2dc" stroke="${TRACO}" stroke-width="1.5"/><ellipse cx="24" cy="38" rx="14" ry="3.8" fill="#6aa56a"/>` + [[24, 14, 0.85], [11, 20, 0.85], [37, 20, 0.85], [24, 27, 0.9]].map(([x, y, k]) => flecha(x, y, 90, k)).join(''),
  'flecha-furacao': p('M3 4Q24 17 45 22V26Q24 31 3 44z', '#d5f2e64d') + [[9, 18, 4.5], [18, 14, 4], [27, 10, 3.2]].map(([x, r, q]) => lo(`M${x} ${24 - r}A${q} ${r} 0 0 0 ${x} ${24 + r}`, '#9fd3c2', 2)).join('') + flecha(26, 24, 0, 1.2) + [[9, 18, 4.5], [18, 14, 4], [27, 10, 3.2]].map(([x, r, q]) => lo(`M${x} ${24 - r}A${q * 1.4} ${r} 0 0 1 ${x} ${24 + r}`, '#ffffff', 2.8)).join('') + folha(35, 11, 25, 0.65) + folha(36, 37, -25, 0.7, OUTONO) + folha(20, 43, 10, 0.55, BRASIL),
  'manto-de-folhas': vulto(24, 25, 0.95, ['#5f9f55', '#356b41']) + lo('M5 27Q24 40 43 27', '#f4fffb', 2) + [[24, 5, 0, 0], [38, 10, 45, 1], [43, 24, 95, 0], [36, 38, 140, 2], [24, 42, 0, 0], [11, 38, 40, 1], [5, 24, 85, 0], [10, 10, -45, 2]].map(([x, y, g, c]) => folha(x, y, g, 0.68, [['#a9e06a', '#5fa848'], OUTONO, BRASIL][c])).join(''),
  'flecha-raiz': flecha(25, 17, 105, 1.1) + lo('M24 40C12 41 7 34 9 27 11 22 17 24 15 28M24 40C35 41 41 34 39 27 37 22 31 25 34 29M24 41C19 35 17 31 21 27M24 41C30 36 31 32 27 28', '#a8703f', 3.2) + l('M23 39C13 40 8 34 10 27M25 39C34 40 40 34 38 27', '#dba86c', 1.2) + o('M7 41Q24 33 41 41 36 46 24 46T7 41z', '#6b4a30') + folha(8, 21, -60, 0.5) + folha(40, 21, 60, 0.5),

  // ---- Socador ----
  'murro-em-serie': some(0.4, punho(14, 13, 0, 0.8)) + some(0.65, punho(14, 36, 0, 0.85)) + estouro(33, 24, 13.5, FOGO, 9, 10) + punho(19, 24, 0, 1.15),
  gancho: lua(21, 25, 21, 125, -62, 7, VENTO) + lua(25, 26, 17, 100, 215, 4, VENTO) + punho(23, 25, -90, 1.1) + estouro(24, 8, 6.5, OURO, 7),
  'punho-em-brasa': o('M3 14C12 16 10 6 22 6 36 5 45 14 44 25 43 38 32 43 22 41 12 41 11 33 3 35 8 30 5 27 2 25 7 23 7 18 3 14z', FOGO[0]) + p('M9 18C16 18 14 10 23 10 34 9 41 17 40 25 39 34 31 39 23 37 15 37 15 31 9 31 11 28 10 26 7 25 11 23 11 20 9 18z', FOGO[1]) + b(30, 24, 11, FOGO[2]) + punho(24, 24, 0, 1.18, ['#ffd49a', '#e08a4c', '#7a3a2c']),
  'casca-grossa': [[24, 9.5, 1.15, 0], [11.5, 17, 1.05, 40], [36.5, 17, 1.05, -30], [10.5, 31, 1.05, 100], [37.5, 31, 1.05, 60], [24, 39, 1.15, 180], [24, 24, 1.45, 20]].map(([x, y, k, g], i) => pedra(x, y, k, g, i % 2 ? ['#a9aeb5', '#6c727d'] : ['#c9ccd0', '#868c96'])).join('') + p('M8 14Q11 11 14 13L12 16zM33 40 37 35 40 37 36 41z', '#7fb850') + faisca(20, 18, 4, '#ffffff'),
  'onda-de-choque': lua(2, 26, 15, -58, 58, 5, VENTO) + lua(2, 26, 27, -52, 52, 6.5, VENTO) + lua(2, 26, 41, -42, 42, 8.5, VENTO) + pedra(35, 7, 0.45, 0) + pedra(20, 9, 0.38, 50) + pedra(37, 42, 0.45, 20) + pedra(21, 42, 0.38, 80),
  'mil-murros': [[10, 11, 0.62], [28, 8, 0.6], [9, 37, 0.62], [28, 41, 0.6], [38, 17, 0.6], [38, 33, 0.6]].map(([x, y, k]) => punho(x, y, 0, k, ['#ffe9a0', '#e2a53c', '#a86f24'])).join('') + punho(23, 25, 0, 1.08, ['#fff4c4', '#f0bd4c', '#b5792a']),
  'sangue-quente': some(0.5, b(24, 27, 19, '#ff5a45')) + lo('M13 13Q9 9 13 4M24 9Q20 6 24 2M35 13Q31 9 35 4', '#ffe3d6', 2.2) + o('M24 43C10 34 6 27 7 20 8 13 17 11 24 18 31 11 40 13 41 20 42 27 38 34 24 43z', '#c1242c') + p('M24 39C13 32 9.5 26 10 21 11 16 17 15 24 22 31 15 37 16 38 21 38.5 26 35 32 24 39z', '#f2503f') + p('M13 21Q14 17.5 18 18.5L14.5 25z', '#ffd0bd') + lo('M8 28H17L20 22 25 34 29 26H40', '#fff3bd', 2),
  rasteira: lua(25, 17, 23, 10, 170, 9, AREIA) + bota(23, 21, -62, 1, ['#6f8fb0', '#46627f']) + nuvem([[9, 38, 4], [17, 42, 3.5], [35, 40, 4]], ['#a98a62', '#dcc39a', '#fff6df']) + estouro(39, 14, 6, OURO, 7),

  // ---- Lâmina ----
  'corte-duplo': fuso(5, 7, 43, 41, 8.5, ['#5a4aa8', '#c0b6f2', '#ffffff']) + fuso(43, 7, 5, 41, 8.5, ROSA) + estouro(24, 24, 9, ROSA, 8, 10),
  'lamina-de-veneno': nuvem([[13, 34, 6], [34, 36, 6.5], [24, 40, 6]], VERDE) + adaga(25, 24, 28, 1.5, ['#d8f58a', '#7cb82c']) + p('M31 8Q35 12 34 17L30 24z', '#f7ffd8') + [[12, 17, 3], [39, 24, 2.6], [8, 25, 1.8]].map(([x, y, r]) => bo(x, y, r, '#a5d93e') + b(x - 0.7, y - 0.9, r * 0.35, '#f7ffd8')).join(''),
  'passo-sombrio': `<ellipse cx="14" cy="38" rx="11" ry="5" fill="#21143b" stroke="#9f83d4" stroke-width="1.5"/><ellipse cx="33" cy="40" rx="12" ry="5" fill="#21143b" stroke="#9f83d4" stroke-width="1.5"/>` + some(0.4, vulto(14, 24, 0.8, ['#c4aeea', '#8f74c4'])) + l('M17 9Q25 4 31 9', '#f3dcff', 2) + vulto(33, 26, 1, ['#4a3570', '#2b1d47']) + p('M28 5 34 10 27 12z', '#f3dcff'),
  'leque-de-adagas': [-45, 45, -15, 15].map((a) => em(1, 24, a, 1, l('M8 0H17', '#e6d8ff', 2) + adaga(29, 0, 90, 0.82))).join(''),
  'cortina-de-fumaca': nuvem([[24, 13, 9], [12, 21, 8], [36, 21, 8], [11, 33, 8], [37, 33, 8], [24, 37, 8.5], [24, 25, 11]], ['#3b2a60', '#5d4690', '#8a70c0']) + p('M14 23 22 26.5 15 28.5zM34 23 26 26.5 33 28.5z', '#fff0b8', ` stroke="${TRACO}" stroke-width="1"`),
  'danca-do-vulto': `<ellipse cx="24" cy="36" rx="21" ry="8.5" fill="none" stroke="#e6d2ff" stroke-width="1.8" stroke-dasharray="9 5"/>` + vulto(24, 15, 0.72, ['#6d549f', '#46326f']) + vulto(11, 28, 0.8, ['#5a4488', '#36265a']) + vulto(37, 28, 0.8, ['#5a4488', '#36265a']) + fuso(4, 41, 44, 19, 5.5, ROSA) + estouro(24, 30, 6, ROSA, 7),
  ligeireza: lo('M2 12H13M2 22H9M3 32H12M8 42H19', '#ffffff', 2.2) + some(0.35, adaga(15, 30, 50, 1.25)) + some(0.6, adaga(20, 27, 50, 1.25)) + adaga(27, 23, 50, 1.35, ['#ffffff', '#b9c6f0']) + lua(24, 25, 20.5, 30, 135, 4.5, ['#6a78c0', '#cfdcff', '#ffffff']) + faisca(40, 9, 5, '#ffffff'),
  'marca-da-sombra': `<ellipse cx="24" cy="24" rx="21" ry="21" fill="none" stroke="#d9c2ff" stroke-width="1.6" stroke-dasharray="5 4"/>` + [0, 90, 180, 270].map((a) => em(24, 24, a, 1, o('M4-4C5-12-1-17-9-18-3-14-3-10-4-4z', '#2a1a48') + p('M2-6C2-11-1-14-4-15.5-1-12-1-9-1-6z', '#7758b0'))).join('') + bo(24, 24, 8, '#eadcff') + b(24, 24, 5, '#c22a58') + b(24, 24, 2.4, '#2a0d1f') + b(22.5, 22.3, 1.3, '#ffffff'),
  // ---- As da classe avançada ----
  'sentenca-do-rei': some(0.45, p('M17 2H31L36 40H12z', '#fff0b0')) + `<ellipse cx="24" cy="39" rx="19" ry="6" fill="none" stroke="${OURO[1]}" stroke-width="3"/>` + espada(24, 23, 180, 1.2) + o('M12 14 13 3 19 8 24 1.5 29 8 35 3 36 14z', OURO[1]) + p('M13 11H35V14H13z', OURO[0]) + bo(24, 10, 2, '#e2453a') + faisca(9, 28, 5) + faisca(39, 29, 4),
  'quatro-elementos': `<circle cx="24" cy="24" r="14" fill="none" stroke="#fff3bd" stroke-width="2" stroke-dasharray="6 5"/>` + bo(24, 10, 9, FOGO[0]) + chama(24, 11, 0.52) + bo(38, 24, 9, '#2f6fc4') + p('M38 17Q45 26 38 29 31 26 38 17z', '#cfeaff') + bo(24, 38, 9, '#7b6451') + pedra(24, 38, 0.85) + bo(10, 24, 9, '#5f9f94') + l('M4.5 21H13Q16 20 14.5 18M4.5 25H15M5 29H12Q14.5 30 13 31.5', '#ffffff', 1.8) + faisca(24, 24, 7, '#ffffff'),
  'navio-fantasma': some(0.45, b(24, 24, 20, '#9ff0d8')) + lo('M17 8V30M31 4V30', '#3d5a57', 1.8) + o('M8 11Q18 9 26 12 22 19 26 27 17 25 8 27 12 19 8 11z', '#d8fff0') + o('M28 7Q35 6 42 9 38 16 42 24 35 22 28 24 31 15 28 7z', '#b4ecdc') + o('M2 28 10 30H38L46 25Q43 39 34 41H14Q6 38 2 28z', '#3f7a72') + p('M5 33H42Q39 39 34 41H14Q9 39 5 33z', '#2a544f') + [14, 24, 34].map((x) => b(x, 34, 2, '#d6ff9a')).join('') + l('M3 43Q9 39 15 43T27 43 39 43 46 42', '#d8fff0', 2.4),
  'ipe-gigante': o('M20 45Q23 37 21 28L13 20 16 18 23 24V14H26V24L33 17 36 20 27 29Q26 38 30 45z', '#8a5a34') + nuvem([[13, 17, 8], [35, 17, 8], [24, 11, 9.5], [19, 21, 6.5], [31, 22, 6.5]], ['#d98a12', '#f7c325', '#ffed8a']) + folha(9, 33, 40, 0.55, ['#ffdf4d', '#d99a14']) + folha(39, 34, -35, 0.55, ['#ffdf4d', '#d99a14']) + folha(14, 42, 0, 0.45, ['#ffdf4d', '#d99a14']),
  'punho-da-montanha': o('M2 40 12 36 17 39 24 33 31 39 37 36 46 41 40 45H8z', '#8a7565') + l('M24 38 20 45M24 38 31 45', TRACO, 1.6) + o('M14 2H34L33 14Q39 16 38 24L35 34H31L29 31 26 36H21L19 32 16 34 11 33 9 22Q9 15 15 14z', '#a79f98') + p('M26 2H34L33 14Q39 16 38 24L35 34H31L29 31 26 36 27 16z', '#726a69') + l('M17 24V32M23.5 24V34M30 24V31M11 22Q23 27 37 22', TRACO, 1.8) + l('M18 6 21 10 19 13', '#ffb03c', 1.8) + pedra(6, 29, 0.55, 30) + pedra(42, 28, 0.6, 70) + faisca(40, 12, 4.5),
  'noite-sem-lua': b(24, 24, 21, '#150d28') + `<circle cx="24" cy="24" r="10.5" fill="#06030d" stroke="#c9a8ff" stroke-width="2.2"/>` + [0, 60, 120, 180, 240, 300].map((a) => em(24, 24, a, 1, lua(0, 0, 19.5, -28, 26, 5, ROSA))).join('') + p('M19 22 23 24 19 25zM29 22 25 24 29 25z', '#fff0fb') + faisca(9, 8, 3.5) + faisca(40, 40, 3),
};

// ---- Ataque simples, pelo tipo da arma ----
const ataque = {
  espada: l('M7 17Q12 8 22 5M41 26Q39 35 30 42', '#dcecfa', 2.6) + espada(23, 25, 45, 1.25) + faisca(39, 38, 5, '#ffffff'),
  cajado: em(22, 26, 42, 1, o('M-2-8H2V20H-2z', '#a8703f') + p('M0-8H2V20H0z', '#6f4527') + lo('M-6-9Q-8-20 0-20T6-9', '#f0bd4c', 2.4) + o('M-6.5-10H6.5L3-5H-3z', '#f0bd4c', 2)) + bo(32.5, 14, 5.2, '#69c3f2') + b(31, 12.5, 2, '#ffffff') + faisca(40, 28, 5, '#dff4ff') + faisca(18, 9, 5, '#dff4ff'),
  pistola: estouro(38, 20, 8, FOGO, 8) + pistola(20, 25, -8, 1.15),
  arco: em(24, 24, -35, 1, l('M-5-19-10 0-5 19', '#fff3d6', 1.4) + lo('M-5-19C6-17 9-8 8 0S6 17-5 19', '#a8703f', 3.6) + l('M-3-17.5C5-15 7-8 6.5-1', '#dba86c', 1.3) + o('M5.5-4H10V4H5.5z', '#f0bd4c', 2) + flecha(5, 0, 0, 0.95)),
  soqueira: estouro(34, 24, 12, OURO, 8, 10) + punho(20, 24, 0, 1.25, ['#dfe6ec', '#97a5b5', '#7b4a34']),
  adaga: fuso(8, 6, 42, 38, 6, ROSA) + adaga(21, 27, 45, 1.4),
};

const fundo = ([claro, medio, escuro]) => `<path d="M0 0H48V48H0z" fill="${escuro}"/><circle cx="24" cy="23" r="23" fill="${medio}"/><circle cx="23" cy="20" r="15" fill="${claro}" opacity=".5"/>`;
export const desenhoSkill = (id, classe) => fundo(CORES[classe] ?? CORES.peregrino) + (arte[id] ?? '');
export const desenhoAtaque = (tipo) => fundo(CORES.peregrino) + (ataque[tipo] ?? ataque.espada);
