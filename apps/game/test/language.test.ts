import { expect, it } from 'vitest';
import { languageFrom } from '../src/language';

it.each([
  [['fr'], 'fr'],
  [['fr-CA', 'en'], 'fr'],
  [['en-US', 'fr'], 'en'],
  [['EN-gb'], 'en'],
  // The first one the game speaks wins, even after others.
  [['de-DE', 'fr-FR', 'en'], 'fr'],
  [['es', 'pt-BR'], 'en'],
  [['fry'], 'en'],
  [[], 'en'],
])('reads the languages %j of the browser as "%s"', (preferred, language) => {
  expect(languageFrom(preferred)).toBe(language);
});
