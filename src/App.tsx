import React, { useCallback, useEffect, useRef, useState } from 'react';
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

  const [rigReady, setRigReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const drawState = useCallback((state: AnimationFrameState) => {
    const canvas = canvasRef.current;
    const rig = rigRef.current;
    if (!canvas || !rig) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderCharacterFrame(ctx, rig, state, 'composite');
  }, []);

  // Initialize pixel-exact character rig
  useEffect(() => {
    let cancelled = false;
    initializeCharacterRig()
      .then((rig) => {
        if (cancelled) return;
        rigRef.current = rig;
        setRigReady(true);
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
        setLoadError(
          err instanceof Error ? err.message : 'Unable to load character assets.'
        );
      });
    return () => {
      cancelled = true;
    };
  }, [drawState]);

  const handleStagePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetCursorXRef.current = clamp(nx * 1.15, -1, 1);
      targetCursorYRef.current = clamp(ny * 0.45, -0.5, 0.5);
    },
    []
  );

  const handleStagePointerLeave = useCallback(() => {
    targetCursorXRef.current = 0;
    targetCursorYRef.current = 0;
  }, []);

  // 60fps cursor-tracking animation loop
  useEffect(() => {
    if (!rigReady) return;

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
      currentCursorXRef.current +=
        (targetCursorXRef.current - currentCursorXRef.current) * eyeSmoothing;
      currentCursorYRef.current +=
        (targetCursorYRef.current - currentCursorYRef.current) * eyeSmoothing;
      currentHeadFollowRef.current +=
        (targetCursorXRef.current - currentHeadFollowRef.current) * headSmoothing;

      // Smooth side-to-side head sway + gentle breathing idle motion on the Head Layer
      const headAngleDeg =
        currentHeadFollowRef.current * 1.35 + 0.35 * Math.sin(t * 0.9);
      const headDy = -0.6 * Math.sin(t * 1.25);
      const headDx =
        currentHeadFollowRef.current * 5.8 + 0.5 * Math.sin(t * 0.75);
      const blink = computePeriodicBlink(t, 3.9);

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
    <main
      ref={stageRef}
      onPointerMove={handleStagePointerMove}
      onPointerLeave={handleStagePointerLeave}
      className="min-h-screen w-full bg-[#faf6ec] flex items-end justify-center overflow-x-clip"
    >
      <div
        className="relative w-full max-w-[480px] select-none"
        style={{ aspectRatio: `${NATIVE_WIDTH} / ${NATIVE_HEIGHT}` }}
      >
        {loadError ? (
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-red-600">
            {loadError}
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            width={NATIVE_WIDTH}
            height={NATIVE_HEIGHT}
            aria-label="Animated character following cursor"
            className="w-full h-full block hero-character-mask"
          />
        )}
      </div>
    </main>
  );
}
