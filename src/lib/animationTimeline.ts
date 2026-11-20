export type SequenceStepId =
  | 'center-start'
  | 'look-right'
  | 'return-center-1'
  | 'look-left'
  | 'return-center-2'
  | 'idle-head';

export interface SequenceStep {
  id: SequenceStepId;
  index: number;
  label: string;
  description: string;
  startSec: number;
  endSec: number;
}

export interface AnimationFrameState {
  timeSec: number;
  durationSec: number;
  activeStep: SequenceStep;
  /** Normalized horizontal pupil target: -1 = left, 0 = center, +1 = right */
  gazeX: number;
  /** Normalized vertical gaze micro-offset: 0 = level */
  gazeY: number;
  /** Always 0 (blink disabled per user request) */
  blink: number;
  /** Head rotation in degrees around neck pivot */
  headAngleDeg: number;
  /** Side-to-side head X translation in native 896x1189 pixels */
  headDx: number;
  /** Vertical breathing head Y translation in native 896x1189 pixels */
  headDy: number;
}

export const TOTAL_DURATION_SEC = 12.0;
export const REFERENCE_FPS = 60;

export const SEQUENCE_STEPS: SequenceStep[] = [
  {
    id: 'center-start',
    index: 1,
    label: 'Center Gaze',
    description: 'Start looking directly at the camera.',
    startSec: 0.0,
    endSec: 1.0,
  },
  {
    id: 'look-right',
    index: 2,
    label: 'Smooth Gaze Right',
    description: 'Move both pupils smoothly toward the right while keeping her head still.',
    startSec: 1.0,
    endSec: 3.0,
  },
  {
    id: 'return-center-1',
    index: 3,
    label: 'Return to Center',
    description: 'Return both eyes smoothly to the center camera gaze.',
    startSec: 3.0,
    endSec: 4.5,
  },
  {
    id: 'look-left',
    index: 4,
    label: 'Smooth Gaze Left',
    description: 'Move both pupils smoothly toward the left while keeping her head still.',
    startSec: 4.5,
    endSec: 6.5,
  },
  {
    id: 'return-center-2',
    index: 5,
    label: 'Return to Center',
    description: 'Return both eyes smoothly back to center.',
    startSec: 6.5,
    endSec: 8.0,
  },
  {
    id: 'idle-head',
    index: 6,
    label: 'Side-to-Side Head Idle',
    description: 'Gentle side-to-side movement on the isolated head layer (right, left, center).',
    startSec: 8.0,
    endSec: TOTAL_DURATION_SEC,
  },
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smootherstep(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export function evaluateAnimationAt(rawTimeSec: number): AnimationFrameState {
  const t = Math.max(0, Math.min(TOTAL_DURATION_SEC, rawTimeSec));

  const activeStep =
    SEQUENCE_STEPS.find((s) => t >= s.startSec && t < s.endSec) ??
    SEQUENCE_STEPS[SEQUENCE_STEPS.length - 1];

  // 1. Horizontal gaze trajectory
  let gazeX = 0;
  if (t < 1.0) {
    gazeX = 0;
  } else if (t < 2.2) {
    gazeX = smootherstep((t - 1.0) / 1.2);
  } else if (t < 3.0) {
    gazeX = 1.0;
  } else if (t < 4.0) {
    gazeX = 1.0 - smootherstep((t - 3.0) / 1.0);
  } else if (t < 4.5) {
    gazeX = 0;
  } else if (t < 5.7) {
    gazeX = -smootherstep((t - 4.5) / 1.2);
  } else if (t < 6.5) {
    gazeX = -1.0;
  } else if (t < 7.5) {
    gazeX = -1.0 + smootherstep((t - 6.5) / 1.0);
  } else {
    gazeX = 0;
  }

  const gazeY = Math.abs(gazeX) > 0.01 ? 0.07 * Math.sin(Math.PI * Math.abs(gazeX)) : 0;

  // 2. Dedicated Head Layer side-to-side movement (8.00s -> 12.00s)
  let headAngleDeg = 0;
  let headDx = 0;
  let headDy = 0;
  if (t > 8.0) {
    const u = clamp01((t - 8.0) / (TOTAL_DURATION_SEC - 8.0));
    const envelope = Math.pow(Math.sin(Math.PI * u), 1.15);
    const wave = Math.sin(2 * Math.PI * u);
    headDx = envelope * 6.5 * wave;
    headAngleDeg = envelope * 1.45 * wave;
    headDy = envelope * 0.75 * Math.abs(wave) - 0.5 * Math.sin(Math.PI * u);
    gazeX = -0.14 * envelope * wave;
  }

  return {
    timeSec: t,
    durationSec: TOTAL_DURATION_SEC,
    activeStep,
    gazeX,
    gazeY,
    blink: 0,
    headAngleDeg,
    headDx,
    headDy,
  };
}

/**
 * Maps vertical scroll progress [0..1] smoothly to a natural horizontal/diagonal
 * side-gaze movement: Center -> Right -> Center -> Left -> Center.
 */
export function evaluateScrollGaze(
  scrollProgress: number,
  idleTimeSec = 0
): AnimationFrameState {
  const p = clamp01(scrollProgress);

  let gazeX = 0;
  if (p < 0.1) {
    gazeX = 0;
  } else if (p < 0.36) {
    gazeX = smootherstep((p - 0.1) / 0.26);
  } else if (p < 0.44) {
    gazeX = 1.0;
  } else if (p < 0.56) {
    gazeX = 1.0 - smootherstep((p - 0.44) / 0.12);
  } else if (p < 0.62) {
    gazeX = 0;
  } else if (p < 0.84) {
    gazeX = -smootherstep((p - 0.62) / 0.22);
  } else if (p < 0.9) {
    gazeX = -1.0;
  } else {
    gazeX = -1.0 + smootherstep((p - 0.9) / 0.1);
  }

  // Subtle natural diagonal glance curve (slight upward/diagonal arc at side extremes)
  const gazeY = -0.12 * Math.sin(Math.PI * Math.min(1, Math.abs(gazeX)));
  const headAngleDeg = gazeX * 0.85 + 0.25 * Math.sin(idleTimeSec * 0.85);
  const headDx = gazeX * 3.2;
  const headDy = -0.45 * Math.sin(idleTimeSec * 1.15);

  const activeStep =
    gazeX > 0.25
      ? SEQUENCE_STEPS[1]
      : gazeX < -0.25
        ? SEQUENCE_STEPS[3]
        : SEQUENCE_STEPS[0];

  return {
    timeSec: p * TOTAL_DURATION_SEC,
    durationSec: TOTAL_DURATION_SEC,
    activeStep,
    gazeX,
    gazeY,
    blink: 0,
    headAngleDeg,
    headDx,
    headDy,
  };
}
