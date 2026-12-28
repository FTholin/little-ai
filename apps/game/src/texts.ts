import type { Color, Shape } from '@game/engine';

const SHAPES: Partial<Record<Shape, string>> = {
  circle: 'rond',
  square: 'carré',
  'triangle-right': 'triangle',
};

/** Every text the player reads, in French first. */
export const texts = {
  level: (id: string) => `Niveau ${id}`,
  levels: 'Niveaux',
  lockedLevel: (id: string) => `Niveau ${id}, fermé`,
  wonLevel: (id: string) => `Niveau ${id}, gagné`,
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
