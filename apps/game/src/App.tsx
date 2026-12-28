import { useEffect, useRef } from 'react';
import { AboutScreen } from './AboutScreen';
import { HomeScreen } from './HomeScreen';
import { LevelsScreen } from './LevelsScreen';
import { Patterns } from './Pictures';
import { PlayScreen } from './PlayScreen';
import { parseRoute, useHash } from './route';
import { StoryScreen } from './StoryScreen';
import { isOpen, levelOf } from './save';
import { useSave } from './storage';

export function App() {
  const hash = useHash();
  const stored = useSave();
  const shown = useRef(hash);

  // A new screen is announced by its title, as a new page would be.
  useEffect(() => {
    const title = document.querySelector('h1');
    document.title = [...new Set([title?.textContent, 'Little AI'])].join(' · ');
    if (shown.current !== hash) title?.focus();
    shown.current = hash;
  }, [hash]);

  return (
    <>
      <Patterns />
      {screenFor(hash, stored)}
    </>
  );
}

function screenFor(hash: string, stored: ReturnType<typeof useSave>) {
  const route = parseRoute(hash);
  switch (route.screen) {
    case 'home':
      return <HomeScreen {...stored} />;
    case 'story':
      return <StoryScreen scene={route.scene} save={stored.save} />;
    case 'about':
      return <AboutScreen {...stored} />;
    case 'levels':
      return <LevelsScreen {...stored} />;
    case 'level':
    case 'replay': {
      const level = levelOf(route.id);
      // A link to a closed level leads to the map, which explains how to open it.
      return level && isOpen(level, stored.save) ? (
        <PlayScreen key={level.id} level={level} lit={route.screen === 'replay'} {...stored} />
      ) : (
        <LevelsScreen {...stored} refused={route.id} />
      );
    }
  }
}
