// Câmera do alto que segue o boneco, gira e aproxima; e prédios que ficam transparentes quando o tapam.
const INCLINA = 50 * Math.PI / 180, PERTO = 18, LONGE = 45, OLHO = 0.9;
const VISTO = 0.2; // opacidade do prédio que tapa

export function criarCamera(THREE, { distancia = 30 } = {}) {
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 400);
  const foco = new THREE.Vector3();
  let giro = 0, giroAlvo = 0, dist = distancia, distAlvo = distancia, tempo = 0;
  function por() {
    const h = Math.cos(INCLINA) * dist;
    camera.position.set(foco.x + Math.sin(giro) * h, foco.y + OLHO + Math.sin(INCLINA) * dist, foco.z + Math.cos(giro) * h);
    camera.lookAt(foco.x, foco.y + OLHO, foco.z); camera.updateMatrixWorld();
  }
  return {
    camera,
    get giro() { return giro; },
    get distancia() { return dist; },
    girar(r) { giroAlvo += r; },
    aproximar(f) { distAlvo = Math.min(LONGE, Math.max(PERTO, distAlvo * f)); },
    ir(p) { foco.copy(p); por(); },
    tamanho(l, a) { camera.aspect = l / a; camera.updateProjectionMatrix(); },
    // tremor: 0 a 1, dos poderes
    atualizar(dt, p, tremor = 0) {
      foco.lerp(p, 1 - Math.exp(-dt * 7));
      const k = 1 - Math.exp(-dt * 16); giro += (giroAlvo - giro) * k; dist += (distAlvo - dist) * k;
      por();
      if (tremor) { tempo += dt; camera.position.x += Math.sin(tempo * 91) * tremor * 0.16; camera.position.y += Math.cos(tempo * 77) * tremor * 0.16; camera.updateMatrixWorld(); }
    },
  };
}

export function criarTransparencia(THREE, obstrui) {
  const raio = new THREE.Raycaster(), alvo = new THREE.Vector3(), dir = new THREE.Vector3(), cima = new THREE.Vector3();
  const estado = obstrui.map((malha) => ({ malha, tapa: false, k: 1, ordem: malha.renderOrder }));
  let espera = 0;
  // Prédios opacos entre a câmera e um ponto.
  function entre(camera, ponto, malhas) {
    dir.copy(ponto).sub(camera.position); const d = dir.length();
    raio.set(camera.position, dir.divideScalar(d)); raio.near = 0; raio.far = d - 0.4;
    return raio.intersectObjects(malhas, false);
  }
  return {
    escondido: (camera, ponto) => entre(camera, ponto, estado.filter((e) => !e.tapa && !e.malha.userData.vazado).map((e) => e.malha)).length > 0,
    atualizar(dt, camera, pes, altura) {
      if ((espera -= dt) <= 0) {
        espera = 0.1;
        const tapando = new Set(); cima.setFromMatrixColumn(camera.matrixWorld, 1);
        for (const h of [0.1, 0.5, 0.95]) for (const a of entre(camera, alvo.copy(pes).addScaledVector(cima, altura * h), obstrui)) tapando.add(a.object);
        for (const e of estado) e.tapa = tapando.has(e.malha);
      }
      for (const e of estado) {
        const meta = e.tapa ? VISTO : 1;
        if (e.k === meta) continue;
        e.k += Math.sign(meta - e.k) * Math.min(Math.abs(meta - e.k), dt * 4);
        const m = e.malha.material; m.opacity = e.k; m.transparent = e.k < 1;
        e.malha.renderOrder = e.k < 1 ? 3 : e.ordem; // depois dos bonecos (2), senão a profundidade do prédio os apaga
      }
    },
  };
}
