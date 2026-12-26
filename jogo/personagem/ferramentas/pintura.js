// Pinta a figura como pixel art: a placa de vídeo mede material, luz e profundidade em alta;
// aqui cada ponto final recebe um tom da paleta do seu material, contorno e sombra de contato.
import * as THREE from 'three';
import { CORES, ENFEITES, SOMBRA } from '../corpo/aparencia.js';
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
  if (r.length === 8) return r.map(hex); // paleta já pronta
  if (Array.isArray(r)) { // tons escolhidos à mão: aproxima os escuros do tom principal
    t = r.map(hex); if (!vivo) { const m = t[3]; t = t.map((c, i) => fosco(mistura(c, m, [0.16, 0.38, 0.26, 0, 0, 0.12][i]), 0.8)); }
  } else {
    const c = fosco(hex(r), vivo ? 0.2 : 1), vezes = (...k) => c.map((v, i) => v * k[i]);
    t = [mistura(vezes(0.46, 0.37, 0.38), [84, 52, 46], 0.25), mistura(vezes(0.68, 0.60, 0.61), [128, 92, 84], 0.12), vezes(0.80, 0.74, 0.74), vezes(0.91, 0.88, 0.87), c, mistura(c, [255, 247, 228], 0.38)];
  }
  t[0] = t[0].map((v) => v * contorno);
  return [t[0], t[1], mistura(t[1], t[2], 0.6), t[2], t[3], mistura(t[3], t[4], 0.55), t[4], t[5]].map((q) => q.map((v) => Math.round(Math.min(255, Math.max(0, v)))));
}

// Cabeça e cabelo são desenho pronto, ponto a ponto, um por direção: presos à âncora, não giram nem mudam com a pose.
const daqui = (u) => new URL(u, import.meta.url);
const CAB = await (await fetch(daqui('./cabelos/cabeca.json'))).json(), { largura: CW, altura: CH, ancora: [CX, CY] } = CAB;
const OLHO = Object.fromEntries(Object.entries({ c: '#1f1414', e: '#47251e', i: '#6b3a2e', p: '#a07c6c', g: '#b3a49e', b: '#f4efe6' }).map(([k, h]) => [k, hex(h)])); // o olho é igual para todos
const cabelos = new Map();
export async function lerCabelo(id) { // índices de aparencia.js: r = frente, g = trás, b = sombra na pele
  if (!cabelos.has(id)) { const i = new Image(); i.src = daqui(`../corpo/folhas/cabelo-${id}.webp`); await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); cabelos.set(id, x.getImageData(0, 0, c.width, c.height)); }
  return cabelos.get(id);
}
export const paletaDoCabelo = (cor) => [null, ...CORES.find((c) => c.id === cor).tons, ...ENFEITES].map((h) => h && hex(h));
const deitado = 0.27; // a cabeça é um plano em pé: descendo um ponto na tela, ela fica este tanto mais longe da câmera

// cabeca: { dir, x, y (âncora, em pontos da folha), z (distância da câmera) } e, para morador, cabelo (lerCabelo), paleta,
// cobre ('chapeu' corta o que passa da aba, 'capuz' deixa só o que fica dentro da cabeça), chapeu (parte -> é chapéu?) e aba (linha da folha).
// `jogador`: a folha sai sem cabelo, para o jogo pôr por cima, e o que passa na frente do cabelo sai com alfa 230.
// Sem `cabeca.dir` pinta só a malha: é o caso dos monstros.
export function pintar(geo, rampas, giro, cabeca) {
  const temCabeca = cabeca.dir !== undefined;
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
  // lasca de mão, fivela ou camisa que sobra na beirada parece sujeira: some no material vizinho
  const visto = new Uint8Array(N);
  for (let p0 = 0; p0 < N; p0++) {
    if (!temCabeca || M[p0] < 0 || visto[p0]) continue;
    const ilha = [p0], volta = new Map(); visto[p0] = 1;
    for (let k = 0; k < ilha.length; k++) for (const d of [1, -1, L, -L]) { const q = ilha[k] + d; if (q < 0 || q >= N) continue; if (M[q] === M[p0]) { if (!visto[q]) { visto[q] = 1; ilha.push(q); } } else volta.set(M[q], [(volta.get(M[q])?.[0] || 0) + 1, q]); }
    if (ilha.length > (M[p0] === rampas.pele ? 24 : 4) || !volta.size) continue;
    const [, q] = [...volta.values()].sort((a, b) => b[0] - a[0])[0]; for (const p of ilha) { M[p] = M[q]; P[p] = P[q]; Z[p] = Z[q]; if (M[q] >= 0) S[p] = S[q]; }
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
  // cabeça e cabelo por cima do corpo, por profundidade
  const volume = cabeca.volume?.data, fundo = volume ? Z.slice() : Z; // o cabelo do jogador não está na folha, mas conta para a arma ficar na frente ou atrás
  const pronto = new Map(), naFrente = new Set(), { dir, z: zc } = cabeca, cab = cabeca.cabelo?.data, fios = (x, y, canal) => (cab && x >= 0 && y >= 0 && x < CW && y < CH ? Math.round(cab[(y * CW * 8 + dir * CW + x) * 4 + canal] / 16) : 0);
  const eChapeu = (p) => M[p] >= 0 && cabeca.chapeu?.(P[p]);
  const ePano = (p, reto) => M[p] >= 0 && cabeca.pano?.(P[p]) && Z[p] < reto + 2; // capuz do lado de cá do meio da cabeça
  if (temCabeca) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const p = y * L + x, hx = x - cabeca.x + CX, hy = y - cabeca.y + CY; if (hx < 0 || hy < 0 || hx >= CW || hy >= CH) continue;
    const dx = hx - CX, dy = hy - CY, ch = CAB.direcoes[dir][hy][hx], reto = zc + dy * deitado; if (ePano(p, reto)) continue;
    const zPele = reto - 11 * Math.sqrt(Math.max(0, 1 - (dx / 17) ** 2 - ((dy + 5) / 21) ** 2)), zFio = reto - 13 * Math.sqrt(Math.max(0.12, 1 - (dx / 27) ** 2 - (Math.min(0, dy + 4) / 34) ** 2));
    let cor = null, z = Z[p];
    if (ch !== '.' && zPele < z) {
      cor = OLHO[ch] ?? rampas[rampas.pele][+ch]; z = zPele;
      if (cab && cab[(hy * CW * 8 + dir * CW + hx) * 4 + 2] > 128) cor = cor.map((v, i) => Math.round(v * SOMBRA[i]));
    }
    const corta = cabeca.cobre === 'chapeu' ? y < cabeca.aba : cabeca.cobre === 'capuz' ? ch === '.' : false;
    const tapa = eChapeu(p) && (cabeca.cobre === 'capuz' || Z[p] < (ch !== '.' ? zPele : reto)); // o lado de trás de uma tiara não tira cabelo
    const f = corta || tapa ? 0 : fios(hx, hy, 0), t = corta ? 0 : fios(hx, hy, 1);
    if (f && zFio < Z[p]) { cor = cabeca.paleta[f]; z = zFio; } else if (t && !cor && M[p] < 0) { cor = cabeca.paleta[t]; z = zc + 9; }
    if (volume && volume[(hy * CW * 8 + dir * CW + hx) * 4] && zFio < Z[p]) fundo[p] = zFio; else if (cor) fundo[p] = z;
    if (cor) { pronto.set(p, cor); Z[p] = z; M[p] = -1; } else if (M[p] >= 0 && zFio > Z[p] + 0.5) naFrente.add(p);
  }
  for (const p of pronto.keys()) { // quem passa na frente da cabeça risca nela a sua borda; o queixo faz sombra no pescoço
    for (const [a, c] of V4) { const q = p + c * L + a; if (M[q] >= 0 && Z[p] - Z[q] > 2) pronto.set(p, rampas[M[q]][0]); }
    for (const d of [1, 2, 3]) { const q = p + d * L; if (M[q] === rampas.pele && Z[q] > Z[p]) T2[q] = Math.min(T2[q], d < 3 ? 2 : 3); else if (d === 1 && M[q] >= 0 && Z[q] > Z[p]) T2[q] = Math.max(1, T2[q] - 1); }
  }
  const im = new Uint8ClampedArray(N * 4);
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const p = y * L + x; let c = pronto.get(p);
    if (c); else if (M[p] >= 0) c = rampas[M[p]][T2[p]];
    else { let z = 1e9; for (const [a, d] of V4) { const q = em(x + a, y + d); if (q >= 0 && M[q] >= 0 && Z[q] < z) { z = Z[q]; const t = rampas[M[q]]; c = mistura(t[0], t[2], a > 0 || d > 0 ? 0.42 : 0.08); } } } // mais claro do lado da luz
    if (c) im.set([c[0], c[1], c[2], cabeca.jogador && naFrente.has(p) ? 230 : 255], p * 4);
  }
  im.fundo = fundo; // distância da câmera em cada ponto
  return im;
}
const v3 = new THREE.Vector3();
export const distancia = (v) => -v3.copy(v).applyMatrix4(cam.matrixWorldInverse).z;
export const naFolha = (v) => { v3.copy(v).project(cam); return [(v3.x + 1) / 2 * Q, (1 - v3.y) / 2 * Q]; };
