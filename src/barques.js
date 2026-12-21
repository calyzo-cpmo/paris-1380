// Bateaux en route sur le fleuve : barques à voile carrée ou à rames, qui suivent les rives et regagnent le large quand
// elles s'en approchent. Aucune donnée ici : la maquette donne son cadre et sa mesure de l'eau. Sert à Paris 1380
// (src/life.js), à Paris 1789 et à Lutèce.
import * as THREE from 'three';
import { mulberry32, clamp } from './geom.js';
import { Mesh3 } from './people.js';

const lin = (v) => Math.pow(v / 255, 2.2);
const C = (r, g, b) => [lin(r), lin(g), lin(b)];

function boatGeo(sail) {
  const m = new Mesh3(), wood = C(98, 74, 52), dark = C(66, 50, 38), L = [0, 0, 0];
  m.box(0, -0.25, 0.7, 0, 0.75, 2.6, 1.15, 3.0, wood, L, 2);                         // coque
  m.box(0, -0.25, 0.75, 3.4, 0.2, 0.5, 0.45, 0.9, wood, L, 1); m.box(0, -0.25, 0.7, -3.3, 0.3, 0.4, 0.6, 0.7, wood, L, 1);
  m.box(0, 0.25, 0.3, 0, 1.0, 2.8, 1.0, 2.8, dark, L, 1);                             // plancher
  m.box(0, 0.3, 0.95, 0.3, 0.7, 1.2, 0.55, 1.0, [1, 1, 1], [0, 0, 1], 1);              // cargaison (teintée)
  if (sail) {
    m.box(0, 0.3, 6.2, 1.5, 0.07, 0.07, 0.05, 0.05, dark, L, 0);
    m.box(0, 5.5, 5.62, 1.5, 2.1, 0.06, 2.1, 0.06, dark, L, 3);
    m.box(0, 1.9, 5.5, 1.58, 2.0, 0.025, 1.9, 0.025, C(222, 212, 188), L, 0);        // voile carrée
  } else for (const s of [-1, 1]) m.box(s * 1.7, 0.5, 0.58, -0.6, 0.9, 0.05, 0.9, 0.05, dark, L, 3);   // avirons
  // batelier à la poupe
  m.box(0, 0.3, 1.1, -2.2, 0.15, 0.12, 0.17, 0.12, C(96, 84, 70), L, 0); m.box(0, 1.1, 1.52, -2.2, 0.17, 0.11, 0.2, 0.12, [1, 1, 1], [0, 0, 1], 1); m.box(0, 1.52, 1.78, -2.2, 0.075, 0.085, 0.08, 0.09, C(214, 170, 138), L, 3);
  return m.geometry();
}

// o : cadre { x0, z0, x1, z1 } ; eau(x, z) → profondeur dans l'eau, en mètres depuis la rive (négative à terre) ;
// zone [z0, étendue] où tirer les départs (tout le cadre par défaut) ; large, rive, bord : seuils (m) du départ en
// eau libre, du retour vers le large et de l'interdit ; n : nombre de bateaux.
export function barques(app, people, o) {
  const FRAME = o.cadre, eau = o.eau, LARGE = o.large ?? 24, RIVE = o.rive ?? 26, BORD = o.bord ?? 6, zone = o.zone || [FRAME.z0 + 120, FRAME.z1 - FRAME.z0 - 240];
  const r = mulberry32(4), N = o.n ?? (app.mobile ? 14 : 34), group = new THREE.Group();
  const kinds = [boatGeo(true), boatGeo(false)], col = new THREE.Color();
  const boats = [];
  for (let k = 0; k < 2; k++) {
    const n = Math.ceil(N / 2), g = kinds[k];
    g.setAttribute('aAnim', new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2));
    const im = new THREE.InstancedMesh(g, people.mat, n);
    im.frustumCulled = false; im.castShadow = false; im.receiveShadow = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < n; i++) {
      let x = 0, z = 0, ok = false;
      for (let t = 0; t < 60 && !ok; t++) { x = FRAME.x0 + 120 + r() * (FRAME.x1 - FRAME.x0 - 240); z = zone[0] + r() * zone[1]; ok = eau(x, z) > LARGE; }
      const p = [[196, 176, 110], [150, 120, 90], [200, 190, 170], [120, 100, 80], [150, 62, 50], [70, 92, 132]][(r() * 6) | 0];
      col.setRGB(p[0] / 255, p[1] / 255, p[2] / 255, THREE.SRGBColorSpace); im.setColorAt(i, col);
      boats.push({ im, i, x, z, h: r() * 6.28, dir: r() < 0.5 ? 1 : -1, sp: (k === 0 ? 1.1 : 1.6) + r() * 1.2, sc: (k === 0 ? 1.25 : 0.72) + r() * 0.3, ph: r() * 6.28, ok });
    }
    im.instanceColor.needsUpdate = true;
    group.add(im);
  }
  app.scene.add(group);
  const e = 4;
  const update = (dt, time) => {
    for (const b of boats) {
      if (b.ok) {
        const sd = eau(b.x, b.z);
        let gx = eau(b.x + e, b.z) - eau(b.x - e, b.z), gz = eau(b.x, b.z + e) - eau(b.x, b.z - e);
        const gl = Math.hypot(gx, gz) || 1; gx /= gl; gz /= gl;
        const k = clamp((RIVE - sd) / RIVE, 0, 1) * 1.6;                    // près des rives ou des îles : on regagne le large
        const vx = -gz * b.dir + gx * k, vz = gx * b.dir + gz * k;
        const want = Math.atan2(vx, vz);
        let d = want - b.h; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
        b.h += clamp(d, -0.5 * dt, 0.5 * dt);
        const nx = b.x + Math.sin(b.h) * b.sp * dt, nz = b.z + Math.cos(b.h) * b.sp * dt;
        if (nx < FRAME.x0 + 70 || nx > FRAME.x1 - 70 || nz > FRAME.z1 - 70 || nz < FRAME.z0 + 70) { b.dir = -b.dir; b.h += Math.PI; }
        else if (eau(nx, nz) > BORD) { b.x = nx; b.z = nz; }
        else { b.dir = -b.dir; }
      }
      const s = b.ok ? b.sc : 0, c = Math.cos(b.h) * s, sn = Math.sin(b.h) * s, m = b.im.instanceMatrix.array, o = b.i * 16;
      m[o] = c; m[o + 1] = 0; m[o + 2] = -sn; m[o + 3] = 0; m[o + 4] = 0; m[o + 5] = s; m[o + 6] = 0; m[o + 7] = 0; m[o + 8] = sn; m[o + 9] = 0; m[o + 10] = c; m[o + 11] = 0;
      m[o + 12] = b.x; m[o + 13] = Math.sin(time * 1.3 + b.ph) * 0.05; m[o + 14] = b.z; m[o + 15] = 1;
    }
    for (const im of group.children) im.instanceMatrix.needsUpdate = true;
  };
  update(0, 0);
  return { group, update, count: boats.length, etat: () => boats.filter((b) => b.ok).map((b) => [b.x, b.z]) };
}
