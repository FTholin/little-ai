import { Dialog } from './Dialog';
import { Entry } from './Entry';
import { addressOf } from './route';
import { useTexts } from './texts';

interface Props {
  onRestart: () => void;
  onSettings: () => void;
  onClose: () => void;
}

export function PauseDialog({ onRestart, onSettings, onClose }: Props) {
  const texts = useTexts();
  const { pause } = texts;
  return (
    <Dialog title={pause.title} onClose={onClose}>
      <nav className="beads" aria-label={texts.menu}>
        <Entry onClick={onClose} shape="triangle-right" color="green" main>
          {pause.resume}
        </Entry>
        <Entry onClick={onRestart} shape="circle" color="orange">
          {pause.restart}
        </Entry>
        <Entry href={addressOf.levels} shape="square" color="blue">
          {texts.allLevels}
        </Entry>
        <Entry onClick={onSettings} shape="square" color="white">
          {texts.settings.title}
        </Entry>
        <Entry href={addressOf.home} shape="circle" color="red">
          {pause.home}
        </Entry>
      </nav>
    </Dialog>
  );
}
