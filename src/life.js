// Mouvement : bateaux qui naviguent, bannières au vent, roues des moulins, vols d'oiseaux.
import * as THREE from 'three';
import { FRAME } from './data.js';
import { mulberry32, clamp } from './geom.js';
import { barques } from './barques.js';

const lin = (v) => Math.pow(v / 255, 2.2);
const C = (r, g, b) => [lin(r), lin(g), lin(b)];

// Bateaux en route : src/barques.js, avec le cadre et le fleuve de 1380.
export const buildMovingBoats = (app, people) => barques(app, people, { cadre: FRAME, eau: (x, z) => app.terrain.sdWater(x, z), zone: [-900, 2200] });

// Bannières : toile ondulant au vent, semée d'or pour les bannières royales.
export function buildFlags(app) {
  const list = app.flags, n = list.length; if (!n) return null;
  const g = new THREE.PlaneGeometry(2.6, 1.5, 10, 2); g.translate(1.3, 0, 0);
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: { value: 0 }, uLight: { value: 1 } }]);
  const mat = new THREE.ShaderMaterial({
    uniforms, fog: true, side: THREE.DoubleSide,
    vertexShader: /* glsl */`
      uniform float uTime; varying vec2 vUv; varying vec3 vCol; varying float vW;
      #include <fog_pars_vertex>
      void main(){
        vUv = uv; vCol = instanceColor;
        vec3 p = position; float w = uv.x; float ph = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.21;
        float wave = sin(w * 7.5 - uTime * 6.5 + ph) * 0.26 * w + sin(w * 3.1 - uTime * 3.7 + ph) * 0.12 * w;
        p.z += wave; p.y += sin(w * 5.0 - uTime * 4.0 + ph) * 0.05 * w - w * w * 0.12;
        vW = wave;
        vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform float uLight; varying vec2 vUv; varying vec3 vCol; varying float vW;
      #include <fog_pars_fragment>
      void main(){
        vec3 col = vCol;
        float royal = step(vCol.r, 0.12);
        vec2 q = fract(vUv * vec2(6.0, 4.0) + vec2(0.0, floor(vUv.x * 6.0) * 0.5)) - 0.5;
        col = mix(col, vec3(0.83, 0.62, 0.16), smoothstep(0.24, 0.14, length(q * vec2(1.0, 0.8))) * royal);
        col *= (0.3 + 0.7 * uLight) * (0.86 + vW * 0.7);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const im = new THREE.InstancedMesh(g, mat, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), s = new THREE.Vector3(), col = new THREE.Color(), r = mulberry32(12);
  const cols = [[14, 34, 110], [156, 26, 26], [14, 34, 110], [200, 190, 160]];
  list.forEach((f, i) => {
    q.setFromAxisAngle(up, 0.5 + (r() - 0.5) * 0.25); v.set(f[0], f[1], f[2]); s.setScalar(f[4] || 1);
    m4.compose(v, q, s); im.setMatrixAt(i, m4);
    const c = cols[f[3] % cols.length]; col.setRGB(c[0] / 255, c[1] / 255, c[2] / 255, THREE.SRGBColorSpace); im.setColorAt(i, col);
  });
  im.frustumCulled = false;
  app.scene.add(im);
  return { mesh: im, uniforms };
}

// Roues à aubes des moulins du Grand-Pont.
export function buildWheels(app) {
  const out = [], pos = [], nor = [];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * 6.2832, c = Math.cos(a), s = Math.sin(a), r0 = 0.5, r1 = 2.3, w = 0.65;
    const q = [[-w, r0 * c, r0 * s], [w, r0 * c, r0 * s], [w, r1 * c, r1 * s], [-w, r1 * c, r1 * s]];
    for (const [i, j, l] of [[0, 1, 2], [0, 2, 3]]) { pos.push(...q[i], ...q[j], ...q[l]); nor.push(0, -s, c, 0, -s, c, 0, -s, c); }
  }
  for (const sx of [-0.65, 0.65]) for (let k = 0; k < 8; k++) {        // jantes
    const a0 = (k / 8) * 6.2832, a1 = ((k + 1) / 8) * 6.2832, ri = 2.0, ro = 2.3;
    const q = [[sx, ri * Math.cos(a0), ri * Math.sin(a0)], [sx, ro * Math.cos(a0), ro * Math.sin(a0)], [sx, ro * Math.cos(a1), ro * Math.sin(a1)], [sx, ri * Math.cos(a1), ri * Math.sin(a1)]];
    for (const [i, j, l] of [[0, 1, 2], [0, 2, 3]]) { pos.push(...q[i], ...q[j], ...q[l]); nor.push(1, 0, 0, 1, 0, 0, 1, 0, 0); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  const mat = new THREE.MeshStandardMaterial({ color: 0x4a3a2c, roughness: 0.9, side: THREE.DoubleSide });
  for (const w of app.wheels) {
    const mesh = new THREE.Mesh(g, mat);
    mesh.position.set(w.x, w.y, w.z); mesh.rotation.order = 'YXZ'; mesh.rotation.y = Math.atan2(-w.uz, w.ux);
    app.scene.add(mesh); out.push(mesh);
  }
  return out;
}

// Oiseaux : petits vols tournoyant autour des tours et du gibet.
export function buildBirds(app) {
  const M = app.monuments, centers = [];
  if (M.notreDame) centers.push([M.notreDame.R.cx - 50, M.notreDame.top + 6, M.notreDame.R.cz + 10, 34]);
  if (M.montfaucon) centers.push([M.montfaucon.x, M.montfaucon.top + 8, M.montfaucon.z, 26]);
  if (M.sainteChapelle) centers.push([M.sainteChapelle.x, M.sainteChapelle.top - 14, M.sainteChapelle.z, 24]);
  if (M.temple) centers.push([M.temple.x, M.temple.top + 4, M.temple.z, 22]);
  centers.push([60, 46, -352, 40], [-900, 60, -812, 30], [-330, 40, -990, 44], [400, 30, 60, 50]);
  const per = 22, n = centers.length * per, r = mulberry32(5);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.35, -0.75, 0, -0.2, 0, 0, -0.1, 0, 0, 0.35, 0, 0, -0.1, 0.75, 0, -0.2], 3));
  g.setAttribute('aWing', new THREE.Float32BufferAttribute([0, 1, 0, 0, 0, 1], 1));
  const data = new Float32Array(n * 4), orbit = new Float32Array(n * 4);
  centers.forEach((c, k) => { for (let i = 0; i < per; i++) { const j = k * per + i; data[j * 4] = c[0]; data[j * 4 + 1] = c[1] + (r() - 0.5) * 16; data[j * 4 + 2] = c[2]; data[j * 4 + 3] = c[3] * (0.4 + r() * 0.9); orbit[j * 4] = r() * 6.28; orbit[j * 4 + 1] = (0.25 + r() * 0.35) * (r() < 0.5 ? 1 : -1); orbit[j * 4 + 2] = r() * 6.28; orbit[j * 4 + 3] = 0.7 + r() * 0.6; } });
  const ig = new THREE.InstancedBufferGeometry(); ig.index = null; ig.attributes.position = g.attributes.position; ig.attributes.aWing = g.attributes.aWing;
  ig.setAttribute('aCenter', new THREE.InstancedBufferAttribute(data, 4)); ig.setAttribute('aOrbit', new THREE.InstancedBufferAttribute(orbit, 4));
  ig.instanceCount = n;
  const uniforms = { uTime: { value: 0 }, uCol: { value: new THREE.Color(0.05, 0.05, 0.06) } };
  const mat = new THREE.ShaderMaterial({ uniforms, side: THREE.DoubleSide, vertexShader: /* glsl */`
    attribute vec4 aCenter; attribute vec4 aOrbit; attribute float aWing; uniform float uTime;
    void main(){
      float a = aOrbit.x + uTime * aOrbit.y;
      vec3 c = aCenter.xyz + vec3(cos(a) * aCenter.w, sin(uTime * 0.6 + aOrbit.z) * 3.0, sin(a) * aCenter.w * 0.8);
      float hd = -a + (aOrbit.y < 0.0 ? 3.14159 : 0.0);
      vec3 p = position * aOrbit.w;
      p.y += aWing * sin(uTime * 9.0 + aOrbit.z) * 0.38 * aOrbit.w;
      vec3 w = vec3(p.x * cos(hd) + p.z * sin(hd), p.y, -p.x * sin(hd) + p.z * cos(hd));
      gl_Position = projectionMatrix * viewMatrix * vec4(c + w, 1.0);
    }`, fragmentShader: /* glsl */`uniform vec3 uCol; void main(){ gl_FragColor = vec4(uCol, 1.0); }` });
  const mesh = new THREE.Mesh(ig, mat); mesh.frustumCulled = false;
  app.scene.add(mesh);
  return { mesh, uniforms };
}
