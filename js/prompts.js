// Les phrases des cartes, toutes écrites pour Pile Pareil.
// LA RÈGLE (Kiki, 23/12) : simple, oui ; évident, non. Une carte n'a sa place ici que si deux personnes autour de la table
// peuvent répondre deux choses différentes. « Ali Baba et les quarante ___ » : tout le monde dit pareil, il n'y a pas de jeu, poubelle.
// Le mieux : les cartes où chaque génération a sa réponse (« Patrick ___ », « Un robot célèbre »).
//   n1 (1 point)  : deux choix, ou deux ou trois réponses qui se battent
//   n2 (2 points) : beaucoup de réponses tentantes, ou une référence qui dépend de l'âge
//   n3 (3 points) : il faut vraiment penser comme les autres (chiffres, avis, imagination)
//   flash         : un début de mot ou de phrase qui a plusieurs suites, du tac au tac, quatre d'affilée
// « ___ » marque le trou. Pour ajouter une phrase : une ligne entre guillemets, au bon niveau. Un signe au début précise le genre :
//   # une réponse en chiffres   @ une réponse qui est un des joueurs   ^ une référence de grands (retirée en version enfants)
// « Chien ou chat ? » donne deux boutons tout seul. Pour d'autres boutons : « Ma question ? [oui|non] ».

export const PACKS = {
  n1: [
    // deux choix
    "Chien ou chat ?", "Plage ou montagne ?", "Sucré ou salé ?", "Mer ou piscine ?", "Pizza ou burger ?", "Été ou hiver ?",
    "Douche ou bain ?", "Lève-tôt ou couche-tard ?", "Crêpe ou gaufre ?", "Livre ou film ?", "Voler ou être invisible ?", "Riche ou célèbre ?",
    "Chocolat noir ou chocolat au lait ?", "Ketchup ou mayonnaise ?", "Noël ou anniversaire ?", "Pâtes ou riz ?", "Frites ou purée ?", "Ville ou campagne ?",
    "Trop chaud ou trop froid ?", "Croissant ou pain au chocolat ?", "Pain au chocolat ou chocolatine ?", "Camping ou hôtel ?", "Vanille ou chocolat ?", "Lundi matin ou dimanche soir ?",
    "Dinosaure ou dragon ?", "Vampire ou loup-garou ?", "Pirate ou chevalier ?", "Sorcière ou fée ?", "Vélo ou trottinette ?", "Miel ou confiture ?",
    "Train ou avion ?", "Moustique ou araignée ?", "Clown ou magicien ?", "Parler aux animaux ou lire dans les pensées ?", "Vivre dans le passé ou dans le futur ?", "Oublier son téléphone ou ses clés ?",
    "Danser ou chanter ?", "Raclette ou fondue ?", "Bonbons ou chocolat ?", "Lion ou tigre ?", "Pop-corn sucré ou salé ?", "Manger une araignée ou un ver de terre ?",
    "Gagner au jeu ou s'amuser ?", "Faire la vaisselle ou passer l'aspirateur ?", "Chaussettes ou pieds nus ?", "Astérix ou Tintin ?", "Tom ou Jerry ?", "Batman ou Superman ?",
    "Mario ou Sonic ?", "Lego ou Playmobil ?", "Star Wars ou Harry Potter ?", "Uno ou Monopoly ?", "Appeler ou envoyer un message ?", "Papi ou mamie ?",
    "Glace en cornet ou en pot ?", "Le premier ou le dernier carré de chocolat ?", "Trop tôt ou trop tard ?", "Un mois sans téléphone ou un mois sans dessert ?",
    "Combattre un canard géant ou cent petits chevaux ?", "Avoir trois bras ou trois jambes ?", "Dormir côté mur ou côté bord ?", "^Beatles ou Rolling Stones ?", "^Johnny ou Goldman ?", "^De Funès ou Bourvil ?",
    // oui ou non
    "De l'ananas sur la pizza ? [oui|non]", "Les fantômes existent-ils ? [oui|non]", "Faut-il finir son assiette ? [oui|non]", "Peut-on manger une pizza au petit-déjeuner ? [oui|non]", "Le chien a-t-il le droit de dormir sur le lit ? [oui|non]", "Peut-on porter un bonnet à l'intérieur ? [oui|non]",
    "Les plantes nous entendent-elles ? [oui|non]", "Peut-on tricher un tout petit peu aux cartes ? [oui|non]", "Un poisson rouge s'ennuie-t-il ? [oui|non]", "Les extraterrestres existent-ils ? [oui|non]", "Faut-il laisser gagner les enfants ? [oui|non]", "Peut-on mettre des chaussettes avec des sandales ? [oui|non]",
    "Le fromage, ça se mange au goûter ? [oui|non]", "Peut-on reprendre un bonbon tombé par terre ? [oui|non]", "Les chats nous aiment-ils vraiment ? [oui|non]", "Faut-il faire son lit tous les matins ? [oui|non]", "Peut-on ouvrir les cadeaux avant minuit ? [oui|non]", "Dormir avec une peluche à trente ans ? [oui|non]",
    "Peut-on couper ses spaghettis ? [oui|non]", "Un hot-dog, c'est un sandwich ? [oui|non]", "Faut-il éplucher les carottes ? [oui|non]", "C'était mieux avant ? [oui|non]", "Peut-on revendre un cadeau de Noël ? [oui|non]", "Peut-on lire le message par-dessus l'épaule ? [oui|non]",
    "Le ketchup sur les pâtes ? [oui|non]", "Est-ce qu'on ronfle, dans cette famille ? [oui|non]", "Peut-on doubler à la boulangerie si on est pressé ? [oui|non]", "Mentir sur son âge, c'est grave ? [oui|non]", "La tomate ? [fruit|légume]", "Le papier toilette, la feuille se met ? [devant|derrière]",
    "Les céréales ou le lait, on verse quoi en premier ? [céréales|lait]", "Le bout du pain, on le ? [garde|mange]",
    // deux ou trois réponses qui se battent
    "Un animal de la ferme : ___", "Un animal à rayures : ___", "Un animal très lent : ___", "Un animal qui pique : ___", "Un animal énorme : ___", "Un animal minuscule : ___",
    "Un animal qui fait des bonds : ___", "Un oiseau noir : ___", "Un animal tout blanc : ___", "Un animal à grandes oreilles : ___", "Un animal qui fait peur : ___", "Un fruit rouge : ___",
    "Un fruit jaune : ___", "Un fruit d'été : ___", "Un légume vert : ___", "Le légume que les enfants détestent : ___", "Un parfum de glace : ___", "Une boisson gazeuse : ___",
    "Un plat avec du fromage fondu : ___", "Un dessert au chocolat : ___", "La meilleure confiture : ___", "Une spécialité bretonne : ___", "Une spécialité italienne : ___", "Une spécialité espagnole : ___",
    "Une spécialité belge : ___", "Une boisson chaude : ___", "Sur les crêpes, on met du : ___", "Au petit-déjeuner, on boit du : ___", "Sur la table de Noël, il y a toujours la : ___", "La sauce des frites : ___",
    "Le goûter préféré des enfants : ___", "Un truc qu'on trempe dans le café : ___", "Une forme de pâtes : ___", "Le meilleur bonbon : ___", "Le premier mot d'un bébé : ___", "Le cadeau classique pour maman : ___",
    "Le cadeau classique pour papa : ___", "Le meilleur jour de la semaine : ___", "La meilleure saison : ___", "Le plus beau mois de l'année : ___", "Une marque de voiture française : ___", "Un fast-food : ___",
    "Un fleuve français : ___", "Une grande ville américaine : ___", "La deuxième ville de France : ___", "Un sport avec une raquette : ___", "Un sport de combat : ___", "Un instrument à cordes : ___",
    "Un vêtement d'hiver : ___", "Un métier avec un uniforme : ___", "Un jeu de cartes : ___", "Un jeu de la cour de récré : ___", "En cas de panne de courant, on allume : ___",
    "Une partie du corps qui chatouille : ___", "Une couleur de cheveux : ___", "Une couleur de voiture : ___", "La couleur de la chance : ___", "La couleur de la jalousie : ___", "La plus belle couleur : ___",
    "Un pays où il fait froid : ___", "Un pays où il fait chaud : ___", "Un pays très loin : ___", "Une île pour les vacances : ___", "Un super-héros : ___",
    "Un légume qu'on met dans la soupe : ___", "Le meuble le plus confortable : ___", "Un truc qui fond : ___", "Un truc qui colle : ___", "Un truc qu'on gonfle : ___", "Un truc qui vole : ___",
    "Un truc tout mou : ___", "Sur la plage, on trouve des : ___", "Dans la salle de bain, il y a une : ___", "Dans une trousse, il y a un : ___",
    // un mot, deux idées
    "Si je dis « cheval », vous dites : ___", "Si je dis « souris », vous dites : ___", "Si je dis « tablette », vous dites : ___", "Si je dis « roi », vous dites : ___", "Si je dis « étoile », vous dites : ___",
    "Si je dis « glace », vous dites : ___", "Si je dis « bouchon », vous dites : ___", "Si je dis « avocat », vous dites : ___", "Si je dis « orange », vous dites : ___", "Si je dis « noix », vous dites : ___", "Si je dis « feuille », vous dites : ___",
    "Si je dis « baguette », vous dites : ___", "Si je dis « aiguille », vous dites : ___", "Si je dis « vague », vous dites : ___", "Si je dis « timbre », vous dites : ___", "Si je dis « clé », vous dites : ___", "Si je dis « puce », vous dites : ___",
    "Si je dis « mousse », vous dites : ___", "Si je dis « carte », vous dites : ___", "Si je dis « cœur », vous dites : ___", "Si je dis « croissant », vous dites : ___", "Si je dis « ballon », vous dites : ___",
    "Si je dis « tartine », vous dites : ___", "Si je dis « poire », vous dites : ___", "Si je dis « rayures », vous dites : ___", "Si je dis « minuit », vous dites : ___", "Si je dis « roue », vous dites : ___", "Si je dis « citron », vous dites : ___",
  ],

  n2: [
    // les joueurs
    "@Qui ici arrive toujours en retard ?", "@Qui ici est le plus gourmand ?", "@Qui ici parle le plus ?", "@Qui ici chante sous la douche ?", "@Qui ici a le plus de chaussures ?", "@Qui ici dort le plus ?",
    "@Qui ici ferait un bon président ?", "@Qui ici triche aux jeux ?", "@Qui ici pleure devant les films ?", "@Qui ici gagnerait une émission de survie ?", "@Qui ici se perd même avec un GPS ?", "@Qui ici cuisine le mieux ?",
    "@Qui ici est mauvais perdant ?", "@Qui ici perdrait sa tête si elle n'était pas attachée ?", "@Qui ici adopterait vingt chats ?", "@Qui ici rit le plus fort ?", "@Qui ici serait un excellent espion ?", "@Qui ici raconte les pires blagues ?",
    "@Qui ici finirait en prison par erreur ?", "@Qui ici passe le plus de temps sur son téléphone ?", "@Qui ici a peur des araignées ?", "@Qui ici mangerait le dernier biscuit sans rien dire ?", "@Qui ici deviendra célèbre ?", "@Qui ici danse le mieux ?",
    "@Qui ici danse le plus mal ?", "@Qui ici s'endort devant la télé ?", "@Qui ici serait le premier mangé par un ours ?", "@Qui ici garde le mieux un secret ?", "@Qui ici ne garde aucun secret ?", "@Qui ici est le vrai chef ?",
    // choc des générations : chacun a le sien
    "Une souris célèbre : ___", "Un chien célèbre : ___", "Un chat célèbre : ___", "Un ours célèbre : ___", "Un cheval célèbre : ___", "Un canard célèbre : ___",
    "Un lapin célèbre : ___", "Un cochon célèbre : ___", "Un singe célèbre : ___", "Un robot célèbre : ___", "Un détective célèbre : ___",
    "Un magicien célèbre : ___", "Un pirate célèbre : ___", "Un roi célèbre : ___", "Une reine célèbre : ___", "Un couple célèbre : ___", "Un duo célèbre : ___",
    "Un moustachu célèbre : ___", "Un barbu célèbre : ___", "Un chauve célèbre : ___", "Un roux célèbre : ___", "Une blonde célèbre : ___", "Un personnage tout vert : ___",
    "Un personnage tout bleu : ___", "Un personnage tout jaune : ___", "Un personnage tout rouge : ___", "Un personnage minuscule : ___", "Un personnage très fort : ___", "Un personnage avec un chapeau : ___",
    "Une princesse : ___", "Un méchant de dessin animé : ___", "Un héros de jeu vidéo : ___", "Le dessin animé de ton enfance : ___", "Un film avec un requin : ___",
    "Un film qui fait pleurer : ___", "Un film qui fait peur : ___", "Un film qu'on a vu dix fois : ___", "Un jeu vidéo : ___", "Un jouet culte : ___", "Le meilleur Disney : ___",
    "Un chanteur : ___", "Une chanteuse : ___", "Un footballeur : ___", "La chanson qui passe à tous les mariages : ___", "Une danse ridicule : ___", "Une chanson que tout le monde connaît : ___",
    "Une chanson qui énerve les parents : ___", "Un truc pour écouter de la musique : ___", "Une marque de baskets : ___", "L'application que tout le monde a : ___", "Un prénom de vieux monsieur : ___", "Un prénom de vieille dame : ___",
    "Un prénom à la mode : ___", "Un prénom qui fait années 80 : ___", "Un mot que seuls les jeunes disent : ___", "Un mot que seuls les vieux disent : ___", "Un objet qui n'existe plus : ___", "Un truc que mamie ne comprend pas : ___",
    "Un truc que les ados font toute la journée : ___", "Une phrase de papi : ___", "Un vêtement ringard : ___", "Une coiffure ringarde : ___", "Le goûter d'il y a trente ans : ___", "La pire musique du monde : ___",
    "Une star de la télé : ___", "Un Français célèbre : ___", "Un Américain célèbre : ___", "Le téléphone, ça sert surtout à ___", "Avant Internet, on s'occupait avec ___", "Pour draguer, avant, on envoyait ___",
    "À 18 ans, on rêve d'avoir ___",
    // un prénom, et chacun complète à sa façon
    "Harry ___", "Patrick ___", "Bob ___", "Charlie ___", "Louis ___", "Michael ___",
    "Tom ___", "Batman et ___", "Jack ___", "Bruno ___", "Elsa ___",
    "Léo ___", "Emma ___", "Jules ___", "Victor ___", "Albert ___", "Christophe ___",
    "Thierry ___", "Marie ___", "Pierre ___", "Jacques ___", "Charles ___", "Sophie ___",
    "Lara ___", "Kevin ___", "Jean ___", "Bruce ___",
    "^Michel ___", "^Alain ___", "^Gérard ___", "^Claude ___", "^Georges ___", "^Serge ___",
    "^Jean-Pierre ___", "^Jean-Jacques ___", "^Marilyn ___", "^Johnny ___", "^Florent ___", "^France ___",
    "^Catherine ___", "^Philippe ___", "^Bernard ___", "^Brigitte ___", "^Jean-Claude ___",
    // plusieurs réponses tentantes
    "Un animal qui sent mauvais : ___", "Le pire animal de compagnie : ___", "Un fromage qui sent fort : ___", "Le plat préféré des enfants : ___", "Un plat qu'on mange avec les doigts : ___", "Le plat du dimanche chez mamie : ___",
    "Le dessert de mamie : ___", "Le plat de la cantine : ___", "Une spécialité du Sud-Ouest : ___", "Le meilleur dessert : ___", "Une couleur triste : ___", "Un truc qui brille : ___",
    "Un truc qui pique : ___", "Un truc tout doux : ___", "Un truc pointu : ___", "Un truc qui sent bon : ___", "Un truc qui sent mauvais : ___", "Un truc qu'on perd tout le temps : ___",
    "Un truc qu'on ne prête jamais : ___", "Un truc qui fait peur aux enfants : ___", "Un truc que tout le monde déteste : ___", "Un truc qui rend heureux : ___", "Un truc trop cher : ___", "Un truc qu'on achète et qu'on n'utilise jamais : ___",
    "Un truc qu'on fait en cachette : ___", "Un truc qui énerve papa : ___", "Un truc qui énerve maman : ___", "Un truc qu'on dit et qu'on ne fait jamais : ___", "Un truc qui prend trop de place : ___", "Un truc qui tombe toujours en panne : ___",
    "Un truc qu'on emprunte et qu'on ne rend pas : ___", "Le vêtement le plus confortable : ___", "Un métier dangereux : ___", "Un métier de rêve d'enfant : ___", "Le sport le plus ennuyeux à regarder : ___", "Le jeu de société qui finit en dispute : ___",
    "La pire matière à l'école : ___", "L'instrument le plus énervant chez le voisin : ___", "Un prénom de chien : ___", "Un prénom de chat : ___", "Un prénom de voisin : ___", "Un prénom de vache : ___",
    "Ce qu'on oublie toujours en vacances : ___", "Ce qu'on fait le dimanche : ___", "Ce qu'on crie quand on se cogne : ___", "Ce qu'on fait en premier le matin : ___", "Une ville au bord de la mer : ___", "La plus belle ville de France : ___",
    "Le plus beau pays du monde : ___", "Une bonne excuse pour arriver en retard : ___", "Une bonne excuse pour ne pas faire ses devoirs : ___", "La phrase préférée des profs : ___", "La phrase préférée des parents : ___", "Ce que dit un pirate : ___",
    "La nuit, le bruit qui fait peur : ___", "Un cadeau qu'on n'ose pas refuser : ___", "Un repas de flemme : ___", "La dispute classique en voiture : ___", "La dispute classique des frères et sœurs : ___", "Le sujet interdit au repas de Noël : ___",
    "Ce qu'on lit aux toilettes : ___", "Le plus gros mensonge des enfants : ___", "Le plus gros mensonge des parents : ___", "Ce qu'on regrette le lendemain : ___", "En pique-nique, on emporte ___", "Dans le frigo, il y a toujours ___",
    "Dans le sac de mamie, il y a ___", "Dans la boîte à gants, il y a ___", "Sous le lit, il y a ___", "Pour faire rire un bébé, on fait ___", "Pour se réconcilier, on offre ___", "Quand on a le hoquet, il faut ___",
    "Le samedi soir, on mange ___", "Au zoo, on va d'abord voir les ___",
    // si je dis
    "Si je dis « plage », vous dites : ___", "Si je dis « école », vous dites : ___", "Si je dis « chocolat », vous dites : ___", "Si je dis « pluie », vous dites : ___", "Si je dis « bleu », vous dites : ___", "Si je dis « vacances », vous dites : ___",
    "Si je dis « camping », vous dites : ___", "Si je dis « Bretagne », vous dites : ___", "Si je dis « Belgique », vous dites : ___", "Si je dis « Suisse », vous dites : ___", "Si je dis « Japon », vous dites : ___", "Si je dis « pomme », vous dites : ___",
    "Si je dis « banane », vous dites : ___", "Si je dis « lune », vous dites : ___", "Si je dis « prison », vous dites : ___", "Si je dis « château », vous dites : ___", "Si je dis « pyjama », vous dites : ___", "Si je dis « mariage », vous dites : ___",
    "Si je dis « dentiste », vous dites : ___", "Si je dis « bébé », vous dites : ___", "Si je dis « cochon », vous dites : ___", "Si je dis « patate », vous dites : ___", "Si je dis « fromage », vous dites : ___", "Si je dis « voisin », vous dites : ___",
    "Si je dis « police », vous dites : ___", "Si je dis « piscine », vous dites : ___", "Si je dis « Noël », vous dites : ___", "Si je dis « chaussette », vous dites : ___",
    // références de grands
    "^Un président français : ___", "^Un roi de France : ___", "^Un peintre célèbre : ___", "^Un écrivain français : ___", "^Un acteur français : ___", "^Une série culte : ___",
    "^Un tube de l'été : ___", "^Une émission de télé : ___", "^Un inventeur : ___", "^Un James Bond : ___", "^Un groupe de rock : ___", "^Un film de De Funès : ___",
    "^Une chanson de Johnny : ___", "^Un film qu'on repasse tous les ans à la télé : ___", "^Un présentateur télé : ___", "^Une publicité culte : ___",
  ],

  n3: [
    // des chiffres
    "#Combien de bises pour dire bonjour ?", "#Combien de minutes pour cuire des pâtes ?", "#Combien d'heures de sommeil par nuit ?", "#À partir de quel âge est-on vieux ?", "#L'âge pour avoir son premier téléphone :", "#À quelle heure se couche-t-on le samedi ?",
    "#L'heure idéale pour dîner :", "#La bonne température dans une maison :", "#Un chiffre entre 1 et 5 :", "#Un nombre entre 1 et 10 :", "#Un nombre entre 1 et 20 :", "#Un chiffre porte-bonheur :",
    "#Combien d'enfants dans une famille nombreuse ?", "#Combien de carrés de chocolat à la suite ?", "#Combien de minutes sous la douche ?", "#Combien de fois faut-il appeler les enfants à table ?", "#Combien de crêpes par personne ?", "#Combien de boules sur un cornet de glace ?",
    "#Combien de chaussettes perdues par an ?", "#De 1 à 10, la note du lundi :", "#De 1 à 10, la note de la raclette :", "#De 1 à 10, la note des épinards :", "#De 1 à 10, le bruit de cette famille :", "#Combien de cafés par jour, c'est trop ?",
    "#Combien d'amis faut-il pour déménager ?", "#Combien de chats, c'est trop de chats ?", "#Combien de jours de vacances pour être vraiment reposé ?", "#Le nombre idéal d'invités à table :", "#Combien de temps, en minutes, dure une bonne sieste ?", "#Combien d'oreillers sur un lit ?",
    "#Combien de photos par jour en vacances ?", "#Combien de bonbons avant d'avoir mal au ventre ?", "#Combien de minutes de retard sont encore polies ?", "#Combien d'œufs pour une omelette ?", "#L'âge du père Noël :", "#Combien de réveils pour se lever le lundi ?",
    "#Combien d'heures par jour sur le téléphone, c'est trop ?", "#À quel âge arrête-t-on de croire au père Noël ?", "#À quel âge devient-on vraiment adulte ?", "#Combien de fois par an faut-il appeler mamie ?", "#Le prix, en euros, d'une baguette idéale :",
    // des avis
    "Le meilleur fromage : ___", "La meilleure pizza : ___", "Le pire légume : ___", "Le plus beau métier : ___", "Le métier le plus ennuyeux : ___", "Le plus bel animal : ___",
    "Le plus joli mot de la langue française : ___", "Le mot le plus moche : ___", "La plus grande invention : ___", "Le pire défaut : ___", "La plus belle qualité : ___", "Le super-pouvoir le plus utile : ___",
    "Le super-pouvoir le plus inutile : ___", "L'animal qu'on aimerait être : ___", "Un truc qui ne sert à rien : ___", "Le meilleur conseil de mamie : ___", "La chose la plus chère du monde : ___", "Le plus beau cadeau : ___",
    "Le premier truc à sauver d'un incendie : ___", "Le truc le plus dur à dessiner : ___", "Le bruit le plus énervant : ___", "La pire odeur : ___", "La meilleure odeur : ___", "Le meilleur moment de la journée : ___",
    "Le meilleur âge de la vie : ___", "La pire corvée de la maison : ___", "La plus belle fête de l'année : ___", "Le pire cadeau de Noël : ___", "Le pire endroit pour tomber en panne : ___", "Le meilleur endroit pour une sieste : ___",
    "Le meilleur endroit pour se cacher dans la maison : ___", "Le dessert le plus surcoté : ___", "Le plat qu'on rate toujours : ___", "La meilleure excuse de tous les temps : ___", "Le mot qu'on dit trop souvent : ___", "L'objet le plus utile de la cuisine : ___",
    "La pire chanson à avoir dans la tête : ___", "Une chose à emporter sur une île déserte : ___", "La première chose à acheter en gagnant au loto : ___", "La pire chose à marcher dessus pieds nus : ___", "Le plus grand mystère de la maison : ___", "La plus belle chose au monde : ___",
    "Le truc que les jeunes ne savent plus faire : ___", "Le truc que les vieux ne savent pas faire : ___", "La plus belle année de l'histoire : ___", "Le meilleur chanteur de tous les temps : ___", "La pire mode de tous les temps : ___", "Le meilleur film de Noël : ___",
    "La plus belle chanson d'amour : ___", "Le personnage le plus agaçant de la télé : ___",
    // de l'imagination
    "La couleur du lundi : ___", "La couleur de la peur : ___", "La couleur du bonheur : ___", "Le goût de l'enfance : ___", "L'odeur des vacances : ___", "Ce que pense un poisson rouge : ___",
    "Le métier secret des chats : ___", "Le plat préféré d'un ogre : ___", "La peur secrète d'un lion : ___", "Le rêve d'une vache : ___", "Ce que fait le père Noël en juillet : ___", "Le prénom d'un dragon gentil : ___",
    "Le prénom d'un robot : ___", "Le prénom d'un extraterrestre : ___", "Si les vaches parlaient, elles diraient : ___", "Si les chats parlaient, ils diraient : ___", "Si les murs parlaient, ils diraient : ___", "Un géant se brosse les dents avec ___",
    "Où vont les chaussettes perdues ? ___",
    // des mots larges
    "Un arbre : ___", "Une fleur : ___", "Un poisson : ___", "Un meuble : ___", "Un oiseau : ___", "Un insecte : ___",
    "Une planète : ___", "Un métier : ___", "Un bonbon : ___", "Une épice : ___", "Un jouet : ___", "Une fête : ___",
    "Un mot qui rime avec « chat » : ___", "Un mot qui rime avec « maison » : ___", "Un mot qui rime avec « pain » : ___", "Un mot qui commence par Z : ___", "Un mot qui commence par K : ___", "Un animal qui commence par C : ___",
    "Un prénom qui commence par M : ___", "Un pays qui commence par A : ___", "Un fruit qui commence par P : ___", "Une ville qui commence par L : ___", "Un métier qui commence par P : ___", "Un mot de trois lettres : ___",
    "Si je dis « bof », vous dites : ___", "Si je dis « miam », vous dites : ___", "Si je dis « youpi », vous dites : ___", "Si je dis « bizarre », vous dites : ___", "Si je dis « famille », vous dites : ___", "Si je dis « demain », vous dites : ___",
    "Si je dis « forêt », vous dites : ___", "Si je dis « voyage », vous dites : ___", "Si je dis « cadeau », vous dites : ___", "Si je dis « secret », vous dites : ___", "Si je dis « grand-mère », vous dites : ___", "Si je dis « lundi », vous dites : ___",
    "^L'acteur qui jouerait papa au cinéma : ___", "^Un personnage historique à inviter à dîner : ___", "^Le meilleur film de tous les temps : ___", "^La plus belle chanson française : ___", "^Un scandale : ___", "^Le siècle où il faisait bon vivre : ___",
  ],

  flash: [
    // des mots qui ont plusieurs suites : il faut dire la même, tout de suite
    "Joyeux ___", "Bonne ___", "Bon ___", "Chou ___", "Croque ___", "Porte ___",
    "Pomme de ___", "Feu ___", "Brosse à ___", "Sac à ___", "Machine à ___", "Pot de ___",
    "Boule de ___", "Coup de ___", "Salle de ___", "Tapis ___", "Pain ___", "Casse ___",
    "Cache ___", "Tire ___", "Père ___", "Petit ___", "Grand ___", "Boîte à ___",
    "Verre de ___", "Tarte aux ___", "Fer à ___", "Roue de ___", "Carte ___", "Chambre ___",
    "Clé de ___", "Chaise ___", "Papier ___", "Eau ___", "Vin ___", "Poisson ___",
    "Fromage ___", "Crème ___", "Gâteau ___", "Fil ___", "Ours ___", "Tour ___",
    "Jeu de ___", "Chef ___", "Nuit ___", "Chat ___", "Chien ___", "Cheval ___",
    "Canard ___", "Vache ___", "Ceinture ___", "Lunettes de ___", "Maillot ___", "Bonnet ___",
    "Mot ___", "Faux ___", "Café ___", "Thé ___", "Soupe ___", "Pâte à ___",
    "Jus d' ___", "Jus de ___", "Bras ___", "Doigt ___", "Dent de ___", "Tête de ___",
    "Langue de ___", "Œil de ___", "Nez ___", "Cœur ___", "Peau de ___", "Fleur ___",
    "Point ___", "Star ___", "Super ___", "Loup ___", "Bain de ___", "Prof de ___",
    "Feuille de ___", "Bouteille de ___", "Sirop ___", "Lait ___", "Chapeau de ___", "Boucle d' ___",
    "Bateau ___", "Voiture de ___", "Château ___", "Ballon de ___", "Table ___", "Lampe de ___",
    "Couteau ___", "Serviette ___", "Chaud ___", "Papa ___", "Maman ___", "Frère ___",
    "Les yeux ___", "Beau ___", "Gros ___", "Mini ___", "Mille ___",
    // des comparaisons
    "Rouge comme une ___", "Fort comme un ___", "Dormir comme un ___", "Manger comme un ___", "Malin comme un ___", "Rapide comme ___",
    "Beau comme un ___", "Sale comme un ___", "Blanc comme ___", "Plat comme une ___", "Rond comme un ___", "Heureux comme un ___",
    "Bête comme ___", "Courir comme un ___", "Nager comme un ___", "Chanter comme une ___", "Pleurer comme une ___", "Léger comme une ___",
    "Gentil comme ___", "Vieux comme ___", "Noir comme ___", "Jaune comme un ___",
    "Grand comme un ___", "Un froid de ___", "Un temps de ___", "Une vie de ___", "Une mémoire de ___",
    // des débuts de phrases
    "Donner un coup de ___", "Perdre la ___", "Perdre son ___", "Tomber ___", "Avoir la ___", "Faire la ___",
    "Faire le ___", "Faire un ___", "Prendre un ___", "Prendre la ___", "Casser les ___", "Mettre la ___",
    "Tirer la ___", "Passer le ___", "Avoir mal au ___", "Avoir mal à la ___", "Avoir peur du ___", "Avoir envie de ___",
    "Vive les ___", "Vive la ___", "Allez les ___", "Attention à la ___", "Attention au ___", "Interdit de ___",
    "Défense d' ___", "Garde à ___", "Au secours, un ___", "Silence, on ___",
    "Fermer la ___", "Ouvrir la ___", "Lancer un ___", "Raconter des ___", "Sauter dans les ___", "Monter sur le ___",
    "Gagner au ___", "Avoir un trou dans la ___", "Je t'aime ___", "Oh, la belle ___",
    // des titres et des chansons
    "La petite ___", "Le petit ___", "Le roi ___", "La Belle ___", "Les trois ___", "Mon beau ___",
    "Peter ___", "La reine ___", "Le monde de ___", "Il était un petit ___",
    "La guerre des ___", "Le Chat ___", "Le bal des ___", "Au bord de la ___",
    "L'île ___", "Les aventures de ___", "Le tour du ___", "La vie est ___",
  ],

  // Piment (2 points) : entre grands, à cocher dans les réglages
  piment: [
    "Le premier rendez-vous idéal : ___", "Le pire endroit pour un premier baiser : ___", "La pire phrase pour draguer : ___", "Le métier le plus sexy : ___", "La partie du corps la plus sexy : ___", "Le prénom le plus séduisant : ___",
    "Ce qu'on cache dans la table de nuit : ___", "Le cocktail qui fait des dégâts : ___", "L'alcool des soirées étudiantes : ___", "Un gros mot pas trop méchant : ___", "Le gros mot préféré des Français : ___", "Le pire endroit pour une envie pressante : ___",
    "Si je dis « bisou », vous dites : ___", "Si je dis « Saint-Valentin », vous dites : ___", "Si je dis « gueule de bois », vous dites : ___", "Si je dis « ex », vous dites : ___", "Le film à regarder en amoureux : ___", "Le pire cadeau de Saint-Valentin : ___",
    "Une appli de rencontre : ___", "Le pire surnom amoureux : ___", "Le vêtement le plus sexy : ___", "Le vêtement qui tue l'amour : ___", "Le plus gros mensonge raconté aux parents : ___", "Ce qui ruine un premier rendez-vous : ___",
    "#Combien de verres avant de danser ?", "#Combien de rendez-vous avant le premier baiser ?", "#À quelle heure finit une bonne soirée ?", "@Qui ici a déjà dansé sur une table ?", "@Qui ici écrit encore à son ex ?", "@Qui ici a le plus de dossiers ?",
    "@Qui ici finit toujours la soirée en dernier ?", "@Qui ici drague le plus mal ?", "Lumière allumée ou éteinte ?", "Vin rouge ou vin blanc ?", "Peut-on rester ami avec son ex ? [oui|non]", "Peut-on regarder le téléphone de l'autre ? [oui|non]",
    "Peut-on péter devant l'autre ? [oui|non]", "Embrasser au premier rendez-vous ? [oui|non]", "Le remède contre la gueule de bois : ___", "Ce qu'on dit quand on a trop bu : ___",
  ],
};
