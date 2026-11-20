import { evaluateAnimationAt, REFERENCE_FPS, TOTAL_DURATION_SEC } from './animationTimeline';
import {
  CharacterRig,
  NATIVE_HEIGHT,
  NATIVE_WIDTH,
  renderCharacterFrame,
} from './characterRig';

export async function exportAnimationWebM(
  rig: CharacterRig,
  onProgress: (fraction: number) => void
): Promise<Blob> {
  const offscreen = document.createElement('canvas');
  offscreen.width = NATIVE_WIDTH;
  offscreen.height = NATIVE_HEIGHT;
  const ctx = offscreen.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context for video export.');
  }

  // Pick best supported WebM codec
  const mimeCandidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  const mimeType =
    mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? 'video/webm';

  const stream = offscreen.captureStream(REFERENCE_FPS);
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 8_000_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) {
      chunks.push(e.data);
    }
  };

  const stopped = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: mimeType }));
    };
    recorder.onerror = (err) => {
      reject(err);
    };
  });

  recorder.start(100);

  const totalFrames = Math.round(TOTAL_DURATION_SEC * REFERENCE_FPS);
  const frameMs = 1000 / REFERENCE_FPS;

  // Render at real-time cadence so MediaRecorder timestamps match 60fps duration accurately
  const startWall = performance.now();
  for (let frame = 0; frame <= totalFrames; frame++) {
    const tSec = (frame / totalFrames) * TOTAL_DURATION_SEC;
    const state = evaluateAnimationAt(tSec);
    renderCharacterFrame(ctx, rig, state);
    onProgress(frame / totalFrames);

    const targetWall = startWall + (frame + 1) * frameMs;
    const waitMs = targetWall - performance.now();
    if (waitMs > 1) {
      await new Promise((r) => setTimeout(r, waitMs));
    } else {
      // Yield to event loop so recorder flushes frames cleanly
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  recorder.stop();
  return stopped;
}
