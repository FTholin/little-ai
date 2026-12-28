import { type Game, gauge, playMove, score, startGame } from '@game/engine';
import { LEVELS } from '@game/levels';
import { useEffectEvent, useLayoutEffect, useState } from 'react';
import { cry } from './cry';
import { hintFor } from './hints';
import { LookDialog, type LookTarget } from './LookDialog';
import { colorOf, type Look, startingLook, withColor, withShape } from './look';
import { moodOf } from './mood';
import { CommandPicture, CrySign, Face, Patterns } from './Pictures';
import { usePress } from './press';
import { Thread } from './Thread';
import { signed, texts } from './texts';

const GAUGE_LIMIT = 30;
/** Only places the commands on screen: it protects nothing, so ordinary randomness is enough. */
const newSeed = () => Math.floor(Math.random() * 2 ** 32);
const levelAt = (index: number) => LEVELS[index] as (typeof LEVELS)[number];

export function PlayScreen() {
  const [current, setCurrent] = useState(0);
  const [won, setWon] = useState<readonly string[]>([]);
  const [looks, setLooks] = useState<Readonly<Record<string, Look>>>({});
  const [game, setGame] = useState<Game>(() => startGame(levelAt(0), newSeed()));
  const [suggested, setSuggested] = useState<number | null>(null);
  const [series, setSeries] = useState({ current: 0, longest: 0 });
  const [target, setTarget] = useState<LookTarget | null>(null);
  const [cardClosed, setCardClosed] = useState(false);
  const [sound, setSound] = useState(true);

  const { level, moves, wonIn } = game;
  const look = looks[level.id] ?? startingLook(level);
  const last = moves.at(-1);
  const mood = moodOf(last?.points ?? 0);
  const points = moves.map((move) => move.points);
  const total = score(points);
  const { gained, lost } = gauge(points);
  const hint = hintFor(game, { replayed: series.longest, named: level.id in looks });
  const isOpen = (index: number) => index === 0 || won.includes(levelAt(index - 1).id);

  function start(index: number) {
    setCurrent(index);
    setGame(startGame(levelAt(index), newSeed()));
    setSuggested(null);
    setSeries({ current: 0, longest: 0 });
    setCardClosed(false);
  }

  function play(command: string, replayed: number | null = null) {
    const next = playMove(game, command);
    const inSeries = replayed === null ? 0 : replayed === suggested ? series.current + 1 : 1;
    setGame(next);
    setSuggested(replayed === null ? null : replayed + 1);
    setSeries({ current: inSeries, longest: Math.max(series.longest, inSeries) });
    if (next.wonIn !== null && !won.includes(level.id)) setWon([...won, level.id]);
    if (sound) cry(level.commands.indexOf(command), next.moves.at(-1)?.points ?? 0);
  }

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || target) return;
    // The place of the key, because digits need Shift on a French keyboard.
    const digit = /^(?:Digit|Numpad)([1-9])$/.exec(event.code)?.[1];
    const command = digit && game.commands[Number(digit) - 1];
    if (command) play(command);
  });
  // Before the first paint, so that a key pressed as soon as the screen shows is not lost.
  useLayoutEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  return (
    <>
      <Patterns />
      <header>
        <h1>Little AI</h1>
        <nav aria-label={texts.levels}>
          {LEVELS.map(({ id }, index) => (
            <button
              key={id}
              type="button"
              className={won.includes(id) ? 'won' : ''}
              disabled={!isOpen(index)}
              aria-current={index === current ? 'page' : undefined}
              aria-label={
                won.includes(id)
                  ? texts.wonLevel(id)
                  : isOpen(index)
                    ? texts.level(id)
                    : texts.lockedLevel(id)
              }
              onClick={() => start(index)}
            >
              {id}
            </button>
          ))}
        </nav>
        <div className="tools">
          <button type="button" aria-pressed={sound} onClick={() => setSound(!sound)}>
            {texts.sound}
          </button>
          <button type="button" onClick={() => setTarget({})}>
            {texts.look}
          </button>
          <button type="button" onClick={() => start(current)}>
            {texts.restart}
          </button>
        </div>
      </header>

      <main>
        <div className="stage">
          <div className="title">
            <h2>{texts.level(level.id)}</h2>
            {hint && <p>{hint}</p>}
          </div>

          <div className="robot">
            {/* A new key restarts the reaction, even when it is the same as before. */}
            <div key={moves.length} className={last ? `reaction ${mood}` : 'reaction'}>
              <Face mood={mood} />
            </div>
            {last && (
              <p key={`cry-${moves.length}`} className="cry" aria-hidden="true">
                <CrySign mood={mood} />
                {texts.reaction[mood]}
              </p>
            )}
          </div>

          <div className="score">
            <p>
              <span className="label">{texts.score}</span>
              <strong data-testid="score">{total < 0 ? signed(total) : total}</strong>
              <span className="label">{texts.scoreRule}</span>
            </p>
            <svg viewBox="-100 0 200 14" role="img" aria-label={texts.gauge(gained, lost)}>
              <rect className="rail" x="-100" width="200" height="14" rx="7" />
              <rect className="lost" {...bar(-lost)} height="14" />
              <rect className="gained" {...bar(gained)} height="14" />
              <rect className="zero" x="-1" width="2" height="14" />
            </svg>
            <p className="amounts" aria-hidden="true">
              <span>{signed(-lost)}</span>
              <span>{signed(gained)}</span>
            </p>
          </div>

          {wonIn !== null && !cardClosed && (
            <section className="card" aria-label={texts.won}>
              <div role="status">
                <h3>{texts.won}</h3>
                <p>{texts.wonIn(level.id, wonIn)}</p>
                {current === LEVELS.length - 1 && <p>{texts.lastLevel}</p>}
              </div>
              {current < LEVELS.length - 1 && (
                <button type="button" className="main" onClick={() => start(current + 1)}>
                  {texts.next}
                </button>
              )}
              <button type="button" onClick={() => setCardClosed(true)}>
                {texts.stay}
              </button>
            </section>
          )}
        </div>

        <Thread
          key={level.id}
          game={game}
          look={look}
          suggested={suggested}
          onReplay={(index) => play((moves[index] as (typeof moves)[number]).command, index)}
          onEdit={(move) => setTarget({ move })}
        />

        <section className="commands" aria-label={texts.commands}>
          {game.commands.map((command, index) => (
            <CommandButton
              key={command}
              position={index + 1}
              shape={look.shapes[command]}
              onPlay={() => play(command)}
              onEdit={() => setTarget({ command })}
            />
          ))}
        </section>

        <p className="spoken" role="status" data-testid="spoken">
          {last
            ? texts.announce(
                moves.length,
                texts.shape(look.shapes[last.command]),
                texts.color[colorOf(level, look, last)],
                texts.reaction[mood],
                total,
              )
            : texts.waiting}
        </p>
      </main>

      {target && (
        <LookDialog
          game={game}
          look={look}
          target={target}
          onShape={(command, shape) =>
            setLooks({ ...looks, [level.id]: withShape(look, command, shape) })
          }
          onColor={(move, color) =>
            setLooks({ ...looks, [level.id]: withColor(look, move, color) })
          }
          onClose={() => setTarget(null)}
        />
      )}
    </>
  );
}

/** A bar that starts from the middle of the gauge. */
function bar(points: number) {
  const width = (Math.min(Math.abs(points), GAUGE_LIMIT) / GAUGE_LIMIT) * 100;
  return { x: points < 0 ? -width : 0, width };
}

interface CommandProps {
  position: number;
  shape: Look['shapes'][string];
  onPlay: () => void;
  onEdit: () => void;
}

function CommandButton({ position, shape, onPlay, onEdit }: CommandProps) {
  const press = usePress(onPlay, onEdit);
  return (
    <button type="button" aria-label={texts.command(position, texts.shape(shape))} {...press}>
      <CommandPicture shape={shape} />
      <kbd>{position}</kbd>
    </button>
  );
}
