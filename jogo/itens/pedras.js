// As três pedras do Aprimorador. A arte é do dono (pedras-arte.js); aqui entram só a luz e as faíscas.
import { ARTE } from './pedras-arte.js';

export const IDS = Object.keys(ARTE);
const imagens = Object.fromEntries(IDS.map((id) => { const i = new Image(); i.src = ARTE[id]; return [id, i]; }));
export const pronto = Promise.all(IDS.map((id) => imagens[id].decode())); // as três já podem ser desenhadas
const TAU = Math.PI * 2;

// Pontos claros da arte, onde a luz acende e apaga: x, y, fase, tamanho. A Bless não brilha.
const LUZES = {
  soul: { ritmo: 1.3, forca: 0.55, pontos: [[74, 56, 0, 15], [192, 71, 2.3, 13], [130, 22, 4.1, 10], [36, 86, 5.3, 9]] },
  esmeralda: { ritmo: 2, forca: 1, pontos: [[58, 32, 0, 36], [183, 185, 1.5, 28], [199, 225, 3, 22], [128, 22, 4.2, 18], [168, 82, 5.4, 22], [56, 118, 2.2, 18], [112, 168, 3.7, 20], [205, 60, 0.8, 18], [74, 214, 4.9, 16]] },
};
function luz(x, [px, py, fase, tam], t, { ritmo, forca }) {
  const k = Math.max(0, Math.sin(t * ritmo + fase)) ** 2 * forca; if (k < 0.03) return;
  const g = x.createRadialGradient(px, py, 0, px, py, tam); g.addColorStop(0, `rgba(255,255,255,${0.75 * k})`); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.beginPath(); x.arc(px, py, tam, 0, TAU); x.fill();
  const n = tam * (0.6 + 0.5 * k); x.fillStyle = `rgba(255,255,255,${k})`; x.beginPath();
  for (let i = 0; i < 8; i++) { const r = i % 2 ? n * 0.1 : n, a = i * TAU / 8; x.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r); }
  x.fill();
}

const giro = document.createElement('canvas'); giro.width = giro.height = 116; // o redemoinho da Soul, solto para rodar
function desenhar(c, id, t) {
  const x = c.getContext('2d'), img = imagens[id], e = c.width / 256; x.scale(e, e); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, 256, 256);
  if (id === 'soul') {
    const z = giro.getContext('2d'), m = z.createRadialGradient(58, 58, 26, 58, 58, 57);
    m.addColorStop(0, '#000'); m.addColorStop(1, '#0000');
    z.setTransform(1, 0, 0, 1, 0, 0); z.globalCompositeOperation = 'copy'; z.translate(58, 58); z.rotate(t * 0.45); z.drawImage(img, -131, -118, 256, 256);
    z.setTransform(1, 0, 0, 1, 0, 0); z.globalCompositeOperation = 'destination-in'; z.fillStyle = m; z.fillRect(0, 0, 116, 116);
    x.drawImage(giro, 73, 60);
  }
  for (const p of LUZES[id]?.pontos ?? []) luz(x, p, t, LUZES[id]);
}

// Canvas quadrado com a pedra; antes de `pronto` sai vazio. `tempo` em segundos anima Soul e Esmeralda; a Bless é parada.
export function icone(id, lado = 64, tempo = 0) {
  const img = imagens[id]; if (!img) throw new Error(`Pedra desconhecida: ${id}`);
  const c = document.createElement('canvas'); c.width = c.height = lado;
  desenhar(c, id, tempo); return c;
}
