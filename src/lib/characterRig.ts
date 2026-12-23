import { AnimationFrameState } from './animationTimeline';

export const NATIVE_WIDTH = 896;
export const NATIVE_HEIGHT = 1189;

export const CENTER_IMAGE_URL =
  '/assets/aistudio/Gemini_Generated_Image_5tfn895tfn895tfn_9d23b8d0.webp';
export const RIGHT_IMAGE_URL =
  '/assets/aistudio/Gemini_Generated_Image_z3apu8z3apu8z3ap_9a74c1c1.webp';
export const BLINK_REFERENCE_URL =
  '/assets/aistudio/Gemini_Generated_Image_lk4frdlk4frdlk4f_dbb4fac6.webp';

export type LayerViewMode = 'composite' | 'head' | 'sclera' | 'irises';

type Point2D = [number, number];
type CubicBezierCurve = [Point2D, Point2D, Point2D, Point2D];

interface EyeBlinkProfile {
  isLeft: boolean;
  bx: number;
  by: number;
  bw: number;
  bh: number;
  xMin: number;
  xMax: number;
  topY: Float32Array;
  botY: Float32Array;
  rimCols: [Float32Array, Float32Array, Float32Array, Float32Array];
  stages: [Float32Array, Float32Array, Float32Array, Float32Array];
  grain: Float32Array;
  scratchCanvas: HTMLCanvasElement;
}

interface EyeSocketMask {
  stripped: Uint8Array;
  distIn: Float32Array;
  distOut: Float32Array;
  boxW: number;
  boxH: number;
}

interface EyeSpec {
  cx: number;
  cy: number;
  rightRefCx: number;
  rightRefCy: number;
  irisRadius: number;
  maxDxRight: number;
  maxDxLeft: number;
  maxDyRight: number;
  maxDyLeft: number;
  scaleXRight: number;
  scaleXLeft: number;
  catchBaseDx: number;
  catchBaseDy: number;
  seeds: [number, number][];
  contour: [number, number][];
  topPeakIdx: number;
  rightCornerIdx: number;
  boxX: number;
  boxY: number;
  boxW: number;
  boxH: number;
}

export interface CharacterRig {
  centerImg: HTMLImageElement;
  rightImg: HTMLImageElement;
  bgAndBodyCanvas: HTMLCanvasElement;
  headCutoutCanvas: HTMLCanvasElement;
  leftScleraCanvas: HTMLCanvasElement;
  rightScleraCanvas: HTMLCanvasElement;
  leftIrisCanvas: HTMLCanvasElement;
  rightIrisCanvas: HTMLCanvasElement;
  leftBlinkProfile: EyeBlinkProfile;
  rightBlinkProfile: EyeBlinkProfile;
  leftEye: EyeSpec;
  rightEye: EyeSpec;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(new Error(`Failed to load ${src}: ${String(err)}`));
    img.src = src;
  });
}

function createCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function getImageData(
  img: HTMLImageElement,
  w = NATIVE_WIDTH,
  h = NATIVE_HEIGHT
): ImageData {
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.drawImage(img, 0, 0, w, h);
  return ctx.getImageData(0, 0, w, h);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / Math.max(1e-5, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function pointInPolygon(poly: [number, number][], x: number, y: number): boolean {
  let inside = false;
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % n];
    if ((y1 > y) !== (y2 > y) && x < ((x2 - x1) * (y - y1)) / (y2 - y1 + 1e-9) + x1) {
      inside = !inside;
    }
  }
  return inside;
}

function traceEyeSocketPath(ctx: CanvasRenderingContext2D, eye: EyeSpec, expand = 0): void {
  const pts = eye.contour;
  const cx = (pts[0][0] + pts[eye.rightCornerIdx][0]) * 0.5;
  const cy = (pts[eye.topPeakIdx][1] + pts[pts.length - 3][1]) * 0.5;

  const expanded: [number, number][] =
    expand === 0
      ? pts
      : pts.map(([x, y]) => {
          const dx = x - cx;
          const dy = y - cy;
          const len = Math.max(1, Math.hypot(dx, dy));
          return [x + (dx / len) * expand, y + (dy / len) * expand];
        });

  ctx.beginPath();
  const n = expanded.length;
  const startMidX = (expanded[n - 1][0] + expanded[0][0]) * 0.5;
  const startMidY = (expanded[n - 1][1] + expanded[0][1]) * 0.5;
  ctx.moveTo(startMidX, startMidY);

  for (let i = 0; i < n; i++) {
    const curr = expanded[i];
    const next = expanded[(i + 1) % n];
    const midX = (curr[0] + next[0]) * 0.5;
    const midY = (curr[1] + next[1]) * 0.5;
    ctx.quadraticCurveTo(curr[0], curr[1], midX, midY);
  }
  ctx.closePath();
}

/**
 * Layer 1 (Bottom Eye Layer): Pure, smooth porcelain sclera white painted cleanly
 * across the entire eye socket with subtle 3D eyeball dome curvature & upper-lid shadow.
 * Contains ZERO leftover brown iris/pupil color or ghosting artifacts.
 */
function buildPureScleraCanvas(
  centerPixels: Uint8ClampedArray,
  rightPixels: Uint8ClampedArray,
  eye: EyeSpec,
  socketMask: EyeSocketMask
): HTMLCanvasElement {
  const w = eye.boxW;
  const h = eye.boxH;
  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext('2d')!;
  const out = ctx.createImageData(w, h);

  // Sample ONLY high-luminance, verified pure sclera white pixels far clear of both iris radii
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let samples = 0;
  const safetyRadius = 36.0;

  for (let ly = 4; ly < h - 4; ly++) {
    const y = eye.boxY + ly;
    for (let lx = 4; lx < w - 4; lx++) {
      const x = eye.boxX + lx;
      if (!pointInPolygon(eye.contour, x, y)) continue;

      const idx = (y * NATIVE_WIDTH + x) * 4;
      const dc = Math.hypot(x - eye.cx, y - eye.cy);
      const dr = Math.hypot(x - eye.rightRefCx, y - eye.rightRefCy);

      for (const [pixels, dist] of [
        [centerPixels, dc],
        [rightPixels, dr],
      ] as const) {
        if (dist <= safetyRadius) continue;
        const r = pixels[idx];
        const g = pixels[idx + 1];
        const b = pixels[idx + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        if (lum >= 192 && sat <= 25 && r - b <= 26) {
          sumR += r;
          sumG += g;
          sumB += b;
          samples++;
        }
      }
    }
  }

  // Natural warm-porcelain studio white sclera tone matching reference stills
  const baseR = samples > 20 ? clamp(sumR / samples + 6, 228, 246) : 238;
  const baseG = samples > 20 ? clamp(sumG / samples + 6, 218, 238) : 229;
  const baseB = samples > 20 ? clamp(sumB / samples + 6, 212, 234) : 223;

  const domeCx = eye.cx - eye.boxX;
  const domeCy = eye.cy - eye.boxY + 2;

  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      const gi = ly * w + lx;
      const isInside = socketMask.stripped[gi] === 1;
      const dIn = socketMask.distIn[gi];
      const dOut = socketMask.distOut[gi];

      // Paint full opacity across 100% of cutout + 2.0px under-tuck beneath head layer,
      // then feather gently outward so zero background gap ever shows
      const alpha = isInside ? 1.0 : clamp(1 - (dOut - 2.0) / 1.1, 0, 1);
      const o = gi * 4;
      if (alpha <= 0.002) {
        out.data[o + 3] = 0;
        continue;
      }

      const nx = (lx - domeCx) / (w * 0.48);
      const ny = (ly - domeCy) / (h * 0.5);
      const r2 = clamp(nx * nx * 0.85 + ny * ny * 0.65, 0, 1.35);

      // Gentle 3D eyeball spherical falloff toward corners + continuous 360° orbital socket AO
      const sphereShade = 1.0 - 0.1 * Math.pow(r2, 1.25);
      const topShadowT = clamp((15 - ly) / 12, 0, 1);
      const topLidAO = 1.0 - 0.09 * topShadowT * topShadowT;

      const upperWeight = smoothstep(domeCy + 8, domeCy - 10, ly);
      const aoDepth = 4.2 + 5.8 * upperWeight;
      const aoStrength = 0.1 + 0.16 * upperWeight;
      const aoT = clamp(1 - dIn / aoDepth, 0, 1);
      const rimAO = 1.0 - aoStrength * aoT * aoT;

      const shade = sphereShade * topLidAO * rimAO;

      out.data[o] = clamp(Math.round(baseR * shade), 0, 255);
      out.data[o + 1] = clamp(Math.round(baseG * shade * 0.992), 0, 255);
      out.data[o + 2] = clamp(Math.round(baseB * shade * 0.986), 0, 255);
      out.data[o + 3] = Math.round(alpha * 255);
    }
  }

  ctx.putImageData(out, 0, 0);
  return canvas;
}

/**
 * Layer 2 (Middle Eye Layer): Crisp, circular brown iris + jet-black pupil
 * matching her exact Pixar warm chestnut-brown iris palette with zero baked-in sclera bleed.
 */
function buildCrispIrisSprite(radius: number): HTMLCanvasElement {
  const size = 64;
  const half = size / 2;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d')!;
  const out = ctx.createImageData(size, size);

  const pupilRadius = radius * 0.565; // ~13.8px from measured portrait profile
  const limbalInner = radius - 3.0;
  const coreOuter = radius - 1.3;

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const dx = px - half;
      const dy = py - half;
      const dist = Math.hypot(dx, dy);
      const oIdx = (py * size + px) * 4;

      if (dist > radius) {
        out.data[oIdx + 3] = 0;
        continue;
      }

      const angle = Math.atan2(dy, dx);
      // Subtle organic radial iris fiber shimmer + gentle bottom bounce light
      const fiber =
        0.5 +
        0.3 * Math.sin(angle * 22) +
        0.2 * Math.cos(angle * 37 + 0.9);
      const lowerBounce = clamp((dy / radius) * 0.5 + 0.35, 0, 1);

      let r = 0;
      let g = 0;
      let b = 0;

      if (dist <= pupilRadius - 0.9) {
        // Pure deep jet-black pupil
        r = 7;
        g = 4;
        b = 2;
      } else if (dist < pupilRadius + 1.1) {
        // Soft anti-aliased pupil-to-iris collar in deep brown
        const t = clamp((dist - (pupilRadius - 0.9)) / 2.0, 0, 1);
        const irisR = 58 + fiber * 10;
        const irisG = 31 + fiber * 6;
        const irisB = 19 + fiber * 4;
        r = 7 * (1 - t) + irisR * t;
        g = 4 * (1 - t) + irisG * t;
        b = 2 * (1 - t) + irisB * t;
      } else if (dist < limbalInner) {
        // Deep rich chocolate-brown iris (brown instead of honey/amber)
        const radialT = clamp(
          (dist - (pupilRadius + 1.1)) / (limbalInner - (pupilRadius + 1.1)),
          0,
          1
        );
        const arcDome = Math.sin(Math.PI * radialT);
        const lit = 0.76 + 0.22 * arcDome + 0.12 * lowerBounce + (fiber - 0.5) * 0.14;
        r = clamp(84 * lit, 32, 102);
        g = clamp(47 * lit, 16, 58);
        b = clamp(30 * lit, 10, 38);
      } else {
        // Crisp dark espresso outer limbal ring
        const rimT = clamp((dist - limbalInner) / (radius - limbalInner), 0, 1);
        const startR = 68;
        const startG = 37;
        const startB = 23;
        const endR = 24;
        const endG = 11;
        const endB = 6;
        r = startR * (1 - rimT) + endR * rimT;
        g = startG * (1 - rimT) + endG * rimT;
        b = startB * (1 - rimT) + endB * rimT;
      }

      // Upper-eyelid micro shadow across top edge of iris for 3D depth
      const upperShade = clamp(1.0 - clamp((-dy - radius * 0.32) / (radius * 0.8), 0, 1) * 0.24, 0.72, 1);

      const alpha =
        dist <= coreOuter
          ? 255
          : Math.round(clamp(1 - (dist - coreOuter) / 1.3, 0, 1) * 255);

      out.data[oIdx] = clamp(Math.round(r * upperShade), 0, 255);
      out.data[oIdx + 1] = clamp(Math.round(g * upperShade), 0, 255);
      out.data[oIdx + 2] = clamp(Math.round(b * upperShade), 0, 255);
      out.data[oIdx + 3] = alpha;
    }
  }

  ctx.putImageData(out, 0, 0);
  return canvas;
}

/**
 * Layer 3 (Top Layer) + Base Body/Background Layer:
 * - Zero horizontal seam lines across neck/chin/lips: head remains 100% opaque down to y=595,
 *   then feathers smoothly across the lower hijab drape (y=595..665, excluding navy blazer)
 *   over the untouched shoulders & laptop.
 * - Surgical BFS eyeball cutout erases 100% of static sclera AND 100% of center brown iris
 *   (leaving 0 leftover brown pixels and 0 white bleeding outside eyelids).
 */
function buildHeadAndBodyLayers(
  centerPixels: Uint8ClampedArray,
  rightPixels: Uint8ClampedArray,
  leftEye: EyeSpec,
  rightEye: EyeSpec
): {
  bgAndBodyCanvas: HTMLCanvasElement;
  headCutoutCanvas: HTMLCanvasElement;
  leftSocketMask: EyeSocketMask;
  rightSocketMask: EyeSocketMask;
} {
  const bgCanvas = createCanvas(NATIVE_WIDTH, NATIVE_HEIGHT);
  const bgCtx = bgCanvas.getContext('2d')!;
  const bgImgData = bgCtx.createImageData(NATIVE_WIDTH, NATIVE_HEIGHT);
  bgImgData.data.set(centerPixels);

  const headCanvas = createCanvas(NATIVE_WIDTH, NATIVE_HEIGHT);
  const headCtx = headCanvas.getContext('2d')!;
  const headImgData = headCtx.createImageData(NATIVE_WIDTH, NATIVE_HEIGHT);

  const opaqueUntilY = 595;
  const maxHeadY = 665;

  for (let y = 0; y < maxHeadY; y++) {
    const lIdx = (y * NATIVE_WIDTH + 12) * 4;
    const rIdx = (y * NATIVE_WIDTH + (NATIVE_WIDTH - 13)) * 4;
    const lR = centerPixels[lIdx];
    const lG = centerPixels[lIdx + 1];
    const lB = centerPixels[lIdx + 2];
    const rR = centerPixels[rIdx];
    const rG = centerPixels[rIdx + 1];
    const rB = centerPixels[rIdx + 2];

    let leftEdge = -1;
    let rightEdge = -1;
    for (let x = 120; x < NATIVE_WIDTH - 120; x++) {
      const idx = (y * NATIVE_WIDTH + x) * 4;
      const t = x / NATIVE_WIDTH;
      const expR = lR * (1 - t) + rR * t;
      const expG = lG * (1 - t) + rG * t;
      const expB = lB * (1 - t) + rB * t;
      const dist =
        Math.abs(centerPixels[idx] - expR) +
        Math.abs(centerPixels[idx + 1] - expG) +
        Math.abs(centerPixels[idx + 2] - expB);
      if (dist > 22) {
        if (leftEdge === -1) leftEdge = x;
        rightEdge = x;
      }
    }

    if (leftEdge === -1 || rightEdge === -1) continue;

    // Smoothly feather ONLY across lower hijab drape below neck/chin (y=595..665)
    const vertAlpha =
      y <= opaqueUntilY
        ? 1
        : clamp(1 - (y - opaqueUntilY) / (maxHeadY - opaqueUntilY), 0, 1);

    for (
      let x = Math.max(0, leftEdge - 3);
      x <= Math.min(NATIVE_WIDTH - 1, rightEdge + 3);
      x++
    ) {
      const idx = (y * NATIVE_WIDTH + x) * 4;
      const r = centerPixels[idx];
      const g = centerPixels[idx + 1];
      const b = centerPixels[idx + 2];

      // Below y=595, exclude static navy blazer shoulders from the moving head layer
      let blazerFade = 1;
      if (y > opaqueUntilY - 4) {
        const blueness = b - r;
        if (blueness > 4 || (r < 92 && b >= r)) {
          blazerFade = clamp(1 - Math.max(blueness - 4, 92 - r) / 14, 0, 1);
        }
      }

      const t = x / NATIVE_WIDTH;
      const expR = Math.round(lR * (1 - t) + rR * t);
      const expG = Math.round(lG * (1 - t) + rG * t);
      const expB = Math.round(lB * (1 - t) + rB * t);

      let horizAlpha = 1;
      if (x < leftEdge) {
        horizAlpha = clamp(1 - (leftEdge - x) / 2.2, 0, 1);
      } else if (x > rightEdge) {
        horizAlpha = clamp(1 - (x - rightEdge) / 2.2, 0, 1);
      }

      const alpha = vertAlpha * horizAlpha * blazerFade;
      headImgData.data[idx] = r;
      headImgData.data[idx + 1] = g;
      headImgData.data[idx + 2] = b;
      headImgData.data[idx + 3] = Math.round(alpha * 255);

      // Wipe background behind head/hijab cleanly above navy blazer shoulder seam (y < 598)
      // Since headImgData is 100% opaque down to y=595, zero cream seam ever shows across neck/face
      if (y < opaqueUntilY && x >= leftEdge - 2 && x <= rightEdge + 2) {
        bgImgData.data[idx] = expR;
        bgImgData.data[idx + 1] = expG;
        bgImgData.data[idx + 2] = expB;
      }
    }
  }

  // Pixel-exact surgical BFS eyeball mask + lash-line cleaning:
  // Erases 100% of static sclera & center iris and removes old-iris overlap along upper/lower lash lines
  const socketMasks: EyeSocketMask[] = [];
  for (const eye of [leftEye, rightEye]) {
    const bw = eye.boxW;
    const bh = eye.boxH;
    const erased = new Uint8Array(bw * bh);
    const queueX: number[] = [];
    const queueY: number[] = [];

    const polyCx =
      eye.contour.reduce((acc, p) => acc + p[0], 0) / eye.contour.length;
    const polyCy =
      eye.contour.reduce((acc, p) => acc + p[1], 0) / eye.contour.length;
    const expandedContour: [number, number][] = eye.contour.map(([px, py]) => {
      const dx = px - polyCx;
      const dy = py - polyCy;
      const len = Math.max(1, Math.hypot(dx, dy));
      return [px + (dx / len) * 2.2, py + (dy / len) * 2.2];
    });

    for (const [sx, sy] of eye.seeds) {
      const lx = sx - eye.boxX;
      const ly = sy - eye.boxY;
      if (lx >= 0 && lx < bw && ly >= 0 && ly < bh) {
        const gi = ly * bw + lx;
        if (!erased[gi]) {
          erased[gi] = 1;
          queueX.push(lx);
          queueY.push(ly);
        }
      }
    }

    let head = 0;
    while (head < queueX.length) {
      const cx = queueX[head];
      const cy = queueY[head];
      head++;

      const neighbors = [
        [cx + 1, cy],
        [cx - 1, cy],
        [cx, cy + 1],
        [cx, cy - 1],
      ];

      for (const [nlx, nly] of neighbors) {
        if (nlx < 2 || nlx >= bw - 2 || nly < 2 || nly >= bh - 2) continue;
        const gi = nly * bw + nlx;
        if (erased[gi]) continue;

        const x = eye.boxX + nlx;
        const y = eye.boxY + nly;
        const idx = (y * NATIVE_WIDTH + x) * 4;

        const cR = centerPixels[idx];
        const cG = centerPixels[idx + 1];
        const cB = centerPixels[idx + 2];
        const rR = rightPixels[idx];
        const rG = rightPixels[idx + 1];
        const rB = rightPixels[idx + 2];

        const diff = Math.abs(cR - rR) + Math.abs(cG - rG) + Math.abs(cB - rB);
        const cLum = 0.299 * cR + 0.587 * cG + 0.114 * cB;
        const rLum = 0.299 * rR + 0.587 * rG + 0.114 * rB;
        const cSat = Math.max(cR, cG, cB) - Math.min(cR, cG, cB);
        const cRB = cR - cB;
        const rRB = rR - rB;

        const inSocket = pointInPolygon(eye.contour, x, y);
        const inExpandedSocket = pointInPolygon(expandedContour, x, y);
        const isWarmSkin =
          cRB >= 60 &&
          cSat >= 58 &&
          cLum >= 120 &&
          rLum < 120 &&
          Math.hypot(x - eye.cx, y - eye.cy) > eye.irisRadius + 2.5;
        const inEyeballPoly = inSocket && !isWarmSkin;

        const isMovedSclera =
          inExpandedSocket &&
          diff > 28 &&
          rLum > cLum + 18 &&
          ((rLum >= 120 && rRB < 62) || (rLum >= 72 && rRB < 44));

        const isStaticSclera =
          y >= 291 &&
          y <= 341 &&
          ((cLum >= 70 && cRB < 41 && cSat <= 45) ||
            (inExpandedSocket && cLum >= 152 && cRB <= 58 && cSat <= 58));

        if (inEyeballPoly || isMovedSclera || isStaticSclera) {
          erased[gi] = 1;
          queueX.push(nlx);
          queueY.push(nly);
        }
      }
    }

    // Close any isolated 1px pinholes inside the carved eye opening
    const filled = new Uint8Array(erased);
    for (let ly = 2; ly < bh - 2; ly++) {
      for (let lx = 2; lx < bw - 2; lx++) {
        const gi = ly * bw + lx;
        if (erased[gi]) continue;
        const nCount =
          erased[gi - 1] + erased[gi + 1] + erased[gi - bw] + erased[gi + bw];
        if (nCount >= 3) {
          filled[gi] = 1;
        }
      }
    }

    // Strip any 1px pale sclera-lash & inner tear-duct AA pixels touching the cutout so zero white rim remains
    const stripped = new Uint8Array(filled);
    for (let ly = 2; ly < bh - 2; ly++) {
      const y = eye.boxY + ly;
      for (let lx = 2; lx < bw - 2; lx++) {
        const gi = ly * bw + lx;
        if (filled[gi]) continue;
        const touchesErased =
          filled[gi - 1] || filled[gi + 1] || filled[gi - bw] || filled[gi + bw];
        if (!touchesErased) continue;
        const x = eye.boxX + lx;
        const idx = (y * NATIVE_WIDTH + x) * 4;
        const cR = centerPixels[idx];
        const cG = centerPixels[idx + 1];
        const cB = centerPixels[idx + 2];
        const cLum = 0.299 * cR + 0.587 * cG + 0.114 * cB;
        const cRB = cR - cB;
        if (
          (cRB < 41 && cLum >= 58) ||
          (pointInPolygon(expandedContour, x, y) && cRB <= 58 && cLum >= 150)
        ) {
          stripped[gi] = 1;
        }
      }
    }

    // Compute exact Euclidean distance fields inside (for socket rim AO) & outside (for zero-gap sclera dilation + smooth edge blend)
    const distIn = new Float32Array(bw * bh);
    const distOut = new Float32Array(bw * bh);
    for (let ly = 0; ly < bh; ly++) {
      for (let lx = 0; lx < bw; lx++) {
        const gi = ly * bw + lx;
        if (stripped[gi]) {
          let best = 144;
          const y0 = Math.max(0, ly - 12);
          const y1 = Math.min(bh - 1, ly + 12);
          const x0 = Math.max(0, lx - 12);
          const x1 = Math.min(bw - 1, lx + 12);
          for (let sy = y0; sy <= y1; sy++) {
            const dy2 = (sy - ly) * (sy - ly);
            for (let sx = x0; sx <= x1; sx++) {
              if (!stripped[sy * bw + sx]) {
                const d2 = dy2 + (sx - lx) * (sx - lx);
                if (d2 < best) best = d2;
              }
            }
          }
          distIn[gi] = Math.sqrt(best);
          distOut[gi] = 0;
        } else {
          let best = 36;
          const y0 = Math.max(0, ly - 5);
          const y1 = Math.min(bh - 1, ly + 5);
          const x0 = Math.max(0, lx - 5);
          const x1 = Math.min(bw - 1, lx + 5);
          for (let sy = y0; sy <= y1; sy++) {
            const dy2 = (sy - ly) * (sy - ly);
            for (let sx = x0; sx <= x1; sx++) {
              if (stripped[sy * bw + sx]) {
                const d2 = dy2 + (sx - lx) * (sx - lx);
                if (d2 < best) best = d2;
              }
            }
          }
          distIn[gi] = 0;
          distOut[gi] = Math.sqrt(best);
        }
      }
    }

    socketMasks.push({ stripped, distIn, distOut, boxW: bw, boxH: bh });

    // Apply transparent eye cutouts + heal lash-line RGB darkened by the old center iris
    for (let ly = 2; ly < bh - 2; ly++) {
      const y = eye.boxY + ly;
      for (let lx = 2; lx < bw - 2; lx++) {
        const x = eye.boxX + lx;
        const gi = ly * bw + lx;
        const idx = (y * NATIVE_WIDTH + x) * 4;

        if (stripped[gi]) {
          headImgData.data[idx + 3] = 0;
        } else {
          const touchesErased =
            stripped[gi - 1] ||
            stripped[gi + 1] ||
            stripped[gi - bw] ||
            stripped[gi + bw];
          const nearSocketBand =
            touchesErased ||
            (ly >= 3 &&
              ly < bh - 3 &&
              (stripped[gi - 2] ||
                stripped[gi + 2] ||
                stripped[gi - bw * 2] ||
                stripped[gi + bw * 2]));

          // If the old center iris stained this lash-line pixel darker than the clean right-gaze still, restore clean RGB
          if (
            nearSocketBand &&
            Math.abs(x - eye.cx) <= eye.irisRadius + 3.0
          ) {
            const cR = centerPixels[idx];
            const cG = centerPixels[idx + 1];
            const cB = centerPixels[idx + 2];
            const rR = rightPixels[idx];
            const rG = rightPixels[idx + 1];
            const rB = rightPixels[idx + 2];
            const cLum = 0.299 * cR + 0.587 * cG + 0.114 * cB;
            const rLum = 0.299 * rR + 0.587 * rG + 0.114 * rB;
            if (rLum > cLum + 14) {
              headImgData.data[idx] = rR;
              headImgData.data[idx + 1] = rG;
              headImgData.data[idx + 2] = rB;
            }
          }

          const dOut = distOut[gi];
          if (touchesErased || dOut <= 1.25) {
            const r = headImgData.data[idx];
            const g = headImgData.data[idx + 1];
            const b = headImgData.data[idx + 2];
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            const rb = r - b;
            let factor = 1.0;
            if (rb < 41 && lum >= 48) {
              factor = clamp((60 - lum) / 14, 0.2, 0.8);
            } else if (pointInPolygon(expandedContour, x, y) && rb <= 60 && lum >= 135) {
              factor = clamp((155 - lum) / 30, 0.22, 0.82);
            } else if (dOut <= 1.15 && lum >= 105) {
              factor = clamp(0.68 + 0.32 * (dOut / 1.15), 0.68, 1.0);
            }
            headImgData.data[idx + 3] = Math.round(headImgData.data[idx + 3] * factor);
          }
        }
      }
    }
  }

  bgCtx.putImageData(bgImgData, 0, 0);
  headCtx.putImageData(headImgData, 0, 0);

  return {
    bgAndBodyCanvas: bgCanvas,
    headCutoutCanvas: headCanvas,
    leftSocketMask: socketMasks[0],
    rightSocketMask: socketMasks[1],
  };
}

export async function initializeCharacterRig(): Promise<CharacterRig> {
  const [centerImg, rightImg, blinkRefImg] = await Promise.all([
    loadImage(CENTER_IMAGE_URL),
    loadImage(RIGHT_IMAGE_URL),
    loadImage(BLINK_REFERENCE_URL),
  ]);

  const centerData = getImageData(centerImg);
  const rightData = getImageData(rightImg);
  const refW = blinkRefImg.naturalWidth || 1344;
  const refH = blinkRefImg.naturalHeight || 756;
  const blinkRefData = getImageData(blinkRefImg, refW, refH);

  const leftEye: EyeSpec = {
    cx: 380.0,
    cy: 314.0,
    rightRefCx: 395.0,
    rightRefCy: 317.8,
    irisRadius: 24.4,
    maxDxRight: 15.0,
    maxDxLeft: 23.5,
    maxDyRight: 3.8,
    maxDyLeft: 1.0,
    scaleXRight: 0.88,
    scaleXLeft: 0.92,
    catchBaseDx: 9.5,
    catchBaseDy: -7.5,
    seeds: [
      [350, 316],
      [380, 314],
      [400, 326],
    ],
    contour: [
      [330, 316],
      [335, 304],
      [349, 295],
      [368, 292.5],
      [388, 296],
      [402, 306],
      [409, 318],
      [408, 332],
      [397, 340],
      [378, 342],
      [356, 339.5],
      [337, 329],
    ],
    topPeakIdx: 3,
    rightCornerIdx: 6,
    boxX: 322,
    boxY: 286,
    boxW: 96,
    boxH: 62,
  };

  const rightEye: EyeSpec = {
    cx: 538.5,
    cy: 314.7,
    rightRefCx: 567.2,
    rightRefCy: 315.1,
    irisRadius: 24.6,
    maxDxRight: 28.7,
    maxDxLeft: 14.5,
    maxDyRight: 0.4,
    maxDyLeft: 2.8,
    scaleXRight: 0.94,
    scaleXLeft: 0.88,
    catchBaseDx: 11.5,
    catchBaseDy: -8.5,
    seeds: [
      [538, 315],
      [574, 316],
      [517, 330],
    ],
    contour: [
      [509.5, 322],
      [519, 303],
      [536, 294.5],
      [555, 291],
      [574, 295],
      [587, 305],
      [589, 318],
      [583, 331],
      [568, 338.5],
      [548, 342],
      [523, 339],
      [510.5, 332],
    ],
    topPeakIdx: 3,
    rightCornerIdx: 6,
    boxX: 502,
    boxY: 286,
    boxW: 100,
    boxH: 62,
  };

  const {
    bgAndBodyCanvas,
    headCutoutCanvas,
    leftSocketMask,
    rightSocketMask,
  } = buildHeadAndBodyLayers(
    centerData.data,
    rightData.data,
    leftEye,
    rightEye
  );

  const leftScleraCanvas = buildPureScleraCanvas(
    centerData.data,
    rightData.data,
    leftEye,
    leftSocketMask
  );
  const rightScleraCanvas = buildPureScleraCanvas(
    centerData.data,
    rightData.data,
    rightEye,
    rightSocketMask
  );

  const leftIrisCanvas = buildCrispIrisSprite(leftEye.irisRadius);
  const rightIrisCanvas = buildCrispIrisSprite(rightEye.irisRadius);

  // Bicubic 3D Pixar reference-baked + rim-warped blink profiles integrated with native 896x1189 skin texture
  const leftBlinkProfile = buildEyeBlinkProfile(
    centerData.data,
    blinkRefData.data,
    refW,
    refH,
    true
  );

  const rightBlinkProfile = buildEyeBlinkProfile(
    centerData.data,
    blinkRefData.data,
    refW,
    refH,
    false
  );

  return {
    centerImg,
    rightImg,
    bgAndBodyCanvas,
    headCutoutCanvas,
    leftScleraCanvas,
    rightScleraCanvas,
    leftIrisCanvas,
    rightIrisCanvas,
    leftBlinkProfile,
    rightBlinkProfile,
    leftEye,
    rightEye,
  };
}

function evalCubicPoint(curve: CubicBezierCurve, t: number): Point2D {
  const [p0, p1, p2, p3] = curve;
  const u = 1 - t;
  const uu = u * u;
  const tt = t * t;
  return [
    uu * u * p0[0] + 3 * uu * t * p1[0] + 3 * u * tt * p2[0] + tt * t * p3[0],
    uu * u * p0[1] + 3 * uu * t * p1[1] + 3 * u * tt * p2[1] + tt * t * p3[1],
  ];
}

function sampleBezierCurveY(curve: CubicBezierCurve, steps = 160): (x: number) => number {
  const pts: Point2D[] = [];
  for (let i = 0; i <= steps; i++) {
    pts.push(evalCubicPoint(curve, i / steps));
  }
  return (x: number): number => {
    if (x <= pts[0][0]) return pts[0][1];
    if (x >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      if (x >= x0 && x <= x1) {
        const frac = (x - x0) / Math.max(1e-5, x1 - x0);
        return y0 + (y1 - y0) * frac;
      }
    }
    return pts[pts.length - 1][1];
  };
}

function cubicWeight(t: number): number {
  const a = -0.5;
  const x = Math.abs(t);
  if (x <= 1) return (a + 2) * x * x * x - (a + 3) * x * x + 1;
  if (x < 2) return a * x * x * x - 5 * a * x * x + 8 * a * x - 4 * a;
  return 0;
}

function sampleBicubicRGB(
  buf: Uint8ClampedArray,
  w: number,
  h: number,
  x: number,
  y: number
): [number, number, number] {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  let r = 0;
  let g = 0;
  let b = 0;
  let ws = 0;

  for (let m = -1; m <= 2; m++) {
    const wy = cubicWeight(m - fy);
    const py = clamp(iy + m, 0, h - 1);
    for (let n = -1; n <= 2; n++) {
      const wxy = wy * cubicWeight(n - fx);
      const px = clamp(ix + n, 0, w - 1);
      const idx = (py * w + px) * 4;
      r += buf[idx] * wxy;
      g += buf[idx + 1] * wxy;
      b += buf[idx + 2] * wxy;
      ws += wxy;
    }
  }

  return [
    clamp(r / ws, 0, 255),
    clamp(g / ws, 0, 255),
    clamp(b / ws, 0, 255),
  ];
}

function samplePatchRGB(
  buf: Float32Array,
  bw: number,
  bh: number,
  lx: number,
  ly: number
): [number, number, number] {
  const x0 = clamp(Math.floor(lx), 0, bw - 1);
  const y0 = clamp(Math.floor(ly), 0, bh - 1);
  const x1 = clamp(x0 + 1, 0, bw - 1);
  const y1 = clamp(y0 + 1, 0, bh - 1);
  const fx = clamp(lx - x0, 0, 1);
  const fy = clamp(ly - y0, 0, 1);
  const i00 = (y0 * bw + x0) * 3;
  const i10 = (y0 * bw + x1) * 3;
  const i01 = (y1 * bw + x0) * 3;
  const i11 = (y1 * bw + x1) * 3;

  return [
    (buf[i00] * (1 - fx) + buf[i10] * fx) * (1 - fy) +
      (buf[i01] * (1 - fx) + buf[i11] * fx) * fy,
    (buf[i00 + 1] * (1 - fx) + buf[i10 + 1] * fx) * (1 - fy) +
      (buf[i01 + 1] * (1 - fx) + buf[i11 + 1] * fx) * fy,
    (buf[i00 + 2] * (1 - fx) + buf[i10 + 2] * fx) * (1 - fy) +
      (buf[i01 + 2] * (1 - fx) + buf[i11 + 2] * fx) * fy,
  ];
}

function extractBlinkStagePatch(
  centerPixels: Uint8ClampedArray,
  refPixels: Uint8ClampedArray,
  refW: number,
  refH: number,
  isLeft: boolean,
  stageIdx: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  rim0Arr: Float32Array
): Float32Array {
  const out = new Float32Array(bw * bh * 3);
  if (stageIdx === 0) {
    // Stage 1: native 896x1189 upper eyelid & winged lashes; below-lash sclera cleared cleanly to dark lash tone
    for (let lx = 0; lx < bw; lx++) {
      const r0 = rim0Arr[lx];
      for (let ly = 0; ly < bh; ly++) {
        const y = by + ly;
        const idx = (y * NATIVE_WIDTH + (bx + lx)) * 4;
        const o = (ly * bw + lx) * 3;
        let r = centerPixels[idx];
        let g = centerPixels[idx + 1];
        let b = centerPixels[idx + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const isSclera = lum > 155 && r - b < 36;
        if (y >= r0 - 1.5 && (isSclera || y > r0 + 1)) {
          r = 26;
          g = 13;
          b = 8;
        }
        out[o] = r;
        out[o + 1] = g;
        out[o + 2] = b;
      }
    }
    return out;
  }

  // Sub-pixel aligned reference sheet panels (Stage 2 = 0.42, Stage 3 = 0.80, Stage 4 = 1.00)
  const panelMeta = [
    null,
    {
      cx: 508.5,
      L: { dx: -1.5, dy: 13.5, diff: [-3.6, -1.8, -1.5] },
      R: { dx: -2.0, dy: 14.0, diff: [-4.4, -0.5, 0.4] },
    },
    {
      cx: 835.5,
      L: { dx: -1.5, dy: 14.0, diff: [-7.4, -4.0, -2.4] },
      R: { dx: -1.0, dy: 14.5, diff: [-5.1, -2.7, -1.7] },
    },
    {
      cx: 1163.0,
      L: { dx: -2.0, dy: 14.5, diff: [-7.5, -3.5, -1.9] },
      R: { dx: -1.5, dy: 15.0, diff: [-5.9, -3.1, -1.5] },
    },
  ] as const;

  const pm = panelMeta[stageIdx]!;
  const cfg = isLeft ? pm.L : pm.R;
  const s = 0.4575;
  const scaleX = refW / 1344;
  const scaleY = refH / 756;

  const raw = new Float32Array(bw * bh * 3);
  for (let ly = 0; ly < bh; ly++) {
    for (let lx = 0; lx < bw; lx++) {
      const cx = bx + lx;
      const cy = by + ly;
      const rx = (pm.cx + (cx - 456) * s + cfg.dx) * scaleX;
      const ry = (168 + (cy - 50) * s + cfg.dy) * scaleY;
      const [rr, rg, rb] = sampleBicubicRGB(refPixels, refW, refH, rx, ry);
      const o = (ly * bw + lx) * 3;
      raw[o] = clamp(rr + cfg.diff[0], 0, 255);
      raw[o + 1] = clamp(rg + cfg.diff[1], 0, 255);
      raw[o + 2] = clamp(rb + cfg.diff[2], 0, 255);
    }
  }

  // Multi-scale crispness unsharp mask so eyelid dome & fanned lashes match native 896x1189 detail
  for (let ly = 0; ly < bh; ly++) {
    for (let lx = 0; lx < bw; lx++) {
      const o = (ly * bw + lx) * 3;
      for (let c = 0; c < 3; c++) {
        let blur = 0;
        let ws = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const ny = clamp(ly + dy, 0, bh - 1);
          for (let dx = -1; dx <= 1; dx++) {
            const nx = clamp(lx + dx, 0, bw - 1);
            const w = dx === 0 && dy === 0 ? 4 : dx === 0 || dy === 0 ? 2 : 1;
            blur += raw[(ny * bw + nx) * 3 + c] * w;
            ws += w;
          }
        }
        blur /= ws;
        out[o + c] = clamp(raw[o + c] + 0.55 * (raw[o + c] - blur), 0, 255);
      }
    }
  }
  return out;
}

function buildNativeSkinGrainTile(
  centerPixels: Uint8ClampedArray,
  bw: number,
  bh: number
): Float32Array {
  const hp = new Float32Array(bw * bh);
  const sx0 = 325;
  const sy0 = 352;
  const sw = 48;
  const sh = 48;
  const srcLum = new Float32Array(sw * sh);

  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const i = ((sy0 + y) * NATIVE_WIDTH + (sx0 + x)) * 4;
      srcLum[y * sw + x] =
        0.299 * centerPixels[i] +
        0.587 * centerPixels[i + 1] +
        0.114 * centerPixels[i + 2];
    }
  }

  for (let ly = 0; ly < bh; ly++) {
    for (let lx = 0; lx < bw; lx++) {
      const x = lx % sw;
      const y = ly % sh;
      let avg = 0;
      let cnt = 0;
      for (let dy = -2; dy <= 2; dy++) {
        const ny = clamp(y + dy, 0, sh - 1);
        for (let dx = -2; dx <= 2; dx++) {
          avg += srcLum[ny * sw + clamp(x + dx, 0, sw - 1)];
          cnt++;
        }
      }
      hp[ly * bw + lx] = clamp((srcLum[y * sw + x] - avg / cnt) * 0.75, -4, 4);
    }
  }

  return hp;
}

function buildEyeBlinkProfile(
  centerPixels: Uint8ClampedArray,
  refPixels: Uint8ClampedArray,
  refW: number,
  refH: number,
  isLeft: boolean
): EyeBlinkProfile {
  const bx = isLeft ? 294 : 498;
  const by = 266;
  const bw = 130;
  const bh = 98;

  const orbTop: CubicBezierCurve = isLeft
    ? [
        [298, 275],
        [336, 269],
        [386, 271],
        [418, 287],
      ]
    : [
        [502, 287],
        [534, 271],
        [584, 269],
        [622, 275],
      ];

  const orbBot: CubicBezierCurve = isLeft
    ? [
        [298, 330],
        [344, 349],
        [388, 349],
        [418, 331],
      ]
    : [
        [502, 331],
        [534, 349],
        [578, 349],
        [622, 330],
      ];

  const rimCurves: [
    CubicBezierCurve,
    CubicBezierCurve,
    CubicBezierCurve,
    CubicBezierCurve,
  ] = isLeft
    ? [
        [
          [306, 305],
          [340, 290],
          [386, 291],
          [411, 316],
        ],
        [
          [306, 314],
          [336, 309],
          [380, 310],
          [412, 321],
        ],
        [
          [306, 320],
          [336, 323],
          [380, 326],
          [412, 329],
        ],
        [
          [306, 323],
          [336, 336],
          [384, 339],
          [412, 334],
        ],
      ]
    : [
        [
          [509, 316],
          [534, 291],
          [580, 290],
          [614, 305],
        ],
        [
          [508, 321],
          [540, 310],
          [584, 309],
          [614, 314],
        ],
        [
          [508, 329],
          [540, 326],
          [584, 323],
          [614, 320],
        ],
        [
          [508, 334],
          [536, 339],
          [584, 336],
          [614, 323],
        ],
      ];

  const topFn = sampleBezierCurveY(orbTop);
  const botFn = sampleBezierCurveY(orbBot);
  const topY = new Float32Array(bw);
  const botY = new Float32Array(bw);
  for (let lx = 0; lx < bw; lx++) {
    topY[lx] = topFn(bx + lx);
    botY[lx] = botFn(bx + lx);
  }

  const rimCols = rimCurves.map((rc) => {
    const fn = sampleBezierCurveY(rc);
    const arr = new Float32Array(bw);
    for (let lx = 0; lx < bw; lx++) {
      arr[lx] = fn(bx + lx);
    }
    return arr;
  }) as [Float32Array, Float32Array, Float32Array, Float32Array];

  const stages = [0, 1, 2, 3].map((stageIdx) =>
    extractBlinkStagePatch(
      centerPixels,
      refPixels,
      refW,
      refH,
      isLeft,
      stageIdx,
      bx,
      by,
      bw,
      bh,
      rimCols[0]
    )
  ) as [Float32Array, Float32Array, Float32Array, Float32Array];

  const grain = buildNativeSkinGrainTile(centerPixels, bw, bh);

  return {
    isLeft,
    bx,
    by,
    bw,
    bh,
    xMin: orbTop[0][0],
    xMax: orbTop[3][0],
    topY,
    botY,
    rimCols,
    stages,
    grain,
    scratchCanvas: createCanvas(bw, bh),
  };
}

function getBlinkSegment(blink: number): { k: number; t: number } {
  const b = clamp(blink, 0, 1);
  if (b <= 0.42) return { k: 0, t: b / 0.42 };
  if (b <= 0.8) return { k: 1, t: (b - 0.42) / 0.38 };
  return { k: 2, t: (b - 0.8) / 0.2 };
}

function getInterpolatedRimCurve(
  profile: EyeBlinkProfile,
  blink: number
): Float32Array {
  const { k, t } = getBlinkSegment(blink);
  const rimA = profile.rimCols[k];
  const rimB = profile.rimCols[k + 1];
  const out = new Float32Array(profile.bw);
  for (let lx = 0; lx < profile.bw; lx++) {
    out[lx] = rimA[lx] * (1 - t) + rimB[lx] * t;
  }
  return out;
}

function getLidRimY(profile: EyeBlinkProfile, lx: number, blink: number): number {
  const { k, t } = getBlinkSegment(blink);
  const idx = clamp(Math.round(lx), 0, profile.bw - 1);
  return profile.rimCols[k][idx] * (1 - t) + profile.rimCols[k + 1][idx] * t;
}

/**
 * Composites bicubic rim-warped 3D Pixar eyelids & feathered outer eyelashes across
 * all 4 reference stages (0.00 -> 0.42 -> 0.80 -> 1.00) with zero double-lash ghosting,
 * native 896x1189 skin pore grain, and complete lower-eyelid pillow sealing at Stage 4.
 */
function drawUpperEyelidBlinkOverlay(
  ctx: CanvasRenderingContext2D,
  profile: EyeBlinkProfile,
  blink: number
): void {
  const b = clamp(blink, 0, 1);
  if (b <= 0.002) return;

  const { bx, by, bw, bh, xMin, xMax, topY, botY, rimCols, stages, grain } = profile;
  const { k, t } = getBlinkSegment(b);
  const rimA = rimCols[k];
  const rimB = rimCols[k + 1];
  const texA = stages[k];
  const texB = stages[k + 1];
  const texClosed = stages[3];
  const closeSealT = smoothstep(0.84, 0.95, b);

  const sCtx = profile.scratchCanvas.getContext('2d')!;
  const imgData = sCtx.createImageData(bw, bh);
  const data = imgData.data;

  for (let lx = 0; lx < bw; lx++) {
    const x = bx + lx;
    if (x < xMin || x > xMax) continue;

    const hFeather = Math.min(
      clamp((x - xMin) / 7.0, 0, 1),
      clamp((xMax - x) / 7.0, 0, 1)
    );
    if (hFeather <= 0.001) continue;

    const tY = topY[lx];
    const bY = botY[lx];
    const rA = rimA[lx];
    const rB = rimB[lx];
    const rT = rA * (1 - t) + rB * t;
    const spanT = Math.max(4, rT - tY);
    const spanA = Math.max(4, rA - tY);
    const spanB = Math.max(4, rB - tY);

    for (let ly = 0; ly < bh; ly++) {
      const y = by + ly;
      if (y < tY - 2 || y > bY + 6) continue;

      const topFeather = clamp((y - (tY - 2)) / 8.0, 0, 1);
      const distBelowRim = y - rT;
      const oIdx = (ly * bw + lx) * 4;

      if (distBelowRim <= 4.0) {
        // Warped upper eyelid & lash: align both adjacent keyframes strictly to rT(x)
        const v = (y - tY) / spanT;
        const srcYA = tY + v * spanA - by;
        const srcYB = tY + v * spanB - by;
        const rgbA = samplePatchRGB(texA, bw, bh, lx, srcYA);
        const rgbB = samplePatchRGB(texB, bw, bh, lx, srcYB);

        const mixT = k === 0 ? smoothstep(0.0, 0.55, t) : t;
        let r = rgbA[0] * (1 - mixT) + rgbB[0] * mixT;
        let g = rgbA[1] * (1 - mixT) + rgbB[1] * mixT;
        let bl = rgbA[2] * (1 - mixT) + rgbB[2] * mixT;

        const lum = 0.299 * r + 0.587 * g + 0.114 * bl;
        const skinWeight = smoothstep(75, 130, lum);
        const gr = grain[ly * bw + lx] * skinWeight;
        r = clamp(r + gr, 0, 255);
        g = clamp(g + gr, 0, 255);
        bl = clamp(bl + gr, 0, 255);

        let a = topFeather * hFeather;
        if (distBelowRim > 0) {
          // Delicate feathered lash tip zone over eyeball: keep dark espresso lash hairs, zero pale sclera fringe
          const edgeFade = clamp(1 - distBelowRim / 4.0, 0, 1);
          const lashHold = clamp((132 - lum) / 68, 0, 1) * edgeFade;
          const lashR = Math.min(r, 42);
          const lashG = Math.min(g, 24);
          const lashB = Math.min(bl, 18);

          if (closeSealT > 0.01) {
            const pClosed = samplePatchRGB(texClosed, bw, bh, lx, ly);
            const botFeather = clamp((bY + 5 - y) / 7.0, 0, 1);
            const sealA = closeSealT * hFeather * botFeather;
            const totalA = Math.max(lashHold * hFeather, sealA);
            const lashBlend = clamp(lashHold / Math.max(totalA, 1e-4), 0, 1);
            r = pClosed[0] * (1 - lashBlend) + lashR * lashBlend;
            g = pClosed[1] * (1 - lashBlend) + lashG * lashBlend;
            bl = pClosed[2] * (1 - lashBlend) + lashB * lashBlend;
            a = totalA;
          } else {
            r = lashR;
            g = lashG;
            bl = lashB;
            a = lashHold * hFeather;
          }
        }

        if (a <= 0.002) continue;
        data[oIdx] = clamp(Math.round(r), 0, 255);
        data[oIdx + 1] = clamp(Math.round(g), 0, 255);
        data[oIdx + 2] = clamp(Math.round(bl), 0, 255);
        data[oIdx + 3] = Math.round(clamp(a, 0, 1) * 255);
      } else if (closeSealT > 0.01) {
        // Lower closed-eyelid pillow (Stage 4 seal) covering transparent socket cutout completely
        const botFeather = clamp((bY + 5 - y) / 7.0, 0, 1);
        const a = closeSealT * hFeather * botFeather;
        if (a <= 0.002) continue;
        const pClosed = samplePatchRGB(texClosed, bw, bh, lx, ly);
        const gr = grain[ly * bw + lx] * 0.85;
        data[oIdx] = clamp(Math.round(pClosed[0] + gr), 0, 255);
        data[oIdx + 1] = clamp(Math.round(pClosed[1] + gr), 0, 255);
        data[oIdx + 2] = clamp(Math.round(pClosed[2] + gr), 0, 255);
        data[oIdx + 3] = Math.round(clamp(a, 0, 1) * 255);
      }
    }
  }

  sCtx.putImageData(imgData, 0, 0);
  ctx.drawImage(profile.scratchCanvas, bx, by);
}

function drawCornealCatchlight(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  alpha = 0.92
): void {
  ctx.save();
  const grad = ctx.createRadialGradient(cx, cy, 0.5, cx, cy, 5.2);
  grad.addColorStop(0, `rgba(255, 252, 248, ${alpha})`);
  grad.addColorStop(0.55, `rgba(255, 247, 240, ${alpha * 0.68})`);
  grad.addColorStop(1, 'rgba(255, 245, 236, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 4.4, 3.6, -0.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(255, 250, 244, ${alpha * 0.6})`;
  ctx.beginPath();
  ctx.arc(cx + 3.8, cy + 4.4, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function applyEyeSocketClip(
  ctx: CanvasRenderingContext2D,
  eye: EyeSpec,
  blinkProfile: EyeBlinkProfile,
  blink: number,
  expand: number
): boolean {
  const b = clamp(blink, 0, 1);
  // At Stage 4 (full blink), completely hide eyeball interior after lower eyelid pillow is 100% opaque
  if (b >= 0.955) return false;

  traceEyeSocketPath(ctx, eye, expand);
  ctx.clip();

  // When blinking (Stages 2 & 3), strictly intersect clip with area below the descending upper eyelid rim
  if (b > 0.01) {
    const rimYArr = getInterpolatedRimCurve(blinkProfile, b);
    ctx.beginPath();
    ctx.moveTo(blinkProfile.bx - 2, blinkProfile.by + blinkProfile.bh + 10);
    for (let lx = 0; lx < blinkProfile.bw; lx += 2) {
      ctx.lineTo(blinkProfile.bx + lx, rimYArr[lx] - 0.5);
    }
    ctx.lineTo(
      blinkProfile.bx + blinkProfile.bw + 2,
      blinkProfile.by + blinkProfile.bh + 10
    );
    ctx.closePath();
    ctx.clip();
  }

  return true;
}

/**
 * Layer 1 (Bottom Eye Layer): Strictly isolated pure white sclera socket.
 * Sclera alpha already hugs the exact carved eye mask (+2.0..3.1px under-tuck),
 * so +4.5px clip allowance ensures quadratic curve shrinkage never clips any cutout pixel.
 */
function drawScleraSocketLayer(
  ctx: CanvasRenderingContext2D,
  eye: EyeSpec,
  blinkProfile: EyeBlinkProfile,
  scleraCanvas: HTMLCanvasElement,
  blink: number
): void {
  ctx.save();
  if (applyEyeSocketClip(ctx, eye, blinkProfile, blink, 4.5)) {
    ctx.drawImage(scleraCanvas, eye.boxX, eye.boxY);
  }
  ctx.restore();
}

/**
 * Layer 2 (Middle Eye Layer): Strictly isolated circular brown iris + jet-black pupil + catchlights.
 * Clipped at expand=2.0 to reach cleanly under the carved cutout perimeter (compensating quadratic bezier inward shrink)
 * so extreme gaze sweeps NEVER leave a 1px white rim gap nor bleed onto eyelids/skin.
 */
function drawMovingIrisLayer(
  ctx: CanvasRenderingContext2D,
  eye: EyeSpec,
  blinkProfile: EyeBlinkProfile,
  irisCanvas: HTMLCanvasElement,
  gazeX: number,
  gazeY: number,
  blink: number
): void {
  ctx.save();
  if (!applyEyeSocketClip(ctx, eye, blinkProfile, blink, 2.0)) {
    ctx.restore();
    return;
  }

  const clampedGazeX = clamp(gazeX, -1, 1);
  const absGaze = Math.abs(clampedGazeX);
  const dx =
    clampedGazeX >= 0 ? clampedGazeX * eye.maxDxRight : clampedGazeX * eye.maxDxLeft;
  const dy =
    (clampedGazeX >= 0
      ? clampedGazeX * eye.maxDyRight
      : absGaze * eye.maxDyLeft) +
    clamp(gazeY, -1, 1) * 2.0;

  const targetScaleX = clampedGazeX >= 0 ? eye.scaleXRight : eye.scaleXLeft;
  const scaleX = 1 - (1 - targetScaleX) * absGaze;

  const half = irisCanvas.width / 2;
  ctx.save();
  ctx.translate(eye.cx + dx, eye.cy + dy);
  ctx.scale(scaleX, 1);
  ctx.drawImage(irisCanvas, -half, -half);
  ctx.restore();

  // Clip corneal catchlight strictly inside the moving iris disc so it cannot spill onto the clean sclera
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(
    eye.cx + dx,
    eye.cy + dy,
    Math.max(1, eye.irisRadius * scaleX - 1.5),
    Math.max(1, eye.irisRadius - 1.5),
    0,
    0,
    Math.PI * 2
  );
  ctx.clip();
  const catchX = eye.cx + dx + clamp(eye.catchBaseDx - dx * 0.16, 4.5, 11.5);
  const catchY = eye.cy + dy + clamp(eye.catchBaseDy - dy * 0.16, -9.5, -5.5);
  drawCornealCatchlight(ctx, catchX, catchY);
  ctx.restore();

  ctx.restore();
}

function drawSocketLidAO(
  ctx: CanvasRenderingContext2D,
  eye: EyeSpec,
  blinkProfile: EyeBlinkProfile,
  blink: number
): void {
  const b = clamp(blink, 0, 1);
  ctx.save();
  if (applyEyeSocketClip(ctx, eye, blinkProfile, b, 4.0)) {
    const lidCenterY = getLidRimY(blinkProfile, Math.floor(blinkProfile.bw / 2), b);
    const aoTop = Math.max(eye.boxY + 2, lidCenterY - 2);
    const aoGrad = ctx.createLinearGradient(0, aoTop, 0, aoTop + 13);
    aoGrad.addColorStop(0, `rgba(26, 12, 8, ${0.16 + 0.14 * b})`);
    aoGrad.addColorStop(1, 'rgba(26, 12, 8, 0)');
    ctx.fillStyle = aoGrad;
    ctx.fillRect(eye.boxX, eye.boxY, eye.boxW, eye.boxH);
  }
  ctx.restore();
}

export function renderCharacterFrame(
  ctx: CanvasRenderingContext2D,
  rig: CharacterRig,
  state: AnimationFrameState,
  layerView: LayerViewMode = 'composite'
): void {
  ctx.clearRect(0, 0, NATIVE_WIDTH, NATIVE_HEIGHT);

  if (layerView !== 'composite') {
    ctx.fillStyle = '#faf6ec';
    ctx.fillRect(0, 0, NATIVE_WIDTH, NATIVE_HEIGHT);

    ctx.save();
    ctx.fillStyle = '#efe8d8';
    const tile = 16;
    for (let y = 260; y < 380; y += tile) {
      for (let x = 300; x < 620; x += tile) {
        if (((x / tile + y / tile) & 1) === 0) {
          ctx.fillRect(x, y, tile, tile);
        }
      }
    }
    ctx.restore();
  }

  if (layerView === 'composite') {
    ctx.drawImage(rig.bgAndBodyCanvas, 0, 0);
  }

  const pivotX = 452;
  const pivotY = 585;
  const rad = (state.headAngleDeg * Math.PI) / 180;

  ctx.save();
  ctx.translate(pivotX + state.headDx, pivotY + state.headDy);
  ctx.rotate(rad);
  ctx.translate(-pivotX, -pivotY);

  const showSclera = layerView === 'composite' || layerView === 'sclera';
  const showIris = layerView === 'composite' || layerView === 'irises';
  const showHead = layerView === 'composite' || layerView === 'head';
  const showAO = layerView === 'composite';

  // Bottom Layer: Clean Sclera White (strictly isolated clip-path, zero iris pixels)
  if (showSclera) {
    drawScleraSocketLayer(
      ctx,
      rig.leftEye,
      rig.leftBlinkProfile,
      rig.leftScleraCanvas,
      state.blink
    );
    drawScleraSocketLayer(
      ctx,
      rig.rightEye,
      rig.rightBlinkProfile,
      rig.rightScleraCanvas,
      state.blink
    );
  }

  // Middle Layer: Crisp Moving Brown Irises (strictly clipped to eye.contour at expand=0.0)
  if (showIris) {
    drawMovingIrisLayer(
      ctx,
      rig.leftEye,
      rig.leftBlinkProfile,
      rig.leftIrisCanvas,
      state.gazeX,
      state.gazeY,
      state.blink
    );
    drawMovingIrisLayer(
      ctx,
      rig.rightEye,
      rig.rightBlinkProfile,
      rig.rightIrisCanvas,
      state.gazeX,
      state.gazeY,
      state.blink
    );
  }

  // Composite Upper-Eyelid AO over eyeball interior (composite view only)
  if (showAO) {
    drawSocketLidAO(ctx, rig.leftEye, rig.leftBlinkProfile, state.blink);
    drawSocketLidAO(ctx, rig.rightEye, rig.rightBlinkProfile, state.blink);
  }

  // Top Layer: Clean Head Layer + seamless descending 3D upper eyelids & outer eyelashes
  if (showHead) {
    ctx.drawImage(rig.headCutoutCanvas, 0, 0);
    if (state.blink > 0.002) {
      drawUpperEyelidBlinkOverlay(ctx, rig.leftBlinkProfile, state.blink);
      drawUpperEyelidBlinkOverlay(ctx, rig.rightBlinkProfile, state.blink);
    }
  }

  ctx.restore();
}
