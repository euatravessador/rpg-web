// O boneco do jogador num canvas 2D, sem three.js: tela de criar e de escolher personagem.
import { CABELOS, CORES, ENFEITES, SOMBRA, PADRAO, CABECA } from './aparencia.js';

const Q = 192, guardado = new Map(), pedidos = new WeakMap(); // Q: pontos do quadro
// O que já veio fica; o que falhou sai, para tentar de novo no próximo pedido.
const uma = (chave, buscar) => { if (!guardado.has(chave)) { const p = buscar(); p.catch(() => guardado.delete(chave)); guardado.set(chave, p); } return guardado.get(chave); };
const url = (arq) => new URL(`./folhas/${arq}`, import.meta.url).href;
const imagem = (arq) => uma(arq, async () => { const i = new Image(); i.src = url(arq); await i.decode(); return i; });
const dados = (id) => uma(`${id}.json`, async () => { const r = await fetch(url(`${id}.json`)); if (!r.ok) throw new Error(`Boneco sem dados: ${id}`); return r.json(); });
const rascunho = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d', { willReadFrequently: true }); };
let corpo2d, fio2d, pronto2d;
const pontos = (g, img, x, w, h) => { g.clearRect(0, 0, w, h); g.drawImage(img, x, 0, w, h, 0, 0, w, h); return g.getImageData(0, 0, w, h); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

// Desenha { sexo, cabelo, cor } na direção 0 a 7 (S SO O NO N NE L SE). O canvas é quadrado, de lado múltiplo de 192.
// Vários pedidos para o mesmo canvas: vale o último. Devolve uma Promise que termina com o desenho feito.
export async function mostrarRetrato(canvas, { sexo = 'm', cabelo, cor } = {}, direcao = 0) {
  const vez = (pedidos.get(canvas) ?? 0) + 1; pedidos.set(canvas, vez);
  const id = sexo === 'f' ? 'aventureira' : 'aventureiro', corte = CABELOS.find((c) => c.id === cabelo && c.sexo === sexo)?.id ?? PADRAO[sexo];
  const [folha, fios, d] = await Promise.all([imagem(`${id}-retrato.webp`), imagem(`cabelo-${corte}.webp`), dados(id)]);
  if (pedidos.get(canvas) !== vez || !canvas.width) return;
  const { largura: W, altura: H, x: ax, y: ay } = CABECA, [cx, cy] = d.cabeca.parado[direcao][0], tons = [null, ...(CORES.find((c) => c.id === cor) ?? CORES[0]).tons, ...ENFEITES].map((h) => h && hex(h));
  const im = pontos(corpo2d ??= rascunho(Q, Q), folha, direcao * Q, Q, Q), f = pontos(fio2d ??= rascunho(W, H), fios, direcao * W, W, H).data, b = im.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // a mesma regra de GLSL_CABELO, em bonecos.js
    const px = x - ax + cx, py = y - ay + cy; if (px < 0 || py < 0 || px >= Q || py >= Q) continue;
    const k = (y * W + x) * 4, p = (py * Q + px) * 4, a = b[p + 3]; if (a > 128 && a < 242) continue; // passa na frente do cabelo
    const t = tons[Math.round(f[k] / 16)] ?? (a > 128 ? null : tons[Math.round(f[k + 1] / 16)]);
    if (t) b.set([...t, 255], p); else if (a > 128 && f[k + 2] > 128) for (let c = 0; c < 3; c++) b[p + c] *= SOMBRA[c];
  }
  for (let p = 3; p < b.length; p += 4) b[p] = b[p] > 128 ? 255 : 0;
  (pronto2d ??= rascunho(Q, Q)).putImageData(im, 0, 0);
  const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, canvas.width, canvas.height); g.drawImage(pronto2d.canvas, 0, 0, canvas.width, canvas.height);
}
