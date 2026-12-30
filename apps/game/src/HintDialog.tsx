import type { Level } from '@game/engine';
import { Dialog } from './Dialog';
import { HINT_COUNT, type OpenedHints } from './save';
import { useTexts } from './texts';

interface Props {
  level: Level;
  hints: OpenedHints;
  nameOf: (command: string) => string;
  onNext: () => void;
  onClose: () => void;
}

/** The hints opened so far, from vague to precise. */
export function HintDialog({ level, hints: { opened, wait }, nameOf, onNext, onClose }: Props) {
  const { help } = useTexts();
  const all = help.levels[level.id]?.(nameOf) ?? [];
  const more = opened < HINT_COUNT;
  return (
    <Dialog title={help.title} onClose={onClose}>
      <ol aria-live="polite">
        {all.slice(0, opened).map((hint) => (
          <li key={hint}>{hint}</li>
        ))}
      </ol>
      {!more && <p>{help.last}</p>}
      {more && wait > 0 && <p>{help.wait(wait)}</p>}
      <div className="actions">
        <button type="button" className="main" onClick={onClose}>
          {help.resume}
        </button>
        {more && wait === 0 && (
          <button type="button" className="cancel" onClick={onNext}>
            {help.next}
          </button>
        )}
      </div>
    </Dialog>
  );
}
