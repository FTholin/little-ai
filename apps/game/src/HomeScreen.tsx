import { Entry } from './Entry';
import { Robot } from './Robot';
import { addressOf } from './route';
import type { Save } from './save';
import { useTexts } from './texts';

interface Props {
  save: Save;
  kept: boolean;
  onSettings: () => void;
}

export function HomeScreen({ save, kept, onSettings }: Props) {
  const texts = useTexts();
  const { game } = save;
  return (
    <main className="scene">
      <div className="picture">
        <Robot mood="pleasant" />
      </div>
      <div className="words">
        <h1 className="logo" tabIndex={-1}>
          Little AI
        </h1>
        <p className="text">{texts.pitch}</p>
        <nav className="beads" aria-label={texts.menu}>
          {game ? (
            <>
              <Entry href={addressOf.level(game.level)} shape="circle" color="green" main>
                {texts.continueLevel(game.level)}
              </Entry>
              <Entry href={addressOf.levels} shape="square" color="blue">
                {texts.allLevels}
              </Entry>
              <Entry href={addressOf.story(1)} shape="circle" color="red">
                {texts.seeStory}
              </Entry>
            </>
          ) : (
            <Entry href={addressOf.story(1)} shape="circle" color="green" main>
              {texts.start}
            </Entry>
          )}
          <Entry onClick={onSettings} shape="square" color="white">
            {texts.settings.title}
          </Entry>
          <Entry href={addressOf.about} shape="triangle-right" color="orange">
            {texts.about.title}
          </Entry>
        </nav>
        {!kept && <p className="notice">{texts.notKept}</p>}
      </div>
    </main>
  );
}
