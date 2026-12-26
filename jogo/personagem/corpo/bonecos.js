// Bonecos 2D do RPG Web: figuras desenhadas em folhas de quadros, dentro do mundo 3D.
// Interface combinada em docs/CONTRATOS.md, "Módulos da M1". As folhas nascem em ../ferramentas/.

export const LISTA = [
  'aventureiro', // o jogador
  'cavaleiro', 'maga', 'cacadora', 'guarda', 'moradora',
  'andarilho', 'barbaro', 'comerciante', 'sabio', 'aprendiz',
];
// Só baixam quando alguém usa: a figura nova e a roupa de cada região, `<figura>-<regiao>`, que aproveita
// os dados (.json) da figura de base e troca apenas a folha.
export const SOB_DEMANDA = [
  'teleporte',
  ...['deserto', 'lava', 'gelo'].flatMap((regiao) => ['guarda', 'cavaleiro', 'comerciante', 'moradora', 'sabio', 'cacadora', 'aprendiz', 'barbaro', 'andarilho', 'maga', 'teleporte'].map((f) => `${f}-${regiao}`)),
];

const ALTURA = 1.8;        // unidades do mundo, do pé à cabeça
const ADIANTE = 0.35;      // folga de profundidade para o pé não sumir no chão

// Direção do contrato (0 = S, 1 = SO, 2 = O ... 7 = SE), vista da câmera.
export function direcaoVista(direcaoMundo, anguloCamera) {
  const d = Math.round(-(direcaoMundo - anguloCamera) / (Math.PI / 4)) % 8;
  return (d + 8) % 8;
}

export async function carregarBonecos(THREE) {
  const carregador = new THREE.TextureLoader();
  const url = (arq) => new URL(`./folhas/${arq}`, import.meta.url).href;

  // A figura fica de frente para a câmera, mas a profundidade é a de um plano em pé
  // sobre os pés: assim ela não achata, não afunda no chão e não entra na parede de trás.
  // Folha de pixel art (`pixel`): cada ponto fica chapado e só a divisa entre dois pontos, com a
  // largura de um ponto da tela, é misturada. Fica nítido e não tremula quando o boneco anda.
  function materialDaFolha(mapa, pixel) {
    const m = new THREE.MeshBasicMaterial({ map: mapa, transparent: true, alphaTest: 0.08, toneMapped: false, side: THREE.DoubleSide });
    m.onBeforeCompile = (s) => {
      if (pixel) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `
        vec2 tam = vec2(textureSize(map, 0)), pt = vMapUv * tam, larg = max(fwidth(pt), 1e-4), meio = floor(pt - .5) + .5;
        vec2 k = clamp((pt - meio - .5) / min(larg, 1.) + .5, 0., 1.);
        diffuseColor *= texture2D(map, (meio + k) / tam);`);
      s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        {
          vec3 pe = (modelViewMatrix * vec4(0., 0., 0., 1.)).xyz;
          vec3 cima = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);
          vec3 frente = normalize(vec3(0., -cima.z, max(cima.y, .25)));
          pe += frente * ${ADIANTE.toFixed(2)};
          float t = dot(pe, frente) / min(dot(mvPosition.xyz, frente), -1e-3);
          vec4 q = projectionMatrix * vec4(mvPosition.xyz * t, 1.);
          gl_Position.z = clamp(q.z / q.w, -1., 1.) * gl_Position.w;
        }`);
    };
    m.customProgramCacheKey = () => (pixel ? 'boneco-pixel' : 'boneco');
    return m;
  }

  async function carregarFolha(nome, pixel) {
    const mapa = await carregador.loadAsync(url(`${nome}.webp`));
    mapa.colorSpace = THREE.SRGBColorSpace;
    mapa.magFilter = mapa.minFilter = THREE.LinearFilter;
    mapa.generateMipmaps = false;
    return materialDaFolha(mapa, pixel);
  }

  const tipos = new Map();
  const novoTipo = (id, dados, material) => tipos.set(id, { id, dados, material, folhas: new Map(), pedidos: new Map() });
  await Promise.all([...LISTA, 'teleporte'].map(async (id) => {
    const [material, dados] = await Promise.all([
      LISTA.includes(id) ? carregarFolha(id, true) : null,
      fetch(url(`${id}.json`)).then((r) => { if (!r.ok) throw new Error(`Boneco sem dados: ${id}`); return r.json(); }),
    ]);
    novoTipo(id, dados, material);
  }));
  for (const id of SOB_DEMANDA) if (!tipos.has(id)) novoTipo(id, tipos.get(id.slice(0, id.lastIndexOf('-'))).dados, null);

  // Folha principal de quem é sob demanda. Sem rede, tenta de novo até chegar.
  const vestir = (tipo) => (tipo.vindo ??= (async () => {
    while (!tipo.material) try { tipo.material = await carregarFolha(tipo.id, true); } catch { await new Promise((r) => setTimeout(r, 3000)); }
  })());

  // sombra oval cinza, única, repartida por todos
  const N = 64, px = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const r = Math.hypot(x + 0.5 - N / 2, y + 0.5 - N / 2) / (N / 2), k = Math.min(1, Math.max(0, (1 - r) / 0.16));
    px.set([46, 44, 50, 112 * k * k * (3 - 2 * k)], (y * N + x) * 4);
  }
  const mapaSombra = new THREE.DataTexture(px, N, N); mapaSombra.colorSpace = THREE.SRGBColorSpace;
  mapaSombra.magFilter = mapaSombra.minFilter = THREE.LinearFilter; mapaSombra.needsUpdate = true;
  const matSombra = new THREE.MeshBasicMaterial({ map: mapaSombra, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const geoSombra = new THREE.PlaneGeometry(0.98, 0.8).rotateX(-Math.PI / 2);

  // Folha de um movimento de ação: vem da rede só na primeira vez que alguém precisa dela.
  function preparar(tipo, estado) {
    const nome = tipo.dados.estados[estado]?.folha;
    if (!nome) return Promise.resolve(false);
    if (!tipo.pedidos.has(nome)) tipo.pedidos.set(nome, carregarFolha(nome, tipo.dados.pixel).then(
      (m) => { tipo.folhas.set(nome, m); return true; },
      () => { tipo.pedidos.delete(nome); return false; })); // sem rede: tenta de novo no próximo golpe
    return tipo.pedidos.get(nome);
  }

  function tipoDe(id) {
    const tipo = tipos.get(id);
    if (!tipo) throw new Error(`Boneco desconhecido: ${id}`);
    return tipo;
  }

  const giroPai = new THREE.Quaternion(), onde = new THREE.Vector3();

  function criar(id) {
    const tipo = tipoDe(id), { dados } = tipo, lado = dados.quadro * ALTURA / dados.alturaPx;

    const objeto = new THREE.Group(); objeto.name = `boneco-${id}`;
    const geo = new THREE.PlaneGeometry(lado, lado);
    geo.translate((0.5 - dados.pes.x / dados.quadro) * lado, (dados.pes.y / dados.quadro - 0.5) * lado, 0);
    const figura = new THREE.Mesh(geo, tipo.material ?? undefined); figura.renderOrder = 2; figura.name = 'figura';
    const sombra = new THREE.Mesh(geoSombra, matSombra); sombra.renderOrder = 1; sombra.position.y = 0.03; sombra.name = 'sombra';
    objeto.add(sombra, figura);

    let estado = 'parado', direcao = 0, fase = Math.random(), quadro = -1, coluna = -1, linha = -1;
    let acao = null, tempo = 0, pressa = 1, visto = 'parado'; // movimento que toca uma vez, por cima do estado
    const antes = new THREE.Vector3(NaN, 0, 0); let ritmo = 1;

    function desenhar() {
      const a = acao && dados.estados[acao], folha = a && tipo.folhas.get(a.folha); // enquanto a folha não chega, fica a pose de antes
      visto = folha ? acao : estado;
      const e = dados.estados[visto], q = folha ? Math.min(e.quadros - 1, Math.floor(tempo * e.fps)) : Math.floor(fase * e.quadros) % e.quadros, c = e.coluna + q;
      quadro = q;
      const m = folha || tipo.material;
      if (!(figura.visible = !!m)) return; // folha a caminho: por enquanto só a sombra
      if (c === coluna && direcao === linha && figura.material === m) return;
      coluna = c; linha = direcao; figura.material = m;
      const colunas = folha ? e.quadros : dados.colunas;
      // meio ponto de folga para não puxar cor do quadro vizinho
      const f = 0.5 / (dados.quadro * dados.densidade);
      const u0 = (c + f) / colunas, u1 = (c + 1 - f) / colunas, v1 = 1 - (linha + f) / 8, v0 = 1 - (linha + 1 - f) / 8;
      const uv = geo.attributes.uv; uv.setXY(0, u0, v1); uv.setXY(1, u1, v1); uv.setXY(2, u0, v0); uv.setXY(3, u1, v0); uv.needsUpdate = true;
    }
    desenhar(); vestir(tipo);

    return {
      objeto,
      mostrar(novo, direcaoMundo, anguloCamera) {
        if (!dados.estados[novo] || dados.estados[novo].uma) novo = 'parado';
        if (novo !== estado) { estado = novo; fase = 0; }
        // só troca de direção quando passa bem da divisa, para não tremer
        let alvo = -(direcaoMundo - anguloCamera) / (Math.PI / 4), dif = (((alvo - direcao) % 8) + 12) % 8 - 4;
        if (Math.abs(dif) > 0.56) direcao = direcaoVista(direcaoMundo, anguloCamera);
        desenhar();
      },
      atualizar(dt, camera) {
        const e = dados.estados[estado];
        objeto.getWorldPosition(onde);
        // `passo` = unidades do mundo por volta da caminhada; `ritmo` = [mínimo, máximo] de voltas por segundo,
        // para quem anda devagar não parecer em câmera lenta. O quadro troca seco; o corpo desliza sem parar.
        if (e.passo) {
          const [min, max] = e.ritmo || [0.6, 3.4], andou = Math.hypot(onde.x - antes.x, onde.z - antes.z), v = dt > 0 ? andou / dt : 0;
          const alvo = v > 0.05 && v < 20 ? Math.min(max, Math.max(min, v / e.passo)) : min;
          ritmo += (alvo - ritmo) * Math.min(1, dt * 12); fase += dt * ritmo;
        } else fase += dt * e.fps / e.quadros;
        antes.copy(onde); fase %= 1;
        if (acao) { tempo += dt * pressa; const a = dados.estados[acao]; if (tempo >= a.quadros / a.fps) { acao = null; if (estado === 'parado') fase = 0; } }
        objeto.getWorldQuaternion(giroPai).invert();
        figura.quaternion.copy(giroPai).multiply(camera.quaternion);
        desenhar();
      },
      // Baixa antes a folha do movimento, para o primeiro golpe já sair desenhado.
      preparar: (novo) => preparar(tipo, novo),
      // Toca o movimento uma vez e volta ao estado. Devolve quando ele acerta e quanto dura, em segundos;
      // `null` se este boneco não tem o movimento. Chamar de novo no meio recomeça.
      agir(novo, velocidade = 1) {
        const a = dados.estados[novo];
        if (!a?.uma || !(velocidade > 0)) return null;
        preparar(tipo, novo); acao = novo; tempo = 0; pressa = velocidade; desenhar();
        return { acertos: a.acertos.map((q) => q / a.fps / velocidade), dura: a.quadros / a.fps / velocidade };
      },
      get agindo() { return acao; }, // nome do movimento, ou null
      get quadro() { return quadro; },
      // Mão direita ('mao'), mão esquerda ('mao2') ou 'costas', no quadro que está na tela.
      encaixe: (ponto) => dados.encaixes[visto][direcao][quadro][ponto],
    };
  }
  // Espera as folhas destes ids, para a cidade já abrir com todo mundo vestido.
  return { criar, preparar: (ids) => Promise.all(ids.map((id) => vestir(tipoDe(id)))) };
}
