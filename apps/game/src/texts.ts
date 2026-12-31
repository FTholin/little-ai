import type { Color, Shape } from '@game/engine';
import type { StepEvent } from '@game/world3d';

type NameOf = (command: string) => string;

const SHAPES: Record<Shape, string> = {
  circle: 'rond',
  square: 'carré',
  'triangle-right': 'triangle',
  'triangle-up': 'triangle vers le haut',
  'triangle-down': 'triangle vers le bas',
  'half-circle-left': 'demi-rond gauche',
  'half-circle-right': 'demi-rond droit',
  'trapezoid-left': 'trapèze gauche',
  'trapezoid-right': 'trapèze droit',
};

/** Every text the player reads, in French first. */
export const texts = {
  level: (id: string) => `Niveau ${id}`,
  menu: 'Menu',
  home: 'Accueil',
  allLevels: 'Tous les niveaux',
  notKept: 'Ce navigateur ne garde pas ta progression. Elle sera perdue en fermant la page.',
  start: 'Commencer',
  continueLevel: (id: string) => `Continuer, niveau ${id}`,
  welcome: {
    title: 'Un bébé robot, un monde voilé, et toi.',
    text: 'Little AI vient de naître et ne sait rien du monde. Aide-le à le comprendre, un geste après l’autre.',
    play: 'Jouer',
    free: 'Gratuit, sans compte et sans installation',
    back: 'Little AI t’attendait.',
    backText: 'Ta partie est restée là où tu l’avais laissée.',
    resume: 'Continuer',
    menu: 'Accueil du jeu',
    how: 'On joue dans le noir, puis on allume la lumière',
    steps: {
      try: ['Essaie', 'Tu as des boutons, mais personne ne t’a dit ce qu’ils font.'],
      understand: ['Comprends', 'Repère ce qui revient et écris ta propre théorie.'],
      discover: ['Découvre', 'Allume la lumière et regarde en 3D ce que tu faisais.'],
    },
    guess: 'Je crois que…',
    room: 'Le robot en 3D dans une pièce, face à un mur',
    idea: 'Un bébé ne reçoit pas de mode d’emploi',
    ideaText: [
      'Il essaie, il ressent, il recommence. Olivier Georgeon a créé Little AI pour te mettre à sa place, et à celle d’un robot qui apprendrait de la même façon.',
      'L’idée vient de la recherche en intelligence artificielle développementale et des travaux de Jean Piaget.',
    ],
  },
  pitch: 'Un bébé robot, un monde voilé, et toi pour le comprendre.',
  seeStory: 'Revoir l’histoire',
  story: {
    title: 'Histoire',
    progress: (scene: number, scenes: number) => `Page ${scene} sur ${scenes}`,
    next: 'Suivant',
    skip: 'Passer',
    start: 'Commencer le niveau 0',
    scenes: [
      {
        title: 'Little AI vient de naître.',
        text: 'C’est un bébé robot. Il ne sait encore rien du monde, ni de son propre corps.',
      },
      {
        title: 'Toi non plus, tu ne vois rien.',
        text: 'Tu as des boutons, mais personne ne t’a dit ce qu’ils font. Il va falloir essayer.',
      },
      {
        title: 'Écoute ce qu’il ressent.',
        text: 'Un geste agréable donne des points, un geste désagréable en enlève. Offre-lui 10 points de bonheur.',
      },
    ],
  },
  map: {
    won: (moves: number) => `gagné, record de ${moves} coups`,
    best: (moves: number) => `${moves} coups`,
    open: 'ouvert',
    current: 'en cours',
    closed: 'fermé',
    coming: 'à\u00a0venir',
    closedLink: (id: string, before: string) =>
      `Le niveau ${id} est encore fermé. Gagne le niveau ${before} pour l’ouvrir.`,
    unknownLink: 'Ce niveau n’est pas encore disponible.',
    families: {
      regularities: ['Les régularités', 'Des suites de gestes qui font plaisir'],
      observing: ['Observer', 'Regarder le monde sans le toucher'],
      transforming: ['Transformer', 'Ranger son monde pour longtemps'],
      space: ['L’espace', 'Avancer, tourner, ne plus se cogner'],
      together: ['À deux', 'Danser avec un autre joueur'],
      objects: ['Les objets', 'Se souvenir de ce qu’on ne voit plus'],
    } satisfies Record<string, readonly [string, string]>,
  },
  pause: {
    title: 'Pause',
    resume: 'Reprendre',
    restart: 'Recommencer le niveau',
    home: 'Retour à l’accueil',
  },
  settings: {
    title: 'Réglages',
    sound: 'Cris du robot',
    volume: 'Volume',
    volumeValue: (percent: number) => `${percent}\u00a0%`,
    calm: 'Moins d’animations',
    progress: 'Ma progression',
  },
  /** Instructions that the player can read again. They never tell what a command does. */
  guide: {
    title: 'Aide',
    goal: 'Little AI ne te montre pas son monde. Essaie ses commandes, regarde ce qu’il ressent et cherche une suite de gestes qui lui plaît. Le niveau est gagné quand les dix dernières billes totalisent 10 points.',
    named:
      'Ici, les formes et les couleurs sont déjà choisies, et chaque bille porte ses points. Tu peux les changer.',
    unnamed:
      'Ici, rien n’a de forme ni de couleur, et les billes ne disent pas leurs points. À toi de les marquer pour t’y retrouver.',
    lit: 'La lumière est allumée : essaie chaque commande pour voir ce qu’elle fait vraiment. Fais glisser le monde pour tourner autour.',
    gestures: 'Les gestes',
    list: [
      ['Touche une commande', 'pour agir. Une bille s’ajoute au fil.'],
      ['Touche une bille', 'pour rejouer son geste. La suivante s’éclaire.'],
      ['Appuie longtemps', 'sur une commande ou une bille pour changer sa forme ou sa couleur.'],
      ['Fais glisser le fil', 'pour revoir tes anciens gestes.'],
      ['Au clavier', 'les chiffres jouent les commandes et les flèches parcourent le fil.'],
    ],
    resume: 'Je continue',
  },
  data: {
    help: 'Exporte-la dans un fichier pour la retrouver sur un autre appareil. Un fichier importé remplace la progression de celui-ci.',
    export: 'Exporter',
    import: 'Importer',
    erase: 'Tout effacer',
    eraseTitle: 'Tout effacer ?',
    eraseText:
      'Tes niveaux réussis, tes théories, tes formes et tes couleurs seront perdus. On ne pourra pas les retrouver.',
    eraseConfirm: 'Oui, tout effacer',
    cancel: 'Annuler',
    erased: 'Ta progression est effacée.',
    imported: 'Ta progression est importée.',
    refused: 'Ce fichier n’est pas une sauvegarde valide. Rien n’a changé.',
  },
  about: {
    title: 'À propos',
    origin: 'L’idée du jeu',
    originText: [
      'Un bébé apprend le monde en agissant : il essaie, il ressent, il recommence. Little AI te met à sa place, et à celle d’un robot qui apprendrait de la même façon.',
      'Cette idée vient de la recherche en intelligence artificielle développementale et des travaux de Jean Piaget.',
    ],
    credits: 'Crédits et licences',
    creditsText: [
      'Jeu original d’Olivier Georgeon, avec Michel Chourot, Jonathan Morgan, Jianyong Xue et Sergey Yarushev.',
      'Projet repris par Florian THOLIN, qui lui a donné une nouvelle version web et refait une beauté.',
      'Code du jeu sous licence MIT. Police Fredoka, sous licence SIL Open Font License 1.1. Interface construite avec React et monde en 3D avec three.js, sous licence MIT.',
    ],
    original: 'Voir l’application d’origine',
    code: 'Voir le code du jeu',
    privacy: 'Tes données',
    privacyText: [
      'Ta progression et tes théories restent dans ce navigateur. Le jeu ne demande pas de compte, ne te suit pas et n’envoie rien.',
      'Dans les réglages, tu peux l’exporter dans un fichier pour la retrouver sur un autre appareil, ou tout effacer.',
    ],
  },
  sound: 'Cris',
  look: 'Formes et couleurs',
  score: 'Score',
  scoreRule: 'avec les dix dernières billes',
  gauge: (gained: number, lost: number) =>
    `Points gagnés : ${gained}. Points perdus : ${lost}. Le but est un score de 10.`,
  shape: (shape: Shape | undefined) => (shape ? SHAPES[shape] : 'forme à choisir'),
  color: {
    white: 'blanc',
    green: 'vert',
    red: 'rouge',
    blue: 'bleu',
    orange: 'orange',
  } satisfies Record<Color, string>,
  commands: 'Commandes',
  command: (position: number, shape: string) => `Commande ${position}, ${shape}`,
  thread: 'Fil de billes',
  bead: (move: number, shape: string, color: string, points: string | null) =>
    `Bille ${move}, ${shape}, ${color}${points === null ? '' : `, ${points}`}`,
  suggested: 'bille proposée',
  present: 'Revenir au présent',
  /** One word for each result of the same mood. They never tell which result is better. */
  reaction: {
    pleasant: ['Il adore !'],
    neutral: ['Bof…', 'Tiens…', 'Hum…'],
    unpleasant: ['Aïe !', 'Ouille !'],
  },
  /** How a sentence calls a command. */
  commandName: (position: number, shape: Shape | undefined) => {
    const name = shape && SHAPES[shape];
    return name ? `le ${name}` : `la commande ${position}`;
  },
  waiting: 'Little AI attend ton premier geste.',
  announce: (move: number, shape: string, color: string, reaction: string, score: number) =>
    `Coup ${move} : ${shape}, ${color}. ${reaction} Score ${score}.`,
  won: 'Little AI est heureux !',
  wonIn: (id: string, moves: number) => `Niveau ${id} réussi en ${moves} coups.`,
  lastLevel: 'Tu as terminé tous les niveaux disponibles pour l’instant.',
  lightOn: 'Allumer la lumière',
  lightOff: 'Éteindre la lumière',
  replay: {
    start: 'La lumière est allumée. Touche une commande pour voir ce qu’elle fait vraiment.',
    explanation: 'Explication',
    picture: 'Le robot et son monde',
    loading: 'La lumière s’allume…',
    none: 'Pas de 3D ici : voici le monde en dessin.',
    robotView: 'Vue du robot',
    turnLeft: 'Tourner vers la gauche',
    turnRight: 'Tourner vers la droite',
    understood: 'J’ai compris',
    left: (names: readonly string[]) =>
      `À essayer encore : ${new Intl.ListFormat('fr').format(names)}.`,
    events: {
      pushAhead: 'Il avance et pousse la tuile ronde. C’est tout doux.',
      pushBehind: 'Il recule contre la tuile plate. Elle ne lui fait rien.',
      pushFacing: 'Il avance vers la tuile qu’il regarde. Il aime ça.',
      pushBackwards: 'Il recule sans regarder et se cogne à la tuile.',
      turnAround: 'Il se retourne, sans rien toucher.',
      pressRaised: 'Il saute sur la tuile levée. Elle s’enfonce, et l’autre se lève.',
      pressLowered: 'Il saute sur la tuile déjà enfoncée. C’est dur !',
      vanish: 'Il fait un grand saut, et les tuiles disparaissent.',
      arrive: 'Il change de côté. Le trajet le fatigue.',
      firstPush: 'Il pousse la tuile ronde. Quel délice ! Elle s’aplatit.',
      nextPush: 'Il pousse encore la même tuile. Elle est plate, il se cogne.',
      touchRound: 'Il touche la tuile sans la changer. Il sent la face ronde.',
      touchFlat: 'Il touche la tuile sans la changer. Il sent la face plate.',
      eatRound: 'Il mange la tuile du côté rond. C’est délicieux !',
      eatFlat: 'Il mange la tuile du côté plat. C’est très mauvais !',
      flipToRound: 'Il retourne la tuile. La face ronde est devant lui.',
      flipToFlat: 'Il retourne la tuile. La face plate est devant lui.',
      flipUnseen:
        'Il retourne la tuile sans la toucher. Il ne sait pas quelle face est devant lui.',
      passRound: 'Il pousse la tuile ronde. C’est tout doux ! Le carrousel tourne d’une tuile.',
      passFlat: 'Il pousse la tuile plate. Elle ne lui fait rien. Le carrousel tourne d’une tuile.',
      advance: 'Il avance d’une case. Quel plaisir\u00a0!',
      bump: 'Il avance et se cogne au mur. Il reste sur place.',
      turnLeft: 'Il fait un quart de tour vers sa gauche. Ça le fatigue.',
      turnRight: 'Il fait un quart de tour vers sa droite. Ça le fatigue.',
      feelFree: 'Il touche devant lui, sans bouger. La case est libre.',
      feelWall: 'Il touche devant lui, sans bouger. Il sent un mur.',
    } satisfies Record<StepEvent, string>,
    /** What the whole level was about, once every command has been tried. */
    worlds: {
      '0': (name) =>
        `Une tuile ronde devant, une tuile plate derrière : ${name('forward')} le fait avancer, ${name('backward')} le fait reculer.`,
      '1': (name) =>
        `Une tuile de chaque côté : ${name('goLeft')} le mène à gauche, ${name('goRight')} à droite. Il aime aller là où il regarde, et ${name('turnAround')} le retourne.`,
      '2': (name) =>
        `Deux tuiles liées : quand l’une s’enfonce, l’autre se lève. Il faut alterner ${name('leftTile')} et ${name('rightTile')}.`,
      '3': (name) =>
        `Deux tuiles liées, qu’il faut alterner : ${name('leftTile')} et ${name('rightTile')}. Après un saut, avec ${name('jump')}, les deux sont de nouveau levées.`,
      '4': (name) =>
        `Une tuile de chaque côté : ${name('goLeft')} pour la gauche, ${name('goRight')} pour la droite. Chacune n’est bonne qu’une fois, puis elle se regonfle quand il part. Il faut accepter le trajet.`,
      '5': (name) =>
        `Une tuile à deux faces : ${name('touch')} la touche, ${name('eat')} la mange, ${name('flip')} la retourne. Toucher d’abord évite les mauvaises surprises.`,
      '6': (name) =>
        `Le même monde qu’au niveau 5 : ${name('touch')} touche la tuile, ${name('eat')} la mange, ${name('flip')} la retourne. Cette fois, c’était à toi de tout nommer.`,
      '7': (name) =>
        `Une tuile à deux faces : ${name('touch')} la touche, ${name('eat')} la mange. La retourner avec ${name('flip')} ne coûte rien et montre l’autre face.`,
      '8': (name) =>
        `Une tuile à deux faces : ${name('eat')} la mange et ${name('flip')} la retourne, mais sans rien sentir. Il faut la toucher avec ${name('touch')} pour savoir.`,
      '9': (name) =>
        `Dix tuiles sur un carrousel : ${name('touch')} touche celle de devant, ${name('flip')} la retourne, ${name('move')} fait venir la suivante. Une tuile retournée le reste : il faut toutes les ranger du bon côté.`,
      '10': (name) =>
        `Le même carrousel qu’au niveau 9 : ${name('touch')} touche la tuile, ${name('flip')} la retourne, ${name('move')} fait venir la suivante. Ce que tu ranges reste rangé.`,
      '11': (name) =>
        `Une pièce de quatre cases, fermée par des murs : ${name('forward')} le fait avancer, ${name('turnLeft')} et ${name('turnRight')} le font tourner sur place. Une case, un quart de tour : il fait le tour de la pièce sans se cogner.`,
      '12': (name) =>
        `Un couloir de deux cases : ${name('forward')} le fait avancer, ${name('turnLeft')} et ${name('turnRight')} le font tourner sur place. Au bout, il lui faut deux quarts de tour pour repartir.`,
      '13': (name) =>
        `Un anneau de huit cases autour d’un mur : ${name('touchFront')} touche devant lui, ${name('forward')} le fait avancer, ${name('turnLeft')} et ${name('turnRight')} le font tourner. Deux cases tout droit, puis un quart de tour du bon côté.`,
      '14': (name) =>
        `Le même anneau qu’au niveau 13 : ${name('touchFront')} touche devant lui, ${name('forward')} le fait avancer, ${name('turnLeft')} et ${name('turnRight')} le font tourner. Toucher ne coûte rien, se cogner coûte cher.`,
    } as Readonly<Record<string, (name: NameOf) => string>>,
  },
  /** Three hints per level, from vague to precise. None of them gives the solution. */
  help: {
    ask: 'Indice',
    title: 'Un petit indice',
    resume: 'Je continue',
    next: 'Encore un indice',
    wait: (moves: number) =>
      `Joue encore ${moves} coup${moves > 1 ? 's' : ''} pour ouvrir l’indice suivant.`,
    last: 'C’était le dernier indice. Tu as tout pour trouver.',
    levels: {
      '1': (name) => [
        'Une commande ne lui fait ni plaisir ni mal. Et pourtant, elle change quelque chose.',
        `Joue ${name('turnAround')}, puis regarde si les autres commandes lui plaisent toujours autant.`,
        `Trouve une commande qu’il aime. Que se passe-t-il si tu la rejoues sans toucher à la commande qui change tout ?`,
      ],
      '2': () => [
        'La même commande peut lui plaire, puis lui déplaire. Qu’est-ce qui a changé entre les deux ?',
        'Ne regarde pas une bille toute seule. Regarde-la avec celle d’avant.',
        'Quand il dit « Aïe ! », compare ce que tu viens de jouer avec ton coup d’avant. Et quand il adore ?',
      ],
      '3': (name) => [
        'Tout se ressemble ? Donne une couleur à chaque réaction, puis cherche ce qui se répète.',
        'Une commande le laisse toujours indifférent. Trouve-la et donne-lui une forme.',
        `Joue ${name('leftTile')} deux fois de suite. Puis recommence, en jouant ${name('jump')} entre les deux.`,
      ],
      '4': () => [
        'Ici, un plaisir se prépare. Regarde ce que tu as joué juste avant.',
        'Joue la même commande quatre fois de suite. À quel moment a-t-il adoré ?',
        'Juste après un « Il adore ! », insister ne marche pas. Que faut-il accepter pour en avoir un autre ?',
      ],
      '5': (name) => [
        'Quelle commande peux-tu répéter sans que rien ne change ?',
        `Joue ${name('touch')}, regarde la couleur de sa bille, puis essaie ${name('eat')}. Recommence plusieurs fois.`,
        'Une couleur annonce une bonne surprise, l’autre une mauvaise. Quelle commande fait passer de l’une à l’autre ?',
      ],
      '6': (name) => [
        'Une commande ne lui fait ni plaisir ni mal, mais il ne dit pas toujours le même mot. Donne une couleur à chacun.',
        `Joue ${name('touch')}, retiens son mot, puis essaie ${name('eat')}. Recommence plusieurs fois.`,
        'Un mot annonce une bonne surprise, l’autre une mauvaise. Quelle commande fait passer de l’un à l’autre ?',
      ],
      '7': (name) => [
        'Deux commandes le laissent indifférent, mais elles ne font pas la même chose.',
        `Joue ${name('touch')} deux fois de suite, puis ${name('flip')} deux fois de suite. Quand son mot change-t-il ?`,
        `Regarde le mot qu’il dit juste avant que tu joues ${name('eat')}. Lequel annonce une bonne surprise ?`,
      ],
      '8': (name) => [
        'Une commande répond toujours la même chose. Pourtant, elle change quelque chose.',
        `Joue ${name('touch')}, puis ${name('flip')}, puis encore ${name('touch')}. Compare la première bille et la dernière.`,
        `Certaines commandes changent le monde, une autre le vérifie. Laquelle jouer juste avant ${name('eat')} ?`,
      ],
      '9': (name) => [
        'Ici, rien ne fait mal. Mais le monde se souvient de ce que tu as fait.',
        `Joue ${name('move')} une vingtaine de fois de suite et regarde la suite des couleurs. Vois-tu quand elle recommence ?`,
        `Joue ${name('flip')} une seule fois, puis ${name('move')} jusqu’à revenir au même endroit. Qu’est-ce qui a changé ?`,
      ],
      '10': (name) => [
        'Une seule commande peut lui faire plaisir, mais pas à chaque fois. Donne une couleur à chaque mot.',
        `Joue ${name('move')} une vingtaine de fois de suite. Son plaisir suit un rythme : que se passe-t-il entre deux ?`,
        `Une commande vérifie, une autre change pour longtemps. Que faire quand ${name('touch')} donne le mot décevant ?`,
      ],
      '11': (name) => [
        'La même commande peut lui plaire, puis lui faire mal. Qu’as-tu joué entre les deux ?',
        `Joue ${name('forward')} deux fois de suite. Puis recommence, en jouant ${name('turnLeft')} entre les deux.`,
        `Joue ${name('turnLeft')}, puis ${name('turnRight')} : est-ce que ça change quelque chose ? Et si tu n’en gardes qu’une des deux ?`,
      ],
      '12': (name) => [
        'Deux commandes ne lui plaisent jamais. Elles servent pourtant à préparer la suite.',
        `Quand ${name('forward')} lui fait mal, joue ${name('turnLeft')}, puis réessaie. Que se passe-t-il si tu insistes ?`,
        'Imagine qu’il tourne sur lui-même au bout d’un couloir. Comment peut-il repartir d’où il vient ?',
      ],
      '13': (name) => [
        'Une commande ne coûte jamais rien, mais sa couleur peut changer. Que te dit-elle ?',
        `Joue ${name('touchFront')}, puis ${name('forward')}, et recommence. Compare les deux couleurs.`,
        `Tourner fatigue beaucoup. Combien de fois peux-tu jouer ${name('forward')} avant d’y être obligé ?`,
      ],
      '14': (name) => [
        'Une commande ne lui fait ni plaisir ni mal, mais il ne dit pas toujours le même mot. Donne une couleur à chacun.',
        `Joue ${name('touchFront')}, retiens son mot, puis essaie ${name('forward')}. Recommence plusieurs fois.`,
        `Quand un mur l’arrête, essaie ${name('turnLeft')}, puis vérifie avec ${name('touchFront')}. Et si c’était l’autre côté ?`,
      ],
    } as Readonly<Record<string, (name: NameOf) => readonly string[]>>,
  },
  theory: {
    open: 'Ma théorie',
    title: 'Quelle est ta théorie\u00a0?',
    help: 'Avant d’allumer, dis ce que fait chaque commande, avec tes mots.',
    placeholder: 'Je crois que…',
    skip: 'Je ne sais pas encore',
    compare: 'Ta théorie et la réalité',
    mine: (text: string) => `Tu pensais : « ${text} »`,
    none: 'Tu n’avais pas encore d’idée.',
    reality: 'En vrai :',
    edit: 'Changer ma théorie',
    save: 'Garder ma théorie',
    /** What each command does, whatever the state of the world. */
    real: {
      '0': {
        forward: 'il avance et pousse la tuile ronde.',
        backward: 'il recule contre la tuile plate.',
      },
      '1': {
        goLeft: 'il va vers la tuile de gauche. Il aime ça seulement s’il regarde à gauche.',
        goRight: 'il va vers la tuile de droite. Il aime ça seulement s’il regarde à droite.',
        turnAround: 'il se retourne, sans rien toucher.',
      },
      '2': {
        leftTile: 'il saute sur la tuile de gauche. Elle s’enfonce, et celle de droite se lève.',
        rightTile: 'il saute sur la tuile de droite. Elle s’enfonce, et celle de gauche se lève.',
      },
      '3': {
        leftTile: 'il saute sur la tuile de gauche. Elle s’enfonce, et celle de droite se lève.',
        rightTile: 'il saute sur la tuile de droite. Elle s’enfonce, et celle de gauche se lève.',
        jump: 'il fait un grand saut. Ensuite, les deux tuiles sont de nouveau levées.',
      },
      '4': {
        goLeft: 'il va à gauche. S’il y est déjà, il pousse la tuile, qui n’est bonne qu’une fois.',
        goRight:
          'il va à droite. S’il y est déjà, il pousse la tuile, qui n’est bonne qu’une fois.',
      },
      '5': {
        touch: 'il touche la tuile, sans rien changer.',
        eat: 'il mange la tuile. La face ronde est délicieuse, la face plate est très mauvaise.',
        flip: 'il retourne la tuile.',
      },
      '6': {
        touch: 'il touche la tuile, sans rien changer.',
        eat: 'il mange la tuile. La face ronde est délicieuse, la face plate est très mauvaise.',
        flip: 'il retourne la tuile, et ça le fatigue un peu.',
      },
      '7': {
        touch: 'il touche la tuile, sans rien changer.',
        eat: 'il mange la tuile. La face ronde est délicieuse, la face plate est très mauvaise.',
        flip: 'il retourne la tuile et sent la nouvelle face, sans effort.',
      },
      '8': {
        touch: 'il touche la tuile, sans rien changer. C’est le seul moyen de connaître sa face.',
        eat: 'il mange la tuile. La face ronde est délicieuse, la face plate est très mauvaise.',
        flip: 'il retourne la tuile, sans sentir la nouvelle face.',
      },
      '9': {
        touch: 'il touche la tuile de devant, sans rien changer.',
        move: 'il pousse la tuile, qu’il aime si elle est ronde, puis le carrousel amène la suivante.',
        flip: 'il retourne la tuile, sans sentir la nouvelle face. Elle reste comme il l’a laissée.',
      },
      '10': {
        touch: 'il touche la tuile de devant, sans rien changer.',
        move: 'il pousse la tuile, qu’il aime si elle est ronde, puis le carrousel amène la suivante.',
        flip: 'il retourne la tuile, sans sentir la nouvelle face. Elle reste comme il l’a laissée.',
      },
      '11': {
        turnLeft: 'il fait un quart de tour vers sa gauche, sans changer de case.',
        forward: 'il avance d’une case. S’il y a un mur, il se cogne et reste sur place.',
        turnRight: 'il fait un quart de tour vers sa droite, sans changer de case.',
      },
      '12': {
        turnLeft: 'il fait un quart de tour vers sa gauche, sans changer de case.',
        forward: 'il avance d’une case. S’il y a un mur, il se cogne et reste sur place.',
        turnRight: 'il fait un quart de tour vers sa droite, sans changer de case.',
      },
      '13': {
        turnLeft: 'il fait un quart de tour vers sa gauche, sans changer de case.',
        forward: 'il avance d’une case. S’il y a un mur, il se cogne très fort et reste sur place.',
        turnRight: 'il fait un quart de tour vers sa droite, sans changer de case.',
        touchFront: 'il touche devant lui, sans bouger, pour savoir si la case est libre.',
      },
      '14': {
        turnLeft: 'il fait un quart de tour vers sa gauche, sans changer de case.',
        forward: 'il avance d’une case. S’il y a un mur, il se cogne très fort et reste sur place.',
        turnRight: 'il fait un quart de tour vers sa droite, sans changer de case.',
        touchFront: 'il touche devant lui, sans bouger, pour savoir si la case est libre.',
      },
    } as Readonly<Record<string, Readonly<Record<string, string>>>>,
  },
  challenge: {
    open: 'Relever le défi',
    title: (id: string) => `Défi du niveau ${id}`,
    lightAgain: 'Rallumer la lumière',
    progress: (question: number, questions: number) => `Question ${question} sur ${questions}`,
    recolored:
      'Deux réactions différentes avaient la même couleur. Pour ce défi, elles en ont chacune une.',
    shown: 'Il vient de faire',
    bead: (name: string, color: string, points: string) => `${name}, ${color}, ${points}`,
    predict: (name: string) => `Si tu joues ${name} maintenant, quelle bille vient ensuite ?`,
    plan: 'Tu as deux coups pour gagner le plus de points. Par quelle commande commences-tu ?',
    right: 'Oui !',
    wrong: 'Pas cette fois.',
    next: 'Question suivante',
    result: 'Voir mon résultat',
    done: 'Résultat',
    score: (right: number, questions: number) => `${right} sur ${questions}.`,
    perfect: 'Tu as vraiment compris ce monde, ce n’était pas de la chance.',
    retry: 'Rallume la lumière pour revoir ce qui se passe, ou retente ta chance.',
    best: (right: number, questions: number) => `Ton record : ${right} sur ${questions}.`,
    again: 'Refaire le défi',
    /** Said after what happened, whether the answer was right or wrong. */
    whyPredict: {
      '1': (name) =>
        `Il aime aller là où il regarde, et il change de côté avec ${name('turnAround')}.`,
      '2': () => 'Quand une tuile s’enfonce, l’autre se lève.',
      '3': (name) =>
        `Quand une tuile s’enfonce, l’autre se lève. Avec ${name('jump')}, les deux se lèvent.`,
      '4': () => 'Le trajet est toujours pénible, et une tuile n’est bonne qu’une fois.',
      '5': (name) =>
        `La face change avec ${name('flip')}, et les nouvelles tuiles alternent : une bonne, une mauvaise.`,
      '6': (name) =>
        `La face change avec ${name('flip')}, et les nouvelles tuiles alternent : une bonne, une mauvaise.`,
      '7': (name) =>
        `La face change avec ${name('flip')}, et les nouvelles tuiles alternent : une bonne, une mauvaise.`,
      '8': (name) =>
        `La face change avec ${name('flip')}, même s’il ne le sent pas. Pour vérifier sans risque, il y a ${name('touch')}.`,
      '9': (name) =>
        `Avec ${name('move')}, il sent la tuile de devant avant de passer à la suivante. Avec ${name('flip')}, elle change de face.`,
      '10': (name) =>
        `Avec ${name('move')}, il sent la tuile de devant avant de passer à la suivante. Avec ${name('flip')}, elle change de face.`,
      '11': (name) =>
        `La pièce a deux cases de côté : après un pas avec ${name('forward')}, il est toujours face à un mur.`,
      '12': (name) =>
        `Le couloir n’a que deux cases : après un pas avec ${name('forward')}, il est au bout, et il doit faire demi-tour.`,
      '13': (name) =>
        `Avec ${name('touchFront')}, il sent ce qui est devant lui. Avec ${name('forward')}, il y va. Chaque côté de la pièce fait trois cases.`,
      '14': (name) =>
        `Avec ${name('touchFront')}, il sent ce qui est devant lui. Avec ${name('forward')}, il y va. Chaque côté de la pièce fait trois cases.`,
    } as Readonly<Record<string, (name: NameOf) => string>>,
    whyPlan: {
      '1': (name, best) =>
        `Il regarde déjà du bon côté pour aimer ${name(best)} deux fois de suite.`,
      '2': (name, best) =>
        `Avec ${name(best)}, il saute sur la tuile levée. L’autre se lève alors pour le coup suivant.`,
      '3': (name, best) =>
        `Avec ${name(best)}, il saute sur la tuile levée. L’autre se lève alors pour le coup suivant.`,
      '4': (name, best) =>
        `La tuile où il se trouve est déjà aplatie. Le trajet avec ${name(best)} coûte un point, puis l’autre tuile en rapporte trois.`,
      '5': (name, best) =>
        best === 'eat'
          ? 'Cette tuile et la suivante sont toutes les deux du bon côté : il peut se régaler deux fois.'
          : `La tuile est du mauvais côté. La retourner avec ${name(best)} coûte un point, puis il se régale.`,
      '6': (name, best) =>
        best === 'eat'
          ? 'Cette tuile et la suivante sont toutes les deux du bon côté : il peut se régaler deux fois.'
          : `La tuile est du mauvais côté. La retourner avec ${name(best)} coûte un point, puis il se régale.`,
      '7': (name, best) =>
        best === 'eat'
          ? 'Cette tuile et la suivante sont toutes les deux du bon côté : il peut se régaler deux fois.'
          : `La tuile est du mauvais côté. La retourner avec ${name(best)} ne coûte rien, puis il se régale.`,
      '8': (name, best) =>
        best === 'eat'
          ? 'Cette tuile et la suivante sont toutes les deux du bon côté : il peut se régaler deux fois.'
          : `La tuile est du mauvais côté. La retourner avec ${name(best)} ne coûte rien, puis il se régale.`,
      '11': (name, best) =>
        best === 'forward'
          ? `La case devant lui est libre : avec ${name(best)}, il en profite tout de suite.`
          : `Il est face à un mur. Avec ${name(best)}, il se tourne vers une case libre, puis il avance.`,
      '12': (name, best) =>
        best === 'forward'
          ? `La case devant lui est libre : avec ${name(best)}, il en profite tout de suite.`
          : `Il est face à un mur. Avec ${name(best)}, il se tourne vers une case libre, puis il avance.`,
    } as Readonly<Record<string, (name: NameOf, best: string) => string>>,
  },
  next: 'Niveau suivant',
  stay: 'Continuer ici',
  lookHelp:
    'Donne des formes et des couleurs pour t’y retrouver. Une forme déjà prise est échangée.',
  lookEmpty: 'Joue une commande pour pouvoir colorer ses billes.',
  lookShapes: 'Formes des commandes',
  lookColors: 'Couleurs des billes',
  shapeOf: (command: string) => `Forme de : ${command}`,
  colorOf: (shape: string, reaction: string) => `Couleur de : ${shape}, ${reaction}`,
  close: 'Fermer',
  hints: {
    discover: 'Voici tes deux commandes. Appuie pour voir ce qu’elles font.',
    other: 'Une bille sur le fil ! Essaie maintenant l’autre commande.',
    prefer: 'Regarde comment Little AI réagit. Quelle commande préfère-t-il ?',
    goal: 'Le score additionne les dix dernières billes. Amène-le jusqu’à 10.',
    replay: 'Tu peux aussi toucher une bille du fil pour rejouer son geste.',
    sequence: 'Touche une bille, puis celle qui s’éclaire, pour rejouer toute une suite.',
    ask: 'Tu hésites ? Le bouton « Indice » t’aide sans donner la solution.',
    name: 'Tout se ressemble ? Appuie longtemps sur une commande ou une bille pour choisir sa forme ou sa couleur.',
  },
};

export const signed = (points: number) =>
  points > 0 ? `+${points}` : points < 0 ? `−${-points}` : '0';

export const capitalized = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
