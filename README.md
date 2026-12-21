# Pile Pareil

Jeu de soirée coopératif, de 3 à 9 joueurs, chacun sur son téléphone, sans rien installer : on crée une partie, on envoie le lien ou le code à 4 lettres.
Une phrase à compléter s'affiche (« Un fruit jaune… »), chacun écrit une réponse en secret, sans parler. Les réponses qui se rejoignent sont regroupées :
chaque joueur qui a au moins un jumeau rapporte 1 point ; tout le monde pareil = points doublés. Environ 2 minutes par phrase, 10 phrases par défaut.

En ligne : https://kikitmt-bit.github.io/pile-pareil/

- `js/prompts.js` : les phrases (toutes écrites pour ce jeu), rangées en paquets. Pour en ajouter : une ligne qui finit par « … ».
- `js/engine.js` : les règles, le regroupement des réponses (accents, articles, pluriels, petites fautes) et les points.
- `js/host.js` : l'arbitre. Un seul téléphone applique les règles ; s'il disparaît, un autre prend le relais.
- `js/net.js` : la synchronisation Firebase, sur la même base que Le Siècle Noir et Mots Louches. `js/localnet.js` : le même réseau entre onglets, pour tester (`?local=Nom`).
- `js/main.js`, `css/style.css` : les écrans. `js/faces.js` : les têtes des joueurs (dessinées en SVG).
- **Tester** : `python tests/test.py` (Chrome + Playwright) : le moteur, puis une partie complète à 3 joueurs dans 3 onglets.
- **Icônes** : `python tools/icons.py`.
- Pas d'étape de fabrication : il suffit de publier le dossier sur GitHub Pages.
