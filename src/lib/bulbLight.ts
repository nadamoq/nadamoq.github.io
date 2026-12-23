/**
 * The warm light the bulb cursor throws on the character. It is painted over the finished frame with
 * blend modes, and only onto the character itself (a silhouette mask made from the first frame), so
 * the plain background around her is never tinted: no glowing box, just her being lit from where the
 * bulb is.
 */

/** How much of the light is kept: 1 is the full original glow, lower is subtler on her face */
const GLOW = 0.45;

let mask: HTMLCanvasElement | null | 'none' = null;
let scratch: HTMLCanvasElement | null = null;

/** Builds a soft silhouette of the character: opaque where the frame differs from its plain background. */
function buildMask(frame: HTMLCanvasElement): HTMLCanvasElement | 'none' {
  try {
    const { width, height } = frame;
    const src = frame.getContext('2d');
    if (!src) return 'none';
    const img = src.getImageData(0, 0, width, height);
    const px = img.data;
    // The background colour is read from the corner of the frame
    const br = px[0];
    const bg = px[1];
    const bb = px[2];
    for (let i = 0; i < px.length; i += 4) {
      const diff = Math.abs(px[i] - br) + Math.abs(px[i + 1] - bg) + Math.abs(px[i + 2] - bb);
      const a = Math.max(0, Math.min(1, (diff - 16) / 34));
      px[i] = 255;
      px[i + 1] = 255;
      px[i + 2] = 255;
      px[i + 3] = Math.round(a * 255);
    }
    const raw = document.createElement('canvas');
    raw.width = width;
    raw.height = height;
    raw.getContext('2d')!.putImageData(img, 0, 0);

    // A small blur so the edge is soft, and the head can move a few pixels without a visible seam
    const soft = document.createElement('canvas');
    soft.width = width;
    soft.height = height;
    const sctx = soft.getContext('2d')!;
    sctx.filter = 'blur(5px)';
    sctx.drawImage(raw, 0, 0);
    return soft;
  } catch {
    return 'none';
  }
}

/**
 * x, y: the bulb in canvas pixels (it may be outside the canvas, then the light comes from that side).
 * strength: 0 (off) to about 1.4 (flare).
 */
export function drawBulbLight(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  x: number,
  y: number,
  strength: number,
) {
  const k = Math.min(1.4, strength) * GLOW;
  if (k < 0.01) return;

  // The first time there is light, the frame is still the plain character: take her silhouette from it
  if (mask === null) mask = buildMask(ctx.canvas);

  // Light goes on a copy of the frame, which is then cut to her silhouette and laid back over the frame
  let target = ctx;
  if (mask !== 'none') {
    if (!scratch) scratch = document.createElement('canvas');
    if (scratch.width !== width || scratch.height !== height) {
      scratch.width = width;
      scratch.height = height;
    }
    const s = scratch.getContext('2d')!;
    s.globalCompositeOperation = 'copy';
    s.drawImage(ctx.canvas, 0, 0);
    target = s;
  }

  target.save();

  // A wide warm wash that lifts the mid-tones on the side facing the bulb
  const wide = target.createRadialGradient(x, y, 0, x, y, width * 0.78);
  wide.addColorStop(0, `rgba(255, 205, 120, ${Math.min(1, 0.9 * k)})`);
  wide.addColorStop(0.4, `rgba(255, 186, 104, ${Math.min(1, 0.5 * k)})`);
  wide.addColorStop(1, 'rgba(255, 170, 90, 0)');
  target.globalCompositeOperation = 'soft-light';
  target.fillStyle = wide;
  target.fillRect(0, 0, width, height);
  target.fillRect(0, 0, width, height); // twice: soft-light alone is too faint on skin

  // A warm tint on top, strongest on the side facing the bulb
  const tint = target.createRadialGradient(x, y, 0, x, y, width * 0.7);
  tint.addColorStop(0, `rgba(255, 176, 80, ${Math.min(1, 0.42 * k)})`);
  tint.addColorStop(1, 'rgba(255, 176, 80, 0)');
  target.globalCompositeOperation = 'overlay';
  target.fillStyle = tint;
  target.fillRect(0, 0, width, height);

  // A tighter, gentle bloom close to the bulb
  const near = target.createRadialGradient(x, y, 0, x, y, width * 0.38);
  near.addColorStop(0, `rgba(255, 224, 160, ${Math.min(1, 0.2 * k)})`);
  near.addColorStop(1, 'rgba(255, 210, 140, 0)');
  target.globalCompositeOperation = 'screen';
  target.fillStyle = near;
  target.fillRect(0, 0, width, height);

  target.restore();

  if (target !== ctx && mask !== 'none' && mask) {
    target.globalCompositeOperation = 'destination-in';
    target.drawImage(mask, 0, 0);
    target.globalCompositeOperation = 'source-over';
    ctx.drawImage(scratch!, 0, 0);
  }
}
