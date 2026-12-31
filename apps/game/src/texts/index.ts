import { createContext, use } from 'react';
import type { Language } from '../language';
import { en } from './en';
import { fr, type Texts } from './fr';

export type { Texts };

export const TEXTS: Readonly<Record<Language, Texts>> = { fr, en };

export const TextsContext = createContext<Texts>(fr);

/** The texts in the language of the player. */
export const useTexts = () => use(TextsContext);

export const signed = (points: number) =>
  points > 0 ? `+${points}` : points < 0 ? `−${-points}` : '0';

export const capitalized = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
