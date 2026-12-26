// Monstros 2D dentro do mundo 3D, com a mesma forma de jogo/personagem/corpo/bonecos.js (docs/CONTRATOS.md).
// As folhas nascem em ferramentas/. Cada quadro é recortado: [folha, x, y, largura, altura, dx, dy] a partir dos pés.
import { ESPECIES } from './especies.js';
import { direcaoVista } from '../personagem/corpo/bonecos.js';

const PONTO = 1.8 / 97;  // tamanho de um ponto do quadro no mundo, igual ao dos bonecos
const ADIANTE = 0.35, OLHAR = Math.sin(50 * Math.PI / 180), SOME = 0.5; // folga de profundidade para o pé; câmera do jogo; segundos para sumir depois de cair
const DESENHADA = [0, 1, 2, 3, 4, 3, 2, 1]; // NE, L e SE são o espelho de NO, O e SO

// Até a folha chegar o corpo já responde com estes tempos, iguais em toda espécie (ESTADOS em ferramentas/bicho.js).
const PADRAO = { sombra: 0.7, estados: { parado: { quadros: 4, fps: 5 }, andando: { quadros: 6, passo: 2, ritmo: [1, 2] }, ataque: { quadros: 6, fps: 11, uma: true, acerto: 3 }, cai: { quadros: 5, fps: 9, uma: true } } };

let fabrica; // uma só para o jogo todo: as espécies em uso são contadas de um mapa para o outro
export const carregarMonstros = async (THREE) => (fabrica ??= criarFabrica(THREE));

function criarFabrica(THREE) {
  const carregador = new THREE.TextureLoader(), url = (arq) => new URL(`./folhas/${arq}`, import.meta.url).href;

  // Mesmo desenho dos bonecos: ponto nítido sem tremular e profundidade de um plano em pé sobre os pés.
  function material(mapa, adiante) {
    const m = new THREE.MeshBasicMaterial({ map: mapa, transparent: true, alphaTest: 0.08, toneMapped: false, side: THREE.DoubleSide });
    m.onBeforeCompile = (s) => {
      s.uniforms.adiante = adiante; s.vertexShader = 'uniform float adiante;\n' + s.vertexShader;
      s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `
        vec2 tam = vec2(textureSize(map, 0)), pt = vMapUv * tam, larg = max(fwidth(pt), 1e-4), meio = floor(pt - .5) + .5;
        vec2 k = clamp((pt - meio - .5) / min(larg, 1.) + .5, 0., 1.);
        diffuseColor *= texture2D(map, (meio + k) / tam);`);
      s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        {
          vec3 pe = (modelViewMatrix * vec4(0., 0., 0., 1.)).xyz;
          vec3 cima = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);
          vec3 frente = normalize(vec3(0., -cima.z, max(cima.y, .25)));
          pe += frente * adiante;
          float t = dot(pe, frente) / min(dot(mvPosition.xyz, frente), -1e-3);
          vec4 q = projectionMatrix * vec4(mvPosition.xyz * t, 1.);
          gl_Position.z = clamp(q.z / q.w, -1., 1.) * gl_Position.w;
        }`);
    };
    m.customProgramCacheKey = () => 'monstro';
    return m;
  }

  // Nada desce na abertura. Dados e folhas de uma espécie vêm com o primeiro corpo dela, e as folhas saem da memória com o último.
  const tipos = new Map(Object.keys(ESPECIES).map((id) => [id, { id, uso: 0, dados: null, mapas: null, vindo: null }]));
  const limpar = (tipo) => { tipo.mapas?.forEach((m) => m.dispose()); tipo.mapas = tipo.vindo = null; };
  const buscar = (tipo) => (tipo.vindo ??= (async () => {
    if (!tipo.dados) { const r = await fetch(url(`${tipo.id}.json`)); if (!r.ok) throw new Error(`Monstro sem dados: ${tipo.id}`); tipo.dados = await r.json(); }
    tipo.mapas = await Promise.all(tipo.dados.folhas.map(async (nome) => { const m = await carregador.loadAsync(url(`${nome}.webp`)); m.colorSpace = THREE.SRGBColorSpace; m.magFilter = m.minFilter = THREE.LinearFilter; m.generateMipmaps = false; return m; }));
    if (!tipo.uso) limpar(tipo); // o jogador saiu do mapa antes de chegar
  })().catch((e) => { tipo.vindo = null; throw e; }));

  const N = 64, px = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = Math.min(1, Math.max(0, (1 - Math.hypot(x + 0.5 - N / 2, y + 0.5 - N / 2) / (N / 2)) / 0.16)); px.set([46, 44, 50, 112 * k * k * (3 - 2 * k)], (y * N + x) * 4); }
  const mapaSombra = new THREE.DataTexture(px, N, N); mapaSombra.colorSpace = THREE.SRGBColorSpace; mapaSombra.magFilter = mapaSombra.minFilter = THREE.LinearFilter; mapaSombra.needsUpdate = true;
  const matSombra = new THREE.MeshBasicMaterial({ map: mapaSombra, transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const geoSombra = new THREE.PlaneGeometry(1.5, 1.2).rotateX(-Math.PI / 2);
  const giroPai = new THREE.Quaternion(), onde = new THREE.Vector3();

  function criar(especie) {
    const id = typeof especie === 'string' ? especie : especie.id, tipo = tipos.get(id); if (!tipo) throw new Error(`Monstro desconhecido: ${id}`);
    const { altura } = ESPECIES[id], objeto = new THREE.Group(); objeto.name = `monstro-${id}`;
    let dados = PADRAO, tamanho = 1, k = 0, solto = false; // ganham o valor da espécie quando a folha chega
    const geo = new THREE.PlaneGeometry(1, 1), adiante = { value: ADIANTE }, mat = material(null, adiante); // material próprio: pisca e some sozinho
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, altura / 2, 0), altura * 1.3 + 0.8);
    const figura = new THREE.Mesh(geo, mat); figura.renderOrder = 2; figura.name = 'figura'; figura.visible = false;
    const sombra = new THREE.Mesh(geoSombra, matSombra); sombra.renderOrder = 1; sombra.position.y = 0.03; sombra.name = 'sombra';
    objeto.add(sombra, figura);

    let mapas = null, estado = 'parado', direcao = 0, fase = Math.random(), quadro = 0, acao = null, tempo = 0, pressa = 1, luz = 0, caiu = null, ritmo = 1, visto = null, virado = false;
    const antes = new THREE.Vector3(NaN, 0, 0);
    const vestir = () => buscar(tipo).then(() => {
      if (solto) return false;
      dados = tipo.dados; mapas = tipo.mapas; tamanho = altura / (dados.alturaPx * PONTO); k = PONTO * tamanho / dados.densidade; sombra.scale.setScalar(dados.sombra * tamanho);
      visto = null; if (!caiu?.fim) desenhar(); return true;
    }, () => { if (!solto) setTimeout(vestir, 3000); return false; }); // sem rede: o jogo segue e a folha tenta de novo
    tipo.uso++; sombra.scale.setScalar(dados.sombra); const pronto = vestir();

    function desenhar() {
      const nome = acao || estado, e = dados.estados[nome];
      quadro = acao ? Math.min(e.quadros - 1, Math.floor(tempo * e.fps)) : Math.floor(fase * e.quadros) % e.quadros;
      if (!mapas) return;
      const q = dados.quadros[nome][DESENHADA[direcao]][quadro], vira = direcao > 4;
      if ((q === visto && vira === virado)) return;
      visto = q; virado = vira; figura.visible = true;
      const [f, x, y, w, h, dx, dy] = q, [L, A] = dados.tamanhos[f], u0 = x / L, u1 = (x + w) / L, v1 = 1 - y / A, v0 = 1 - (y + h) / A, s = vira ? -1 : 1, x0 = dx * k * s, x1 = (dx + w) * k * s, y1 = -dy * k, y0 = -(dy + h) * k;
      adiante.value = Math.max(ADIANTE, -y0 / OLHAR + 0.08); // o que aparece abaixo dos pés (rabo, bote) não entra no chão
      if (mat.map !== mapas[f]) { const novo = !mat.map; mat.map = mapas[f]; mat.needsUpdate = novo; }
      const p = geo.attributes.position, uv = geo.attributes.uv;
      [[x0, y1, u0, v1], [x1, y1, u1, v1], [x0, y0, u0, v0], [x1, y0, u1, v0]].forEach(([a, b, c, d], i) => { p.setXY(i, a, b); uv.setXY(i, c, d); });
      p.needsUpdate = uv.needsUpdate = true;
    }
    function inteiro() { mat.opacity = 1; mat.color.setScalar(1); figura.visible = !!mapas; sombra.visible = true; luz = 0; }

    return {
      objeto, pronto,
      alturaNaTela: altura, // altura do desenho em unidades do mundo, para a barra e o nome
      mostrar(novo, direcaoMundo, anguloCamera) {
        if (caiu) return;
        if (!dados.estados[novo] || dados.estados[novo].uma) novo = 'parado';
        if (novo !== estado) { estado = novo; fase = 0; }
        const alvo = -(direcaoMundo - anguloCamera) / (Math.PI / 4), dif = (((alvo - direcao) % 8) + 12) % 8 - 4;
        if (Math.abs(dif) > 0.56) direcao = direcaoVista(direcaoMundo, anguloCamera); // só vira quando passa bem da divisa
        desenhar();
      },
      atualizar(dt, camera) {
        const e = dados.estados[estado]; objeto.getWorldPosition(onde);
        if (e.passo) {
          const [min, max] = e.ritmo, v = dt > 0 ? Math.hypot(onde.x - antes.x, onde.z - antes.z) / dt : 0, alvo = v > 0.05 && v < 20 ? Math.min(max, Math.max(min, v / e.passo / tamanho)) : min;
          ritmo += (alvo - ritmo) * Math.min(1, dt * 12); fase += dt * ritmo;
        } else fase += dt * e.fps / e.quadros;
        antes.copy(onde); fase %= 1;
        if (acao) {
          tempo += dt * pressa; const dura = dados.estados[acao].quadros / dados.estados[acao].fps;
          if (caiu) { const s = (tempo - dura - 0.35) / SOME; mat.opacity = Math.min(1, Math.max(0, 1 - s)); if (s >= 0) sombra.visible = false; if (s >= 1 && !caiu.fim) { caiu.fim = true; figura.visible = false; caiu.resolve(); } }
          else if (tempo >= dura) acao = null;
        }
        if (luz > 0) { luz = Math.max(0, luz - dt); const b = luz / 0.16; mat.color.setRGB(1 + b * 1.6, 1 + b * 0.9, 1 + b * 0.8); }
        objeto.getWorldQuaternion(giroPai).invert(); figura.quaternion.copy(giroPai).multiply(camera.quaternion);
        if (!caiu?.fim) desenhar();
      },
      // Toca o golpe uma vez. Devolve quando acerta e quanto dura, em segundos.
      agir(novo = 'ataque', velocidade = 1) {
        const a = dados.estados[novo]; if (caiu || !a?.uma || novo === 'cai' || !(velocidade > 0)) return null;
        acao = novo; tempo = 0; pressa = velocidade; desenhar();
        return { acertos: [a.acerto / a.fps / velocidade], dura: a.quadros / a.fps / velocidade };
      },
      piscar() { luz = 0.16; }, // apanhou: clareia por um instante
      // Cai e some. A Promise termina quando já não há nada na tela.
      cair() {
        if (!caiu) { let resolve; const p = new Promise((r) => { resolve = r; }); caiu = { p, resolve }; acao = 'cai'; tempo = 0; pressa = 1; desenhar(); }
        return caiu.p;
      },
      renascer() { caiu?.resolve(); caiu = acao = visto = null; estado = 'parado'; fase = 0; inteiro(); desenhar(); }, // reaproveita o mesmo corpo
      soltar() { if (solto) return; solto = true; mapas = null; objeto.removeFromParent(); geo.dispose(); mat.dispose(); if (!--tipo.uso && tipo.mapas) limpar(tipo); }, // o último da espécie leva as folhas
      get agindo() { return acao; }, get quadro() { return quadro; },
    };
  }
  return { criar };
}
