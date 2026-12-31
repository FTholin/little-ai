import { readdirSync, readFileSync } from 'node:fs';
import { LEVELS } from '@game/levels';
import { describe, expect, it } from 'vitest';
import { LANGUAGES } from '../src/language';
import { TEXTS, type Texts } from '../src/texts';

/** Words that are the same in French and in English. */
const SAME = ['Menu', 'Pause', 'Volume', 'Score', 'orange', 'triangle'];

/** Every text of a language by its place, such as `map.open`. Functions are kept as they are. */
function flat(value: unknown, place = ''): [string, unknown][] {
  if (typeof value !== 'object' || value === null) return [[place, value]];
  return Object.entries(value).flatMap(([key, part]) =>
    flat(part, place ? `${place}.${key}` : key),
  );
}

/** The texts of a level with each command written as `[command]`. */
function levelTexts({ replay, help, challenge }: Texts, id: string, commands: readonly string[]) {
  const name = (command: string) => `[${command}]`;
  return [
    replay.worlds[id]?.(name),
    ...(help.levels[id]?.(name) ?? []),
    challenge.whyPredict[id]?.(name),
    ...commands.map((best) => challenge.whyPlan[id]?.(name, best)),
  ];
}

const others = LANGUAGES.filter((language) => language !== 'fr');

describe.each(others)('the texts in "%s"', (language) => {
  const french = new Map(flat(TEXTS.fr));
  const translated = new Map(flat(TEXTS[language]));

  it('has the same texts as French, none missing and none left over', () => {
    expect([...translated.keys()].sort()).toEqual([...french.keys()].sort());
    for (const [place, text] of translated) {
      expect(typeof text, place).toBe(typeof french.get(place));
      expect(text, place).not.toBe('');
    }
  });

  it('leaves no text in French', () => {
    const copied = [...translated]
      .filter(([place, text]) => typeof text === 'string' && text === french.get(place))
      .map(([, text]) => text)
      .filter((text) => !SAME.includes(String(text)));
    expect(copied).toEqual([]);
  });

  it.each(LEVELS)('names the same commands as French in level $id', ({ id, commands }) => {
    const named = (texts: Texts) =>
      levelTexts(texts, id, commands).map(
        (text) => text?.match(/\[\w+\]/g)?.sort() ?? text === undefined,
      );
    expect(named(TEXTS[language])).toEqual(named(TEXTS.fr));
  });
});

it('has no text written directly in the components', () => {
  const source = new URL('../src/', import.meta.url);
  const found = readdirSync(source)
    .filter((file) => file.endsWith('.tsx'))
    .flatMap((file) => {
      const code = readFileSync(new URL(file, source), 'utf8').replace(/^\s*(\/\/|\/?\*).*$/gm, '');
      const between = code.matchAll(/(?<!=)>\s*(\p{L}[^<>{}=;()]*)<\//gu);
      const labels = code.matchAll(
        /(?:aria-label|aria-valuetext|title|placeholder|alt)="([^"]+)"/g,
      );
      return [...between, ...labels].map(([, text]) => `${file}: ${text?.trim()}`);
    });
  // The name of the game is the same in every language.
  expect(found).toEqual(['HomeScreen.tsx: Little AI', 'WelcomeScreen.tsx: Little AI']);
});
