import { type MouseEvent, type PointerEvent, useEffect, useRef } from 'react';

const LONG_PRESS_MS = 500;
/** After a slow frame, leaves time for a release that is already waiting to be handled. */
const RELEASE_GRACE_MS = 50;
const MOVE_TOLERANCE = 8;

/** Tells a tap from a long press. A right click or the context menu key counts as a long press. */
export function usePress(onTap: () => void, onLongPress: () => void) {
  const press = useRef({ timer: 0, x: 0, y: 0, long: false });
  const cancel = () => clearTimeout(press.current.timer);
  useEffect(() => () => clearTimeout(press.current.timer), []);

  return {
    onPointerDown(event: PointerEvent) {
      cancel();
      const timer = window.setTimeout(() => {
        press.current.timer = window.setTimeout(() => {
          press.current.long = true;
          onLongPress();
        }, RELEASE_GRACE_MS);
      }, LONG_PRESS_MS);
      press.current = { timer, x: event.clientX, y: event.clientY, long: false };
    },
    onPointerMove(event: PointerEvent) {
      const { x, y } = press.current;
      if (Math.hypot(event.clientX - x, event.clientY - y) > MOVE_TOLERANCE) cancel();
    },
    onPointerUp: cancel,
    onPointerCancel: cancel,
    onPointerLeave: cancel,
    onContextMenu(event: MouseEvent) {
      event.preventDefault();
      cancel();
      // On a touch screen this event can follow a long press that has already been handled.
      if (!press.current.long) onLongPress();
      press.current.long = true;
    },
    onClick(event: MouseEvent) {
      cancel();
      // The end of a long press also sends a click. A keyboard click has no detail.
      const ignored = press.current.long && event.detail !== 0;
      press.current.long = false;
      if (!ignored) onTap();
    },
  };
}
