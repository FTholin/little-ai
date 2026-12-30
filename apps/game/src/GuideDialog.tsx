import type { Level } from '@game/engine';
import { Dialog } from './Dialog';
import { useTexts } from './texts';

interface Props {
  level: Level;
  /** The light is on. */
  lit: boolean;
  onClose: () => void;
}

/** What to do in this level, then the gestures of the game. */
export function GuideDialog({ level, lit, onClose }: Props) {
  const texts = useTexts();
  const { guide } = texts;
  return (
    <Dialog title={guide.title} reading onClose={onClose}>
      <h3>{texts.level(level.id)}</h3>
      <p>{lit ? guide.lit : guide.goal}</p>
      <p>{level.appearance ? guide.named : guide.unnamed}</p>
      <h3>{guide.gestures}</h3>
      <ul>
        {guide.list.map(([gesture, effect]) => (
          <li key={gesture}>
            <strong>{gesture}</strong> {effect}
          </li>
        ))}
      </ul>
      <button type="button" className="main" onClick={onClose}>
        {guide.resume}
      </button>
    </Dialog>
  );
}
