import { useLayoutEffect, useSyncExternalStore } from 'react';

const system = window.matchMedia('(prefers-reduced-motion: reduce)');

function subscribe(listener: () => void) {
  system.addEventListener('change', listener);
  return () => system.removeEventListener('change', listener);
}

/** `true` when the game must move less: the choice of the player or, without one, of the system. */
export function useCalm(chosen: boolean | null): boolean {
  const reduced = useSyncExternalStore(subscribe, () => system.matches);
  const calm = chosen ?? reduced;
  // The style sheet reads the class.
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('calm', calm);
  }, [calm]);
  return calm;
}
