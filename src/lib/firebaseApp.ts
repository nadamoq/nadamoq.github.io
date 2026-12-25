/**
 * The one Firebase web app the site shares: the like counter (Firestore) and the visit analytics
 * both use it, so it is created once, with the same settings. Values come from .env (see
 * .env.example); the web config is public by design.
 */
const env = import.meta.env;
const read = (key: string) => (env[key] as string | undefined)?.trim() || undefined;

export const firebaseConfig = {
  apiKey: read('VITE_FIREBASE_API_KEY') ?? '',
  projectId: read('VITE_FIREBASE_PROJECT_ID') ?? '',
  appId: read('VITE_FIREBASE_APP_ID'),
  measurementId: read('VITE_FIREBASE_MEASUREMENT_ID'),
};

/** Loads the Firebase core on demand and returns the shared app */
export async function getFirebaseApp() {
  const { getApps, initializeApp } = await import('firebase/app');
  return getApps()[0] ?? initializeApp(firebaseConfig);
}
