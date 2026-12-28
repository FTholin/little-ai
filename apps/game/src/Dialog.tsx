import { type ReactNode, useId, useLayoutEffect, useRef } from 'react';

/** A window over the game. It is open for as long as it is displayed. */
export function Dialog(props: { title: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    // Closing it before it goes away gives the focus back to the button that opened it.
    return () => element?.close();
  }, []);
  // In development, React opens it twice: the first closing must not count.
  const onClose = () => !dialog.current?.open && props.onClose();
  return (
    <dialog className="look" ref={dialog} onClose={onClose} aria-labelledby={title}>
      <h2 id={title}>{props.title}</h2>
      {props.children}
    </dialog>
  );
}
