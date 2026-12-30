import { type Game, hasChallenge, type Level } from '@game/engine';
import { nextStep, openStage, type Step } from '@game/world3d';
import { type PointerEvent, useEffect, useMemo, useRef, useState } from 'react';
import { colorOf, type Look } from './look';
import { moodOf } from './mood';
import type { Replay3d } from './replay3d';
import { addressOf } from './route';
import { StagePicture } from './StagePicture';
import type { Theory } from './save';
import { CompareDialog } from './TheoryDialog';
import { useTexts } from './texts';

type Move = Game['moves'][number];

const RADIANS_PER_PIXEL = 0.008;
const TURN = Math.PI / 6;

interface Props {
  game: Game;
  look: Look;
  next: Level | undefined;
  /** Fewer animations. */
  calm: boolean;
  theory: Theory | undefined;
  onTheory: (written: Theory) => void;
}

/** The world with the light on. It only shows the moves played since it was opened. */
export function Replay({ game, look, next, calm, theory, onTheory }: Props) {
  const texts = useTexts();
  const { level, moves } = game;
  const [opened] = useState(moves.length);
  const steps = useMemo(() => {
    const shown: Step[] = [];
    let stage = openStage(level, moves[opened - 1]?.state ?? level.start);
    for (const move of moves.slice(opened)) {
      const step = nextStep(level, stage, move);
      shown.push(step);
      stage = step.after;
    }
    return { shown, stage };
  }, [level, moves, opened]);
  const { shown, stage } = steps;
  const last = shown.at(-1);

  const nameOf = (command: string) =>
    texts.commandName(game.commands.indexOf(command) + 1, look.shapes[command]);
  const left = game.commands.filter(
    (command) => !shown.some(({ move }) => move.command === command),
  );
  const description = last ? texts.replay.events[last.event] : texts.replay.start;
  const explanation = left.length === 0 && texts.replay.worlds[level.id]?.(nameOf);
  const paint = (move: Move) => colorOf(level, look, move);

  const box = useRef<HTMLDivElement>(null);
  const [world, setWorld] = useState<Replay3d | 'loading' | 'none'>('loading');
  const [comparing, setComparing] = useState(false);
  const [inside, setInside] = useState(false);
  const animated = useRef(0);
  const ready = typeof world === 'object' ? world : null;

  useEffect(() => {
    let closed = false;
    let replay: Replay3d | undefined;
    import('./replay3d')
      .then(({ openReplay3d }) => {
        if (closed || !box.current) return;
        replay = openReplay3d(box.current, calm, () => setWorld('none'));
        setWorld(replay);
      })
      // No connection or no 3D: the drawing takes over.
      .catch(() => !closed && setWorld('none'));
    return () => {
      closed = true;
      replay?.close();
      setWorld('loading');
    };
  }, [calm]);

  // The same look can come back as a new object, which must not cut the animation short.
  const written = JSON.stringify(look);
  const stableLook = useMemo<Look>(() => JSON.parse(written), [written]);

  useEffect(() => {
    if (!ready) return;
    const colors = (move: Move) => colorOf(level, stableLook, move);
    const step = shown.at(-1);
    if (step && shown.length > animated.current) {
      ready.play(step, stableLook.shapes[step.move.command], colors);
    } else {
      ready.show(stage, colors);
    }
    animated.current = shown.length;
  }, [ready, level, stableLook, shown, stage]);

  useEffect(() => ready?.setView(inside ? 'robot' : 'outside'), [ready, inside]);

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    ready?.turn(-event.movementX * RADIANS_PER_PIXEL, event.movementY * RADIANS_PER_PIXEL);
  }

  return (
    <>
      {/* On a small screen the text scrolls, so the keyboard must reach it. */}
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling area needs the focus */}
      <section className="told" aria-label={texts.replay.explanation} tabIndex={0}>
        <p role="status" data-testid="told">
          {description}
        </p>
        {explanation && <p className="explanation">{explanation}</p>}
      </section>

      {world === 'none' ? (
        <div className="world">
          <StagePicture
            stage={stage}
            mood={moodOf(last?.move.points ?? 0)}
            paint={paint}
            label={texts.replay.picture}
          />
        </div>
      ) : (
        <div
          className={inside ? 'world' : 'world turnable'}
          ref={box}
          role="img"
          aria-label={texts.replay.picture}
          data-ready={ready !== null}
          onPointerDown={(event) =>
            !inside && event.currentTarget.setPointerCapture(event.pointerId)
          }
          onPointerMove={onPointerMove}
        />
      )}

      <div className="acts">
        {world === 'loading' && <p>{texts.replay.loading}</p>}
        {world === 'none' && <p>{texts.replay.none}</p>}
        {ready && (
          <div className="camera">
            <button type="button" aria-pressed={inside} onClick={() => setInside(!inside)}>
              {texts.replay.robotView}
            </button>
            {([1, -1] as const).map((way) => (
              <button
                key={way}
                type="button"
                className="round"
                aria-label={way === 1 ? texts.replay.turnRight : texts.replay.turnLeft}
                disabled={inside}
                onClick={() => ready.turn(way * TURN, 0)}
              >
                <svg viewBox="0 0 40 40" aria-hidden="true">
                  <path
                    d="M9 23A12 12 0 1 0 14 11M20 3L13 11L22 16"
                    transform={way === 1 ? undefined : 'translate(40 0) scale(-1 1)'}
                  />
                </svg>
              </button>
            ))}
          </div>
        )}
        {left.length > 0 ? (
          <>
            <button type="button" className="main" disabled>
              {texts.replay.understood}
            </button>
            <p>{texts.replay.left(left.map(nameOf))}</p>
          </>
        ) : (
          <>
            <div className="more">
              <button type="button" className="plain" onClick={() => setComparing(true)}>
                {texts.theory.open}
              </button>
              {hasChallenge(level) && (
                <a className="plain" href={addressOf.challenge(level.id)}>
                  {texts.challenge.open}
                </a>
              )}
            </div>
            <a className="main" href={next ? addressOf.level(next.id) : addressOf.levels}>
              {texts.replay.understood}
            </a>
          </>
        )}
      </div>
      {comparing && (
        <CompareDialog
          level={level.id}
          commands={game.commands}
          look={look}
          theory={theory}
          nameOf={nameOf}
          onSave={onTheory}
          onClose={() => setComparing(false)}
        />
      )}
    </>
  );
}
