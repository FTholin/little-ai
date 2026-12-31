import type { Color, Game, Shape } from '@game/engine';
import { Dialog } from './Dialog';
import { COLORS, colorOf, interactionOf, type Look, shapesOf } from './look';
import { reactionOf } from './mood';
import { BeadPicture } from './Pictures';
import { useTexts } from './texts';

type Move = Game['moves'][number];

/** What to change: everything, one command, or one interaction. */
export type LookTarget = { command?: string; move?: Move };

interface Props {
  game: Game;
  look: Look;
  target: LookTarget;
  onShape: (command: string, shape: Shape) => void;
  onColor: (move: Move, color: Color) => void;
  onClose: () => void;
}

export function LookDialog({ game, look, target, onShape, onColor, onClose }: Props) {
  const texts = useTexts();
  const everything = !target.command && !target.move;
  const commands = everything ? game.commands : target.command ? [target.command] : [];
  // One line per interaction met so far, in the order they were discovered.
  const met = [...new Map(game.moves.map((move) => [interactionOf(move), move])).values()];
  const interactions = everything ? met : target.move ? [target.move] : [];
  const nameOf = (command: string) =>
    texts.command(game.commands.indexOf(command) + 1, texts.shape(look.shapes[command]));

  return (
    <Dialog title={texts.look} onClose={onClose}>
      {everything && <p>{texts.lookHelp}</p>}
      {commands.length > 0 && <h3>{texts.lookShapes}</h3>}
      {commands.map((command) => (
        <fieldset key={command}>
          <legend>{nameOf(command)}</legend>
          {shapesOf(game.level).map((shape) => (
            <button
              key={shape}
              type="button"
              aria-label={texts.labelled(texts.shapeOf(nameOf(command)), texts.shape(shape))}
              aria-pressed={look.shapes[command] === shape}
              onClick={() => onShape(command, shape)}
            >
              <BeadPicture shape={shape} color="white" />
            </button>
          ))}
        </fieldset>
      ))}
      {(everything || interactions.length > 0) && <h3>{texts.lookColors}</h3>}
      {everything && met.length === 0 && <p>{texts.lookEmpty}</p>}
      {interactions.map((move) => {
        const reaction = reactionOf(texts, game.level, move);
        const name = nameOf(move.command);
        return (
          <fieldset key={interactionOf(move)}>
            <legend>{texts.labelled(name, reaction)}</legend>
            {COLORS.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={texts.labelled(texts.colorOf(name, reaction), texts.color[color])}
                aria-pressed={colorOf(game.level, look, move) === color}
                onClick={() => onColor(move, color)}
              >
                <BeadPicture shape={look.shapes[move.command]} color={color} />
              </button>
            ))}
          </fieldset>
        );
      })}
      <button type="button" className="main" onClick={onClose}>
        {texts.close}
      </button>
    </Dialog>
  );
}
