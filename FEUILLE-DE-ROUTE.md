# Paris à travers le temps — feuille de route des maquettes

Décidé le 21 novembre 2026 : après Lutèce, 1380, 1789 et 1889, trois nouvelles maquettes, **dans cet ordre** :
**Paris 1900**, puis **Paris 1937**, puis **Paris 1975**. Chacune reprend le moteur de Paris 1889 (`src/p1889/`, lui-même
bâti sur l'application de 1789), entre dans la frise des époques et dans la page d'accueil, et reçoit sa visite guidée,
son calque « Origine du bâti », ses tests et son image de partage.

**Arrêté le 24 novembre 2026** : le projet s'arrête aux **six maquettes** (Lutèce, 1380, 1789, 1889, 1900, 1937). Paris
1975 a été étudié puis abandonné (`ETUDE-1975.md`, gardé pour mémoire) ; le jeu en ligne (`CADRAGE-JEU.md`) n'a pas été
engagé. Ce qui reste ouvert ne dépend plus que de sources qu'on n'a pas pu lire d'ici (voir « Ce qui reste ouvert », en
fin de document) ; ce document dit comment reprendre si l'on y revient.

**Repris le 26 novembre 2026**, pour Paris 1937 seulement : les **automobiles**, demandées, et les points laissés
ouverts (porte de l'Alma, Halles, noms des rues, licences, plan officiel), puis, l'accès à Paris Musées accordé,
**l'Exposition recalée sur ses plans** (plan directeur de 1935, plan du Centre régional de 1937). C'est fait, et
fusionné dans `main` le 27 novembre 2026 (pull request n° 25) : le site en ligne le reçoit.

**Repris le 28 novembre 2026**, sur une remarque d'usage — « certaines périodes n'ont pas de piétons, il faut que ça
vive » : les six maquettes ont été contrôlées une à une, et les passants étendus à **toute la carte** là où ils
manquaient (1889, 1900, 1789, Lutèce). C'est fait, et fusionné dans `main` le jour même (pull request n° 26) : le site
en ligne le reçoit. Voir le point 6.

**Repris le 21 décembre 2026**, sur deux demandes : « fais vivre aussi la vue d'ensemble », et une question —
comment améliorer le graphisme des piétons, des véhicules et des animaux. La première est faite (point 7) et fusionnée
dans `main` le jour même (pull request n° 27) : le site en ligne la reçoit ; la seconde attend une décision (voir « Ce
qui reste ouvert », graphisme). Le demandeur a ensuite trouvé les points trop nombreux vus de loin, et a tranché sur
quatre planches de comparaison : **le quart dans les rues, la moitié sur les esplanades, des points plus fins**
(pull request n° 28, fusionnée dans `main` le 22 décembre 2026 : le site en ligne la reçoit).

**Repris le 22 décembre 2026**, sur la réponse du demandeur à la question du graphisme — « figurines soignées, 1889
d'abord, piétons, sans fichiers externes » : les passants de 1889 (et de 1900, qui partage leurs costumes) sont
refaits en **figurines propres à l'époque**, modelées par le code. C'est fait (point 8), et fusionné dans `main`
le jour même à la demande du demandeur (pull request n° 29) : le site en ligne le reçoit.

## Où on en est et la suite (22 décembre 2026)

**Le lot du 22 décembre, fusionné dans `main` le jour même (pull request n° 29)** — les figurines de 1889 :
- **le constat** : les six maquettes partageaient le corps des passants de 1380 (chaperon, cotte, chausses, souliers
  pointus) ; seul l'atlas peint changeait d'une époque à l'autre. Un Parisien de 1889 était un homme médiéval
  repeint : chapeau sans relief, pas de jupe en cloche, la même silhouette pour tous ;
- **le choix du demandeur** : des figurines soignées (pas du réalisme), 1889 d'abord, les piétons d'abord, aucun
  fichier 3D externe — tout reste dans le code, les pages restent autonomes ;
- **ce qui est fait** (`src/p1889/figurines.js`) : un corps propre à l'époque — épaules et bras arrondis, mains,
  jambes de pantalon et bottines, tête à calotte, chevelure, nuque ; pour les hommes, casquette, haut-de-forme,
  melon, feutre, canotier, chapeau de curé ou képi, et blouse, veston, redingote, capote, soutane ou tablier
  d'artisan ; pour les femmes, chignon, petit chapeau, chapeau à fleurs, toque et voile de deuil, cornette ou
  canotier, et jupe ronde ou jupe à tournure ; une fois sur deux, l'accessoire : canne du bourgeois, panier de la
  marchande et de la bonne, ombrelle de l'élégante (ouverte de jour ; la nuit, le bras retombe) ; le fantassin
  porte son fusil. Cavaliers et cochers ont le même buste et les mêmes chapeaux ; de loin, les silhouettes
  gardent le chapeau et la tournure. Les costumes peints sont retouchés (gilet en pointe, revers) ;
- **le mécanisme** (`src/people.js`, commun) : un seul maillage par silhouette porte toutes les pièces de costume
  d'une époque, et chaque passant ne montre que les siennes (voir « Pour reprendre le travail ») — la foule reste
  dessinée en quelques appels, quel que soit le nombre de costumes ;
- **Paris 1900** reçoit les mêmes figurines (même module) ; **1937, 1789, 1380 et Lutèce** gardent le corps commun,
  inchangé ;
- **le coût** : 1 443 triangles par homme et 1 435 par femme vus de près (554 et 454 avant). Vue rapprochée chargée
  (170 figurines détaillées) : 313 000 triangles de foule au lieu de 148 000, dans une image de 2,4 millions — 7 %
  de plus. Sur un téléphone, le détail s'arrête à 71 m au lieu de 95. Mesuré en rendu logiciel seulement : la
  fluidité sur un vrai téléphone reste à constater par le demandeur (si elle baisse, réduire `portee`) ;
- **la suite, à arbitrer par le demandeur** (ordre proposé, non confirmé — lui poser la question avant de
  commencer) : (1) les figurines de 1937 (tenues des années 1930 : même méthode, un fichier
  `src/p1937/figurines.js`) ; (2) les véhicules — attelages de 1889 et de 1900 (fiacre, omnibus, charrette), puis
  automobiles de 1937 ; (3) les animaux (chevaux d'abord : ils portent cavaliers et attelages) ; (4) les autres
  époques (1789, 1380, Lutèce). Autre ordre possible : finir 1889 (attelages, chevaux) avant de changer d'époque.
  Rien de cela n'est commencé.

**Le lot du 21 décembre, fusionné dans `main` le jour même (pull request n° 27)** — la vue d'ensemble vivante, dans
les six maquettes :
- **le constat** : à plus de 1 500 m, la foule articulée est retirée (un passant y ferait moins d'un point d'écran) ;
  toutes les maquettes s'ouvrent plus haut que cela, et la vitrine de l'accueil aussi : rien n'y bougeait, hors les
  trains et les bateaux de 1889 à 1937 ;
- **le fourmillement des rues** : des points qui vont et viennent le long de toutes les voies (d'abord 110 000 à
  Paris en 1889, 1900 et 1937, 48 000 en 1789, 11 000 en 1380, 2 200 à Lutèce ; après l'arbitrage du demandeur,
  pull request n° 28 : 26 000 dans les rues de 1889 à 1937 et 2 000 à 3 500 sur les esplanades, 6 000 et 12 000 en
  1789, 2 750 en 1380, 570 à Lutèce, en points d'un point et demi d'écran), en tous sens sur les places et les
  esplanades, moins nombreux la nuit ; en 1937, piétons sur les trottoirs, automobiles à droite, phares la nuit ;
- **les fumées** des toits (et des gares, des thermes), portées par le vent d'ouest ;
- **des bateaux** sur la Seine en 1789 et à Lutèce, qui n'en avaient pas ;
- tout est animé par le processeur graphique : aucun calcul par image ;
- le graphisme des passants, des véhicules et des animaux, laissé alors en question, est tranché depuis : voir le
  lot du 22 décembre, ci-dessus.


**Le lot du 28 novembre, fusionné dans `main` le jour même (pull request n° 26)** — les passants dans toutes les
maquettes :
- **le contrôle** : une grille de points sur toute la carte de chaque maquette, la vue rapprochée à chacun, et le compte
  des passants que la foule y pose. Paris 1380 et Paris 1937 étaient peuplés partout. En **1889** et en **1900**, neuf
  quartiers bâtis sur dix étaient vides : les passants n'existaient que dans le quartier de l'Exposition (2,6 km de
  côté). En **1789**, ils s'arrêtaient à un rectangle de 5 × 4,2 km : le Gros-Caillou, Chaillot, le Roule, le bout du
  faubourg Saint-Antoine étaient vides. À **Lutèce**, les voies au-delà de la ville aussi ;
- **le remède** : hors de la trame fine, la règle « on marche ici » est lue point par point, à la demande, par le
  module des passants — ce que Paris 1937 faisait seul. Chaque maquette donne sa règle : en 1889 et en 1900, la rue
  entière, les ponts de la Seine et, pour les piétons seuls, les jardins et les squares ; en 1789, l'espace public
  jusqu'au mur des Fermiers généraux et les chemins au bord des îlots au-delà ; à Lutèce, les voies qui mènent à la
  ville ; en 1937, les jardins et les trottoirs des ponts s'ajoutent aux trottoirs ;
- **la mesure** : là où les rues sont rares (faubourgs, campagne), la foule suit la surface des voies au lieu de s'y
  entasser, et un chemin ne porte que quelques voyageurs ;
- rien ne reste à faire sur ce lot ; ce qui pourrait le prolonger est dans « Ce qui reste ouvert » (toutes).

**Le lot du 26 novembre, fusionné dans `main` le 27 (pull request n° 25)** — Paris 1937 :
- **la circulation** : conduites intérieures, taxis rouge et noir, camionnettes, camions bâchés, autobus vert et crème
  à plate-forme et dernières voitures à cheval roulent à droite sur 860 km de rues, autour du point de vue ; sens
  uniques dans les rues étroites, une à trois files ailleurs, stationnement le long des trottoirs, priorité aux
  carrefours et aux piétons, phares jaunes la nuit, passages cloutés ;
- **les passants** tiennent les trottoirs et traversent aux carrefours, **dans toute la ville** (ils n'existaient
  qu'autour de l'Exposition) ;
- **la porte monumentale de la place de l'Alma**, modelée d'après ses plans publiés ; la passerelle de l'Alma à sa
  place publiée ;
- **les noms des rues** de 1937 (avenue George-V, avenue du Président-Wilson…), les Halles (dix pavillons, deux en
  chantier), les licences, le plan officiel de Peltier (qui n'est pas à l'échelle) : voir le point 3 bis ;
- **l'Exposition recalée sur ses plans** : le Champ-de-Mars n'est occupé que jusqu'à l'avenue Joseph-Bouvard, où se
  tient le palais de la Lumière (il était 420 m trop loin, devant l'École militaire) ; ailes et galeries du parterre,
  bandes bâties du quai d'Orsay, Centre des métiers, île aux Cygnes d'un pont à l'autre, palais de l'Esplanade d'après
  le plan directeur d'août 1935 ; les vingt-cinq pavillons du Centre régional d'après son plan du 14 avril 1937 : voir
  le point 3 ter.

**En ligne** : six maquettes — Lutèce, 1380, 1789, 1889, 1900, **1937** — et l'**écran d'accueil** : sans adresse, le site
montre les six époques en cartes au-dessus d'une maquette « en vitrine » qui tourne lentement ; le nom du site, en tête
de chaque maquette, y ramène. Paris 1937 montre la ville de l'été 1937 (rues et îlots de 1900 corrigés, enceinte
démolie et ceinture des HBM, Chaillot, Champ-de-Mars en jardin, tour en jaune brun, Sacré-Cœur et son campanile, gare
de l'Est doublée), le Paris disparu depuis, relevé sur la photographie aérienne de 1949, la « zone » et ses baraques, des
passants en tenues des années 1930, et **son Exposition** (une centaine de pavillons, de l'île aux Cygnes à l'Esplanade
des Invalides, et la passerelle de l'Alma). Paris 1900 montre la ville à la date, la tour repeinte, le Champ-de-Mars de 1900, la
Grande Roue, le Grand et le Petit Palais, le pont Alexandre-III, la rue des Nations, la porte monumentale de Binet, les
jardins du Cours-la-Reine, la rive droite et la rue de Paris, le Vieux Paris, le palais des Armées et la passerelle
Debilly, l'Esplanade des Invalides, les colonies du Trocadéro, le palais de l'Optique, le Globe céleste, le trottoir
roulant et les entrées du métro. Un curseur montre le montage de l'Exposition, du 1er janvier 1897 au 19 juillet 1900.
Le déploiement Docker (`Dockerfile`, `DEPLOIEMENT.md`) sert les six maquettes, `1937.html` compris (il manquait
jusqu'au 24 novembre). Dans les six maquettes, les passants vont sur toute la carte, autour du point de vue, et la vue
d'ensemble vit : fourmillement des rues, fumées, bateaux. Tout cela est fusionné dans `main` (pull requests n° 24, le
24 novembre 2026, n° 25, le 27 novembre, n° 26, le 28 novembre, n° 27, le 21 décembre, et n° 28, le 22 décembre) et
en ligne : rien n'attend plus sur une branche.

**Ce qui a été fait, maquette par maquette, et ce qui reste ouvert**
1. **Paris 1900, finitions** — *faites le 22 novembre*, sauf la dernière :
   - la porte monumentale de Binet et sa « Parisienne », les jardins du Cours-la-Reine, la rive droite refaite dans
     l'ordre de Picard (serres à leurs cotes, palais de la Danse, phare, Congrès de 100 m), la rue de Paris (quinze
     établissements et le palais de la Danse), le Globe céleste et le palais de l'Optique ;
   - les entrées de Guimard de la ligne 1 : une par station, au carrefour qui la nomme, d'après les rues de la base ;
   - **reste** : les cotes d'élévation de la rue des Nations, une évocation, à affiner pavillon par pavillon si l'on
     trouve les plans (Picard, Revue technique, cartes postales).
   - *Ce que les sources ont corrigé* : entre la Concorde et le pont des Invalides, il n'y avait pas de pavillons mais
     des jardins « parsemés de serres » (Picard, t. I, p. 271-272) ; les serres et le palais de la Ville de Paris
     étaient bien en aval du pont des Invalides. À l'été 1900, les entrées du métro n'avaient que leurs balustrades :
     candélabres, cartouches « Métropolitain » et édicules sont de la fin de 1900 à 1902, et les pavillons de la Bastille
     et de l'Étoile étaient en chantier (article « Entrée de métro Guimard », d'après Descouturelle, Mignard et
     Rodriguez, 2012) ; ils ne sont pas figurés.
   - *Ouvert* : la position de chaque accès du métro en 1900 ; la hauteur réelle de la Parisienne (9 m d'après Picard,
     6 m ailleurs) ; le diamètre du Globe (plus de 40 m chez Picard, 46 m chez Hachette ; 45 m retenus). Les huit
     stations ouvertes le 19 juillet sont Porte de Vincennes, Nation, Gare de Lyon, Bastille, Hôtel de Ville,
     Palais-Royal, Champs-Élysées et Porte Maillot (note de l'article « Ligne 1 du métro de Paris » de Wikipédia ; la date
     est confirmée par Picard, t. VI, p. 215) ; les dix autres ouvrent du 6 août au 1er septembre.
2. **Paris 1900, curseur du montage de l'Exposition** — *fait le 23 novembre*, du 1er janvier 1897 au 19 juillet 1900 :
   - chaque ouvrage qui change est bâti à part (`src/p1900/montage.js`, `ouvrage()`), dans ses maillages, ses matières
     clonées de celles de la ville et coupées à la cote de montage ; ses emprises, les tabliers des ponts et les
     étiquettes suivent la date ;
   - démolis : le palais de l'Industrie (corps du 5 février au 15 octobre 1897, porche et pavillon nord-ouest jusqu'à la
     fin de 1899), les Beaux-Arts, les Arts libéraux, le Dôme central et la galerie de trente mètres de 1889, la gare du
     Champ-de-Mars, l'embarcadère de Lyon ;
   - montés : le Grand et le Petit Palais et les gares neuves (leurs bâtiments, marqués par l'extraction dans
     `data.bati.hist`, sont écartés de la ville et bâtis à part), le pont Alexandre-III (sorti des ponts de la ville,
     son tablier n'est praticable qu'achevé) et ses pylônes, les palais du Champ-de-Mars, la Grande Roue, la rue des
     Nations, la rive droite, l'Esplanade, les colonies, la porte, le Globe, l'Optique, le trottoir roulant, le métro ;
   - la tour, brun-rouge jusqu'au printemps 1899 (teinte de convention).
   - *Ce que les sources ont corrigé* : Picard (t. I, p. 321-325) ne range parmi les démolitions de 1897-1898 que les
     Beaux-Arts, les Arts libéraux, le Dôme central et ses pavillons, la galerie de trente mètres : les galeries des
     Industries diverses de 1889 n'y sont pas, elles ne sont pas montrées. Le palais de l'Industrie n'est pas tombé d'un
     bloc : son porche et un pavillon ont servi jusqu'à la fin de 1899. La gare de Lyon n'est inaugurée que le 6 avril
     1901, bien qu'en service pour l'Exposition.
   - *Ouvert* : les dates de la rue des Nations, des colonies, du Globe, de l'Optique, du Vieux Paris, de l'embarcadère
     de Lyon et du début de la gare des Invalides sont des conventions ; à chercher dans les t. IV et V de Picard et dans
     le guide Hachette. Quelques jours d'adjudication sont mal lus par l'OCR (Dôme central, Arts libéraux, Beaux-Arts) :
     à vérifier sur les scans. Le reste de la ville est celui de l'été 1900 ; le sol du Champ-de-Mars aussi, et la
     trame des passants, calculée une fois pour toutes à la date du 19 juillet 1900.
3. **Paris 1937** : étude des données et première extraction *faites le 23 novembre* (`ETUDE-1937.md`), disparus et
   page en ligne *faits le 24 novembre* :
   - *décidé* : la base « Paris 1900 » corrigée de ce qui a changé de 1901 à 1937, d'après la date du bâti de l'APUR ;
     la ville à l'été 1937, Exposition ouverte (25 mai - 25 novembre), sans curseur de chantier ;
   - *fait* : `data/paris1937.json` (`python3 tools/extract_1889.py 1937`) — 77 km de voies ouvertes de 1901 à 1937,
     414 tronçons de 1900 sous leur nom de 1937 (avenue Foch, rue de Liège, avenue Victor-Emmanuel-III…), l'enceinte
     remplacée par les HBM, la Cité universitaire et la zone, le plateau Beaubourg dégagé, le Champ-de-Mars en jardin
     loti sur ses bords ; 110 867 bâtiments, dont 84 794 réels ;
   - *fait (a)* : les grands ensembles disparus, relevés sur la photographie de 1949 (`tools/releve1949.py`, planche
     redressée dans le repère de la maquette sous une grille cotée) : Halle aux vins, entrepôts de Bercy, abattoirs de
     la Villette et de Vaugirard, marché aux bestiaux, usines Citroën de Javel, gare des Gobelins — des halles basses
     de statut « disparu » le long des rues intérieures de leurs îlots (`tools/disparus_1937.py`, 709 bâtiments) — ; les
     gazomètres de La Villette, la Petite Roquette, le Vélodrome d'Hiver, modelés à part (`src/p1937/disparus.js`) ; les
     Halles, la gare Montparnasse de 1852 et la gare de la Bastille, des modules communs. Les **zones refaites** depuis
     (676 îlots dont l'emprise actuelle est surtout postérieure à 1937 : Italie, Flandre, Belleville…) reçoivent des
     maisons évoquées serrées, sur deux rangs (rue et cour), comme sur la photographie ;
   - *fait (b)* : la page `dist/1937.html` par surcouche (`src/p1937/`, qui reprend aussi `src/p1900/palais.js` :
     `reprend` dans `tools/build.mjs`), frise de toutes les pages, accueil, visite (16 étapes), calque (« disparu » =
     relevé sur la photographie de 1949), test `tools/test1937.mjs` (43 vérifications), image de partage, vignette,
     adresse courte `1937.html`, intégration continue ;
   - *Ce que la photographie a corrigé* : elle montre **dix** pavillons aux Halles en 1949 (quatre à l'ouest, six à
     l'est), là où les sources disent les deux derniers achevés en 1936 près de la Bourse de commerce : ce sont les dix
     de la photographie qui sont figurés, comme en 1889 et en 1900 ; la contradiction reste à lever (plans de 1900 et
     de 1937), et les maquettes de 1889 et de 1900 montrent peut-être deux pavillons de trop ;
   - *fait (c), 24 novembre* : l'Exposition de 1937 (`src/p1937/expo37.js`), une centaine de pavillons — au
     Trocadéro, l'URSS (Iofan, 160 × 21 m, statue posée à 33 m) et l'Allemagne (Speer, tour et aigle à 54 m) face à
     face au-dessus des rampes de l'avenue de Tokio, de part et d'autre de la place de Varsovie ; le pavillon pontifical
     (campanile de 75 m), l'Espagne (Sert et Lacasa), la Pologne et vingt autres sections étrangères dans les jardins,
     le Portugal au bord du quai ; le bassin de la fontaine de Varsovie peint au sol ; sur le quai d'Orsay, de l'ouest
     à l'est, États-Unis, Tchécoslovaquie, Suède, Grande-Bretagne, Belgique, Suisse, Italie (tour carrée) et des
     pavillons français jusqu'à l'Alma ; le Centre des métiers (site du musée du quai Branly) ; sur la rive droite,
     l'Hygiène (Mallet-Stevens), le Yachting (100 × 20 m sur poteaux), les concessions scientifiques de l'Alma aux
     Invalides, la porte d'honneur et son mât de 100 m au débouché du pont Alexandre-III ; au Champ-de-Mars, deux files
     de pavillons le long du parterre, la Publicité (plan incliné de 28 m), le palais de la Lumière et son mur courbe ;
     le Centre régional (25 provinces) entre la tour et le pont de Passy ; le Centre des colonies sur l'île aux
     Cygnes ; sur l'Esplanade, le palais de l'Air (166 × 36 m), les Chemins de fer, la Navigation, le planétarium et le
     parc d'attractions. Fiches, visite (20 étapes), test (deux vérifications de plus) ;
   - *Comment* : le plan général (vue cavalière de Martzloff et Gréber, Wikimedia Commons, « Plan général de
     l'Exposition universelle de 1937 », avec la légende numérotée de son encart) ne se cale pas sur la maquette
     (deux feuilles décalées à la pliure, perspective libre : 20 à 65 m d'écart sur une homographie) ; les pavillons
     sont posés à la main, dans l'ordre et les proportions du plan, dans le repère de l'axe Trocadéro–École militaire
     (`AXE`, `expoXZ`) et le long des berges relevées dans les données de la Seine (`RIVE_G`, `RIVE_D`, `ILE`). Les
     cotes publiées viennent de *L'Architecture d'aujourd'hui*, août 1937 (numéro de l'Exposition, scan d'archive.org
     servi par usmodernist.org) ; le bâti évoqué qui tombait sur les terrains de l'Exposition est écarté (`V.ecartes`),
     le bâti réel reste ;
   - *fait (d), 24 novembre — finitions de clôture* :
     - les **passants de 1937** (`src/p1937/figures.js`, qui remplace `src/p1889/figures.js` à l'assemblage) : bleu de
       travail, complets et feutres, imperméables, canotiers ; robes imprimées, robes de ville à col blanc, manteaux et
       cloches, jupes plissées et bérets ; soldat en capote kaki pour les gardes ; un quart seulement des cavaliers et
       des voitures à cheval de 1889 (`ATTELAGES`, option `attelages` de `src/people.js`, 1 par défaut : les autres
       pages sont inchangées) ; les automobiles ne sont pas figurées ;
     - la **zone** : 3 898 baraques évoquées (`tools/extract_1889.py`, sous `AN >= 1937`) dans les îlots non bâtis du
       glacis et de la zone, hors de l'emprise de l'enceinte, là seulement où la photographie de 1949 est « texturée »
       (écart type local de la luminance sur 15 m au-dessus de 35 ; les stades et les terrains vagues, unis, restent
       vides) ; pas le long du bois de Boulogne ni dans les îlots de plus de 6 ha ;
     - les **abords du Vélodrome d'Hiver** : sept garages et ateliers relevés sur la photographie de 1949
       (`tools/disparus_1937.py`, `EMPRISES`) dans l'îlot que la base de 1900 disait non bâti ;
     - les **petits pavillons** de l'Exposition : le Centre régional par familles de styles (`STYLES`, `STYLE_DE` :
       toits bas et clocheton du Midi, chalets à grands débords, colombages et combles raides, granit et souches,
       brique, combles à croupes, tuiles vernissées) ; aux colonies, varangues des Antilles, de la Réunion et de
       Madagascar, second toit de l'Indochine, cases rondes de l'AEF ; l'île aux Cygnes ajoutée aux terrains de
       l'Exposition (`TERRAINS`), ce qui efface 22 maisons évoquées qui s'y dressaient ;
     - la **passerelle de l'Alma** (`passerelleAlma`, `ALMA`) : cotes de *L'Architecture d'aujourd'hui*, août 1937,
       p. 56-57 (« LAH-1937-08 » sur usmodernist.org) — trois travées de 38,10, 46,40 et 40 m, 133,26 m, poutre-caisson
       Vierendeel de 6 × 6,80 m à boutiques, encorbellements de 6 m (amont, en haut) et 6,25 m (aval, au pied) ; sa
       place en aval du pont est **déduite** (septembre 1937, p. 35 : elle menait à la moitié ouest de l'Exposition ;
       Duchêne en photographie le chantier depuis la rue Gaston-de-Saint-Paul) ;
     - le texte « Sources » de la page (le paragraphe « Pas encore modelé » annonçait encore l'Exposition) ; le test
       (`tools/test1937.mjs`, 46 vérifications) ; le README ; le déploiement Docker ;
   - *Ouvert le 24 novembre, traité le 26* : voir le point 3 bis.
3 bis. **Paris 1937, la circulation et les points ouverts** — *fait le 26 novembre* (pull request n° 25) :
   - *la circulation* (`src/p1937/circulation.js`, `src/p1937/autos.js`) : les 18 600 tronçons de voie deviennent un
     graphe ; l'axe de chaque rue est ramené au milieu de la chaussée que le sol dessine (carte de distance de la
     voirie), qui donne aussi sa largeur. Sens unique sous 4,7 m de chaussée, une à trois files par sens au-delà ;
     passages, impasses, ports, allées, terrains de l'Exposition et voies sans issue restent aux piétons : 12 350
     tronçons roulables, 860 km, 4 700 carrefours. Six modèles (berline, taxi, camionnette, camion, autobus, voiture à
     cheval), environ 11 véhicules par kilomètre de file en plein jour, moins la nuit ; chacun garde ses distances,
     ralentit selon le rayon du virage, attend son tour au carrefour (une rue à la fois, les deux sens d'une même rue
     ensemble) et cède le passage aux piétons engagés. Stationnement d'un côté (chaussée de 7 m et plus) ou des deux
     (9 m et plus). La nuit, phares et faisceaux jaunes. Coût : moins d'une milliseconde par image ; 0,9 s au
     chargement pour bâtir le réseau ;
   - *les trottoirs* : la carte des demi-largeurs de voie est repeinte rue par rue à partir du réseau (celle du moteur
     reporte la plus grande largeur du voisinage : près d'une avenue, les trottoirs des petites rues gonflaient) ; le
     sol, les arbres d'alignement, les voitures et les passants lisent la même bordure. La trame des passants passe à
     1 m (1,5 m sur téléphone) ; hors du quartier de l'Exposition, où il n'y avait personne, la même règle est lue
     directement dans la carte de voirie (`etendrePassants`), par dalles de 64 m gardées en mémoire ;
   - *le moteur partagé* n'a reçu qu'un point d'accroche (`src/p1889/circulation.js`, vide en 1889 et en 1900) ; les
     attelages de 1937 ne sont plus des passants (`ATTELAGES = 0`) ;
   - *la porte monumentale de l'Alma* (`porteAlma`, `src/p1937/expo37.js`) : M. et L. Solotareff et H. Bard,
     *L'Architecture d'aujourd'hui*, septembre 1937, p. 35-38 (coupe, plan des fondations, plan d'ensemble) — deux
     pylônes de bois de 50 m, plate-forme à 6 m sur le terre-plein central, escalier d'honneur, deux passerelles
     droites de 44 m vers les angles de l'avenue George-V, grand arc de 65 m parallèle à la Seine, passerelle à gradins
     et passerelles courbes. Publié : hauteurs, portées, largeurs, 29,20 m de l'arc aux pylônes ; relevé sur les plans :
     section et entraxe des pylônes ; évoqué : la teinte du bois. La **passerelle de l'Alma** prend ses travées
     publiées (42,75, 46,40 et 40 m) et sa place n'est plus déduite : « palées à 15 m environ en aval des piles du
     pont » (août 1937, p. 59) ;
   - *les Halles* : la contradiction est levée. Dix pavillons de 1854 à 1874 ; les pavillons 1 et 2, du côté de la
     Bourse de commerce, sont mis en chantier en 1935 (« construit en 1935-1936 » pour les Archives de Paris, « entre
     1935 et 1948 » ailleurs) et *L'Architecture d'aujourd'hui* (n° 3-4 de 1940) les dit encore en construction : dix
     pavillons en service en 1937, comme en 1889 et en 1900 — les trois maquettes sont justes. Sur la photographie de
     1949, leur emplacement ne montre aucun comble comparable à ceux de Baltard. Le chantier n'est pas figuré ;
   - *les noms des rues* (`tools/ville_1937.py`, classe `Noms`) : le nom d'aujourd'hui que la base de 1900 donne à
     chaque voie départage les homonymes de la nomenclature et arrête la chaîne des dénominations à temps ; un tronçon
     isolé suit ses voisins de même nom de 1900. 472 tronçons renommés au lieu de 414 : avenue George-V et avenue du
     Président-Wilson (1918), rue Gutenberg (1904), rue Jean-Ferrandi (1935)… et deux erreurs d'homonymes corrigées (rue
     de La Rochefoucauld, rue Puteaux). Seuls `rues.noms` et `rues.i` changent dans `data/paris1937.json` ;
   - *le plan officiel de G. Peltier* (3 mars 1937) a été lu sur Wikimedia Commons (1 920 px ; les tailles
     supérieures sont refusées à cet environnement) : ce n'est **pas** un plan à l'échelle mais une vue à vol
     d'oiseau, où la Seine est dessinée une fois et demie trop large (pont d'Iéna : 90 px pour 158 m, quand l'axe
     Trocadéro – École militaire donne 2,6 m par pixel). Il ne permet pas de recaler les pavillons ; il confirme leur
     ordre ;
   - *les licences* : la photographie de 1949 (IGN, Géoplateforme) relève de la Licence Ouverte 2.0 ; rien n'est tiré
     des images de la BHdV, qui ne sont pas sous licence ouverte (`ETUDE-1937.md`, « Points ouverts ») ;
   - *les hauteurs* des disparus : aucune cote publiée n'a été trouvée pour les gazomètres (les ombres de la
     photographie, lues sans étalonnage sûr, donnent de 25 à 55 m pour le plus grand : la convention est gardée) ; le
     mur de la Petite Roquette est ramené à 4,5 m ;
   - *vérifié* : `node tools/test1937.mjs`, 55 vérifications (dont dix nouvelles : réseau, chaussées, véhicules,
     conduite à droite, stationnement, passants sur les trottoirs et hors de l'Exposition, phares, porte de l'Alma,
     noms des rues) ; `npm test` pour les autres maquettes ;
   - *reste ouvert* : voir « Ce qui reste ouvert », en fin de document.
3 ter. **Paris 1937, l'Exposition recalée sur ses plans** — *fait le 26 novembre* (pull request n° 25) :
   - *l'accès* : les hôtes `apicollections.parismusees.paris.fr` et `www.parismuseescollections.paris.fr` ont été
     ajoutés au réseau de l'environnement « DESIGN - Paris médiéval » (demandé et accordé le 26 novembre) ;
   - *le plan du musée Carnavalet* est le **plan directeur** de l'Exposition, à 0,0005 par mètre (1:2 000), signé du
     service d'architecture (Martzloff, Letrosne, Gréber, Crevel) et daté d'**août 1935** — deux ans avant l'ouverture.
     C'est un vrai plan : `tools/plan1935.py` le pose sur la maquette par une similitude (3 m d'écart médian sur les
     rues voisines, neuf cases sur dix sous 5,5 m ; une dizaine de mètres par endroits, la feuille pliée ayant joué). Il fixe les terrains et les
     grands partis, pas les pavillons étrangers, attribués en 1936 ;
   - *deux autres plans à l'échelle*, trouvés sur Wikimedia Commons (BnF, domaine public) : le plan des emplacements
     concédés (1935, 1:5 000), qui confirme les limites, et le **plan du Centre régional** (« Canalisations », 1:500,
     14 avril 1937), l'état réalisé, posé sur la maquette à 2-3 m près ;
   - *recalé* (`src/p1937/expo37.js`) : le **Champ-de-Mars** s'arrête à l'hémicycle de l'avenue Joseph-Bouvard
     (`CHAMP_FIN`), le palais de la Lumière y ferme la perspective (il était devant l'École militaire) ; les ailes de
     la diffusion artistique et technique du quai aux piles de la tour (`AILES`), les galeries du parterre à 29 m de
     l'axe (`GALERIES`, et la Publicité à l'ouest) au lieu de pavillons à 72 m, les petits pavillons sur deux rangs
     dans les jardins (`CHAMP`) ; les **bandes du quai d'Orsay** commencent à 50 et 70 m de l'axe du pont d'Iéna, les
     États-Unis au droit de l'avenue de Suffren (`QUAI`) ; le **Centre régional** tient son enclos et son quai, ses
     vingt-cinq emprises relevées lot par lot, avec le phare et le fronton de pelote basque (`REGIONAL`) ; le **Centre
     des métiers** suit le plan (enceinte de galeries, deux halles, un peigne) ; le **Centre des colonies** tient
     toute l'île aux Cygnes, de part et d'autre de l'allée, en laissant le viaduc et les ponts ; les **deux palais de
     l'Esplanade** se font face à 35 et 40 m de l'axe ; les concessions du Cours-la-Reine sur 470 m ; les **terrains**
     (`TERRAINS`, rectangles ou polygones : bâti évoqué effacé, pas de voitures) suivent ces limites, Champ-de-Mars
     compris. L'URSS et l'Allemagne étaient déjà sur les rangées que le plan réserve aux têtes du pont ;
   - *ce qui reste une évocation* : la place de chaque pavillon étranger (jardins du Trocadéro, quai, Champ-de-Mars,
     île) ; l'attribution des régions aux lots du Centre régional, hors la Bretagne et le Pays basque (le plan
     numérote les lots sans les nommer) ; les volumes ;
   - *textes* : fiches (Champ-de-Mars, palais de la Lumière, Publicité, Centre régional, Centre des métiers, Centre des
     colonies, Italie, palais de l'Air), panneau « Sources », étape de la visite, `ETUDE-1937.md` (§ 8), README ;
   - *vérifié* : `node tools/test1937.mjs`, 56 vérifications (une de plus : le recalage) ; les autres maquettes
     passent aussi (Paris 1380 : 117, 1789 : 56, Lutèce : 41, 1889 : 56, 1900 : 69) ; les sept suites de
     l'intégration continue, accueil compris, sont vertes sur la pull request n° 25 (commit 01d0fac) ; planches de
     contrôle (plan redressé sous les emprises de la page) et vues de la page.
4. **Paris 1975** — *abandonné le 24 novembre*, après l'étude des données (`ETUDE-1975.md`, gardée pour mémoire) :
   - *décidé* : la ville à l'**été 1975, sans curseur** de chantier ;
   - *ce que dit l'étude* : 76 % de l'emprise bâtie d'aujourd'hui est réelle en 1975 (61 % de 1937 ou d'avant, 15 % de
     1938 à 1975) ; la période « 1968-1975 » de l'APUR s'arrête à la date, il n'y a plus de bâti probable ; le bâti
     postérieur (20,5 %, 683 ha) tient pour 38 % dans des zones refaites d'un bloc, surtout des gares de marchandises,
     des entrepôts et des usines déjà dans la maquette de 1937 (Paris Rive Gauche, Bercy, la Chapelle, Batignolles,
     Reuilly, la Villette, Javel) ; 65 tours de 60 m et plus sont réelles, hauteurs comprises ; 44 km de voies ouvertes
     de 1938 à 1975, 64 km après ; 139 voies renommées depuis 1975 dont on connaît le nom d'alors ;
   - *sources d'images* : aucune photographie orthorectifiée de 1975 n'est servie ; la photographie de **1965** (IGN,
     « 1965-1980 » : Paris est de 1965) et la carte de **1979** (Édugéo) encadrent la date ; les clichés de 1974-1976 de
     « Remonter le temps » (IGN) sont refusés par le réseau de l'environnement ;
   - *n'a pas été décidé* (si l'on reprenait) : (a) la méthode — proposée : la ville de 1937 corrigée de 1938 à 1975 par
     l'algorithme de `tools/ville_1937.py` (voies ajoutées d'après leurs riverains, îlots remplacés, voies recouvertes
     retirées, noms suivis), plus le boulevard périphérique et les voies express ; (b) demander ou non l'accès à
     « Remonter le temps » pour vérifier les quartiers en rénovation à la date (Italie, Belleville, Flandre, Plaisance,
     Saint-Blaise, Front de Seine, Halles), au lieu des conventions proposées (bâti daté de 1976 à 1978 : chantier ;
     de 1979 ou après : tissu de 1937) ;
   - *ce qui aurait suivi* : l'extraction (`python3 tools/extract_1889.py 1975` → `data/paris1975.json`, tout ce qui
     est propre à 1975 sous `AN >= 1975`, pour que 1889, 1900 et 1937 sortent identiques à l'octet près) ; les voies
     ferrées de 1975 (`tools/fer_1889.py`) ; les grands sites (trou des Halles, Centre Pompidou en chantier, abattoirs
     de la Villette fermés et salle des ventes inachevée, usines Citroën, entrepôts de Bercy et gare de la Bastille repris
     de 1937) ; la page `dist/1975.html` par surcouche (`src/p1975/`), frise, accueil, visite, calque, test, image ;
     les passants et les voitures de 1975.
5. **Jeu « mode classe »** : non engagé (`CADRAGE-JEU.md`, gardé pour mémoire).
6. **Les passants dans toutes les maquettes** — *fait le 28 novembre* :
   - *le constat* (mesuré, pas supposé) : sur une grille de 250 à 300 m, vue rapprochée à chaque point — Lutèce :
     passants dans la ville seulement ; 1380 : partout ; 1789 : 22 cases bâties sur 201 sans personne, toutes hors du
     rectangle central ; 1889 : 502 cases bâties sur 566 sans personne ; 1900 : 531 sur 605 ; 1937 : aucune ;
   - *la cause* : la trame des passants est une image fine (1,5 m par point) qui ne couvre que `app.navRect` — le
     centre en 1789 et à Lutèce, le quartier de l'Exposition en 1889 et en 1900 ; la couvrir toute coûterait des
     dizaines de mégaoctets. Paris 1937 lisait déjà la règle à la demande au-delà (`etendrePassants`) ;
   - *le mécanisme, commun* (`src/people.js`, `etendre`) : la trame reçoit une règle `hors(x, z)` — 0 : on ne marche
     pas ; 1 : rue ; 2 : chemin de campagne ; 3 : jardin, aux piétons seuls (cavaliers et voitures à cheval n'y
     entrent pas) — lue au mètre, gardée par dalles de 64 m ; la hauteur du sol, par cases de 3 m. Avec `campagne`,
     la part du sol qui est rue et celle qui est chemin sont sondées autour du point de vue : au-dessus d'un
     vingtième de rues, rien ne change ; en dessous, la foule suit la surface des rues (d'un passant pour 6,5 m² à un
     pour 90 m²), et un chemin porte un voyageur pour 90 m² ;
   - *les règles* : **1889 et 1900** (`passantsPartout`, `jardinsOuverts`, `src/p1889/ville.js`) — la rue de la carte
     de voirie, à 70 cm des îlots et des murs ; les ponts, à deux mètres des parapets ; les parcs de la ville dans
     l'enceinte (pas les bois) et les promenades plantées de moins de 25 ha ; **1937** (`horsTrame`,
     `src/p1937/circulation.js`) — trottoirs et traversées comme avant, plus les jardins et les ponts de la Seine
     (leurs trottoirs quand on y roule) ; **1789** (`passantsDesFaubourgs`, `src/p1789/city.js`) — dans le mur, tout
     ce qui n'est ni îlot, ni fleuve, ni bâtiment, plus les places, le Champ-de-Mars, les Champs-Élysées et
     l'Esplanade ; hors du mur et au bord des îlots ruraux, des chemins ; **Lutèce** (`src/lutece/ville.js`) — les
     voies hors de la ville, comme chemins ;
   - *ce que les tests ont attrapé en route* : quelques passants à cheval sur le bord d'un bâtiment ou d'un quai (la
     règle tient maintenant les emprises à 70 cm : `app.footPres`) ; le mur des Fermiers généraux, emprise trop mince
     pour un sondage par points, que l'on traversait (on s'en tient à 1,2 m, sauf aux barrières) ; des fiacres dans
     le jardin des Tuileries (d'où le genre 3, aux piétons seuls) ;
   - *vérifié* : deux vérifications de plus dans `tools/test1889.mjs` et `tools/test1900.mjs` (place de l'Opéra,
     Belleville, Pont-Neuf, Tuileries), deux dans `tools/test1789.mjs` (Gros-Caillou, Chaillot, bout du faubourg
     Saint-Antoine), une dans `tools/test1937.mjs` (Luxembourg), une dans `tools/test_lutece.mjs` (forum, voie du
     nord) ; un outil de contrôle, `tools/passants.mjs` (`npm run passants`) ; résultats en tête de « Pour reprendre
     le travail ».

7. **La vue d'ensemble vivante** — *fait le 21 décembre* :
   - *le mécanisme* (`src/lointain.js`, commun) : `fourmillement` — une nappe de points dont chacun parcourt une
     corde droite (début, fin, phase, vitesse, écart à l'axe) : tout le mouvement est dans le programme de sommets,
     rien n'est recalculé par image ; `panaches` — huit bouffées par source, qui montent, dérivent et se fondent ;
     `vieLointaine` assemble les deux et tient leurs réglages (taille des points : un point et demi d'écran au moins ;
     apparition entre 650 et 1 500 m de l'œil ; temps accéléré de une à trois fois selon la hauteur de vue ; part des
     points montrés selon l'heure ; brume) ;
   - *les voies* : en 1889, 1900 et 1937, les rues de la base (`lointain`, `src/p1889/ville.js` ; en 1937, les arêtes
     du réseau de la circulation, sans véhicules sur les voies où l'on ne roule pas) ; en 1789, les rues du plan de
     Verniquet (`lointain89`, `src/p1789/city.js`) ; à Lutèce, les voies du plan (`src/lutece/ville.js`) ; en 1380,
     où le tracé des rues n'est pas dans les données, elles sont lues dans la trame des passants
     (`voiesDeLaTrame` : la direction où l'on va le plus loin sans obstacle, et moins de seize mètres en travers) ;
   - *les lieux ouverts* (places, esplanades, jardins) : lus de même dans la trame fine par l'application
     (`src/p1789/app.js`) — c'est ce qui met la foule sur le Champ-de-Mars de 1889, 1900 et 1937 ;
   - *les bateaux* : le code de 1380 est sorti de `src/life.js` vers `src/barques.js`, qui reçoit le cadre et la
     mesure de l'eau ; Paris 1789 et Lutèce l'appellent depuis leur monde (`barques`) ;
   - *vérifié* : une vérification de plus par suite (points, fumées, bouts des trajets hors des bâtiments et de
     l'eau, temps accéléré, nuit), et les bateaux en 1789 et à Lutèce ; résultats en tête de « Pour reprendre le
     travail ».

8. **Les figurines de 1889** — *fait le 22 décembre* :
   - *le mécanisme* (`src/people.js`) : le genre d'un sommet (`aKind`) porte, en plus de sa base (0 couleur, 1 tissu,
     2 visage), un masque des colonnes de costume qui le montrent et une condition :
     `piece(base, colonnes, condition)` = base + 4 × masque (8 bits) + 1 024 × condition. Le programme de sommets
     compare le masque à la colonne de costume du passant (`aVar.x`) et replie au point zéro les sommets qui ne sont
     pas à lui. Conditions : 1, visages de rang pair ; 2, impair ; 3, pair et de jour ; 4, le contraire de 3 (le bras
     qui pend quand l'ombrelle est fermée). `uSoleil` (1 de jour, 0 la nuit) est tenu par `People.update` ;
   - *les maillages* (`src/p1889/figurines.js`) : `homme()`, `femme()`, `cavalier()`, `voiture()` de près,
     `hommeLoin()`, `femmeLoin()` de loin ; aides `tube` (ombrage qui suit le profil : option `pente` de
     `Mesh3.tube`), `membre`, `tete`, `bras`, `bord`, `calotte`, `nappe` ; la disposition de l'atlas des costumes
     n'a pas changé (les tests en lisent des points) ;
   - *le branchement* : `monde.figures()` rend `figurines` (une fonction → `{ pres: { man, robe, rider, cart },
     loin: { man, robe } }`) ; `People` prend ces maillages à la place du corps commun. `src/p1937/figures.js`
     exporte `figurines = null` : Paris 1937 garde le corps commun ;
   - *vérifié* : deux vérifications de plus en 1889 et en 1900 (chaque costume ne montre que ses pièces, le prêtre
     n'a pas de jambes sous la soutane, canne, panier, ombrelle ouverte de jour seulement), une en 1937 (corps
     commun gardé) ; planches `npm run planche`.

**Pour reprendre le travail** (notes techniques)
- *Figurines, pour continuer* : voir une planche — `npm run planche -- 1889 /tmp/planche pair` (douze images : hommes
  et femmes, costumes 0 à 3 et 4 à 7, de face, de dos, de profil ; `pair` montre canne, panier et ombrelle ; ajouter
  `23` pour la nuit ; `1900` pour l'autre page). Pour une autre époque : écrire `src/pAAAA/figurines.js` sur le modèle
  de `src/p1889/figurines.js`, l'exporter depuis le `figures.js` de l'époque et le rendre dans `monde.figures()` ;
  les colonnes de costume sont celles de l'atlas de l'époque (huit par rangée). À savoir : un personnage de cap 0
  regarde vers +z, et sa main droite est du côté des x négatifs ; le bas de la tuile d'un visage est une ombre de
  cou (le menton s'arrête au-dessus) ; un tube qui porte un masque doit fermer ses bouts avec le même masque
  (`capCol` le fait) ; deux tubes qui se raccordent doivent se recouvrir (l'un entre dans l'autre), sinon le jour
  passe entre leurs pans. Coût à tenir : autour de 1 400 triangles par figurine de près, 100 de loin ; la portée du
  détail est dans `People.update` (`hi2`, 95 m, les trois quarts sur téléphone : `portee`).
- *État au 22 décembre 2026, figurines* : le lot est fusionné dans `main` (pull request n° 29, fusion demandée le
  22 décembre) : le site en ligne le reçoit. Les sept suites de l'intégration continue sont vertes sur la pull
  request, du premier coup. Vérifié en local sur la version finale : toits : 1, Paris 1380 : 118, Paris 1789 : 60,
  Lutèce : 44, Paris 1889 : 61, Paris 1900 : 74, Paris 1937 : 59, accueil : 21 ; aucun échec ; `npm run passants` :
  aucun quartier bâti sans passants. Rien n'est en cours. Pour un nouveau lot : repartir de `main` sur la branche
  de travail, et demander d'abord au demandeur quel lot il veut (« la suite, à arbitrer », en tête de ce fichier).
- *La vie vue de loin, réglages* : dans `src/lointain.js` — palettes `PIETONS` et `VEHICULES` ; taille minimale
  (`uMin`, 1,5 point d'écran) ; distances d'apparition (`uLoin`) ; accélération du temps (`dist / 1000`, entre 1 et 3,
  dans `vieLointaine`) ; fumées : `PAR` bouffées, grossies jusqu'à deux fois et demie vues de trois kilomètres
  (`loin`), teinte `gris` (0,24 pour le charbon de 1889 à 1937, 0,56 ailleurs) et `opacite`. Par maquette : `pas`
  (mètres de rue par point : 48 de 1889 à 1937, 53 en 1789, 64 à Lutèce ; `n: 2750` en 1380) et `pasPlaces` (mètres de
  trajet par point sur les lieux ouverts : la moitié de `pas`), `max` et `maxPlaces`, part des `vehicules`, vitesses.
  Les deux populations sont comptées à part : `app.loin.etat()` rend `rues` et `places`. Arbitrage du demandeur le
  21 décembre : le quart de la première version dans les rues, la moitié sur les esplanades, points plus fins —
  pour revenir en arrière ou doser autrement, ne toucher qu'à `pas`, `pasPlaces` et `uMin`. Les planches de
  comparaison se refont en posant `uPart` (part des points montrés) et `uMin` à la main dans la page avant une capture.
  Une maquette nouvelle : donner `lointain(app)` → `{ voies, fumees, … }` à son monde, et `barques` si elle a un fleuve.
- *État au 22 décembre 2026, après l'arbitrage sur la densité* : le réglage choisi par le demandeur (le quart dans
  les rues, la moitié sur les esplanades, points plus fins) est fusionné dans `main` (pull request n° 28, fusion
  demandée le 22 décembre) : le site en ligne le reçoit. Les sept suites de l'intégration continue sont vertes sur
  la pull request, du premier coup. Vérifié en local sur la version finale : toits : 1, Paris 1380 : 118,
  Paris 1789 : 60, Lutèce : 44, Paris 1889 : 59, Paris 1900 : 72, Paris 1937 : 58, accueil : 21 ; aucun échec. Rien
  n'est en cours. Restent trois questions au demandeur sur le graphisme des passants, des véhicules et des animaux :
  le style, la priorité, et s'il peut fournir des modèles 3D (« Ce qui reste ouvert »).
- *État au 21 décembre 2026, premier lot* : le lot « vue d'ensemble » est fusionné dans `main` (pull request n° 27, fusion
  demandée le 21 décembre) : le site en ligne le reçoit. Les sept suites de l'intégration continue sont vertes sur la
  pull request ; l'une d'elles (Lutèce) a d'abord échoué avant tout test, à l'installation du navigateur, sur un
  dépôt de paquets Microsoft de la machine de GitHub qui répondait « 403 », et a réussi à la relance : cela peut se
  reproduire au hasard (remède possible, non appliqué : retirer cette source apt avant l'installation, dans
  `.github/workflows/tests.yml`). Vérifié en local
  sur la version finale : toits : 1, Paris 1380 : 118, Paris 1789 : 60, Lutèce : 44, Paris 1889 : 59, Paris 1900 : 72,
  Paris 1937 : 58, accueil : 21 ; aucun échec — les six suites de maquette lancées ensemble, la suite « accueil »
  seule ensuite (lancée avec les autres, elle dépasse un délai). Toutes les suites ignorent désormais
  l'avertissement « GPU stall due to ReadPixels », que le rendu logiciel émet quand un test lit l'image (les suites de
  1889 à 1937 le faisaient déjà). En rendu logiciel, la suite « accueil » prend une douzaine de minutes au lieu de dix :
  cent mille points de plus à dessiner par image, ce qu'une carte graphique ne sent pas. Rien n'est en cours. La
  question du graphisme des passants, des véhicules et des animaux attend la réponse du demandeur (« Ce qui reste
  ouvert »).
- *État au 28 novembre 2026* (lot précédent) : le lot des passants est fusionné dans `main` (pull request n° 26, fusion demandée le
  28 novembre) : le site en ligne le reçoit. Les sept suites de l'intégration continue sont vertes sur la pull
  request. Vérifié en local sur la version finale : `npm test` — toits : 1, Paris 1380 : 117, Paris 1789 : 58, Lutèce : 42, Paris 1889 : 58, Paris
  1900 : 71, Paris 1937 : 57, accueil : 21, aucun échec ; `npm run passants` — aucun point bâti sans passants, dans
  aucune des six maquettes. Lancées toutes ensemble sur un poste de quatre cœurs, les sept suites font dépasser à la
  suite « accueil » un délai de dix secondes : la relancer seule (l'intégration continue les lance sur des machines
  séparées). Rien n'est en cours, rien n'attend.
- *Les passants hors de la trame fine* : `app.nav = { data, w, h, x0, z0, cell, hors, campagne }` — `hors(x, z)` rend
  0, 1 (rue), 2 (chemin) ou 3 (jardin, piétons seuls) ; `campagne: true` règle la foule sur la surface des voies
  (Paris 1789 et Lutèce seulement : en 1889, 1900 et 1937, la densité est celle d'avant). Tout est dans `etendre` et
  `update` de `src/people.js` : dalles de 64 m (`DALLE`), un passant pour 6,5 m² de rue au plus dense et un pour 90 m²
  sur un chemin (`rare`), seuil d'un vingtième de rues (`0.05`). Pour savoir ce que la foule voit en un point :
  `app.people.genre(x, z)` ; ses parts mesurées : `app.people.rues`, `app.people.chemins`. Les règles : 1889 et 1900,
  `passantsPartout` et `jardinsOuverts` (`src/p1889/ville.js`) ; 1937, `horsTrame` (`src/p1937/circulation.js`, qui
  remplace le point d'accroche `horsTrame = null` de `src/p1889/circulation.js`) ; 1789, `passantsDesFaubourgs`
  (`src/p1789/city.js`) ; Lutèce, `hors` dans `construire` (`src/lutece/ville.js`). Outils : `indexPolys`,
  `indexLignes` et `app.footPres` (`src/p1789/outils.js`), `distanceVoirie` (`src/p1889/sol.js`). Une maquette
  nouvelle : donner `hors` à sa trame, rien d'autre.
- *Refaire le contrôle des passants* : `npm run passants` (ou `node tools/passants.mjs 1889 1900` pour quelques
  maquettes ; les pages de `dist/` doivent être à jour : `npm run build`). Pour chaque maquette, une carte : un chiffre
  par point de la grille (centaines de passants), « . » là où il n'y a ni bâti ni passants, « ! » là où le quartier
  est bâti et vide ; le code de sortie est 1 s'il reste un « ! ». Une quinzaine de secondes par maquette.
- *Ville à une date* : `python3 tools/extract_1889.py 1900` (sans argument : 1889, reproduit à l'octet près). Les
  sources sont téléchargées par `tools/fetch_1889.py` dans `data/source/1889/` (non versionné). Les grands édifices
  sans année chez l'APUR reçoivent la leur dans la liste `HISTOIRE` ; les voies ferrées propres à une année sont dans
  `tools/fer_1889.py` (`ECARTE`, `ROUELLE`, `DISPARUS`).
- *Une page qui reprend une autre* : `tools/build.mjs`, `surcouche` — tout module de `src/p1889/` qui a son homonyme
  dans `src/p1900/` est remplacé à l'assemblage, et `data/paris1889.json` par `data/paris1900.json` ; un module de
  `src/p1900/` qui importe `src/p1889/` explicitement obtient l'original. Les petits écarts se règlent dans les modules
  communs par `ANNEE` (`src/p1889/data.js`). Pour 1937 ou 1975, la même surcouche (`src/p1937/`…) ou une nouvelle
  base, selon l'étude des données.
- *Écran d'accueil* : `src/shell/` ; le mode vitrine est un message de `src/embed.js` (`vitrine`), pris en charge par
  `src/ui.js` (1380) et `src/p1789/ui.js` (les autres). Une nouvelle maquette doit l'accepter, entrer dans `ERES` et
  `ORDRE` (`src/shell/main.js`), dans la frise de chaque page et dans les tests de frise.
- *Images* : `node tools/og.mjs 1900` (image de partage d'une maquette), puis `python3 tools/vignettes.py` (vignettes
  de l'écran d'accueil).
- *Tests* : un par page (`tools/test1900.mjs`…), `tools/test_accueil.mjs` pour l'accueil, tous dans l'intégration
  continue. En rendu logiciel, le navigateur sans écran ne fournit presque plus d'images à un cadre : les tests font
  avancer les images eux-mêmes (`a.rig.update`, `a.emit('frame', …)`). Le contrôle des ports bas de 1900 écarte les
  berges que l'Exposition occupe.
- *Sources de l'Exposition de 1900* : A. Picard, *Rapport général administratif et technique* (1902, archive.org :
  t. I « expositionuniver01expo », t. II « rapportgeyneyra00expo », t. VI « expositionunive00goog », t. VII
  « expositionuniver07expo ») ; guide Hachette *Paris Exposition 1900* (archive.org, « parisexposition00pari ») ;
  *Revue technique de l'Exposition universelle de 1900* (Cnam, Cnum, cote 8XAE585.1), pas encore dépouillée.
- *Où sont les finitions* : `src/p1900/porte.js` (porte monumentale, jardins), `src/p1900/pavillons.js` (rive droite,
  rue de Paris), `src/p1900/attractions.js` (Globe céleste, Optique), `src/p1900/metro.js` (entrées du métro).
- *Le montage* : `src/p1900/montage.js` (dates `DATES`, jalons `ETAPES`, `ouvrage()`, `batirHistoire()`) ; les modules
  communs s'y raccordent par `V.montage` (gares, `src/p1889/gares.js`), `V.ouvrage` (palais, `ensemble()`), `V.ecartes`
  (bâti de la ville, `src/p1889/ville.js`), `f.absent` (emprises) et `p.quand` / `p.hors` (étiquettes,
  `src/p1789/ui.js`). Un ouvrage nouveau : `ouvrage(app, { monte: [d0, d1] }, (B) => …)` dans `src/p1900/expo.js`.
- *Paris 1937, la page* : `src/p1937/` remplace `src/p1889/expo.js` (tour, jardin du Champ-de-Mars, palais de 1900,
  disparus) ; les petits écarts de date sont dans les modules communs par `ANNEE` (`ANNEE >= 1907` : la tour en jaune
  brun ; `>= 1912` : le campanile du Sacré-Cœur ; `>= 1931` : la gare de l'Est doublée ; `>= 1937` : textes du
  calque). Les disparus : `tools/disparus_1937.py` (zones et emprises, relevées avec `python3 tools/releve1949.py
  SORTIE.png X Z [CÔTÉ] [PAS] [ZOOM] [aujourdhui]`), et `src/p1937/disparus.js` pour ce qui ne tient pas dans un
  bâtiment des données. Une zone de plus : un polygone grossier autour de l'enceinte du site, ses paramètres (`prof`,
  `h`, `dens`, `lg`, `toit`), puis `python3 tools/extract_1889.py 1937`.
- *Paris 1937, finitions* : les passants dans `src/p1937/figures.js` (mêmes noms exportés que `src/p1889/figures.js`,
  plus `ATTELAGES`, lu par `src/p1889/monde.js` et passé à `People` comme `attelages`) ; les baraques de la zone dans
  `tools/extract_1889.py` (bloc « la zone, au-delà de l'enceinte démolie », réglages `TEXTURE`, `FEN`, `PZ` ; il lit
  les tuiles de la photographie de 1949 par `tools/releve1949.py`, gardées dans `data/source/1937/tuiles/` — une
  extraction complète de 1937 prend alors environ huit minutes la première fois) ; les abords du Vélodrome d'Hiver dans
  `EMPRISES` de `tools/disparus_1937.py` ; la passerelle dans `passerelleAlma` (`src/p1937/expo37.js`, constante
  `ALMA` : extrémités du pont de l'Alma relevées dans les rues de 1937, écart de 30 m vers l'aval) ; les styles du
  Centre régional dans `STYLES` et `STYLE_DE`. Planches de contrôle : la maquette superposée à la photographie de 1949
  se refait avec `tools/releve1949.py` ; des vues de la page avec Playwright (`a.setView(oeil, cible)`, puis
  `a.rig.cur = { ...a.rig.goal }` et quelques images, comme dans les tests).
- *Paris 1937, l'Exposition* : `src/p1937/expo37.js`, appelé par `batirExpo` (`src/p1937/expo.js`), qui écarte aussi le
  bâti évoqué de ses terrains (`terrainsExpo()`). Un pavillon : `bloc(app, B, F, u, v, lu, lv, h, o)` dans un repère
  `F` (`AXE` pour l'axe Trocadéro–École militaire, `RD` pour le Cours-la-Reine, celui de l'Esplanade), options
  `col`, `verre`, `pilotis`, `toit: [hauteur, couleur]`, `a` (rotation), `bandes`. Les listes : `JARDINS` (Trocadéro),
  `QUAI` (quai d'Orsay, `[nom, v0, v1, profondeur, h]` le long de `riveG`), `CHAMP` (`[nom, u0, u1, côté, h]`),
  `REGIONS`, `COLONIES` (le long de `ile`). Les pavillons à part : `urss`, `allemagne`, `pontifical`, `espagne`,
  `pologne`, `riveDroiteAmont` (Hygiène, Yachting), `riveDroiteAval` (concessions, porte d'honneur), `esplanade`. Le
  bassin de la fontaine de Varsovie est peint dans `peindreExpo`. Les fiches sont dans `batirExpo` (`L.unshift`).
  Planches de relevé : le plan général (Commons) et l'encart ; la maquette dans le repère de l'axe se dessine avec un
  petit script Python sur `data/paris1937.json` (fonctions `uv`/`xz` : origine à la tour, u = (0,71538 ; 0,69873)).
- *Paris 1937, la circulation* : `src/p1937/circulation.js` remplace `src/p1889/circulation.js` à l'assemblage et
  s'accroche en quatre points de `src/p1889/ville.js` : `preparerCirculation` (après `indexFoot`, avant les arbres :
  bâtit le réseau `app.v89.reseau` et repeint `app.voirie.large`), `MAILLE` et `trottoirs` (trame des passants),
  `lancerCirculation` (à la première image : `etendrePassants`, puis `app.circulation`). Réglages en tête du module :
  `UNE_FILE`, `DEUX_SENS`, `FILE`, `GARE`, `GARE_1`, `PLACE` (demi-largeurs de chaussée, en mètres), `DENSITE`
  (véhicules par kilomètre de file), `PIETONNES` (types de voie sans voitures). Le bilan du réseau est dans
  `app.v89.reseau.bilan` (tronçons écartés par motif, kilomètres, temps de construction). Les modèles et leur part dans
  le trafic : `modeles()` de `src/p1937/autos.js` (géométries en `Mesh3` de `src/people.js`, dont ils partagent la
  matière : la teinte d'une voiture ne colore que sa caisse). Une rue où l'on ne roule pas alors qu'on le voudrait :
  lire `e.motif` de son arête (`pietonnes`, `etroites`, `expo`, `eau`, `bati`, `sansIssue`). Mise au point : les
  mesures du test (`tools/test1937.mjs`, bloc « la circulation ») disent la part des véhicules sur un trottoir, dans
  un bâtiment ou à l'arrêt.
- *Paris 1937, la porte de l'Alma* : `PORTE` (centre, entraxe des pylônes, distance de l'arc, angles de l'avenue) et
  `porteAlma` dans `src/p1937/expo37.js` ; `tablier()` pose un plancher le long d'une suite de points. Les pylônes et
  les escaliers ont une emprise (les voitures les évitent), pas les passerelles.
- *Paris 1937, les plans de l'Exposition* : `python3 tools/plan1935.py caler` refait le calage du plan directeur
  (image téléchargée de Paris Musées dans `data/source/1937/plan_directeur_1935.jpg`, non versionné ; coefficients
  dans `CALAGE`) ; `node tools/emprises1937.mjs` écrit les emprises des pavillons de la page (sans navigateur :
  `src/p1937/expo37.js` assemblé pour Node, maquette factice) dans `data/source/1937/emprises1937.json` ; `python3
  tools/plan1935.py SORTIE.png axe U V [CÔTÉ] [PAS] data/source/1937/emprises1937.json` trace la planche — plan
  redressé, îlots en rouge, Seine en bleu, emprises en bleu foncé — dans le repère de l'Exposition (u vers le bas, v
  vers la gauche, comme la feuille) ; sans `axe`, dans celui de la maquette. Une correction se fait en trois temps :
  lire la planche, changer les tables de `expo37.js` (`AILES`, `GALERIES`, `CHAMP`, `QUAI`, `REGIONAL`, `COLONIES`,
  `TERRAINS`…), refaire emprises et planche. Le plan du Centre régional et celui des emplacements sont gardés dans
  `data/source/1937/` (`centre_regional_1937.jpg`, `emplacements_1935.jpg`, non versionnés) ; Wikimedia Commons ne
  les sert plus à cet environnement (voir « Ce qui reste ouvert »). Calage du plan du Centre régional (maquette →
  pixels de la vignette de 1 920 px) : `[[-2.666472, 2.864662, -9778.629225], [-2.864662, -2.666472, -12552.295177]]`.
- *Paris 1937, données* : `python3 tools/fetch_1889.py 1937` télécharge dans `data/source/1937/` les tronçons, voies,
  îlots et arrondissements de l'APUR et la nomenclature des voies de la Ville de Paris ; `python3 tools/extract_1889.py
  1937` écrit `data/paris1937.json`, en passant par `tools/ville_1937.py` (voies ouvertes de 1901 à 1937, îlots
  remplacés, glacis, noms à la date, îlots dégagés : liste `DEGAGES`). Dans `tools/extract_1889.py`, tout ce qui est
  propre à 1937 est sous `AN >= 1937` (ou `AN >= 1915` pour le classement du bâti), pour que 1889 et 1900 restent
  identiques. `python3 tools/etude_1937.py` refait les mesures de l'étude ; `python3 tools/photo1949.py SORTIE.jpg LAT
  LON` met côte à côte la photographie de 1949 et celle d'aujourd'hui.
- *Paris 1975, données* : `python3 tools/etude_1975.py` lit les sources de 1889 et de 1937 (`data/source/1889/`,
  `data/source/1937/`) et écrit ses mesures dans `data/source/1975/etude_1975.json` (non versionné) ; `python3
  tools/photo1975.py SORTIE.jpg LAT LON [ZOOM] [TUILES]` met côte à côte la photographie de 1965, la carte de 1979 et la
  photographie d'aujourd'hui (couches WMTS de la Géoplateforme : `ORTHOIMAGERY.ORTHOPHOTOS.1965-1980`, style
  `BDORTHOHISTORIQUE` ; `GEOGRAPHICALGRIDSYSTEMS.EDUGEO.PARIS1979`, niveau 16 au plus). Dans l'extraction, la règle du
  bâti réel devra compter les périodes 1940-1967 et 1968-1975 (`c_perconst` 6 et 7) ; les emprises hautes de moins de
  200 m² sont des cheminées.
- *Sources de l'Exposition, pour les dates* : l'exécution des travaux est aux t. I (démolitions, pont Alexandre-III,
  passerelles), II (Grand et Petit Palais, Esplanade, rive droite, porte) et III (« expositionuniver03expo » :
  Champ-de-Mars, Château d'eau, Électricité, tour) de Picard ; le t. VI couvre les cérémonies et les transports.

## Méthode commune

La ville de 1889 est recomposée à partir du bâti d'aujourd'hui que l'APUR date (`tools/extract_1889.py`, `AN = 1889`) :
réel s'il est daté de l'année ou d'avant, probable s'il est de la bonne période sans année, disparu ou évoqué sinon.
La même méthode vaut pour toute date. Pour chaque maquette :

1. **Extraction** : une variante de `tools/extract_1889.py` avec l'année voulue, qui produit `data/parisAAAA.json`.
2. **Ce qui a disparu depuis** : modelé à part, comme les Halles et le palais de l'Industrie en 1889.
3. **Monuments et grands chantiers de la date** : silhouettes et édifices propres à l'époque.
4. **Intégration** : page `dist/AAAA.html`, adresse courte à la racine, frise, accueil, `tools/build.mjs`, test
   `tools/testAAAA.mjs`, image `dist/og/AAAA.jpg`, flux d'intégration continue.

À vérifier d'abord dans le dictionnaire des données de l'APUR : les classes de période de construction (`c_perconst`) et
l'année (`an_const`). Une borne de période qui tombe sur la date choisie simplifie le classement.

## 1. Paris 1900 — la plus simple, à faire en premier

**Fait (première version)** : extraction à la date de 1900 (`python3 tools/extract_1889.py 1900`, même script que
1889), page `dist/1900.html` qui reprend `src/p1889/` par surcouche (`src/p1900/`), frise, accueil, test, image de
partage. Montrés : la tour repeinte (1899), le Champ-de-Mars de 1900 (six palais, palais de l'Électricité et Château
d'eau, Galerie des machines gardée), la Grande Roue, le Grand et le Petit Palais, le pont Alexandre-III et ses
pylônes, la gare de Lyon et sa tour, les gares d'Orsay et des Invalides, le pont Rouelle, le Sacré-Cœur et son dôme.

**Fait ensuite** : la rue des Nations (vingt-trois pavillons et deux passerelles), la rive droite (Ville de Paris,
serres, Congrès), le Vieux Paris, le palais des Armées et la passerelle Debilly, les palais de l'Esplanade des
Invalides, la section des colonies au Trocadéro, le trottoir roulant. Puis les finitions : la porte monumentale, les
jardins du Cours-la-Reine, la rive droite refaite et la rue de Paris, le Globe céleste, le palais de l'Optique, les
entrées du métro.

**Reste à faire** : voir « Ce qui reste ouvert », en fin de document (cotes de la rue des Nations ; le curseur du montage est
fait).

**Pourquoi d'abord** : les îlots et les rues viennent déjà de la base « Paris 1900 », utilisée pour 1889. L'essentiel de
la ville est en place ; on change l'année (`AN = 1900`) et on modèle ce qui est nouveau.

**À montrer**
- L'Exposition universelle de 1900 :
  - de part et d'autre de la nouvelle avenue, le Grand et le Petit Palais, à la place du palais de l'Industrie (démoli
    en 1897), et le pont Alexandre-III ;
  - sur le Champ-de-Mars, le palais de l'Électricité et le Château d'eau ; la Grande Roue de l'avenue de Suffren ; le
    trottoir roulant ; les pavillons des nations le long de la Seine (rue des Nations) ;
  - la tour, conservée.
- Les gares neuves : gare d'Orsay, gare de Lyon (actuelle, avec sa tour de l'horloge), gare des Invalides.
- Le métro : la ligne 1 (porte de Vincennes à porte Maillot) ouvre le 19 juillet 1900 ; ses entrées Art nouveau de
  Guimard.
- Le Sacré-Cœur avec son dôme (1899), sans son campanile, achevé en 1912 (vérifié).

**Réutilisable** : tout `src/p1889/` (ville, ports bas, gares, trains, bateaux, souches, édifices, calque), le curseur
de date (pour le montage de l'Exposition 1900, comme pour la tour en 1889).

## 2. Paris 1937

**À montrer**
- L'enceinte de Thiers démolie (1919-1929) : les boulevards des Maréchaux, la ceinture de logements sociaux en brique,
  la Cité internationale universitaire, les terrains de sport de la « zone ».
- L'Exposition internationale de 1937 : le palais de Chaillot à la place du Trocadéro de 1878, le palais de Tokyo, le
  palais d'Iéna ; les pavillons soviétique et allemand face à face au pont d'Iéna.
- Les Halles : dix pavillons en service ; les deux derniers du projet de Baltard, du côté de la Bourse de commerce, sont
  en chantier depuis 1935 (point 3 bis, en tête du document).
- La Petite Ceinture sans voyageurs depuis 1934 ; la ligne d'Auteuil toujours en service ; le métro étendu.

**Données** : étudiées le 23 novembre 2026, voir `ETUDE-1937.md` — sources, chiffres, zones refaites depuis,
méthode proposée et points ouverts.

**Fait (24 novembre 2026)** : la page, les grands ensembles disparus et les zones refaites, l'Exposition de 1937, puis
les finitions de clôture (passants, zone, abords du Vélodrome d'Hiver, petits pavillons, passerelle de l'Alma) — voir
point 3 en tête du document ; puis, le 26 novembre, la circulation, les passants dans toute la ville, la porte de
l'Alma et les noms des rues (point 3 bis), et l'Exposition recalée sur le plan directeur de 1935 et sur le plan du
Centre régional de 1937 (point 3 ter). **Reste** : la place de chaque pavillon étranger, si l'on trouve un plan à
l'échelle de l'état réalisé (voir « Ce qui reste ouvert »).

## 3. Paris 1975 — abandonné le 24 novembre 2026

**À montrer**
- Le boulevard périphérique (achevé en 1973), les voies express sur berges.
- Les tours : Montparnasse (1973) et la nouvelle gare, le Front de Seine, les Olympiades et Italie 13.
- Le « trou des Halles » : les pavillons de Baltard démolis en 1971-1973, le Forum pas encore bâti ; le Centre Pompidou
  en chantier (ouvert en 1977).
- La gare d'Orsay désaffectée (musée en 1986), les abattoirs de la Villette fermés (1974).
- Le RER : la ligne A sous Paris.

**Données** : étudiées le 24 novembre 2026, voir `ETUDE-1975.md` — sources, chiffres, zones refaites depuis, méthode
proposée. **Décidé** : l'été 1975, sans curseur ; puis la maquette a été abandonnée, l'étude gardée pour mémoire.

## Ce qui reste ouvert

- **Graphisme des passants, des véhicules et des animaux** : le demandeur a tranché le 22 décembre 2026 —
  figurines soignées, 1889 d'abord, les piétons d'abord, sans fichiers externes. Les piétons de 1889 et de 1900 sont
  faits (point 8). Restent, dans l'ordre proposé et à confirmer par lui : les figurines de 1937 ; les véhicules
  (attelages de 1889 et de 1900, automobiles de 1937, `src/p1937/autos.js`) ; les animaux ; les figurines de 1789, de
  1380 et de Lutèce. Tout reste modelé par le code (`src/people.js`, un `figurines.js` par époque ; costumes peints
  dans l'atlas de chaque époque). Une vraie marche (genoux, coudes) n'est pas faite : les membres se balancent d'une
  pièce depuis l'épaule et la hanche.

Ce sont des limites connues, documentées dans le panneau « Sources » des pages ; aucune ne bloque. Presque toutes
dépendent de sources qu'on ne peut pas lire d'ici : archive.org, Gallica, le Cnum et fr.wikipedia.org sont refusés par
le réseau de l'environnement de travail (ou par leur propre protection) ; le serveur d'images de SoDUCo ne répond pas ;
Wikimedia Commons ne servait que des vignettes de 1 920 px au plus, et refuse depuis le 26 novembre les téléchargements
automatiques. Les collections de Paris Musées, elles, sont ouvertes depuis le 26 novembre (point 3 ter).
- **1889 et 1900** : rien sur les Halles — leurs dix pavillons sont justes (point 3 bis).
- **1900** : les hauteurs des pavillons de la rue des Nations, évoquées faute de plans (Picard, *Revue technique*,
  cartes postales) ; quelques dates du montage, de convention (rue des Nations, colonies, Globe, Optique, Vieux
  Paris), à chercher dans les t. IV et V de Picard et le guide Hachette ; quelques jours d'adjudication mal lus par
  l'OCR.
- **1937, l'Exposition** : le plan directeur (août 1935) et le plan du Centre régional (avril 1937) sont lus et la
  maquette recalée (point 3 ter). Restent une évocation, faute d'un plan à l'échelle de l'état réalisé : la place de
  chaque pavillon étranger dans les jardins du Trocadéro, sur le quai, au Champ-de-Mars et sur l'île ; l'attribution
  des régions aux lots du Centre régional (la légende est peut-être sur les deux planches « Les régions » de la BnF,
  sur Wikimedia Commons, non lues). Une photographie du musée Carnavalet range les pavillons de l'Irak et du Brésil
  dans le 16e arrondissement, quand le plan général les met au Champ-de-Mars : à vérifier. Wikimedia Commons refuse
  depuis le 26 novembre les téléchargements de cet environnement (« robot policy » : il demande un agent identifié
  par une adresse de contact) ; le plan général de 1937 n'a pas pu être relu. Le plan directeur n'est servi qu'en
  3 418 px (1 m par pixel) : le détail des petits pavillons n'y est pas lisible.
- **1937, le reste** : le chantier des pavillons 1 et 2 des Halles (état en 1937 inconnu) et les entrées du métro ne
  sont pas figurés ; l'Atlas municipal de 1937 n'a pas servi de contrôle des rues (SoDUCo) ; les hauteurs des
  gazomètres et des halles disparues restent de convention ; la teinte de la porte de l'Alma est évoquée.
- **1937, la circulation** : une évocation — pas de feux ni d'agents, pas de dépassement (on suit la voiture à cheval
  jusqu'au carrefour), les deux chaussées d'un boulevard à terre-plein sont chacune à double sens, les passages
  souterrains des quais de l'Exposition ne sont pas figurés.
- **Toutes** : passants et véhicules n'existent qu'autour du point de vue (c'est voulu : quelques milliers d'acteurs,
  renouvelés quand on se déplace), et seulement à moins de 1 500 m d'altitude de vue : à l'ouverture d'une maquette,
  de loin, on ne les voit pas. Dans les jardins, les promeneurs vont sur les pelouses et entre les arbres (les allées
  ne sont pas dans les données). Hors de l'enceinte (bois de Boulogne et de Vincennes, banlieue), il n'y a personne
  en 1889, 1900 et 1937. Paris 1380 n'a pas été touché : sa foule couvrait déjà toute la carte.
