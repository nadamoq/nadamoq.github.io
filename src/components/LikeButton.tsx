import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Heart } from 'lucide-react';
import { useLanguage } from '../i18n';
import { LIKES_ENABLED, fetchLikes, hasLiked, setLiked } from '../lib/likes';

/**
 * A heart with the number of people who liked the site. Pressing it adds a like (and pressing it
 * again takes it back). The number moves at once and is corrected if saving fails.
 */
export default function LikeButton() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const [count, setCount] = useState<number | null>(null);
  const [liked, setLikedState] = useState(hasLiked);
  const busy = useRef(false);

  useEffect(() => {
    if (!LIKES_ENABLED) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const read = () => {
      if (!alive) return;
      fetchLikes()
        .then((n) => alive && setCount(n))
        .catch(() => {}); // offline or blocked: the heart still shows, just without a number
    };
    // The number can wait: Firestore is fetched once the page has loaded and the browser is idle, so
    // it does not compete with what the visitor sees first
    const whenIdle = () => {
      if ('requestIdleCallback' in window) window.requestIdleCallback(read, { timeout: 4000 });
      else timer = setTimeout(read, 2000);
    };
    if (document.readyState === 'complete') whenIdle();
    else window.addEventListener('load', whenIdle, { once: true });
    return () => {
      alive = false;
      window.removeEventListener('load', whenIdle);
      clearTimeout(timer);
    };
  }, []);

  if (!LIKES_ENABLED) return null;

  const toggle = async () => {
    if (busy.current) return;
    busy.current = true;
    const next = !liked;
    setLikedState(next);
    setCount((c) => (c === null ? c : Math.max(0, c + (next ? 1 : -1))));
    try {
      await setLiked(next);
    } catch {
      setLikedState(!next);
      setCount((c) => (c === null ? c : Math.max(0, c + (next ? -1 : 1))));
    } finally {
      busy.current = false;
    }
  };

  const label = liked ? t.footer.unlike : t.footer.like;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={liked}
      aria-label={label}
      title={label}
      className="pointer-events-auto flex h-12 items-center gap-2 rounded-full bg-white px-4 text-navy shadow-warm transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
    >
      <motion.span
        key={liked ? 'on' : 'off'}
        className="grid place-items-center"
        initial={false}
        animate={reduce || !liked ? { scale: 1 } : { scale: [1, 1.4, 1] }}
        transition={{ duration: 0.35 }}
      >
        <Heart className={`h-5 w-5 ${liked ? 'fill-rose-500 text-rose-500' : ''}`} aria-hidden="true" />
      </motion.span>
      {count !== null && (
        <span className="text-sm font-semibold tabular-nums" aria-live="polite">
          {new Intl.NumberFormat('en-US', { notation: 'compact' }).format(count)}
        </span>
      )}
    </button>
  );
}
