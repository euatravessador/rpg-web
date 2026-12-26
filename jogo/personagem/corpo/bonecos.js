// Bonecos 2D do RPG Web: figuras desenhadas em folhas de quadros, dentro do mundo 3D.
// Interface combinada em docs/CONTRATOS.md, "Módulos da M1". As folhas nascem em ../ferramentas/.

import { CABELOS, CORES, ENFEITES, SOMBRA, PADRAO, CABECA } from './aparencia.js';
export { CABELOS, CORES };

export const LISTA = [
  'aventureiro', // o jogador, corpo de homem
  'cavaleiro', 'maga', 'cacadora', 'guarda', 'moradora',
  'andarilho', 'barbaro', 'comerciante', 'sabio', 'aprendiz',
];
// Só baixam quando alguém usa: a figura nova e a roupa de cada região, `<figura>-<regiao>`, que aproveita
// os dados (.json) da figura de base e troca apenas a folha.
export const SOB_DEMANDA = [
  'aventureira', // o jogador, corpo de mulher: vem por `criar('aventureiro', { sexo: 'f' })`
  'teleporte', 'mestre',
  ...['deserto', 'lava', 'gelo'].flatMap((regiao) => ['guarda', 'cavaleiro', 'comerciante', 'moradora', 'sabio', 'cacadora', 'aprendiz', 'barbaro', 'andarilho', 'maga', 'teleporte', 'mestre'].map((f) => `${f}-${regiao}`)),
];

const ALTURA = 1.8;        // unidades do mundo, do pé à cabeça
const ADIANTE = 0.35;      // folga de profundidade para o pé não sumir no chão
const GUARDADOS = 6;       // cabelos que ficam na memória além dos que estão em uso

// Cabelo por cima do corpo. A folha do jogador é careca; o cabelo é um arquivo pequeno com 8 direções (r = tom da frente x 16,
// g = tom da parte de trás x 16, b = sombra no rosto) preso à âncora da cabeça de cada quadro, e a cor sai de `tons`.
// Na folha, alfa 230 marca o que passa na frente do cabelo (mão, braço). Quem desenha outra coisa com o corpo do jogador
// (silhueta de poder, foto) usa este mesmo trecho e os `uniforms` de figura.userData.cabelo.
export const GLSL_CABELO = `
  uniform sampler2D fios; uniform vec3 tons[16]; uniform vec4 celula; uniform float comCabelo;
  vec4 pontoVestido(sampler2D folha, ivec2 p) { // celula: canto do quadro na folha e âncora da cabeça, em pontos
    vec4 c = texelFetch(folha, p, 0); if (comCabelo < .5) return c;
    ivec2 q = p - ivec2(celula.xy); q.y = 191 - q.y; if (q.x < 0 || q.y < 0 || q.x > 191 || q.y > 191) return vec4(0.);
    bool naFrente = c.a > .5 && c.a < .95; c.a = step(.5, c.a);
    ivec2 h = q - ivec2(celula.zw) + ivec2(${CABECA.x}, ${CABECA.y}); int dir = 7 - p.y / 192;
    if (naFrente || h.x < 0 || h.y < 0 || h.x >= ${CABECA.largura} || h.y >= ${CABECA.altura}) return c;
    vec3 f = texelFetch(fios, ivec2(h.x + dir * ${CABECA.largura}, ${CABECA.altura - 1} - h.y), 0).rgb; ivec2 t = ivec2(f.rg * 15.9375 + .5);
    if (t.x > 0) return vec4(tons[t.x], 1.);
    if (c.a < .5) return t.y > 0 ? vec4(tons[t.y], 1.) : c;
    if (f.b > .5) c.rgb *= vec3(${SOMBRA.map((v) => (v ** 2.2).toFixed(3))}); // a conta da folha é em sRGB, a daqui em luz linear
    return c;
  }`;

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
  function materialDaFolha(mapa, pixel, cabelo) {
    const m = new THREE.MeshBasicMaterial({ map: mapa, transparent: true, alphaTest: 0.08, toneMapped: false, side: THREE.DoubleSide });
    m.onBeforeCompile = (s) => {
      if (cabelo) { // quatro pontos vizinhos, já com cabelo, misturados só na divisa
        Object.assign(s.uniforms, cabelo);
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${GLSL_CABELO}`).replace('#include <map_fragment>', `
        vec2 pt = vMapUv * vec2(textureSize(map, 0)), larg = max(fwidth(pt), 1e-4), meio = floor(pt - .5) + .5;
        vec2 k = clamp((pt - meio - .5) / min(larg, 1.) + .5, 0., 1.); ivec2 i = ivec2(meio); vec4 c = vec4(0.);
        for (int n = 0; n < 4; n++) { ivec2 d = ivec2(n & 1, n >> 1); vec4 v = pontoVestido(map, i + d); c += vec4(v.rgb * v.a, v.a) * (d.x == 1 ? k.x : 1. - k.x) * (d.y == 1 ? k.y : 1. - k.y); }
        diffuseColor *= vec4(c.rgb / max(c.a, 1e-4), c.a);`);
      } else if (pixel) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `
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
    m.customProgramCacheKey = () => (cabelo ? 'boneco-cabelo' : pixel ? 'boneco-pixel' : 'boneco');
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
  await Promise.all([...LISTA, 'teleporte', 'mestre', 'aventureira'].map(async (id) => {
    const [material, dados] = await Promise.all([
      LISTA.includes(id) ? carregarFolha(id, true) : null,
      fetch(url(`${id}.json`)).then((r) => { if (!r.ok) throw new Error(`Boneco sem dados: ${id}`); return r.json(); }),
    ]);
    novoTipo(id, dados, material);
  }));
  for (const id of SOB_DEMANDA) if (!tipos.has(id)) novoTipo(id, tipos.get(id.slice(0, id.lastIndexOf('-'))).dados, null);

  // Folha principal de quem é sob demanda. Sem rede, tenta de novo até chegar.
  const vestirFolha = (tipo) => (tipo.vindo ??= (async () => {
    while (!tipo.material) try { tipo.material = await carregarFolha(tipo.id, true); } catch { await new Promise((r) => setTimeout(r, 3000)); }
  })());

  // Cabelos: um arquivo por corte, guardado enquanto alguém usa; dos que ninguém usa ficam só os últimos.
  const cabelos = new Map();
  async function pegarCabelo(id) {
    let c = cabelos.get(id);
    if (!c) {
      const novo = c = { id, uso: 0, mapa: null }; cabelos.set(id, c);
      c.vindo = (async () => {
        while (!novo.mapa) try {
          const t = await carregador.loadAsync(url(`cabelo-${id}.webp`)); t.colorSpace = THREE.NoColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; novo.mapa = t;
        } catch { await new Promise((r) => setTimeout(r, 3000)); }
      })();
    }
    cabelos.delete(id); cabelos.set(id, c); // o mais recente fica no fim
    c.uso++; await c.vindo; return c;
  }
  function soltarCabelo(c) {
    c.uso--; const sobra = [...cabelos.values()].filter((o) => !o.uso && o.mapa);
    for (const o of sobra.slice(0, Math.max(0, sobra.length - GUARDADOS))) { o.mapa.dispose(); cabelos.delete(o.id); }
  }
  const linear = (h) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };
  const nada = new THREE.DataTexture(new Uint8Array(4), 1, 1);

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

  // aparencia, só para 'aventureiro': { sexo: 'm' | 'f', cabelo, cor }, ids de aparencia.js; o que faltar vem do padrão.
  function criar(id, aparencia) {
    if (id === 'aventureira') { id = 'aventureiro'; aparencia = { ...aparencia, sexo: 'f' }; }
    let tipo = tipoDe(id), { dados } = tipo; const lado = dados.quadro * ALTURA / dados.alturaPx;

    const objeto = new THREE.Group(); objeto.name = `boneco-${id}`;
    const geo = new THREE.PlaneGeometry(lado, lado);
    geo.translate((0.5 - dados.pes.x / dados.quadro) * lado, (dados.pes.y / dados.quadro - 0.5) * lado, 0);
    const veste = id === 'aventureiro' && { fios: { value: nada }, tons: { value: Array.from({ length: 16 }, () => new THREE.Vector3()) }, celula: { value: new THREE.Vector4() }, comCabelo: { value: 1 } };
    const figura = new THREE.Mesh(geo, veste ? materialDaFolha(tipo.material.map, true, veste) : tipo.material ?? undefined); if (veste) figura.userData.cabelo = veste; figura.renderOrder = 2; figura.name = 'figura';
    const sombra = new THREE.Mesh(geoSombra, matSombra); sombra.renderOrder = 1; sombra.position.y = 0.03; sombra.name = 'sombra';
    objeto.add(sombra, figura);

    let estado = 'parado', direcao = 0, fase = Math.random(), quadro = -1, coluna = -1, linha = -1;
    let atual = null, usado = null, pedido = 0; // folha na tela, cabelo na cabeça, última troca pedida
    const pedidas = new Set(); // movimentos já preparados, para baixar os mesmos se o corpo mudar
    let acao = null, tempo = 0, pressa = 1, visto = 'parado'; // movimento que toca uma vez, por cima do estado
    const antes = new THREE.Vector3(NaN, 0, 0); let ritmo = 1;

    function desenhar() {
      const a = acao && dados.estados[acao], folha = a && tipo.folhas.get(a.folha); // enquanto a folha não chega, fica a pose de antes
      visto = folha ? acao : estado;
      const e = dados.estados[visto], q = folha ? Math.min(e.quadros - 1, Math.floor(tempo * e.fps)) : Math.floor(fase * e.quadros) % e.quadros, c = e.coluna + q;
      quadro = q;
      const m = folha || tipo.material;
      if (!(figura.visible = !!m && (!veste || !!usado))) return; // folha ou cabelo a caminho: por enquanto só a sombra
      if (c === coluna && direcao === linha && atual === m) return;
      coluna = c; linha = direcao; atual = m;
      if (veste) { const [x, y] = dados.cabeca[visto][direcao][q]; figura.material.map = m.map; veste.celula.value.set(c * 192, (7 - direcao) * 192, x, y); } else figura.material = m;
      const colunas = folha ? e.quadros : dados.colunas;
      // meio ponto de folga para não puxar cor do quadro vizinho
      const f = 0.5 / (dados.quadro * dados.densidade);
      const u0 = (c + f) / colunas, u1 = (c + 1 - f) / colunas, v1 = 1 - (linha + f) / 8, v0 = 1 - (linha + 1 - f) / 8;
      const uv = geo.attributes.uv; uv.setXY(0, u0, v1); uv.setXY(1, u1, v1); uv.setXY(2, u0, v0); uv.setXY(3, u1, v0); uv.needsUpdate = true;
    }
    // Troca corpo, cabelo e cor de uma vez, quando tudo chegou: até lá fica como estava. Devolve uma Promise.
    const aparente = { sexo: 'm', cabelo: null, cor: PADRAO.cor };
    async function trocar(nova = {}) {
      Object.assign(aparente, nova); const vez = ++pedido, sexo = aparente.sexo === 'f' ? 'f' : 'm';
      const corte = CABELOS.find((c) => c.id === aparente.cabelo && c.sexo === sexo)?.id ?? PADRAO[sexo], cor = CORES.find((c) => c.id === aparente.cor) ?? CORES[0];
      Object.assign(aparente, { sexo, cabelo: corte, cor: cor.id });
      const corpo = tipoDe(sexo === 'f' ? 'aventureira' : 'aventureiro'), [novo] = await Promise.all([pegarCabelo(corte), vestirFolha(corpo), ...[...pedidas].map((e) => preparar(corpo, e))]);
      if (vez !== pedido) return soltarCabelo(novo); // já pediram outra coisa
      const velho = usado; usado = novo; tipo = corpo; dados = corpo.dados; coluna = -1;
      veste.fios.value = novo.mapa; [null, ...cor.tons, ...ENFEITES].forEach((h, i) => h && veste.tons.value[i].copy(linear(h)));
      if (velho) soltarCabelo(velho); desenhar();
    }
    desenhar(); if (veste) trocar(aparencia); else vestirFolha(tipo);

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
      preparar: (novo) => (pedidas.add(novo), preparar(tipo, novo)),
      // Só o jogador: vestir({ sexo, cabelo, cor }) muda o que vier e espera chegar; `aparencia` diz como ele está.
      ...(veste && { vestir: trocar, largar() { pedido++; if (usado) soltarCabelo(usado); usado = null; figura.material.dispose(); } }),
      // Toca o movimento uma vez e volta ao estado. Devolve quando ele acerta e quanto dura, em segundos;
      // `null` se este boneco não tem o movimento. Chamar de novo no meio recomeça.
      agir(novo, velocidade = 1) {
        const a = dados.estados[novo];
        if (!a?.uma || !(velocidade > 0)) return null;
        pedidas.add(novo); preparar(tipo, novo); acao = novo; tempo = 0; pressa = velocidade; desenhar();
        return { acertos: a.acertos.map((q) => q / a.fps / velocidade), dura: a.quadros / a.fps / velocidade };
      },
      get aparencia() { return veste ? { ...aparente } : null; },
      get agindo() { return acao; }, // nome do movimento, ou null
      get quadro() { return quadro; },
      // Mão direita ('mao'), mão esquerda ('mao2') ou 'costas', no quadro que está na tela.
      encaixe: (ponto) => dados.encaixes[visto][direcao][quadro][ponto],
    };
  }
  // Espera as folhas destes ids, para a cidade já abrir com todo mundo vestido.
  return { criar, preparar: (ids) => Promise.all(ids.map((id) => vestirFolha(tipoDe(id)))) };
}
