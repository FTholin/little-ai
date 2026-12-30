import { drawChallenge, type Game, type Level, placeCommands, type Question } from '@game/engine';
import { LEVELS } from '@game/levels';
import { nextStep, openStage } from '@game/world3d';
import { useEffect, useMemo, useRef, useState } from 'react';
import { cryOf } from './cries';
import { playCry } from './cry';
import { colorOf, distinctLook, startingLook } from './look';
import { moodOf, reactionOf } from './mood';
import { BeadPicture, CommandPicture } from './Pictures';
import { Robot } from './Robot';
import { addressOf } from './route';
import { type Save, withChallenge } from './save';
import { newSeed } from './seed';
import { updateSave } from './storage';
import { signed, type Texts, useTexts } from './texts';

type Move = Game['moves'][number];

interface Props {
  level: Level;
  save: Save;
}

/** Three questions on a copy of the world. The game in progress never changes. */
export function ChallengeScreen({ level, save }: Props) {
  const texts = useTexts();
  const { challenge } = texts;
  const [seed, setSeed] = useState(newSeed);
  const questions = useMemo(() => drawChallenge(level, seed), [level, seed]);
  // The commands keep the places they have in the game.
  const [commands] = useState(() =>
    placeCommands(level, save.game?.level === level.id ? save.game.seed : newSeed()),
  );
  const [position, setPosition] = useState(0);
  const [right, setRight] = useState(0);
  /** `null` until the player answers the question. */
  const [correct, setCorrect] = useState<boolean | null>(null);
  const focused = useRef<HTMLParagraphElement>(null);

  const chosen = save.looks[level.id] ?? startingLook(level);
  const look = useMemo(() => distinctLook(level, chosen), [level, chosen]);
  const question = questions[position];
  const next = LEVELS[LEVELS.indexOf(level) + 1];
  const nameOf = (command: string) =>
    texts.commandName(commands.indexOf(command) + 1, look.shapes[command]);

  // The keyboard and screen readers follow each question, answer and result.
  const step = `${seed}/${position}/${correct}`;
  const shownStep = useRef(step);
  useEffect(() => {
    if (shownStep.current !== step) focused.current?.focus();
    shownStep.current = step;
  }, [step]);

  function answer(asked: Question, isRight: boolean) {
    const total = right + Number(isRight);
    setCorrect(isRight);
    setRight(total);
    if (position === questions.length - 1) {
      updateSave((saved) => withChallenge(saved, level, total));
    }
    const last = revealed(asked).at(-1);
    if (last && save.sound) playCry(cryOf(level, last), save.volume);
  }

  function goOn() {
    setCorrect(null);
    setPosition(position + 1);
  }

  function restart() {
    setSeed(newSeed());
    setCorrect(null);
    setPosition(0);
    setRight(0);
  }

  const bead = (move: Move, key: string | number) => (
    <li key={key}>
      <Bead
        move={move}
        color={colorOf(level, look, move)}
        name={nameOf(move.command)}
        look={look}
      />
    </li>
  );

  const played = question && correct !== null ? revealed(question) : [];
  const points = question ? (played.at(-1)?.points ?? 0) : right === questions.length ? 1 : 0;

  return (
    <div className="play challenge">
      <header>
        <nav aria-label={texts.menu}>
          <a href={addressOf.levels}>{texts.allLevels}</a>
          <a className="lamp" href={addressOf.replay(level.id)}>
            {challenge.lightAgain}
          </a>
        </nav>
      </header>
      <main>
        <h1 tabIndex={-1}>{challenge.title(level.id)}</h1>
        <div key={step} className={`robot reaction ${played.length > 0 ? moodOf(points) : ''}`}>
          <Robot mood={moodOf(points)} />
        </div>

        {question ? (
          <section
            className="question"
            aria-label={challenge.progress(position + 1, questions.length)}
          >
            <p className="label">{challenge.progress(position + 1, questions.length)}</p>
            {look !== chosen && position === 0 && <p className="label">{challenge.recolored}</p>}
            <div className="shown">
              <p>{challenge.shown}</p>
              <ol>
                {question.shown.map(bead)}
                {played.map((move, index) => bead(move, `played-${index}`))}
              </ol>
            </div>
            <p ref={focused} tabIndex={-1} className="asked">
              {correct !== null && <strong>{correct ? challenge.right : challenge.wrong} </strong>}
              {correct === null
                ? question.kind === 'plan'
                  ? challenge.plan
                  : challenge.predict(nameOf(question.command))
                : explain(texts, level, question, nameOf)}
            </p>
            {correct !== null ? (
              <button type="button" className="main" onClick={goOn}>
                {position < questions.length - 1 ? challenge.next : challenge.result}
              </button>
            ) : (
              <div className="choices">
                {question.kind === 'plan'
                  ? commands.map((command) => (
                      <button
                        key={command}
                        type="button"
                        onClick={() => answer(question, command === question.answer)}
                      >
                        <CommandPicture shape={look.shapes[command]} />
                        <span>{nameOf(command)}</span>
                      </button>
                    ))
                  : question.choices.map((move) => (
                      <button
                        key={move.result}
                        type="button"
                        onClick={() => answer(question, move.result === question.answer.result)}
                      >
                        <Bead
                          move={move}
                          color={colorOf(level, look, move)}
                          name={nameOf(move.command)}
                          look={look}
                        />
                        <span>{reactionOf(texts, level, move)}</span>
                      </button>
                    ))}
              </div>
            )}
          </section>
        ) : (
          <section className="question" aria-label={challenge.done}>
            <p ref={focused} tabIndex={-1} className="asked">
              <strong>{challenge.score(right, questions.length)}</strong>{' '}
              {right === questions.length ? challenge.perfect : challenge.retry}
            </p>
            {(save.challenges[level.id] ?? 0) > right && (
              <p>{challenge.best(save.challenges[level.id] ?? 0, questions.length)}</p>
            )}
            <div className="actions">
              <a className="main" href={next ? addressOf.level(next.id) : addressOf.levels}>
                {next ? texts.next : texts.allLevels}
              </a>
              <button type="button" className="plain" onClick={restart}>
                {challenge.again}
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

/** What the robot does once the player has answered. */
const revealed = (question: Question) =>
  question.kind === 'plan' ? question.best : [question.answer];

/** What happens in the hidden world, then the rule behind it. */
function explain(
  { challenge, replay }: Texts,
  level: Level,
  question: Question,
  nameOf: (command: string) => string,
) {
  if (question.kind === 'plan') {
    return challenge.whyPlan[level.id]?.(nameOf, question.answer);
  }
  const { answer } = question;
  const { event } = nextStep(level, openStage(level, answer.stateBefore), answer);
  return `${replay.events[event]} ${challenge.whyPredict[level.id]?.(nameOf)}`;
}

interface BeadProps {
  move: Move;
  color: ReturnType<typeof colorOf>;
  name: string;
  look: ReturnType<typeof startingLook>;
}

function Bead({ move, color, name, look }: BeadProps) {
  const texts = useTexts();
  const shape = look.shapes[move.command];
  return (
    <span
      className="challenge-bead"
      role="img"
      aria-label={texts.challenge.bead(name, texts.color[color], signed(move.points))}
    >
      <BeadPicture shape={shape} color={color} label={signed(move.points)} />
      {/* Commands that have no shape yet all look the same. */}
      {!shape && <small>{name}</small>}
    </span>
  );
}
