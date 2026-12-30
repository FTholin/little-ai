import { CommandPicture } from './Pictures';
import { Robot } from './Robot';
import { addressOf, STORY_SCENES } from './route';
import type { Save } from './save';
import { useTexts } from './texts';

const PICTURES = [
  <Robot key="birth" mood="neutral" />,
  <div key="commands" className="pair">
    <CommandPicture shape="circle" />
    <CommandPicture shape="square" />
  </div>,
  <Robot key="joy" mood="pleasant" />,
];

export function StoryScreen({ scene, save }: { scene: number; save: Save }) {
  const texts = useTexts();
  const { title, text } = texts.story.scenes[scene - 1] as (typeof texts.story.scenes)[number];
  // Someone who comes back to the story goes on with their game instead of losing it.
  const level = save.game?.level;
  const play = addressOf.level(level ?? '0');
  const last = scene === STORY_SCENES;
  return (
    <main className="scene">
      <div className="picture">{PICTURES[scene - 1]}</div>
      <div className="words">
        <p className="dots">
          <span className="spoken">{texts.story.progress(scene, STORY_SCENES)}</span>
          {PICTURES.map(({ key }, index) => (
            <i key={key} className={index === scene - 1 ? 'on' : ''} />
          ))}
        </p>
        <h1 tabIndex={-1}>{title}</h1>
        <p className="text">{text}</p>
        <div className="actions">
          <a className="main" href={last ? play : addressOf.story(scene + 1)}>
            {!last ? texts.story.next : level ? texts.continueLevel(level) : texts.story.start}
          </a>
          {!last && (
            <a className="plain" href={play}>
              {texts.story.skip}
            </a>
          )}
        </div>
      </div>
    </main>
  );
}
