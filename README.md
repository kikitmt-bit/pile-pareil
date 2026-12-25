# Chips

(Le jeu s'appelait Pile Pareil jusqu'au 24/12/2026 : le dépôt, l'adresse et l'identifiant interne `pile-pareil` n'ont pas changé.)

Un jeu d'équipes pour la famille : une phrase à finir (« Les chats détestent ___ », « Un robot célèbre », « Quand on est vieux, on perd ___ »), et toute l'équipe doit donner la même réponse sans se concerter.

En ligne : https://kikitmt-bit.github.io/pile-pareil/ (grand écran : `/tv`, un seul appareil : `?solo`)

## Les règles
- De 2 à 12 joueurs. Équipes de 2 ou 3 à partir de 4 joueurs ; à 3, un Juge contre les deux autres (5 pénalités et il a perdu) ; à 2 (ou à 2 ou 3 autour d'un seul écran), on joue ensemble avec cinq ratés possibles : avant chaque carte on choisit sa valeur (1, 2 ou 3 points), et l'Éclair est un bonus qui tombe au hasard (réussie, elle efface un raté ; ratée, on ne perd rien).
- L'équipe suivante lit la phrase et juge. **À voix haute** (« 3, 2, 1, GO » avec quatre bips, tout le monde répond à GO) ou **en écrivant** (en secret, marche à distance).
- Pareil : la carte est gagnée. On encaisse, ou on tente la suivante, dont on voit déjà la valeur (1, 2, 3 points ou Éclair). Raté : on perd toutes les cartes du tour. Première équipe à 7 points.
- À 3, chaque carte coûte une pénalité, quelle que soit sa couleur : elle est annoncée Facile, Moyenne ou Corsée, pas en points.
- Éclair : quatre phrases d'affilée, chacune avec un décompte plus rapide, 1 point. Joker : rendre une carte encaissée pour dire la première lettre de son mot (pas sur les choix ni les chiffres).

## Les fichiers
- `js/prompts.js` : les phrases, toutes écrites pour ce jeu, par niveau. **Pas de questions fermées** (« A ou B ? », oui ou non) : à peine une poignée, absurdes, dans la liste `debat`, et jamais à deux joueurs, tout comme « Qui ici… ». `___` marque le trou, `#` un nombre, `@` un prénom de joueur, `^` une référence de grands (retirée avec « Avec des enfants »).
- `js/engine.js` : les règles et la comparaison des réponses (accents, articles, pluriels, chiffres, petites fautes).
- `js/host.js` : l'arbitre. Un seul appareil applique les règles ; s'il disparaît, un autre prend le relais.
- `js/net.js` : la synchronisation Firebase, sur la même base que Le Siècle Noir et Mots Louches. `js/localnet.js` : le même réseau dans un seul navigateur, pour `?solo` et pour tester (`?local=Nom`).
- `js/main.js`, `css/style.css` : les écrans. `js/socks.js` : les marionnettes, chaussettes et cartes. `js/fx.js` : les animations. `js/sound.js` : les sons et la musique, fabriqués par le navigateur.
- `css/fonts/` : les deux polices (Lilita One et Nunito, licence OFL), servies par le jeu.
- **Tester** : `python tests/test.py` (Chrome + Playwright), dix parties, trois à la fois (`ENSEMBLE=4` pour quatre).
- **L'univers** : des marionnettes en chaussette crient « Chips ! » dans une bulle, et cette bulle est le logo (`logo()` dans `js/socks.js`). Gagné : la bulle, des chaussettes et des chips qui volent. Raté : le ciel se couvre et il pleut.
- **Clavier d'iPhone** : il recouvre la page sans la réduire. `squeeze()` dans `js/main.js` resserre alors le jeu dans la partie visible (classe `kb`).
- **Images** : `python tools/images.py` refait les icônes et `og.jpg`.
- Pas d'étape de fabrication : il suffit de publier le dossier sur GitHub Pages.
