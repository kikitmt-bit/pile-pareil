# Pile Pareil

Jeu de soirée en équipes, de 3 à 9 joueurs, chacun sur son téléphone, sans rien installer : on crée une partie, on envoie le lien ou le code à 4 lettres.
2 ou 3 équipes de 2 ou 3 joueurs jouent chacune leur tour. L'équipe suivante lit une phrase (« Rouge comme une ___ », « Chien ou chat ? »),
et tous les joueurs de l'équipe qui joue écrivent leur réponse en secret, sans parler. Tous pareil : la carte est gagnée (1 à 3 points),
et l'équipe encaisse ou tente une carte de plus (si elle rate, elle perd tout ce tour). Première équipe à 7 points.
Cartes Turbo (4 expressions en 15 s chacune), joker (1 point contre la première lettre). À 3 joueurs : un Juge lit, 5 pénalités et on perd.

En ligne : https://kikitmt-bit.github.io/pile-pareil/

- `js/prompts.js` : les phrases (toutes écrites pour ce jeu), par niveau (1, 2, 3 points), cartes Turbo et piment. « ___ » marque le trou.
- `js/engine.js` : les règles et la comparaison des réponses (accents, articles, pluriels, chiffres, petites fautes).
- `js/host.js` : l'arbitre. Un seul téléphone applique les règles ; s'il disparaît, un autre prend le relais.
- `js/net.js` : la synchronisation Firebase, sur la même base que Le Siècle Noir et Mots Louches. `js/localnet.js` : le même réseau entre onglets, pour tester (`?local=Nom`).
- `js/main.js`, `css/style.css` : les écrans. `js/faces.js` : les têtes des joueurs (dessinées en SVG).
- **Tester** : `python tests/test.py` (Chrome + Playwright) : le moteur, puis une partie complète à 3 joueurs et une à 4, chacun dans son onglet.
- **Icônes** : `python tools/icons.py`.
- Pas d'étape de fabrication : il suffit de publier le dossier sur GitHub Pages.
