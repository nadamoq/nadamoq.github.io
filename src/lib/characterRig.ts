import { AnimationFrameState } from './animationTimeline';

export const NATIVE_WIDTH = 896;
export const NATIVE_HEIGHT = 1189;

export const CENTER_IMAGE_URL =
  '/assets/aistudio/Gemini_Generated_Image_5tfn895tfn895tfn_9d23b8d0.jpg';
export const RIGHT_IMAGE_URL =
  '/assets/aistudio/Gemini_Generated_Image_z3apu8z3apu8z3ap_9a74c1c1.jpg';

export type LayerViewMode = 'composite' | 'head' | 'sclera' | 'irises';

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

function getImageData(img: HTMLImageElement): ImageData {
  const c = createCanvas(NATIVE_WIDTH, NATIVE_HEIGHT);
  const ctx = c.getContext('2d')!;
  ctx.drawImage(img, 0, 0, NATIVE_WIDTH, NATIVE_HEIGHT);
  return ctx.getImageData(0, 0, NATIVE_WIDTH, NATIVE_HEIGHT);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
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
  eye: EyeSpec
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
      const nx = (lx - domeCx) / (w * 0.48);
      const ny = (ly - domeCy) / (h * 0.5);
      const r2 = clamp(nx * nx * 0.85 + ny * ny * 0.65, 0, 1.35);

      // Gentle 3D eyeball spherical falloff toward corners + soft shadow under top eyelid
      const sphereShade = 1.0 - 0.1 * Math.pow(r2, 1.25);
      const topShadowT = clamp((13 - ly) / 11, 0, 1);
      const topLidAO = 1.0 - 0.11 * topShadowT * topShadowT;
      const shade = sphereShade * topLidAO;

      const o = (ly * w + lx) * 4;
      out.data[o] = clamp(Math.round(baseR * shade), 0, 255);
      out.data[o + 1] = clamp(Math.round(baseG * shade * 0.992), 0, 255);
      out.data[o + 2] = clamp(Math.round(baseB * shade * 0.986), 0, 255);
      out.data[o + 3] = 255;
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
      return [px + (dx / len) * 1.6, py + (dy / len) * 1.6];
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
        const rSat = Math.max(rR, rG, rB) - Math.min(rR, rG, rB);
        const cRB = cR - cB;
        const rRB = rR - rB;

        const inSocket = pointInPolygon(eye.contour, x, y);
        const inExpandedSocket = pointInPolygon(expandedContour, x, y);
        const isWarmSkin =
          cRB >= 46 &&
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
            (cLum >= 160 && cRB < 44 && cSat <= 47));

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

    // Strip any 1px pale sclera-lash AA pixels touching the cutout so zero white/gray rim remains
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
        if (cRB < 41 && cLum >= 58) {
          stripped[gi] = 1;
        }
      }
    }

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

          if (touchesErased) {
            const r = headImgData.data[idx];
            const g = headImgData.data[idx + 1];
            const b = headImgData.data[idx + 2];
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            const rb = r - b;
            if (rb < 41 && lum >= 48) {
              const factor = clamp((60 - lum) / 14, 0.2, 0.8);
              headImgData.data[idx + 3] = Math.round(headImgData.data[idx + 3] * factor);
            }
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
  };
}

export async function initializeCharacterRig(): Promise<CharacterRig> {
  const [centerImg, rightImg] = await Promise.all([
    loadImage(CENTER_IMAGE_URL),
    loadImage(RIGHT_IMAGE_URL),
  ]);

  const centerData = getImageData(centerImg);
  const rightData = getImageData(rightImg);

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
    boxX: 324,
    boxY: 288,
    boxW: 92,
    boxH: 58,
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
      [512, 318],
      [521, 303],
      [536, 294.5],
      [555, 291],
      [574, 295],
      [587, 305],
      [589, 318],
      [583, 331],
      [568, 338.5],
      [548, 342],
      [527, 338.5],
      [516, 328],
    ],
    topPeakIdx: 3,
    rightCornerIdx: 6,
    boxX: 508,
    boxY: 288,
    boxW: 92,
    boxH: 58,
  };

  const leftScleraCanvas = buildPureScleraCanvas(centerData.data, rightData.data, leftEye);
  const rightScleraCanvas = buildPureScleraCanvas(centerData.data, rightData.data, rightEye);

  const leftIrisCanvas = buildCrispIrisSprite(leftEye.irisRadius);
  const rightIrisCanvas = buildCrispIrisSprite(rightEye.irisRadius);

  const { bgAndBodyCanvas, headCutoutCanvas } = buildHeadAndBodyLayers(
    centerData.data,
    rightData.data,
    leftEye,
    rightEye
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
    leftEye,
    rightEye,
  };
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

function drawEyeInterior(
  ctx: CanvasRenderingContext2D,
  eye: EyeSpec,
  scleraCanvas: HTMLCanvasElement,
  irisCanvas: HTMLCanvasElement,
  gazeX: number,
  gazeY: number,
  options: { showSclera: boolean; showIris: boolean; showAO: boolean }
): void {
  const absGaze = Math.min(1, Math.abs(gazeX));
  const dx = gazeX >= 0 ? gazeX * eye.maxDxRight : gazeX * eye.maxDxLeft;
  const dy =
    (gazeX >= 0 ? gazeX * eye.maxDyRight : Math.abs(gazeX) * eye.maxDyLeft) +
    gazeY * 2.0;

  const targetScaleX = gazeX >= 0 ? eye.scaleXRight : eye.scaleXLeft;
  const scaleX = 1 - (1 - targetScaleX) * absGaze;

  ctx.save();
  traceEyeSocketPath(ctx, eye, 2.4);
  ctx.clip();

  // Bottom Layer: Clean sclera white eye socket
  if (options.showSclera) {
    ctx.drawImage(scleraCanvas, eye.boxX, eye.boxY);
  }

  // Middle Layer: Crisp circular brown iris + black pupil + specular catchlight
  if (options.showIris) {
    const half = irisCanvas.width / 2;
    ctx.save();
    ctx.translate(eye.cx + dx, eye.cy + dy);
    ctx.scale(scaleX, 1);
    ctx.drawImage(irisCanvas, -half, -half);
    ctx.restore();

    const catchX = eye.cx + eye.catchBaseDx + dx * 0.34;
    const catchY = eye.cy + eye.catchBaseDy + dy * 0.34;
    drawCornealCatchlight(ctx, catchX, catchY);
  }

  // Subtle realistic upper-eyelid shadow over eyeball & iris
  if (options.showAO) {
    const aoGrad = ctx.createLinearGradient(0, eye.boxY + 2, 0, eye.boxY + 15);
    aoGrad.addColorStop(0, 'rgba(26, 12, 8, 0.16)');
    aoGrad.addColorStop(1, 'rgba(26, 12, 8, 0)');
    ctx.fillStyle = aoGrad;
    ctx.fillRect(eye.boxX, eye.boxY, eye.boxW, 16);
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

  // Bottom & Middle Layers: Sclera white + Moving circular irises/pupils/catchlights
  if (showSclera || showIris) {
    drawEyeInterior(
      ctx,
      rig.leftEye,
      rig.leftScleraCanvas,
      rig.leftIrisCanvas,
      state.gazeX,
      state.gazeY,
      { showSclera, showIris, showAO }
    );
    drawEyeInterior(
      ctx,
      rig.rightEye,
      rig.rightScleraCanvas,
      rig.rightIrisCanvas,
      state.gazeX,
      state.gazeY,
      { showSclera, showIris, showAO }
    );
  }

  // Top Layer: Clean Head Layer with transparent eye socket cutouts & seamless lower hijab feather
  if (showHead) {
    ctx.drawImage(rig.headCutoutCanvas, 0, 0);
  }

  ctx.restore();
}
