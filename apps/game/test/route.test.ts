import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { addressOf, parseRoute } from '../src/route';

describe('addresses', () => {
  it('leads each address to its screen', () => {
    expect(parseRoute('')).toEqual({ screen: 'welcome' });
    expect(parseRoute(addressOf.welcome)).toEqual({ screen: 'welcome' });
    expect(parseRoute(addressOf.home)).toEqual({ screen: 'home' });
    expect(parseRoute(addressOf.levels)).toEqual({ screen: 'levels' });
    expect(parseRoute(addressOf.about)).toEqual({ screen: 'about' });
    expect(parseRoute(addressOf.story(2))).toEqual({ screen: 'story', scene: 2 });
    expect(parseRoute(addressOf.level('2.01'))).toEqual({ screen: 'level', id: '2.01' });
    expect(parseRoute(addressOf.replay('5'))).toEqual({ screen: 'replay', id: '5' });
  });

  it('starts the story again when the scene does not exist', () => {
    for (const hash of ['#story', '#story-0', '#story-4', '#story-1.5', '#story-x']) {
      expect(parseRoute(hash)).toEqual({ screen: 'story', scene: 1 });
    }
  });

  it('accepts any text', () => {
    fc.assert(fc.property(fc.string(), (text) => void parseRoute(`#${text}`)));
    expect(parseRoute('#elsewhere')).toEqual({ screen: 'home' });
  });
});
