// O que é escrito por cima da cena: nomes, balão de fala e aviso de área.
const pega = (id) => document.getElementById(id);

export function criarAvisos(THREE, camera, alturaBoneco) {
  const v = new THREE.Vector3(), cima = new THREE.Vector3();
  const nomes = new Map(); let vez = 0;
  const balao = pega('balao'), area = pega('area');
  const borda = { c: 0, d: 0, b: 0, e: 0 }; // recortes da tela: cima, direita, baixo, esquerda
  let larg = 1, alt = 1, falante = null, resta = 0, lb = 0, ab = 0, some = 0;

  // Ponto da tela a uma certa altura do boneco (que está sempre de frente para a câmera).
  function naTela(m, h) {
    cima.setFromMatrixColumn(camera.matrixWorld, 1);
    v.copy(m.objeto.position).addScaledVector(cima, h).project(camera);
    return { x: (v.x + 1) / 2 * larg, y: (1 - v.y) / 2 * alt, z: v.z };
  }
  function avisar(texto, classe = 'recado', segundos = 3) { area.textContent = texto; area.className = `aparece ${classe}`; some = segundos; }
  return {
    naTela, avisar,
    tamanho(l, a) {
      larg = l; alt = a;
      const s = getComputedStyle(pega('recorte'));
      borda.c = parseFloat(s.paddingTop) || 0; borda.d = parseFloat(s.paddingRight) || 0; borda.b = parseFloat(s.paddingBottom) || 0; borda.e = parseFloat(s.paddingLeft) || 0;
      if (falante) { lb = balao.offsetWidth; ab = balao.offsetHeight; }
    },
    nomear(m) { const e = document.createElement('span'); e.textContent = m.nome; e.style.visibility = 'hidden'; pega('rotulos').append(e); nomes.set(m, { e, visivel: false, tapado: false, cruza: false, n: nomes.size, l: e.offsetWidth, a: e.offsetHeight }); },
    esquecer() { for (const { e } of nomes.values()) e.remove(); nomes.clear(); this.calar(); }, // trocou de mapa
    falar(m, frase, segundos) {
      falante = m; resta = segundos;
      balao.firstElementChild.textContent = m.nome; balao.lastElementChild.textContent = frase; balao.hidden = false;
      lb = balao.offsetWidth; ab = balao.offsetHeight;
    },
    calar() { falante = null; balao.hidden = true; },
    get falante() { return falante; },
    area(qual) {
      avisar(qual === 'segura' ? 'Área segura' : 'Área de risco', qual);
    },
    // escondido(m): diz se um prédio tapa o morador; conferido em rodízio, um nome por quadro
    atualizar(dt, escondido, heroi) {
      vez = (vez + 1) % Math.max(1, nomes.size);
      if (some > 0 && (some -= dt) <= 0) area.classList.remove('aparece');
      const pe = naTela(heroi, 0), topo = naTela(heroi, alturaBoneco), meio = (pe.y - topo.y) * 0.32;
      for (const [m, n] of nomes) {
        const p = naTela(m, 0), dentro = p.z < 1 && p.x > borda.e && p.x < larg - borda.d && p.y > 0 && p.y + 5 + n.a < alt - borda.b;
        if (dentro && (n.n === vez || !n.dentro)) n.tapado = escondido(m);
        n.dentro = dentro;
        const x = Math.min(larg - borda.d - 6 - n.l / 2, Math.max(borda.e + 6 + n.l / 2, p.x)), y = p.y + 5;
        const folga = n.cruza ? 5 : 1; // depois de sumir só volta com sobra, para não piscar
        n.cruza = Math.abs(x - pe.x) < n.l / 2 + meio + folga && y < pe.y + folga && y + n.a > topo.y - folga;
        const ve = dentro && !n.tapado && !n.cruza && m !== falante;
        if (ve !== n.visivel) { n.visivel = ve; n.e.style.visibility = ve ? 'visible' : 'hidden'; }
        if (ve) n.e.style.transform = `translate3d(${(x - n.l / 2).toFixed(1)}px,${y.toFixed(1)}px,0)`;
      }
      if (!falante) return;
      if ((resta -= dt) <= 0) return this.calar();
      const p = naTela(falante, alturaBoneco + 0.2), x = Math.min(larg - borda.d - lb - 12, Math.max(borda.e + 12, p.x - lb / 2)), y = Math.max(borda.c + 12, p.y - ab - 8);
      balao.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      balao.style.setProperty('--bico', `${Math.min(lb - 18, Math.max(18, p.x - x)).toFixed(1)}px`);
    },
  };
}
