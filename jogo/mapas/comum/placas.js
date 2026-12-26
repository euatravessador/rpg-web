// Placas das regiões 2 em diante: a mesma tábua de ../placa.js, com o texto dado pelo mapa.
// criarPlaca(THREE, quem, x, y, z): quem é um id de ../placa.js, um id de AVISOS ou { id, cor, titulo, linhas, xis }.
import { criarPlaca as daFloresta } from '../placa.js';

export const AVISOS = {
  dunas: { id: 'dunas', cor: '#5f9a52', titulo: 'ALERTA', linhas: ['Região verde', 'Nível 31 a 36'] },
  rochedos: { id: 'rochedos', cor: '#dd8a35', titulo: 'ALERTA', linhas: ['Região laranja', 'Nível 36 a 42'] },
  tumbas: { id: 'tumbas', cor: '#bf4038', titulo: 'ALERTA', linhas: ['Região vermelha', 'Nível 41 a 47'] },
  fuligem: { id: 'fuligem', cor: '#5f9a52', titulo: 'ALERTA', linhas: ['Região verde', 'Nível 54 a 59'] },
  fumarolas: { id: 'fumarolas', cor: '#dd8a35', titulo: 'ALERTA', linhas: ['Região laranja', 'Nível 59 a 65'] },
  brasa: { id: 'brasa', cor: '#bf4038', titulo: 'ALERTA', linhas: ['Região vermelha', 'Nível 64 a 70'] },
  cratera: { id: 'cratera', cor: '#8e2a2a', titulo: 'PERIGO', linhas: ['Não vá!', 'Nível 70 a 76'], xis: true },
  nevasca: { id: 'nevasca', cor: '#5f9a52', titulo: 'ALERTA', linhas: ['Região verde', 'Nível 78 a 83'] },
  geleira: { id: 'geleira', cor: '#dd8a35', titulo: 'ALERTA', linhas: ['Região laranja', 'Nível 83 a 89'] },
  trincheira: { id: 'trincheira', cor: '#bf4038', titulo: 'ALERTA', linhas: ['Região vermelha', 'Nível 88 a 94'] },
  abismo: { id: 'abismo', cor: '#8e2a2a', titulo: 'PERIGO', linhas: ['Não vá!', 'Nível 94 a 99'], xis: true },
  piramides: { id: 'piramides', cor: '#8e2a2a', titulo: 'PERIGO', linhas: ['Não vá!', 'Nível 47 a 52'], xis: true },
};
const prontas = new WeakMap(); // por THREE: placas iguais usam um desenho só

export function criarPlaca(THREE, quem, x, y, z) {
  const t = typeof quem === 'string' ? AVISOS[quem] : quem;
  if (!t) return daFloresta(THREE, quem, x, y, z);
  if (!prontas.has(THREE)) prontas.set(THREE, new Map());
  const guarda = prontas.get(THREE), m = daFloresta(THREE, t.xis ? 'mata' : 'cidade', x, y, z); // a tábua, os pés e o giro vêm de lá
  if (!guarda.has(t.id)) { const n = new THREE.CanvasTexture(escrever(t)); n.colorSpace = THREE.SRGBColorSpace; n.anisotropy = 8; guarda.set(t.id, n); }
  m.material.map = m.material.emissiveMap = guarda.get(t.id); m.name = `placa-${t.id}`;
  return m;
}
function escrever({ cor, titulo, linhas, xis }) { // tábua clareada pelo sol
  const L = 512, A = 384, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = L; c.height = A;
  ['#bc9c74', '#b4936b', '#c0a078', '#b29068'].forEach((t, i) => { g.fillStyle = t; g.fillRect(0, i * 96, L, 96); g.fillStyle = 'rgba(70,46,28,.5)'; g.fillRect(0, i * 96, L, 4); });
  g.strokeStyle = 'rgba(82,56,34,.2)'; g.lineWidth = 3; for (let i = 0; i < 26; i++) { const y = (i * 47) % A, x = (i * 131) % L; g.beginPath(); g.moveTo(x - 90, y); g.bezierCurveTo(x - 20, y + 7, x + 40, y - 7, x + 110, y + 2); g.stroke(); }
  g.fillStyle = cor; g.fillRect(14, 14, L - 28, 116); g.strokeStyle = '#5a3d28'; g.lineWidth = 16; g.strokeRect(8, 8, L - 16, A - 16); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const poe = (t, x, y, tam, tinta, borda, cabe) => { do g.font = `900 ${tam}px system-ui, "Helvetica Neue", Arial, sans-serif`; while (g.measureText(t).width > cabe && (tam -= 2)); g.lineWidth = 10; g.strokeStyle = borda; g.strokeText(t, x, y); g.fillStyle = tinta; g.fillText(t, x, y); };
  poe(titulo, xis ? 306 : 256, 76, 92, '#fffaf0', 'rgba(50,24,16,.75)', xis ? 360 : 450);
  if (xis) for (const [m, t] of [[30, '#3c1512'], [18, '#fff3e4']]) { g.strokeStyle = t; g.lineWidth = m; g.lineCap = 'round'; g.beginPath(); g.moveTo(44, 38); g.lineTo(104, 108); g.moveTo(104, 38); g.lineTo(44, 108); g.stroke(); }
  linhas.forEach((t, i) => poe(t, 256, linhas.length > 1 ? 192 + i * 106 : 250, i ? 84 : 78, '#38220f', 'rgba(255,238,205,.7)', 456));
  return c;
}
