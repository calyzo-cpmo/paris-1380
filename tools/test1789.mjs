// Test fonctionnel de la page « Paris 1789 » : charge la page, vérifie la ville construite, les repères, la marche à
// pied, l'heure, le mini-plan, le lien partageable, les sources, le téléphone et l'absence d'erreurs.
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1100, height: 700 }, deviceScaleFactor: 1 });
page.setDefaultTimeout(120000);       // en rendu logiciel, une image de la maquette coûte plus d'une seconde
const errors = [];
// (le rendu logiciel signale par un avertissement chaque lecture de l'image par le test : il est ignoré, comme dans les suites de 1889 à 1937)
page.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !/GPU stall due to ReadPixels/.test(m.text())) errors.push(m.type() + ': ' + m.text().slice(0, 300)); });
page.on('pageerror', (e) => errors.push('pageerror: ' + String(e.stack || e).slice(0, 600)));
await page.goto('file://' + join(root, 'dist/1789.html') + '#shot');
await page.waitForFunction(() => window.__ready === true || window.__failed, null, { timeout: 300000 });
let ok = 0, ko = 0;
const t0 = Date.now(), clock = () => String(Math.round((Date.now() - t0) / 1000)).padStart(4) + ' s';
const check = (name, cond, extra = '') => { if (cond) { ok++; console.log(clock(), ' ok  ', name, extra); } else { ko++; console.log(clock(), ' ÉCHEC', name, extra); } };
// Avance de n images, rend la scène et attend la fin du rendu (barrière de synchronisation), comme tools/test.mjs.
const frames = (n) => page.evaluate(async (n) => {
  const a = window.__app; for (let i = 0; i < n; i++) { a.rig.update(0.05); a.time += 0.05; a.emit('frame', 0.05); } a.renderNow();
  const gl = a.renderer.getContext(); if (!gl.fenceSync) return;
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
  await new Promise((done) => { const poll = () => { const s = gl.clientWaitSync(sync, 0, 0); if (s === gl.TIMEOUT_EXPIRED) setTimeout(poll, 8); else { gl.deleteSync(sync); done(); } }; poll(); });
}, n);
const visible = (sel) => page.evaluate((sel) => { const e = document.querySelector(sel); return !!e && !e.hidden && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden'; }, sel);

check('démarrage', await page.evaluate(() => window.__ready === true && !window.__failed && document.body.classList.contains('ready')), String(await page.evaluate(() => window.__failed || '')).slice(0, 300));
await frames(3);

// ---------- la ville construite
const st = await page.evaluate(() => { const a = window.__app; return { ...a.stats, arbres: a.treeCount, lieux: a.places.length, maillages: a.cityMeshes.length, emprises: a.foot.length }; });
check('bâti : plus de vingt mille bâtiments de l’atlas, faubourgs évoqués, arbres', st.bati > 20000 && st.evoques > 5000 && st.arbres > 5000 && st.tris > 1e6 && st.tris < 2.6e6 && st.emprises > 25000, JSON.stringify(st));
// ---------- monuments : hauteurs connues, posés sur les emprises et les enclos de l'atlas
const mo = await page.evaluate(() => { const a = window.__app, T = a.terrain, M = a.monuments, h = (n) => (M[n] ? Math.round(M[n].top - T.land(M[n].x, M[n].z)) : -1), nd = M['Notre-Dame'], f = nd && a.footAt(nd.x, nd.z), ss = M['Saint-Sulpice'], g = ss && a.footAt(ss.x, ss.z), b = M['Bastille'], psd = M['Porte Saint-Denis']; return { n: Object.keys(M).length, clochers: a.stats.clochers, nd: h('Notre-Dame'), inv: h('Invalides'), gen: h('Sainte-Geneviève'), sulp: h('Saint-Sulpice'), bast: h('Bastille'), ecole: h('École militaire'), ndSurAtlas: !!(f && f.reel), sulpNef: !!(g && g.reel), bastMur: b && !a.walkable(b.x, b.z), porte: psd && a.walkable(psd.x, psd.z), invDist: Math.round(Math.hypot(M.Invalides.x + 2738, M.Invalides.z + 408)) }; });
check('monuments : Notre-Dame et ses tours (69 m), dôme des Invalides, Sainte-Geneviève, Saint-Sulpice, Bastille', mo.n >= 18 && Math.abs(mo.nd - 69) <= 3 && mo.inv > 95 && mo.inv < 115 && mo.gen > 75 && mo.gen < 90 && mo.sulp > 62 && mo.sulp < 78 && Math.abs(mo.bast - 24) <= 3 && mo.ecole > 35 && mo.ndSurAtlas && mo.sulpNef, JSON.stringify(mo));
check('monuments : clochers des paroisses ; la Bastille fait obstacle, on passe sous la porte Saint-Denis ; les Invalides sont dans leur enclos', mo.clochers >= 35 && mo.bastMur && mo.porte && mo.invDist < 260, JSON.stringify({ clochers: mo.clochers, bastMur: mo.bastMur, porte: mo.porte, invDist: mo.invDist }));
const rel = await page.evaluate(() => { const a = window.__app, T = a.terrain, P = (id) => a.ui.byId.get(id), g = P('sainte-genevieve'), e = P('barriere-de-l-etoile'); let eau = null; for (let x = -600; x < 600 && !eau; x += 10) for (let z = -400; z < 200 && !eau; z += 10) if (T.wetAt(x, z) > 0.98) eau = [x, z]; return { cite: +T.land(-36, -9).toFixed(1), genevieve: +T.land(g.x, g.z).toFixed(1), etoile: +T.land(e.x, e.z).toFixed(1), eau, fond: eau && +T.height(eau[0], eau[1]).toFixed(1), aval: T.ext.map((q) => [Math.round(q.x), Math.round(q.z)]), auLoin: T.ext.map((q) => +T.height(q.x + q.dx * 3000, q.z + q.dz * 3000).toFixed(1)), rive: T.ext.map((q) => +T.height(q.x + q.dx * 3000 - q.dz * 600, q.z + q.dz * 3000 + q.dx * 600).toFixed(1)) }; });
check('relief de Girard : la Cité au bord de l’eau, la montagne Sainte-Geneviève et l’Étoile en hauteur', rel.cite > 3 && rel.cite < 12 && rel.genevieve > rel.cite + 15 && rel.etoile > rel.cite + 15, JSON.stringify(rel));
check('la Seine : lit creusé, prolongée au-delà du plan vers l’aval et vers l’amont', rel.eau && rel.fond < -2 && rel.aval.length === 2 && rel.aval[0][0] < -4000 && rel.aval[1][0] > 2000 && rel.auLoin.every((h) => h < -2) && rel.rive.every((h) => h > 1), JSON.stringify(rel));

// ---------- sol : dans le mur, l'espace public (places, quais) est pavé, pas de campagne
const sol = await page.evaluate(() => { const a = window.__app, P = a.plan, px = (x, z) => { const R = P.rectCentre, c = P.centre, d = c.getContext('2d').getImageData(Math.round(((x - R.x) / R.w) * c.width), Math.round(((z - R.z) / R.h) * c.height), 1, 1).data; return [d[0], d[1], d[2]]; }; return { greve: px(40, -330), tuileries: px(-1695, -1179), louisXV: px(-2118, -1396) }; });
const terre = (c) => c[0] > c[1] && c[1] > c[2] && c[0] - c[2] > 20, vert = (c) => c[1] > c[0] && c[1] > c[2];
const pave = (c) => c[0] > c[1] && c[1] > c[2] && c[0] - c[2] >= 10 && c[0] - c[2] < 36 && c[0] > 120 && c[0] < 180;      // gris chaud
check('sol : place de Grève pavée, jardin des Tuileries en vert, place Louis XV sablée', pave(sol.greve) && vert(sol.tuileries) && terre(sol.louisXV), JSON.stringify(sol));

// ---------- aspect : toits, églises, quais (refonte visuelle)
const vis = await page.evaluate(() => {
  const a = window.__app, M = a.materials, T = a.terrain, by = {}; let roofCol = 0, roofN = 0, flat = 0;
  for (const m of a.cityMeshes) {
    const k = Object.keys(M).find((q) => M[q] === m.material) || '?', g = m.geometry; by[k] = (by[k] || 0) + (g.index ? g.index.count : g.attributes.position.count) / 3;
    if (k === 'roof') { const c = g.attributes.color, nr = g.attributes.normal; for (let i = 0; i < c.count; i += 7) { roofCol += (c.getX(i) + c.getY(i) + c.getZ(i)) / 3; roofN++; if (nr.getY(i) > 0.985) flat++; } }
  }
  // devant chaque mur de quai (1,2 m côté eau), le sol maillé doit rester sous l'eau : on le mesure sur le maillage lui-même
  const core = a.scene.children.find((m) => m.material === a.groundMat && m !== a.quaiMesh), P = core.geometry.attributes.position, I = core.geometry.index, pts = [];
  for (const ex of a.quaiPans) for (const l of [ex.outer, ...ex.holes]) l.forEach((s, i) => {
    const L = Math.hypot(s.c[0] - s.a[0], s.c[1] - s.a[1]), mx = (s.a[0] + s.c[0]) / 2, mz = (s.a[1] + s.c[1]) / 2; if (i % 2 || L < 4 || mx < -1970 || mx > 1420) return;
    let nx = (s.c[1] - s.a[1]) / L, nz = -(s.c[0] - s.a[0]) / L; if (T.wetAt(mx + nx * 5, mz + nz * 5) < T.wetAt(mx - nx * 5, mz - nz * 5)) { nx = -nx; nz = -nz; }
    pts.push([mx + nx * 1.2, mz + nz * 1.2, -99]);
  });
  const cell = 12, grid = new Map(); pts.forEach((p, k) => { const key = Math.floor(p[0] / cell) + ',' + Math.floor(p[1] / cell); if (!grid.has(key)) grid.set(key, []); grid.get(key).push(k); });
  for (let t = 0; t < I.count; t += 3) {
    const i0 = I.getX(t), i1 = I.getX(t + 1), i2 = I.getX(t + 2), ax = P.getX(i0), az = P.getZ(i0), bx = P.getX(i1), bz = P.getZ(i1), cx = P.getX(i2), cz = P.getZ(i2);
    const x0 = Math.min(ax, bx, cx), x1 = Math.max(ax, bx, cx), z0 = Math.min(az, bz, cz), z1 = Math.max(az, bz, cz), den = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(den) < 1e-9) continue;
    for (let gx = Math.floor(x0 / cell); gx <= Math.floor(x1 / cell); gx++) for (let gz = Math.floor(z0 / cell); gz <= Math.floor(z1 / cell); gz++) {
      const l = grid.get(gx + ',' + gz); if (!l) continue;
      for (const k of l) { const p = pts[k], u = ((bz - cz) * (p[0] - cx) + (cx - bx) * (p[1] - cz)) / den, v = ((cz - az) * (p[0] - cx) + (ax - cx) * (p[1] - cz)) / den, w = 1 - u - v; if (u < -1e-6 || v < -1e-6 || w < -1e-6) continue; p[2] = Math.max(p[2], u * P.getY(i0) + v * P.getY(i1) + w * P.getY(i2)); }
    }
  }
  const mesures = pts.filter((p) => p[2] > -90), pn = a.ui.byId.get('pont-neuf');
  return { by, roofMean: +(roofCol / roofN).toFixed(3), flat: +(flat / roofN).toFixed(3), paroisses: a.paroisses.size, nd: !!a.ndRing, dallage: a.quaiMesh.geometry.attributes.position.count / 3, murs: mesures.length, emerge: mesures.filter((p) => p[2] > -0.05).length, haut: +Math.max(...mesures.map((p) => p[2])).toFixed(2), pont: +(T.height(pn.x, pn.z) - T.land(pn.x, pn.z)).toFixed(2), berge: +T.height(-3600, T.ext[0] ? -700 : -700).toFixed(1) };
});
check('toits : teintes justes (ardoise sombre, tuile), combles à versants, brisis à lucarnes, souches de cheminée', vis.roofMean < 0.3 && vis.flat < 0.3 && vis.by.comble > 50000 && vis.by.plain > 120000 && vis.by.roof > 100000 && vis.by.ardoise > 100000 && vis.by.roof + vis.by.ardoise > 300000, JSON.stringify(vis.by) + ' ' + vis.roofMean + ' ' + vis.flat);
// ---------- textures : l'ardoise a sa propre matière, lisse ; les textures des maisons gardent leur pleine définition
const tx = await page.evaluate(() => { const a = window.__app, M = a.materials, w = (k) => M[k].map.image.width; return { ardoise: w('ardoise'), facade: w('facade'), rdc: w('rdc'), comble: w('comble'), roof: w('roof'), sol: a.plan.centre.width, autre: M.ardoise.map !== M.roof.map }; });
check('textures : ardoise à part, façades et toits en 512 points, lucarnes en 1 024, sol du centre en 4 096', tx.autre && tx.ardoise === 512 && tx.facade === 512 && tx.rdc === 512 && tx.comble === 1024 && tx.roof >= 512 && tx.sol === 4096, JSON.stringify(tx));
// ---------- lucarnes : une par travée de 2,5 m (le motif de quatre travées couvre 10 m d'égout), sans répétition dans la hauteur
const luc = await page.evaluate(() => {
  const a = window.__app, M = a.materials, r = []; let vmin = 9, vmax = -9;
  for (const m of a.cityMeshes) {
    if (m.material !== M.comble) continue;
    const P = m.geometry.attributes.position, U = m.geometry.attributes.uv, I = m.geometry.index, n = I ? I.count : P.count, ix = (k) => (I ? I.getX(k) : k);
    for (let t = 0; t < n; t += 3) for (let e = 0; e < 3; e++) {
      const i = ix(t + e), j = ix(t + ((e + 1) % 3)); vmin = Math.min(vmin, U.getY(i)); vmax = Math.max(vmax, U.getY(i));
      if (r.length < 4000 && Math.abs(P.getY(i) - P.getY(j)) < 0.01) { const L = Math.hypot(P.getX(i) - P.getX(j), P.getZ(i) - P.getZ(j)); if (L > 2) r.push(Math.abs(U.getX(i) - U.getX(j)) / L); }
    }
  }
  r.sort((x, y) => x - y);
  return { parMetre: +r[r.length >> 1].toFixed(3), vmin: +vmin.toFixed(3), vmax: +vmax.toFixed(3), sansRepetition: M.comble.map.wrapT === 1001, n: r.length };
});
check('lucarnes : une par travée, pas de bavure en haut du brisis', Math.abs(luc.parMetre - 0.1) < 0.005 && luc.vmin > -0.01 && luc.vmax < 1.01 && luc.sansRepetition && luc.n > 1000, JSON.stringify(luc));
// ---------- netteté adaptative : elle baisse quand l'image peine et remonte quand elle redevient fluide
const nq = await page.evaluate(() => { const a = window.__app, run = (ms, n) => { for (let i = 0; i < n; i++) a.autoQuality(ms); }, out = {}; a.qStat = undefined; run(60, 40 + 50); out.baisse = [a.qStat.level, a.quality]; run(60, 30 + 50); out.baisse2 = [a.qStat.level, a.quality]; run(10, 30 + 150); out.remonte = [a.qStat.level, a.quality]; run(10, 30 + 150); out.fin = [a.qStat.level, a.quality]; run(30, 200); out.stable = a.qStat.level; a.qStat = undefined; a.quality = 1; a.crowdScale = 1; a.resize(); return out; });
check('netteté adaptative : baisse quand l’image peine, remonte quand elle redevient fluide', nq.baisse[0] === 1 && nq.baisse[1] === 0.85 && nq.baisse2[0] === 2 && nq.remonte[0] === 1 && nq.fin[0] === 0 && nq.fin[1] === 1 && nq.stable === 0, JSON.stringify(nq));
check('églises : Notre-Dame en cathédrale, paroisses de l’atlas bâties en églises gothiques, nefs classiques', vis.nd && vis.by.stonefx > 1000 && vis.paroisses >= 12 && vis.by.nef > 300, JSON.stringify({ nd: vis.nd, paroisses: vis.paroisses, stonefx: vis.by.stonefx, nef: vis.by.nef }));
check('quais et ponts : murs à parapet, arches sous les ponts, dallage au niveau du sol', st.quais > 1000 && st.arches >= 40 && vis.dallage > 3000 && vis.by.pont > 100 && Math.abs(vis.pont) < 0.05, JSON.stringify({ quais: st.quais, arches: st.arches, dallage: vis.dallage, pont: vis.pont }));
check('quais : devant les murs, le sol reste sous l’eau', vis.murs > 200 && vis.emerge === 0, JSON.stringify({ murs: vis.murs, emerge: vis.emerge, haut: vis.haut }));

// ---------- habitants : la foule se forme près des rues, marche, reste sur la voie et hors des murs
await page.evaluate(() => { const a = window.__app; a.rig.goal = { x: -330, z: -260, dist: 170, az: -0.6, el: 0.45 }; a.rig.cur = { ...a.rig.goal }; }); await frames(30);
const c0 = await page.evaluate(() => { const a = window.__app, p = a.people.pools[0]; return { total: a.people.total, n: a.people.count, xs: Array.from(p.x.slice(0, 20)), zs: Array.from(p.z.slice(0, 20)), voies: +(a.nav.data.reduce((s, v) => s + v, 0) / a.nav.data.length).toFixed(2) }; });
await frames(60);
const c1 = await page.evaluate(([xs, zs]) => { const a = window.__app, P = a.people; let off = 0, mur = 0, n = 0, d = 0; for (const p of P.pools) for (let i = 0; i < p.active; i++) { if (!p.ok[i]) continue; n++; if (!P.nav(p.x[i], p.z[i])) off++; if (a.footAt(p.x[i], p.z[i])) mur++; } const p = P.pools[0]; for (let i = 0; i < xs.length; i++) d = Math.max(d, Math.hypot(p.x[i] - xs[i], p.z[i] - zs[i])); return { n, off, mur, d: +d.toFixed(1), atlas: P.atlas.texture.image.width }; }, [c0.xs, c0.zs]);
check('habitants : la foule se forme près des rues', c0.total > 3000 && c0.n > 250 && c0.voies > 0.08 && c0.voies < 0.4, JSON.stringify({ total: c0.total, n: c0.n, voies: c0.voies }));
check('habitants : ils marchent, restent sur la voie et hors des murs', c1.d > 0.5 && c1.off === 0 && c1.mur === 0 && c1.n > 250 && c1.atlas >= 1024, JSON.stringify(c1));
await page.evaluate(() => window.__app.ui.setHour(22)); await frames(20);
const c2 = await page.evaluate(() => window.__app.people.count);
check('habitants : moins nombreux la nuit', c2 < c1.n * 0.6, c2 + ' contre ' + c1.n);
await page.evaluate(() => { const a = window.__app; a.ui.setHour(10.5); a.ui.goHome(); }); await frames(70);
check('habitants : la foule se retire quand on prend de la hauteur', await page.evaluate(() => window.__app.people.group.visible === false));
const fb = await page.evaluate(() => { const a = window.__app, T = a.terrain, P = a.people, R = a.navRect;
  const voir = (x, z, dist) => { a.rig.goal = { x, z, dist, az: 0, el: 1 }; a.rig.cur = { ...a.rig.goal }; a.rig.target.x = x; a.rig.target.z = z;
    for (let i = 0; i < 80; i++) { a.rig.update(0.1); a.time += 0.1; a.emit('frame', 0.1); }
    const o = { n: 0, dansTrame: 0, bati: 0, eau: 0, pont: 0, horsVoie: 0, marche: 0, attelages: 0, jardin: 0, attelesAuJardin: 0, chemin: 0 };
    for (const p of P.pools) for (let i = 0; i < Math.min(p.active, p.n); i++) { if (!p.ok[i]) continue; const px = p.x[i], pz = p.z[i], roule = p.kind === 'rider' || p.kind === 'cart', g = P.genre(px, pz); o.n++;
      if (px > R.x && px < R.x + R.w && pz > R.z && pz < R.z + R.h) o.dansTrame++; if (a.footAt(px, pz)) o.bati++; if (!g) o.horsVoie++; if (g === 2) o.chemin++;
      if (T.wetAt(px, pz) > 0.5) { if (a.deck.has(a.deckKey(px, pz))) o.pont++; else if (T.wetAt(px, pz) > 0.6) o.eau++; }
      if (p.st[i] <= 0) o.marche++; if (roule) o.attelages++; if (g === 3) { o.jardin++; if (roule) o.attelesAuJardin++; } }
    return o; };
  const o = { invalides: voir(-3000, -600, 330), chaillot: voir(-4300, -1500, 280), trone: voir(2900, -150, 200), rues: +P.rues.toFixed(3), chemins: +P.chemins.toFixed(3) };
  a.ui.goHome(); return o; });
await frames(70);
check('habitants, hors de la ville dense (Gros-Caillou, Chaillot) : la foule est là aussi, jusqu’au mur des Fermiers généraux, dans la rue ; ni dans les bâtiments, ni dans l’eau',
  [fb.invalides, fb.chaillot].every((o) => o.n > 250 && o.dansTrame === 0 && o.bati === 0 && o.eau === 0 && o.horsVoie === 0 && o.marche > 0.6 * o.n), JSON.stringify([fb.invalides, fb.chaillot]));
check('habitants, au bout du faubourg Saint-Antoine : là où les rues se font rares, des passants, pas une cohue (la foule suit la surface des voies)', fb.trone.n > 15 && fb.trone.n < 250 && fb.trone.bati === 0 && fb.trone.horsVoie === 0 && fb.rues < 0.05 && fb.trone.chemin > 0, JSON.stringify([fb.trone, fb.rues, fb.chemins]));
// ---------- la vie vue de loin (src/lointain.js) et les bateaux de la Seine (src/barques.js)
const vl = await page.evaluate(() => { const a = window.__app;
  const L = a.loin, F = L.fourmis, T = a.terrain, G = F.points.geometry.attributes, o = L.etat(), g0 = { ...a.rig.goal };
  // un échantillon de points : les deux bouts de leur trajet sont dans la rue — ni dans un bâtiment, ni dans l'eau (hors des ponts)
  let n = 0, bati = 0, eau = 0; for (let i = 0; i < G.position.count; i += Math.ceil(G.position.count / 3000)) for (const A of [G.position, G.aFin]) { const x = A.getX(i), z = A.getZ(i); n++; if (a.footAt(x, z)) bati++; if (T.wetAt(x, z) > 0.6 && !a.deck.has(a.deckKey(x, z))) eau++; }
  const voir = (dist, h) => { a.setHour(h); a.rig.goal = { ...g0, dist }; a.rig.cur = { ...a.rig.goal }; const t0 = F.uniforms.uT.value; for (let i = 0; i < 10; i++) { a.rig.update(0.1); a.time += 0.1; a.emit('frame', 0.1); }
    return { dt: +(F.uniforms.uT.value - t0).toFixed(2), part: +F.uniforms.uPart.value.toFixed(2), phares: F.uniforms.uPhares.value, fumee: +L.panaches.uniforms.uOpacite.value.toFixed(2), min: +F.uniforms.uMin.value.toFixed(1) }; };
  const pres = voir(300, 10.5), loin = voir(3000, 10.5), nuit = voir(3000, 23); a.setHour(10.5);
  const r = { ...o, n, bati, eau, pres, loin, nuit, groupe: L.group.parent === a.bati, visible: F.points.visible && L.panaches.points.visible };
  a.ui.goHome(); return r; });
await frames(70);
check('la vie vue de loin : six mille points fins vont et viennent le long des rues du plan de Verniquet (un pour 53 m de rue), deux fois plus serrés sur les places, les quais et les promenades, des fumées montent des toits ; ni dans les bâtiments ni dans l’eau ; le temps s’accélère avec la hauteur de vue, la nuit vide les rues',
  vl.rues > 4500 && vl.rues < 8000 && vl.places > 8000 && vl.places < 15000 && vl.km > 400 && vl.fumees > 500 && vl.groupe && vl.visible && vl.bati < 0.03 * vl.n && vl.eau < 0.02 * vl.n && Math.abs(vl.pres.dt - 1) < 0.02 && Math.abs(vl.loin.dt - 3) < 0.05 && vl.loin.part > 0.95 && vl.nuit.part < 0.3 && vl.nuit.fumee < vl.loin.fumee && vl.loin.min === 1.5, JSON.stringify(vl));
const bq = await page.evaluate(() => { const a = window.__app, B = a.barques, T = a.terrain, p0 = B.etat(); for (let i = 0; i < 40; i++) { a.time += 0.25; a.emit('frame', 0.25); } const p1 = B.etat();
  return { n: p1.length, eau: p1.filter((p) => T.wetAt(p[0], p[1]) > 0.5).length, bouge: p1.filter((p, i) => Math.hypot(p[0] - p0[i][0], p[1] - p0[i][1]) > 3).length, groupe: B.group.parent === a.bati }; });
check('bateaux : une quarantaine en route sur la Seine, tous dans l’eau, en mouvement', bq.n >= 25 && bq.eau === bq.n && bq.bouge > 0.8 * bq.n && bq.groupe, JSON.stringify(bq));

// ---------- repères : recalage, fiches, édifices pas encore modelés
const rp = await page.evaluate(() => { const a = window.__app, P = (id) => a.ui.byId.get(id), nd = P('notre-dame'), f = a.footAt(nd.x, nd.z); return { nd: [Math.round(nd.x), Math.round(nd.z)], surEmprise: !!(f && f.reel), haut: f ? Math.round(f.top) : 0, absents: a.places.filter((p) => p.absent).map((p) => p.id), hv: !!P('hotel-de-ville') && !P('hotel-de-ville').absent, louvre: !P('louvre').absent, cats: [...new Set(a.places.map((p) => p.cat))].length }; });
check('recalage : Notre-Dame, placée par ses coordonnées géographiques, tombe sur son emprise', Math.hypot(rp.nd[0] + 36, rp.nd[1] + 12) < 25 && rp.surEmprise && rp.haut > 25, JSON.stringify(rp));
check('repères : 54 lieux, huit catégories ; la Salpêtrière, les Gobelins et Saint-Lazare sont évoqués, plus aucun édifice n’est signalé absent ; les moulins de Montmartre', st.lieux === 54 && rp.cats === 8 && rp.hv && rp.louvre && rp.absents.length === 0 && st.moulins === 12, JSON.stringify([st.lieux, rp.absents, st.moulins]));
const lab = await page.evaluate(() => { const l = [...document.querySelectorAll('.label')].filter((e) => e.style.display !== 'none'); return { noms: l.filter((e) => !e.classList.contains('dot')).map((e) => e.children[1].textContent), pastilles: l.filter((e) => e.classList.contains('dot')).length }; });
check('étiquettes : grands lieux nommés, les autres en pastilles', lab.noms.includes('Notre-Dame') && lab.noms.includes('Bastille') && lab.noms.length >= 8 && lab.noms.length <= 16 && lab.pastilles >= 20, JSON.stringify(lab));
const ov = await page.evaluate(() => { const L = [...document.querySelectorAll('.label')].filter((e) => e.style.display !== 'none' && !e.classList.contains('dot')).map((e) => e.getBoundingClientRect()); let n = 0; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a.left < b.right - 3 && b.left < a.right - 3 && a.top < b.bottom - 3 && b.top < a.bottom - 3) n++; } return { noms: L.length, chevauchements: n }; });
check('étiquettes : aucun nom n’en chevauche un autre (les moins importants se réduisent à leur pastille)', ov.chevauchements === 0 && ov.noms >= 6, JSON.stringify(ov));

// ---------- liste, recherche, fiche
await page.click('#btn-places');
await page.fill('#place-search', 'bastil');
const found = await page.evaluate(() => [...document.querySelectorAll('#place-list button')].map((b) => b.textContent));
check('recherche d’un lieu', (await visible('#places')) && found.length === 1 && found[0] === 'Bastille', JSON.stringify(found));
await page.click('#place-list button'); await frames(50);
const card = await page.evaluate(() => { const a = window.__app; return { nom: document.getElementById('card-name').textContent, cat: document.getElementById('card-cat').textContent, texte: document.getElementById('card-text').textContent, liste: document.getElementById('places').hidden, x: Math.round(a.rig.cur.x), z: Math.round(a.rig.cur.z), dist: Math.round(a.rig.cur.dist), lien: a.ui.link() }; });
check('fiche : notice, vue recadrée sur le lieu, lieu dans le lien', (await visible('#card')) && card.nom === 'Bastille' && /Palais et pouvoir/.test(card.cat) && /14 juillet 1789/.test(card.texte) && card.liste && Math.hypot(card.x - 1287, card.z + 29) < 60 && card.dist <= 600 && /&p=bastille$/.test(card.lien), JSON.stringify(card));
await page.evaluate(() => window.__app.ui.select(window.__app.ui.byId.get('salpetriere'), false));
{ const t = await page.evaluate(() => document.getElementById('card-text').textContent); check('fiche de la Salpêtrière : l’édifice, hors de l’atlas, est une évocation placée par ses coordonnées', /évocation/.test(t) && /Libéral Bruant/.test(t) && !/pas encore modelé/.test(t), t.slice(0, 120)); }

// ---------- à pied
await page.evaluate(() => window.__app.ui.startWalk(window.__app.ui.byId.get('hotel-de-ville'))); await frames(20);
const wk = await page.evaluate(() => { const a = window.__app, r = a.rig, p = a.ui.byId.get('hotel-de-ville'), fx = -Math.sin(r.walk.yaw), fz = -Math.cos(r.walk.yaw), dx = p.x - r.walk.x, dz = p.z - r.walk.z, d = Math.hypot(dx, dz); return { mode: r.mode, sol: a.walkable(r.walk.x, r.walk.z), d: Math.round(d), face: +((fx * dx + fz * dz) / d).toFixed(2), y: +(r.walk.y - a.walkHeight(r.walk.x, r.walk.z)).toFixed(2), ou: document.getElementById('where').textContent, hud: !document.getElementById('walkhud').hidden, pied: document.getElementById('mode-walk').getAttribute('aria-pressed'), lien: a.ui.link() }; });
check('à pied : on arrive sur un sol dégagé, face au lieu, à hauteur d’homme', wk.mode === 'walk' && wk.sol && wk.d > 20 && wk.d < 160 && wk.face > 0.95 && Math.abs(wk.y - 1.68) < 0.3 && wk.hud && wk.pied === 'true' && /^#w=/.test(wk.lien), JSON.stringify(wk));
check('où suis-je : le nom de la rue vient du plan de Verniquet', /Grève|Rue |Quai |Place /.test(wk.ou), wk.ou);
const col = await page.evaluate(() => {
  const a = window.__app, r = a.rig; let cible = null;
  for (let d = 4; d < 120 && !cible; d += 2) for (let k = 0; k < 16 && !cible; k++) { const x = r.walk.x + Math.cos(k * 0.3927) * d, z = r.walk.z + Math.sin(k * 0.3927) * d, f = a.footAt(x, z); if (f && !f.wall) cible = [x, z]; }
  if (!cible) return null;
  const x0 = r.walk.x, z0 = r.walk.z; r.walkTo = cible;
  for (let i = 0; i < 160; i++) { r.update(0.05); a.time += 0.05; a.emit('frame', 0.05); }
  return { avance: +Math.hypot(r.walk.x - x0, r.walk.z - z0).toFixed(1), dedans: !!a.footAt(r.walk.x, r.walk.z), sol: a.walkable(r.walk.x, r.walk.z), reste: +Math.hypot(r.walk.x - cible[0], r.walk.z - cible[1]).toFixed(1) };
});
check('à pied : les maisons arrêtent le promeneur', col && col.avance > 1 && !col.dedans && col.sol && col.reste > 0.3, JSON.stringify(col));
const eau = await page.evaluate(() => { const a = window.__app, T = a.terrain; let w = null; for (let x = -600; x < 600 && !w; x += 10) for (let z = -400; z < 200 && !w; z += 10) if (T.wetAt(x, z) > 0.98) w = [x, z]; const pn = a.ui.byId.get('pont-neuf'); return { fleuve: a.walkable(w[0], w[1]), pont: a.walkable(pn.x, pn.z), hors: a.walkable(9000, 0), maison: a.walkable(a.ui.byId.get('notre-dame').x, a.ui.byId.get('notre-dame').z) }; });
check('à pied : ni dans le fleuve ni dans les murs, mais sur les ponts', !eau.fleuve && eau.pont && !eau.hors && !eau.maison, JSON.stringify(eau));
await page.keyboard.press('Escape'); await frames(4);
check('Échap : la fiche se referme, puis on reprend de la hauteur', await page.evaluate(() => document.getElementById('card').hidden));
await page.keyboard.press('Escape'); await frames(10);
check('retour au survol', await page.evaluate(() => window.__app.rig.mode === 'orbit' && document.getElementById('walkhud').hidden && document.getElementById('mode-fly').getAttribute('aria-pressed') === 'true'));
await page.evaluate(() => { const a = window.__app; a.rig.goal = { x: 60, z: -352, dist: 400, az: 0, el: 0.9 }; a.rig.cur = { ...a.rig.goal }; }); await frames(3);
await page.mouse.dblclick(550, 360); await frames(10);
const dbl = await page.evaluate(() => { const a = window.__app; return { mode: a.rig.mode, d: Math.round(Math.hypot(a.rig.walk.x - 60, a.rig.walk.z + 352)) }; });
check('double-clic sur la maquette : on descend à cet endroit', dbl.mode === 'walk' && dbl.d < 90, JSON.stringify(dbl));
await page.click('#walk-exit'); await frames(10);

// ---------- heure
await page.evaluate(() => { const e = document.getElementById('hour'); e.value = '21.5'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await frames(3);
const nuit = await page.evaluate(() => { const a = window.__app; return { h: a.sky.hour, label: document.getElementById('hour-label').textContent, lueur: a.materials.facade.emissiveIntensity, preset: document.querySelector('#hour-presets [data-hour="21.5"]').getAttribute('aria-pressed') }; });
check('heure : la nuit, les fenêtres s’éclairent', nuit.h === 21.5 && nuit.label === '21 h 30' && nuit.lueur > 1 && nuit.preset === 'true', JSON.stringify(nuit));
await page.click('#hour-presets [data-hour="12"]'); await frames(3);
check('moment de la journée : midi', await page.evaluate(() => window.__app.sky.hour === 12 && window.__app.materials.facade.emissiveIntensity < 0.1));
await page.click('#hour-play'); await frames(40);
const jour = await page.evaluate(() => ({ h: window.__app.sky.hour, joue: document.getElementById('hour-play').getAttribute('aria-pressed') }));
check('journée en accéléré', jour.h > 13 && jour.joue === 'true', JSON.stringify(jour));
await page.click('#hour-play'); await page.click('#hour-presets [data-hour="12"]'); await frames(2);

// ---------- parcours commenté : étapes, vol vers chaque lieu, lecture automatique, retour au survol
const vi = await page.evaluate(async () => { const a = window.__app, V = a.ui.visite, $ = (id) => document.getElementById(id), tic = (n) => { for (let i = 0; i < n; i++) { a.rig.update(0.05); a.emit('frame', 0.05); } };
  $('mode-tour').click(); const t0 = { panneau: !$('tour').hidden, titre: $('tour-title').textContent, compte: $('tour-count').textContent, texte: $('tour-text').textContent.length, mode: $('mode-tour').getAttribute('aria-pressed'), points: document.querySelectorAll('#tour-dots button').length };
  $('tour-next').click(); tic(80); const e1 = V.etat(), p = a.ui.places.find((q) => q.name === e1.lieu), pres = p ? Math.round(Math.hypot(a.rig.cur.x - p.x, a.rig.cur.z - p.z)) : -1, fiche = !$('tour-card').hidden;
  for (let i = 0; i < 1500 && V.etat().k === e1.k; i++) tic(1); const e2 = V.etat();
  $('tour-stop').click(); const fin = { actif: V.etat().actif, panneau: !$('tour').hidden, survol: $('mode-fly').getAttribute('aria-pressed') };
  return { t0, e1, pres, fiche, e2, fin, manquants: V.manquants }; });
check('parcours commenté « Paris en 1789 » : 15 étapes, la vue se rend à chaque lieu, l’étape suivante vient seule, « Terminer » rend le survol', vi.t0.panneau && vi.t0.mode === 'true' && vi.t0.titre === 'Paris en 1789' && vi.t0.compte === '1 / 15' && vi.t0.points === 15 && vi.t0.texte > 80 && vi.e1.k === 1 && vi.pres >= 0 && vi.pres < 30 && vi.fiche && vi.e2.k === 2 && !vi.fin.actif && !vi.fin.panneau && vi.fin.survol === 'true' && vi.manquants.length === 0, JSON.stringify(vi));

// ---------- mini-plan, boussole, vue d'ensemble
await page.click('#btn-home'); await frames(70);
const home = await page.evaluate(() => ({ x: Math.round(window.__app.rig.cur.x), z: Math.round(window.__app.rig.cur.z), dist: Math.round(window.__app.rig.cur.dist) }));
check('vue d’ensemble', home.x === -350 && home.z === -420 && home.dist === 3600, JSON.stringify(home));
const mm = await page.evaluate(() => { const c = document.getElementById('minimap'), t = performance.now(); window.__app.ui.mini.sig = ''; window.__app.ui.drawMini(); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, ms = Math.round(performance.now() - t), seen = new Set(); for (let i = 0; i < d.length; i += 4 * 53) seen.add((d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4)); const r = c.getBoundingClientRect(); return { teintes: seen.size, ms, x: r.left + r.width * 0.5, y: r.top + r.height * 0.5, w: Math.round(r.width) }; });
check('mini-plan dessiné, redessin immédiat', mm.teintes > 12 && mm.w > 100 && mm.ms < 400, JSON.stringify(mm));
const mb = await page.evaluate(() => { const c = document.getElementById('minimap'), w = document.getElementById('map-wrap').getBoundingClientRect(), R = window.__app.plan.rectWide, x = c.getContext('2d'); window.__app.ui.mini.sig = ''; window.__app.ui.drawMini(); const fond = (px, py) => { const d = x.getImageData(px, py, 1, 1).data; return d[0] === 24 && d[1] === 36 && d[2] === 76; };
  return { rapport: +(w.width / w.height).toFixed(2), plan: +(R.w / R.h).toFixed(2), bandes: [[2, 2], [c.width - 3, 2], [2, c.height - 3], [c.width - 3, c.height - 3], [c.width >> 1, 2], [c.width >> 1, c.height - 3]].filter(([a, b]) => fond(a, b)).length }; });
check('mini-plan : aux proportions du plan de la ville, qui le remplit sans bandes vides', Math.abs(mb.rapport - mb.plan) < 0.08 && mb.bandes === 0, JSON.stringify(mb));
await page.mouse.click(mm.x + 12, mm.y - 6); await frames(60);
const mm2 = await page.evaluate(() => ({ x: Math.round(window.__app.rig.cur.x), z: Math.round(window.__app.rig.cur.z), dist: Math.round(window.__app.rig.cur.dist) }));
check('cliquer le mini-plan : la vue s’y rend', Math.hypot(mm2.x + 350, mm2.z + 420) > 150 && mm2.dist <= 900, JSON.stringify(mm2));
await page.click('#map-zoom'); await frames(2);
check('mini-plan : échelle du quartier', await page.evaluate(() => window.__app.ui.mini.zoom === 'local' && document.getElementById('map-zoom').textContent === 'Ville entière'));
await page.click('#map-zoom');
await page.evaluate(() => { window.__app.rig.goal.az = 2.2; }); await frames(30);
await page.click('#compass'); await frames(50);
const az = await page.evaluate(() => ({ az: window.__app.rig.cur.az, rose: document.getElementById('compass-rose').getAttribute('transform') }));
check('boussole : nord en haut', Math.abs(Math.sin(az.az)) < 0.02 && Math.cos(az.az) > 0.99, JSON.stringify(az));

// ---------- lien partageable
await page.evaluate(() => { const a = window.__app; a.rig.goal = { x: -858, z: -842, dist: 700, az: 0.4, el: 0.6 }; a.rig.cur = { ...a.rig.goal }; a.ui.setHour(18.75); a.ui.select(a.ui.byId.get('louvre'), false); }); await frames(3);
const link = await page.evaluate(() => window.__app.ui.link());
const back = await page.evaluate((link) => { const a = window.__app; a.ui.select(null); a.ui.setHour(9); a.rig.goal = { x: 2000, z: 1000, dist: 3000, az: 0, el: 0.9 }; a.rig.cur = { ...a.rig.goal }; const used = a.ui.openLink(link); return { used, x: Math.round(a.rig.cur.x), z: Math.round(a.rig.cur.z), h: a.sky.hour, fiche: !document.getElementById('card').hidden && document.getElementById('card-name').textContent }; }, link);
check('lien partageable : la vue, l’heure et la fiche reviennent', /^#c=-858,-842,700,0\.4,0\.6&h=18\.75&p=louvre$/.test(link) && back.used && back.x === -858 && back.z === -842 && back.h === 18.75 && back.fiche === 'Louvre', link + ' ' + JSON.stringify(back));
check('lien malformé ignoré', await page.evaluate(() => window.__app.ui.openLink('#c=1,2,x&h=99&p=<script>') === false));
await page.evaluate(() => { window.__app.ui.select(null); window.__app.ui.setHour(12); });

// ---------- sources, aide, retour à 1380
await page.click('#btn-sources');
const so = await page.evaluate(() => ({ ouvert: !document.getElementById('sources').hidden, lignes: document.querySelectorAll('#sources-list li').length, texte: document.getElementById('sources').textContent }));
check('sources : couches ALPAGE créditées, licence ODbL, décalage de date annoncé', so.ouvert && so.lignes === 7 && /Verniquet/.test(so.texte) && /Vasserot \(1810-1836\)/.test(so.texte) && /Girard/.test(so.texte) && /ODbL/.test(so.texte) && /la plus proche de 1789/.test(so.texte) && /Évoqué/.test(so.texte), JSON.stringify({ lignes: so.lignes }));
await page.keyboard.press('Escape');
check('Échap referme les sources', await page.evaluate(() => document.getElementById('sources').hidden));
await page.click('#btn-help'); check('aide', await visible('#help')); await page.keyboard.press('Escape');
// ---------- frise des dates : 1789 en cours, les autres dates mènent à la première page
await page.click('#btn-epoch');
const fr = await page.evaluate(() => { const l = [...document.querySelectorAll('#frise-jalons a')]; return { ouvert: !document.getElementById('frise').hidden, noms: l.map((a) => a.textContent).join(' '), liens: l.map((a) => a.getAttribute('href')), ici: l.filter((a) => a.getAttribute('aria-current') === 'page').map((a) => a.textContent).join(), site: document.getElementById('brand-site').textContent, titre: document.title }; });
check('frise des dates : 1789 en cours, les autres dates mènent à la première page ; le site s’appelle « Paris à travers le temps »', fr.ouvert && fr.noms === 'Lutèce 1300 1380 1553 1652 1741 1789 1836 1889 1900 1937' && fr.liens[8] === 'index.html#m=1889' && fr.liens[9] === 'index.html#m=1900' && fr.ici === '1789' && fr.liens[2] === 'index.html' && fr.liens[3] === 'index.html#e=1553' && fr.liens[6] === null && fr.liens[7] === 'index.html#e=1836' && fr.site === 'Paris à travers le temps' && /^Paris à travers le temps/.test(fr.titre), JSON.stringify(fr));
await page.keyboard.press('Escape');
check('Échap referme la frise des dates', await page.evaluate(() => document.getElementById('frise').hidden && document.getElementById('btn-epoch').getAttribute('aria-expanded') === 'false'));
const nav = page.waitForURL(/index\.html/, { timeout: 60000 }).then(() => true).catch(() => false);
await page.click('#btn-1380');
check('bouton « Paris 1380 » : retour à la première maquette', await nav, page.url().slice(-40));
// ---------- adresse courte : à la racine du site (GitHub Pages), 1789.html mène à la page d'accueil, époque 1789, en gardant le lien partagé
{ const p2 = await browser.newPage();
  await p2.goto('file://' + join(root, '1789.html') + '?x=1#c=-858,-842,700,0.4,0.6&h=18.75', { waitUntil: 'commit' }).catch(() => {});
  const ok = await p2.waitForURL(/dist\/index\.html\?x=1#m=1789&c=-858,-842,700/, { timeout: 60000 }).then(() => true).catch(() => false);
  check('adresse courte : 1789.html, à la racine du site, mène à la page d’accueil sur 1789 en gardant le lien partagé', ok, p2.url().slice(-70));
  await p2.close(); }
await page.goto('file://' + join(root, 'dist/1789.html') + '#shot');
await page.waitForFunction(() => window.__ready === true || window.__failed, null, { timeout: 300000 });

// ---------- téléphone
await page.setViewportSize({ width: 390, height: 780 }); await page.evaluate(() => window.dispatchEvent(new Event('resize'))); await frames(3);
check('pas de défilement horizontal (mobile)', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
const mob = await page.evaluate(() => { const a = window.__app; a.ui.select(a.ui.byId.get('louvre'), false); const dock = document.getElementById('dock').getBoundingClientRect(), c = document.getElementById('card').getBoundingClientRect(); return { dock: Math.round(dock.height), peek: document.getElementById('card').classList.contains('peek'), cardBottom: Math.round(c.bottom), dockTop: Math.round(dock.top), more: getComputedStyle(document.getElementById('btn-more')).display }; });
check('téléphone : barre sur une ligne, fiche en volet replié', mob.dock <= 62 && mob.peek && mob.cardBottom <= mob.dockTop + 8 && mob.more !== 'none', JSON.stringify(mob));
await page.click('#btn-more');
check('téléphone : menu replié (Paris 1380, Sources, Partager, Aide)', await page.evaluate(() => document.getElementById('menu-more').classList.contains('open') && getComputedStyle(document.getElementById('btn-1380')).display !== 'none'));
await page.click('#btn-more');
await page.click('#hour-btn');
check('téléphone : réglage de l’heure dépliant', (await visible('#hour-pop')) && (await visible('#hour')));
await page.click('#hour-btn');
check('aucune erreur ni avertissement console', errors.length === 0, errors.slice(0, 5).join(' | '));
console.log(`\n${ok} vérifications réussies, ${ko} échec(s)`);
await browser.close();
process.exit(ko ? 1 : 0);
