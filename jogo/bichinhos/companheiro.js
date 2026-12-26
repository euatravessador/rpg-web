// Bichinho de companhia: flutua atrás e acima do ombro do jogador. Só desenho e movimento; o efeito é das regras.
// Interface em docs/CONTRATOS.md, "Bichinhos de companhia". As folhas nascem em ferramentas/gerar.mjs.

export const BICHINHO_DA_CLASSE = { montante: 'galo-de-guerra', tempestario: 'coruja-lume', bacamarteiro: 'mico-polvora', ventaneiro: 'falcao-do-vento', ferrabras: 'besouro-tambor', vulto: 'gato-fumaca' };
const COR = { 'galo-de-guerra': '#ff9a3c', 'coruja-lume': '#8fd4ff', 'mico-polvora': '#ffd25a', 'falcao-do-vento': '#8ff0da', 'besouro-tambor': '#ffcf5a', 'gato-fumaca': '#c598ec' }; // do anel da habilidade
export const formaDoBichinho = (mais) => (mais >= 10 ? 2 : mais >= 7 ? 1 : 0); // filhote, crescido, desperto
// cores do brilho das armas (armas.js), do +5 ao +15; no bicho vira só um contorno fraco
const BRILHO = [[165, 195, 240, 0.15], [140, 190, 255, 0.28], [105, 170, 255, 0.45], [70, 140, 255, 0.6], [38, 105, 255, 0.76], [14, 68, 255, 0.9], [0, 36, 255, 1], [120, 6, 4, 0.6], [190, 6, 4, 0.85], [255, 10, 8, 1], [255, 20, 10, 1]];

const PONTO = 1.8 / 97 / 1.5;  // um ponto da folha no mundo, igual a bonecos e monstros
const ADIANTE = 0.35, ALTO = 0.7, CABECA = 0.4; // folga do pé; altura do voo; meia largura da cabeça do jogador
const FPS_USA = 14, ACERTO = 4;
const DESENHADA = [0, 1, 2, 3, 4, 3, 2, 1]; // NE, L e SE são o espelho de NO, O e SO

const VERT = `uniform vec4 ret; uniform float vira, alto; varying vec2 vP;
void main(){ vP = vec2(uv.x * ret.x, (1. - uv.y) * ret.y);
  vec3 p = vec3((vP.x - ret.z) * ${PONTO.toFixed(7)} * vira, (ret.w - vP.y) * ${PONTO.toFixed(7)} + alto, 0.);
  vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
  // mesma profundidade dos bonecos: plano em pé sobre o ponto do chão
  vec3 pe = (modelViewMatrix * vec4(0., 0., 0., 1.)).xyz, cima = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz), frente = normalize(vec3(0., -cima.z, max(cima.y, .25)));
  pe += frente * ${ADIANTE}; float t = dot(pe, frente) / min(dot(mv.xyz, frente), -1e-3); vec4 q = projectionMatrix * vec4(mv.xyz * t, 1.); gl_Position.z = clamp(q.z / q.w, -1., 1.) * gl_Position.w; }`;
const FRAG = `uniform sampler2D mapa; uniform vec2 canto; uniform vec4 ret, cor; varying vec2 vP;
vec4 ponto(vec2 p){ vec2 tam = vec2(textureSize(mapa, 0)), pt = canto + clamp(p, vec2(.5), ret.xy - .5), l = max(fwidth(vP), 1e-4), m = floor(pt - .5) + .5, k = clamp((pt - m - .5) / min(l, 1.) + .5, 0., 1.), uv = (m + k) / tam; return texture2D(mapa, vec2(uv.x, 1. - uv.y)); }
void main(){ vec4 c = ponto(vP); // alfa já multiplicado
  if (cor.a > 0.) { float v = max(max(ponto(vP + vec2(1.5, 0.)).a, ponto(vP - vec2(1.5, 0.)).a), max(ponto(vP + vec2(0., 1.5)).a, ponto(vP - vec2(0., 1.5)).a)); c += vec4(cor.rgb, 1.) * cor.a * v * (1. - c.a); }
  if (c.a < .06) discard; gl_FragColor = c; }`;

let dados; // folhas.json, uma vez só
export async function carregarCompanheiros(THREE) {
  const url = (arq) => new URL(`./folhas/${arq}`, import.meta.url).href;
  dados ??= await (await fetch(url('folhas.json'))).json();
  const carregador = new THREE.TextureLoader();
  const plano = new THREE.PlaneGeometry(1, 1), chao = new THREE.CircleGeometry(0.2, 20).rotateX(-Math.PI / 2);
  const matChao = new THREE.MeshBasicMaterial({ color: '#2e2c32', transparent: true, opacity: 0.18, depthWrite: false, toneMapped: false });
  // anel com faíscas, branco: cada bicho pinta da sua cor
  const tela = document.createElement('canvas'); tela.width = tela.height = 64; const x = tela.getContext('2d');
  x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.arc(32, 32, 22, 0, 7); x.stroke();
  for (let i = 0; i < 8; i++) x.fillRect(30 + Math.cos(i * Math.PI / 4) * 28, 30 + Math.sin(i * Math.PI / 4) * 28, 4, 4);
  const anel = new THREE.CanvasTexture(tela); anel.magFilter = THREE.NearestFilter;
  const giroPai = new THREE.Quaternion();

  function criar(id, { mais = 0 } = {}) {
    if (!dados[`${id}-0`]) throw new Error(`Bichinho desconhecido: ${id}`);
    const objeto = new THREE.Group(); objeto.name = `bichinho-${id}`;
    const u = { mapa: { value: null }, ret: { value: new THREE.Vector4(1, 1, 0, 0) }, canto: { value: new THREE.Vector2() }, cor: { value: new THREE.Vector4() }, vira: { value: 1 }, alto: { value: ALTO } };
    const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, toneMapped: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
    const figura = new THREE.Mesh(plano, mat); figura.name = 'figura'; figura.renderOrder = 2; figura.frustumCulled = false; figura.visible = false;
    const sombra = new THREE.Mesh(chao, matChao); sombra.renderOrder = 1; sombra.position.y = 0.04;
    const brilho = new THREE.Mesh(plano, new THREE.MeshBasicMaterial({ map: anel, color: COR[id], transparent: true, depthWrite: false, depthTest: false, toneMapped: false }));
    brilho.renderOrder = 3; brilho.visible = false;
    const virado = new THREE.Group(); virado.add(figura, brilho); objeto.add(sombra, virado);

    let folha = null, forma = -1, nivel = 0, pedido = 0, solto = false, pronto;
    let tempo = Math.random() * 10, fase = 0, usa = -1, direcao = 0, lado = -1, px = null, pz = 0, antes = null;

    function vestir(f) {
      if (f === forma) return pronto;
      forma = f; const vez = ++pedido, chave = `${id}-${f}`;
      return (pronto = carregador.loadAsync(url(`${chave}.webp`)).then((m) => {
        if (solto || vez !== pedido) { m.dispose(); return false; }
        m.premultiplyAlpha = true; m.generateMipmaps = false; m.magFilter = m.minFilter = THREE.LinearFilter;
        u.mapa.value?.dispose(); u.mapa.value = m; folha = dados[chave]; return true;
      }, () => { if (vez === pedido) forma = -1; return false; })); // sem rede: o próximo nivel() tenta de novo
    }
    const eu = {
      objeto, id,
      get pronto() { return pronto; }, get forma() { return forma; }, get usando() { return usa >= 0; },
      nivel(n) { nivel = Math.max(0, Math.min(15, n | 0)); return vestir(formaDoBichinho(nivel)); },
      // dono: { x, y, z, rumo } do jogador; giro: o da câmera (vista.giro)
      atualizar(dt, camera, dono, giro) {
        tempo += dt;
        const dx = Math.cos(giro), dz = -Math.sin(giro), cx = -dz, cz = dx; // direita da tela e rumo à câmera, no chão
        const fx = Math.sin(dono.rumo), fz = Math.cos(dono.rumo), meia = folha ? folha.celula[0] * PONTO / 2 : 0.4, afasta = CABECA + meia * 0.6;
        const atras = -(fx * dx + fz * dz); // para que lado da tela fica "atrás"; andando de frente ou de costas mantém o ombro
        if (Math.abs(atras) > 0.35) lado = Math.sign(atras);
        const fundo = Math.max(-0.5, Math.min(0.4, -(fx * cx + fz * cz) * 0.5));
        const ax = dono.x + dx * lado * afasta + cx * fundo, az = dono.z + dz * lado * afasta + cz * fundo;
        if (px === null || Math.hypot(ax - px, az - pz) > 5) { px = ax; pz = az; antes = null; } // entrou no mapa ou teleportou
        const k = 1 - Math.exp(-dt * 7); px += (ax - px) * k; pz += (az - pz) * k;
        // nunca na frente do rosto: passando pelo meio, vai por trás do jogador
        const sx = (px - dono.x) * dx + (pz - dono.z) * dz; let d = (px - dono.x) * cx + (pz - dono.z) * cz;
        d = Math.min(d, -0.25 + Math.min(1, Math.abs(sx) / afasta) ** 4 * 1.5);
        const x = dono.x + dx * sx + cx * d, z = dono.z + dz * sx + cz * d;
        const anda = antes && dt > 0 && Math.hypot(dono.x - antes.x, dono.z - antes.z) / dt > 0.3;
        antes = { x: dono.x, z: dono.z };
        objeto.position.set(x, dono.y ?? 0, z);
        objeto.parent?.getWorldQuaternion(giroPai).invert(); virado.quaternion.copy(objeto.parent ? giroPai : giroPai.identity()).multiply(camera.quaternion);
        u.alto.value = ALTO + Math.sin(tempo * 2.6) * 0.08;

        const alvo = -(dono.rumo - giro) / (Math.PI / 4), dif = (((alvo - direcao) % 8) + 12) % 8 - 4;
        if (Math.abs(dif) > 0.56) direcao = ((Math.round(alvo) % 8) + 8) % 8; // só vira quando passa bem da divisa
        const BR = nivel >= 5 ? BRILHO[nivel - 5] : null;
        if (BR) u.cor.value.set(BR[0] / 255, (nivel === 15 ? 10 + 135 * (Math.sin(tempo * 2.2) + 1) / 2 : BR[1]) / 255, BR[2] / 255, 0.2 + 0.4 * BR[3]); else u.cor.value.w = 0;

        brilho.visible = false;
        if (!folha) return;
        let coluna;
        if (usa >= 0) {
          usa += dt; const q = Math.floor(usa * FPS_USA);
          if (q >= folha.usa) usa = -1; else coluna = folha.voa + q;
          const t = (usa * FPS_USA - ACERTO) / (folha.usa - ACERTO);
          if (usa >= 0 && t >= 0) { brilho.visible = true; brilho.position.y = u.alto.value + 0.3; brilho.scale.setScalar(0.5 + t * (1 + meia)); brilho.material.opacity = 1 - t * t; }
        }
        if (usa < 0) { fase = (fase + dt * (anda ? 13 : 8) / folha.voa) % 1; coluna = Math.floor(fase * folha.voa); }
        const [w, h] = folha.celula, linha = DESENHADA[direcao];
        u.ret.value.set(w, h, ...folha.pe); u.canto.value.set(coluna * w, linha * h); u.vira.value = direcao > 4 ? -1 : 1;
        figura.visible = true;
      },
      // A habilidade disparou: pula, incha e solta um anel. Devolve quando o efeito sai e quanto dura, em segundos.
      habilidade() { usa = 0; return { acertos: [ACERTO / FPS_USA], dura: (folha?.usa ?? 8) / FPS_USA }; },
      soltar() { solto = true; objeto.removeFromParent(); u.mapa.value?.dispose(); mat.dispose(); brilho.material.dispose(); },
    };
    eu.nivel(mais);
    return eu;
  }
  return { criar };
}
