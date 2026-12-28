import type { Color } from '@game/engine';
import type { Move, Side, Stage, Tile } from '@game/world3d';
import type { Mood } from './mood';
import { RobotDrawing } from './Robot';

const SIDES = ['left', 'right'] as const;
const GROUND = 172;
const TILE_X = { near: 150, apart: 190, lying: 110, carousel: 10 };
const ROBOT_X = { near: 0, apart: 62, lying: 110, carousel: 0 };
/** Where the robot stands in the middle: aside, to leave room for the carousel. */
const HOME = { near: 0, apart: 0, lying: 0, carousel: -130 };
const THICKNESS = 18;

interface Props {
  stage: Stage;
  mood: Mood;
  paint: (move: Move) => Color;
  label: string;
}

/** The world as a drawing, for devices without 3D. It shows the same stage, without animation. */
export function StagePicture({ stage, mood, paint, label }: Props) {
  const { layout, robot } = stage;
  const x = robot.place === 'center' ? HOME[layout] : signOf(robot.place) * ROBOT_X[layout];
  const onTile = layout === 'lying' && robot.place !== 'center' && stage[robot.place];
  const y = onTile ? -THICKNESS - 4 : 0;
  return (
    <svg className="stage-picture" viewBox="-240 -46 480 238" role="img" aria-label={label}>
      <rect className="ground" x="-236" y={GROUND} width="472" height="16" rx="8" />
      {SIDES.map((side) => {
        const tile = stage[side];
        const place = signOf(side) * TILE_X[layout];
        const turned = layout === 'lying' ? -90 : side === 'left' ? 0 : 180;
        const height = layout === 'lying' ? GROUND - THICKNESS / 2 : GROUND - 50;
        return (
          tile && (
            <g key={side} transform={`translate(${place} ${height}) rotate(${turned})`}>
              <TileDrawing tile={tile} paint={paint} />
            </g>
          )
        );
      })}
      {stage.ring && <Carousel tiles={[stage.right, ...stage.ring]} paint={paint} />}
      <g transform={`translate(${x - 100} ${y})`}>
        <RobotDrawing mood={mood} />
      </g>
      {/* The drawing always looks at the player, so an arrow tells where the robot is heading. */}
      <path
        className="heading"
        d="M-16 0H12M4 -8L13 0L4 8"
        transform={`translate(${x} ${y - 8}) scale(${signOf(robot.facing)} 1)`}
      />
    </svg>
  );
}

const signOf = (side: Side) => (side === 'left' ? -1 : 1);

/** The ten tiles seen from above. The one in front of the robot is on the left, with an arrow. */
function Carousel({
  tiles,
  paint,
}: {
  tiles: readonly (Tile | undefined)[];
  paint: Props['paint'];
}) {
  return (
    <g transform="translate(148 74)">
      <circle className="ground" r="84" />
      <path className="heading" d="M-34 0H-8M-26 -8L-35 0L-26 8" />
      {tiles.map((tile, place) => {
        const angle = (place * 36 * Math.PI) / 180;
        const [cx, cy] = [-62 * Math.cos(angle), -62 * Math.sin(angle)];
        const color = tile?.met ? paint(tile.met) : 'unknown';
        const key = `place-${place}`;
        if (!tile) return <circle key={key} className="place" cx={cx} cy={cy} r="4" />;
        return tile.face === 'round' ? (
          <circle key={key} className={`tile-side ${color}`} cx={cx} cy={cy} r="14" />
        ) : (
          <rect
            key={key}
            className={`tile-side ${color}`}
            x={cx - 12}
            y={cy - 12}
            width="24"
            height="24"
          />
        );
      })}
    </g>
  );
}

/** Seen from the side, with its front to the right. */
function TileDrawing({ tile, paint }: { tile: Tile; paint: Props['paint'] }) {
  const edge = THICKNESS / 2;
  const side = (round: boolean) =>
    round ? `M${edge} -40A34 40 0 0 1 ${edge} 40Z` : `M${edge} -40H${edge + 5}V40H${edge}Z`;
  const color = (met: Move | null) => `tile-side ${met ? paint(met) : 'unknown'}`;
  return (
    <>
      <path className={color(tile.met)} d={side(tile.face === 'round')} />
      {tile.back !== undefined && (
        <path
          className={color(tile.back)}
          d={side(tile.face !== 'round')}
          transform="scale(-1 1)"
        />
      )}
      <rect className="slab" x={-edge} y="-48" width={THICKNESS} height="96" rx="5" />
    </>
  );
}
