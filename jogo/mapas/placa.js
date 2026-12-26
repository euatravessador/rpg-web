// Placa pequena pendurada nas saídas: no arco dos portões das cidades e no portal de volta dos mapas.
// Gira com a câmera, para o texto se ler de qualquer lado, e entra em "obstrui": fica transparente quando tapa o jogador.
import { REGIOES, regiaoDe } from '../nucleo/regioes.js';

const CORES = ['#5f9a52', '#dd8a35', '#bf4038', '#8e2a2a'], AZUL = '#5b82a8'; // cima, direita, baixo, esquerda (a proibida); cidade
const CURTO = { serra: 'Serra', costa: 'Costa', campo: 'Campo', mata: 'Mata', dunas: 'Dunas', rochedos: 'Rochedos', tumbas: 'Tumbas', piramides: 'Pirâmides', fuligem: 'Fuligem', fumarolas: 'Fumarolas', brasa: 'Brasa', cratera: 'Vulcão', nevasca: 'Nevasca', geleira: 'Geleira', trincheira: 'Trincheiras', abismo: 'Abismo', alvorada: 'Alvorada' };
const POSTES = { capital: ['#7d5a3c', '#8fa0ae'], miragem: ['#a67c50', '#3f9a94'], cinzal: ['#57535a', '#d0632c'], alvorada: ['#8a725c', '#eef4fa'] }; // madeira ou ferro do portal de volta, e as pontas
const L = 512, A = 256, LARGA = 1.6, ALTA = LARGA * A / L, CORDA = 0.4, INC = -0.62; // tela do desenho; tábua no mundo; quanto ela pende da travessa; inclinada de frente para a câmera
const prontas = new WeakMap(); // por THREE: cada desenho é feito uma vez só

function desenho(THREE, id) {
  const regiao = regiaoDe(id), lado = regiao.mapas.findIndex(([m]) => m === id), [, , de, ate] = regiao.mapas[lado] || [], xis = lado === 3;
  const faixa = xis ? 'Não vá!' : CURTO[id] || regiao.nome, linha = lado < 0 ? 'Área segura' : `Nível ${de} a ${ate}`;
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = L; c.height = A;
  g.fillStyle = '#e3cda2'; g.fillRect(0, 0, L, A); g.fillStyle = CORES[lado] || AZUL; g.fillRect(0, 0, L, 126);
  g.strokeStyle = '#5a3d28'; g.lineWidth = 16; g.strokeRect(8, 8, L - 16, A - 16);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = g.lineCap = 'round';
  const escreve = (t, x, y, tinta, cabe) => { let tam = 100; do g.font = `900 ${tam}px system-ui, "Helvetica Neue", Arial, sans-serif`; while (g.measureText(t).width > cabe && (tam -= 2)); g.fillStyle = tinta; g.fillText(t, x, y); };
  escreve(faixa, xis ? 300 : 256, 72, '#fffaf0', xis ? 350 : 456); escreve(linha, 256, 188, '#38220f', 464);
  if (xis) { g.strokeStyle = '#fff3e4'; g.lineWidth = 20; g.beginPath(); g.moveTo(46, 42); g.lineTo(100, 100); g.moveTo(100, 42); g.lineTo(46, 100); g.stroke(); }
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8; return m;
}

// Junta caixas numa malha só. caixa(centro, tamanho, frente): frente = a face que leva o desenho; as outras usam a moldura escura.
function caixas(THREE, faz) {
  const partes = [], caixa = (cx, cy, cz, lx, ly, lz, { deita = 0, frente } = {}) => {
    const g = new THREE.BoxGeometry(lx, ly, lz), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) if (!frente || i < 16 || i > 19) uv.setXY(i, 0.1 + uv.getX(i) * 0.8, 0.004 + uv.getY(i) * 0.02); // 16 a 19: face +z
    partes.push(g.rotateX(deita).translate(cx, cy, cz)); return g;
  };
  faz(caixa);
  const g = new THREE.BufferGeometry(), ind = []; let n = 0;
  for (const p of partes) { ind.push(...Array.from(p.index.array, (i) => i + n)); n += p.attributes.position.count; }
  for (const k of ['position', 'normal', 'uv', 'color']) if (partes[0].attributes[k]) g.setAttribute(k, new THREE.Float32BufferAttribute(partes.flatMap((p) => [...p.attributes[k].array]), partes[0].attributes[k].itemSize));
  g.setIndex(ind); return g;
}
const semOpaco = (q) => { q.fragmentShader = q.fragmentShader.replace('#include <opaque_fragment>', 'gl_FragColor = vec4(outgoingLight, diffuseColor.a);'); };

// (x, y, z): meio do arco, na altura da travessinha de onde a placa pende.
// arco: { r: rumo de quem sai, meia: meia grossura do arco, braco: quanto o braço passa da placa, 0 se faltar }. A placa fica do lado do arco que a câmera vê; vista de lado, a travessinha
// encosta a ponta no arco e vira o braço que sustenta a placa para dentro. Sem arco, pende bem embaixo de (x, z).
export function criarPlaca(THREE, id, x, y, z, arco) {
  if (!prontas.has(THREE)) prontas.set(THREE, new Map());
  const braco = arco?.braco || 0, guarda = prontas.get(THREE); if (!guarda.has(id)) guarda.set(id, desenho(THREE, id));
  const g = caixas(THREE, (caixa) => {
    const m = ALTA / 2, cy = -CORDA - m * Math.cos(INC), cz = -m * Math.sin(INC); // o alto da tábua fica embaixo da travessa
    caixa(0, 0, 0, LARGA + 0.2 + 2 * braco, 0.1, 0.1); for (const s of [-0.6, 0.6]) caixa(s, -CORDA / 2, 0, 0.05, CORDA, 0.05);
    caixa(0, cy, cz, LARGA, ALTA, 0.08, { deita: INC, frente: true });
  });
  const mat = new THREE.MeshLambertMaterial({ map: guarda.get(id), emissive: 0xffffff, emissiveMap: guarda.get(id), emissiveIntensity: 0.12 }); mat.onBeforeCompile = semOpaco;
  const m = new THREE.Mesh(g, mat); m.name = `placa-${id}`; m.castShadow = true;
  const vira = (giro) => {
    m.rotation.y = giro;
    if (arco) { const k = -Math.cos(giro - arco.r), lado = k > -0.3 ? -1 : 1, d = lado * (arco.meia + 0.1 + (LARGA / 2 + 0.05 + braco) * Math.sqrt(1 - k * k)); m.position.set(x + Math.sin(arco.r) * d, y, z + Math.cos(arco.r) * d); } else m.position.set(x, y, z);
    m.updateMatrixWorld();
  };
  vira(0); m.onBeforeRender = (_r, _c, camera) => { const e = camera.matrixWorld.elements, giro = Math.atan2(e[8], e[10]); if (giro !== m.rotation.y) vira(giro); };
  return m;
}

// Portal de volta dos mapas: dois postes finos e uma travessa, com a placa da cidade no meio. gira: lado do mapa por onde se entra.
export function criarVolta(THREE, cidade, x, y, z, gira) {
  const [cor, ponta] = POSTES[cidade].map((c) => new THREE.Color(c)), ALTO = 3.3;
  const g = caixas(THREE, (caixa) => {
    const pinta = (p, c) => p.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: p.attributes.position.count }, () => [c.r, c.g, c.b]).flat(), 3));
    for (const s of [-2, 2]) { pinta(caixa(s, ALTO / 2, 0, 0.2, ALTO + 0.4, 0.2), cor); pinta(caixa(s, ALTO + 0.3, 0, 0.32, 0.2, 0.32), ponta); pinta(caixa(s, 0.12, 0, 0.36, 0.3, 0.36), ponta); }
    pinta(caixa(0, ALTO, 0, 4.5, 0.18, 0.18), cor);
  });
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }); mat.onBeforeCompile = semOpaco;
  const m = new THREE.Mesh(g, mat); m.name = 'portal-de-volta'; m.position.set(x, y, z); m.rotation.y = gira; m.castShadow = true;
  // Volta pelo lado: a placa sai para dentro do mapa, senão o poste da frente passa por cima do nome.
  return [m, criarPlaca(THREE, cidade, x, y + ALTO - 0.14, z, Math.abs(Math.sin(gira)) > 0.5 ? { r: gira + Math.PI, meia: 0, braco: 0.2 } : null)];
}
