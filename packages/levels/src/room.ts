export type Heading = 'up' | 'right' | 'down' | 'left';
export type RoomCommand = 'turnLeft' | 'forward' | 'turnRight';
export type SensingCommand = RoomCommand | 'touchFront';
/** `free` and `wall` tell what was in front of the robot. */
export type RoomResult = 'free' | 'wall' | 'turned';

export interface RoomState {
  readonly x: number;
  readonly y: number;
  readonly facing: Heading;
}

interface Points {
  readonly turn: number;
  readonly forward: number;
  readonly wall: number;
}

/** Turning left follows this order, turning right goes the other way. */
const HEADINGS: readonly Heading[] = ['down', 'right', 'up', 'left'];
const AHEAD: Readonly<Record<Heading, readonly [x: number, y: number]>> = {
  up: [0, -1],
  right: [1, 0],
  down: [0, 1],
  left: [-1, 0],
};

const turned = (facing: Heading, quarters: number) =>
  HEADINGS.at((HEADINGS.indexOf(facing) + quarters) % 4) as Heading;

/** A closed room, drawn as in `docs/rules.md`: `#` is a wall and `S` the start, facing the bottom. */
export function closedRoom(map: readonly string[], points: Points) {
  const y = map.findIndex((row) => row.includes('S'));
  const x = (map[y] as string).indexOf('S');
  return {
    commands: ['turnLeft', 'forward', 'turnRight'] as const,
    threadLength: 100,
    start: { x, y, facing: 'down' } as RoomState,
    play(state: RoomState, command: RoomCommand) {
      const { facing } = state;
      if (command !== 'forward') {
        const facingNow = turned(facing, command === 'turnLeft' ? 1 : -1);
        return {
          state: { ...state, facing: facingNow },
          result: 'turned' as const,
          points: points.turn,
        };
      }
      const ahead = { x: state.x + AHEAD[facing][0], y: state.y + AHEAD[facing][1] };
      return map[ahead.y]?.[ahead.x] === '#'
        ? { state, result: 'wall' as const, points: points.wall }
        : { state: { ...ahead, facing }, result: 'free' as const, points: points.forward };
    },
  };
}

/** Adds a command that tells what is in front of the robot, without moving it. */
export const withFrontSensor = (room: ReturnType<typeof closedRoom>) => ({
  ...room,
  commands: [...room.commands, 'touchFront'] as const,
  play(state: RoomState, command: SensingCommand) {
    if (command !== 'touchFront') return room.play(state, command);
    const { result } = room.play(state, 'forward');
    return { state, result, points: 0 };
  },
});
