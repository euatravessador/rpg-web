// Região 2, Areia. Cinco esboços: a cidade de barro branco e as quatro saídas, da mansa à proibida.
import { lin, mist, vezes, ruido, faixa, s01 } from './kit.js';

const AREIA = lin('#e3c68e'), CLARA = lin('#efdbab'), FUNDA = lin('#c99f64'), OCRE = lin('#bd8450'), VERM = lin('#a4643f'), CAL = lin('#f2e9d8'), CALE = lin('#d9c7a6'), MAD = lin('#8a6547'), MADE = lin('#5f4433'), ESC = lin('#4d392e');
const ARENITO = [lin('#a97a4f'), lin('#dcb684')], RUBRO = [lin('#8a5238'), lin('#c78a5c')], VELHA = [lin('#8f7c60'), lin('#cdb88f')], TURQ = lin('#4f9aa0'), TELHA = lin('#c26a4a'), ANIL = lin('#47689a'), OURO = lin('#dcae4e'), OSSO = lin('#efe5cd'), CACTO = [lin('#54795a'), lin('#8fab78')];
const manchas = (x, z, a = AREIA, b = CLARA, c = FUNDA) => { const n = ruido(x / 7 + 30, z / 7 + 30), m = ruido(x / 2.4 + 60, z / 2.4 + 60); return mist(mist(a, b, s01((n - 0.4) * 2.4)), c, s01((0.36 - n) * 2.6) * 0.55 + 0.12 * m); };
const naTrilha = (t, c, cor, x, z) => { const b = t.d(x, z) + (ruido(x * 1.1, z * 1.1) - 0.5) * 0.9; return mist(c, mist(vezes(cor, 0.88), cor, s01(-b * 1.3)), s01(0.5 - b * 2.2) * 0.85); };

const cacto = ({ forma, tubo, bola, matriz, altura, rnd }, x, z, h = 1.8, flor = true) => { // mandacaru não: cacto gordo de gomos, com flor no topo
  const y = altura(x, z), cor = (X, Y, Z) => mist(CACTO[0], CACTO[1], 0.5 + 0.5 * Math.sin(Math.atan2(X - x, Z - z) * 8)), r = 0.34;
  forma(tubo(16, 0.86), matriz(x, y - 0.1, z, 0, r, h, r), cor); forma(bola, matriz(x, y + h - 0.1, z, 0, r * 0.87, r * 0.75, r * 0.87), cor);
  if (h > 1.5) for (const s of [-1, 1]) { const b = y + h * (s > 0 ? 0.42 : 0.3), t = h * 0.42; forma(tubo(10, 1), matriz(x, b, z, 0, 0.15, 0.62, 0.15, 0, -s * 1.57), CACTO[0]); forma(tubo(12, 0.9), matriz(x + s * 0.62, b - 0.08, z, 0, 0.2, t, 0.2), CACTO[1]); forma(bola, matriz(x + s * 0.62, b + t - 0.1, z, 0, 0.19), CACTO[1]); }
  if (flor) for (let k = 0; k < 4; k++) forma(bola, matriz(x + Math.sin(k * 1.6) * 0.14, y + h + 0.16, z + Math.cos(k * 1.6) * 0.14, 0, 0.1, 0.07, 0.1), lin('#d9637a'));
};
const agave = ({ forma, tubo, matriz, altura }, x, z, s = 0.8) => { for (let k = 0; k < 13; k++) { const a = k * 2.4, i = 0.35 + 0.75 * (k / 13); forma(tubo(4, 0.05), matriz(x, altura(x, z), z, a, 0.13 * s, s * (1.15 - 0.02 * k), 0.05 * s, i), (X, Y, Z, n, v) => mist(lin('#5f8577'), lin('#b9c79a'), v)); } };
const vaso = ({ forma, bola, tubo, matriz, altura }, x, z, s = 0.4, cor = TELHA) => { const y = altura(x, z); forma(bola, matriz(x, y + s * 0.8, z, 0, s * 0.8, s, s * 0.8), cor); forma(tubo(12, 1.25), matriz(x, y + s * 1.6, z, 0, s * 0.4, s * 0.35, s * 0.4), cor); };

// Casa quadrada de barro caiado: platibanda, vigas aparentes, porta funda, janelinhas e, às vezes, cúpula, escada e toldo
function casa(A, x, z, w, d, h, o = {}) {
  const { caixa, quina, vara, forma, matriz, meia, tubo, local, pano, altura, rnd } = A, cal = (X, Y, Z, ny) => mist(CALE, CAL, 0.6 + 0.16 * Y + 0.3 * ny), y0 = o.y ?? altura(x, z);
  local(x, y0, z, o.r || 0, () => {
    caixa(0, -0.3, 0, w, h + 0.3, d, cal, 0, 0.2); quina(0, h - 0.02, 0, w - 0.5, 0.06, d - 0.5, vezes(CALE, 0.9)); // telhado reto
    for (const s of [-1, 1]) { caixa(0, h - 0.1, s * (d / 2 - 0.16), w, 0.5, 0.32, cal, 0, 0.12); caixa(s * (w / 2 - 0.16), h - 0.1, 0, 0.32, 0.5, d, cal, 0, 0.12); for (const t of [-1, 1]) caixa(s * (w / 2 - 0.2), h + 0.2, t * (d / 2 - 0.2), 0.42, 0.42, 0.42, cal, 0, 0.14); }
    for (let k = 0; k < Math.floor(w / 0.7); k++) vara([-w / 2 + 0.5 + k * 0.7, h - 0.32, d / 2 - 0.1], [-w / 2 + 0.5 + k * 0.7, h - 0.34, d / 2 + 0.34], 0.085, MAD, 8, 1);
    const px = o.porta ?? 0, pz = d / 2; if (o.porta !== null) { quina(px, 0, pz - 0.02, 0.95, 1.55, 0.08, ESC); forma(tubo(16, 1), matriz(px, 1.55, pz - 0.06, 0, 0.475, 0.12, 0.475, Math.PI / 2), ESC); quina(px, 0, pz + 0.04, 0.72, 1.5, 0.06, o.cor || TURQ); quina(px, 0, pz + 0.3, 1.2, 0.14, 0.5, CALE); }
    for (const jx of o.janelas || [w * 0.33]) { quina(jx, h * 0.52, pz, 0.62, 0.72, 0.06, o.cor || TURQ); quina(jx, h * 0.52 + 0.08, pz + 0.03, 0.44, 0.56, 0.05, ESC); }
    if (o.cupula) { forma(tubo(20, 1), matriz(0, h, 0, 0, o.cupula * 1.05, 0.3, o.cupula * 1.05), CAL); forma(meia, matriz(0, h + 0.28, 0, 0, o.cupula, o.cupula * 0.95, o.cupula), o.cupulaCor || cal); vara([0, h + o.cupula, 0], [0, h + o.cupula + 0.75, 0], 0.07, OURO); }
    if (o.escada) for (let k = 0; k < 7; k++) caixa(o.escada * (w / 2 + 0.4), -0.2, -d / 2 + 0.4 + (6 - k) * (d - 0.4) / 7, 0.9, 0.2 + (k + 1) * h / 7, (d - 0.4) / 7 + 0.12, cal, 0, 0.07);
    if (o.toldo) { const [tx, tw, cor] = o.toldo; for (const s of [-1, 1]) vara([tx + s * tw / 2, -0.1, pz + 1.5], [tx + s * tw / 2, 1.75, pz + 1.5], 0.07, MAD); for (let k = 0; k < 6; k++) quina(tx - tw / 2 + (k + 0.5) * tw / 6, 1.72, pz + 0.78, tw / 6, 0.07, 1.72, k % 2 ? OSSO : cor, 0, 0.2); }
    if (o.tapete) pano(o.tapete[0], h + 0.42, pz + 0.05, 1, 1.5, (X, Y, Z, ny, v) => (Math.abs(v + 0.5) < 0.17 ? OURO : o.tapete[1]), 0, 0, 0, 0.35);
    if (o.andar) casa(A, 0, 0, w * 0.62, d * 0.66, h * 0.72, { ...o.andar, y: h });
  });
}

const cidade = (() => {
  const rua = faixa([[-30, 3], [-12, 2], [0, 1], [12, 3], [30, 2]], 4.6), rua2 = faixa([[1, -34], [0, -14], [0, 0], [1, 14], [0, 34]], 4.2), P = { x: 0, z: 0, r: 7 };
  const piso = (x, z) => Math.min(rua.d(x, z), rua2.d(x, z), Math.hypot(x - P.x, z - P.z) - P.r);
  return {
    nome: 'Caiada', sub: 'Cidade principal', de: [-3, 3, 3, -3], semente: 12, fundo: '#e9d7ae', luz: { ceu: '#fff6e2', chao: '#e0c597', sol: '#ffeec6', brilho: 1.7, forca: 2.35 },
    altura: (x, z) => 0.5 * s01((piso(x, z) - 6) / 8) * ruido(x / 6 + 9, z / 6), cor: (x, z) => mist(manchas(x, z), lin('#ecd9b4'), s01(0.6 - piso(x, z)) * 0.8), mapa: (x, z) => ({ pedra: s01(0.5 - piso(x, z) * 0.8), onda: s01(piso(x, z) - 0.6) * 0.8 }),
    faz(A) {
      const { forma, matriz, tubo, anel, meia, caixa, quina, vara, rocha, pano, bandeira, rnd, veu, pontos, local, THREE, grupo, tempo } = A;
      // poço da praça: oito lados, água azul e cobertura de pano
      forma(tubo(8, 1), matriz(0, 0, 0, 0.39, 3, 0.35, 3), CALE); forma(tubo(8, 1), matriz(0, 0.3, 0, 0.39, 2.4, 0.55, 2.4), CAL); forma(tubo(8, 1), matriz(0, 0.32, 0, 0.39, 2.02, 0.56, 2.02), lin('#3f8f98')); forma(anel(0.1), matriz(0, 0.9, 0, 0, 2.2, 1.6, 2.2), TURQ);
      for (const [a, b] of [[-1.7, -1.7], [1.7, -1.7], [-1.7, 1.7], [1.7, 1.7]]) caixa(a, 0.3, b, 0.36, 2.9, 0.36, CAL, 0, 0.1); caixa(0, 3.1, 0, 4.1, 0.34, 4.1, CAL, 0, 0.14); forma(meia, matriz(0, 3.4, 0, 0, 1.6, 1.35, 1.6), TURQ); forma(tubo(8, 0.1), matriz(0, 4.7, 0, 0, 0.12, 0.8, 0.12), OURO);
      casa(A, -10.2, -8.6, 6.4, 5, 3.2, { porta: -1.2, janelas: [1.4, 2.4], andar: { porta: null, janelas: [0], cupula: 1.15, cupulaCor: ANIL }, toldo: [1.8, 2.4, TELHA] }); casa(A, 9.6, -9.4, 6.6, 5.2, 2.9, { cupula: 2, porta: 0, janelas: [-2.2, 2.2], cor: ANIL, tapete: [2.2, TELHA] });
      casa(A, 2.4 - 6, -14.6, 4.2, 3.6, 4.6, { porta: 0.7, janelas: [-1, 0.7], escada: 0, tapete: [-1, ANIL] }); casa(A, 5.4, -16.4, 4.4, 4, 3.4, { cor: TELHA, porta: 0, janelas: [-1.3, 1.3] });
      casa(A, -12.4, 9, 5.6, 4.6, 2.8, { r: 0.12, escada: -1, porta: -0.9, janelas: [1.2], cor: TELHA, toldo: [1.2, 2.3, ANIL] }); casa(A, 12, 9.6, 5.4, 4.8, 3, { r: -0.1, porta: 0.6, janelas: [-1.4], andar: { porta: null, janelas: [0.2] }, tapete: [-1.7, OURO] });
      casa(A, -14.5, -16.5, 6, 4.6, 3.4, { cupula: 1.5 }); casa(A, 14.8, -17, 5.4, 4.6, 4.2, { janelas: [-1.4, 1.4], escada: -1 }); casa(A, -5.8, 14.5, 4.4, 4, 2.6, { cupula: 1.2, cupulaCor: TURQ }); casa(A, 6.4, 15, 4.6, 4, 2.6, { cor: ANIL }); casa(A, -1, -21.5, 5, 4, 5.2, { cupula: 1.6, cupulaCor: ANIL }); casa(A, 17.6, -1.6 - 3, 4, 4, 2.6, {}); casa(A, -17.4, -2.6 - 2, 4.4, 4, 2.9, { cor: TELHA }); casa(A, 9.8, -23, 6, 4.5, 3, {}); casa(A, -9.6, -24, 5, 4.5, 3.6, { cupula: 1.4 });
      // feira de tendas coloridas
      for (const [x, z, c, r] of [[-7, 4.8, TELHA, 0.3], [7.2, 5.2, ANIL, -0.35], [6.8, -4.2, OURO, -0.7]]) local(x, 0, z, r, () => { for (const a of [-1.2, 1.2]) for (const b of [-0.8, 0.8]) vara([a, 0, b], [a, 1.9 - b * 0.25, b], 0.07, MAD); for (let k = 0; k < 6; k++) quina(-1.15 + k * 0.46, 1.86, 0, 0.46, 0.07, 2.1, k % 2 ? OSSO : c, 0, 0.12); caixa(0, 0, 0.2, 2.3, 0.75, 0.8, MAD, 0, 0.05); for (let k = 0; k < 7; k++) forma(A.bola, matriz(-0.9 + k * 0.3, 0.84, 0.2 + (k % 2) * 0.2, 0, 0.16), [TELHA, OURO, lin('#8d5a7a')][k % 3]); });
      for (const [x, z, s] of [[-4.6, -5.6, 0.45], [-5.4, -5.1, 0.3], [5.4, -5.9, 0.4], [-8.2, 6.4, 0.38], [8.8, 7, 0.45], [8.1, 7.4, 0.3], [-9.2, 5.9, 0.28], [12.7, -5.8, 0.42]]) vaso(A, x, z, s, rnd() < 0.5 ? TELHA : CALE); cacto(A, -5.4, 8, 1.5); cacto(A, 13.4, -5.4, 1.9); agave(A, 4.4, 8.6, 0.9); agave(A, -13.6, -4.4, 0.9); agave(A, 13.2, 5.6, 0.8);
      for (const [x, z, c] of [[-5.4, -4, ANIL], [5.2, 4.9 - 1.2, TELHA]]) bandeira(x, z, 3.7, c, { marca: OURO });
      for (let k = 0; k < 11; k++) { const t = (k + 0.5) / 11; pano(-7 + t * 14, 3.9 - Math.sin(t * 3.14) * 0.7, -6.6, 0.5, 0.5, [TELHA, OURO, TURQ, OSSO][k % 4]); } vara([-7, 3.9, -6.6], [0, 3.2, -6.6], 0.02, MADE); vara([0, 3.2, -6.6], [7, 3.9, -6.6], 0.02, MADE);
      veu({ cor: CLARA, forca: 0.3, corre: [2.2, 0.3] }); pontos({ n: 90, cor: [1, 0.92, 0.7], vel: [1.6, 0.05, 0.3], tam: 34, forca: 0.6 });
    },
  };
})();

const dunas = (() => {
  const t = faixa([[-30, 15], [-14, 11], [-4, 5], [2, -3], [-3, -11], [-2, -20], [8, -34]], 2.6), O = { x: 8.5, z: 4.6, rx: 5.6, rz: 4 }, oas = (x, z) => (Math.hypot((x - O.x) / O.rx, (z - O.z) / O.rz) - 1) * 4.4 + (ruido(x / 2, z / 2) - 0.5) * 0.8;
  const alt = (x, z) => { const u = x * 0.5 + z, on = (u / 9 + 1.2 * ruido(x / 14 + 3, z / 14)) % 1, f = ((on % 1) + 1) % 1, crista = f < 0.72 ? s01(f / 0.72) : s01((1 - f) / 0.28); return 2.7 * crista * s01((t.d(x, z) - 0.8) / 5) * s01((oas(x, z) - 0.6) / 5) - 1.1 * s01((0.7 - oas(x, z)) / 1.6); };
  return {
    nome: 'Dunas do Sopro', sub: 'Saída de cima, região verde', de: [-1, 5, 2, -3], semente: 5, altura: alt, luz: { ceu: '#fff8e8', chao: '#e6cd9d', sol: '#fff0cf', brilho: 1.75, forca: 2.3 }, barranco: lin('#d8ae6c'), forcaBarranco: 0.6,
    cor: (x, z) => { let c = manchas(x, z); c = mist(c, lin('#c6b070'), s01((1.9 - oas(x, z)) / 1.5) * 0.6); c = mist(c, vezes(FUNDA, 0.8), s01((0.5 - oas(x, z)) / 0.8)); return naTrilha(t, c, lin('#d8b77e'), x, z); }, mapa: (x, z) => ({ onda: s01(t.d(x, z)) * s01(oas(x, z) - 0.8) }),
    faz(A) {
      const { rocha, forma, matriz, tubo, macia, altura, vara, caixa, pano, agua, veu, pontos, corPedra, rnd, quina, local, bola } = A; agua(-0.42, lin('#3d8f98'), lin('#7cc4bd'));
      // arco natural de arenito por cima da trilha
      const cor = corPedra(ARENITO, 2.2); for (let k = 0; k <= 12; k++) { const a = Math.PI * (k / 12), x = -2.4 - Math.cos(a) * 4.5, y = Math.sin(a) * 4.4, g = 1.2 + 0.75 * Math.abs(Math.cos(a)) ** 2 + 0.2 * rnd(); forma(macia(2 * g * 0.8, 1.9, 2.3 * g * 0.7, 0.45), matriz(x, altura(x, -12) + y - 0.75, -12 + (rnd() - 0.5) * 0.3, 0.05, 1, 1, 1, 0, Math.PI / 2 - a), cor); }
      for (const [x, z, s] of [[-8.6, -11.2, 1.7], [4, -12.8, 1.5], [-7.6, -13.6, 1.2]]) rocha(x, z, s, ARENITO, { camadas: 2.2, mudas: 3 });
      for (const [x, z, s, h] of [[-11.4, 0.6, 1.5, 1.2], [11.2, -5.6, 1.9, 1.3], [-9.6, 14, 1.2, 1], [13.4, 11, 1.3, 1], [-14, -17, 2, 1.4], [12.6, -17, 2.4, 1.5]]) rocha(x, z, s, ARENITO, { camadas: 2.2, alto: h, mudas: 3 });
      for (const [x, z, h] of [[3.2, 9.4, 1.5], [13.7, 2.4, 2.3], [-8.4, 3.4, 1.9], [-6.6, -5.4, 1.4], [5.4, -7.4, 1.8], [11.6, 9.6, 1.4]]) cacto(A, x, z, h); for (const [x, z] of [[2.8, 2], [6.4, 9.6], [10.6, 0.2], [-4.6, 9.6], [-10, 8]]) agave(A, x, z, 0.85);
      for (let k = 0; k < 42; k++) { const a = rnd() * 6.3, x = O.x + Math.sin(a) * O.rx * 1.1, z = O.z + Math.cos(a) * O.rz * 1.12; if (Math.sin(a * 2.3) < -0.1) continue; for (let i = 0; i < 4; i++) forma(tubo(4, 0.05), matriz(x + (rnd() - 0.5) * 0.4, altura(x, z) - 0.1, z + (rnd() - 0.5) * 0.4, rnd() * 6, 0.05, 0.8 + rnd() * 0.6, 0.03, 0.25 * rnd()), (X, Y, Z, n, v) => mist(lin('#6b8a58'), lin('#c5c587'), v)); } // junco do oásis
      for (const [x, z, s] of [[5.4, 7.7, 0.5], [12, 7.2, 0.6], [4, 5.6, 0.36], [11.4, 1.5, 0.45]]) rocha(x, z, s, VELHA, { mudas: 2 });
      local(-9.4, altura(-9.4, 6.6), 6.6, 0.5, () => { for (const s of [-1, 1]) for (const e of [1.5, -1.5]) vara([s * 1.5, 0, e], [-s * 0.15, 2.3, e], 0.07, MAD); for (const s of [-1, 1]) for (let k = 0; k < 6; k++) quina(s * 0.72, 0.98, -1.25 + k * 0.5, 0.08, 2.5, 0.5, k % 2 ? OSSO : TELHA, 0, 0, s * 0.62); quina(0, 0.02, 0.1, 1.7, 0.08, 2.6, ANIL); caixa(1.9, 0, 1.4, 0.6, 0.5, 0.6, MAD, 0.4); }); vaso(A, -7, 8.3, 0.36);
      veu({ cor: CLARA, forca: 0.42, corre: [2.6, 0.5], escala: [10, 2.2] }); pontos({ n: 110, cor: [0.95, 0.74, 0.42], vel: [2, 0.1, 0.4], tam: 34, forca: 0.7 });
    },
  };
})();

const pontas = (() => { // três pirâmides afundadas e uma calçada reta e quebrada
  const t = faixa([[-34, -26], [-16, -9], [-6, -0.5], [4, 7], [16, 16], [34, 28]], 3.4), PIR = [[7, -6.4, 9.5, 7.6, 0.18, 0.1], [-10.4, 5.6, 6, 4.4, 0.7, -0.12], [-6.6, -17.4, 7, 5.2, 0.4, 0.08], [15.6, 6.6, 3.6, 2.8, 0.2, 0.16]];
  return {
    nome: 'Vale das Pontas', sub: 'Saída da direita, região laranja', de: [-3, -3, 3, 3], semente: 21, luz: { ceu: '#fbeedb', chao: '#d9b983', sol: '#ffdca0', brilho: 1.95, forca: 2.1, de: [-40, 36, 18] }, barranco: FUNDA,
    altura: (x, z) => { let h = 0.9 * ruido(x / 9 + 2, z / 9 + 7) * s01((t.d(x, z) - 0.5) / 4); for (const [a, b, s] of PIR) h += 1.5 * Math.exp(-(((Math.hypot(x - a, z - b) - s * 0.72) / 2) ** 2)) * s01((t.d(x, z) - 0.3) / 2.5) * (0.4 + ruido(x / 3, z / 3)); return h; },
    cor: (x, z) => mist(manchas(x, z, lin('#dcb878'), lin('#ebd19a'), lin('#bd8e54')), lin('#cbb48a'), s01(0.7 - t.d(x, z) * 1.2) * 0.9), mapa: (x, z) => ({ pedra: s01(0.35 - t.d(x, z) * 0.9 + (ruido(x / 2.6, z / 2.6) - 0.62) * 1.5), onda: s01(t.d(x, z)) }),
    faz(A) {
      const { forma, matriz, macia, caixa, quina, rocha, altura, local, vara, veu, pontos, corPedra, rnd, tubo, queda, bola } = A, cor = corPedra(VELHA, 1.3);
      for (const [x, z, s, h, r, incl] of PIR) local(x, altura(x, z) * 0.3 - 0.5, z, r, () => { // fiadas de bloco, com pedras faltando e ponta dourada
        const n = Math.round(h / 0.62); for (let k = 0; k < n; k++) { const w = s * 1.42 * (1 - k / n) + 0.35, y = k * h / n; forma(macia(w, h / n + 0.04, w, 0.07), matriz(incl * y, y, 0, 0, 1, 1, 1, 0, -incl), cor); if (k < n - 2) for (let i = 0; i < w / 1.05; i++) { if (rnd() < 0.3) continue; for (const e of [0, 1]) { const u = -w / 2 + 0.5 + i * 1.05; forma(macia(0.96, h / n * 0.96, 0.3, 0.06, true), e ? matriz(incl * y - w / 2 - 0.06, y + 0.02, u, Math.PI / 2) : matriz(incl * y + u, y + 0.02, w / 2 + 0.06, 0), (X, Y, Z, ny) => vezes(cor(X, Y, Z, ny), 0.94 + 0.16 * ruido(i * 3.3 + k, e * 9 + k * 2))); } } }
        forma(tubo(4, 0.03), matriz(incl * h, h - 0.1, 0, 0.785, 0.62, 0.95, 0.62), OURO);
      });
      // porta entalhada na maior, meio engolida
      local(7, altura(7, 0.6) - 0.5, -0.3, 0.18, () => { caixa(0, 0, 0, 3.4, 2.6, 1.6, cor); caixa(0, 2.5, 0.1, 3.9, 0.5, 1.8, cor); quina(0, 0.1, 0.79, 1.7, 1.9, 0.06, ESC); caixa(0, 0.2, 0.9, 1.3, 1.3, 0.3, VELHA[0]); forma(tubo(20, 1), matriz(0, 2.75, 1.02, 0, 0.28, 0.06, 0.28, Math.PI / 2), OURO); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) quina(s * 1.28, 0.6 + k * 0.6, 0.8, 0.3, 0.32, 0.05, vezes(VELHA[0], 0.72)); });
      for (const [x, z, h, rz] of [[-1.6, 8.6, 4.2, 0.1], [3.4, 13.2, 3.2, -0.24], [-9.4, -5.8, 3.8, -0.08], [1.6, -13, 4.6, 0.14]]) local(x, altura(x, z) - 0.4, z, 0.7, () => { forma(tubo(4, 0.72), matriz(0, 0, 0, 0.785, 0.72, h, 0.72, 0, rz), cor); forma(tubo(4, 0.02), matriz(-Math.sin(rz) * h, Math.cos(rz) * h, 0, 0.785, 0.52, 0.6, 0.52, 0, rz), OURO); for (let k = 0; k < 3; k++) quina(-Math.sin(rz) * h * (0.35 + k * 0.17), h * (0.35 + k * 0.17), 0.43, 0.28, 0.24, 0.06, vezes(VELHA[0], 0.65), 0, 0, rz); }); // obeliscos tortos
      local(-3, altura(-3, 14) + 0.2, 14.6, 1.1, () => { for (let k = 0; k < 3; k++) forma(tubo(14, 0.97), matriz(k * 1.75 - 1.7, 0.35, (k % 2) * 0.3, 0, 0.62, 1.6, 0.62, 0, -1.57 + 0.06 * k), cor); });
      for (let k = 0; k < 26; k++) { const x = -14 + rnd() * 30, z = -20 + rnd() * 34; if (t.d(x, z) < 0.6 || PIR.some(([a, b, s]) => Math.hypot(a - x, b - z) < s * 0.8)) continue; caixa(x, altura(x, z) - 0.25, z, 0.6 + rnd() * 0.6, 0.55 + rnd() * 0.3, 0.6 + rnd() * 0.4, cor, rnd() * 3, 0.08, 0.2 * rnd(), 0.2 * rnd()); }
      for (const [x, z, s] of [[13, 13.6, 1.4], [-14.6, -8, 1.8], [13.8, -15.6, 2]]) rocha(x, z, s, ARENITO, { camadas: 2, mudas: 3 }); cacto(A, 1.6, 2.6 + 9, 1.3, false); agave(A, -5.2, 6.4, 0.7);
      veu({ cor: lin('#efd49a'), forca: 0.5, corre: [3.4, 1.4], escala: [11, 2.4] }); pontos({ n: 150, cor: [0.92, 0.66, 0.34], vel: [3, 0.1, 1.2], tam: 32, forca: 0.7 });
    },
  };
})();

const garganta = (() => { // cânion vermelho em degraus, com a caverna lacrada no fundo
  const t = faixa([[4, 34], [5, 14], [9, 7], [3, 3], [-6, 1], [-9, -4.4], [-3, -7.6], [0, -10]], 2.7), P1 = (x) => 1 + 1.6 * Math.sin(x / 5), alto = (x, z) => 2.5 * s01((-0.8 - z + 0.5 * Math.sin(x / 2.1)) / 1.4 + (Math.abs(t.d(x, z)) < 0 ? 0 : 0));
  const rampa = (x, z) => { const h = 2.5 * s01((1.6 - z) / 5.6); return h; };
  const h = (x, z) => { const k = s01(1 - (t.d(x, z) - 0.2) / 1); return alto(x, z) * (1 - k) + rampa(x, z) * k + 0.35 * ruido(x / 3, z / 3) * (1 - k); };
  return {
    nome: 'Garganta Lacrada', sub: 'Saída de baixo, região vermelha', de: [3, 5, -1, -4], olho: 1.2, semente: 33, luz: { ceu: '#f4dcc6', chao: '#b9805a', sol: '#ffc58a', brilho: 1.9, forca: 1.95, de: [-34, 40, 30], sombra: 0.72 }, vinheta: 'rgba(70,26,14,0.34)', barranco: vezes(RUBRO[0], 1.15), altura: h,
    cor: (x, z) => naTrilha(t, manchas(x, z, lin('#c58a58'), lin('#d9a670'), lin('#a0603c')), lin('#dcb080'), x, z), mapa: (x, z) => ({ onda: 0.5 * s01(t.d(x, z)) }),
    faz(A) {
      const { paredao, rocha, caixa, quina, vara, forma, matriz, macia, tubo, anel, altura, local, queda, veu, pontos, corPedra, rnd, bola, chama } = A, cor = corPedra(RUBRO, 2);
      paredao([[-20, -14], [-12, -13.4], [-6, -14.6], [0, -15.6], [6, -14.4], [12, -13], [20, -13.6]], (x) => 9 + 1.5 * Math.sin(x), RUBRO, { camadas: 2, fundo: 3.6, passo: 2.2, falha: (x) => Math.abs(x) < 2.6 }); paredao([[-24, -19], [-10, -19.6], [4, -19], [20, -18]], 13, RUBRO, { camadas: 2, fundo: 5, passo: 2.6 });
      paredao([[-19, 0.8], [-10.4, 0.2]], 2.8, RUBRO, { camadas: 2, fundo: 2, passo: 1.7, base: -0.4 }); paredao([[-4.6, -1], [1, -1.6], [9, -0.6], [14, -1.2], [20, 0]], 2.8, RUBRO, { camadas: 2, fundo: 2, passo: 1.7, base: -0.4 }); paredao([[-13.4, 17], [-14, 8], [-13.8, 2]], (x, z) => 5 + Math.sin(z), RUBRO, { camadas: 2, fundo: 3, passo: 1.9 }); paredao([[14.6, 0], [14.4, 8], [15.4, 18]], (x, z) => 4.4 + Math.sin(z), RUBRO, { camadas: 2, fundo: 3, passo: 1.9 });
      // boca da caverna: moldura entalhada, laje redonda rachada, correntes e pedras escoradas
      local(0, 2.5, -13.2, 0, () => {
        quina(0, -0.3, -1.4, 6.6, 7.4, 1, ESC); for (const s of [-1, 1]) { caixa(s * 3.2, -0.3, 0, 1.5, 5.6, 1.9, cor, 0, 0.2); caixa(s * 3.2, 5.2, 0.1, 1.9, 0.7, 2.2, cor, 0, 0.16); for (let k = 0; k < 4; k++) { forma(anel(0.16), matriz(s * 3.2, 1.2 + k * 1.05, 0.98, 0, 0.32, 0.5, 0.32, Math.PI / 2), vezes(RUBRO[0], 0.75)); } } caixa(0, 5.7, 0, 8.4, 1.3, 2.3, cor, 0, 0.2); caixa(0, 6.9, 0, 5.4, 0.8, 1.9, cor, 0, 0.2);
        forma(tubo(28, 0.97), matriz(0, 2.6, -0.5, 0, 2.55, 0.9, 2.55, Math.PI / 2), corPedra(VELHA, 0)); for (const [r, c] of [[2.05, VELHA[0]], [1.2, VELHA[0]]]) forma(anel(0.05), matriz(0, 2.6, 0.42, 0, r, 1.6, r, Math.PI / 2), vezes(c, 0.7)); for (let k = 0; k < 8; k++) quina(Math.sin(k * 0.785) * 1.62, 2.6 + Math.cos(k * 0.785) * 1.62 - 0.15, 0.42, 0.2, 0.42, 0.08, vezes(VELHA[0], 0.6), 0, 0, -k * 0.785); forma(bola, matriz(0, 2.6, 0.4, 0, 0.5, 0.5, 0.2), TELHA);
        for (const [a, b] of [[[-3, 4.9, 1], [3, 0.7, 1]], [[3, 4.9, 1.1], [-3, 0.7, 1.1]]]) for (let k = 0; k < 15; k++) { const u = (k + 0.5) / 15; forma(anel(0.32), matriz(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * 3.14) * 0.3, 1.02, k % 2 ? 0 : 1.57, 0.2, 0.2, 0.3, Math.PI / 2 * (k % 2), 0.8), lin('#57504c')); }
      });
      for (const [x, z, s] of [[-2.4, -11.4, 1], [2.6, -11.3, 1.2], [3.7, -10.2, 0.7], [-3.9, -11.2, 0.8]]) rocha(x, z, s, RUBRO, { camadas: 2, mudas: 2 });
      for (const s of [-1, 1]) local(s * 4.6, altura(s * 4.6, -9), -9, 0, () => { caixa(0, -0.2, 0, 1, 1.1, 1, cor, 0, 0.1); forma(tubo(8, 1.4), matriz(0, 0.9, 0, 0, 0.42, 0.4, 0.42), ESC); chama(0, 1.2, 0, 0.9); });
      for (const [x, z, s, a] of [[-6.6, 6.4, 1.9, 1.3], [0.4, 9.6, 1.3, 1], [11, 11.6, 1.6, 1.1], [-9.8, 11.4, 1.5, 1], [10.8, 2.6, 1.2, 1.4], [-10.6, -8, 1.5, 1.2], [8, -6.6, 1.7, 1.2]]) rocha(x, z, s, RUBRO, { camadas: 2, alto: a, mudas: 4 });
      local(-1.4, altura(-1.4, 5.8), 5.8, 0.5, () => { for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { const w = 0.9 - Math.abs(k - 2.5) * 0.13, z = k * 0.55 - 1.4; vara([0, 0.1, z], [s * w, 0.65, z], 0.08, OSSO, 6); vara([s * w, 0.65, z], [s * w * 0.55, 1.3, z], 0.07, OSSO, 6, 0.3); } forma(bola, matriz(0, 0.35, 2.4, 0, 0.5, 0.42, 0.66), OSSO); for (const s of [-1, 1]) { forma(bola, matriz(s * 0.24, 0.5, 2.85, 0, 0.13), ESC); vara([s * 0.38, 0.6, 2.2], [s * 1, 1.15, 2.1], 0.11, OSSO, 6, 0.15); } });
      for (const [x, z, r] of [[1.2, -6, 0.2], [7.4, 8.8, -0.15]]) local(x, altura(x, z), z, 0, () => { vara([0, -0.2, 0], [r, 2.4, 0], 0.1, MADE); quina(r * 0.7, 1.4, 0.1, 1.5, 0.75, 0.12, MAD, 0, 0, r); for (const s of [-1, 1]) quina(r * 0.7, 1.72, 0.18, 0.9, 0.13, 0.05, lin('#a33a2c'), 0, 0, s * 0.6); });
      queda('areia', -6.2, -14.6, 9.4, -12.4, 2.4, 1.2); queda('areia', 7.4, -14.2, 9.2, -11.8, 2.4, 0.8); cacto(A, -8, 9, 1.3, false); agave(A, 12.2, 6.6, 0.8); veu({ cor: lin('#e0a870'), forca: 0.42, corre: [2, 1.8], escala: [8, 2.6] }); pontos({ n: 170, cor: [0.95, 0.55, 0.28], vel: [2.4, 0.2, 1.4], tam: 32, forca: 0.7 });
    },
  };
})();

const sumidouro = (() => { // funil de areia movediça, colosso caído e tempestade
  const F = { x: 1, z: -4, r: 10.5 }, d = (x, z) => Math.hypot(x - F.x, (z - F.z) * 1.12), ang = (x, z) => Math.atan2(z - F.z, x - F.x), t = faixa([[14, 34], [13, 18], [10.4, 10.6], [3, 8.8], [-6.4, 7.4], [-12, 1]], 2.6);
  return {
    nome: 'Sumidouro do Colosso', sub: 'Saída da esquerda, região proibida', de: [4, 2, -1, -3.4], semente: 44, luz: { ceu: '#e0c3a2', chao: '#7d5a44', sol: '#ffb46e', brilho: 1.7, forca: 1.6, de: [-38, 30, 8], sombra: 0.8 }, vinheta: 'rgba(58,26,20,0.52)', barranco: lin('#8d5f3f'),
    altura: (x, z) => { const r = d(x, z), e = 0.35 * Math.sin(ang(x, z) * 3 + r * 1.1); return r < F.r ? -5.4 * (1 - r / F.r) ** 0.85 + e * s01((F.r - r) / 3) * s01(r / 3) : 1.1 * ruido(x / 7, z / 7 + 4) * s01((r - F.r) / 4) * s01((t.d(x, z) - 0.4) / 3); },
    cor: (x, z) => { const r = d(x, z); let c = naTrilha(t, manchas(x, z, lin('#c4935c'), lin('#d6ab72'), lin('#9b6a42')), lin('#d0a474'), x, z); if (r < F.r + 0.6) { const e = 0.5 + 0.5 * Math.sin(ang(x, z) * 3 + r * 1.1 + 0.8); c = mist(mist(lin('#b07d4b'), lin('#ddb47c'), e), lin('#5e3b28'), s01(1 - r / 5.5) * 0.9); } return c; }, mapa: (x, z) => ({ onda: s01(d(x, z) - F.r) * s01(t.d(x, z)) }),
    faz(A) {
      const { THREE, grupo, tempo, rocha, caixa, quina, vara, forma, matriz, macia, tubo, anel, bola, altura, local, queda, veu, pontos, corPedra, rnd, meia } = A, cor = corPedra(VELHA, 1.6);
      // areia que gira e desce no funil
      { const g = new THREE.RingGeometry(0.6, F.r - 0.2, 72, 20).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + F.x, z = p.getZ(i) / 1.12 + F.z; p.setXYZ(i, x, altura(x, z) + 0.12, z); }
        const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: tempo }, vertexShader: 'varying vec2 v; void main() { v = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying vec2 v; uniform float t; void main() { vec2 q = v - vec2(${F.x.toFixed(1)}, ${F.z.toFixed(1)}); q.y *= 1.12; float r = length(q), a = atan(q.y, q.x), e = sin(a * 7.0 + r * 2.4 + t * 1.5) * 0.5 + sin(a * 13.0 + r * 3.7 + t * 2.4) * 0.3 + sin(a * 3.0 + r * 1.1 + t * 0.8) * 0.4; gl_FragColor = vec4(mix(vec3(0.34, 0.19, 0.10), vec3(0.88, 0.68, 0.42), smoothstep(-0.7, 0.8, e)), 0.42 * smoothstep(10.4, 8.6, r) * smoothstep(0.6, 2.2, r));\n#include <colorspace_fragment>\n}` })); m.renderOrder = 1; grupo.add(m); }
      // cabeça e mão do colosso, meio engolidas
      local(-5, -2.2, -10.6, 0.42, () => { // rosto virado para o céu
        const lista = (X, Y, Z, n, v) => vezes(mist(ANIL, VELHA[1], 0.35), 0.75 + 0.35 * ((v * 2.2 % 1 + 1) % 1 > 0.5)); forma(macia(4.3, 5.4, 4.2, 1.3), matriz(0, -0.2, 0, 0), cor); forma(macia(3, 1.5, 3.2, 0.7), matriz(0, -1, 0.7, 0), cor);
        for (const s of [-1, 1]) { for (let k = 0; k < 6; k++) forma(macia(1.7, 0.86, 3.6, 0.2), matriz(s * (2.55 + 0.06 * k), 3.9 - k * 0.88, -0.5, 0), k % 2 ? OURO : mist(ANIL, VELHA[1], 0.25)); forma(macia(1.25, 0.72, 0.5, 0.24, true), matriz(s * 0.98, 2.55, 1.86, 0), ESC); forma(bola, matriz(s * 0.98, 2.92, 2.2, 0, 0.24, 0.2, 0.16), [1.4, 0.5, 0.1], 'luz'); forma(macia(1.5, 0.3, 0.6, 0.13, true), matriz(s * 0.98, 3.35, 2, 0, 1, 1, 1, 0, -s * 0.14), cor); }
        forma(macia(0.8, 1.7, 0.95, 0.3), matriz(0, 1.5, 1.95, 0), cor); forma(macia(1.7, 0.3, 0.5, 0.14, true), matriz(0, 0.98, 2.02, 0), VELHA[0]); forma(macia(1.4, 0.26, 0.5, 0.12, true), matriz(0, 0.68, 2, 0), cor); forma(tubo(8, 0.7), matriz(0, -1.9, 2, 0, 0.5, 2.2, 0.5), OURO);
        forma(macia(5, 1.1, 4.3, 0.3), matriz(0, 4.3, -0.2, 0), OURO); forma(macia(4.4, 1, 3.8, 0.5), matriz(0, 5.2, -0.3, 0), mist(ANIL, VELHA[1], 0.25)); vara([0, 4.7, 1.9], [0, 6, 2.6], 0.3, OURO, 8, 0.5); vara([-0.5, 1.2, 2.25], [-1.9, 3.1, 2.1], 0.05, ESC, 5); vara([-1.2, 2.1, 2.2], [-0.4, 3.8, 2.1], 0.04, ESC, 5);
      }, 0.92, -0.72, 0.22);
      local(9.4, -1.2, -7.4, -0.7, () => { forma(macia(2.6, 3, 1.2, 0.4), matriz(0, -0.8, 0, 0, 1, 1, 1, 0.15, 0.1), cor); for (let k = 0; k < 4; k++) { const x = -0.98 + k * 0.65, l = [1.5, 2, 1.9, 1][k]; forma(macia(0.56, l, 0.6, 0.2, true), matriz(x - 0.2, 2, 0.35, 0, 1, 1, 1, 0.25, 0.1 - x * 0.1), cor); if (k < 3) forma(macia(0.52, l * 0.7, 0.56, 0.2, true), matriz(x - 0.4, 2 + l * 0.95, 0.85, 0, 1, 1, 1, 0.9, 0.1), cor); } forma(macia(0.62, 1.7, 0.62, 0.22, true), matriz(1.45, 0.6, 0.4, 0, 1, 1, 1, 0.3, -0.7), cor); });
      // costelas gigantes na beira
      for (let k = 0; k < 6; k++) { const a = 0.55 + k * 0.2, h = 4.4 - Math.abs(k - 2.5) * 0.7; local(F.x + Math.cos(a) * 11.2, 0, F.z + Math.sin(a) * 10, -a, () => { let p = [0, -0.6, 0]; for (let i = 1; i <= 6; i++) { const u = i / 6, q = [0.9 * Math.sin(u * 3) * 1.1 - u * u * 2.6, h * Math.sin(u * 1.75), 0]; vara(p, q, 0.46 * (1.1 - u * 0.8), OSSO, 8, 0.86); p = q; } }); }
      for (const [x, z, s, a] of [[-11.8, -9.6, 2.2, 1.5], [12.6, -13, 2.6, 1.6], [-12.4, 6.2, 1.5, 1.2], [6.8, 13, 1.3, 1], [-3.4, 12.4, 1.8, 1.2], [13.6, 5.4, 1.6, 1.5], [1.4, -19, 2.4, 1.5], [-10, -18, 2.6, 1.7]]) rocha(x, z, s, [lin('#6e4a37'), lin('#a97a55')], { camadas: 2, alto: a, mudas: 4 });
      for (const [x, z, h, rz] of [[-9.6, 2, 3.4, 0.25], [-3.6, 5.2, 2.3, -0.2], [11.2, 1.4, 3, 0.3]]) { forma(tubo(12, 0.9), matriz(x, altura(x, z) - 0.6, z, 0, 0.62, h, 0.62, 0, rz), cor); caixa(x - 0.9 - rz * h, altura(x, z) - 0.2, z + 1.4, 1.5, 0.6, 1.5, cor, rnd() * 2); }
      for (const [x, z] of [[4.8, 11.4], [-7.6, 9.8]]) local(x, altura(x, z), z, 0.1, () => { vara([-0.7, -0.2, 0], [0.7, 2, 0], 0.11, MADE); vara([0.7, -0.2, 0], [-0.7, 2, 0], 0.11, MADE); forma(bola, matriz(0, 1.75, 0.15, 0, 0.36, 0.34, 0.36), OSSO); for (const s of [-1, 1]) forma(bola, matriz(s * 0.13, 1.76, 0.46, 0, 0.09), ESC); });
      veu({ cor: lin('#c98f5c'), forca: 0.62, corre: [6, 2.4], escala: [13, 2.6], alto: 1, corte: 0.4 }); veu({ cor: lin('#e2b27c'), forca: 0.4, corre: [9, 3], escala: [10, 1.4], alto: 3, corte: 0.45 }); pontos({ n: 420, cor: [0.9, 0.56, 0.3], vel: [9, 0.4, 3.4], tam: 30, forca: 0.7, balanco: 0.8 });
    },
  };
})();
export const CENAS = [cidade, dunas, pontas, garganta, sumidouro];
