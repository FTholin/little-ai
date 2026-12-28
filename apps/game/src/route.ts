import { useSyncExternalStore } from 'react';

export const STORY_SCENES = 3;

export type Route =
  | { readonly screen: 'home' | 'levels' | 'about' }
  | { readonly screen: 'story'; readonly scene: number }
  | { readonly screen: 'level' | 'replay' | 'challenge'; readonly id: string };

/** Addresses live after the `#`, so they work on any host and without a connection. */
export const addressOf = {
  home: '#home',
  levels: '#levels',
  about: '#about',
  story: (scene: number) => `#story-${scene}`,
  level: (id: string) => `#level-${id}`,
  /** The same level with the light on. */
  replay: (id: string) => `#replay-${id}`,
  challenge: (id: string) => `#challenge-${id}`,
};

/** Reads an address. An unknown one leads home. */
export function parseRoute(hash: string): Route {
  const [, screen, detail = ''] = /^#([a-z]+)(?:-(.*))?$/.exec(hash) ?? [];
  if (screen === 'levels' || screen === 'about') return { screen };
  if (screen === 'level' || screen === 'replay' || screen === 'challenge') {
    return { screen, id: detail };
  }
  if (screen === 'story') {
    const scene = Number(detail);
    const exists = Number.isInteger(scene) && scene >= 1 && scene <= STORY_SCENES;
    return { screen, scene: exists ? scene : 1 };
  }
  return { screen: 'home' };
}

function subscribe(listener: () => void) {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}

export const useHash = () => useSyncExternalStore(subscribe, () => window.location.hash);
