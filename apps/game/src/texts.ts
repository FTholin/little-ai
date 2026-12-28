import type { Color, Shape } from '@game/engine';

const SHAPES: Partial<Record<Shape, string>> = {
  circle: 'rond',
  square: 'carré',
  'triangle-right': 'triangle',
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
  data: {
    export: 'Exporter',
    import: 'Importer',
    erase: 'Tout effacer',
    eraseTitle: 'Tout effacer ?',
    eraseText:
      'Tes niveaux réussis, tes formes et tes couleurs seront perdus. On ne pourra pas les retrouver.',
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
      'Code du jeu sous licence MIT. Police Fredoka, sous licence SIL Open Font License 1.1. Interface construite avec React, sous licence MIT.',
    ],
    original: 'Voir l’application d’origine',
    code: 'Voir le code du jeu',
    privacy: 'Tes données',
    privacyText: [
      'Ta progression reste dans ce navigateur. Le jeu ne demande pas de compte, ne te suit pas et n’envoie rien.',
      'Exporte-la dans un fichier pour la retrouver sur un autre appareil. Un fichier importé remplace la progression de celui-ci.',
    ],
  },
  sound: 'Cris',
  look: 'Formes et couleurs',
  restart: 'Recommencer',
  score: 'Score',
  scoreRule: 'avec les dix dernières billes',
  gauge: (gained: number, lost: number) =>
    `Points gagnés : ${gained}. Points perdus : ${lost}. Le but est un score de 10.`,
  shape: (shape: Shape | undefined) => (shape && SHAPES[shape]) || 'forme à choisir',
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
  reaction: { pleasant: 'Il adore !', neutral: 'Bof…', unpleasant: 'Aïe !' },
  waiting: 'Little AI attend ton premier geste.',
  announce: (move: number, shape: string, color: string, reaction: string, score: number) =>
    `Coup ${move} : ${shape}, ${color}. ${reaction} Score ${score}.`,
  won: 'Little AI est heureux !',
  wonIn: (id: string, moves: number) => `Niveau ${id} réussi en ${moves} coups.`,
  lastLevel: 'Tu as terminé tous les niveaux disponibles pour l’instant.',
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
    name: 'Tout se ressemble ? Appuie longtemps sur une commande ou une bille pour choisir sa forme ou sa couleur.',
  },
};

export const signed = (points: number) =>
  points > 0 ? `+${points}` : points < 0 ? `−${-points}` : '0';
