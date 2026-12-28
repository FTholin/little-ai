import type { Color, Shape } from '@game/engine';
import { BeadPicture } from './Pictures';

type Props = {
  shape: Shape;
  color: Color;
  main?: boolean;
  children: string;
} & ({ href: string } | { onClick: () => void });

/** One bead of a menu. It leads to another screen, or acts on this one. */
export function Entry({ shape, color, main = false, children, ...target }: Props) {
  const className = main ? 'entry first' : 'entry';
  const content = (
    <>
      <BeadPicture shape={shape} color={color} />
      {children}
    </>
  );
  return 'href' in target ? (
    <a href={target.href} className={className}>
      {content}
    </a>
  ) : (
    <button type="button" onClick={target.onClick} className={className}>
      {content}
    </button>
  );
}
