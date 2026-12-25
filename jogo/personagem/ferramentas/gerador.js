// Transforma um corpo do KayKit em boneco 2D: refaz a proporção, põe cabeça própria,
// pinta em tons chapados, desenha o contorno e fotografa nas 8 direções.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { PERSONAGENS } from './personagens.js';
import { montarCabeca } from './cabeca.js';

export const Q = 128, PES = 112;
const INCLINACAO = 22 * Math.PI / 180;
const ALTURA_PX = 97;              // do pé ao topo da cabeça do corpo base
const SS = 4;                      // cada pixel final nasce de 4 x 4
const PARADO = 6, ANDANDO = 8;
const CORPOS = '../../../bibliotecas/kaykit/personagens/corpos/';

// ---- proporção ----
const P = { quadril: 0.76, pescoco: 1.43, cabeca: 0.76, tronco: 0.8, perna: 0.13 };
const TOPO = P.pescoco + (2.1 - 1.24) * P.cabeca;
const PX = ALTURA_PX / (TOPO * Math.cos(INCLINACAO) + 0.05); // px por unidade do modelo

const yTronco = (y) => P.quadril + (y - 0.52) * (1.35 - P.quadril) / (1.24 - 0.52);
function mapa(regiao, v, p) {
  const { x, y, z } = v, s = Math.sign(x), a = Math.abs(x);
  const gordo = p.forte ? 1.12 : p.feminino ? 0.9 : 1;
  if (regiao === 'cabeca') return v.set(x * P.cabeca, P.pescoco + (y - 1.24) * P.cabeca, z * P.cabeca);
  if (regiao === 'perna') {
    const g = p.feminino ? 0.8 : 0.9;
    const yy = y < 0.12 ? y : 0.12 + (y - 0.12) * (P.quadril - 0.12) / (0.52 - 0.12);
    return v.set(s * P.perna + (x - s * 0.17) * g, yy, z * 0.92);
  }
  if (regiao === 'braco') {
    const g = p.forte ? 0.98 : p.feminino ? 0.74 : 0.84, om = 0.21 * P.tronco * gordo + 0.015;
    return v.set(s * (a < 0.21 ? om - (0.21 - a) * 0.8 : om + (a - 0.21) * 0.98), yTronco(1.11) + (y - 1.11) * g, z * g);
  }
  let k = P.tronco * gordo, yy = yTronco(y);
  if (regiao === 'tronco') {
    if (p.feminino) k *= 1 - 0.14 * Math.exp(-(((y - 0.72) / 0.12) ** 2)); // cintura
    if (p.saia && y < 0.6) { const t = (0.6 - y) / 0.25; yy = yTronco(0.6) - t * 0.42 * p.saia; k *= 1 + 0.24 * t; }
  }
  return v.set(x * k, yy, z * k * 0.94);
}
const regiaoDoOsso = (n) => /leg|foot|toe|heel|knee/i.test(n) ? 'perna' : /arm|wrist|hand|elbow/i.test(n) ? 'braco' : n === 'head' ? 'cabeca' : 'tronco';

// ---- tinta ----
const VERT = `
#include <common>
#include <skinning_pars_vertex>
attribute vec3 tinta; attribute float tipo; attribute vec3 molde;
varying vec3 vN; varying vec3 vT; varying float vTipo; varying vec3 vM; varying float vZ;
void main(){
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vec4 mv = modelViewMatrix*vec4(transformed,1.); vZ=-mv.z;
  vN = normalMatrix*objectNormal; vT=tinta; vTipo=tipo; vM=molde;
  gl_Position=projectionMatrix*mv;
}`;
// tipos: 0 pano, 1 pele, 2 cabelo, 3 metal, 4 rosto
const FRAG = `
precision highp float;
layout(location=0) out vec4 oCor; layout(location=1) out vec4 oDado;
uniform vec3 olhos; uniform vec3 pelo; uniform float feminino; uniform float idoso; uniform float parte;
varying vec3 vN; varying vec3 vT; varying float vTipo; varying vec3 vM; varying float vZ;
float elipse(vec2 p, vec2 r){ return length(p/r)-1.; }
vec3 satura(vec3 c,float k){ float l=dot(c,vec3(.3,.59,.11)); return clamp(mix(vec3(l),c,k),0.,1.); }
void main(){
  vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n;
  float t=vTipo+.5; vec3 c=vT;
  float l=dot(n,normalize(vec3(-.5,.75,.55)));
  bool pele=t>1.&&t<2., cabelo=t>2.&&t<3., metal=t>3.&&t<4., rosto=t>4.;
  if(rosto) l=.12+dot(normalize(mix(n,vec3(-.25,.35,.9),.55)),normalize(vec3(-.5,.6,.65)));
  if(!rosto&&!cabelo&&parte<.5&&vM.y>1.13) l-=.45;                 // sombra da cabeça no pescoço
  if(parte>4.5&&parte<5.5) l=l*.55+.24+.26*sin(vM.x*17.+vM.y*2.+1.)*smoothstep(1.05,.1,vM.y);       // dobras da capa
  vec3 frio=vec3(.72,.66,.92), quente=vec3(1.,.72,.68);
  vec3 s1=(pele||rosto)?mix(vec3(1.),vec3(.93,.70,.68),1.):mix(vec3(1.),frio,.72);
  vec3 s2=(pele||rosto)?vec3(.80,.54,.58):vec3(.55,.46,.76);
  vec3 cor=c;
  if(metal){ cor = l>.86?vec3(1.):l>.5?c:l>.12?c*vec3(.74,.76,.9):c*vec3(.48,.48,.7); }
  else if(l<-.12) cor=satura(c*s2,1.2); else if(l<.34) cor=satura(c*s1,1.15);
  else if(l>.93&&!pele&&!rosto) cor=mix(c,vec3(1.),.14);
  if(cabelo){ // faixa de brilho em ziguezague, no alto do lado da luz
    float fi=atan(vM.x,vM.z); float z=abs(fract(fi*2.6)*2.-1.);
    float h=n.y+z*.10; if(l>.42&&h>.60&&h<.76) cor=mix(c,vec3(1.,.97,.9),.42);
  }
  if(rosto&&vM.z>.05){
    float X=atan(vM.x,vM.z)*.41; vec2 q=vec2(abs(X),vM.y); float lado=sign(X);
    vec3 traco=vec3(.20,.10,.16);
    float bo=elipse(q-vec2(.30,1.455),vec2(.075,.04)); if(bo<0.) cor=mix(cor,vec3(1.,.50,.48),.45);   // bochecha
    vec2 e=q-vec2(.196,1.572); float alto=mix(.108,.118,feminino)*mix(1.,.72,idoso);
    float fora=elipse(e,vec2(.082,alto));
    if(fora<0.){
      cor=vec3(1.); vec2 ir=vec2(X-lado*.186,vM.y-1.565);
      if(elipse(ir,vec2(.062,alto*.95))<0.) cor=mix(olhos*1.25+.08,olhos*.42,smoothstep(-.06,.05,ir.y));
      if(elipse(ir-vec2(0.,.005),vec2(.027,.05))<0.) cor=traco*.6;
      if(elipse(vec2(X-lado*.186,vM.y)-vec2(-.028,1.605),vec2(.026,.03))<0.) cor=vec3(1.);
    }
    if(fora<.32&&e.y>alto*.35) if(fora>-.22) cor=traco;                                             // cílio de cima
    if(feminino>.5&&elipse(e-vec2(.088,.052),vec2(.03,.022))<0.) cor=traco;
    float sob=abs(q.y-(1.735+.03*sin((q.x-.06)*9.)-.0)); if(sob<mix(.016,.012,feminino)+.012*idoso&&q.x>.10&&q.x<.265) cor=mix(pelo*.55,traco,.25);
    if(abs(vM.y-(1.372+1.6*X*X))<.016&&q.x<.07) cor=vec3(.60,.20,.22);                      // boca
  }
  oCor=vec4(clamp(cor,0.,1.),1.); oDado=vec4(vZ,parte+vTipo*.1,n.x,1.);
}`;
const lerp = (a, b, t) => a + (b - a) * t, suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.autoClear = false;
const cam = new THREE.OrthographicCamera(-Q / 2 / PX, Q / 2 / PX, PES / PX, -(Q - PES) / PX, 0.1, 40);
const dirCam = new THREE.Vector3(0, Math.sin(INCLINACAO), Math.cos(INCLINACAO));
cam.position.copy(dirCam).multiplyScalar(15); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();

const opcoes = { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false };
let rtA, rtB, rtC, dens = 0;
const tela = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); tela.frustumCulled = false;
const cenaTela = new THREE.Scene().add(tela), camTela = new THREE.Camera();
const VT = 'varying vec2 u; void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const contorno = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, uniforms: { a: { value: null }, d: { value: null }, r: { value: 4 } }, vertexShader: VT, fragmentShader: `
precision highp float; out vec4 o; varying vec2 u; uniform sampler2D a,d; uniform float r;
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 c=texelFetch(a,p,0); vec4 m=texelFetch(d,p,0);
  ivec2 lim=textureSize(a,0)-1; float perto=1e9; vec3 cp=vec3(0.); bool acha=false, dentro=false, troca=false;
  int R=int(ceil(r)); 
  for(int y=-R;y<=R;y++)for(int x=-R;x<=R;x++){ float dd=length(vec2(x,y)); if(dd>r+.2) continue;
    ivec2 q=clamp(p+ivec2(x,y),ivec2(0),lim); vec4 k=texelFetch(d,q,0); if(k.a<.5) continue;
    if(dd<perto){perto=dd; cp=texelFetch(a,q,0).rgb; acha=true;}
    if(c.a>.5&&dd<=r*.62){ if(m.x-k.x>.10) dentro=true; }
    if(c.a>.5&&dd<=r*.42){ if(abs(m.y-k.y)>.05&&m.x-k.x>.004) troca=true; } }
  if(c.a>.5){ vec3 q=c.rgb; if(dentro) q=q*vec3(.34,.27,.38); else if(troca) q=q*vec3(.55,.45,.55); o=vec4(q,1.); }
  else if(acha) o=vec4(mix(vec3(.13,.07,.15),cp*vec3(.26,.18,.28),.55),1.); else o=vec4(0.); }` });
const reduz = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, uniforms: { a: { value: null } }, vertexShader: VT, fragmentShader: `
precision highp float; out vec4 o; uniform sampler2D a;
void main(){ ivec2 p=ivec2(gl_FragCoord.xy)*${SS}; vec4 s=vec4(0.); for(int y=0;y<${SS};y++)for(int x=0;x<${SS};x++) s+=texelFetch(a,p+ivec2(x,y),0);
  o=s.a>0.?vec4(s.rgb/s.a,s.a/${SS * SS}.):vec4(0.); }` });
function preparar(d) {
  if (dens === d) return; dens = d; const g = Q * d * SS;
  rtA = new THREE.WebGLRenderTarget(g, g, { ...opcoes, count: 2 });
  rtB = new THREE.WebGLRenderTarget(g, g, { ...opcoes, type: THREE.UnsignedByteType, depthBuffer: false });
  rtC = new THREE.WebGLRenderTarget(Q * d, Q * d, { ...opcoes, type: THREE.UnsignedByteType, depthBuffer: false });
  contorno.uniforms.r.value = SS * d * (d > 1 ? 0.95 : 1.05);
}
function foto(cena) {
  renderer.setRenderTarget(rtA); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(cena, cam);
  tela.material = contorno; contorno.uniforms.a.value = rtA.textures[0]; contorno.uniforms.d.value = rtA.textures[1];
  renderer.setRenderTarget(rtB); renderer.clear(); renderer.render(cenaTela, camTela);
  tela.material = reduz; reduz.uniforms.a.value = rtB.texture;
  renderer.setRenderTarget(rtC); renderer.clear(); renderer.render(cenaTela, camTela);
  const n = Q * dens, b = new Uint8Array(n * n * 4); renderer.readRenderTargetPixels(rtC, 0, 0, n, n, b); return b;
}

// ---- montagem ----
const cache = {};
const carregar = (n) => cache[n] ??= new GLTFLoader().loadAsync(CORPOS + n + '.glb');
const I = new THREE.Matrix4();

async function montar(p) {
  delete cache[p.corpo]; // cada boneco usa o seu modelo
  const gltf = await carregar(p.corpo); delete cache[p.corpo];
  const raiz = gltf.scene; raiz.updateMatrixWorld(true);
  const malhas = [], ossos = [];
  raiz.traverse((o) => { if (o.isMesh) malhas.push(o); if (o.isBone) ossos.push(o); });
  const velho = new Map(), novo = new Map(), delta = new Map(), cru = new Map();
  const pos = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Vector3();
  for (const o of ossos) {
    velho.set(o, o.matrixWorld.clone());
    o.matrixWorld.decompose(pos, q, e);
    if (o.name === 'root') pos.set(0, 0, 0); else mapa(regiaoDoOsso(o.name), pos, p);
    novo.set(o, new THREE.Matrix4().compose(pos, q, new THREE.Vector3(1, 1, 1)));
  }
  for (const o of ossos) if (novo.has(o.parent)) {
    const a = new THREE.Vector3().setFromMatrixPosition(novo.get(o.parent).clone().invert().multiply(novo.get(o)));
    const b = new THREE.Vector3().setFromMatrixPosition(velho.get(o.parent).clone().invert().multiply(velho.get(o)));
    delta.set(o, a.sub(b));
  }
  const osso = (n) => ossos.find((o) => o.name === n);
  const uniforms = (parte) => ({ olhos: { value: new THREE.Color().setRGB(...hex(p.olhos)) }, pelo: { value: new THREE.Color().setRGB(...hex(p.barba || p.cabelo.cor)) }, feminino: { value: p.feminino ? 1 : 0 }, idoso: { value: p.barbaLonga ? 1 : 0 }, parte: { value: parte } });
  const mat = (parte) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: uniforms(parte) });
  const balanco = { capa: null, cabelo: null, bainha: [] };

  // tinta por vértice a partir da paleta; tira os triângulos escondidos
  function pintar(geo, cores, molde) {
    const uv = geo.attributes.uv, n = uv.count, t = new Float32Array(n * 3), tp = new Float32Array(n), fora = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const v = uv.getY(i) * 4, cel = Math.floor(v) * 8 + Math.floor(uv.getX(i) * 8);
      const c = cores[cel];
      if (!c) { fora[i] = 1; continue; }
      const [cor, m] = c.split(' '), ehPele = cor === 'pele', k = ehPele ? 1 : 1.05 - 0.14 * (v % 1);
      hex(ehPele ? p.pele : cor).forEach((x, j) => { t[i * 3 + j] = Math.min(1, x * k); }); tp[i] = ehPele ? 1 : m ? 3 : 0;
    }
    geo.setAttribute('tinta', new THREE.BufferAttribute(t, 3)); geo.setAttribute('tipo', new THREE.BufferAttribute(tp, 1)); geo.setAttribute('molde', molde);
    const id = geo.index.array, bom = [];
    for (let i = 0; i < id.length; i += 3) if (!fora[id[i]] && !fora[id[i + 1]] && !fora[id[i + 2]]) bom.push(id[i], id[i + 1], id[i + 2]);
    geo.setIndex(bom);
  }
  const soCor = (cor) => new Proxy({}, { get: () => cor });
  // leva a geometria para o molde novo; se for presa a um osso, volta para o espaço dele
  function ajustar(o, regiao, cores, parte, antes) {
    const geo = o.geometry.clone(), a = geo.attributes.position, molde = new Float32Array(a.count * 3), v = new THREE.Vector3();
    const arr = new Float32Array(a.count * 3), pai = o.isSkinnedMesh ? null : o.parent;
    const volta = pai ? novo.get(pai).clone().invert() : I;
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); antes?.(v);
      v.toArray(molde, i * 3); mapa(regiao, v, p).applyMatrix4(volta).toArray(arr, i * 3);
    }
    if (pai) geo.applyMatrix4(new THREE.Matrix4().extractRotation(volta.clone().multiply(o.matrixWorld)));
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    if (antes || p.saia && regiao === 'tronco') geo.computeVertexNormals();
    pintar(geo, cores, new THREE.BufferAttribute(molde, 3));
    if (regiao === 'tronco' && p.saia) saiaSegue(o, geo, molde);
    o.geometry = geo; o.material = mat(parte); o.frustumCulled = false; o.visible = true;
    if (pai) { o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1); }
  }
  // a barra da saia acompanha as coxas para a perna não furar o pano
  function saiaSegue(o, geo, molde) {
    const ix = (n) => o.skeleton.bones.findIndex((b) => b.name === n), e = ix('upperlegl'), d = ix('upperlegr'), q = ix('hips');
    const si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
    for (let i = 0; i < si.count; i++) {
      const t = 1 - suave(0.4, 0.62, molde[i * 3 + 1]); if (molde[i * 3 + 1] > 0.6) continue;
      const w = 0.75 * t, l = suave(-0.3, 0.3, molde[i * 3]);
      si.setXYZW(i, e, d, q, 0); sw.setXYZW(i, w * l, w * (1 - l), 1 - w, 0);
    }
  }
  // gira uma peça em volta de um ponto do molde novo (capa e cabelo comprido)
  function pivo(lista, pai, x, y, z) {
    const g = new THREE.Group(), m = novo.get(pai).clone().invert(), base = new THREE.Matrix4().makeTranslation(x, y, z);
    m.multiply(base).decompose(g.position, g.quaternion, g.scale); pai.add(g);
    const w = new THREE.Matrix4().makeTranslation(-x, -y, -z).multiply(novo.get(pai));
    for (const o of lista) { o.geometry.applyMatrix4(w); g.add(o); }
    const giro = new THREE.Group(); g.add(giro); giro.add(...lista); return giro;
  }
  for (const o of malhas) {
    const n = o.name; o.visible = false;
    if (/_Arm/.test(n)) ajustar(o, 'braco', p.cores.Arm, /Left/.test(n) ? 1 : 2);
    else if (/_Leg/.test(n)) ajustar(o, 'perna', p.cores.Leg, /Left/.test(n) ? 3 : 4);
    else if (/_Body/.test(n)) ajustar(o, 'tronco', p.cores.Body, 0);
    else if (/_Cape/.test(n) && p.capa) { ajustar(o, 'capa', soCor(p.capa), 5); balanco.capa = pivo([o], o.parent, 0, 1.33, -0.1); }
    else if (/Knight_Helmet/.test(n) && p.elmo) ajustar(o, 'cabeca', p.elmo, 6);
    else if (/Barbarian_Hat/.test(n) && p.urso) ajustar(o, 'cabeca', p.urso, 6, (v) => { v.y = 1.6 + (v.y - 1.6) * 0.94 + 0.02; });
    else if (/Head_Hooded/.test(n)) ajustar(o, 'cabeca', { 9: p.capuz }, 6, (v) => { v.z -= 0.02; });
  }
  if (p.chapeu) { // o chapéu sai do modelo do mago
    const g = await new GLTFLoader().loadAsync(CORPOS + 'Mage.glb'); g.scene.updateMatrixWorld(true);
    const h = g.scene.getObjectByName('Mage_Hat'), cab = osso('head');
    const o = new THREE.Mesh(h.geometry, null); const mw = h.matrixWorld.clone(); cab.add(o); o.matrixWorld.copy(mw);
    const palha = p.chapeu.tipo === 'palha';
    ajustar(o, 'cabeca', p.chapeu, 6, (v) => {
      const b = 1.94, r = Math.hypot(v.x, v.z); let y = v.y - b;
      if (palha) { // copa baixa e redonda, aba larga
        const k = r > 0.62 ? 0.8 : y > 0.2 ? Math.min(0.5, 0.1 + r * 1.6) / Math.max(r, 0.05) : 0.95;
        if (y > 0.2) { const c = suave(0.35, 0.8, y); v.x = lerp(v.x * k, 0, c * 0.5); v.z = lerp(v.z * k, 0, c * 0.5); y = 0.2 + 0.14 * Math.min(1, (y - 0.2) * 2.2); } else { v.x *= k; v.z *= k; }
      } else { if (y > 0) y *= 0.6; const k = r > 0.62 ? 0.78 : 0.88; v.x *= k; v.z *= k; }
      v.y = b + 0.02 + y;
    });
  }
  { // cabeça própria
    const cab = osso('head'), volta = novo.get(cab).clone().invert(), soltos = [];
    let i = 0;
    for (const f of montarCabeca(p)) {
      if (p.capuz && f.tipo === 'pele' && i > 0 && i < 3) { i++; continue; } // orelhas dentro do capuz
      const g = f.geo, a = g.attributes.position, molde = a.clone(), v = new THREE.Vector3();
      let baixo = 9;
      for (let k = 0; k < a.count; k++) { v.fromBufferAttribute(a, k); baixo = Math.min(baixo, v.y); mapa('cabeca', v, p).applyMatrix4(volta); a.setXYZ(k, v.x, v.y, v.z); }
      g.computeVertexNormals();
      const c = hex(f.cor), t = new Float32Array(a.count * 3), tp = new Float32Array(a.count).fill({ liso: 0, pele: 1, cabelo: 2, rosto: 4 }[f.tipo]);
      for (let k = 0; k < a.count; k++) t.set(c, k * 3);
      g.setAttribute('tinta', new THREE.BufferAttribute(t, 3)); g.setAttribute('tipo', new THREE.BufferAttribute(tp, 1)); g.setAttribute('molde', molde);
      const o = new THREE.Mesh(g, mat(f.tipo === 'rosto' ? 7 : 8 + (i++) * 0.06)); o.frustumCulled = false; cab.add(o);
      if (p.cabelo.estilo === 'rabo' && f.tipo === 'cabelo' && baixo < 1.21 && molde.getZ(5) < 0) soltos.push(o);
    }
    if (soltos.length) balanco.cabelo = pivo(soltos, cab, 0, P.pescoco + 0.72 * P.cabeca, -0.42 * P.cabeca);
  }
  // esqueleto novo
  const vistos = new Set();
  raiz.traverse((o) => { if (o.isSkinnedMesh && o.visible) { o.bindMatrix.identity(); o.bindMatrixInverse.identity(); if (!vistos.has(o.skeleton)) { vistos.add(o.skeleton); o.skeleton.boneInverses = o.skeleton.bones.map((b) => novo.get(b).clone().invert()); } } });

  const cena = new THREE.Scene(), giro = new THREE.Group(); giro.add(raiz); cena.add(giro);
  const mix = new THREE.AnimationMixer(raiz); let acao = null;
  for (const o of ossos) cru.set(o, o.position.clone());
  const pes = [osso('footl'), osso('footr')], dedos = [osso('toesl'), osso('toesr')];
  const pernas = malhas.filter((o) => /_Leg/.test(o.name)), tmp = new THREE.Vector3();
  const bracos = ossos.filter((o) => /arm|wrist|hand/i.test(o.name) && !/IK/.test(o.name));
  function amostra(nome, t) {
    for (const o of ossos) o.position.copy(cru.get(o));
    const clip = gltf.animations.find((a) => a.name === nome);
    if (acao?.getClip() !== clip) { mix.stopAllAction(); for (const o of ossos) cru.set(o, o.position.clone()); acao = mix.clipAction(clip); acao.play(); }
    mix.setTime(t * clip.duration * 0.99999);
    for (const o of ossos) cru.get(o).copy(o.position);
  }
  // Andar = pernas da Walking_C com o balanço de braços da Walking_A pela metade
  function pose(nome, t, andar) { // t de 0 a 1
    let mao = null;
    if (andar) {
      amostra('Idle', 0); mao = bracos.map((o) => o.quaternion.clone());
      amostra('Walking_A', t); bracos.forEach((o, i) => mao[i].slerp(o.quaternion, 0.55));
    }
    amostra(nome, t);
    if (mao) bracos.forEach((o, i) => o.quaternion.copy(mao[i]));
    for (const o of ossos) if (delta.has(o)) o.position.add(delta.get(o));
    const f = t * Math.PI * 2;
    if (balanco.capa) balanco.capa.rotation.x = andar ? 0.26 + 0.07 * Math.sin(f * 2 + 0.6) : 0.05 + 0.02 * Math.sin(f);
    if (balanco.capa) balanco.capa.rotation.z = andar ? 0.04 * Math.sin(f) : 0;
    if (balanco.cabelo) { balanco.cabelo.rotation.x = andar ? 0.12 + 0.08 * Math.sin(f * 2 + 0.3) : 0.02 * Math.sin(f); balanco.cabelo.rotation.z = andar ? 0.12 * Math.sin(f) : 0; }
    const r = giro.rotation.y; giro.rotation.y = 0; giro.position.y = 0; giro.updateMatrixWorld(true);
    let min = 9; // assenta a sola no chão
    for (const o of pernas) { o.skeleton.update(); const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i += 2) { tmp.fromBufferAttribute(a, i); if (o.geometry.attributes.molde.getY(i) > 0.1) continue; o.applyBoneTransform(i, tmp); min = Math.min(min, tmp.y); } }
    giro.position.y = -min; giro.rotation.y = r; giro.updateMatrixWorld(true);
  }
  // quanto o corpo anda por ciclo, medido pelo pé que está no chão
  let passo = 0, ant = null; const N = 48;
  giro.rotation.y = 0;
  for (let i = 0; i <= N; i++) { pose('Walking_C', (i % N) / N, true); const z = dedos.map((o) => o.getWorldPosition(new THREE.Vector3())); if (ant) { const k = z[0].y < z[1].y ? 0 : 1; passo += Math.max(0, ant[k].z - z[k].z); } ant = z; }
  return { cena, giro, pose, osso, passo: passo * PX * 1.8 / ALTURA_PX };
}

const px = (v) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * Q, (1 - p.y) / 2 * Q]; };
const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100;
function encaixes(b) {
  const h = b.osso('handslotr'), o = h.getWorldPosition(new THREE.Vector3()), ponta = h.localToWorld(new THREE.Vector3(0, 1, 0));
  const ch = b.osso('chest'), w = (x, y, z) => ch.localToWorld(new THREE.Vector3(x, y, z));
  const frenteDe = (v) => v.z; // só no plano do chão: altura não conta
  const seg = (a, c) => { const [x, y] = px(a), [x2, y2] = px(c); return { x: r1(x), y: r1(y), angulo: r2(Math.atan2(y2 - y, x2 - x)), comprimento: r2(Math.hypot(x2 - x, y2 - y) / PX) }; };
  const centro = w(0, 0, 0), costas = w(0, 0.14, -0.27);
  return { mao: { ...seg(o, ponta), frente: frenteDe(o) > frenteDe(centro) }, costas: { ...seg(costas, w(0, 1.14, -0.27)), frente: frenteDe(costas) > frenteDe(centro) } };
}

window.gerar = async (id, d = 1) => {
  preparar(d); const p = PERSONAGENS.find((x) => x.id === id), b = await montar(p), n = Q * d, cols = PARADO + ANDANDO;
  const cv = document.createElement('canvas'); cv.width = n * cols; cv.height = n * 8; const cx = cv.getContext('2d');
  const quadros = { parado: [], andando: [] }; let alto = Q, larg = 0; const ordem = [];
  for (let dir = 0; dir < 8; dir++) {
    b.giro.rotation.y = -dir * Math.PI / 4;
    for (const [est, qtd, c0] of [['parado', PARADO, 0], ['andando', ANDANDO, PARADO]]) {
      const lista = [];
      for (let i = 0; i < qtd; i++) {
        b.pose(est === 'parado' ? 'Idle' : 'Walking_C', i / qtd, est === 'andando');
        const bruto = foto(b.cena), im = new ImageData(n, n);
        for (let y = 0; y < n; y++) im.data.set(bruto.subarray((n - 1 - y) * n * 4, (n - y) * n * 4), y * n * 4);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (im.data[(y * n + x) * 4 + 3] > 40) { alto = Math.min(alto, y / d); larg = Math.max(larg, Math.abs(x / d - 64)); }
        cx.putImageData(im, (c0 + i) * n, dir * n); const en = encaixes(b); ordem[dir] ??= en.mao.frente; en.mao.frente = ordem[dir]; lista.push(en); // na frente ou atrás: fixo por direção, para a arma não piscar
      }
      quadros[est].push(lista);
    }
  }
  return { png: cv.toDataURL('image/png').slice(22), dados: { id, nome: p.nome, quadro: Q, densidade: d, pes: { x: Q / 2, y: PES }, alturaPx: ALTURA_PX, colunas: cols, estados: { parado: { coluna: 0, quadros: PARADO, fps: 5 }, andando: { coluna: PARADO, quadros: ANDANDO, passo: r2(b.passo) } }, encaixes: quadros }, medida: { topo: alto, meiaLargura: larg } };
};
window.IDS = PERSONAGENS.map((p) => p.id);
window.ok = 1;
