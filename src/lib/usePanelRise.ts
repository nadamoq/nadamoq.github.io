import { useEffect, type RefObject } from 'react';
import { useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';

/**
 * Style for the dark panel's entrance: it rises, scales up and tilts back to flat as its section
 * scrolls in, spread over a long scroll so it feels slow. With reduced motion it stays put.
 */
export function usePanelRise(ref: RefObject<HTMLElement | null>) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 50%'] });
  // A copy of the progress, animated on the page's own frame loop (same as the other sections)
  const enter = useMotionValue(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => enter.set(v));
  useEffect(() => {
    enter.set(reduce ? 1 : scrollYProgress.get());
  }, [enter, scrollYProgress, reduce]);
  const y = useTransform(enter, [0, 1], [180, 0]);
  const scale = useTransform(enter, [0, 1], [0.88, 1]);
  const rotateX = useTransform(enter, [0, 1], [reduce ? 0 : 14, 0]);
  const opacity = useTransform(enter, [0, 0.4], [0.2, 1]);
  return { y, scale, rotateX, opacity, transformPerspective: 1400, transformOrigin: '50% 0%' };
}
