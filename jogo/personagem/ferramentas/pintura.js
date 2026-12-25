// Pinta a figura como pixel art: a placa de vídeo mede material, luz e profundidade em alta;
// aqui cada ponto final recebe um tom da paleta do seu material, contorno e sombra de contato.
import * as THREE from 'three';
export const Q = 128, PES = 112, INCLINACAO = 22 * Math.PI / 180, PX = 1; // pontos do quadro por unidade do corpo
export const D = 1.5, L = Q * D; // grade da folha: 1,5 ponto por ponto lógico
const SS = 4, G = L * SS;

const VERT = `attribute vec4 duv; attribute vec3 info; varying vec3 vN; varying vec4 vU; flat varying vec3 vI; varying float vZ; varying vec3 vP;
void main(){ vN=normalMatrix*normal; vU=duv; vI=info; vP=position; vec4 mv=modelViewMatrix*vec4(position,1.); vZ=-mv.z; gl_Position=projectionMatrix*mv; }`;
const FRAG = `precision highp float; layout(location=0) out vec4 o; varying vec3 vN; varying vec4 vU; flat varying vec3 vI; varying float vZ; varying vec3 vP;
float a1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float ru(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(a1(i),a1(i+vec2(1,0)),f.x),mix(a1(i+vec2(0,1)),a1(i+vec2(1,1)),f.x),f.y); }
void main(){
  vec3 n=normalize(vN); if(n.z<0.) n=-n;
  float t=vI.y+.5, l=.94*dot(n,normalize(vec3(-.55,.72,.5))), s=.47+.44*l+vU.z*.5;
  float borda=1.-n.z;
  if(t<1.) s+=.10*(ru(vec2(vU.x*13.+vI.z,vU.y*3.))-.5);                                       // pano
  else if(t<2.) s=.66+.27*l+vU.z*.4;                                                           // pele
  else if(t<3.){ float fio=ru(vec2(vU.x*9.+vU.w*31.,vU.y*2.)); float anel=exp(-pow((n.y-.52)/.17,2.)); // cabelo
    s=.40+.30*l+vU.z*.5+.26*(fio-.5)+.40*anel*smoothstep(-.35,.45,l)*(.45+.8*fio)-.16*smoothstep(.72,1.,vU.y); if(vU.w!=0.) s-=.20*smoothstep(.6,1.,abs(cos(vU.x*6.283))); }
  else if(t<4.) s=.40+.62*l*abs(l)+.38*exp(-pow((l-.80)/.10,2.))+.16*smoothstep(.25,-.5,l)*borda+vU.z*.5; // metal
  else if(t<5.) s=.46+.44*l+.12*(ru(vP.xy*.45+vI.z)-.5)+.12*exp(-pow((l-.72)/.09,2.))+vU.z*.5;      // couro
  else if(t<6.){ float d=sin(vU.x*30.+sin(vU.y*3.)*1.2+vU.w); s=.44+.32*l+.21*d*smoothstep(0.,.5,vU.y)+vU.z*.5; } // pregas
  else { float d=sin(vU.y*34.+sin(vU.x*6.283+vI.z)*2.2)*(.35+.65*exp(-pow((vU.y-.5)/.2,2.))); s+=.085*d; }   // manga e calça
  o=vec4(vI.x,s,vZ,vI.z);
}`;

const renderer = new THREE.WebGLRenderer({ antialias: false }); renderer.autoClear = false;
export const cam = new THREE.OrthographicCamera(-Q / 2 / PX, Q / 2 / PX, PES / PX, -(Q - PES) / PX, 1, 900);
cam.position.set(0, Math.sin(INCLINACAO), Math.cos(INCLINACAO)).multiplyScalar(400); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
const rt = new THREE.WebGLRenderTarget(G, G, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
const mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT.replace(/attribute/g, 'in').replace(/flat varying/g, 'flat out').replace(/varying/g, 'out'), fragmentShader: FRAG.replace(/flat varying/g, 'flat in').replace(/varying/g, 'in'), side: THREE.DoubleSide });

// ---- paletas: contorno + 7 tons próximos, foscos e leitosos; a sombra é quente, nunca preta ----
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mistura = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const fosco = (c, k = 1) => { const l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; return mistura(mistura(c, [l, l, l], 0.2 * k), [226, 214, 198], 0.13 * k); };
export function rampa(r, vivo, contorno = 1) { // contorno < 1 escurece só a linha de fora
  let t;
  if (Array.isArray(r)) { // tons escolhidos à mão: aproxima os escuros do tom principal
    t = r.map(hex); if (!vivo) { const m = t[3]; t = t.map((c, i) => fosco(mistura(c, m, [0.16, 0.38, 0.26, 0, 0, 0.12][i]), 0.8)); }
  } else {
    const c = fosco(hex(r)), vezes = (...k) => c.map((v, i) => v * k[i]);
    t = [mistura(vezes(0.46, 0.37, 0.38), [84, 52, 46], 0.25), mistura(vezes(0.68, 0.60, 0.61), [128, 92, 84], 0.12), vezes(0.80, 0.74, 0.74), vezes(0.91, 0.88, 0.87), c, mistura(c, [255, 247, 228], 0.38)];
  }
  t[0] = t[0].map((v) => v * contorno);
  return [t[0], t[1], mistura(t[1], t[2], 0.6), t[2], t[3], mistura(t[3], t[4], 0.55), t[4], t[5]].map((q) => q.map((v) => Math.round(Math.min(255, Math.max(0, v)))));
}

// olhos em pontos: 'c' cílio, 'e' íris escura, 'i' íris, 'b' brilho, '.' pele
const OLHO = { frente: ['.cc.', 'ceeb', 'ceeb', '.eib', '.ii.'], femFrente: ['ccc.', 'ceeb', 'ceeb', '.eeb', '.ii.'], lado: ['cc.', 'eeb', 'eeb', 'ei.', '.i.'] };

export function pintar(geo, rampas, giro, olhos) {
  const cena = new THREE.Scene(), o = new THREE.Mesh(geo, mat); o.frustumCulled = false; o.rotation.y = giro; cena.add(o); o.updateMatrixWorld(true);
  renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(cena, cam);
  const b = new Float32Array(G * G * 4); renderer.readRenderTargetPixels(rt, 0, 0, G, G, b);
  const N = L * L, M = new Int16Array(N).fill(-1), S = new Float32Array(N), Z = new Float32Array(N).fill(1e9), P = new Int16Array(N).fill(-1), T = new Int8Array(N);
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const conta = new Map(); let tot = 0;
    for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) {
      const k = ((G - 1 - (y * SS + j)) * G + x * SS + i) * 4; if (b[k + 2] <= 0) continue; tot++;
      const ch = b[k + 3] * 256 + b[k]; let c = conta.get(ch); if (!c) conta.set(ch, c = [0, 0, 0, b[k], b[k + 3]]); c[0]++; c[1] += b[k + 1]; c[2] += b[k + 2];
    }
    if (tot < SS * SS * 0.45) continue;
    let m = null; for (const c of conta.values()) if (!m || c[0] > m[0]) m = c;
    const p = y * L + x; M[p] = m[3]; P[p] = m[4]; S[p] = m[1] / m[0]; Z[p] = m[2] / m[0];
  }
  const em = (x, y) => (x < 0 || y < 0 || x >= L || y >= L ? -1 : y * L + x);
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { // tom
    const p = y * L + x; if (M[p] < 0) continue; let s = S[p];
    for (const [dx, dy, f] of [[0, -1, 0.10], [-1, -2, 0.07], [-1, -4, 0.06]]) { const q = em(x + dx, y + dy); if (q >= 0 && P[q] !== P[p] && Z[p] - Z[q] > 1 && Z[p] - Z[q] < 40) s -= f; } // sombra de quem está na frente e acima
    T[p] = 1 + Math.min(6, Math.max(0, Math.floor(s * 7)));
  }
  const T2 = T.slice(), V4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { // ponto solto vira o tom dos vizinhos
    const p = y * L + x; if (M[p] < 0) continue; const v = V4.map(([a, c]) => em(x + a, y + c)).filter((q) => q >= 0 && M[q] === M[p]).map((q) => T[q]);
    if (v.length > 2 && !v.includes(T[p])) T2[p] = v.sort()[v.length >> 1];
  }
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { // linhas de dentro
    const p = y * L + x; if (M[p] < 0) continue; let salto = 0;
    for (const [a, c] of V4) { const q = em(x + a, y + c); if (q >= 0 && M[q] >= 0 && P[q] !== P[p]) salto = Math.max(salto, Z[p] - Z[q]); }
    const cab = M[p] === M[em(x, y - 1)] && rampas[M[p]].cabelo;
    if (cab) { if (salto > 0.35) T2[p] = Math.max(1, T2[p] - 2); } else if (salto > 3) T2[p] = M[p] === rampas.pele ? 1 : 0; else if (salto > 0.25) T2[p] = Math.max(1, T2[p] - 2);
  }
  // rosto
  for (const e of olhos) {
    const d = OLHO[e.tipo], w = d[0].length, x0 = Math.round(e.x - w / 2), y0 = Math.round(e.y - 2.5);
    d.forEach((l, j) => [...l].forEach((ch, i) => {
      const xi = e.espelha ? w - 1 - i : i, p = em(x0 + xi, y0 + j); if (ch === '.' || P[p] !== e.parte) return;
      M[p] = e.mat; T2[p] = { c: 0, e: 1, i: 4, b: 7 }[ch];
    }));
  }
  const im = new Uint8ClampedArray(N * 4);
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const p = y * L + x; let c = null;
    if (M[p] >= 0) c = rampas[M[p]][T2[p]];
    else { let z = 1e9; for (const [a, d] of V4) { const q = em(x + a, y + d); if (q >= 0 && M[q] >= 0 && Z[q] < z) { z = Z[q]; const t = rampas[M[q]]; c = mistura(t[0], t[2], a > 0 || d > 0 ? 0.42 : 0.08); } } } // mais claro do lado da luz
    if (c) im.set([c[0], c[1], c[2], 255], p * 4);
  }
  im.fundo = Z; // distância da câmera em cada ponto
  return im;
}
const v3 = new THREE.Vector3();
export const distancia = (v) => -v3.copy(v).applyMatrix4(cam.matrixWorldInverse).z;
export const naFolha = (v) => { v3.copy(v).project(cam); return [(v3.x + 1) / 2 * Q, (1 - v3.y) / 2 * Q]; };
