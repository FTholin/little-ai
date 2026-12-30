import { type Game, gauge, type Level, playMove, resumeGame, score, startGame } from '@game/engine';
import { LEVELS } from '@game/levels';
import { hasWorld } from '@game/world3d';
import { type MouseEvent, useEffect, useEffectEvent, useLayoutEffect, useState } from 'react';
import { criesOf, cryOf } from './cries';
import { playCry, prepareCries } from './cry';
import { GuideDialog } from './GuideDialog';
import { HintDialog } from './HintDialog';
import { hintFor } from './hints';
import { LookDialog, type LookTarget } from './LookDialog';
import { colorOf, type Look, startingLook, withColor, withShape } from './look';
import { moodOf, reactionOf } from './mood';
import { PauseDialog } from './PauseDialog';
import { CommandPicture, CrySign } from './Pictures';
import { usePress } from './press';
import { Replay } from './Replay';
import { Robot } from './Robot';
import { addressOf } from './route';
import {
  hintsOf,
  type Save,
  type Theory,
  withGame,
  withMovePlayed,
  withNextHint,
  withTheory,
} from './save';
import { newSeed } from './seed';
import { updateSave } from './storage';
import { TheoryDialog } from './TheoryDialog';
import { Thread } from './Thread';
import { signed, useTexts } from './texts';

const GAUGE_LIMIT = 30;

/** The game to show when a level opens: the saved one if it is the same level, otherwise a new one. */
function openGame(level: Level, saved: Save['game']): { seed: number; game: Game } {
  if (saved?.level === level.id) {
    const { seed, commands } = saved;
    return { seed, game: resumeGame(level, seed, commands) };
  }
  const seed = newSeed();
  return { seed, game: startGame(level, seed) };
}

interface Props {
  level: Level;
  /** Asks for the light. It only turns on for a level that has been won. */
  lit: boolean;
  save: Save;
  /** `false` when the browser refuses to keep the progress. */
  kept: boolean;
  /** Fewer animations. */
  calm: boolean;
  onSettings: () => void;
}

export function PlayScreen({ level, lit: asked, save, kept, calm, onSettings }: Props) {
  const texts = useTexts();
  const [{ seed, game }, setOpened] = useState(() => openGame(level, save.game));
  const { moves, wonIn } = game;
  const [suggested, setSuggested] = useState<number | null>(null);
  const [series, setSeries] = useState({ current: 0, longest: 0 });
  const [target, setTarget] = useState<LookTarget | null>(null);
  const [asking, setAsking] = useState<'pause' | 'guide' | 'hint' | 'theory' | null>(null);
  // A player who had already gone on playing after the win does not see the card again.
  const [cardClosed, setCardClosed] = useState(wonIn !== null && moves.length > wonIn);

  const { looks, sound, volume } = save;
  const canLight = hasWorld(level) && (wonIn !== null || level.id in save.won);
  const lit = asked && canLight;
  const next = LEVELS[LEVELS.indexOf(level) + 1];
  const look = looks[level.id] ?? startingLook(level);
  const last = moves.at(-1);
  const mood = moodOf(last?.points ?? 0);
  const reaction = last ? reactionOf(texts, level, last) : '';
  const points = moves.map((move) => move.points);
  const total = score(points);
  const { gained, lost } = gauge(points);
  const hints = hintsOf(save, level);
  const hint = hintFor(game, {
    replayed: series.longest,
    named: level.id in looks,
    helped: hints.opened > 0,
  });
  // Once the light can be turned on, it explains more than any hint.
  const canAsk = level.id in texts.help.levels && !canLight;
  const nameOf = (command: string) =>
    texts.commandName(game.commands.indexOf(command) + 1, look.shapes[command]);

  useEffect(() => updateSave((saved) => withGame(saved, seed, game)), [seed, game]);
  useEffect(() => {
    if (sound) prepareCries(criesOf(level));
  }, [sound, level]);

  function restart() {
    const newOne = newSeed();
    setOpened({ seed: newOne, game: startGame(level, newOne) });
    setSuggested(null);
    setSeries({ current: 0, longest: 0 });
    setCardClosed(false);
  }

  function play(command: string, replayed: number | null = null) {
    const after = playMove(game, command);
    const inSeries = replayed === null ? 0 : replayed === suggested ? series.current + 1 : 1;
    setOpened({ seed, game: after });
    setSuggested(replayed === null ? null : replayed + 1);
    setSeries({ current: inSeries, longest: Math.max(series.longest, inSeries) });
    updateSave((saved) => withMovePlayed(saved, level));
    const move = after.moves.at(-1);
    if (sound && move) playCry(cryOf(level, move), volume);
  }

  const setLook = (changed: Look) =>
    updateSave((saved) => ({ ...saved, looks: { ...saved.looks, [level.id]: changed } }));

  const openHint = () => updateSave((saved) => withNextHint(saved, level));

  /** The first time, the player gives a theory before seeing the world. */
  function onLight(event: MouseEvent) {
    if (lit || level.id in save.theories) return;
    event.preventDefault();
    setAsking('theory');
  }

  function saveTheory(written: Theory) {
    updateSave((saved) => withTheory(saved, level, written));
  }

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    // A digit typed in a window is not a move.
    if (document.querySelector('dialog[open]')) return;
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
    <div className={lit ? 'play lit' : 'play'}>
      <header>
        <nav aria-label={texts.menu}>
          <button type="button" onClick={() => setAsking('pause')}>
            {texts.menu}
          </button>
          {canLight && (
            <a
              className="lamp"
              href={(lit ? addressOf.level : addressOf.replay)(level.id)}
              onClick={onLight}
            >
              {lit ? texts.lightOff : texts.lightOn}
            </a>
          )}
          {canAsk && (
            <button
              type="button"
              onClick={() => {
                if (hints.opened === 0) openHint();
                setAsking('hint');
              }}
            >
              {texts.help.ask}
            </button>
          )}
        </nav>
        <div className="tools">
          <button
            type="button"
            aria-pressed={sound}
            onClick={() => updateSave((saved) => ({ ...saved, sound: !sound }))}
          >
            {texts.sound}
          </button>
          <button type="button" onClick={() => setTarget({})}>
            {texts.look}
          </button>
          <button type="button" onClick={() => setAsking('guide')}>
            {texts.guide.title}
          </button>
        </div>
      </header>

      <main>
        <div className="stage">
          <div className="title">
            <h1 tabIndex={-1}>{texts.level(level.id)}</h1>
            {hint && !lit && <p>{texts.hints[hint]}</p>}
            {!kept && <p className="notice">{texts.notKept}</p>}
          </div>

          {lit ? (
            <Replay
              key={seed}
              game={game}
              look={look}
              next={next}
              calm={calm}
              theory={save.theories[level.id]}
              onTheory={saveTheory}
            />
          ) : (
            <div className="robot">
              {/* A new key restarts the reaction, even when it is the same as before. */}
              <div key={moves.length} className={last ? `reaction ${mood}` : 'reaction'}>
                <Robot mood={mood} />
              </div>
              {last && (
                <p key={`cry-${moves.length}`} className="cry" aria-hidden="true">
                  <CrySign mood={mood} />
                  {reaction}
                </p>
              )}
            </div>
          )}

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

          {wonIn !== null && !cardClosed && !lit && (
            <section className="card" aria-label={texts.won}>
              <div role="status">
                <h2>{texts.won}</h2>
                <p>{texts.wonIn(level.id, wonIn)}</p>
                {!next && <p>{texts.lastLevel}</p>}
              </div>
              {canLight && (
                <a className="main" href={addressOf.replay(level.id)} onClick={onLight}>
                  {texts.lightOn}
                </a>
              )}
              {next && (
                <a className="second" href={addressOf.level(next.id)}>
                  {texts.next}
                </a>
              )}
              <button type="button" onClick={() => setCardClosed(true)}>
                {texts.stay}
              </button>
            </section>
          )}
        </div>

        <Thread
          game={game}
          look={look}
          suggested={suggested}
          calm={calm}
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
                reaction,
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
          onShape={(command, shape) => setLook(withShape(look, command, shape))}
          onColor={(move, color) => setLook(withColor(look, move, color))}
          onClose={() => setTarget(null)}
        />
      )}

      {asking === 'pause' && (
        <PauseDialog
          onRestart={() => {
            restart();
            setAsking(null);
          }}
          onSettings={() => {
            setAsking(null);
            onSettings();
          }}
          onClose={() => setAsking(null)}
        />
      )}
      {asking === 'guide' && (
        <GuideDialog level={level} lit={lit} onClose={() => setAsking(null)} />
      )}
      {asking === 'hint' && (
        <HintDialog
          level={level}
          hints={hints}
          nameOf={nameOf}
          onNext={openHint}
          onClose={() => setAsking(null)}
        />
      )}
      {asking === 'theory' && (
        <TheoryDialog
          commands={game.commands}
          look={look}
          theory={undefined}
          nameOf={nameOf}
          onSave={(written) => {
            saveTheory(written);
            setAsking(null);
            window.location.hash = addressOf.replay(level.id);
          }}
          onClose={() => setAsking(null)}
        />
      )}
    </div>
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
  const texts = useTexts();
  const press = usePress(onPlay, onEdit);
  return (
    <button type="button" aria-label={texts.command(position, texts.shape(shape))} {...press}>
      <CommandPicture shape={shape} />
      <kbd>{position}</kbd>
    </button>
  );
}
