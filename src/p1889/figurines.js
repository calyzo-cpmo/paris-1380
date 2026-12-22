// Figurines de 1889 : les passants de la fin du XIXe siècle, modelés pour être vus de près.
// Les maquettes plus anciennes partagent le personnage de 1380 (cotte, chaperon, poulaines : src/people.js). Ici le
// corps est refait pour l'époque : pantalon et bottines, veste, blouse, redingote, capote ou soutane selon le costume,
// faux col, et à chacun son chapeau — casquette, haut-de-forme, melon, feutre, canotier, chapeau de curé, képi.
// Les femmes ont la taille marquée, la jupe ronde des ouvrières ou la jupe à tournure, le chignon, le petit chapeau,
// le chapeau à fleurs, le voile de deuil ou la cornette des sœurs de charité. Une élégante sur deux ouvre son ombrelle
// tant qu'il fait jour, une marchande sur deux porte son panier, un bourgeois sur deux sa canne.
// Un seul maillage par silhouette porte toutes ces pièces : chaque personnage ne montre que celles de son costume
// (genre des sommets : piece() de src/people.js). Les costumes eux-mêmes sont peints dans src/p1889/figures.js, dont
// les colonnes donnent ici les numéros : hommes 0 ouvrier, 1 bourgeois, 2 artisan, 3 employé, 4 charretier, 5 complet
// clair, 6 prêtre, 7 fantassin ; femmes 0 ouvrière, 1 marchande, 2 bourgeoise, 3 élégante, 4 deuil, 5 sœur de charité,
// 6 bonne, 7 tailleur.
import { Mesh3, CORPS, piece } from '../people.js';

const { ringY, uu, vGarm, vHead, vHose, vFace, TW, C, SKIN, SHOE, DARKC, W, L0, horseHi, cartBody } = CORPS;
const borne = (v, a, b) => Math.max(a, Math.min(b, v));
const CHEVEU = [0.06 * TW, vFace(0.94)];      // un point de la chevelure (ou de la coiffe) sur la tuile du visage
const FRONT = [0.5 * TW, vFace(0.71)];        // un point de la peau, au milieu du front
const OMBRE = C(30, 26, 26), LINGE = C(242, 238, 228), PAILLE = C(190, 160, 104), BOIS = C(58, 42, 30), NOYER = C(96, 66, 44), ACIER = C(160, 164, 170), CUIR = C(34, 30, 30);
const TAILLE_H = (1.44 - 1.02) / 0.88;         // hauteur de la taille sur la tuile d'un costume d'homme

// Tube dont l'ombrage suit le profil (option pente de Mesh3.tube) : épaules, fonds de chapeau, jupes en cloche.
const tube = (m, rings, seg, o = {}) => m.tube(rings, seg, { pente: true, ...o });
// Face plane (trois ou quatre points), tournée vers « vers » : couleur unie, ou point de l'atlas si uv est donné.
function face(m, pts, vers, col, lim, kind, uv = null) {
  const [a, b, c] = pts, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
  let n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], q = pts;
  if (n[0] * vers[0] + n[1] * vers[1] + n[2] * vers[2] < 0) { q = pts.slice().reverse(); n = [-n[0], -n[1], -n[2]]; }
  const l = Math.hypot(n[0], n[1], n[2]) || 1; n = [n[0] / l, n[1] / l, n[2] / l];
  for (const k of q.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]) m.vert(q[k], n, col, lim, uv, kind);
}
// Membre le long d'une ligne brisée : pts [x, y, z], rayons [r], sections rondes perpendiculaires à la ligne.
function membre(m, pts, rayons, seg, o) {
  const rings = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, r = rayons[i];
    const t = [d[0] / l, d[1] / l, d[2] / l], ref = Math.abs(t[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0];
    let u = [t[1] * ref[2] - t[2] * ref[1], t[2] * ref[0] - t[0] * ref[2], t[0] * ref[1] - t[1] * ref[0]]; const lu = Math.hypot(u[0], u[1], u[2]) || 1; u = [u[0] / lu, u[1] / lu, u[2] / lu];
    const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
    return { c: p, u: [u[0] * r, u[1] * r, u[2] * r], v: [v[0] * r, v[1] * r, v[2] * r] };
  });
  tube(m, rings, seg, o);
}

// ---------------------------------------------------------------- pièces communes
// Tête : le visage peint sur la moitié avant, la chevelure — d'une couleur prise sur le même visage — sur l'arrière.
// Le bas de la tuile du visage est une ombre de cou, peinte pour la tête carrée du corps commun : le menton ne la prend pas
// (elle ferait une barbiche aux femmes), il s'arrête juste au-dessus.
// court : cheveux courts d'un homme, qui laissent la nuque et le tour de l'oreille à la peau.
function tete(m, dy = 0, dz = 0, court = false) {
  const Y = (y, rx, rz, oz = 0) => ringY(y + dy, rx, rz, 0, oz + dz);
  tube(m, [Y(1.43, 0.046, 0.05, 0.006), Y(1.5, 0.044, 0.048, 0.008)], 6, { col: SKIN });
  const hr = [[1.455, 0.04, 0.05, 0.014], [1.5, 0.066, 0.078, 0.009], [1.56, 0.08, 0.09, 0.005], [1.63, 0.084, 0.096, 0], [1.7, 0.078, 0.09, 0], [1.745, 0.054, 0.064, 0], [1.766, 0.024, 0.03, 0]];
  const rings = hr.map((q) => Y(q[0], q[1], q[2], q[3]));
  tube(m, rings, 6, { a0: -Math.PI / 2, a1: Math.PI / 2, kind: 2, uv: (i, t) => [(0.004 + 0.992 * t) * TW, vFace(i === 0 ? 0.1 : i === 1 ? 0.14 : borne((hr[i][0] - 1.5) / 0.248, 0, 0.99))], caps: 1 });
  const peau = (i, j) => court && (i === 0 || (i === 1 && (j === 0 || j === 5)));
  if (court) tube(m, rings.slice(0, 3), 6, { a0: Math.PI / 2, a1: 1.5 * Math.PI, kind: 2, uv: () => FRONT, sauf: (i, j) => !peau(i, j) });
  tube(m, rings, 6, { a0: Math.PI / 2, a1: 1.5 * Math.PI, kind: 2, uv: () => CHEVEU, sauf: peau, caps: 1 });
  // nez : petit coin en relief, peint avec la peau du visage
  const fu = (tx, ty) => [tx * TW, vFace(1 - ty)], nz0 = 0.093 + dz, nt = [0, 1.636 + dy, nz0 + 0.003], nl = [-0.015, 1.588 + dy, nz0 + 0.001], nr = [0.015, 1.588 + dy, nz0 + 0.001], np = [0, 1.596 + dy, nz0 + 0.027];
  const ut = fu(0.5, 0.5), ul = fu(0.485, 0.6), ur = fu(0.535, 0.6), up = fu(0.505, 0.6), G = [0.72, 0.72, 0.72];
  m.vert(nt, [-0.5, 0.2, 0.84], W, L0, ut, 2); m.vert(nl, [-0.7, 0, 0.7], W, L0, ul, 2); m.vert(np, [0, 0, 1], W, L0, up, 2);
  m.vert(nt, [0.5, 0.2, 0.84], W, L0, ut, 2); m.vert(np, [0, 0, 1], W, L0, up, 2); m.vert(nr, [0.7, 0, 0.7], W, L0, ur, 2);
  m.vert(nl, [0, -0.7, 0.7], G, L0, ul, 2); m.vert(nr, [0, -0.7, 0.7], G, L0, ur, 2); m.vert(np, [0, -0.7, 0.7], G, L0, up, 2);
}
// Bras pendant, manche prise sur les bords de la tuile, et main. o : w (carrure), gl (hauteur de tuile), amp
// (balancement), fin (rayon du poignet), cols et cond (qui le porte), dy/dz.
function bras(m, s, o) {
  const dy = o.dy || 0, dz = o.dz || 0, w = o.w, sw = o.fixe ? 0 : -s * o.amp, kd = (b) => piece(b, o.cols || [], o.cond || 0);
  const ar = [[0.87, o.fin, 0.266 * w, 0.05], [1.13, 0.048, 0.258 * w, 0.01], [1.37, 0.057, 0.232 * w, 0], [1.418, 0.046, 0.222 * w, 0], [1.44, 0.018, 0.212 * w, 0]];      // du poignet à l'épaule, arrondie
  tube(m, ar.map((q) => ringY(q[0] + dy, q[1], q[1], s * q[2], q[3] + dz)), 6, { lim: [sw, 1.4 + dy, 1], kind: kd(1), uv: (i, t) => [(s > 0 ? 0.985 - t * 0.09 : 0.015 + t * 0.09) * TW, vGarm(Math.max(0.012, ((1.44 - ar[i][0]) * 0.55) / o.gl))], caps: 2, capCol: OMBRE });
  const mn = [[0.875, 0.03, 0.036], [0.8, 0.034, 0.042], [0.765, 0.02, 0.028]];
  tube(m, mn.map((q) => ringY(q[0] + dy, q[1], q[2], s * 0.266 * w, 0.055 + dz)), 5, { col: SKIN, lim: [sw, 1.4 + dy, 0], kind: kd(0), caps: 1 });
}
// Bord de chapeau : couronne entre deux ellipses [rx, rz], peinte dessus et dessous. o : arc (demi-angle d'une
// visière), leve (le bord extérieur plus haut, ou plus bas), oz, n, col (couleur unie) ou f (hauteur sur la bande
// de coiffure de la tuile), dy/dz.
function bord(m, kd, y, int, ext, o = {}) {
  const n = o.n || 8, a0 = o.arc ? -o.arc : -Math.PI, a1 = o.arc ? o.arc : Math.PI, oz = (o.oz || 0) + (o.dz || 0), y0 = y + (o.dy || 0), y1 = y0 + (o.leve || 0);
  const P = (t, r, yy) => [r[0] * Math.sin(t), yy, oz + r[1] * Math.cos(t)], uni = !!o.col, uv = uni ? null : [uu(0.5), vHead(o.f ?? 0.3)], k = kd(uni ? 0 : 1);
  for (let j = 0; j < n; j++) {
    const t0 = a0 + ((a1 - a0) * j) / n, t1 = a0 + ((a1 - a0) * (j + 1)) / n, q = [P(t0, int, y0), P(t1, int, y0), P(t1, ext, y1), P(t0, ext, y1)];
    face(m, q, [0, 1, 0], uni ? o.col : W, L0, k, uv);
    face(m, q.map((p) => [p[0], p[1] - 0.004, p[2]]), [0, -1, 0], uni ? o.col.map((c) => c * 0.6) : [0.55, 0.55, 0.55], L0, k, uv);
  }
}
// Calotte : anneaux [y, rx, rz, f, oz] du bas vers le haut, f étant la hauteur sur la bande de coiffure (le ruban
// est peint au bas de cette bande) ; fermée au sommet.
function calotte(m, kd, rings, o = {}) {
  tube(m, rings.map((q) => ringY(q[0] + (o.dy || 0), q[1], q[2], 0, (q[4] || 0) + (o.dz || 0))), 8, { kind: kd(1), uv: (i, t) => [uu(t), vHead(rings[i][3])], caps: 1 });
}

// ---------------------------------------------------------------- l'homme
const CHAPEAUX_HOMME = (m, dy, dz) => {
  const o = { dy, dz }, K = (cols) => (b) => piece(b, cols);
  // casquette de l'ouvrier et de l'artisan : fond plat débordant, visière
  calotte(m, K([0, 2]), [[1.684, 0.09, 0.1, 0.95, -0.004], [1.708, 0.094, 0.106, 0.64, -0.004], [1.738, 0.106, 0.122, 0.3, -0.002], [1.756, 0.074, 0.088, 0.08, -0.006]], o);
  bord(m, K([0, 2]), 1.696, [0.068, 0.094], [0.08, 0.168], { ...o, arc: 0.95, leve: -0.016, n: 4, f: 0.3 });
  // haut-de-forme du bourgeois
  calotte(m, K([1]), [[1.7, 0.086, 0.098, 0.95], [1.735, 0.086, 0.098, 0.64], [1.905, 0.093, 0.105, 0.06]], o);
  bord(m, K([1]), 1.702, [0.08, 0.092], [0.128, 0.146], { ...o, leve: 0.008 });
  // chapeau melon de l'employé
  calotte(m, K([3]), [[1.7, 0.086, 0.098, 0.95], [1.732, 0.086, 0.098, 0.64], [1.795, 0.078, 0.09, 0.3], [1.826, 0.048, 0.056, 0.06]], o);
  bord(m, K([3]), 1.702, [0.08, 0.092], [0.118, 0.134], { ...o, leve: 0.006 });
  // feutre mou du charretier, à large bord tombant
  calotte(m, K([4]), [[1.7, 0.086, 0.098, 0.95], [1.73, 0.085, 0.097, 0.64], [1.8, 0.072, 0.084, 0.3], [1.82, 0.04, 0.048, 0.06]], o);
  bord(m, K([4]), 1.704, [0.08, 0.092], [0.152, 0.168], { ...o, leve: -0.014 });
  // canotier
  calotte(m, K([5]), [[1.704, 0.086, 0.098, 0.95], [1.738, 0.086, 0.098, 0.64], [1.79, 0.088, 0.1, 0.06]], o);
  bord(m, K([5]), 1.706, [0.08, 0.092], [0.136, 0.152], o);
  // chapeau du prêtre : calotte basse, large bord rond
  calotte(m, K([6]), [[1.7, 0.086, 0.098, 0.9], [1.73, 0.086, 0.098, 0.5], [1.776, 0.076, 0.088, 0.3], [1.794, 0.04, 0.046, 0.06]], o);
  bord(m, K([6]), 1.702, [0.08, 0.092], [0.158, 0.168], { ...o, leve: 0.01 });
  // képi du fantassin : bandeau sombre, turban garance penché vers l'avant, visière de cuir
  calotte(m, K([7]), [[1.684, 0.088, 0.1, 0.95], [1.716, 0.088, 0.1, 0.64], [1.802, 0.078, 0.088, 0.06, 0.012]], o);
  bord(m, K([7]), 1.69, [0.066, 0.094], [0.076, 0.15], { ...o, arc: 0.95, leve: -0.014, n: 4, col: CUIR });
};
// Buste, bras, tête et chapeau d'un homme. o : dy/dz (assis sur un cheval, sur un siège), fixe (bras immobiles).
function busteHomme(m, o = {}) {
  const dy = o.dy || 0, dz = o.dz || 0, gf = (y) => vGarm(borne((1.44 - y) / 0.88, 0.012, 1));
  const tr = [[1.02, 0.168, 0.118], [1.27, 0.2, 0.13], [1.405, 0.2, 0.112], [1.455, 0.07, 0.066]];
  tube(m, tr.map((q) => ringY(q[0] + dy, q[1], q[2], 0, dz)), 10, { lim: [0, 0, 1], kind: 1, uv: (i, t) => [uu(t), gf(tr[i][0])] });
  for (const s of [-1, 1]) bras(m, s, { dy, dz, w: 1, gl: 0.88, amp: 0.7, fin: 0.042, fixe: o.fixe });
  tete(m, dy, dz, true);
  // faux col de qui porte cravate, et col romain
  tube(m, [ringY(1.44 + dy, 0.056, 0.058, 0, 0.006 + dz), ringY(1.492 + dy, 0.05, 0.053, 0, 0.008 + dz)], 6, { col: LINGE, kind: piece(0, [1, 3, 5, 6]) });
  CHAPEAUX_HOMME(m, dy, dz);
}
function homme() {
  const m = new Mesh3(), MARCHE = [0, 1, 2, 3, 4, 5, 7];      // sous la soutane du prêtre, les jambes ne se voient pas
  const lg = [[0.055, 0.064, 0.07], [0.1, 0.06, 0.066], [0.5, 0.068, 0.074], [0.92, 0.088, 0.096]];
  const sh = [[-0.075, 0.038, 0.036, 0.038], [0.035, 0.05, 0.046, 0.046], [0.165, 0.034, 0.02, 0.022]];      // bottine : z, demi-largeur, demi-hauteur, hauteur du centre
  for (const s of [-1, 1]) {
    tube(m, lg.map((q) => ringY(q[0], q[1], q[2], s * 0.094, 0)), 6, { lim: [s, 0.9, 1], kind: piece(1, MARCHE), uv: (i, t) => [((s > 0 ? 0.5 : 0) + 0.06 + 0.38 * t) * TW, vHose(Math.max(0.03, 1 - lg[i][0] / 0.92))] });
    tube(m, sh.map((q) => ({ c: [s * 0.094, q[3], q[0]], u: [q[1], 0, 0], v: [0, q[2], 0] })), 5, { col: SHOE, lim: [s, 0.9, 0], kind: piece(0, MARCHE), caps: 3 });
  }
  // basques : du bas vers la taille, peintes de la taille au bas de la tuile quelle que soit leur longueur
  const basque = (cols, sk) => { const y0 = sk[0][0]; sk.push([1.06, 0.158, 0.108]); tube(m, sk.map((q) => ringY(q[0], q[1], q[2])), 8, { lim: [0, 0, 1], kind: piece(1, cols), uv: (i, t) => [uu(t), vGarm(borne(TAILLE_H + ((1 - TAILLE_H) * (1.02 - sk[i][0])) / (1.02 - y0), 0.3, 0.995))], caps: 2, capCol: DARKC }); };
  basque([3, 4, 5], [[0.79, 0.19, 0.14], [0.9, 0.186, 0.136], [1.02, 0.168, 0.118]]);                                   // veston, veste de velours
  basque([0], [[0.63, 0.212, 0.16], [0.8, 0.2, 0.15], [0.99, 0.18, 0.132], [1.02, 0.169, 0.119]]);                                          // blouse
  basque([1, 7], [[0.53, 0.205, 0.166], [0.88, 0.19, 0.142], [1.02, 0.168, 0.118]]);                                   // redingote, capote
  basque([6], [[0.05, 0.245, 0.205], [0.45, 0.215, 0.178], [0.85, 0.19, 0.145], [1.02, 0.168, 0.118]]);                // soutane
  // l'artisan : le haut du pantalon, et le tablier qui descend au genou
  const bas = [[0.8, 0.165, 0.118], [0.9, 0.18, 0.13], [1.02, 0.166, 0.116], [1.06, 0.156, 0.106]];
  tube(m, bas.map((q) => ringY(q[0], q[1], q[2])), 8, { lim: [0, 0, 1], kind: piece(1, [2]), uv: () => [0.25 * TW, vHose(0.12)], caps: 2, capCol: DARKC });
  const tb = [[0.56, 0.2, 0.158], [0.8, 0.19, 0.146], [1.03, 0.172, 0.122]];
  tube(m, tb.map((q) => ringY(q[0], q[1], q[2])), 6, { a0: -1.2, a1: 1.2, lim: [0, 0, 1], kind: piece(1, [2]), uv: (i, t) => [uu(0.5 + (-1.2 + 2.4 * t) / (2 * Math.PI)), vGarm(Math.min(0.995, TAILLE_H + ((1 - TAILLE_H) * (1.02 - tb[i][0])) / 0.46))] });
  busteHomme(m);
  // canne d'un bourgeois sur deux, au bout du bras droit (x négatifs) ; fusil du fantassin, à la bretelle
  m.box(-0.284, 0.02, 0.84, 0.085, 0.007, 0.007, 0.009, 0.009, BOIS, [0.7, 1.4, 0], 0, piece(0, [1], 1));
  m.box(-0.284, 0.84, 0.872, 0.085, 0.014, 0.014, 0.012, 0.012, ACIER, [0.7, 1.4, 0], 1, piece(0, [1], 1));
  m.box(-0.17, 0.78, 1.36, -0.14, 0.016, 0.03, 0.014, 0.018, NOYER, L0, 2, piece(0, [7]));
  m.box(-0.17, 1.36, 1.98, -0.14, 0.011, 0.012, 0.008, 0.008, CUIR, L0, 1, piece(0, [7]));
  return m.geometry();
}

// ---------------------------------------------------------------- la femme
// Étoffe qui pend (voile) : nappe entre des anneaux [y, rx, rz, oz], sur l'arc a0…a1, visible des deux côtés.
function nappe(m, rings, a0, a1, seg, kind, uv) {
  const P = (q, t) => [q[1] * Math.sin(t), q[0], (q[3] || 0) + q[2] * Math.cos(t)];
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < seg; j++) {
    const t0 = a0 + ((a1 - a0) * j) / seg, t1 = a0 + ((a1 - a0) * (j + 1)) / seg, tm = (t0 + t1) / 2, dehors = [Math.sin(tm), 0.2, Math.cos(tm)];
    const q = [P(rings[i], t0), P(rings[i], t1), P(rings[i + 1], t1), P(rings[i + 1], t0)];
    face(m, q, dehors, W, L0, kind, uv); face(m, q.map((p) => [p[0] - dehors[0] * 0.004, p[1], p[2] - dehors[2] * 0.004]), dehors.map((c) => -c), [0.6, 0.6, 0.6], L0, kind, uv);
  }
}
const CHAPEAUX_FEMME = (m) => {
  const K = (cols) => (b) => piece(b, cols), COIFFEES = [0, 1, 2, 3, 4, 6, 7];      // toutes, sauf la sœur sous sa cornette
  // chevelure relevée (ou bonnet, de la couleur de la coiffe) : une coque sur la nuque et les tempes, le dessus, le chignon
  const cq = [[1.5, 0.066, 0.082, -0.004], [1.58, 0.09, 0.104, -0.008], [1.66, 0.096, 0.112, -0.01], [1.71, 0.092, 0.108, -0.012]];
  tube(m, cq.map((q) => ringY(q[0], q[1], q[2], 0, q[3])), 8, { a0: 1.15, a1: 2 * Math.PI - 1.15, kind: piece(2, COIFFEES), uv: () => CHEVEU });
  const ds = [[1.71, 0.092, 0.108, -0.012], [1.752, 0.078, 0.092, -0.014], [1.782, 0.04, 0.05, -0.018]];
  tube(m, ds.map((q) => ringY(q[0], q[1], q[2], 0, q[3])), 8, { kind: piece(2, COIFFEES), uv: () => CHEVEU, caps: 1 });
  const ch = [[1.7, 0.026, 0.024], [1.735, 0.05, 0.046], [1.785, 0.052, 0.048], [1.818, 0.026, 0.024]];
  tube(m, ch.map((q) => ringY(q[0], q[1], q[2], 0, -0.082)), 6, { kind: piece(2, [0, 1, 6]), uv: () => CHEVEU, caps: 3 });
  // petit chapeau de la bourgeoise, posé sur le haut de la coiffure
  calotte(m, K([2]), [[1.752, 0.066, 0.076, 0.95, 0.004], [1.782, 0.066, 0.076, 0.64, 0.004], [1.846, 0.054, 0.064, 0.06, 0.004]]);
  bord(m, K([2]), 1.756, [0.06, 0.07], [0.106, 0.124], { oz: 0.004, leve: 0.012 });
  // chapeau à fleurs de l'élégante
  calotte(m, K([3]), [[1.75, 0.07, 0.08, 0.95], [1.78, 0.07, 0.08, 0.72], [1.836, 0.062, 0.072, 0.3], [1.85, 0.03, 0.036, 0.06]]);
  bord(m, K([3]), 1.754, [0.064, 0.074], [0.152, 0.168], { leve: -0.012, n: 10 });
  // deuil : toque et voile qui retombe dans le dos
  calotte(m, K([4]), [[1.75, 0.07, 0.08, 0.5, -0.006], [1.778, 0.07, 0.08, 0.3, -0.006], [1.82, 0.046, 0.054, 0.08, -0.006]]);
  nappe(m, [[1.2, 0.15, 0.09, -0.1], [1.46, 0.13, 0.1, -0.06], [1.66, 0.104, 0.118, -0.014], [1.775, 0.07, 0.084, -0.01]], 2.0, 2 * Math.PI - 2.0, 5, piece(1, [4]), [uu(0.5), vHead(0.3)]);
  // cornette de la sœur de charité : le fond, et deux grandes ailes de toile empesée
  for (const s of [-1, 1]) {
    const hf = [s * 0.02, 1.8, 0.0], av = [s * 0.075, 1.72, 0.13], pt = [s * 0.33, 1.83, 0.02], ar = [s * 0.07, 1.7, -0.13], k = piece(0, [5]), dessous = LINGE.map((c) => c * 0.72);
    face(m, [hf, av, pt], [0, 1, 0], LINGE, L0, k); face(m, [hf, pt, ar], [0, 1, 0], LINGE, L0, k);
    face(m, [hf, av, pt].map((p) => [p[0], p[1] - 0.006, p[2]]), [0, -1, 0], dessous, L0, k); face(m, [hf, pt, ar].map((p) => [p[0], p[1] - 0.006, p[2]]), [0, -1, 0], dessous, L0, k);
  }
  const fd = [[1.5, 0.07, 0.084, -0.004], [1.6, 0.094, 0.106, -0.008], [1.71, 0.094, 0.108, -0.01], [1.78, 0.06, 0.07, -0.012], [1.805, 0.02, 0.024, -0.012]];
  tube(m, fd.map((q) => ringY(q[0], q[1], q[2], 0, q[3])), 8, { a0: 1.15, a1: 2 * Math.PI - 1.15, col: LINGE, kind: piece(0, [5]) });
  tube(m, fd.slice(2).map((q) => ringY(q[0], q[1], q[2], 0, q[3])), 8, { col: LINGE, kind: piece(0, [5]), caps: 1 });
  // canotier du tailleur
  calotte(m, K([7]), [[1.752, 0.074, 0.084, 0.95], [1.782, 0.074, 0.084, 0.64], [1.826, 0.076, 0.086, 0.06]]);
  bord(m, K([7]), 1.756, [0.068, 0.078], [0.134, 0.15]);
};
function femme() {
  const m = new Mesh3(), GL = 1.41, gf = (y) => vGarm(borne((1.44 - y) / GL, 0.012, 0.995));
  const jupe = (cols, sk) => tube(m, sk.map((q) => ringY(q[0], q[1], q[2], 0, q[3])), 10, { lim: [0.1, 1.0, 1], kind: piece(1, cols), uv: (i, t) => [uu(t), gf(sk[i][0])] });
  jupe([0, 1, 5, 6], [[0.04, 0.285, 0.265, -0.01], [0.5, 0.238, 0.215, -0.01], [0.9, 0.18, 0.148, -0.008], [1.05, 0.13, 0.102, 0], [1.09, 0.126, 0.098, 0]]);             // jupe ronde
  jupe([2, 3, 4, 7], [[0.02, 0.3, 0.3, -0.05], [0.45, 0.25, 0.255, -0.06], [0.82, 0.2, 0.2, -0.075], [0.95, 0.172, 0.162, -0.055], [1.05, 0.13, 0.102, 0], [1.09, 0.126, 0.098, 0]]);         // jupe à tournure
  const tr = [[1.045, 0.132, 0.104, 0], [1.16, 0.15, 0.118, 0.006], [1.28, 0.168, 0.134, 0.012], [1.4, 0.172, 0.1, 0], [1.455, 0.062, 0.06, 0]];
  tube(m, tr.map((q) => ringY(q[0], q[1], q[2], 0, q[3])), 10, { lim: [0, 0, 1], kind: 1, uv: (i, t) => [uu(t), gf(tr[i][0])] });
  // le bras droit (x négatifs) pend, sauf quand il tient l'ombrelle
  const B = { w: 0.86, gl: GL, amp: 0.35, fin: 0.04 };
  bras(m, 1, B); bras(m, -1, { ...B, cols: [0, 1, 2, 4, 5, 6, 7] }); bras(m, -1, { ...B, cols: [3], cond: 4 });
  tete(m);
  CHAPEAUX_FEMME(m);
  // ombrelle de l'élégante, une fois sur deux et de jour : le bras plié la tient, la toile est de l'étoffe de la robe
  const O = piece(0, [3], 3), ep = [-0.2, 1.4, 0], cd = [-0.236, 1.14, 0.02], mn = [-0.2, 1.3, 0.2], som = [-0.12, 2.14, -0.04];
  membre(m, [[-0.196, 1.43, 0], ep, cd], [0.03, 0.052, 0.043], 6, { lim: [0, 0, 1], kind: piece(1, [3], 3), uv: (i, t) => [(0.015 + t * 0.09) * TW, gf(1.44 - i * 0.07)] });
  membre(m, [cd, mn], [0.043, 0.034], 6, { lim: [0, 0, 1], kind: piece(1, [3], 3), uv: (i, t) => [(0.015 + t * 0.09) * TW, gf(1.3 - i * 0.1)], caps: 3, capCol: OMBRE });
  membre(m, [mn, [-0.196, 1.35, 0.21]], [0.034, 0.024], 5, { col: SKIN, kind: O, caps: 1 });
  membre(m, [[-0.206, 1.2, 0.226], som], [0.007, 0.006], 4, { col: BOIS, kind: O });
  for (let j = 0; j < 8; j++) {
    const R = 0.43, P = (a) => { const x = Math.sin(a) * R, z = Math.cos(a) * R; return [som[0] + x, som[1] - 0.15 - z * 0.1, som[2] + z * 0.97]; };      // toile penchée vers l'arrière
    const a = P((j / 8) * 6.2832), b = P(((j + 1) / 8) * 6.2832), g = j % 2 ? 0.88 : 1;
    face(m, [som, a, b], [0, 1, 0], [g, g, g], [0, 0, 1], O); face(m, [som, a, b].map((p) => [p[0], p[1] - 0.008, p[2]]), [0, -1, 0], [0.56, 0.56, 0.56], [0, 0, 1], O);
  }
  // panier d'osier d'une marchande ou d'une bonne sur deux, au bras gauche, sous un linge
  const PA = piece(0, [1, 6], 1), lim = [-0.35, 1.4, 0], an = PAILLE.map((c) => c * 0.72);
  tube(m, [[0.72, 0.07, 0.1], [0.8, 0.086, 0.128], [0.86, 0.09, 0.134]].map((q) => ringY(q[0], q[1], q[2], 0.262, 0.07)), 8, { col: PAILLE, lim, kind: PA, caps: 2 });
  tube(m, [[0.86, 0.09, 0.134], [0.885, 0.06, 0.09]].map((q) => ringY(q[0], q[1], q[2], 0.262, 0.07)), 8, { col: LINGE, lim, kind: PA, caps: 1 });
  for (const z of [-0.012, 0.012]) { m.box(0.262, 0.86, 0.95, 0.07 + z * 8, 0.008, 0.008, 0.008, 0.008, an, lim, 0, PA); }
  m.box(0.262, 0.944, 0.958, 0.07, 0.009, 0.104, 0.009, 0.104, an, lim, 3, PA);
  return m.geometry();
}

// ---------------------------------------------------------------- à cheval et sur le siège
function cavalier() {
  const m = new Mesh3(); horseHi(m, 0);
  m.box(0, 1.47, 1.56, -0.05, 0.2, 0.3, 0.18, 0.26, C(80, 56, 38), L0, 1);                 // selle
  busteHomme(m, { dy: 0.52, dz: -0.05, fixe: true });
  for (const s of [-1, 1]) m.box(s * 0.27, 1.0, 1.58, 0.06, 0.06, 0.085, 0.085, 0.1, W, [0, 0, 1], 2, 0);
  return m.geometry();
}
function voiture() {
  const m = new Mesh3(); horseHi(m, 2.3); cartBody(m, 12);
  busteHomme(m, { dy: 0.36, dz: 0.62, fixe: true });
  return m.geometry();
}

// ---------------------------------------------------------------- silhouettes simples (vues de loin)
function hommeLoin() {
  const m = new Mesh3(), PANTALON = C(96, 92, 92), FEUTRE = C(44, 42, 46);
  for (const s of [-1, 1]) m.box(s * 0.09, 0, 0.9, 0, 0.066, 0.086, 0.08, 0.09, PANTALON, [s, 0.9, 0.2], 2);
  m.box(0, 0.72, 1.02, 0, 0.196, 0.146, 0.17, 0.118, W, [0, 0, 1], 2);
  m.box(0, 1.02, 1.44, 0, 0.17, 0.118, 0.212, 0.125, W, [0, 0, 1], 1);
  for (const s of [-1, 1]) { m.box(s * 0.262, 0.87, 1.43, 0, 0.045, 0.05, 0.056, 0.062, [0.9, 0.9, 0.9], [-s * 0.7, 1.4, 1], 0); m.box(s * 0.262, 0.78, 0.87, 0, 0.038, 0.044, 0.04, 0.046, SKIN, [-s * 0.7, 1.4, 0], 2); }
  m.box(0, 1.44, 1.72, 0.012, 0.075, 0.088, 0.082, 0.092, SKIN, L0, 0);
  m.box(0, 1.5, 1.7, -0.05, 0.08, 0.05, 0.085, 0.055, FEUTRE, L0, 0);                       // nuque
  m.box(0, 1.695, 1.72, 0.006, 0.128, 0.142, 0.128, 0.142, FEUTRE, L0, 3);                  // bord et calotte du chapeau
  m.box(0, 1.72, 1.83, 0, 0.088, 0.1, 0.082, 0.094, FEUTRE, L0, 1);
  return m.geometry();
}
function femmeLoin() {
  const m = new Mesh3(), COIFFE = C(70, 56, 48);
  m.box(0, 0.02, 1.04, -0.03, 0.28, 0.27, 0.14, 0.12, W, [0.1, 1.0, 1], 0);
  m.box(0, 0.74, 0.98, -0.12, 0.17, 0.12, 0.12, 0.08, W, [0.1, 1.0, 1], 1);                 // tournure
  m.box(0, 1.04, 1.44, 0, 0.135, 0.105, 0.178, 0.118, W, [0, 0, 1], 1);
  for (const s of [-1, 1]) { m.box(s * 0.226, 0.9, 1.43, 0, 0.044, 0.05, 0.05, 0.056, [0.92, 0.92, 0.92], [-s * 0.35, 1.4, 1], 0); m.box(s * 0.226, 0.82, 0.9, 0, 0.034, 0.04, 0.036, 0.042, SKIN, [-s * 0.35, 1.4, 0], 2); }
  m.box(0, 1.44, 1.7, 0.012, 0.072, 0.085, 0.08, 0.09, SKIN, L0, 0);
  m.box(0, 1.52, 1.74, -0.06, 0.082, 0.06, 0.08, 0.06, COIFFE, L0, 1);                      // chignon
  m.box(0, 1.7, 1.78, 0, 0.1, 0.11, 0.07, 0.08, COIFFE, L0, 1);                             // chapeau
  return m.geometry();
}

// Les maillages de l'époque, pour People (option figurines).
export const figurines = () => ({ pres: { man: homme(), robe: femme(), rider: cavalier(), cart: voiture() }, loin: { man: hommeLoin(), robe: femmeLoin() } });
