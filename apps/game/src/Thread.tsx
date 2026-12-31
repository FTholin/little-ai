import { COUNTED_BEADS, type Game } from '@game/engine';
import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { colorOf, type Look } from './look';
import { BeadPicture } from './Pictures';
import { usePress } from './press';
import { signed, useTexts } from './texts';

type Move = Game['moves'][number];

const SLIDE_MS = 380;
const DRAG_TOLERANCE = 6;

interface Props {
  game: Game;
  look: Look;
  /** Position of the bead the game suggests to replay next. */
  suggested: number | null;
  /** Fewer animations. */
  calm: boolean;
  onReplay: (index: number) => void;
  onEdit: (move: Move) => void;
}

export function Thread({ game, look, suggested, calm, onReplay, onEdit }: Props) {
  const texts = useTexts();
  const { level, moves } = game;
  const first = Math.max(0, moves.length - level.threadLength);
  const scroller = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const dragged = useRef(false);
  const shown = useRef(moves.length);
  const [atPresent, setAtPresent] = useState(true);
  const [active, setActive] = useState<number | null>(null);

  const beadAt = (index: number) =>
    list.current?.querySelector<HTMLButtonElement>(`[data-index="${index}"]`);
  // Only one bead is in the tab order. The arrows reach the others.
  const reachable = active !== null && active >= first && active < moves.length ? active : null;
  const tabbable = reachable ?? moves.length - 1;

  const toPresent = (behavior: ScrollBehavior = 'auto') => {
    const box = scroller.current;
    box?.scrollTo({ left: box.scrollWidth, behavior });
  };

  useLayoutEffect(() => {
    const isNew = moves.length > shown.current;
    shown.current = moves.length;
    toPresent();
    if (!isNew) return setActive(null);

    const box = scroller.current?.getBoundingClientRect();
    if (suggested === null) {
      setActive(null);
    } else {
      // The next bead to replay must stay in sight and under the player's fingers.
      const bead = beadAt(suggested);
      if (bead && box && bead.getBoundingClientRect().left < box.left) {
        bead.scrollIntoView({ inline: 'center', block: 'nearest' });
      }
      bead?.focus({ preventScroll: true });
    }
    const width = list.current?.lastElementChild?.getBoundingClientRect().width;
    if (width && !calm) {
      list.current?.animate(
        [{ transform: `translateX(${width}px)` }, { transform: 'translateX(0)' }],
        { duration: SLIDE_MS, easing: 'cubic-bezier(.3,.9,.3,1)' },
      );
    }
  }, [moves, suggested]);

  // When the window changes size, a player who was at the present stays there.
  useEffect(() => {
    const box = scroller.current;
    if (!box || !atPresent) return;
    const observer = new ResizeObserver(() => box.scrollTo({ left: box.scrollWidth }));
    observer.observe(box);
    return () => observer.disconnect();
  }, [atPresent]);

  function onScroll() {
    const box = scroller.current;
    const width = list.current?.lastElementChild?.clientWidth ?? 0;
    if (box) setAtPresent(box.scrollWidth - box.clientWidth - box.scrollLeft < width);
  }

  /** Slides the thread with the mouse. Touch screens already do it on their own. */
  function onPointerDown(event: PointerEvent) {
    dragged.current = false;
    const box = scroller.current;
    if (!box || event.pointerType !== 'mouse' || event.button !== 0) return;
    const { clientX } = event;
    const { scrollLeft } = box;
    const stop = new AbortController();
    const { signal } = stop;
    window.addEventListener(
      'pointermove',
      (move) => {
        if (Math.abs(move.clientX - clientX) > DRAG_TOLERANCE) dragged.current = true;
        if (dragged.current) box.scrollLeft = scrollLeft - (move.clientX - clientX);
      },
      { signal },
    );
    window.addEventListener('pointerup', () => stop.abort(), { signal });
    window.addEventListener('pointercancel', () => stop.abort(), { signal });
  }

  function onKeyDown(event: KeyboardEvent) {
    const target = {
      ArrowLeft: tabbable - 1,
      ArrowRight: tabbable + 1,
      Home: first,
      End: moves.length - 1,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    beadAt(Math.min(Math.max(target, first), moves.length - 1))?.focus();
  }

  return (
    <section className="thread" aria-label={texts.thread}>
      {!atPresent && (
        <button
          type="button"
          className="present"
          onClick={() => toPresent(calm ? 'auto' : 'smooth')}
        >
          {texts.present}
        </button>
      )}
      <div
        className="scroller"
        ref={scroller}
        onScroll={onScroll}
        onPointerDown={onPointerDown}
        onClickCapture={(event) => {
          if (dragged.current && event.detail !== 0) event.stopPropagation();
          dragged.current = false;
        }}
      >
        <div className="track">
          <div className="counted" />
          <ol ref={list} onKeyDown={onKeyDown}>
            {Array.from({ length: Math.max(0, COUNTED_BEADS - moves.length) }, (_, gap) => (
              <li key={`gap-${gap}`} className="gap" aria-hidden="true" />
            ))}
            {moves.slice(first).map((move, position) => {
              const index = first + position;
              return (
                <Bead
                  // A move is its place in the game.
                  key={index}
                  index={index}
                  move={move}
                  game={game}
                  look={look}
                  last={index === moves.length - 1}
                  suggested={index === suggested}
                  tabbable={index === tabbable}
                  onFocus={() => setActive(index)}
                  onReplay={() => onReplay(index)}
                  onEdit={() => onEdit(move)}
                />
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

interface BeadProps {
  index: number;
  move: Move;
  game: Game;
  look: Look;
  last: boolean;
  suggested: boolean;
  tabbable: boolean;
  onFocus: () => void;
  onReplay: () => void;
  onEdit: () => void;
}

function Bead(props: BeadProps) {
  const { index, move, game, look, last, suggested, tabbable, onFocus, onReplay, onEdit } = props;
  const texts = useTexts();
  const press = usePress(onReplay, onEdit);
  const shape = look.shapes[move.command];
  const color = colorOf(game.level, look, move);
  // When the player names everything, a bead does not tell its points: it is up to them to mark it.
  const points = game.level.appearance ? signed(move.points) : null;
  const label = texts.bead(index + 1, texts.shape(shape), texts.color[color], points);
  return (
    <li>
      <button
        type="button"
        className={`bead ${last ? 'last' : ''} ${suggested ? 'suggested' : ''}`}
        data-index={index}
        tabIndex={tabbable ? 0 : -1}
        aria-label={suggested ? `${label}, ${texts.suggested}` : label}
        onFocus={onFocus}
        {...press}
      >
        <BeadPicture shape={shape} color={color} {...(points && { label: points })} />
      </button>
    </li>
  );
}
