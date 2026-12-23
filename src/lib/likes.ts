/**
 * The site's like counter. The total lives in one Firestore document (likes/site, field "count");
 * the browser remembers on its own whether this visitor already liked, so one person can't pile
 * up likes by pressing the heart again after a reload. Firebase is loaded only when the heart is
 * on screen, so it stays out of the first paint.
 *
 * Needs VITE_FIREBASE_API_KEY and VITE_FIREBASE_PROJECT_ID (see .env.example). Without them the
 * heart does not show at all.
 */
const env = import.meta.env;

const config = {
  apiKey: (env.VITE_FIREBASE_API_KEY as string | undefined)?.trim() ?? '',
  projectId: (env.VITE_FIREBASE_PROJECT_ID as string | undefined)?.trim() ?? '',
  appId: (env.VITE_FIREBASE_APP_ID as string | undefined)?.trim() || undefined,
};

export const LIKES_ENABLED = Boolean(config.apiKey && config.projectId);

const STORAGE_KEY = 'portfolio-liked';

export function hasLiked(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false; // storage blocked (private mode): the heart still works for this visit
  }
}

function remember(liked: boolean) {
  try {
    if (liked) localStorage.setItem(STORAGE_KEY, '1');
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

/** The lite build is enough (no live listeners) and is much smaller than the full Firestore */
async function counter() {
  const [{ getApps, initializeApp }, fs] = await Promise.all([import('firebase/app'), import('firebase/firestore/lite')]);
  const app = getApps()[0] ?? initializeApp(config);
  return { fs, ref: fs.doc(fs.getFirestore(app), 'likes', 'site') };
}

export async function fetchLikes(): Promise<number> {
  const { fs, ref } = await counter();
  const snap = await fs.getDoc(ref);
  return snap.exists() ? Math.max(0, Number(snap.data().count) || 0) : 0;
}

/** Adds this visitor's like, or takes it back. The first like ever creates the document. */
export async function setLiked(liked: boolean): Promise<void> {
  const { fs, ref } = await counter();
  await fs.setDoc(ref, { count: fs.increment(liked ? 1 : -1) }, { merge: true });
  remember(liked);
}
