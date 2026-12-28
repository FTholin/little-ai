export type Shape =
  | 'circle'
  | 'square'
  | 'triangle-right'
  | 'triangle-up'
  | 'triangle-down'
  | 'half-circle-left'
  | 'half-circle-right'
  | 'trapezoid-left'
  | 'trapezoid-right';

export type Color = 'white' | 'green' | 'red' | 'blue' | 'orange';

/** What a move produces: the world afterwards, the perceived result and the points. */
export interface Effect<State, Result extends string> {
  readonly state: State;
  readonly result: Result;
  readonly points: number;
}

/** Shapes and colors chosen by the game. */
export interface Appearance<Command extends string, Result extends string> {
  readonly shapes: Readonly<Record<Command, Shape>>;
  readonly colors: Readonly<Record<Result, Color>>;
}

/**
 * The rules of a level. A command and its result together form an interaction.
 * Command names describe the hidden world: never show them before the win.
 */
export interface Level<
  State = unknown,
  Command extends string = string,
  Result extends string = string,
> {
  readonly id: string;
  readonly commands: readonly Command[];
  /** `true` if the position of the commands is drawn at random for each game. */
  readonly shuffled: boolean;
  /** `null` if the player names everything: shapes and colors start out neutral. */
  readonly appearance: Appearance<Command, Result> | null;
  /** Number of beads kept on the thread. */
  readonly threadLength: number;
  readonly start: State;
  /** Pure function: does not modify the state it receives. */
  play(state: State, command: Command): Effect<State, Result>;
}

/** A move that was played, with the world before and after so that the 3D view can show it. */
export interface Move<State, Command extends string, Result extends string>
  extends Effect<State, Result> {
  readonly command: Command;
  readonly stateBefore: State;
}

/** Plays a sequence of commands from the start of the level. */
export function playSequence<State, Command extends string, Result extends string>(
  level: Level<State, Command, Result>,
  commands: readonly Command[],
): Move<State, Command, Result>[] {
  let stateBefore = level.start;
  return commands.map((command) => {
    const move = { ...level.play(stateBefore, command), command, stateBefore };
    stateBefore = move.state;
    return move;
  });
}
