import { useId } from 'react';
import { SAMPLE_CRY } from './cries';
import { playCry } from './cry';
import { Dialog } from './Dialog';
import { isLanguage, LANGUAGES, type Language, NAMES } from './language';
import { SavedData } from './SavedData';
import { MAX_VOLUME, type Save } from './save';
import { updateSave } from './storage';
import { useTexts } from './texts';

interface Props {
  save: Save;
  /** The one on screen, whether the player or the browser asked for it. */
  language: Language;
  kept: boolean;
  /** Fewer animations, whether the player or the system asked for it. */
  calm: boolean;
  /** Another progress took the place of this one. */
  onReplaced: () => void;
  onClose: () => void;
}

/** Every change applies right away. */
export function SettingsDialog({ save, language, kept, calm, onReplaced, onClose }: Props) {
  const texts = useTexts();
  const { settings } = texts;
  const { sound, volume } = save;
  const slider = useId();
  const percent = settings.volumeValue((volume / MAX_VOLUME) * 100);
  const change = (changed: Partial<Save>) => updateSave((saved) => ({ ...saved, ...changed }));
  return (
    <Dialog title={settings.title} onClose={onClose}>
      <label className="setting">
        {settings.language}
        <select
          value={language}
          onChange={({ target }) => isLanguage(target.value) && change({ language: target.value })}
        >
          {LANGUAGES.map((code) => (
            <option key={code} value={code} lang={code}>
              {NAMES[code]}
            </option>
          ))}
        </select>
      </label>
      <Switch checked={sound} onChange={(on) => change({ sound: on })}>
        {settings.sound}
      </Switch>
      <div className="setting">
        <label htmlFor={slider}>{settings.volume}</label>
        <span aria-hidden="true">{percent}</span>
        <input
          id={slider}
          type="range"
          min={1}
          max={MAX_VOLUME}
          value={volume}
          aria-valuetext={percent}
          disabled={!sound}
          onChange={({ target }) => {
            const chosen = target.valueAsNumber;
            change({ volume: chosen });
            // The player hears what they choose.
            playCry(SAMPLE_CRY, chosen);
          }}
        />
      </div>
      <Switch checked={calm} onChange={(on) => change({ calm: on })}>
        {settings.calm}
      </Switch>
      <h3>{settings.progress}</h3>
      <p>{kept ? texts.data.help : texts.notKept}</p>
      <SavedData save={save} onReplaced={onReplaced} />
      <button type="button" className="main" onClick={onClose}>
        {texts.close}
      </button>
    </Dialog>
  );
}

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: string;
}

function Switch({ checked, onChange, children }: SwitchProps) {
  return (
    <label className="setting">
      {children}
      <input
        type="checkbox"
        role="switch"
        aria-checked={checked}
        className="switch"
        checked={checked}
        onChange={({ target }) => onChange(target.checked)}
      />
    </label>
  );
}
