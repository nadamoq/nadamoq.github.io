/**
 * Shared bits of the "the bulb is your idea" story: whether the loader has lifted yet, the two
 * events the story uses, and where the bulb goes on screens with no mouse.
 */

/** The loader has lifted and the page is in view */
export const LOADER_DONE_EVENT = 'nada:loader-done';
/** The loader's bulb has landed on the headline: light it */
export const BULB_LIT_EVENT = 'nada:bulb-lit';

let loaderDone = false;

export function markLoaderDone() {
  if (loaderDone) return;
  loaderDone = true;
  window.dispatchEvent(new Event(LOADER_DONE_EVENT));
}

export function isLoaderDone() {
  return loaderDone;
}

/**
 * Phones and tablets have no mouse, so the bulb drifts around her by itself, and follows a finger
 * while one is on the screen (and for a moment after).
 */
export const touchBulb = { x: 0, y: 0, until: 0 };

/** The calm drifting path of the bulb around the character (rect: the character's box on screen). */
function ambientPoint(timeSec: number, rect: DOMRect, reduced: boolean) {
  if (reduced) {
    return { x: rect.left + rect.width * 0.82, y: rect.top + rect.height * 0.26 };
  }
  return {
    x: rect.left + rect.width * (0.5 + 0.52 * Math.sin(timeSec * 0.45)),
    y: rect.top + rect.height * (0.3 + 0.12 * Math.sin(timeSec * 0.75 + 1.2)),
  };
}

/** Where the bulb is right now on a screen with no mouse: under a finger, or on its own path. */
export function currentBulbPoint(nowMs: number, characterRect: DOMRect, reduced: boolean) {
  if (nowMs < touchBulb.until) return { x: touchBulb.x, y: touchBulb.y };
  return ambientPoint(nowMs / 1000, characterRect, reduced);
}
