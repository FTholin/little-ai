import { type ChangeEvent, useRef, useState } from 'react';
import { importSave, type Save, withoutProgress, writeSave } from './save';
import { replaceSave } from './storage';
import { texts } from './texts';

const { data } = texts;

/** Exports, imports or erases everything the browser keeps. */
export function SavedData({ save, onReplaced }: { save: Save; onReplaced: () => void }) {
  const file = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [message, setMessage] = useState('');

  function replace(other: Save) {
    replaceSave(other);
    onReplaced();
  }

  async function onFile({ target }: ChangeEvent<HTMLInputElement>) {
    const text = await target.files?.[0]?.text().catch(() => '');
    // The same file can then be chosen again.
    target.value = '';
    if (text === undefined) return;
    const imported = importSave(text);
    if (imported) replace(imported);
    setMessage(imported ? data.imported : data.refused);
  }

  return (
    <>
      <div className="actions">
        <button type="button" className="plain" onClick={() => download(save)}>
          {data.export}
        </button>
        <button type="button" className="plain" onClick={() => file.current?.click()}>
          {data.import}
        </button>
        <button type="button" className="plain" onClick={() => dialog.current?.showModal()}>
          {data.erase}
        </button>
      </div>
      <input
        ref={file}
        type="file"
        accept=".json,application/json"
        aria-label={data.import}
        hidden
        onChange={onFile}
      />
      <p role="status">{message}</p>
      <dialog className="look" ref={dialog} aria-labelledby="erase-title">
        <h2 id="erase-title">{data.eraseTitle}</h2>
        <p>{data.eraseText}</p>
        <div className="actions">
          <button
            type="button"
            className="main"
            onClick={() => {
              replace(withoutProgress(save));
              setMessage(data.erased);
              dialog.current?.close();
            }}
          >
            {data.eraseConfirm}
          </button>
          <button type="button" className="cancel" onClick={() => dialog.current?.close()}>
            {data.cancel}
          </button>
        </div>
      </dialog>
    </>
  );
}

function download(save: Save) {
  const address = URL.createObjectURL(new Blob([writeSave(save)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = address;
  link.download = 'little-ai.json';
  link.click();
  // Some browsers read the file a little after the click.
  setTimeout(() => URL.revokeObjectURL(address), 10_000);
}
