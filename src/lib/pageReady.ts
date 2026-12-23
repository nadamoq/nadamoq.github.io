/**
 * Resolves once the character rig is drawn on the home page (or has failed to load, so the loader
 * never waits forever). The loader waits on this before it lifts.
 */
let resolveCharacter: () => void = () => {};

export const characterReady: Promise<void> = new Promise<void>((resolve) => {
  resolveCharacter = resolve;
});

export function markCharacterReady() {
  resolveCharacter();
}
