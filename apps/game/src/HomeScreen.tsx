import type { Color, Shape } from '@game/engine';
import { BeadPicture } from './Pictures';
import { Robot } from './Robot';
import { addressOf } from './route';
import type { Save } from './save';
import { texts } from './texts';

export function HomeScreen({ save, kept }: { save: Save; kept: boolean }) {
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
          <Entry href={addressOf.about} shape="triangle-right" color="orange">
            {texts.about.title}
          </Entry>
        </nav>
        {!kept && <p className="notice">{texts.notKept}</p>}
      </div>
    </main>
  );
}

interface EntryProps {
  href: string;
  shape: Shape;
  color: Color;
  main?: boolean;
  children: string;
}

function Entry({ href, shape, color, main = false, children }: EntryProps) {
  return (
    <a href={href} className={main ? 'entry first' : 'entry'}>
      <BeadPicture shape={shape} color={color} />
      {children}
    </a>
  );
}
