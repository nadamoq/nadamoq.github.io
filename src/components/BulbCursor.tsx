import { useEffect, useRef } from 'react';
import { currentBulbPoint, isLoaderDone, touchBulb } from '../lib/bulbStory';

/** Things that light the bulb up on hover. */
const INTERACTIVE =
  'a,button,summary,select,label[for],[role="button"],input[type="button"],input[type="submit"],input[type="reset"],input[type="checkbox"],input[type="radio"]';

/** Text fields keep the native I-beam, and the bulb steps aside. */
const TEXT_FIELD =
  'input:not([type]),input[type="text"],input[type="email"],input[type="search"],input[type="url"],input[type="tel"],input[type="password"],textarea';

/** How quickly the bulb catches up with the pointer (0 to 1, higher is snappier). */
const FOLLOW = 0.3;

/**
 * A light bulb that follows the pointer. It floats and glows while idle, lights up over links and
 * buttons, and gives a little ring pulse on click. Only mounted for fine pointers (mouse, trackpad);
 * phones and touch screens keep their normal behaviour.
 */
export default function BulbCursor() {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = wrapRef.current;
    if (!el) return;

    if (!fine.matches) {
      // No mouse (phone, tablet): on the home page the bulb drifts around the character on its own,
      // and follows a finger while it is on the screen. Everywhere else there is no bulb.
      const stage = document.querySelector<HTMLElement>('[data-hero-stage]');
      const character = document.querySelector<HTMLElement>('[data-hero-character]');
      if (!stage || !character) return;

      let bx = 0;
      let by = 0;
      let started = false;
      let frame = 0;

      const onTouch = (e: PointerEvent) => {
        if (e.pointerType === 'mouse') return;
        touchBulb.x = e.clientX;
        touchBulb.y = e.clientY;
        touchBulb.until = performance.now() + 3500;
      };
      const loop = () => {
        const stageRect = stage.getBoundingClientRect();
        const onScreen = stageRect.bottom > 160 && stageRect.top < window.innerHeight * 0.85;
        const p = currentBulbPoint(performance.now(), character.getBoundingClientRect(), reduceMotion);
        if (!started) {
          bx = p.x;
          by = p.y;
          started = true;
        }
        bx += (p.x - bx) * 0.14;
        by += (p.y - by) * 0.14;
        el.style.transform = `translate3d(${bx}px, ${by}px, 0)`;
        el.dataset.visible = String(onScreen && isLoaderDone());
        frame = requestAnimationFrame(loop);
      };

      window.addEventListener('pointerdown', onTouch, { passive: true });
      window.addEventListener('pointermove', onTouch, { passive: true });
      frame = requestAnimationFrame(loop);
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener('pointerdown', onTouch);
        window.removeEventListener('pointermove', onTouch);
      };
    }

    const root = document.documentElement;
    root.classList.add('bulb-active');

    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;
    let visible = false;
    let pressTimer: number | undefined;
    let raf = 0;

    const setVisible = (value: boolean) => {
      visible = value;
      el.dataset.visible = String(value);
    };

    const tick = () => {
      const k = reduceMotion ? 1 : FOLLOW;
      x += (targetX - x) * k;
      y += (targetY - y) * k;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        // Snap to the first position so the bulb does not fly in from the corner
        x = targetX;
        y = targetY;
        setVisible(true);
      }
      const target = e.target instanceof Element ? e.target : null;
      el.dataset.text = String(!!target?.closest(TEXT_FIELD));
      el.dataset.hot = String(!!target?.closest(INTERACTIVE));
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      el.dataset.press = 'true';
      window.clearTimeout(pressTimer);
      pressTimer = window.setTimeout(() => {
        el.dataset.press = 'false';
      }, 420);
    };

    const onUp = () => {
      el.dataset.press = 'false';
    };

    const onOut = (e: MouseEvent) => {
      // Left the browser window
      if (!e.relatedTarget) setVisible(false);
    };

    const onEnter = () => setVisible(true);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('mouseout', onOut);
    document.addEventListener('mouseenter', onEnter);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(pressTimer);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('mouseout', onOut);
      document.removeEventListener('mouseenter', onEnter);
      root.classList.remove('bulb-active');
    };
  }, []);

  return (
    <div ref={wrapRef} className="bulb-cursor" data-visible="false" data-hot="false" data-text="false" data-press="false" aria-hidden="true">
      <div className="bulb-cursor__body">
        <span className="bulb-cursor__halo" />
        <svg className="bulb-cursor__svg" width="32" height="32" viewBox="0 0 32 32">
          <path
            className="bulb-cursor__glass"
            d="M16 3a9 9 0 0 0-5.2 16.3c.8.6 1.2 1.4 1.2 2.3V22h8v-.4c0-.9.4-1.7 1.2-2.3A9 9 0 0 0 16 3z"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            className="bulb-cursor__filament"
            d="M13.6 13.4 16 16 18.4 13.4"
            fill="none"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect className="bulb-cursor__cap" x="12" y="23" width="8" height="2" rx="1" />
          <rect className="bulb-cursor__base" x="12.6" y="26" width="6.8" height="2.4" rx="1.2" />
        </svg>
      </div>
      <span className="bulb-cursor__ring" />
    </div>
  );
}
