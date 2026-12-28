import { type Color, type Game, interactionsOf, type Level, type Shape } from '@game/engine';
import { type Mood, moodOf } from './mood';

type Move = Pick<Game['moves'][number], 'command' | 'result'>;

/** Shapes and colors of a level as the player sees them. A missing one is neutral. */
export interface Look {
  readonly shapes: Readonly<Record<string, Shape | undefined>>;
  readonly colors: Readonly<Record<string, Color>>;
}

/** The choices offered in levels 0 to 10. Later levels will bring their own shapes. */
export const SHAPES = ['circle', 'square', 'triangle-right'] as const satisfies readonly Shape[];
export const COLORS: readonly Color[] = ['white', 'green', 'red', 'blue', 'orange'];

/** A command and its result together: all their beads always share one color. */
export const interactionOf = ({ command, result }: Move) => `${command}/${result}`;

export const startingLook = (level: Level): Look => ({
  shapes: level.appearance?.shapes ?? {},
  colors: {},
});

export const colorOf = (level: Level, look: Look, move: Move): Color =>
  look.colors[interactionOf(move)] ?? level.appearance?.colors[move.result] ?? 'white';

export const withColor = (look: Look, move: Move, color: Color): Look => ({
  ...look,
  colors: { ...look.colors, [interactionOf(move)]: color },
});

/** Two commands never have the same shape: taking the shape of another one swaps them. */
export function withShape(look: Look, command: string, shape: Shape): Look {
  const shapes = { ...look.shapes };
  const owner = Object.keys(shapes).find((other) => shapes[other] === shape);
  if (owner) shapes[owner] = shapes[command];
  shapes[command] = shape;
  return { ...look, shapes };
}

const MOOD_COLORS: Record<Mood, Color> = {
  pleasant: 'green',
  unpleasant: 'red',
  neutral: 'orange',
};

/** The look of the challenge, where two results of one command never share a color. */
export function distinctLook(level: Level, look: Look): Look {
  const interactions = interactionsOf(level);
  return level.commands.reduce((before, command) => {
    const moves = interactions.filter((move) => move.command === command);
    const colors = new Set(moves.map((move) => colorOf(level, before, move)));
    if (colors.size === moves.length) return before;
    const free = new Set(COLORS);
    return moves.reduce((changed, move) => {
      const wanted = MOOD_COLORS[moodOf(move.points)];
      const color = free.has(wanted) ? wanted : ([...free].at(-1) as Color);
      free.delete(color);
      return withColor(changed, move, color);
    }, before);
  }, look);
}
