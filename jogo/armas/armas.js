// Armas do RPG Web: 30 desenhos feitos por código, encaixados no boneco, com o brilho de +5 a +15.
// Formato em docs/CONTRATOS.md, "Classes: quem escreve o quê". Medidas em pixels do quadro do boneco (128).
import desenhos from './desenhos.js';
import { D, moldura, pincel, pintar } from './pintor.js';

export const ARMAS = Object.entries(desenhos).map(([id, { nome, tipo, degrau }]) => ({ id, nome, tipo, degrau }));

const FPS = 12, QUADROS = 24, PUXADAS = 5; // 5 desenhos de corda: solta e quatro com flecha
const PX = 1.8 / 97, ADIANTE = 0.35;                    // iguais aos do bonecos.js
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// desenha a arma numa tela só, girada e no tamanho pedido
function retrato(id, giro, escala, t) {
  const a = desenhos[id], partes = a.partes(0), q = moldura([partes], giro, escala, a.ef ? 7 * escala / D : 2), c = tela(q.w, q.h), x = c.getContext('2d');
  x.putImageData(pintar(partes, q), 0, 0); if (a.ef) a.ef(pincel(x, q, 0), t); c.moldura = q; return c;
}
const INCLINA = { espada: -0.785, cajado: -0.785, adaga: -0.785, arco: 0.35, pistola: -0.2, soqueira: 0 };
export function icone(id, lado = 64, escala, t = 0.12) { // canvas quadrado, a arma inteira; `escala` fixa mostra o tamanho real
  const tipo = desenhos[id].tipo, giro = INCLINA[tipo], q = moldura([desenhos[id].partes(0)], giro, 1, 0), folga = desenhos[id].ef ? 0.88 : 0.94;
  const r = retrato(id, giro, escala || Math.min(tipo === 'soqueira' ? 2.4 : 9, lado * folga / Math.max(q.w, q.h)), t), m = moldura([desenhos[id].partes(0)], giro, r.moldura.escala, 0), c = tela(lado, lado);
  c.getContext('2d').drawImage(r, Math.round(lado / 2 - m.w / 2 + m.ox - r.moldura.ox), Math.round(lado / 2 - m.h / 2 + m.oy - r.moldura.oy)); return c;
}

// ---------- brilho aprovado em docs/esbocos/brilho-de-arma.html: mesmas cores, forças e camadas
const BRILHO = [...Array(5).fill([0, 0, 0, 0]), [165, 195, 240, 0.15], [140, 190, 255, 0.28], [105, 170, 255, 0.45], [70, 140, 255, 0.6], [38, 105, 255, 0.76], [14, 68, 255, 0.9], [0, 36, 255, 1], [120, 6, 4, 0.6], [190, 6, 4, 0.85], [255, 10, 8, 1], [255, 20, 10, 1]];
const TAM_ESBOCO = 238; // comprimento da espada do esboço, para acertar a proporção do halo
function halo(folha, n) { // luz em volta, no formato da arma; guarda a soma das camadas dividida por 4
  const { q, base, f } = folha, k = BRILHO[n][3], borda = Math.ceil(62 * f * D), w = q.w + borda * 2, h = q.h + borda * 2, c = tela(w, h), x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'lighter';
  const passa = (blur, a, larg) => {
    const s = tela(w, h), y = s.getContext('2d'), r = larg / 2 * f * D; // silhueta engrossada
    for (let i = 0; i < 12; i++) y.drawImage(base, 0, 0, q.w, q.h, borda + Math.cos(i * 0.5236) * r, borda + Math.sin(i * 0.5236) * r, q.w, q.h);
    x.save(); x.shadowColor = `rgba(255,255,255,${a / 4})`; x.shadowBlur = blur * f * D; x.shadowOffsetX = 5000; x.drawImage(s, -5000, 0); x.restore();
  };
  passa(16 + 22 * k, k, 4 + 16 * k); passa(10 + 8 * k, k, 2 + 8 * k); if (n >= 8) passa(12, 0.8 * k, 8);
  if (n >= 10) { const e = n === 12 ? 0.4 : n === 13 ? 0.7 : 0.95; passa(34, e, 26); passa(5, e, 9); }
  return { c, borda };
}

const VERT = `uniform vec2 onde, eixo; uniform vec4 pose; varying vec2 vUv, vP;
void main(){ vUv=uv; vP=position.xy; vec2 p=position.xy*vec2(pose.x,pose.y); p=onde+vec2(p.x*eixo.x+p.y*eixo.y, -p.x*eixo.y+p.y*eixo.x);
  vec4 mv=modelViewMatrix*vec4(p,0.,1.); gl_Position=projectionMatrix*mv;
  // mesma profundidade do boneco (plano em pé sobre os pés), um fio à frente ou atrás
  vec3 pe=(modelViewMatrix*vec4(0.,0.,0.,1.)).xyz, cima=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz), frente=normalize(vec3(0.,-cima.z,max(cima.y,.25)));
  pe+=frente*(${ADIANTE}+pose.z); float t=dot(pe,frente)/min(dot(mv.xyz,frente),-1e-3); vec4 q=projectionMatrix*vec4(mv.xyz*t,1.); gl_Position.z=clamp(q.z/q.w,-1.,1.)*gl_Position.w; }`;
// ponto chapado, com a divisa misturada na largura de um ponto da tela, como a folha do boneco
const PONTO = `vec4 ponto(sampler2D m, vec2 uv, float col, float cols){ vec2 tam=vec2(textureSize(m,0)); tam.x/=cols; vec2 pt=clamp(uv*tam,vec2(.51),tam-.51), l=max(fwidth(uv*tam),1e-4), c=floor(pt-.5)+.5, k=clamp((pt-c-.5)/min(l,1.)+.5,0.,1.); vec2 a=c+k; a.x+=col*tam.x; return texture2D(m, a/vec2(tam.x*cols,tam.y)); }`;
const FRAG = `uniform sampler2D base, efeito; uniform vec4 cols; uniform vec4 cor; uniform vec4 faixa; varying vec2 vUv, vP; ${PONTO}
void main(){ vec4 c=ponto(base,vUv,cols.x,cols.y); vec3 r=c.rgb;
  if(cor.a>0.){ r+=cor.rgb*(.18+.42*cor.a); float d=1.-abs(dot(vP,vec2(faixa.y,1.-faixa.y))-faixa.x)/faixa.z; r+=max(d,0.)*(.15+.55*cor.a);
    if(faixa.w>0.){ vec2 e=1./vec2(textureSize(base,0)); vec2 u=vec2((vUv.x+cols.x)/cols.y,vUv.y); float m=min(min(texture2D(base,u+vec2(e.x,0.)).a,texture2D(base,u-vec2(e.x,0.)).a),min(texture2D(base,u+vec2(0.,e.y)).a,texture2D(base,u-vec2(0.,e.y)).a)); r+=cor.rgb*faixa.w*(1.-m); } }
  r=min(r,1.)*c.a; float a=c.a; if(cols.w>0.){ vec4 e=ponto(efeito,vUv,cols.z,cols.w); r=r*(1.-e.a)+e.rgb; a=a+e.a*(1.-a); }
  if(a<.08) discard; gl_FragColor=vec4(r,a); }`;
const FRAG_HALO = `uniform sampler2D mapa; uniform vec4 cor; varying vec2 vUv;
void main(){ float s=texture2D(mapa,vUv).r*4.*cor.a; if(s<.004) discard; gl_FragColor=vec4(min(cor.rgb*s,1.), min(s*.7,.82)); }`; // cobre um pouco o fundo: sem isso o azul some no piso claro
const FRAG_LUZ = `uniform vec4 cor; uniform vec4 luz; uniform float n; varying vec2 vP; // vP em unidades do esboço, a partir do centro da arma
void main(){ float r=length(vP), R=(n-7.)*6.*cor.a, q=r/R; vec3 o=vec3(0.);
  if(q<1.) o+= q<.35 ? mix(vec3(.45+.06*(n-9.)),cor.rgb*.5,q/.35) : cor.rgb*.5*(1.-(q-.35)/.65);
  if(n>12.5) for(int i=0;i<14;i++){ float f=float(i), a=f*2.399+luz.x*.12, e=(26.+mod(f*37.,30.))*(n-10.)/3.*(.8+.2*sin(luz.x*3.+f)); vec2 d=vec2(cos(a),sin(a)); float x=dot(vP,d)/e, y=abs(dot(vP,vec2(-d.y,d.x))); if(x>0.&&x<1.) o+=mix(vec3(.7),cor.rgb*.2,x)*(1.-x)*clamp((2.*(1.-x)-y)*luz.y+.5,0.,1.); }
  if(n>14.5) for(int i=0;i<26;i++){ float f=float(i), t=fract(luz.x*.35+f*.137), a=f*2.399, k=40.+mod(f*53.,95.); vec2 p=vec2(cos(a)*k,sin(a)*k*.75-t*34.); p=vec2(p.x*luz.z-p.y*luz.w,p.x*luz.w+p.y*luz.z); o+=vec3(1.,.75+mod(f,60.)/255.,.47)*sin(t*3.14)*clamp((1.6+mod(f,3.)*.5-length(vP-p))*luz.y+.5,0.,1.); }
  float m=max(o.r,max(o.g,o.b)); if(m<.01) discard; gl_FragColor=vec4(min(o,1.),min(m,1.)*.75); }`;

export function criarArmas(THREE) {
  const folhas = new Map(), giroPai = new THREE.Quaternion();
  const textura = (c, liso) => { const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.premultiplyAlpha = !liso; return t; };

  function folhaDe(id) { // desenha uma vez e guarda para todos os bonecos com a mesma arma
    if (folhas.has(id)) return folhas.get(id);
    const a = desenhos[id]; if (!a) throw new Error(`Arma desconhecida: ${id}`);
    const n = a.tipo === 'arco' ? PUXADAS : 1, estados = Array.from({ length: n }, (_, i) => a.partes(i / (PUXADAS - 1))), q = moldura(estados, 0, D, a.ef ? 14 : 2);
    const c = tela(q.w * n, q.h), x = c.getContext('2d'); estados.forEach((p, i) => x.putImageData(pintar(p, q), q.w * i, 0));
    let ef = null, nq = 0;
    if (a.ef) { nq = QUADROS; ef = tela(q.w * nq, q.h); const y = ef.getContext('2d'); for (let i = 0; i < nq; i++) a.ef(pincel(y, q, q.w * i), i / nq); }
    const xs = estados[0].flatMap((p) => p.f.map((v) => v[0])), ys = estados[0].flatMap((p) => p.f.map((v) => v[1])), dx = Math.max(...xs) - Math.min(...xs), dy = Math.max(...ys) - Math.min(...ys);
    const geo = new THREE.PlaneGeometry(q.w / D, q.h / D); geo.translate((q.w / 2 - q.ox) / D, -(q.h / 2 - q.oy) / D, 0);
    const base = tela(q.w, q.h); base.getContext('2d').putImageData(pintar(estados[0].filter((p) => p.m !== 'corda'), q), 0, 0); // forma do halo: sem a corda do arco
    const F = { a, q, n, nq, base, geo, mapa: textura(c), efeito: ef && textura(ef), meio: [(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2], emPe: dy > dx, f: Math.max(dx, dy, 45) / TAM_ESBOCO, halos: new Map() };
    folhas.set(id, F); return F;
  }
  function haloDe(F, n) {
    if (!F.halos.has(n)) { const { c, borda } = halo(F, n), { q } = F, geo = new THREE.PlaneGeometry(c.width / D, c.height / D); geo.translate((c.width / 2 - q.ox - borda) / D, -(c.height / 2 - q.oy - borda) / D, 0); F.halos.set(n, { mapa: textura(c, true), geo }); }
    return F.halos.get(n);
  }

  function criar(id) {
    const F = folhaDe(id), tipo = F.a.tipo, objeto = new THREE.Group(); objeto.name = `arma-${id}`;
    let nv = 0, tempo = Math.random() * 10, passoCorda = 0;
    const cor = new THREE.Vector4(), corHalo = new THREE.Vector4(), cols = new THREE.Vector4(0, F.n, 0, F.nq), faixa = new THREE.Vector4(0, F.emPe ? 0 : 1, 1, 0), luz = new THREE.Vector4();
    const uN = { value: 0 }, uHalo = { value: null };
    const mist = { transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
    const novo = () => { // uma cópia por mão; só a soqueira usa a segunda
      const pos = { onde: { value: new THREE.Vector2() }, eixo: { value: new THREE.Vector2(1, 0) }, pose: { value: new THREE.Vector4(1, 1, 0, 0) } }, g = new THREE.Group();
      const m = new THREE.Mesh(F.geo, new THREE.ShaderMaterial({ ...mist, vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...pos, base: { value: F.mapa }, efeito: { value: F.efeito }, cols: { value: cols }, cor: { value: cor }, faixa: { value: faixa } } }));
      m.frustumCulled = false; g.add(m); g.scale.setScalar(PX); objeto.add(g); return { g, m, pos, h: null, l: null };
    };
    const lados = [novo()]; if (tipo === 'soqueira') { lados.push(novo()); lados[1].g.visible = false; }

    function vestirBrilho() {
      for (const o of lados) {
        if (nv >= 5) { const b = haloDe(F, nv); uHalo.value = b.mapa;
          if (!o.h) { o.h = new THREE.Mesh(b.geo, new THREE.ShaderMaterial({ ...mist, vertexShader: VERT, fragmentShader: FRAG_HALO, uniforms: { ...o.pos, mapa: uHalo, cor: { value: corHalo } } })); o.h.frustumCulled = false; o.g.add(o.h); }
          o.h.geometry = b.geo; }
        if (nv >= 9 && !o.l) { const c = F.a.centro, vs = VERT.replace('vP=position.xy;', `vP=(position.xy-vec2(${c[0].toFixed(2)},${(-c[1]).toFixed(2)}))/${F.f.toFixed(4)}; vP.y=-vP.y;`), geo = new THREE.PlaneGeometry(290 * F.f, 290 * F.f); geo.translate(c[0], -c[1], 0);
          o.l = new THREE.Mesh(geo, new THREE.ShaderMaterial({ ...mist, vertexShader: vs, fragmentShader: FRAG_LUZ, uniforms: { ...o.pos, cor: { value: cor }, luz: { value: luz }, n: uN } })); o.l.frustumCulled = false; o.g.add(o.l); }
        if (o.h) o.h.visible = nv >= 5; if (o.l) o.l.visible = nv >= 9;
      }
    }

    function assentar(o, x, y, ang, comp, frente, vira) {
      o.pos.onde.value.set(x - 64, 112 - y); o.pos.eixo.value.set(Math.cos(ang), Math.sin(ang)); o.pos.pose.value.set(comp, vira ? -1 : 1, frente ? 0.03 : -0.03, 0);
      const r = frente ? 2.1 : 1.9; o.m.renderOrder = r; if (o.h) o.h.renderOrder = r - 0.02; if (o.l) o.l.renderOrder = r + 0.02;
      luz.z = Math.cos(ang); luz.w = -Math.sin(ang) * (vira ? -1 : 1);
    }

    const arma = {
      objeto, id, tipo,
      // encaixe do boneco → posição. `op.costas`: guardada (recebe o encaixe `costas`); `op.mao2`: encaixe da outra mão, para a soqueira
      por(e, camera, op = {}) {
        if (objeto.parent) { objeto.parent.getWorldQuaternion(giroPai).invert(); objeto.quaternion.copy(giroPai).multiply(camera.quaternion); } else objeto.quaternion.copy(camera.quaternion);
        const o = lados[0];
        if (lados[1]) { lados[1].g.visible = !!op.mao2; if (op.mao2) { const b = op.mao2; assentar(lados[1], b.x, b.y, b.angulo, Math.max(0.7, b.comprimento ?? 1), b.frente, Math.cos(b.angulo) < 0); } }
        if (!op.costas || tipo === 'soqueira') { cols.x = passoCorda;
          // o arco fica em pé mesmo mirando para a câmera
          if (tipo === 'arco') { const v = Math.cos(e.angulo) < -0.01, d = v ? Math.PI - ((e.angulo + 6.2832) % 6.2832) : e.angulo, t = Math.max(-0.35, Math.min(0.35, d)); return assentar(o, e.x, e.y, v ? Math.PI - t : t, Math.max(0.5, e.comprimento ?? 1), e.frente, v); }
           return assentar(o, e.x, e.y, e.angulo, Math.max(tipo === 'soqueira' ? 0.7 : 0.45, e.comprimento ?? 1), e.frente, Math.cos(e.angulo) < 0); }
        cols.x = 0; // guardado, o arco fica com a corda solta
        const perfil = Math.min(1, Math.abs(e.x - 64) / 6), lado = e.frente ? 1 : -1; // de lado a arma fica quase em pé
        if (tipo === 'pistola' || tipo === 'adaga') { // cintura, do lado da mão direita
          const frente = !(perfil > 0.9 && !e.frente), ang = 1.57 - lado * 0.35, x = e.x + lado * 9.5 * (1 - perfil * 0.8), y = e.y + 21;
          return assentar(o, x, y, ang, 0.9, frente, lado > 0);
        }
        const deita = (tipo === 'arco' ? 0.45 : 0.62) * (1 - perfil * 0.55) * lado, ang = tipo === 'arco' ? (lado > 0 ? 0 : Math.PI) + deita : (tipo === 'cajado' ? -1.57 : 1.57) + deita, vira = tipo === 'arco' ? lado < 0 : Math.cos(ang) < 0;
        const mx = F.meio[0], my = F.meio[1] * (vira ? -1 : 1), cx = mx * Math.cos(ang) - my * Math.sin(ang), cy = mx * Math.sin(ang) + my * Math.cos(ang);
        assentar(o, e.x - cx, e.y + (tipo === 'cajado' ? 6 : 9) - cy, ang, 1, e.frente, vira);
      },
      atualizar(dt) {
        tempo += dt; if (F.nq) cols.z = Math.floor(tempo * FPS) % F.nq;
        if (nv < 5) return;
        let [r, g, b, k] = BRILHO[nv]; if (nv === 15) { const m = (Math.sin(tempo * 2.2) + 1) / 2; r = 255; g = 10 + 135 * m; b = 8 + 40 * m; }
        const pu = nv >= 14 ? 0.82 + 0.18 * Math.sin(tempo * 4) : nv >= 9 ? 0.94 + 0.06 * Math.sin(tempo * 2.5) : 1;
        cor.set(r / 255, g / 255, b / 255, k); corHalo.set(r / 255, g / 255, b / 255, pu); uN.value = nv; luz.x = tempo; luz.y = F.f * 2;
        faixa.set((((tempo * 0.45) % 1.5) * 300 - 155) * F.f + (F.emPe ? 0 : F.meio[0]), F.emPe ? 0 : 1, 35 * F.f, nv >= 10 ? 0.75 * pu : 0);
      },
      nivel(n) { nv = Math.max(0, Math.min(15, n | 0)); if (nv < 5) cor.w = 0; vestirBrilho(); arma.atualizar(0); return arma; },
      puxar(k) { if (F.n > 1) cols.x = passoCorda = Math.ceil(Math.max(0, Math.min(1, k)) * (PUXADAS - 1)); }, // só no arco; 0 = sem flecha
      soltar() { objeto.removeFromParent(); for (const o of lados) for (const m of [o.m, o.h, o.l]) if (m) { m.material.dispose(); if (m === o.l) m.geometry.dispose(); } }, // desenho fica guardado para a próxima
    };
    return arma;
  }
  return { criar, icone };
}
