import { type FormEvent, useState } from 'react';
import { Dialog } from './Dialog';
import type { Look } from './look';
import { BeadPicture } from './Pictures';
import { THEORY_LENGTH, type Theory } from './save';
import { capitalized, useTexts } from './texts';

interface Props {
  /** The commands in the order of the screen. */
  commands: readonly string[];
  look: Look;
  theory: Theory | undefined;
  nameOf: (command: string) => string;
  onSave: (written: Theory) => void;
}

/** Before the light turns on: the player says what each command does, or skips. */
export function TheoryDialog(props: Props & { onClose: () => void }) {
  const texts = useTexts();
  const { theory: words } = texts;
  return (
    <Dialog title={words.title} onClose={props.onClose}>
      <p>{words.help}</p>
      <TheoryForm
        {...props}
        save={texts.lightOn}
        cancel={words.skip}
        onCancel={() => props.onSave({})}
      />
    </Dialog>
  );
}

/** With the light on: what the player thought, next to what really happens. */
export function CompareDialog(props: Props & { level: string; onClose: () => void }) {
  const { level, commands, look, theory, nameOf, onSave, onClose } = props;
  const texts = useTexts();
  const { theory: words } = texts;
  const [editing, setEditing] = useState(false);
  const real = words.real[level] ?? {};
  return (
    <Dialog title={words.compare} onClose={onClose}>
      {editing ? (
        <TheoryForm
          {...props}
          save={words.save}
          cancel={texts.data.cancel}
          onCancel={() => setEditing(false)}
          onSave={(written) => {
            onSave(written);
            setEditing(false);
          }}
        />
      ) : (
        <>
          {commands.map((command) => (
            <section key={command} className="theory">
              <BeadPicture shape={look.shapes[command]} color="white" />
              <div>
                <h3>{capitalized(nameOf(command))}</h3>
                {/* Written by the player: React displays it as text, never as HTML. */}
                <p>{theory?.[command] ? words.mine(theory[command]) : words.none}</p>
                <p>
                  <strong>{words.reality}</strong> {real[command]}
                </p>
              </div>
            </section>
          ))}
          <div className="actions">
            <button type="button" className="main" onClick={onClose}>
              {texts.close}
            </button>
            <button type="button" className="cancel" onClick={() => setEditing(true)}>
              {words.edit}
            </button>
          </div>
        </>
      )}
    </Dialog>
  );
}

function TheoryForm(props: Props & { save: string; cancel: string; onCancel: () => void }) {
  const { commands, look, theory, nameOf, onSave, save, cancel, onCancel } = props;
  const { theory: words } = useTexts();
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const written = new FormData(event.currentTarget);
    onSave(Object.fromEntries(commands.map((name) => [name, String(written.get(name) ?? '')])));
  }
  return (
    <form onSubmit={onSubmit}>
      {commands.map((command) => (
        <label key={command} className="theory">
          <BeadPicture shape={look.shapes[command]} color="white" />
          <span>
            {capitalized(nameOf(command))}
            <input
              name={command}
              maxLength={THEORY_LENGTH}
              defaultValue={theory?.[command]}
              placeholder={words.placeholder}
              autoComplete="off"
            />
          </span>
        </label>
      ))}
      <div className="actions">
        <button type="submit" className="main">
          {save}
        </button>
        <button type="button" className="cancel" onClick={onCancel}>
          {cancel}
        </button>
      </div>
    </form>
  );
}
