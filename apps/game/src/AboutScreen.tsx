import { addressOf } from './route';
import { SavedData } from './SavedData';
import type { Save } from './save';
import { texts } from './texts';

export function AboutScreen({ save, kept }: { save: Save; kept: boolean }) {
  const { about } = texts;
  return (
    <main className="page reading">
      <a className="plain" href={addressOf.home}>
        {texts.home}
      </a>
      <h1 tabIndex={-1}>{about.title}</h1>
      <h2>{about.origin}</h2>
      <Paragraphs lines={about.originText} />
      <h2>{about.credits}</h2>
      <Paragraphs lines={about.creditsText} />
      <ul>
        <li>
          <a href="https://github.com/OlivierGeorgeon/IOS-AImergence">{about.original}</a>
        </li>
        <li>
          <a href="https://github.com/FTholin/little-ai">{about.code}</a>
        </li>
      </ul>
      <h2>{about.privacy}</h2>
      <Paragraphs lines={about.privacyText} />
      {!kept && <p className="notice">{texts.notKept}</p>}
      <SavedData save={save} />
    </main>
  );
}

const Paragraphs = ({ lines }: { lines: readonly string[] }) =>
  lines.map((line) => <p key={line}>{line}</p>);
