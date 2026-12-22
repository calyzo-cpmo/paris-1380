// Planche des figurines d'une maquette : les huit costumes d'hommes puis de femmes, quatre par image, de face, de dos
// et de profil — pour juger un corps, une coiffure ou un accessoire sans chercher le passant dans la foule.
//   node tools/planche.mjs PAGE DOSSIER [pair|impair] [heure] [x,z]
//   PAGE : 1889, 1900, 1937… (une page dont les costumes tiennent en huit colonnes d'atlas)
//   pair : visages de rang pair, ceux qui portent canne, panier et ombrelle ouverte (impair : sans) ; par défaut, mêlés
//   heure : 23 pour la nuit (les ombrelles se ferment) ; x,z : où poser la planche (un sol plat et dégagé)
// Écrit DOSSIER/PAGE-h0-face.png, -h1-dos.png, -f0-profil.png… (h : hommes, f : femmes ; 0 et 1 : costumes 0 à 3, 4 à 7).
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [nom = '1889', dossier = 'planche', parite = '', heure = '', ou = ''] = process.argv.slice(2);
const sortie = resolve(dossier); mkdirSync(sortie, { recursive: true });
const [x0, z0] = ou ? ou.split(',').map(Number) : nom === '1889' ? [-3990, -690] : [-1322, -1978];
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1400, height: 1300 }, deviceScaleFactor: 1 });
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(String(e).slice(0, 600)));
await page.goto('file://' + join(root, 'dist', nom + '.html') + '#shot');
await page.waitForFunction(() => window.__ready === true || window.__failed, null, { timeout: 600000 });
if (await page.evaluate(() => window.__failed)) erreurs.push('la page ne s’est pas ouverte');
await page.evaluate(() => document.documentElement.classList.add('vitrine'));
if (heure) await page.evaluate((h) => window.__app.setHour(+h), heure);
const vues = [['face', 0], ['dos', 2.6], ['profil', 1.5708]];
for (const sexe of ['man', 'robe']) for (const lot of [0, 1]) for (const [n, cap] of vues) {
  await page.evaluate(async ([sexe, lot, cap, parite, x0, z0]) => {
    const a = window.__app, P = a.people, y = a.heightAt(x0, z0);
    if (a.__planche) a.scene.remove(a.__planche);
    P.enabled = false;                                                     // la foule se retire : la planche seule
    P.mat.userData.soleil.value = a.sky.day > 0.5 ? 1 : 0;                 // … et ne tient donc plus l'heure : jour ou nuit, pour les ombrelles
    // teintes des huit costumes (hommes, femmes) et, pour les femmes, le visage qui va avec le costume
    const H = [[64, 92, 142], [36, 36, 40], [168, 150, 120], [96, 84, 70], [96, 82, 64], [196, 188, 168], [34, 32, 36], [56, 64, 96]];
    const F = [[120, 110, 130], [150, 96, 84], [96, 40, 52], [222, 178, 186], [40, 38, 44], [70, 78, 102], [52, 52, 60], [196, 188, 168]], VF = [0, 1, 3, 5, 4, 7, 6, 0], L = [];
    for (let i = 0; i < 4; i++) {
      const k = lot * 4 + i, rang = sexe === 'man' ? 0 : 1, f = sexe === 'man' ? k : VF[k], fv = parite === 'pair' ? (f >> 1) << 1 : parite === 'impair' ? f | 1 : f;
      L.push([x0 + (i - 1.5) * 0.74, y, z0, cap, sexe, null, (sexe === 'man' ? H : F)[k], 1, [k, rang, fv, rang]]);
    }
    const g = P.makeGroup(L); a.scene.add(g); a.__planche = g;
    a.rig.goal = { x: x0, z: z0, dist: 5.3, az: 0, el: 0.14 }; a.rig.cur = { ...a.rig.goal };
    for (let i = 0; i < 4; i++) { a.rig.update(0.05); a.time += 0.05; a.emit('frame', 0.05); }
    a.renderNow();
    const gl = a.renderer.getContext(), sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
    await new Promise((fin) => { const voir = () => { if (gl.clientWaitSync(sync, 0, 0) === gl.TIMEOUT_EXPIRED) setTimeout(voir, 8); else { gl.deleteSync(sync); fin(); } }; voir(); });
  }, [sexe, lot, cap, parite, x0, z0]);
  await page.screenshot({ path: join(sortie, `${nom}-${sexe === 'man' ? 'h' : 'f'}${lot}-${n}.png`), clip: { x: 0, y: 0, width: 1400, height: 700 } });
}
await browser.close();
if (erreurs.length) { console.log(erreurs.join('\n')); process.exit(1); }
console.log('planche écrite : ' + sortie + ' (12 images)');
