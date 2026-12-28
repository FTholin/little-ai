import { useSyncExternalStore } from 'react';
import { EMPTY_SAVE, readSave, type Save, writeSave } from './save';

const KEY = 'little-ai';

interface Stored {
  readonly save: Save;
  /** `false` when the browser refuses to keep the progress: it then lasts until the page closes. */
  readonly kept: boolean;
}

function load(): Stored {
  try {
    const save = readSave(window.localStorage.getItem(KEY));
    if (save) return { save, kept: true };
  } catch {
    // The browser blocks storage.
  }
  return { save: EMPTY_SAVE, kept: false };
}

function store(save: Save): boolean {
  try {
    window.localStorage.setItem(KEY, writeSave(save));
    return true;
  } catch {
    return false;
  }
}

let current = load();
const listeners = new Set<() => void>();

/** Takes in what another tab may have saved. */
function refresh() {
  const latest = current.kept ? load() : current;
  current = latest.kept ? latest : { ...current, kept: false };
}

export function updateSave(change: (save: Save) => Save) {
  refresh();
  const save = change(current.save);
  current = { save, kept: current.kept && store(save) };
  for (const listener of listeners) listener();
}

/** Puts another save in place of everything, at the player's request. */
export function replaceSave(save: Save) {
  current = { save, kept: store(save) };
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  const onStorage = () => {
    refresh();
    listener();
  };
  listeners.add(listener);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export const useSave = () => useSyncExternalStore(subscribe, () => current);
