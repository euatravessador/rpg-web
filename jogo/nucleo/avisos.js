// O que é escrito por cima da cena: nomes, balão de fala e aviso de área.
const pega = (id) => document.getElementById(id);

export function criarAvisos(THREE, camera, alturaBoneco) {
  const v = new THREE.Vector3(), cima = new THREE.Vector3();
  const nomes = new Map(); let vez = 0;
  const balao = pega('balao'), area = pega('area');
  let larg = 1, alt = 1, falante = null, resta = 0, lb = 0, ab = 0, some = 0;

  // Ponto da tela a uma certa altura do boneco (que está sempre de frente para a câmera).
  function naTela(m, h) {
    cima.setFromMatrixColumn(camera.matrixWorld, 1);
    v.copy(m.objeto.position).addScaledVector(cima, h).project(camera);
    return { x: (v.x + 1) / 2 * larg, y: (1 - v.y) / 2 * alt, z: v.z };
  }
  return {
    naTela,
    tamanho(l, a) { larg = l; alt = a; },
    nomear(m) { const e = document.createElement('span'); e.textContent = m.nome; e.style.visibility = 'hidden'; pega('rotulos').append(e); nomes.set(m, { e, visivel: false, tapado: false, n: nomes.size }); },
    falar(m, frase, segundos) {
      falante = m; resta = segundos;
      balao.firstElementChild.textContent = m.nome; balao.lastElementChild.textContent = frase; balao.hidden = false;
      lb = balao.offsetWidth; ab = balao.offsetHeight;
    },
    calar() { falante = null; balao.hidden = true; },
    get falante() { return falante; },
    area(qual) {
      area.textContent = qual === 'segura' ? 'Área segura' : 'Área de risco';
      area.className = `aparece ${qual}`; some = 3;
    },
    // escondido(m): diz se um prédio tapa o morador; conferido em rodízio, um nome por quadro
    atualizar(dt, escondido) {
      vez = (vez + 1) % Math.max(1, nomes.size);
      if (some > 0 && (some -= dt) <= 0) area.classList.remove('aparece');
      for (const [m, n] of nomes) {
        const p = naTela(m, 0), dentro = p.z < 1 && p.x > -40 && p.x < larg + 40 && p.y > -20 && p.y < alt + 20;
        if (dentro && (n.n === vez || !n.dentro)) n.tapado = escondido(m);
        n.dentro = dentro; const ve = dentro && !n.tapado;
        if (ve !== n.visivel) { n.visivel = ve; n.e.style.visibility = ve ? 'visible' : 'hidden'; }
        if (ve) n.e.style.transform = `translate3d(${p.x.toFixed(1)}px,${(p.y + 5).toFixed(1)}px,0) translateX(-50%)`;
      }
      if (!falante) return;
      if ((resta -= dt) <= 0) return this.calar();
      const p = naTela(falante, alturaBoneco + 0.2), x = Math.min(larg - lb - 12, Math.max(12, p.x - lb / 2)), y = Math.max(12, p.y - ab - 8);
      balao.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      balao.style.setProperty('--bico', `${Math.min(lb - 18, Math.max(18, p.x - x)).toFixed(1)}px`);
    },
  };
}
