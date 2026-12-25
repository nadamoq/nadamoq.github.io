/**
 * A build-time setting, or undefined when it is not set. Quotes around the value are removed: a
 * .env file drops them by itself, but a host's dashboard (Vercel) keeps whatever was pasted, so
 * "my-project" copied from .env would otherwise reach the site with the quotes inside it.
 */
export function cleanEnv(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  return value.trim().replace(/^(["'])(.*)\1$/, '$2').trim() || undefined;
}
