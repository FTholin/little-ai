import type { Color } from '@game/engine';
import { LEVELS } from '@game/levels';
import { addressOf } from './route';
import { isOpen, levelOf, type Save } from './save';
import { type Texts, useTexts } from './texts';

type Family = keyof Texts['map']['families'];

/** The 23 levels, in the six families of `docs/rules.md`. */
const FAMILIES: readonly [Family, Color, readonly string[]][] = [
  ['regularities', 'green', ['0', '1', '2', '3', '4']],
  ['observing', 'blue', ['5', '6', '7', '8']],
  ['transforming', 'orange', ['9', '10']],
  ['space', 'red', ['11', '12', '13', '14', '15', '16', '17']],
  ['together', 'orange', ['1.00', '1.01']],
  ['objects', 'blue', ['2.00', '2.01', '2.02']],
];

interface Props {
  save: Save;
  kept: boolean;
  /** The level asked for by a link that could not be opened. */
  refused?: string;
}

export function LevelsScreen({ save, kept, refused }: Props) {
  const texts = useTexts();
  return (
    <main className="page">
      <a className="plain" href={addressOf.home}>
        {texts.home}
      </a>
      <h1 tabIndex={-1}>{texts.allLevels}</h1>
      {refused !== undefined && (
        <p className="notice" role="status">
          {explain(texts, refused)}
        </p>
      )}
      {!kept && <p className="notice">{texts.notKept}</p>}
      {FAMILIES.map(([family, color, ids]) => {
        const [name, summary] = texts.map.families[family];
        return (
          <section key={family} className={`family ${color}`} aria-labelledby={family}>
            <div>
              <h2 id={family}>{name}</h2>
              <p>{ids.some(levelOf) ? summary : `${summary} (${texts.map.coming})`}</p>
            </div>
            <ul>
              {ids.map((id) => (
                <li key={id}>
                  <LevelBead id={id} save={save} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}

function LevelBead({ id, save }: { id: string; save: Save }) {
  const texts = useTexts();
  const { won, open, current: inProgress, closed, coming } = texts.map;
  const level = levelOf(id);
  if (!level || !isOpen(level, save)) {
    const state = level ? closed : coming;
    return (
      <span className={level ? 'closed' : 'coming'}>
        <Label id={id} spoken={state} written={state} />
      </span>
    );
  }
  const best = save.won[id];
  const current = save.game?.level === id;
  const state = best ? won(best) : open;
  return (
    <a href={addressOf.level(id)} className={current ? 'current' : ''}>
      <Label
        id={id}
        spoken={current ? `${state}, ${inProgress}` : state}
        written={best ? texts.map.best(best) : current ? inProgress : open}
        won={best !== undefined}
      />
    </a>
  );
}

/** The bead is too small for whole sentences: screen readers get the full version. */
function Label(props: { id: string; spoken: string; written: string; won?: boolean }) {
  const { id, spoken, written, won = false } = props;
  const texts = useTexts();
  return (
    <>
      <span className="spoken">{`${texts.level(id)}, ${spoken}`}</span>
      <span className="number" aria-hidden="true">
        {id}
        {won && <Check />}
      </span>
      <small aria-hidden="true">{written}</small>
    </>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 13L10 19L20 6" />
    </svg>
  );
}

function explain({ map }: Texts, id: string) {
  const before = LEVELS[LEVELS.findIndex((level) => level.id === id) - 1];
  return before ? map.closedLink(id, before.id) : map.unknownLink;
}
