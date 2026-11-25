import { useEffect } from 'react';

/**
 * For arriving from another page with a link like /#contact: the sections do not exist yet when the
 * browser looks for the anchor, so scroll to it once React has drawn the page.
 */
export function useScrollToHash() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }));
    return () => cancelAnimationFrame(frame);
  }, []);
}
