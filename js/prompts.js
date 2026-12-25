// Les phrases des cartes, toutes écrites pour Chips.
// LA RÈGLE (Kiki, 23/12) : simple, oui ; évident, non. Une carte n'a sa place ici que si deux personnes autour de la table
// peuvent répondre deux choses différentes. « Ali Baba et les quarante ___ » : tout le monde dit pareil, il n'y a pas de jeu, poubelle.
// LA RÈGLE (Kiki, 25/12) : pas de questions fermées. « Camping ou hôtel ? », oui ou non : on tire à pile ou face, ce n'est pas drôle.
// Le mieux : un cliché du quotidien à finir (« À la piscine, l'eau est toujours ___ »), un avis tranché, un choc des générations.
//   n1 (1 point)  : deux ou trois réponses qui se battent ; une bonne équipe tombe d'accord une fois sur deux
//   n2 (2 points) : plusieurs réponses tentantes, ou une référence qui dépend de l'âge ; une fois sur trois
//   n3 (3 points) : il faut vraiment penser comme les autres (chiffres, imagination) ; une fois sur cinq
//   flash         : quatre d'affilée, donc une suite qui vient toute seule… et un piège à côté (« La Belle et ___ »)
//   debat         : les rares choix fermés, absurdes, un toutes les dix cartes à 1 point environ, jamais à deux joueurs
// « ___ » marque le trou. Pour ajouter une phrase : une ligne entre guillemets, au bon niveau. Un signe au début précise le genre :
//   # une réponse en chiffres   @ une réponse qui est un des joueurs   ^ une référence de grands (retirée en version enfants)
// « Ma question ? [oui|non] » donne deux boutons.

export const PACKS = {
  n1: [
    // les gens, les bêtes et les choses, tels qu'on les connaît
    "Les chats détestent ___", "Les pigeons sont ___", "Les clowns, ça fait ___", "Les bébés sentent ___", "Un bébé, ça pleure et ça ___", "Les petits chiens sont souvent ___",
    "Les vieux conduisent ___", "Les ados passent leur vie sur ___", "Les pompiers sont ___", "Les profs sont toujours ___", "Les trains sont toujours ___", "Les Parisiens sont toujours ___",
    "Les Bretons adorent ___", "Les Anglais boivent ___", "Les Français râlent ___", "Les Français sont champions du monde de ___", "Les mannequins mangent ___", "Les végétariens mangent ___",
    "Les rappeurs portent tous ___", "Les influenceurs vivent à ___", "Les tontons racontent des ___", "Les politiciens sont tous ___", "Les moustiques piquent toujours ___", "Les chèvres mangent ___",
    "Les fantômes portent ___", "Les extraterrestres sont ___", "Les pirates ont tous ___", "Les sorcières ont ___", "Les princesses sont toujours ___", "Les licornes font des ___",
    "Les Vikings avaient ___", "Les Romains portaient ___", "Les cow-boys ont tous ___", "Un vampire a peur de ___", "Le plat préféré d'un zombie : ___", "Un escargot, c'est ___",
    "Les huîtres, c'est ___", "Le camembert, ça ___", "Le sport, c'est ___", "Les maths, c'est ___", "La vaisselle, c'est ___", "La Poste, c'est ___",
    "^Les impôts, c'est ___", "La tour Eiffel, c'est ___", "Paris, c'est beau, mais c'est ___", "Un sandwich à la gare, c'est ___", "Le mois de novembre, c'est ___", "Le lundi, on est ___",
    "Le Père Noël est ___", "Le Père Noël habite ___", "La petite souris apporte ___", "Obélix est ___", "Shrek est ___", "Tintin a ___",
    "Harry Potter a ___", "Dark Vador est ___", "Voldemort n'a pas de ___", "Barbie est ___", "Napoléon était ___", "^Jeanne d'Arc a fini ___",
    "^James Bond boit ___", "Céline Dion chante ___", "Les Schtroumpfs sont ___", "Le loup a mangé ___", "Cendrillon a perdu ___", "Pinocchio, quand il ment, a ___",
    // quand, où, comment
    "Quand on éternue, on dit ___", "Quand on a peur, on ___", "Quand on est malade, on reste ___", "Quand on tombe, on ___", "Quand il neige, on fait ___", "Quand on fait une bêtise, on dit que c'est ___",
    "Quand on est vieux, on a mal ___", "Quand on est vieux, on perd ___", "Quand on rate un truc, on dit ___", "Quand on se cogne, on crie ___", "Avant de dormir, on dit « bonne nuit » et ___", "Quand on a trop mangé, on a envie de ___",
    "À la piscine, l'eau est toujours ___", "À la montagne, on fait ___", "À la campagne, ça sent ___", "À la mer, on ramasse des ___", "À l'hôpital, la nourriture est ___", "À la cantine, on mange toujours ___",
    "À un mariage, il y en a toujours un qui ___", "Dans un lit à deux, il y en a toujours un qui ___", "Au cinéma, il y a toujours quelqu'un qui ___", "Au barbecue, papa brûle toujours ___", "Au restaurant, on regarde d'abord ___", "À la caisse, on choisit toujours la file la plus ___",
    "Au poker, il faut savoir ___", "Au stade, on crie ___", "À table, il ne faut jamais parler de ___", "Dans un film d'horreur, il ne faut jamais ___", "Dans un film d'amour, à la fin, ils ___", "Dans un western, il y a toujours ___",
    "Dans un canapé, on retrouve des ___", "Derrière le frigo, il y a ___", "Au grenier, il y a ___", "À la cave, il y a ___", "Dans une barbe, on retrouve des ___", "Dans le nombril, on trouve ___",
    "Dans les oreilles, on met ___", "Dans le nez, on met ___", "Entre les dents, on a souvent ___", "Sur la Lune, il y a ___", "Sur une île déserte, on mange ___", "Dans une trousse, il y a ___",
    "Dans l'ascenseur, on regarde ___", "Sur les crêpes, on met ___", "Le matin, on est ___", "Le matin de Noël, on a ___", "Le 1er janvier, on ___", "En hiver, on met ___",
    // sans quoi ce n'est plus pareil
    "Un apéro sans ___", "Un burger sans ___", "Une raclette sans ___", "Un anniversaire sans ___", "Un mariage sans ___", "Un Noël sans ___",
    "Un été sans ___", "Un café sans ___", "Un 14 Juillet sans ___", "Un dimanche sans ___",
    // le goût des choses
    "Des pâtes au ___", "Une crêpe au ___", "Un sandwich au ___", "Une omelette aux ___", "Une glace à la ___", "Un sirop de ___",
    "Une soupe de ___", "Le meilleur goût de chips : ___", "La sauce des frites : ___", "Le meilleur bonbon : ___", "Un légume qui fait péter : ___", "Le légume que les enfants détestent : ___",
    "La pire chose sur une pizza : ___", "Un plat de flemme : ___", "Un plat avec du fromage fondu : ___", "Une spécialité belge : ___", "Une spécialité bretonne : ___", "Le plat préféré des enfants : ___",
    // ça
    "Ça tache : ___", "Ça pue : ___", "Ça glisse : ___", "Ça colle aux dents : ___", "Ça fait pleurer sans être triste : ___", "Ça porte bonheur : ___",
    "Ça porte malheur : ___", "Ça réveille toute la maison : ___", "Ça se perd tout le temps : ___", "Ça ronronne : ___", "Ça se mange avec les doigts : ___", "On le fait sous la douche : ___",
    "On le fait aux toilettes : ___", "On en met dans les cheveux : ___", "On en mange à Noël : ___", "On en boit quand il fait froid : ___",
    // celui qui l'emporte
    "L'animal le plus intelligent : ___", "L'animal le plus paresseux : ___", "L'animal le plus lent : ___", "Un animal énorme : ___", "Un animal noir et blanc : ___", "Un animal qui pique : ___",
    "Le jour où il ne se passe rien : ___", "La meilleure saison : ___", "Une couleur moche : ___", "La couleur de la chance : ___", "Le mot magique : ___", "Le pire mot de passe : ___",
    "Un sport de riches : ___", "Un sport de brutes : ___", "Un sport où on s'ennuie : ___", "Une langue impossible à apprendre : ___", "Un accent qui fait rire : ___", "Un mot d'italien : ___",
    "Un mot d'espagnol : ___", "Un pays où on mange bien : ___", "Un pays où on mange mal : ___", "Un pays où il fait froid : ___", "La ville où il pleut tout le temps : ___", "Une grande ville américaine : ___",
    "Un nom de famille bien français : ___", "Un prénom de vache : ___", "Le premier mot d'un bébé : ___", "Un mot qui fait rire les enfants : ___", "Une insulte de cour de récré : ___", "Ce qu'on dit à un chien : ___",
    "Un bruit gênant : ___", "Un cadeau nul : ___", "Un truc qu'on vole à l'hôtel : ___", "Un truc impossible à plier : ___", "Un truc impossible à monter soi-même : ___", "Un truc qu'on renifle avant de le remettre : ___",
    "Il ne faut jamais réveiller ___", "Pour être en forme, il faut ___", "Pour maigrir, il faut arrêter ___", "Pour avoir la paix, on dit ___", "Une résolution jamais tenue : ___", "On le cherche alors qu'on l'a dans la main : ___",
    // un début, et la suite vient toute seule… ou pas
    "Petit ___", "Pain ___", "Coup de ___", "Boîte à ___", "Carte ___", "Feu ___",
    "Fromage ___", "Vache ___", "Ours ___", "Château ___", "Table de ___", "Jeu de ___",
    "Super ___", "Mini ___", "Baby ___", "Allô, ___", "Ça va ___", "Papier ___",
    // un mot, deux idées
    "Si je dis « cheval », vous dites : ___", "Si je dis « souris », vous dites : ___", "Si je dis « glace », vous dites : ___", "Si je dis « bouchon », vous dites : ___", "Si je dis « avocat », vous dites : ___", "Si je dis « baguette », vous dites : ___",
    "Si je dis « puce », vous dites : ___", "Si je dis « mousse », vous dites : ___", "Si je dis « ballon », vous dites : ___", "Si je dis « allô », vous dites : ___", "Si je dis « Titanic », vous dites : ___", "Si je dis « Marseille », vous dites : ___",
    "Si je dis « Londres », vous dites : ___", "Si je dis « Mario », vous dites : ___", "Si je dis « saucisse », vous dites : ___", "Si je dis « citron », vous dites : ___", "Si je dis « roi », vous dites : ___", "Si je dis « clé », vous dites : ___",
  ],

  debat: [
    "Pain au chocolat ou chocolatine ?", "La tomate ? [fruit|légume]", "Le papier toilette, la feuille se met ? [devant|derrière]", "Les céréales ou le lait, on verse quoi en premier ? [céréales|lait]",
    "Pleurer du ketchup ou transpirer de la mayonnaise ? [ketchup|mayonnaise]", "Des orteils à la place des doigts, ou l'inverse ? [des orteils|l'inverse]", "Se battre contre un canard géant ou cent mini-chevaux ? [canard géant|mini-chevaux]", "Rire comme un cochon ou éternuer comme un éléphant ? [cochon|éléphant]",
    "Un pet dans l'ascenseur ? [on avoue|on se tait]", "Peut-on faire pipi dans la mer ? [oui|non]", "Peut-on remettre son slip à l'envers ? [oui|non]", "Chanter au lieu de parler, ou danser au lieu de marcher ? [chanter|danser]",
    "Sentir le fromage ou sentir le poisson ? [le fromage|le poisson]", "De l'ananas sur la pizza ? [oui|non]", "Un hot-dog, c'est un sandwich ? [oui|non]", "Avoir trois bras ou trois jambes ? [bras|jambes]",
    "Un chewing-gum tombé par terre, on le reprend ? [oui|non]", "Le dernier morceau de pizza ? [on demande|on le prend]",
  ],

  n2: [
    // les joueurs
    "@Qui ici arrive toujours en retard ?", "@Qui ici parle le plus ?", "@Qui ici chante sous la douche ?", "@Qui ici ferait un bon président ?", "@Qui ici triche aux jeux ?", "@Qui ici pleure devant les films ?",
    "@Qui ici se perd même avec un GPS ?", "@Qui ici cuisine le mieux ?", "@Qui ici est mauvais perdant ?", "@Qui ici adopterait vingt chats ?", "@Qui ici rit le plus fort ?", "@Qui ici raconte les pires blagues ?",
    "@Qui ici finirait en prison par erreur ?", "@Qui ici passe le plus de temps sur son téléphone ?", "@Qui ici mangerait le dernier biscuit sans rien dire ?", "@Qui ici danse le plus mal ?", "@Qui ici s'endort devant la télé ?", "@Qui ici serait mangé en premier par un ours ?",
    "@Qui ici ne garde aucun secret ?", "@Qui ici est le vrai chef ?", "@Qui ici survivrait à une attaque de zombies ?", "@Qui ici pourrait rejoindre une secte sans s'en rendre compte ?", "@Qui ici met trois heures à se préparer ?", "@Qui ici ronfle le plus fort ?",
    "@Qui ici dirait oui à n'importe quoi ?", "@Qui ici oublie tous les anniversaires ?", "@Qui ici ferait le pire des colocataires ?", "@Qui ici râle le plus ?",
    // on connaît tous quelqu'un
    "Les ninjas sont ___", "Les stars portent toujours ___", "Au Moyen Âge, les gens étaient ___", "Un frère, ça sert à ___", "Un enfant, c'est ___", "^Une belle-mère, c'est ___",
    "Mamie sent ___", "Mamie dit toujours ___", "Papi raconte toujours ___", "Papa, au volant, ___", "Maman crie toujours ___", "En bricolant, papa dit ___",
    "Les ados disent tout le temps ___", "Les gens riches ont tous ___", "Les gens qui courent le matin sont ___", "Le voisin du dessus ___", "Le pire voisin, c'est celui qui ___", "Le pire passager d'un avion : ___",
    "Le pire ami au restaurant, c'est celui qui ___", "Quand on est amoureux, on est ___", "Quand on s'ennuie, on ___", "Quand on gagne au loto, on ___", "Quand on est célèbre, on a ___", "Quand il pleut, on ___",
    "Au foot, quand on tombe, on ___", "Au travail, on déteste ___", "Chez le coiffeur, on parle de ___", "Chez le médecin, on attend ___", "Dans le train, on ___", "En voiture, les enfants demandent ___",
    "En vacances, on oublie toujours ___", "De vacances, on ramène ___", "À la plage, on a du sable dans ___", "Au fond de la piscine, il y a ___", "Au fond du jardin, il y a ___", "Au fond d'un cartable, il y a ___",
    "Dans le sac de mamie, il y a ___", "Dans la boîte à gants, il y a ___", "Sous le lit, il y a ___", "Dans le frigo, il y a toujours un vieux ___", "À Noël, on se dispute à cause de ___", "^À Noël, tonton est toujours ___",
    "En camping, on mange ___", "Le dimanche, on ___", "Le samedi soir, on mange ___", "Avant Internet, on ___", "Il ne faut jamais mélanger ___", "Une vie sans ___",
    "Un couple sans ___", "Une journée sans ___", "On fait tous ça, mais personne ne l'avoue : ___", "On vérifie trois fois avant de partir : ___", "Pour réussir dans la vie, il faut ___", "Pour se réconcilier, on offre ___",
    // le pire et le meilleur
    "Le pire animal de compagnie : ___", "Un animal idiot : ___", "Un animal moche : ___", "Un animal qu'on n'ose pas manger : ___", "L'animal le plus dangereux : ___", "Un animal trop mignon : ___",
    "Un métier de menteur : ___", "Un métier pour les bavards : ___", "Un métier dangereux : ___", "Un métier de rêve d'enfant : ___", "Un métier qui disparaîtra : ___", "Un sport qui n'en est pas un : ___",
    "Un instrument ridicule : ___", "L'instrument le plus énervant chez le voisin : ___", "Un vêtement ringard : ___", "Une coiffure ringarde : ___", "Une danse de mariage : ___", "Une danse ridicule : ___",
    "Le pire truc à mettre au micro-ondes : ___", "Le pire moment pour avoir envie de faire pipi : ___", "Le pire endroit pour croiser son prof : ___", "Le pire truc à oublier le jour de son mariage : ___", "Le pire repas de la cantine : ___", "La pire matière à l'école : ___",
    "Le meilleur dessert : ___", "Le plat du dimanche chez mamie : ___", "La plus belle ville de France : ___", "Une ville moche : ___", "Une bonne excuse pour arriver en retard : ___", "Une bonne excuse pour raccrocher : ___",
    "Une bonne excuse pour ne pas faire de sport : ___", "Une insulte de grand-mère : ___", "Une insulte du capitaine Haddock : ___", "Un mot d'allemand : ___", "Un mot d'anglais que tout le monde connaît : ___", "Un gros mot qui n'en est pas un : ___",
    "Un truc de vieux : ___", "Un truc de riche : ___", "Un truc qui énerve papa : ___", "Un truc qui énerve maman : ___", "Un truc qu'on fait en cachette : ___", "Un truc qu'on emprunte et qu'on ne rend jamais : ___",
    "Un truc qu'on achète et qu'on n'utilise jamais : ___", "Un truc qui tombe toujours en panne : ___", "Un truc qui se coince toujours : ___", "Un truc qu'on cache à ses parents : ___", "Un objet qui n'existe plus : ___", "Un truc que mamie ne comprend pas : ___",
    "Le plus gros mensonge des enfants : ___", "^Le plus gros mensonge des parents : ___", "La phrase préférée des profs : ___", "La phrase préférée des parents : ___", "La dispute classique en voiture : ___", "Le jeu de société qui finit en dispute : ___",
    // choc des générations : chacun a le sien
    "Une souris célèbre : ___", "Un chien célèbre : ___", "Un chat célèbre : ___", "Un ours célèbre : ___", "Un cochon célèbre : ___", "Un robot célèbre : ___",
    "Un détective célèbre : ___", "Un pirate célèbre : ___", "Un couple célèbre : ___", "Un moustachu célèbre : ___", "Un chauve célèbre : ___", "Un roux célèbre : ___",
    "Une blonde célèbre : ___", "Un personnage tout vert : ___", "Un personnage tout jaune : ___", "Un personnage tout bleu : ___", "Un super-héros nul : ___", "Le méchant qui fait le plus peur : ___",
    "Un film qui fait pleurer : ___", "Un film qui fait peur : ___", "Un film qu'on connaît par cœur : ___", "Le meilleur Disney : ___", "Une série interminable : ___", "Le meilleur jeu télé : ___",
    "Une chanson de karaoké : ___", "La chanson qui passe à tous les mariages : ___", "Une chanson qui rend fou : ___", "Un chanteur : ___", "Une chanteuse : ___", "Un footballeur : ___",
    "Un prénom de vieux monsieur : ___", "Un prénom de vieille dame : ___", "Un prénom de bourgeois : ___", "Un prénom à la mode : ___", "Un prénom de chien : ___", "Un prénom qui fait années 80 : ___",
    // un prénom, et chacun complète à sa façon
    "Harry ___", "Bob ___", "Charlie ___", "Michael ___", "Tom ___", "Batman et ___",
    "Bruno ___", "Victor ___", "Thierry ___", "Marie ___", "Pierre ___", "Lara ___",
    "Kevin ___", "Bruce ___", "Mister ___", "Docteur ___", "Capitaine ___", "Madame ___",
    "^Michel ___", "^Alain ___", "^Gérard ___", "^Claude ___", "^Serge ___", "^Jean-Pierre ___",
    "^Jean-Claude ___", "^Marilyn ___", "^Florent ___", "^France ___", "^Catherine ___", "^Bernard ___",
    // si je dis
    "Si je dis « plage », vous dites : ___", "Si je dis « école », vous dites : ___", "Si je dis « Bretagne », vous dites : ___", "Si je dis « Suisse », vous dites : ___", "Si je dis « Japon », vous dites : ___", "Si je dis « prison », vous dites : ___",
    "Si je dis « dentiste », vous dites : ___", "Si je dis « patate », vous dites : ___", "Si je dis « fromage », vous dites : ___", "Si je dis « voisin », vous dites : ___", "Si je dis « police », vous dites : ___", "Si je dis « chaussette », vous dites : ___",
    "Si je dis « camping », vous dites : ___", "Si je dis « moustache », vous dites : ___", "Si je dis « tonton », vous dites : ___", "Si je dis « vacances », vous dites : ___", "Si je dis « bizarre », vous dites : ___", "Si je dis « poney », vous dites : ___",
    // un début, et la suite dépend de chacun
    "Espèce de ___", "Et mon ___", "Attention, ___", "On n'est pas ___", "C'est pas ___", "Mon petit ___",
    "À table, ___", "Tais-toi et ___", "Ce soir, on ___", "Je t'aime ___", "T'as pas ___", "J'ai rien ___",
    "Gros ___", "Langue de ___", "Black ___", "Top ___", "Au secours, ___", "Prendre la ___",
    // références de grands
    "^Un président français : ___", "^Un acteur français : ___", "^Un humoriste : ___", "^Un tube de l'été : ___", "^Un James Bond : ___", "^Un film de De Funès : ___",
    "^Une chanson de Johnny : ___", "^Un film qu'on repasse tous les ans : ___", "^Un présentateur télé : ___", "^Une publicité culte : ___", "^Un groupe de rock : ___", "^Un chanteur mort : ___",
  ],

  n3: [
    // des chiffres
    "#Combien de bises pour dire bonjour ?", "#Combien de minutes pour cuire des pâtes ?", "#À partir de quel âge est-on vieux ?", "#À quel âge peut-on avoir un téléphone ?", "#À quelle heure se couche-t-on le samedi ?", "#L'heure idéale pour dîner :",
    "#Un nombre entre 1 et 10 :", "#Un chiffre porte-bonheur :", "#Combien d'enfants dans une famille nombreuse ?", "#Combien de carrés de chocolat à la suite ?", "#Combien de minutes sous la douche ?", "#Combien de crêpes par personne ?",
    "#Combien de chaussettes perdues par an ?", "#De 1 à 10, la note du lundi :", "#De 1 à 10, la note de la raclette :", "#De 1 à 10, la note des épinards :", "#Combien de cafés par jour, c'est trop ?", "#Combien d'amis faut-il pour déménager ?",
    "#Combien de chats, c'est trop de chats ?", "#Combien de minutes dure une bonne sieste ?", "#Combien de minutes de retard sont encore polies ?", "#À quel âge arrête-t-on de dormir avec son doudou ?", "#À quel âge devient-on vraiment adulte ?", "#Combien de fois par an faut-il appeler mamie ?",
    "#Combien de jours peut-on porter le même jean ?", "#Combien de secondes pour ramasser un biscuit tombé par terre ?", "#Combien de fois par semaine mange-t-on des pâtes ?", "#Combien de couvercles perdus dans la cuisine ?", "#Combien de paires de chaussures, c'est trop ?", "#Combien de réveils pour se lever le lundi ?",
    "#Combien de chips dans une poignée ?", "#Le prix d'un café en terrasse, en euros :", "#Le prix d'une baguette idéale, en euros :", "#Le prix d'une place de cinéma, en euros :", "#À quel âge faut-il quitter ses parents ?", "#Combien de personnes dans un ascenseur avant que ce soit gênant ?",
    // des avis
    "Le meilleur fromage : ___", "Le pire légume : ___", "Le légume le plus triste : ___", "Le plus beau métier : ___", "Le métier le plus ennuyeux : ___", "Un métier pour fainéant : ___",
    "Le mot le plus moche de la langue française : ___", "Un mot qu'on n'arrive jamais à écrire : ___", "Le mot qu'on dit trop souvent : ___", "La plus grande invention : ___", "L'invention qui a tout gâché : ___", "Le pire défaut : ___",
    "Le super-pouvoir le plus utile : ___", "Le super-pouvoir le plus nul : ___", "Un truc qui ne sert à rien : ___", "Un truc qu'on fait semblant d'aimer : ___", "Le meilleur conseil de mamie : ___", "La première chose à sauver d'un incendie : ___",
    "Le bruit le plus énervant : ___", "La pire odeur : ___", "La meilleure odeur : ___", "La pire corvée de la maison : ___", "Le pire cadeau de Noël : ___", "Le pire endroit pour tomber en panne : ___",
    "Le pire moment pour éternuer : ___", "Le pire métier en plein été : ___", "Le meilleur endroit pour se cacher dans la maison : ___", "Le plat qu'on rate toujours : ___", "La pire chanson à avoir dans la tête : ___", "Une chose à emporter sur une île déserte : ___",
    "La première chose à acheter en gagnant au loto : ___", "Le truc que les jeunes ne savent plus faire : ___", "Le truc que les vieux ne savent pas faire : ___", "La pire mode de tous les temps : ___", "Il ne faut jamais faire confiance à ___", "Les hommes ne savent pas ___",
    "Les femmes savent toujours ___", "Dans chaque famille, il y en a un qui ___", "Pour faire fuir un invité, on ___", "Pour impressionner quelqu'un, on ___", "Quand on ne sait pas danser, on ___", "Un repas sans fromage, c'est comme ___",
    // de l'imagination
    "La couleur du lundi : ___", "La couleur du bonheur : ___", "Le goût de l'enfance : ___", "L'odeur des vacances : ___", "Ce que pense un poisson rouge : ___", "Le métier secret des chats : ___",
    "Le film préféré d'un requin : ___", "La peur secrète d'un lion : ___", "Ce que fait le père Noël en juillet : ___", "Où vont les chaussettes perdues ? ___", "Un parfum de chips qui n'existe pas : ___", "Un nom pour un salon de coiffure : ___",
    "Un nom de bateau : ___", "Le prénom d'un escargot : ___", "Le prénom d'un chat snob : ___", "Le prénom d'un dragon gentil : ___", "Le prénom d'un robot : ___", "Un prénom de prof de sport : ___",
    "Un prénom de méchant : ___", "Si les vaches parlaient, elles diraient : ___", "Si les chats parlaient, ils diraient : ___", "Si les murs parlaient, ils diraient : ___", "Un géant se brosse les dents avec ___", "Un dinosaure, chez soi, ça mange ___",
    "Les robots vont ___", "La première chose que dirait un extraterrestre : ___",
    // des mots larges
    "Un arbre : ___", "Un poisson : ___", "Un insecte : ___", "Une planète : ___", "Un mot qui commence par Z : ___", "Un mot qui commence par K : ___",
    "Un mot qui rime avec « chaussure » : ___", "Un mot qui rime avec « mamie » : ___", "Un pays qui commence par A : ___", "Un métier qui commence par P : ___", "Un animal qui commence par C : ___", "Un prénom qui commence par M : ___",
    "Si je dis « bof », vous dites : ___", "Si je dis « miam », vous dites : ___", "Si je dis « famille », vous dites : ___", "Si je dis « demain », vous dites : ___", "Si je dis « secret », vous dites : ___", "Si je dis « lundi », vous dites : ___",
    "Si je dis « forêt », vous dites : ___", "Si je dis « grand-mère », vous dites : ___", "Si je dis « silence », vous dites : ___", "Si je dis « slip », vous dites : ___", "Si je dis « truc », vous dites : ___", "Si je dis « jamais », vous dites : ___",
    "^L'acteur qui jouerait papa au cinéma : ___", "^Un personnage historique à inviter à dîner : ___", "^Le meilleur film de tous les temps : ___", "^La plus belle chanson française : ___", "^Un scandale : ___",
  ],

  flash: [
    // à table
    "Croque ___", "Steak ___", "Moules ___", "Poulet ___", "Haricots ___",
    "Patate ___", "Pomme de ___", "Tarte aux ___", "Salade de ___", 
    "Vin ___", "Jus d'___", "Pâte à ___", 
    "Bœuf ___", "Chou ___", "Thé à la ___", "Coca ___", "Ice ___",
    // à la maison
    "Brosse à ___", "Sac à ___", "Machine à ___", "Fer à ___", "Moulin à ___", 
    "Pince à ___", "Canne à ___", "Lampe de ___", "Salle de ___", "Robe de ___",
    "Trousse de ___", "Couteau ___", "Lunettes de ___",
    "Maillot de ___", "Bonnet de ___", "Boucles d'___", "Boule de ___", 
    // dehors
    "Roue de ___", "Ceinture de ___", "Ticket de ___", "Voiture de ___", "Bateau ___", 
    "Marche ___", "Chasse ___", "Tour ___", 
    // les bêtes
    "Poisson ___", "Loup ___", "Chat ___", 
    "Une souris ___", "Tête de ___", "Dent de ___",
    // en famille
    "Père ___", "Grand ___", "Frère ___", "Joyeux ___",
    "Bon ___", "Bonne ___", "Vive le ___", "Vive la ___", 
    // comme
    "Dormir comme un ___", "Manger comme un ___", "Fort comme un ___", "Malin comme un ___", "Têtu comme une ___", "Rouge comme une ___",
    "Muet comme une ___", "Blanc comme ___", "Rapide comme ___", "Pleurer comme une ___", "Gros comme une ___", "Chanter comme une ___",
    "Sale comme un ___", "Beau comme un ___", "Bête comme ___", "Vieux comme ___", "Plat comme une ___",
    // toutes faites
    "Tomber dans les ___", "Avoir la tête dans le ___", "Il fait un froid de ___", "Il pleut des ___", "Avoir un cœur ___", "Être dans la ___",
    "Casser les ___", "Tirer la ___", "Jeter l'___", "Perdre la ___", 
    "Poser un ___", "Passer un coup de ___", "Avoir mal à la ___", "Marcher sur la ___",
    // ce qu'on dit
    "Silence, ___", "Interdit de ___", "Défense d'___",
    "Oh la ___", "C'est la ___", 
    "Passe-moi le ___", "Va te ___", "Range ta ___", "Ferme ta ___", "Retiens la ___",
    "Bouge ton ___", "À tes ___", "Nom d'un ___", "Nom d'une ___", 
    
    // jeux, sport
    "Carton ___", "Médaille d'___", "Allez les ___", "Qui ne saute pas n'est pas ___", "La Coupe du ___", "Le Tour de ___",
    "Saut à ___", "Ski de ___", "Ballon de ___", "Tir à ___", 
    // écrans et chansons
    "La Belle et ___", "Le Roi ___", "La Reine des ___", "Star ___", "Danse avec les ___", "La danse des ___",
    "Jurassic ___", "Astérix et ___", "Le Petit ___", "La Petite ___", "Les trois ___", "Les sept ___",
    "Spider ___", "Game ___", "Play ___", "Fort ___", "Secret ___",
    "Le juste ___", "Les feux de ___", "La guerre des ___", "Le monde de ___", "Les aventures de ___",
    "Happy ___", "New ___", "Hot ___", 
    "Dans la jungle, ___", "Sur le pont ___", "Il était un petit ___", "Au bord de la ___", "Mon beau ___", "^Les Bronzés font ___",
    "^Laurel et ___", "^Retour vers le ___", "^L'inspecteur ___", "^Allumer le ___", "^Black et ___",
  ],

  // Piment (2 points) : entre grands, à cocher dans les réglages
  piment: [
    "Le premier rendez-vous idéal : ___", "Le pire endroit pour un premier baiser : ___", "La pire phrase pour draguer : ___", "Le métier le plus sexy : ___", "La partie du corps la plus sexy : ___", "Le fruit le plus sexy : ___",
    "Un accent sexy : ___", "Ce qu'on cache dans la table de nuit : ___", "Le cocktail qui fait des dégâts : ___", "L'alcool des soirées étudiantes : ___", "Le gros mot préféré des Français : ___", "Un gros mot pas trop méchant : ___",
    "Le pire endroit pour une envie pressante : ___", "Si je dis « bisou », vous dites : ___", "Si je dis « Saint-Valentin », vous dites : ___", "Si je dis « gueule de bois », vous dites : ___", "Si je dis « ex », vous dites : ___", "Si je dis « menottes », vous dites : ___",
    "Le pire cadeau de Saint-Valentin : ___", "Une appli de rencontre : ___", "Un surnom amoureux ridicule : ___", "Le vêtement le plus sexy : ___", "Le vêtement qui tue l'amour : ___", "Ce qui ruine un premier rendez-vous : ___",
    "Le lendemain de fête, on ___", "Quand on a trop bu, on ___", "Au lit, il y en a toujours un qui ___", "Nu, on est tous ___", "Un sex-symbol : ___", "Le remède contre la gueule de bois : ___",
    "Une chose à ne jamais dire au lit : ___", "Un ex, ça sert à ___", "La taille, ça ___", "Après l'amour, on ___", "Les nudistes jouent au ___", "Un nom de boîte de nuit : ___",
    "#Combien de verres avant de danser ?", "#Combien de rendez-vous avant le premier baiser ?", "#À quelle heure finit une bonne soirée ?", "@Qui ici a déjà dansé sur une table ?", "@Qui ici écrit encore à son ex ?", "@Qui ici a le plus de dossiers ?",
    "@Qui ici finit toujours la soirée en dernier ?", "@Qui ici drague le plus mal ?", "Peut-on péter devant l'autre ? [oui|non]", "Peut-on rester ami avec son ex ? [oui|non]",
  ],
};
