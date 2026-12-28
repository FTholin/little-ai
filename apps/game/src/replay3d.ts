import { createScene, type WorldScene } from '@game/world3d/scene';
import { WebGLRenderer } from 'three';

const MAX_PIXEL_RATIO = 2;
const MIN_PIXEL_RATIO = 0.75;
/** Slower than this, about 40 frames per second, the picture becomes less sharp to stay smooth. */
const SLOW_FRAME_MS = 25;
const FRAMES_TO_JUDGE = 20;

export interface Replay3d extends Pick<WorldScene, 'show' | 'play' | 'turn' | 'setView'> {
  close(): void;
}

/**
 * Draws the 3D world in a box. This file and three.js are only loaded when the replay opens.
 * Throws if the device has no 3D. Calls `onLost` if the 3D stops working later.
 */
export function openReplay3d(box: HTMLElement, calm: boolean, onLost: () => void): Replay3d {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  const { domElement: canvas } = renderer;
  const world = createScene({ calm });
  let ratio = Math.min(MAX_PIXEL_RATIO, devicePixelRatio);
  let request = 0;
  let last = 0;
  let slowness = 0;

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = box;
    if (!width || !height) return;
    renderer.setPixelRatio(ratio);
    // Its size on the page comes from the style sheet.
    renderer.setSize(width, height, false);
    world.resize(width, height);
  };
  const observer = new ResizeObserver(resize);

  function frame(now: number) {
    request = requestAnimationFrame(frame);
    const elapsed = now - last;
    last = now;
    if (!world.update(now)) {
      slowness = 0;
      return;
    }
    renderer.render(world.scene, world.camera);
    slowness = elapsed > SLOW_FRAME_MS ? slowness + 1 : 0;
    if (slowness > FRAMES_TO_JUDGE && ratio > MIN_PIXEL_RATIO) {
      ratio = Math.max(MIN_PIXEL_RATIO, ratio * 0.75);
      slowness = 0;
      resize();
    }
  }

  function close() {
    cancelAnimationFrame(request);
    observer.disconnect();
    canvas.removeEventListener('webglcontextlost', lost);
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }
  function lost() {
    close();
    onLost();
  }

  canvas.addEventListener('webglcontextlost', lost);
  box.append(canvas);
  observer.observe(box);
  resize();
  request = requestAnimationFrame(frame);
  return { ...world, close };
}
