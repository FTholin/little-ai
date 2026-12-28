import { type ReactNode, useId, useLayoutEffect, useRef } from 'react';

interface Props {
  title: string;
  /** A text longer than the screen: it opens at its title, not at its button. */
  reading?: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** A window over the game. It is open for as long as it is displayed. */
export function Dialog({ reading = false, ...props }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const title = useId();
  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    if (reading) heading.current?.focus();
    // Closing it before it goes away gives the focus back to the button that opened it.
    return () => element?.close();
  }, [reading]);
  // In development, React opens it twice: the first closing must not count.
  const onClose = () => !dialog.current?.open && props.onClose();
  return (
    <dialog className="look" ref={dialog} onClose={onClose} aria-labelledby={title}>
      <h2 id={title} ref={heading} tabIndex={reading ? -1 : undefined}>
        {props.title}
      </h2>
      {props.children}
    </dialog>
  );
}
