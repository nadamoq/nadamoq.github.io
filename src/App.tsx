import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Columns2,
  Download,
  MousePointer2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
} from 'lucide-react';
import {
  AnimationFrameState,
  evaluateAnimationAt,
  evaluateScrollGaze,
  REFERENCE_FPS,
  SEQUENCE_STEPS,
  SequenceStep,
  TOTAL_DURATION_SEC,
} from './lib/animationTimeline';
import {
  CENTER_IMAGE_URL,
  CharacterRig,
  initializeCharacterRig,
  LayerViewMode,
  NATIVE_HEIGHT,
  NATIVE_WIDTH,
  renderCharacterFrame,
  RIGHT_IMAGE_URL,
} from './lib/characterRig';
import { exportAnimationWebM } from './lib/videoExport';

type MotionMode = 'scroll' | 'sequence' | 'cursor';
type StageLayout = 'hero' | 'clean';

function formatTimecode(sec: number): string {
  const clamped = Math.max(0, sec);
  const whole = Math.floor(clamped);
  const hundredths = Math.floor((clamped - whole) * 100);
  const mm = String(Math.floor(whole / 60)).padStart(2, '0');
  const ss = String(whole % 60).padStart(2, '0');
  const cs = String(hundredths).padStart(2, '0');
  return `${mm}:${ss}.${cs}`;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scrollTrackRef = useRef<HTMLDivElement | null>(null);
  const heroStageRef = useRef<HTMLElement | null>(null);
  const rigRef = useRef<CharacterRig | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number | null>(null);
  const timeRef = useRef<number>(0);

  // Scroll-gaze tracking state
  const targetScrollProgRef = useRef<number>(0);
  const currentScrollProgRef = useRef<number>(0);
  const scrollClockRef = useRef<number>(0);

  // Interactive cursor-tracking state
  const targetCursorXRef = useRef<number>(0);
  const targetCursorYRef = useRef<number>(0);
  const currentCursorXRef = useRef<number>(0);
  const currentCursorYRef = useRef<number>(0);
  const currentHeadFollowRef = useRef<number>(0);
  const cursorClockRef = useRef<number>(0);

  const [rigReady, setRigReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [motionMode, setMotionMode] = useState<MotionMode>('scroll');
  const [stageLayout, setStageLayout] = useState<StageLayout>('hero');
  const [layerView, setLayerView] = useState<LayerViewMode>('composite');

  const [isPlaying, setIsPlaying] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return true;
  });
  const [isLooping, setIsLooping] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 1.5>(1);
  const [showCompare, setShowCompare] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [liveState, setLiveState] = useState<AnimationFrameState>(() =>
    evaluateScrollGaze(0, 0)
  );

  const [exportProgress, setExportProgress] = useState<number | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const sequenceState: AnimationFrameState = useMemo(
    () => evaluateAnimationAt(currentTime),
    [currentTime]
  );

  const displayedState = motionMode === 'sequence' ? sequenceState : liveState;

  const drawState = useCallback(
    (state: AnimationFrameState) => {
      const canvas = canvasRef.current;
      const rig = rigRef.current;
      if (!canvas || !rig) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      renderCharacterFrame(ctx, rig, state, layerView);
    },
    [layerView]
  );

  // Redraw immediately when layerView changes while paused
  useEffect(() => {
    if (!rigReady) return;
    if (motionMode === 'sequence' && !isPlaying) {
      drawState(evaluateAnimationAt(timeRef.current));
    } else if (motionMode === 'scroll') {
      drawState(evaluateScrollGaze(currentScrollProgRef.current, scrollClockRef.current));
    }
  }, [rigReady, layerView, motionMode, isPlaying, drawState]);

  // Initialize pixel-exact rig from uploaded character reference stills
  useEffect(() => {
    let cancelled = false;
    initializeCharacterRig()
      .then((rig) => {
        if (cancelled) return;
        rigRef.current = rig;
        setRigReady(true);
        drawState(evaluateAnimationAt(timeRef.current));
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

  // Pointer tracking handler for Cursor Tracking mode (abiemaxey.com/hello style)
  const handleHeroPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (motionMode !== 'cursor') return;
      const el = heroStageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetCursorXRef.current = clamp(nx * 1.15, -1, 1);
      targetCursorYRef.current = clamp(ny * 0.45, -0.5, 0.5);
    },
    [motionMode]
  );

  const handleHeroPointerLeave = useCallback(() => {
    if (motionMode !== 'cursor') return;
    targetCursorXRef.current = 0;
    targetCursorYRef.current = 0;
  }, [motionMode]);

  // Track vertical scroll progress cleanly over the scroll stage container
  useEffect(() => {
    const updateScrollTarget = () => {
      const track = scrollTrackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight);
      const rawProgress = (-rect.top + 65) / travel;
      targetScrollProgRef.current = clamp(rawProgress, 0, 1);
    };

    updateScrollTarget();
    window.addEventListener('scroll', updateScrollTarget, { passive: true });
    window.addEventListener('resize', updateScrollTarget, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollTarget);
      window.removeEventListener('resize', updateScrollTarget);
    };
  }, [motionMode]);

  // 60fps animation loop (Scroll Gaze, 6-Step Sequence, and Cursor Tracking)
  useEffect(() => {
    if (!rigReady) return;
    if (motionMode === 'sequence' && !isPlaying) {
      lastTickRef.current = null;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const tick = (now: number) => {
      if (lastTickRef.current === null) {
        lastTickRef.current = now;
      }
      const rawDt = Math.min(0.05, (now - lastTickRef.current) / 1000);
      lastTickRef.current = now;

      if (motionMode === 'scroll') {
        scrollClockRef.current += rawDt;
        const smoothing = 1 - Math.exp(-rawDt * 9.0);
        currentScrollProgRef.current +=
          (targetScrollProgRef.current - currentScrollProgRef.current) * smoothing;

        const scrollState = evaluateScrollGaze(
          currentScrollProgRef.current,
          scrollClockRef.current
        );
        drawState(scrollState);
        setLiveState(scrollState);
        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      if (motionMode === 'cursor') {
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

        const cursorState: AnimationFrameState = {
          timeSec: t,
          durationSec: TOTAL_DURATION_SEC,
          activeStep: SEQUENCE_STEPS[0],
          gazeX: currentCursorXRef.current,
          gazeY: currentCursorYRef.current,
          blink: 0,
          headAngleDeg,
          headDx,
          headDy,
        };

        drawState(cursorState);
        setLiveState(cursorState);
        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      // 6-step deterministic Sequence mode
      const dt = rawDt * speed;
      let nextTime = timeRef.current + dt;
      if (nextTime >= TOTAL_DURATION_SEC) {
        if (isLooping) {
          nextTime = nextTime % TOTAL_DURATION_SEC;
        } else {
          nextTime = TOTAL_DURATION_SEC;
          timeRef.current = nextTime;
          setCurrentTime(nextTime);
          drawState(evaluateAnimationAt(nextTime));
          setIsPlaying(false);
          return;
        }
      }

      timeRef.current = nextTime;
      setCurrentTime(nextTime);
      drawState(evaluateAnimationAt(nextTime));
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
  }, [rigReady, motionMode, isPlaying, isLooping, speed, drawState]);

  const seekTo = useCallback(
    (tSec: number) => {
      setMotionMode('sequence');
      const clamped = clamp(tSec, 0, TOTAL_DURATION_SEC);
      timeRef.current = clamped;
      setCurrentTime(clamped);
      drawState(evaluateAnimationAt(clamped));
    },
    [drawState]
  );

  const handleStepSelect = useCallback(
    (step: SequenceStep) => {
      setMotionMode('sequence');
      seekTo(step.startSec);
      setIsPlaying(true);
    },
    [seekTo]
  );

  const handleRestart = useCallback(() => {
    setMotionMode('sequence');
    seekTo(0);
    setIsPlaying(true);
  }, [seekTo]);

  const handleFrameStep = useCallback(
    (deltaFrames: number) => {
      setMotionMode('sequence');
      setIsPlaying(false);
      const stepSec = deltaFrames / REFERENCE_FPS;
      seekTo(timeRef.current + stepSec);
    },
    [seekTo]
  );

  const handleExportVideo = useCallback(async () => {
    const rig = rigRef.current;
    if (!rig || exportProgress !== null) return;
    setExportError(null);
    setMotionMode('sequence');
    setIsPlaying(false);
    setExportProgress(0);
    try {
      const blob = await exportAnimationWebM(rig, (p) => setExportProgress(p));
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'character-hero-animation-reference.webm';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (err: unknown) {
      setExportError(err instanceof Error ? err.message : 'Video export failed.');
    } finally {
      setExportProgress(null);
    }
  }, [exportProgress]);

  const totalFrames = Math.round(TOTAL_DURATION_SEC * REFERENCE_FPS);
  const currentFrame = Math.min(totalFrames, Math.round(currentTime * REFERENCE_FPS));

  return (
    <div className="min-h-screen bg-[#faf6ec] text-stone-900 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="border-b border-[#e8e1d1] bg-[#faf6ec]/95 backdrop-blur-xs sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#hero-stage"
            className="text-lg font-semibold tracking-tight text-stone-900 whitespace-nowrap shrink-0"
          >
            Character Motion Study
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600">
            <a
              href="#hero-stage"
              className="hover:text-stone-900 transition-colors whitespace-nowrap shrink-0"
            >
              Hero Stage
            </a>
            <a
              href="#controls"
              className="hover:text-stone-900 transition-colors whitespace-nowrap shrink-0"
            >
              Timeline
            </a>
            <a
              href="#cue-sheet"
              className="hover:text-stone-900 transition-colors whitespace-nowrap shrink-0"
            >
              Cue Sheet
            </a>
            <a
              href="#references"
              className="hover:text-stone-900 transition-colors whitespace-nowrap shrink-0"
            >
              References
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleExportVideo}
              disabled={!rigReady || exportProgress !== null}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#faf6ec] bg-stone-900 rounded-lg hover:bg-stone-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              {exportProgress !== null
                ? `Rendering ${Math.round(exportProgress * 100)}%`
                : 'Export WebM'}
            </button>
          </div>
        </div>
      </header>

      {/* Seamless Hero Header Stage (abiemaxey.com/hello-inspired bottom-grounded character) */}
      <div
        ref={scrollTrackRef}
        className={motionMode === 'scroll' ? 'relative min-h-[210vh]' : 'relative'}
      >
        <section
          id="hero-stage"
          ref={heroStageRef}
          onPointerMove={handleHeroPointerMove}
          onPointerLeave={handleHeroPointerLeave}
          aria-label="Seamless animated character hero stage"
          className={`w-full bg-[#faf6ec] border-b border-[#e8e1d1] overflow-x-clip ${
            motionMode === 'scroll' ? 'sticky top-[65px] z-20' : 'relative'
          }`}
        >
          <div className="max-w-[1440px] mx-auto px-6 pt-6 pb-0">
            {/* Compact Studio Mode Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
              <div className="flex items-center gap-3">
                <div
                  role="group"
                  aria-label="Motion mode"
                  className="flex items-center p-1 bg-[#efe9da] rounded-lg"
                >
                  <button
                    type="button"
                    onClick={() => setMotionMode('scroll')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      motionMode === 'scroll'
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    Scroll Gaze
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMotionMode('sequence');
                      setIsPlaying(true);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      motionMode === 'sequence'
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    6-Step Sequence
                  </button>
                  <button
                    type="button"
                    onClick={() => setMotionMode('cursor')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      motionMode === 'cursor'
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    <MousePointer2 className="w-3 h-3" aria-hidden="true" />
                    Follow Cursor
                  </button>
                </div>

              <div
                role="group"
                aria-label="Stage layout"
                className="flex items-center p-1 bg-[#efe9da] rounded-lg"
              >
                <button
                  type="button"
                  onClick={() => setStageLayout('hero')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    stageLayout === 'hero'
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Header Preview
                </button>
                <button
                  type="button"
                  onClick={() => setStageLayout('clean')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    stageLayout === 'clean'
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Clean Video Stage
                </button>
              </div>

              <div
                role="group"
                aria-label="Layer isolation view"
                className="flex items-center p-1 bg-[#efe9da] rounded-lg"
              >
                {(
                  [
                    ['composite', 'Composite'],
                    ['head', 'Head Layer'],
                    ['sclera', 'White Sclera'],
                    ['irises', 'Dark Irises'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setLayerView(id)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      layerView === id
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowCompare((v) => !v)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                showCompare
                  ? 'bg-stone-900 text-[#faf6ec] border-stone-900'
                  : 'bg-white text-stone-700 border-[#e2dac8] hover:border-stone-400'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
              {showCompare ? 'Hide Reference Stills' : 'Compare Reference Stills'}
            </button>
          </div>

          {exportError && (
            <div
              role="alert"
              className="mb-4 px-4 py-3 bg-white border border-red-200 rounded-xl text-sm text-red-700"
            >
              {exportError}
            </div>
          )}

          {/* Hero Composition: Left Copy (in Header Preview), Center-Bottom Character, Right Readout */}
          <div className="relative min-h-[560px] lg:min-h-[640px] flex flex-col lg:grid lg:grid-cols-12 items-end gap-6">
            {/* Left Editorial Zone (only in Header Preview layout) */}
            {stageLayout === 'hero' && (
              <div className="lg:col-span-4 self-center py-6 lg:py-16 z-10 max-w-md">
                <p className="text-xs font-medium text-stone-500 mb-3">
                  Interactive Portrait Header · {NATIVE_WIDTH}×{NATIVE_HEIGHT}
                </p>
                <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-stone-900 leading-[1.08]">
                  Living portrait,
                </h1>
                <p className="font-editorial italic text-3xl sm:text-4xl text-stone-700 mt-1 leading-tight">
                  fixed camera &amp; subtle gaze.
                </p>
                <p className="text-sm text-stone-600 mt-4 leading-relaxed">
                  Clean 3-layer eye separation with pure white sclera sockets and smooth
                  side-gaze motion mapped to vertical scroll, fixed sequence, or live cursor.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {motionMode === 'scroll' ? (
                    <button
                      type="button"
                      onClick={() => {
                        setMotionMode('sequence');
                        handleRestart();
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-[#faf6ec] bg-stone-900 rounded-lg hover:bg-stone-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      Auto-Play 6-Step Sequence
                    </button>
                  ) : motionMode === 'sequence' ? (
                    <button
                      type="button"
                      onClick={() => setMotionMode('cursor')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-[#faf6ec] bg-stone-900 rounded-lg hover:bg-stone-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <MousePointer2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Try Cursor Follow
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setMotionMode('scroll')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-[#faf6ec] bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      Back to Scroll Gaze
                    </button>
                  )}

                  <span className="text-xs text-stone-500">
                    {motionMode === 'scroll'
                      ? 'Scroll down to glide her eyes right, center, left'
                      : motionMode === 'cursor'
                        ? 'Move cursor across stage to test gaze'
                        : `${String(displayedState.activeStep.index).padStart(2, '0')}. ${displayedState.activeStep.label}`}
                  </span>
                </div>
              </div>
            )}

            {/* Center-Bottom Grounded Character Stage (zero card border, seamless edge feather into #faf6ec) */}
            <div
              className={`${
                stageLayout === 'hero' ? 'lg:col-span-4' : 'lg:col-span-12'
              } w-full flex items-end justify-center self-end`}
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
                  <>
                    {!rigReady && (
                      <div className="absolute inset-0 flex items-center justify-center text-xs text-stone-500">
                        Initializing character rig…
                      </div>
                    )}
                    <canvas
                      ref={canvasRef}
                      width={NATIVE_WIDTH}
                      height={NATIVE_HEIGHT}
                      aria-label="Animated 3D Pixar-style character looking straight, right, left, and subtly moving her head"
                      className={`w-full h-full block ${
                        stageLayout === 'hero' ? 'hero-character-mask' : ''
                      }`}
                    />
                  </>
                )}
              </div>
            </div>

            {/* Right Live Channel & Focus Zone (only in Header Preview layout) */}
            {stageLayout === 'hero' && (
              <div className="lg:col-span-4 self-center py-6 lg:py-16 z-10 flex flex-col lg:items-end lg:text-right">
                <p className="text-xs text-stone-500 mb-3">
                  Active Motion Channels
                </p>

                <div className="space-y-3 w-full max-w-[260px]">
                  <div className="flex items-baseline justify-between gap-4 border-b border-[#e8e1d1] pb-2">
                    <span className="text-xs text-stone-600">Pupil Gaze X</span>
                    <span className="text-sm font-medium font-mono-tabular text-stone-900">
                      {displayedState.gazeX >= 0 ? '+' : ''}
                      {displayedState.gazeX.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 border-b border-[#e8e1d1] pb-2">
                    <span className="text-xs text-stone-600">Idle Head Tilt</span>
                    <span className="text-sm font-medium font-mono-tabular text-stone-900">
                      {displayedState.headAngleDeg >= 0 ? '+' : ''}
                      {displayedState.headAngleDeg.toFixed(2)}°
                    </span>
                  </div>
                </div>

                <p className="text-xs text-stone-500 mt-5">
                  {motionMode === 'scroll'
                    ? 'Scroll-driven side-gaze active'
                    : motionMode === 'cursor'
                      ? 'Interactive header mode · Steady gaze tracking'
                      : `Timecode ${formatTimecode(currentTime)} / ${formatTimecode(TOTAL_DURATION_SEC)}`}
                </p>
              </div>
            )}
          </div>
        </div>
        </section>
      </div>

      {/* Transport & Scrubber Bar + Reference Comparison */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-8 space-y-8">
        <section
          id="controls"
          className="bg-white border border-[#e8e1d1] rounded-2xl p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#f0ebe0]">
            <div>
              <h2 className="text-sm font-semibold text-stone-900">
                {motionMode === 'scroll'
                  ? 'Scroll-Driven Side-Gaze Active'
                  : motionMode === 'cursor'
                    ? 'Interactive Cursor Mode Active'
                    : `${String(sequenceState.activeStep.index).padStart(2, '0')}. ${sequenceState.activeStep.label}`}
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                {motionMode === 'scroll'
                  ? 'Scroll the page vertically to look smoothly side-to-side, or select Play for the 6-step deterministic sequence.'
                  : motionMode === 'cursor'
                    ? 'Select Play or click the timeline scrubber to return to the 6-step deterministic reference sequence.'
                    : sequenceState.activeStep.description}
              </p>
            </div>
            <span className="text-xs font-mono-tabular text-stone-500">
              {formatTimecode(currentTime)} / {formatTimecode(TOTAL_DURATION_SEC)} · F{' '}
              {String(currentFrame).padStart(3, '0')} / {totalFrames}
            </span>
          </div>

          <div className="mt-4">
            <input
              type="range"
              min={0}
              max={TOTAL_DURATION_SEC}
              step={1 / REFERENCE_FPS}
              value={currentTime}
              onChange={(e) => {
                setMotionMode('sequence');
                setIsPlaying(false);
                seekTo(parseFloat(e.target.value));
              }}
              aria-label="Animation timeline scrubber"
              className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (motionMode === 'cursor') {
                    setMotionMode('sequence');
                    setIsPlaying(true);
                  } else {
                    setIsPlaying((p) => !p);
                  }
                }}
                disabled={!rigReady}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                {motionMode === 'sequence' && isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    Play Sequence
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleRestart}
                disabled={!rigReady}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-stone-700 bg-white border border-[#e8e1d1] rounded-lg hover:border-stone-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Restart
              </button>

              <div className="flex items-center border border-[#e8e1d1] rounded-lg overflow-hidden bg-white">
                <button
                  type="button"
                  onClick={() => handleFrameStep(-1)}
                  disabled={!rigReady}
                  aria-label="Previous frame"
                  className="px-2.5 py-2 text-xs text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="px-2 text-[11px] font-mono-tabular text-stone-500 border-x border-[#f0ebe0]">
                  1f
                </span>
                <button
                  type="button"
                  onClick={() => handleFrameStep(1)}
                  disabled={!rigReady}
                  aria-label="Next frame"
                  className="px-2.5 py-2 text-xs text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div
                role="group"
                aria-label="Playback speed"
                className="flex items-center p-0.5 bg-[#f4efe3] rounded-lg"
              >
                {([0.5, 1, 1.5] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setMotionMode('sequence');
                      setSpeed(s);
                    }}
                    className={`px-2.5 py-1.5 text-xs font-mono-tabular rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      speed === s
                        ? 'bg-white text-stone-900 shadow-xs font-medium'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {s}×
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setIsLooping((l) => !l)}
                aria-pressed={isLooping}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isLooping
                    ? 'bg-stone-900 text-[#faf6ec] border-stone-900'
                    : 'bg-white text-stone-600 border-[#e8e1d1] hover:text-stone-900'
                }`}
              >
                <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
                Loop
              </button>
            </div>
          </div>
        </section>

        {/* Side-by-side Reference Stills Comparison Drawer */}
        {showCompare && (
          <section className="bg-white border border-[#e8e1d1] rounded-2xl p-6">
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="text-sm font-semibold text-stone-900">
                Uploaded Character Reference Stills
              </h2>
              <span className="text-xs text-stone-500">
                Click either still to jump to its matching pose
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  seekTo(0.2);
                }}
                className="text-left group cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <div className="bg-[#faf6ec] border border-[#e8e1d1] group-hover:border-stone-400 rounded-xl overflow-hidden">
                  <img
                    src={CENTER_IMAGE_URL}
                    alt="Uploaded character center gaze reference"
                    referrerPolicy="no-referrer"
                    className="w-full max-h-[420px] object-contain mx-auto block"
                  />
                </div>
                <div className="text-xs text-stone-600 mt-2">
                  Reference A · Center Gaze (Step 01 / 03 / 05)
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  seekTo(2.5);
                }}
                className="text-left group cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <div className="bg-[#faf6ec] border border-[#e8e1d1] group-hover:border-stone-400 rounded-xl overflow-hidden">
                  <img
                    src={RIGHT_IMAGE_URL}
                    alt="Uploaded character right gaze reference"
                    referrerPolicy="no-referrer"
                    className="w-full max-h-[420px] object-contain mx-auto block"
                  />
                </div>
                <div className="text-xs text-stone-600 mt-2">
                  Reference B · Smooth Gaze Right (Step 02 Hold)
                </div>
              </button>
            </div>
          </section>
        )}

        {/* Cue Sheet & Identity Preservation */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <section
            id="cue-sheet"
            className="lg:col-span-7 bg-white border border-[#e8e1d1] rounded-2xl p-6"
          >
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="text-sm font-semibold text-stone-900">
                6-Step Animation Cue Sheet
              </h2>
              <span className="text-xs font-mono-tabular text-stone-500">
                {TOTAL_DURATION_SEC.toFixed(1)}s · {REFERENCE_FPS} fps
              </span>
            </div>

            <div className="divide-y divide-[#f0ebe0]">
              {SEQUENCE_STEPS.map((step) => {
                const isActive =
                  motionMode === 'sequence' && sequenceState.activeStep.id === step.id;
                const stepDur = step.endSec - step.startSec;
                const stepProgress =
                  motionMode === 'sequence'
                    ? isActive
                      ? clamp((currentTime - step.startSec) / stepDur, 0, 1)
                      : currentTime >= step.endSec
                        ? 1
                        : 0
                    : 0;

                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => handleStepSelect(step)}
                    className={`w-full text-left py-3 px-2 -mx-2 rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      isActive ? 'bg-blue-50/70' : 'hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <span
                        className={`text-sm font-medium ${
                          isActive ? 'text-blue-700' : 'text-stone-900'
                        }`}
                      >
                        {String(step.index).padStart(2, '0')}. {step.label}
                      </span>
                      <span className="text-xs font-mono-tabular text-stone-500 shrink-0">
                        {step.startSec.toFixed(2)}s – {step.endSec.toFixed(2)}s
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                      {step.description}
                    </p>
                    <div className="mt-2 h-1 w-full bg-stone-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-none ${
                          isActive ? 'bg-blue-600' : 'bg-stone-300'
                        }`}
                        style={{ width: `${stepProgress * 100}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section
            id="references"
            className="lg:col-span-5 bg-white border border-[#e8e1d1] rounded-2xl p-6 space-y-5"
          >
            <div>
              <h2 className="text-sm font-semibold text-stone-900 mb-2">
                Header Video &amp; Identity Spec
              </h2>
              <p className="text-xs text-stone-600 leading-relaxed">
                Designed for seamless website hero headers: the warm studio paper canvas
                (#faf6ec) matches the uploaded portrait background so the character and laptop
                sit borderless at the bottom edge with zero framing box.
              </p>
            </div>

            <div className="pt-4 border-t border-[#f0ebe0]">
              <h3 className="text-xs font-semibold text-stone-900 mb-2">
                Preservation Rules Applied
              </h3>
              <ul className="space-y-2 text-xs text-stone-600 leading-relaxed">
                <li>
                  Exact hijab, face geometry, eyes, nose, mouth, skin tone, blazer, and laptop
                  composited directly from your reference stills.
                </li>
                <li>
                  Fixed camera, plain studio background, zero zoom, zero cuts, and zero scene
                  transitions.
                </li>
                <li>
                  Head remains completely still during gaze sweeps (Steps 2–5), followed by smooth
                  side-to-side idle movement on the isolated head layer.
                </li>
              </ul>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
