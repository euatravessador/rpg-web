// A Fronteira vista de fora, pintada ponto a ponto por código: céu, serra, castelo, muralha, rio, ponte e ipês. Sem nenhum arquivo de imagem.
const TRAMA = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5); // mistura duas cores vizinhas em xadrez, como na arte de ponto
const cores = (texto) => texto.split(' ').map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const sorte = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

const CEU = cores('#3a78b8 #4f92cc #6cacdb #8dc3e4 #aed7ea #cfe6e8 #ece9d3 #fde3b0 #ffd394');
const NUVEM = cores('#a9bfdc #c6d5e6 #e3e8ea #fbf3e2 #fffcf2');
const LONGE = cores('#7fa3c4 #92b4cf #a9c6d8 #c5d8dc'), PERTO = cores('#5b8794 #6d9b9a #86ae9f #a5c3a8');
const MATO = cores('#1f4a42 #2c6148 #3f7c4c #5b9a50 #84b758 #b3d267'), GRAMA = cores('#4a8a4a #5fa04f #79b456 #97c662');
const PEDRA = cores('#6f6a78 #948a8a #b8ab9a #d6c9ae #eee2c4 #fff6de');
const BARRO = cores('#6d2f35 #96423a #bd5a42 #dc7c50 #f0a268'), AZUL = cores('#1d3f5e #28597a #357a93 #4d9dab #82c4c0');
const AGUA = cores('#1f6580 #2b8198 #3f9fae #67bfc0 #a5dfd3'), IPE = cores('#a8641c #cf8a1e #eab02c #f9cf47 #ffe67c #fff6b8'), TRONCO = cores('#3f2a2c #5e3d33 #7f5740');
const [TINTA] = cores('#26304f'), [LUZ] = cores('#ffdf8a');

function criarPincel(L, A) {
  const dados = new ImageData(L, A), d = dados.data;
  const ponto = (x, y, [r, g, b]) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= L || y >= A) return; const i = (y * L + x) * 4; d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255; };
  // t de 0 (escuro) a 1 (claro) dentro da escala de cores
  const tom = (x, y, escala, t) => ponto(x, y, escala[Math.max(0, Math.min(escala.length - 1, Math.round(t * (escala.length - 1) + TRAMA[(y & 3) * 4 + (x & 3)] * 0.8)))]);
  const ret = (x, y, l, a, cor) => { for (let j = 0; j < a; j++) for (let i = 0; i < l; i++) ponto(x + i, y + j, cor); };
  function bola(cx, cy, r, escala, achata = 1) { // copa de árvore ou nuvem, com a luz vindo do alto à esquerda
    cx = Math.round(cx); cy = Math.round(cy);
    for (let y = -Math.ceil(r * achata); y <= r * achata; y++) for (let x = -Math.ceil(r); x <= r; x++) {
      const u = x / r, v = y / (r * achata); if (u * u + v * v <= 1) tom(cx + x, cy + y, escala, 0.52 - u * 0.24 - v * 0.42);
    }
  }
  return { dados, d, ponto, tom, ret, bola };
}

function construcoes({ ponto, tom, ret }) {
  const pedra = (x, y, k) => (y % 5 === 0 || (x + (Math.floor(y / 5) % 2) * 4) % 8 === 0 ? -0.1 : 0) + (sorte(Math.floor((x + (Math.floor(y / 5) % 2) * 4) / 8) * 7 + Math.floor(y / 5) * 31 + k) - 0.5) * 0.12;
  function telhado(cx, base, l, a, escala) {
    for (let j = 0; j < a; j++) { const m = Math.round((l / 2) * ((j + 1) / a) ** 0.85); for (let i = -m; i <= m; i++) tom(cx + i, base - a + j, escala, 0.62 - (i / (m + 1)) * 0.42 - (j % 4 === 3 ? 0.18 : 0)); }
    ret(cx - Math.round(l / 2), base, l + 1, 1, escala[0]);
  }
  function bandeira(x, y, cor) { ret(x, y - 9, 1, 10, TINTA); for (let j = 0; j < 5; j++) ret(x + 1, y - 9 + j, 8 - (j === 2 ? 3 : Math.abs(j - 2) === 1 ? 1 : 0), 1, cor[j < 2 ? 3 : 2]); }
  function torre(cx, base, l, a, escala, telha = l * 1.15) {
    const m = l >> 1;
    for (let y = base - a; y < base; y++) for (let i = -m; i <= m; i++) tom(cx + i, y, PEDRA, 0.7 - (i / m) * 0.36 + pedra(cx + i, y, cx) - (y - base + a < 3 ? 0.25 : 0));
    for (let i = -m - 2; i <= m + 2; i++) for (let j = 0; j < 4; j++) if (j > 1 || (i + 40) % 4 < 2) tom(cx + i, base - a - 4 + j, PEDRA, 0.86 - (i / m) * 0.34 - (j === 3 ? 0.35 : 0));
    telhado(cx, base - a - 3, l + 5, Math.round(telha), escala);
    for (let y = base - a + 8; y < base - 8; y += 15) { ret(cx - 1, y, 2, 5, TINTA); ponto(cx - 1, y + 1, LUZ); }
  }
  function casa(x, base, l, a, escala) {
    for (let y = base - a; y < base; y++) for (let i = 0; i < l; i++) tom(x + i, y, PEDRA, 0.92 - (i / l) * 0.2 - (y - base + a < 2 ? 0.3 : 0));
    const t = Math.round(l * 0.42);
    for (let j = 0; j < t; j++) { const r = Math.round((t - j) * 0.55); for (let i = r - 2; i < l + 2 - r; i++) tom(x + i, base - a - t + j, escala, 0.75 - (i / l) * 0.3 - (j % 3 === 2 ? 0.2 : 0)); }
    for (let i = 3; i < l - 3; i += 6) { ret(x + i, base - a + 4, 2, 3, TINTA); if (sorte(x + i) > 0.4) ret(x + i, base - a + 4, 2, 2, LUZ); }
  }
  function muro(x0, x1, base, a) {
    for (let x = x0; x < x1; x++) { for (let y = base - a; y < base; y++) tom(x, y, PEDRA, 0.76 - ((y - base + a) / a) * 0.22 + pedra(x, y, 3) - (y - base + a === 2 ? 0.3 : 0)); if ((x + 4000) % 6 < 4) for (let j = 1; j < 4; j++) tom(x, base - a - j, PEDRA, 0.9 - (j === 1 ? 0.1 : 0)); }
  }
  return { torre, casa, muro, telhado, bandeira, pedra };
}

// L e A: tamanho em pontos da arte. cx: onde fica o castelo. agua: linha em que o rio encosta na muralha. margem: linha em que o rio acaba.
export function pintarCena(canvas, L, A, { cx, agua, margem }) {
  const pincel = criarPincel(L, A), { dados, d, ponto, tom, ret, bola } = pincel, { torre, casa, muro, bandeira, pedra } = construcoes(pincel);
  for (let y = 0; y < agua; y++) for (let x = 0; x < L; x++) { const sol = Math.max(0, 1 - Math.hypot((x - cx - 62) / 90, (y - agua + 50) / 70)); tom(x, y, CEU, (y / agua) ** 1.15 * 0.95 + sol * 0.3); }

  const serra = (base, alto, passo, escala, k) => {
    const h = (x) => base - alto * (0.55 + 0.3 * Math.sin(x / passo + k) + 0.2 * Math.sin(x / (passo * 0.43) + k * 2.3) + 0.06 * Math.sin(x / (passo * 0.13) + k));
    for (let x = 0; x < L; x++) { const y0 = Math.round(h(x - cx)), lado = h(x - cx + 3) - h(x - cx - 3); for (let y = y0; y < agua; y++) tom(x, y, escala, 0.45 - Math.max(-0.35, Math.min(0.35, lado * 0.09)) + ((y - y0) / alto) * 0.45); }
  };
  serra(agua - 22, 46, 34, LONGE, 1.2); serra(agua - 14, 26, 21, PERTO, 3.4);

  // morro do castelo, com mato
  for (let x = cx - 92; x < cx + 92; x++) { const h = Math.round(34 * Math.cos(((x - cx) / 92) * 1.45)); for (let y = agua - 14 - h; y < agua; y++) tom(x, y, GRAMA, 0.7 - (x - cx) / 230); }
  for (let i = 0; i < 46; i++) { const x = cx - 88 + sorte(i) * 176, h = 34 * Math.cos(((x - cx) / 92) * 1.45); bola(x, agua - 12 - h * (0.35 + 0.6 * sorte(i + 50)), 4 + sorte(i + 90) * 3, MATO); }

  // castelo
  const pe = agua - 40;
  torre(cx - 32, pe + 6, 11, 36, AZUL); torre(cx + 33, pe + 8, 11, 30, AZUL);
  muro(cx - 32, cx + 33, pe + 6, 24); torre(cx - 15, pe + 2, 13, 50, AZUL); torre(cx + 17, pe + 2, 11, 42, AZUL);
  torre(cx + 1, pe - 4, 19, 58, AZUL, 27); bandeira(cx + 1, pe - 92, BARRO); bandeira(cx - 15, pe - 66, BARRO); bandeira(cx + 33, pe - 38, BARRO); bandeira(cx - 32, pe - 46, BARRO);
  for (let j = 0; j < 12; j++) { const m = Math.min(4, Math.round(Math.sqrt(j) * 2)); ret(cx + 1 - m, pe - 6 + j, m * 2 + 1, 1, TINTA); }

  // casario atrás da muralha
  for (let k = -9; k < 26; k++) { const x = cx + k * 19 - 8 + Math.round(sorte(k + 3) * 6); if (Math.abs(x + 9 - cx) < 24) continue; casa(x, agua - 8, 15 + Math.round(sorte(k + 20) * 7), 22 + Math.round(sorte(k + 40) * 11) - Math.min(8, Math.abs(k)), sorte(k + 7) > 0.22 ? BARRO : AZUL); if (sorte(k + 9) > 0.45) bola(x + 18, agua - 22, 6, MATO); }

  // muralha e portão
  muro(0, L, agua, 21); for (let k = -4; k < 9; k++) { const x = cx + k * 62 + 31; if (Math.abs(x - cx) > 40) torre(x, agua, 15, 30, BARRO); }
  torre(cx - 19, agua, 15, 38, BARRO); torre(cx + 19, agua, 15, 38, BARRO); muro(cx - 12, cx + 13, agua, 29);
  for (let j = 0; j < 19; j++) { const m = Math.min(8, Math.round(Math.sqrt(j + 0.5) * 3.2)); for (let i = -m; i <= m; i++) ponto(cx + i, agua - 19 + j, j > 11 && Math.abs(i) < j - 9 ? LUZ : TINTA); }
  for (const x of [cx - 20, cx + 18]) { ret(x, agua - 28, 5, 13, BARRO[1]); ret(x, agua - 28, 1, 13, BARRO[2]); ret(x + 2, agua - 24, 1, 4, LUZ); ponto(x + 2, agua - 15, PEDRA[2]); }
  for (let i = 0; i < L / 9; i++) { const x = i * 9 + sorte(i + 5) * 8; if (Math.abs(x - cx) > 30) bola(x, agua - 2, 3 + sorte(i + 60) * 3.5, MATO, 0.8); }

  // rio, com a cidade refletida
  for (let y = agua; y < margem; y++) for (let x = 0; x < L; x++) {
    const f = (y - agua) / (margem - agua), onda = Math.round(Math.sin(y * 1.7 + x * 0.06) * (0.6 + f * 2.6)), i = (Math.max(0, agua - 1 - Math.round((y - agua) * 1.25)) * L + Math.max(0, Math.min(L - 1, x + onda))) * 4;
    tom(x, y, AGUA, 0.12 + f * 0.5); const p = (y * L + x) * 4, k = 0.5 - f * 0.34;
    for (let c = 0; c < 3; c++) d[p + c] = d[p + c] * (1 - k) + d[i + c] * k;
  }
  for (let i = 0; i < (margem - agua) * L * 0.012; i++) { const f = sorte(i + 11), y = agua + 3 + f * (margem - agua - 4), l = 3 + f * 9; ret(sorte(i + 300) * L, y, l, 1, AGUA[f > 0.5 ? 4 : 3]); }

  // margem de cá
  for (let x = 0; x < L; x++) { const topo = margem - Math.round(2 + 2 * Math.sin(x / 17) + Math.sin(x / 5)); ret(x, topo - 1, 1, 1, AGUA[4]); for (let y = topo; y < A; y++) tom(x, y, y < topo + 3 ? BARRO.slice(3).concat(PEDRA.slice(3)) : GRAMA, y < topo + 3 ? 0.6 : 0.95 - ((y - topo) / (A - margem + 8)) * 0.75 + (sorte(x * 3 + y * 91) - 0.5) * 0.12); }
  for (let i = 0; i < (A - margem) * L * 0.012; i++) { const x = sorte(i + 700) * L, y = margem + 5 + sorte(i + 900) * (A - margem - 5); for (const [a, b] of [[0, 0], [0, -1], [-1, -1], [1, -2]]) ponto(x + a, y + b, GRAMA[i % 2 ? 0 : 3]); if (i % 7 === 0) { const [flor] = [[IPE[4]], [NUVEM[4]], [BARRO[4]]][i % 3]; for (const [a, b] of [[4, -1], [3, -2], [5, -2], [4, -3]]) ponto(x + a, y + b, flor); ponto(x + 4, y - 2, BARRO[1]); } }

  // ponte e caminho, abrindo na direção de quem olha
  for (let y = agua; y < A; y++) {
    const f = y - agua, m = Math.round(9 + f * 0.3), fila = Math.floor(Math.log(1 + f / 10) * 7), rio = y < margem;
    for (let i = -m; i <= m; i++) {
      const lado = m - Math.abs(i), beira = 2 + f * 0.028, col = Math.floor((i / m) * 3.5 + (fila % 2) * 0.5 + 40);
      const junta = Math.floor(Math.log(1 + (f + 1) / 10) * 7) !== fila;
      if (lado < beira) tom(cx + i, y, PEDRA, (lado < 1 ? 0.35 : i < 0 ? 0.95 : 0.8) - (Math.floor(f / 6) % 3 === 0 ? 0.12 : 0));
      else tom(cx + i, y, PEDRA, 0.66 + (sorte(col * 13 + fila * 57) - 0.5) * 0.22 - (junta ? 0.18 : 0) - (lado < beira + 2 ? 0.16 : 0));
    }
    if (rio) for (let i = 1; i < 3 + f * 0.1; i++) { const p = (y * L + cx + m + i) * 4; if (cx + m + i < L) for (let c = 0; c < 3; c++) d[p + c] *= 0.72; }
  }

  // ipês nas beiras
  const ipe = (x, base, r) => {
    for (let y = 0; y < r * 2.4; y++) { const l = Math.max(2, r * 0.13 + (y > r * 2.1 ? (y - r * 2.1) * 0.8 : 0)), torto = Math.sin(y / r) * r * 0.12; for (let i = -l; i <= l; i++) tom(Math.round(x + i + torto), Math.round(base - r * 2.4 + y), TRONCO, 0.6 - (i / l) * 0.45); }
    const copa = base - r * 2.5;
    for (let i = 0; i < 30; i++) { const a = i * 2.4, q = Math.sqrt((30 - i) / 30), px = x + Math.cos(a) * r * 1.05 * q, py = copa + Math.sin(a) * r * 0.72 * q; bola(px, py + r * 0.12, r * 0.36, IPE.slice(0, 3)); bola(px, py, r * (0.28 + 0.1 * sorte(i)), IPE); }
    for (let i = 0; i < r * 1.6; i++) { const u = sorte(i + r) * 2 - 1; ponto(x + u * r * 1.4, base + (sorte(i + 77) - 0.3) * r * 0.5, IPE[3 + (i % 2)]); }
  };
  const alto = Math.min(30, (margem - 6) * 0.2);
  ipe(cx - Math.min(cx + 2, 92), margem + 12, alto); if (L - cx > 60) ipe(cx + Math.min(L - cx + 6, 116), margem + 6, alto * 0.86);

  canvas.width = L; canvas.height = A; canvas.getContext('2d').putImageData(dados, 0, 0);
}

// Nuvens numa camada própria: o CSS só empurra a imagem pronta.
export function pintarNuvens(canvas, L, A) {
  const { dados, bola } = criarPincel(L, A);
  for (let k = 0; k * 74 < L + 40; k++) {
    const x = k * 74 + sorte(k + 4) * 30, y = A * (0.16 + 0.68 * sorte(k * 5 + 2)), r = 7 + sorte(k + 8) * 8;
    for (let i = 0; i < 11; i++) { const u = (i / 10) * 2 - 1; bola(x + u * r * 2.5, y - (1 - u * u) * r * 0.55 * (0.5 + sorte(i + k * 11)), r * (0.35 + 0.62 * (1 - u * u)) * (0.75 + 0.35 * sorte(i * 3 + k)), NUVEM, 0.72); }
  }
  canvas.width = L; canvas.height = A; canvas.getContext('2d').putImageData(dados, 0, 0);
}

// Pedestal redondo de pedra, com um anel de ladrilho, para o boneco ficar em cima. Largura 96, altura 34; o centro do tampo fica em (48, 13).
export function pintarPedestal(canvas) {
  const { dados, tom } = criarPincel(96, 34);
  for (let y = 0; y < 34; y++) for (let x = 0; x < 96; x++) {
    const u = (x - 47.5) / 47, q = u * u; if (q > 1) continue;
    const meia = 12.5 * Math.sqrt(1 - q), topo = 13 - meia, beira = 13 + meia, r = Math.hypot(u, (y - 13) / 12.5);
    if (y >= topo && y <= beira) tom(x, y, r > 0.66 && r < 0.82 ? AZUL : PEDRA, r > 0.66 && r < 0.82 ? ((Math.atan2((y - 13) / 12.5, u) * 12) / Math.PI + 24) % 2 < 1 ? 0.85 : 0.5 : 0.93 - u * 0.12 - (r > 0.95 ? -0.1 : 0) - (Math.abs(r - 0.66) < 0.02 ? 0.3 : 0));
    else if (y > beira && y <= beira + 7) tom(x, y, PEDRA, 0.6 - u * 0.34 - (y > beira + 6 ? 0.3 : 0) - ((x + (y > beira + 3 ? 5 : 0)) % 11 === 0 ? 0.15 : 0));
  }
  canvas.width = 96; canvas.height = 34; canvas.getContext('2d').putImageData(dados, 0, 0);
}
