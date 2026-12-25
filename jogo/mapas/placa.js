// Placas de madeira dos portões e da chegada dos mapas. Giram com a câmera, para o texto se ler de qualquer lado.
const TEXTOS = {
  serra: { cor: '#5f9a52', titulo: 'ALERTA', linhas: ['Região verde', 'Nível 1 a 7'] },
  costa: { cor: '#dd8a35', titulo: 'ALERTA', linhas: ['Região laranja', 'Nível 7 a 15'] },
  campo: { cor: '#bf4038', titulo: 'ALERTA', linhas: ['Região vermelha', 'Nível 12 a 22'] },
  mata: { cor: '#8e2a2a', titulo: 'PERIGO', linhas: ['Não vá!', 'Nível 22 a 30'], xis: true },
  cidade: { cor: '#5b82a8', titulo: 'CIDADE', linhas: ['Área segura'] },
};
const L = 512, A = 384, LARGA = 2.5, ALTA = LARGA * A / L; // tela do desenho e tamanho da tábua no mundo
const prontas = new WeakMap(); // por THREE: a mesma placa dos dois lados do portão usa um desenho só

function desenho(THREE, id) {
  const { cor, titulo, linhas, xis } = TEXTOS[id], c = document.createElement('canvas'), g = c.getContext('2d'); c.width = L; c.height = A;
  ['#b08d65', '#a98560', '#b59269', '#a78260'].forEach((t, i) => { g.fillStyle = t; g.fillRect(0, i * 96, L, 96); g.fillStyle = 'rgba(70,46,28,.55)'; g.fillRect(0, i * 96, L, 4); });
  g.strokeStyle = 'rgba(82,56,34,.22)'; g.lineWidth = 3;
  for (let i = 0; i < 26; i++) { const y = (i * 47) % A, x = (i * 131) % L; g.beginPath(); g.moveTo(x - 90, y); g.bezierCurveTo(x - 20, y + 7, x + 40, y - 7, x + 110, y + 2); g.stroke(); }
  g.fillStyle = cor; g.fillRect(14, 14, L - 28, 116);
  g.strokeStyle = '#5a3d28'; g.lineWidth = 16; g.strokeRect(8, 8, L - 16, A - 16);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const escreve = (t, x, y, tam, tinta, borda, cabe) => { do g.font = `900 ${tam}px system-ui, "Helvetica Neue", Arial, sans-serif`; while (g.measureText(t).width > cabe && (tam -= 2)); g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = borda; g.strokeText(t, x, y); g.fillStyle = tinta; g.fillText(t, x, y); };
  escreve(titulo, xis ? 306 : 256, 76, 92, '#fffaf0', 'rgba(50,24,16,.75)', xis ? 360 : 450);
  if (xis) for (const [m, t] of [[30, '#3c1512'], [18, '#fff3e4']]) { g.strokeStyle = t; g.lineWidth = m; g.lineCap = 'round'; g.beginPath(); g.moveTo(44, 38); g.lineTo(104, 108); g.moveTo(104, 38); g.lineTo(44, 108); g.stroke(); }
  linhas.forEach((t, i) => escreve(t, 256, linhas.length > 1 ? 192 + i * 106 : 250, i ? 84 : 78, '#38220f', 'rgba(255,238,205,.7)', 456));
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8; return m;
}

// Devolve a malha com os pés em (x, y, z). Entra em "obstrui": fica transparente quando tapa o jogador.
export function criarPlaca(THREE, id, x, y, z) {
  if (!prontas.has(THREE)) prontas.set(THREE, new Map());
  const guarda = prontas.get(THREE); if (!guarda.has(id)) guarda.set(id, desenho(THREE, id));
  const pos = [], nor = [], uv = [], ind = [], INC = -0.62, c = Math.cos(INC), s = Math.sin(INC), ALTO = 1.95; // a tábua se deita para trás, de frente para a câmera
  const caixa = (cx, cy, cz, lx, ly, lz, deita, frente) => {
    for (const [n, a, b] of [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]]]) {
      const k = pos.length / 3, arte = frente && n[2] === 1;
      for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const p = [0, 1, 2].map((i) => (n[i] + a[i] * (2 * u - 1) + b[i] * (2 * v - 1)) * [lx, ly, lz][i] / 2), q = deita ? [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c] : p, m = deita ? [n[0], n[1] * c - n[2] * s, n[1] * s + n[2] * c] : n;
        pos.push(cx + q[0], cy + q[1], cz + q[2]); nor.push(...m); uv.push(...(arte ? [u, v] : [0.1 + u * 0.8, 0.004 + v * 0.012])); // as outras faces usam a moldura escura
      }
      ind.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
  };
  for (const w of [-0.8, 0.8]) caixa(w, ALTO / 2 - 0.1, -0.12, 0.16, ALTO + 0.3, 0.16);
  caixa(0, ALTO, 0, LARGA, ALTA, 0.12, true, true);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ind);
  const mat = new THREE.MeshLambertMaterial({ map: guarda.get(id), emissive: 0xffffff, emissiveMap: guarda.get(id), emissiveIntensity: 0.12 });
  mat.onBeforeCompile = (q) => { q.fragmentShader = q.fragmentShader.replace('#include <opaque_fragment>', 'gl_FragColor = vec4(outgoingLight, diffuseColor.a);'); };
  const m = new THREE.Mesh(g, mat); m.name = `placa-${id}`; m.position.set(x, y, z); m.castShadow = true;
  m.onBeforeRender = (_r, _c, camera) => { const e = camera.matrixWorld.elements; m.rotation.y = Math.atan2(e[8], e[10]); m.updateMatrixWorld(); };
  return m;
}
