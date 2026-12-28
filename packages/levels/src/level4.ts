import type { Level } from '@game/engine';

type Command = 'goLeft' | 'goRight';
type Result = 'pleasant' | 'unpleasant';

interface State {
  readonly previous: Command | null;
  /** `true` if the previous command was already a repetition. */
  readonly repeated: boolean;
}

/** Only the first repetition of a command is pleasant. */
export const level4: Level<State, Command, Result> = {
  id: '4',
  commands: ['goLeft', 'goRight'],
  shuffled: false,
  appearance: null,
  threadLength: 200,
  start: { previous: null, repeated: false },
  play({ previous, repeated }, command) {
    const repetition = command === previous;
    const state = { previous: command, repeated: repetition };
    return repetition && !repeated
      ? { state, result: 'pleasant', points: 3 }
      : { state, result: 'unpleasant', points: -1 };
  },
};
