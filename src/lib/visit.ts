/**
 * Every page is a full page load, so "have we been here already" has to be kept in the browser.
 * sessionStorage lasts as long as the tab: moving between pages and coming back counts as seen,
 * a new visit starts over.
 */
const KEY = 'nada:visited';

function readAndMark() {
  try {
    const seen = window.sessionStorage.getItem(KEY) === '1';
    window.sessionStorage.setItem(KEY, '1');
    return seen;
  } catch {
    // Storage is blocked: treat every load as the first one
    return false;
  }
}

/** True when another page of the site was already opened in this tab. Every page imports this. */
export const visitedBefore = readAndMark();
