// Portal no chão, usado por todos os mapas: roda de luz clara que gira devagar, com fagulhas subindo.
export function criarPortal(THREE, x, y, z) {
  const tempo = { value: 0 }, objeto = new THREE.Group();
  objeto.name = 'portal'; objeto.position.set(x, y, z);
  const roda = new THREE.Mesh(new THREE.PlaneGeometry(3, 3).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, uniforms: { t: tempo },
    vertexShader: 'varying vec2 p; void main() { p = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 p; uniform float t;
      void main() {
        float r = length(p), a = atan(p.y, p.x), pulso = 0.88 + 0.12 * sin(t * 1.7);
        float espiral = smoothstep(0.25, 1.0, sin(a * 3.0 + r * 9.0 - t * 1.4)) * smoothstep(0.72, 0.5, r) * smoothstep(0.05, 0.3, r);
        float aro = smoothstep(0.09, 0.0, abs(r - 0.74)) + 0.6 * smoothstep(0.03, 0.0, abs(r - 0.6));
        float marcas = smoothstep(0.05, 0.0, abs(r - 0.86)) * step(0.55, sin(a * 12.0 + t * 0.5));
        float miolo = 0.5 * smoothstep(0.78, 0.0, r);
        float k = min(1.0, aro + espiral * 0.7 + marcas * 0.8 + miolo) * pulso * smoothstep(1.0, 0.86, r);
        gl_FragColor = vec4(mix(vec3(0.36, 0.72, 0.9), vec3(0.95, 1.0, 0.98), min(1.0, aro * 0.7 + espiral * 0.6)), k * 0.85);
        #include <colorspace_fragment>
      }`,
  }));
  const pos = [];
  for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.25 + (i % 5) * 0.2; pos.push(Math.sin(a) * r, i / 14, Math.cos(a) * r); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.8, 0), 2);
  const fagulhas = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: tempo },
    vertexShader: `uniform float t; varying float v; void main() { v = fract(position.y + t * 0.22);
      vec4 m = modelViewMatrix * vec4(position.x, v * 1.7, position.z, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = 200.0 / -m.z; }`,
    fragmentShader: `varying float v; void main() { float r = length(gl_PointCoord - 0.5) * 2.0;
      gl_FragColor = vec4(0.86, 0.97, 1.0, smoothstep(1.0, 0.1, r) * sin(v * 3.1416) * 0.85);
      #include <colorspace_fragment>
    }`,
  }));
  roda.renderOrder = 1; fagulhas.renderOrder = 1; objeto.add(roda, fagulhas);
  return { objeto, atualizar(dt) { tempo.value = (tempo.value + dt) % 6283; } };
}
