import { useLayoutEffect, useSyncExternalStore } from 'react';

export const LANGUAGES = ['fr', 'en'] as const;
export type Language = (typeof LANGUAGES)[number];

/** Each language is written in itself, so that anyone can find their own. */
export const NAMES: Readonly<Record<Language, string>> = { fr: 'Français', en: 'English' };

export const isLanguage = (value: unknown): value is Language =>
  (LANGUAGES as readonly unknown[]).includes(value);

/** The first language of the browser that the game speaks. Without one, English. */
export const languageFrom = (preferred: readonly string[]): Language =>
  preferred.map((tag) => tag.toLowerCase().split('-')[0]).find(isLanguage) ?? 'en';

function subscribe(listener: () => void) {
  window.addEventListener('languagechange', listener);
  return () => window.removeEventListener('languagechange', listener);
}

/** The language on screen: the choice of the player or, without one, of the browser. */
export function useLanguage(chosen: Language | null): Language {
  const preferred = useSyncExternalStore(subscribe, () => languageFrom(navigator.languages));
  const language = chosen ?? preferred;
  // Screen readers choose their voice from it.
  useLayoutEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  return language;
}
