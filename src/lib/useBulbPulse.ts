import { useEffect, useState } from 'react';
import { BULB_LIT_EVENT, isLoaderDone } from './bulbStory';

/** How far the pointer has to travel (px) after the loader lifts before it counts as "moved" */
const MOVE_THRESHOLD = 30;

/**
 * Drives the bulb in the headline and the hint under it.
 *  - lit: true while the visitor is moving the pointer (or touching), and for a moment when the
 *    loader's bulb lands on the headline
 *  - moved: true once the visitor has moved the pointer a little after the page appeared
 * Movement during the loader does not count, so the hint is still there when the page shows.
 */
export function useBulbPulse() {
  const [lit, setLit] = useState(false);
  const [moved, setMoved] = useState(false);

  useEffect(() => {
    let timer = 0;
    let last: { x: number; y: number } | null = null;
    let travelled = 0;

    const flash = (ms: number) => {
      setLit(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setLit(false), ms);
    };

    const onPointer = (e: PointerEvent) => {
      const prev = last;
      last = { x: e.clientX, y: e.clientY };
      if (!isLoaderDone()) return;
      if (prev) travelled += Math.hypot(e.clientX - prev.x, e.clientY - prev.y);
      if (e.type === 'pointerdown') travelled += MOVE_THRESHOLD;
      if (travelled > MOVE_THRESHOLD) {
        setMoved(true);
        flash(1400);
      }
    };
    const onArrive = () => flash(2600);

    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('pointerdown', onPointer, { passive: true });
    window.addEventListener(BULB_LIT_EVENT, onArrive);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onPointer);
      window.removeEventListener(BULB_LIT_EVENT, onArrive);
    };
  }, []);

  return { lit, moved };
}
