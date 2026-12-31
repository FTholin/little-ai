import type { ReactNode } from 'react';
import { BeadPicture, CommandPicture } from './Pictures';
import room from './pictures/room.webp';
import { Robot } from './Robot';
import { addressOf } from './route';
import type { Save } from './save';
import { useTexts } from './texts';

/** The presentation of the game, for someone who has never heard of it. */
export function WelcomeScreen({ save, kept }: { save: Save; kept: boolean }) {
  const texts = useTexts();
  const { welcome } = texts;
  const level = save.game?.level;
  // A new player goes straight to the story, and a returning one to their game.
  const play = level ? addressOf.level(level) : addressOf.story(1);
  const playText = level ? texts.continueLevel(level) : welcome.play;
  return (
    <div className="welcome">
      <header>
        <p className="brand">
          <Robot mood="pleasant" />
          Little AI
        </p>
        <a className="main" href={play} aria-label={playText}>
          {level ? welcome.resume : welcome.play}
        </a>
      </header>
      <main>
        <section className="scene">
          <div className="picture">
            <Robot mood="pleasant" />
          </div>
          <div className="words">
            <h1 tabIndex={-1}>{level ? welcome.back : welcome.title}</h1>
            <p className="text">{level ? welcome.backText : welcome.text}</p>
            <div className="actions">
              <a className="main" href={play}>
                {playText}
              </a>
              {level && (
                <a className="plain" href={addressOf.home}>
                  {welcome.menu}
                </a>
              )}
            </div>
            {kept ? (
              !level && <p className="free">{welcome.free}</p>
            ) : (
              <p className="notice">{texts.notKept}</p>
            )}
          </div>
        </section>
        <section className="how">
          <h2>{welcome.how}</h2>
          <div className="steps">
            <Step text={welcome.steps.try}>
              <div className="trial" aria-hidden="true">
                <div className="string">
                  <BeadPicture shape="circle" color="green" label="+1" />
                  <BeadPicture shape="square" color="orange" label="0" />
                  <BeadPicture shape="circle" color="green" label="+1" />
                </div>
                <div className="shapes">
                  <CommandPicture shape="circle" />
                  <CommandPicture shape="square" />
                </div>
              </div>
            </Step>
            <Step text={welcome.steps.understand}>
              <div className="guesses" aria-hidden="true">
                {(['circle', 'square'] as const).map((shape) => (
                  <p key={shape}>
                    <BeadPicture shape={shape} color="white" />
                    <span>{welcome.guess}</span>
                  </p>
                ))}
              </div>
            </Step>
            <Step text={welcome.steps.discover}>
              {/* A late level, so that the picture does not give away the first ones. */}
              <img src={room} alt={welcome.room} width="640" height="480" loading="lazy" />
            </Step>
          </div>
        </section>
        <section className="idea">
          <Robot mood="neutral" />
          <div>
            <h2>{welcome.idea}</h2>
            {welcome.ideaText.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <a className="main" href={play}>
              {playText}
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}

function Step({ text, children }: { text: readonly string[]; children: ReactNode }) {
  const [title, line] = text;
  return (
    <div>
      <div className="frame">{children}</div>
      <h3>{title}</h3>
      <p>{line}</p>
    </div>
  );
}
