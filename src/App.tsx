import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Logo from './components/Logo';
import Process from './components/Process';
import ProjectsPlayer from './components/ProjectsPlayer';
import Skills from './components/Skills';
import Contact from './components/Contact';
import Footer from './components/Footer';
import FloatingActions from './components/FloatingActions';
import { useScrollToHash } from './lib/useScrollToHash';
import { markCharacterReady } from './lib/pageReady';
import { drawBulbLight } from './lib/bulbLight';
import { currentBulbPoint } from './lib/bulbStory';
import ExperienceTimeline from './components/ExperienceTimeline';
import {
  AnimationFrameState,
  computePeriodicBlink,
  SEQUENCE_STEPS,
  TOTAL_DURATION_SEC,
} from './lib/animationTimeline';
import {
  CharacterRig,
  initializeCharacterRig,
  NATIVE_HEIGHT,
  NATIVE_WIDTH,
  renderCharacterFrame,
} from './lib/characterRig';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/** With no pointer or scroll input for this long, she starts glancing around on her own. */
const IDLE_MS = 2000;

/** Where she glances to when idle: [gazeX, gazeY]. She comes back to the viewer between glances. */
const GLANCES: [number, number][] = [
  [-0.55, 0.05],
  [0.55, 0.05],
  [-0.7, 0],
  [0.7, 0],
  [0.3, 0.22],
  [-0.3, 0.2],
];

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLElement | null>(null);
  const rigRef = useRef<CharacterRig | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number | null>(null);

  // Interactive cursor-tracking state
  const targetCursorXRef = useRef<number>(0);
  const targetCursorYRef = useRef<number>(0);
  const currentCursorXRef = useRef<number>(0);
  const currentCursorYRef = useRef<number>(0);
  const currentHeadFollowRef = useRef<number>(0);
  const cursorClockRef = useRef<number>(0);

  // Phones have no cursor, so she also reacts to scrolling and glances around when left alone
  const lastInputRef = useRef<number>(0);
  const mouseSeenRef = useRef<boolean>(false);
  const scrollGazeRef = useRef<number>(0);
  const lastScrollYRef = useRef<number>(0);
  const glanceRef = useRef({ x: 0, y: 0.05, offCenter: false, nextAt: 0 });

  // The bulb cursor's light on her face, and the little "she noticed it" reaction
  const pointerRef = useRef({ x: -1000, y: -1000 }); // latest pointer position, in viewport px
  const lightPosRef = useRef({ x: -1000, y: -1000 }); // the same, eased like the bulb follows it
  const lightLevelRef = useRef(0); // 0..1, eased
  const lightOnRef = useRef(false); // a mouse is in the window
  const lightCanvasRef = useRef({ x: 0, y: 0, k: 0 }); // what drawState paints
  const insideHeroRef = useRef(false);
  const reactStartRef = useRef(0);

  const [rigReady, setRigReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useScrollToHash();

  const drawState = useCallback((state: AnimationFrameState) => {
    const canvas = canvasRef.current;
    const rig = rigRef.current;
    if (!canvas || !rig) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderCharacterFrame(ctx, rig, state, 'composite');
    const light = lightCanvasRef.current;
    drawBulbLight(ctx, NATIVE_WIDTH, NATIVE_HEIGHT, light.x, light.y, light.k);
  }, []);

  // Initialize pixel-exact character rig
  useEffect(() => {
    let cancelled = false;
    initializeCharacterRig()
      .then((rig) => {
        if (cancelled) return;
        rigRef.current = rig;
        setRigReady(true);
        markCharacterReady();
        drawState({
          timeSec: 0,
          durationSec: TOTAL_DURATION_SEC,
          activeStep: SEQUENCE_STEPS[0],
          gazeX: 0,
          gazeY: 0,
          blink: 0,
          headAngleDeg: 0,
          headDx: 0,
          headDy: 0,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        markCharacterReady();
        setLoadError(
          err instanceof Error ? err.message : 'Unable to load character assets.'
        );
      });
    return () => {
      cancelled = true;
    };
  }, [drawState]);

  // Track the pointer on the window, so she keeps following it over the header too
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      lastInputRef.current = performance.now();
      if (e.pointerType === 'mouse') mouseSeenRef.current = true;
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetCursorXRef.current = clamp(nx * 1.15, -1, 1);
      targetCursorYRef.current = clamp(ny * 0.45, -0.5, 0.5);

      // The bulb (mouse and pen only, like BulbCursor): its light follows it, and she notices it
      // when it comes into the hero.
      if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
        pointerRef.current = { x: e.clientX, y: e.clientY };
        if (!lightOnRef.current) lightPosRef.current = { x: e.clientX, y: e.clientY }; // no fly-in
        lightOnRef.current = true;
        const inside = nx >= -1 && nx <= 1 && ny >= -1 && ny <= 1;
        const now = performance.now();
        if (inside && !insideHeroRef.current && now - reactStartRef.current > 2500) {
          reactStartRef.current = now;
        }
        insideHeroRef.current = inside;
      }
    };
    const onPointerLeave = () => {
      targetCursorXRef.current = 0;
      targetCursorYRef.current = 0;
    };
    const onMouseOut = (e: MouseEvent) => {
      // Left the browser window: the bulb goes, and so does its light
      if (!e.relatedTarget) {
        lightOnRef.current = false;
        insideHeroRef.current = false;
      }
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('mouseout', onMouseOut);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('mouseout', onMouseOut);
    };
  }, []);

  // Scrolling makes her look the way the page moves: down while the visitor scrolls down, up while
  // scrolling up. The nudge is added to the gaze in the loop below and fades once scrolling stops.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    lastScrollYRef.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastScrollYRef.current;
      lastScrollYRef.current = y;
      if (Math.abs(dy) < 1) return;
      lastInputRef.current = performance.now();
      scrollGazeRef.current = clamp(scrollGazeRef.current + clamp(dy * 0.02, -0.12, 0.12), -0.35, 0.5);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // 60fps cursor-tracking animation loop
  useEffect(() => {
    if (!rigReady) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Idle glances run on touch-only devices, and on a desktop until the mouse has moved once.
    // Once a mouse is in play she keeps looking at it, even when it is still.
    const touchOnly = window.matchMedia('(hover: none)').matches;

    const tick = (now: number) => {
      if (lastTickRef.current === null) {
        lastTickRef.current = now;
      }
      const rawDt = Math.min(0.05, (now - lastTickRef.current) / 1000);
      lastTickRef.current = now;

      cursorClockRef.current += rawDt;
      const t = cursorClockRef.current;

      // Smooth spring-like damping toward cursor target
      const eyeSmoothing = 1 - Math.exp(-rawDt * 10.5);
      const headSmoothing = 1 - Math.exp(-rawDt * 4.2);

      // Where she wants to look: the pointer, nudged by scrolling. With no input for a while she
      // glances around by herself: an off-center look for about a second, then back to the viewer.
      scrollGazeRef.current *= Math.exp(-rawDt * 2.2);
      let aimX = targetCursorXRef.current;
      let aimY = targetCursorYRef.current;
      const idle =
        !reducedMotion &&
        !touchOnly &&
        !mouseSeenRef.current &&
        now - lastInputRef.current > IDLE_MS;
      if (idle) {
        const g = glanceRef.current;
        if (now >= g.nextAt) {
          if (g.offCenter) {
            g.x = 0;
            g.y = 0.05;
            g.offCenter = false;
            g.nextAt = now + 1400 + Math.random() * 1600;
          } else {
            const [gx, gy] = GLANCES[Math.floor(Math.random() * GLANCES.length)];
            g.x = gx;
            g.y = gy;
            g.offCenter = true;
            g.nextAt = now + 900 + Math.random() * 1100;
          }
        }
        aimX = g.x;
        aimY = g.y;
      }
      // With no mouse (phone, tablet) she follows the bulb that drifts around her, or a finger
      if (touchOnly && stageRef.current && canvasRef.current) {
        const stageRect = stageRef.current.getBoundingClientRect();
        const bulb = currentBulbPoint(now, canvasRef.current.getBoundingClientRect(), reducedMotion);
        aimX = clamp(((bulb.x - stageRect.left) / stageRect.width) * 2 - 1, -1, 1);
        aimY = clamp((((bulb.y - stageRect.top) / stageRect.height) * 2 - 1) * 0.45, -0.5, 0.5);
        pointerRef.current = bulb;
        if (!lightOnRef.current) lightPosRef.current = { ...bulb };
        lightOnRef.current = true;
      }
      aimY = clamp(aimY + scrollGazeRef.current, -0.5, 0.5);

      currentCursorXRef.current += (aimX - currentCursorXRef.current) * eyeSmoothing;
      currentCursorYRef.current += (aimY - currentCursorYRef.current) * eyeSmoothing;
      currentHeadFollowRef.current += (aimX - currentHeadFollowRef.current) * headSmoothing;

      // Smooth side-to-side head sway + gentle breathing idle motion on the Head Layer
      // She notices the bulb when it comes into the hero: a quick blink and a very slight tilt of the
      // head toward it, then she settles (about a second). The light flares with it. The head layer
      // overlaps the fixed shoulders, so there is no lift and the tilt stays small: more than that
      // pulls the head's lower edge away from the shoulders and a seam shows.
      let notice = 0;
      let noticeBlink = 0;
      if (!reducedMotion && reactStartRef.current > 0) {
        const r = (now - reactStartRef.current) / 1100;
        if (r >= 0 && r < 1) {
          notice = Math.sin(Math.PI * r);
          if (r > 0.12 && r < 0.32) noticeBlink = Math.sin((Math.PI * (r - 0.12)) / 0.2);
        }
      }
      const noticeSide = currentCursorXRef.current >= 0 ? 1 : -1;

      // The bulb's light on her: it follows the pointer the way the bulb does, and is brighter the
      // closer the bulb is to her face. Off when there is no mouse in the window.
      const canvasEl = canvasRef.current;
      if (canvasEl) {
        const rect = canvasEl.getBoundingClientRect();
        const follow = reducedMotion ? 1 : 1 - Math.exp(-rawDt * 20);
        const lp = lightPosRef.current;
        lp.x += (pointerRef.current.x - lp.x) * follow;
        lp.y += (pointerRef.current.y - lp.y) * follow;
        const cx = ((lp.x - rect.left) / rect.width) * NATIVE_WIDTH;
        const cy = ((lp.y - rect.top) / rect.height) * NATIVE_HEIGHT;
        const d = Math.hypot(cx - NATIVE_WIDTH * 0.5, cy - NATIVE_HEIGHT * 0.36);
        const near = clamp(1 - d / (NATIVE_WIDTH * 1.6), 0, 1);
        const wanted = lightOnRef.current ? Math.pow(near, 0.6) : 0;
        lightLevelRef.current += (wanted - lightLevelRef.current) * (1 - Math.exp(-rawDt * 5));
        lightCanvasRef.current = {
          x: clamp(cx, -NATIVE_WIDTH * 0.25, NATIVE_WIDTH * 1.25),
          y: clamp(cy, -NATIVE_HEIGHT * 0.25, NATIVE_HEIGHT * 1.25),
          k: lightLevelRef.current * (1 + 0.2 * notice),
        };
      }

      const headAngleDeg =
        currentHeadFollowRef.current * 1.35 + 0.35 * Math.sin(t * 0.9) + noticeSide * 0.9 * notice;
      // The eyes alone move only about 1px vertically (the rig caps it at 2px per gaze unit), too
      // little to read as "looking down". So scrolling also dips or lifts the head a few pixels
      // and lowers the lids a little while she looks down.
      const scrollGaze = scrollGazeRef.current;
      const headDy = -0.6 * Math.sin(t * 1.25) + scrollGaze * 10;
      const headDx =
        currentHeadFollowRef.current * 5.8 + 0.5 * Math.sin(t * 0.75);
      const blink = Math.max(computePeriodicBlink(t, 3.9), Math.max(0, scrollGaze) * 0.5, noticeBlink);

      drawState({
        timeSec: t,
        durationSec: TOTAL_DURATION_SEC,
        activeStep: SEQUENCE_STEPS[0],
        gazeX: currentCursorXRef.current,
        gazeY: currentCursorYRef.current,
        blink,
        headAngleDeg,
        headDx,
        headDy,
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastTickRef.current = null;
    };
  }, [rigReady, drawState]);

  return (
    <>
      <Header />
      <main>
      <Hero stageRef={stageRef} characterAspect={`${NATIVE_WIDTH} / ${NATIVE_HEIGHT}`}>
        {loadError ? (
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-red-600">
            {loadError}
          </div>
        ) : (
          <>
            <canvas
              ref={canvasRef}
              width={NATIVE_WIDTH}
              height={NATIVE_HEIGHT}
              aria-label="Animated character following cursor"
              className="relative w-full h-full block hero-character-mask"
            />
            {/* Logo on the laptop lid. Percentages are of the character image (896 x 1189): the lid
                spans x 75..840 and starts at y 755, so its middle is about 51% / 81.5%. */}
            {rigReady && (
              <Logo
                variant="mark"
                className="pointer-events-none absolute left-[51%] top-[81.5%] w-[13%] -translate-x-1/2 -translate-y-1/2 opacity-90"
              />
            )}
          </>
        )}
      </Hero>
      <Process />
      <ProjectsPlayer />
      <Skills />
      <ExperienceTimeline />
      <Contact />
      </main>
      <FloatingActions />
      <Footer />
    </>
  );
}
