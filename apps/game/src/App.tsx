import { hasChallenge } from '@game/engine';
import { useEffect, useRef, useState } from 'react';
import { AboutScreen } from './AboutScreen';
import { ChallengeScreen } from './ChallengeScreen';
import { HomeScreen } from './HomeScreen';
import { LevelsScreen } from './LevelsScreen';
import { useLanguage } from './language';
import { useCalm } from './motion';
import { Patterns } from './Pictures';
import { PlayScreen } from './PlayScreen';
import { addressOf, parseRoute, useHash } from './route';
import { SettingsDialog } from './SettingsDialog';
import { StoryScreen } from './StoryScreen';
import { isOpen, levelOf } from './save';
import { useSave } from './storage';
import { TEXTS, TextsContext } from './texts';
import { WelcomeScreen } from './WelcomeScreen';

export function App() {
  const hash = useHash();
  const stored = useSave();
  const shown = useRef(hash);
  const calm = useCalm(stored.save.calm);
  const language = useLanguage(stored.save.language);
  const [settings, setSettings] = useState(false);

  // A new screen is announced by its title, as a new page would be. The title follows the language.
  useEffect(() => {
    const title = document.querySelector('h1');
    document.title = [...new Set([title?.textContent, 'Little AI'])].join(' · ');
    if (shown.current !== hash) title?.focus();
    shown.current = hash;
  }, [hash, language]);

  return (
    <TextsContext value={TEXTS[language]}>
      <Patterns />
      {screenFor(hash, { ...stored, calm, onSettings: () => setSettings(true) })}
      {/* Above the screens, so that the game in progress stays as it is behind the window. */}
      {settings && (
        <SettingsDialog
          {...stored}
          calm={calm}
          language={language}
          onReplaced={() => {
            // The level on screen belongs to the progress that has just been replaced.
            if (parseRoute(hash).screen !== 'home') window.location.hash = addressOf.home;
          }}
          onClose={() => setSettings(false)}
        />
      )}
    </TextsContext>
  );
}

type Shared = ReturnType<typeof useSave> & { calm: boolean; onSettings: () => void };

function screenFor(hash: string, { calm, onSettings, ...stored }: Shared) {
  const route = parseRoute(hash);
  switch (route.screen) {
    case 'welcome':
      return <WelcomeScreen {...stored} />;
    case 'home':
      return <HomeScreen {...stored} onSettings={onSettings} />;
    case 'story':
      return <StoryScreen scene={route.scene} save={stored.save} />;
    case 'about':
      return <AboutScreen kept={stored.kept} />;
    case 'levels':
      return <LevelsScreen {...stored} />;
    case 'level':
    case 'replay':
    case 'challenge': {
      const level = levelOf(route.id);
      // Like the light, the challenge comes after the win. Before it, the link leads to the level.
      if (
        route.screen === 'challenge' &&
        level &&
        level.id in stored.save.won &&
        hasChallenge(level)
      ) {
        return <ChallengeScreen key={level.id} level={level} save={stored.save} />;
      }
      // A link to a closed level leads to the map, which explains how to open it.
      return level && isOpen(level, stored.save) ? (
        <PlayScreen
          key={level.id}
          level={level}
          lit={route.screen === 'replay'}
          calm={calm}
          onSettings={onSettings}
          {...stored}
        />
      ) : (
        <LevelsScreen {...stored} refused={route.id} />
      );
    }
  }
}
