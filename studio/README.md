# Studio des vidéos « Histoires Vraies »

Vidéos verticales 1080×1920 en 3D (three.js dans Chromium), musique et bruitages synthétisés. Aucun extrait. Voix du narrateur gratuite (voir plus bas).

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
- Lot 5 : nouveaux décors `mine` (galerie de mine ; options `noir`, `foret` + `t0` = foret qui perce le plafond, `maison` = maison creusée dans la roche, `eglise`) et `atacama` (désert sans arbres ; options `forage`, `camp`, `drapeaux` (Chili), `capsule` + `t0`/`tc`, `tas` = tas de terre, `cheminees`, `panneau`/`px`, `seed`). `grande_salle` → `repas` (table centrale garnie), `pourri` (plats gâtés + mouches).
- Les nombres s'écrivent sans espace dans `txt` (« 1300 km »), sinon ils sont coupés en fin de ligne.

## Voix du narrateur (depuis le 1er janvier 2027 : Adel veut du son, gratuit et bon)
- sherpa-onnx doit rester en version 1.x (`pip install "sherpa-onnx<2"`) : la 2.0 ne lit plus le français sans lexique (« phoneme_codepoints is empty »). `voix.py` installe la bonne version.
- Chaque vidéo est lue par une voix gratuite : Piper `fr_FR-tom-medium`, un modèle libre téléchargé depuis GitHub au premier rendu (`pip install sherpa-onnx soundfile` se fait tout seul). Aucun crédit ElevenLabs.
- `rendu.mjs` appelle `voix.py`, allonge chaque scène à la durée de sa phrase et `son.py` baisse la musique sous la voix. `voix:false` sur une vidéo pour la couper, `vitesse` pour le débit (1.05 par défaut).
- La voix lit `txt`. Mettre `voix:"…"` sur une scène pour dire autre chose que le texte affiché : nom étranger, chiffre ambigu, phrase trop sèche (« Elsie reste. Seule » → « Elsie reste, toute seule. »).
- Prononciation : corriger les noms dans la table `DIRE` de `voix.py`, écrits à la française (potteur, grinnte, orégon). `python3 voix.py out/ID_voix.json --texte` montre le texte lu. Un nom qui résiste (Newsround) : le contourner avec `voix:`.
- Contrôle : après le rendu, chaque fichier `out/voix/ID_k.wav` doit durer environ 1 s pour 16 à 19 caractères ; beaucoup plus court = phrase coupée, à refaire.

## Cadrage
Rester entre x = -1,1 et 1,1 à une distance de caméra de 5. Le texte occupe le haut (jusqu'à 4 lignes) : pas de visage ni de panneau au-dessus de y ≈ 2,6. Accroche de 12 mots au plus, 7 à 9 scènes, 20 à 30 s, question ou émotion à la fin.

## Règles
- Uniquement des faits vrais, vérifiés sur au moins une source sérieuse ouverte et lue (pas seulement un titre). Si une version est contestée, le dire (« on raconte que », « il dit que ») ou ne pas l'utiliser.
- Aucun extrait, image, musique, logo ni personnage d'un film, d'un jeu ou d'une marque. Harry Potter : on raconte les coulisses, les lieux, le livre et le film ; on ne dessine pas les personnages. Blocs 3D : personnages originaux, sans le nom ni l'apparence de Roblox, Minecraft ou LEGO.
- Pas de texte recopié d'un livre.
- Pas de personne privée, pas de moquerie d'une personne réelle, pas de contenu violent ou choquant.
