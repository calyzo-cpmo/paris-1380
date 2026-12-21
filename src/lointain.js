// La vie vue de loin. À plus d'un kilomètre, un passant ne fait plus un point d'écran : la foule articulée
// (src/people.js) s'efface, et la maquette paraîtrait figée. Deux nappes de points prennent le relais, animées par le
// processeur graphique, sans aucun calcul par image :
//   - le fourmillement des rues : des points qui vont et viennent le long des voies de toute la ville, piétons et
//     véhicules, plus nombreux le jour que la nuit ;
//   - les panaches : la fumée des cheminées et des usines, portée par le vent.
// Ce sont des évocations : ni le nombre ni la place de ces points ne sont documentés. Commun à toutes les maquettes ;
// chacune fournit ses voies (des cordes droites : ax, az, bx, bz, demi-largeur) et ses sources de fumée.
import * as THREE from 'three';
import { mulberry32 } from './geom.js';

const lin = (v) => Math.pow(v / 255, 2.2), C = (c) => [lin(c[0]), lin(c[1]), lin(c[2])];
// passants : des points sombres sur le pavé clair, quelques couleurs (un point clair ne s'y verrait pas) ; véhicules :
// bois et cuir
const PIETONS = [[30, 28, 28], [40, 36, 34], [28, 32, 44], [52, 42, 34], [36, 34, 38], [46, 40, 36], [34, 30, 30], [60, 50, 44], [50, 66, 104], [124, 54, 46], [92, 66, 40]].map(C);
const VEHICULES = [[78, 56, 38], [44, 36, 30], [104, 80, 54], [30, 28, 28], [120, 40, 32]].map(C);

// Cordes droites d'une ligne brisée : on avance tant que les points intermédiaires restent à moins de `ecart` de la
// corde et que celle-ci fait moins de `max` mètres. Une rue droite donne ainsi de longs trajets ; une courbe, plusieurs.
export function cordes(pts, demi, sortie, ecart = 1.4, max = 140) {
  let i = 0; const n = pts.length;
  while (i < n - 1) {
    let j = i + 1;
    for (let k = j + 1; k < n; k++) {
      const a = pts[i], b = pts[k], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L > max || L < 1e-6) break;
      let ok = true; for (let m = i + 1; m < k && ok; m++) ok = Math.abs((pts[m][0] - a[0]) * dz - (pts[m][1] - a[1]) * dx) / L < ecart;
      if (!ok) break; j = k;
    }
    sortie.push(pts[i][0], pts[i][1], pts[j][0], pts[j][1], demi); i = j;
  }
  return sortie;
}

// Ne garde de chaque corde que ce qui est libre — libre(x, z), sondé tous les `pas` mètres — en morceaux de `min`
// mètres au moins : là où le tracé des rues et l'emprise des maisons viennent de deux plans différents, les points ne
// traversent pas les murs.
export function degager(voies, libre, pas = 3, min = 8) {
  const out = [];
  for (let s = 0; s + 4 < voies.length; s += 5) {
    const ax = voies[s], az = voies[s + 1], dx = voies[s + 2] - ax, dz = voies[s + 3] - az, L = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(L / pas)); let d0 = -1;
    for (let k = 0; k <= n; k++) {
      const ok = libre(ax + (dx * k) / n, az + (dz * k) / n); if (ok && d0 < 0) d0 = k;
      if (d0 >= 0 && (!ok || k === n)) { const k1 = ok ? k : k - 1; if (((k1 - d0) * L) / n >= min) out.push(ax + (dx * d0) / n, az + (dz * d0) / n, ax + (dx * k1) / n, az + (dz * k1) / n, voies[s + 4]); d0 = -1; }
    }
  }
  return out;
}

// Voies lues dans une trame de marche (1 : on marche), quand la maquette n'a pas le tracé de ses rues : en des points
// tirés au hasard, la direction où l'on va le plus loin sans obstacle est celle de la rue ; ce qui est plus large que
// `large` mètres en travers (champs, places, fleuve gelé…) n'est pas une rue et n'est pas retenu.
// Avec o.places, c'est l'inverse : on ne retient que les lieux ouverts (places, esplanades, jardins), où l'on va et
// vient en tous sens sur de courts trajets ; essais : nombre de tirages (un par 250 m² de lieu ouvert, à peu près).
export function voiesDeLaTrame(nav, cadre, n, o = {}) {
  const r = mulberry32(o.graine || 31), large = o.large || 16, portee = o.portee || 70, pas = 1, out = [], DIRS = 12;      // au mètre : un étal ou un puits ne passe pas entre deux sondes
  const course = (x, z, dx, dz, lim) => { let d = 0; while (d < lim && nav(x + dx * (d + pas), z + dz * (d + pas))) d += pas; return d; };
  const essais = o.essais || n * 40;
  for (let essai = 0; essai < essais && out.length < n * 5; essai++) {
    const x = cadre.x0 + r() * (cadre.x1 - cadre.x0), z = cadre.z0 + r() * (cadre.z1 - cadre.z0); if (!nav(x, z)) continue;
    if (o.places) {
      const a = r() * Math.PI, dx = Math.cos(a), dz = Math.sin(a), lim = 18 + r() * 30, f = course(x, z, dx, dz, lim), b = course(x, z, -dx, -dz, lim), t = course(x, z, -dz, dx, large) + course(x, z, dz, -dx, large);
      if (f + b < 14 || t < 2 * large - pas) continue;
      out.push(x - dx * b, z - dz * b, x + dx * f, z + dz * f, 4); continue;
    }
    // (un champ ou une place : libre sur `large` mètres dans quatre directions et leurs opposées — écarté d'emblée, sans chercher l'axe)
    let ouvert = true; for (let k = 0; k < 4 && ouvert; k++) { const a = (k / 4) * Math.PI, dx = Math.cos(a), dz = Math.sin(a); ouvert = course(x, z, dx, dz, large) >= large && course(x, z, -dx, -dz, large) >= large; }
    if (ouvert) continue;
    let best = 0, bd = 0, ba = 0, bb = 0;
    for (let k = 0; k < DIRS; k++) { const a = (k / DIRS) * Math.PI, dx = Math.cos(a), dz = Math.sin(a), f = course(x, z, dx, dz, portee), b = course(x, z, -dx, -dz, portee); if (f + b > best) { best = f + b; bd = a; ba = f; bb = b; } }
    if (best < 16) continue;
    const dx = Math.cos(bd), dz = Math.sin(bd), t = course(x, z, -dz, dx, large) + course(x, z, dz, -dx, large); if (t >= 2 * large - pas) continue;
    out.push(x - dx * bb, z - dz * bb, x + dx * ba, z + dz * ba, Math.max(0.8, t / 2 - 0.6));
  }
  return out;
}

// ---------------------------------------------------------------- le fourmillement des rues
// voies : [ax, az, bx, bz, demi, …]. o : n (nombre de points visé dans les rues), pas (mètres de voie par point, si n
// n'est pas donné), max, pasPlaces et maxPlaces (de même pour les lieux ouverts), vehicules (part des véhicules), vPieton et vVehicule ([min, max], m/s), trottoirs (les piétons tiennent
// les bords de la voie, les véhicules sa droite : Paris 1937), teintes { pietons, vehicules } (couleurs 0-255),
// phares (la nuit, les véhicules sont des points jaunes), sol(x, z) → hauteur, places : cordes des lieux ouverts, où
// ne vont que des piétons, sur toute la largeur.
export function fourmillement(app, rues, o = {}) {
  const r = mulberry32(o.graine || 77);
  // deux populations, comptées à part : les rues (un point pour `pas` mètres de voie) et les lieux ouverts (un point
  // pour `pasPlaces` mètres de trajet, deux fois plus serrés par défaut : c'est là qu'est la foule)
  const peser = (V) => { const S = V.length / 5, cumul = new Float64Array(S); let total = 0, longueur = 0;
    for (let s = 0; s < S; s++) { const L = Math.hypot(V[s * 5 + 2] - V[s * 5], V[s * 5 + 3] - V[s * 5 + 1]); longueur += L; total += L < 8 ? 0 : L * (0.55 + Math.min(1.6, Math.abs(V[s * 5 + 4]) / 5)); cumul[s] = total; }
    return { V, S, cumul, total, longueur }; };
  const R = peser(rues), P = peser(o.places && o.places.length ? o.places : []); if (!(R.total > 0) && !(P.total > 0)) return null;
  const pas = o.pas || 50, nR = R.total > 0 ? Math.round(Math.min(o.max || 40000, o.n || R.longueur / pas)) : 0, nP = P.total > 0 ? Math.round(Math.min(o.maxPlaces || 12000, P.longueur / (o.pasPlaces || pas / 2))) : 0, N = nR + nP;
  const sol = o.sol || ((x, z) => app.terrain.height(x, z)), partV = o.vehicules ?? 0.1, vP = o.vPieton || [1.1, 1.8], vV = o.vVehicule || [2.2, 3.6];
  const TP = o.teintes && o.teintes.pietons ? o.teintes.pietons.map(C) : PIETONS, TV = o.teintes && o.teintes.vehicules ? o.teintes.vehicules.map(C) : VEHICULES;
  const pos = new Float32Array(N * 3), fin = new Float32Array(N * 3), anim = new Float32Array(N * 4), col = new Float32Array(N * 3), genre = new Float32Array(N);
  const hauteurs = new Map(), y = (x, z) => { const k = Math.round(x * 2) * 65536 + Math.round(z * 2); let v = hauteurs.get(k); if (v === undefined) hauteurs.set(k, (v = Math.max(0.2, sol(x, z)))); return v; };
  for (let i = 0; i < N; i++) {
    const place = i >= nR, Q = place ? P : R, voies = Q.V, cumul = Q.cumul, cible = r() * Q.total; let a = 0, b = Q.S - 1; while (a < b) { const m = (a + b) >> 1; if (cumul[m] < cible) a = m + 1; else b = m; }
    const k = a * 5, ax = voies[k], az = voies[k + 1], bx = voies[k + 2], bz = voies[k + 3], demi = Math.abs(voies[k + 4]), L = Math.hypot(bx - ax, bz - az);
    // (demi-largeur négative : une voie sans véhicules)
    const vehicule = !place && r() < partV && voies[k + 4] > 2.2, sens = r() < 0.5 ? 1 : -1, v = vehicule ? vV[0] + r() * (vV[1] - vV[0]) : (vP[0] + r() * (vP[1] - vP[0])) * (place ? 0.7 : 1);
    // écart à l'axe (à droite du sens A → B) : toute la largeur, ou les trottoirs pour les uns et la droite de la chaussée pour les autres
    let e = (r() * 2 - 1) * demi * 0.82;
    if (o.trottoirs && !place) e = vehicule ? sens * Math.min(demi * 0.42, 1.4 + r() * 2.4) : (r() < 0.5 ? 1 : -1) * Math.max(0.6, demi - 0.7 - r() * 1.2);
    else if (vehicule) e = sens * r() * demi * 0.5;
    pos[i * 3] = ax; pos[i * 3 + 1] = y(ax, az); pos[i * 3 + 2] = az; fin[i * 3] = bx; fin[i * 3 + 1] = y(bx, bz); fin[i * 3 + 2] = bz;
    anim[i * 4] = r(); anim[i * 4 + 1] = (sens * v) / L; anim[i * 4 + 2] = e; anim[i * 4 + 3] = vehicule ? 2.6 : 0.75;
    const t = vehicule ? TV[Math.floor(r() * TV.length)] : TP[Math.floor(r() * TP.length)]; col[i * 3] = t[0]; col[i * 3 + 1] = t[1]; col[i * 3 + 2] = t[2]; genre[i] = vehicule ? 1 : 0;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aFin', new THREE.BufferAttribute(fin, 3)); g.setAttribute('aAnim', new THREE.BufferAttribute(anim, 4));
  g.setAttribute('aCol', new THREE.BufferAttribute(col, 3)); g.setAttribute('aGenre', new THREE.BufferAttribute(genre, 1));
  const uniforms = { uT: { value: 0 }, uPx: { value: 1000 }, uMin: { value: 1.5 }, uJour: { value: 1 }, uPart: { value: 1 }, uPhares: { value: 0 }, uLoin: { value: new THREE.Vector2(650, 1500) },
    uBrume: { value: new THREE.Color(0.63, 0.72, 0.82) }, uDensite: { value: 0.00011 } };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, fog: false,
    vertexShader: /* glsl */`
      attribute vec3 aFin; attribute vec4 aAnim; attribute vec3 aCol; attribute float aGenre;
      uniform float uT, uPx, uMin, uJour, uPart, uPhares; uniform vec2 uLoin;
      varying vec3 vCol; varying float vA; varying float vD;
      void main(){
        vec3 d = aFin - position; float L = max(length(d.xz), 0.001);
        float t = fract(aAnim.x + uT * aAnim.y);
        vec3 p = position + d * t; p.xz += vec2(-d.z, d.x) / L * aAnim.z; p.y += 0.9;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float dist = -mv.z;
        // le point est ramené vers l'œil, sur son rayon, de la précision du tampon de profondeur à cette distance :
        // il ne se dispute pas le sol, et reste caché derrière les maisons
        mv.xyz *= 1.0 - min(0.5, (1.2 + dist * 0.0008) / max(dist, 1.0));
        gl_Position = projectionMatrix * mv;
        gl_PointSize = max(uMin * (1.0 + 0.45 * aGenre), uPx * aAnim.w / max(dist, 1.0));
        float f = clamp(6.0 / L, 0.02, 0.3);
        float nuit = step(0.5, uPhares) * aGenre;                       // les phares : on voit la voiture la nuit
        vA = smoothstep(0.0, f, t) * smoothstep(1.0, 1.0 - f, t) * smoothstep(uLoin.x, uLoin.y, dist) * step(aAnim.x, mix(uPart, 1.0, nuit));
        vCol = mix(aCol * uJour, vec3(1.0, 0.86, 0.5), nuit); vD = dist;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uBrume; uniform float uDensite;
      varying vec3 vCol; varying float vA; varying float vD;
      void main(){
        float d = length(gl_PointCoord - 0.5); float a = vA * smoothstep(0.5, 0.3, d); if (a < 0.01) discard;
        float b = 1.0 - exp(-uDensite * uDensite * vD * vD);
        gl_FragColor = vec4(mix(vCol, uBrume, b), a * 0.92);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const points = new THREE.Points(g, mat); points.frustumCulled = false; points.renderOrder = 3; points.matrixAutoUpdate = false;
  return { points, uniforms, n: N, rues: nR, places: nP, cordes: R.S + P.S, km: (R.longueur + P.longueur) / 1000 };
}

// ---------------------------------------------------------------- les panaches
// sources : [x, y, z, force, …] — force 1 pour une cheminée de maison, 2 à 4 pour une usine, des thermes, une
// locomotive. Chaque source porte PAR bouffées qui montent et dérivent sous le vent, puis se dissipent.
export function panaches(app, sources, o = {}) {
  const S = Math.floor(sources.length / 4); if (!S) return null;
  const PAR = o.par || 8, N = S * PAR, r = mulberry32(o.graine || 9), pos = new Float32Array(N * 3), graine = new Float32Array(N * 2);
  for (let s = 0; s < S; s++) { const ph = r(); for (let j = 0; j < PAR; j++) { const n = s * PAR + j; pos[n * 3] = sources[s * 4]; pos[n * 3 + 1] = sources[s * 4 + 1]; pos[n * 3 + 2] = sources[s * 4 + 2]; graine[n * 2] = ph + j / PAR + r() * 0.04; graine[n * 2 + 1] = sources[s * 4 + 3]; } }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aGraine', new THREE.BufferAttribute(graine, 2));
  const v = o.vent || [0.82, 0.57];      // le vent d'ouest-sud-ouest, dominant à Paris : il porte vers l'est-nord-est
  const uniforms = { uT: { value: 0 }, uPx: { value: 1000 }, uCol: { value: new THREE.Color(0.8, 0.8, 0.82) }, uOpacite: { value: 0.3 }, uVent: { value: new THREE.Vector2(v[0], v[1]) }, uLoin: { value: new THREE.Vector2(o.pres ?? 260, o.loin ?? 900) } };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, fog: false,
    vertexShader: /* glsl */`
      attribute vec2 aGraine; uniform float uT, uPx; uniform vec2 uVent, uLoin; varying float vA;
      void main(){
        float f = aGraine.y, t = fract(aGraine.x + uT * 0.028 / (0.8 + 0.2 * f));
        // vu de loin, le panache est grossi (jusqu'à deux fois et demie à trois kilomètres) : à sa taille, il ne
        // ferait pas deux points d'écran
        float loin = 1.0 + 1.5 * smoothstep(700.0, 3000.0, length((modelViewMatrix * vec4(position, 1.0)).xyz));
        float derive = t * (0.35 + 0.65 * t) * 26.0 * (0.6 + 0.4 * f) * loin, w = sin(aGraine.x * 37.0 + t * 5.0) * 1.6 * t * f * loin;
        vec3 p = position + vec3(uVent.x * derive - uVent.y * w, t * (13.0 + 7.0 * f) * loin, uVent.y * derive + uVent.x * w);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float dist = -mv.z;
        gl_PointSize = clamp(uPx * (3.0 + t * 11.0) * (0.7 + 0.3 * f) * loin / max(dist, 1.0), 2.0, 96.0);
        vA = sin(t * 3.14159) * (0.7 + 0.3 * (1.0 - t)) * smoothstep(uLoin.x, uLoin.y, dist) * (0.8 + 0.1 * f);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uCol; uniform float uOpacite; varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5), k = smoothstep(0.5, 0.0, d); float a = k * k * vA * uOpacite; if (a < 0.004) discard;      // une bouffée aux bords fondus : elles se recouvrent en une traînée
        gl_FragColor = vec4(uCol, a);
        #include <colorspace_fragment>
      }`,
  });
  const points = new THREE.Points(g, mat); points.frustumCulled = false; points.renderOrder = 5; points.matrixAutoUpdate = false;
  return { points, uniforms, n: S };
}

// ---------------------------------------------------------------- l'ensemble
// Assemble les deux nappes, les ajoute à la scène et rend de quoi les faire vivre : update(dt) à chaque image.
// Le temps du fourmillement s'accélère avec la hauteur de vue (jusqu'à trois fois) : vu de trois kilomètres, un
// passant au pas ne bougerait pas d'un point d'écran en une seconde.
export function vieLointaine(app, o = {}) {
  const F = o.voies && o.voies.length ? fourmillement(app, o.voies, o) : null, P = o.fumees && o.fumees.length ? panaches(app, o.fumees, o) : null;
  const group = new THREE.Group(); group.matrixAutoUpdate = false; if (F) group.add(F.points); if (P) group.add(P.points);
  app.scene.add(group);
  const taille = new THREE.Vector2(); let t = 0;
  const update = (dt) => {
    const rig = app.rig, cam = app.camera, jour = app.sky.day, marche = rig.mode === 'walk', dist = marche ? 0 : rig.cur.dist;
    app.renderer.getDrawingBufferSize(taille);
    const px = taille.y / (2 * Math.tan((cam.fov * Math.PI) / 360)), ratio = app.renderer.getPixelRatio();
    t += dt;
    if (F) { const u = F.uniforms; u.uT.value += dt * Math.min(3, Math.max(1, dist / 1000)); u.uPx.value = px; u.uMin.value = 1.5 * ratio; u.uJour.value = 0.22 + 0.78 * jour; u.uPart.value = 0.14 + 0.86 * jour;
      u.uPhares.value = o.phares && jour < 0.35 ? 1 : 0; if (app.scene.fog) { u.uBrume.value.copy(app.scene.fog.color); u.uDensite.value = app.scene.fog.density || 0; } }
    if (P) { const u = P.uniforms, c = (o.gris ?? 0.56) * (0.35 + 0.65 * jour); u.uT.value = t; u.uPx.value = px; u.uOpacite.value = (o.opacite || 0.5) * (0.45 + 0.55 * jour); u.uCol.value.setRGB(c, c, c * 1.04); }
  };
  update(0);
  return { group, update, fourmis: F, panaches: P, etat: () => ({ points: F ? F.n : 0, rues: F ? F.rues : 0, places: F ? F.places : 0, cordes: F ? F.cordes : 0, km: F ? Math.round(F.km) : 0, fumees: P ? P.n : 0, temps: F ? F.uniforms.uT.value : 0, part: F ? F.uniforms.uPart.value : 0 }) };
}
