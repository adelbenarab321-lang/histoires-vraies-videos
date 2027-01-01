# Studio des vidéos « Histoires Vraies »

Vidéos verticales 1080×1920 en 3D (three.js dans Chromium), musique et bruitages synthétisés. Aucun extrait, aucune voix.

## Fabriquer une vidéo
1. Écrire un nouveau fichier `videos/lotN.mjs` sur le modèle de `lot1.mjs` et `lot2.mjs`.
2. Aperçu : `node rendu.mjs videos/lotN.mjs <id|all> --apercu` → `out/<id>_apercu.jpg` (deux images par scène). **Toujours regarder l'aperçu** et corriger.
3. Rendu : `node rendu.mjs videos/lotN.mjs <id|all>` → `out/<id>.mp4` (environ 3 min par vidéo ; lancer deux rendus en parallèle au maximum, en arrière-plan).
4. Copier le mp4 à la racine du dépôt, ajouter ses lignes à `calendrier.csv`, commit, push sur `main`.

`bundle.js` est déjà construit. Après une modification de `src/` : `npm i three@0.170 esbuild` puis `npx esbuild src/main.js --bundle --minify --outfile=bundle.js`.

## Format d'une vidéo
`{id, pill, pcol, musique, cast, beats:[…]}`
- `musique` : `triste`, `joyeux`, `mystere`, `tension`.
- `cast` : `nom: {shirt, pants, skin, hair, style: court|long|meche|couettes|chignon, hat:{t: casque|feutre|casquette|toque|beret|plongee, c}, tie, moustache, scale}` ; `{kind:'ours', color, scale}` ; `{type:'chien', color, oreille}`.
- scène (`beat`) : `set`, `opt`, `txt` (`*mot*` = surligné), `cam:{p,l,p2,l2,secousse,ts}` (position et cible, début → fin), `a` (acteurs), `fx`, `sfx:[[nom, seconde]]`, `dur` (sinon calculée selon le nombre de mots), `pill`/`pcol` pour changer l'étiquette.
- acteur : `{id, at:[x,z], to:[x,z], act, act2, tact, puis, face, face2, tface, dir, dir2, y, tient, main, say, lin, t0, t1}`. `dir` 0 = face caméra, 1.57 = vers la droite, -1.57 = vers la gauche.
- `act` : idle walk run jump wave panique salut sit hold lit litassis porte tete_basse pointe batterie danse allonge flotte nage lutte ; chien : idle walk sit dort jump recule.
- `face` : neutre joie rire triste choc colere dort.
- `tient` : caisse valise livre feuilles baguette biberon soda cheque ours_bebe torche poele lettre galet chaussette.
- `set` : gare ville statue cimetiere bureau salon chambre desert port tampon bataille zoo grande_salle fil ecran_vert plage pont table_magie studio classe fantome mer fond poche (options dans `src/sets.js`). En ajouter de nouveaux pour varier.
- `fx` : neige petales pluie etincelles bulles fumee confettis braises.
- `sfx` : voir la fonction `sfx` de `son.py`.

## Demandes d'Adel du 1er janvier 2027
- Plus d'étiquette en haut des histoires en blocs : ne pas mettre `pill` (ou `pill:''`). Seules les vidéos Harry Potter gardent la leur.
- Série « Dans cette ville… » (`videos/lot4.mjs`) : l'accroche commence par « Dans cette ville, » puis une règle ou un fait étrange, et la fin surprend.
  - Version vraie : une vraie ville, faits vérifiés comme d'habitude ; la légende dit « Histoire vraie » et nomme la ville.
  - Version inventée : une seule règle, un personnage qui la brise, une chute ; rien de violent. La légende contient « (histoire inventée) » et #fiction, jamais #histoirevraie. Ne jamais mélanger de l'inventé dans une histoire vraie.
- Options ajoutées : `ville` → `socle` (socle de statue, acteur avec `y:.5`) ; `pont` → `sans` (sans la baguette) ; `plage` → `vide` (sans galets ni pierre) ; `route` → `px` (position du panneau, -0.55 pour qu'il soit entier à l'écran).
- Les nombres s'écrivent sans espace dans `txt` (« 1300 km »), sinon ils sont coupés en fin de ligne.

## Cadrage
Rester entre x = -1,1 et 1,1 à une distance de caméra de 5. Le texte occupe le haut (jusqu'à 4 lignes) : pas de visage ni de panneau au-dessus de y ≈ 2,6. Accroche de 12 mots au plus, 7 à 9 scènes, 20 à 30 s, question ou émotion à la fin.

## Règles
- Uniquement des faits vrais, vérifiés sur au moins une source sérieuse ouverte et lue (pas seulement un titre). Si une version est contestée, le dire (« on raconte que », « il dit que ») ou ne pas l'utiliser.
- Aucun extrait, image, musique, logo ni personnage d'un film, d'un jeu ou d'une marque. Harry Potter : on raconte les coulisses, les lieux, le livre et le film ; on ne dessine pas les personnages. Blocs 3D : personnages originaux, sans le nom ni l'apparence de Roblox, Minecraft ou LEGO.
- Pas de texte recopié d'un livre.
- Pas de personne privée, pas de moquerie d'une personne réelle, pas de contenu violent ou choquant.
