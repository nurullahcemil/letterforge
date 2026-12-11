/**
 * Medallion (own design): a round badge with the first text line curved along the top and the
 * rest along the bottom (reading left to right, letters upright), a motif in the middle (heart,
 * star, crescent moon), small stars between the words, a raised rim, and an edge that is a plain
 * circle, scalloped or a sun with rays. Optional loop at the top to hang it (ornament).
 *
 * Text bending: every glyph contour is subdivided (≤ 0.4 mm) and mapped to polar coordinates,
 * x → angle along the middle of the text band, y → radius. Top line: θ = 90° − x/r, r = rIn + y
 * (letters point out); bottom line: θ = −90° + x/r, r = rIn + cap − y (letters point in), so both
 * read left to right. Both maps keep the outline's winding.
 */
import type { Vec2 } from './text';

export type MedalEdge = 'circle' | 'scallop' | 'sun';
export type MedalMotif = 'heart' | 'star' | 'moon' | 'none';

const TAU = Math.PI * 2;

/** Subdivide a closed loop so no edge is longer than `step`. */
function densify(loop: Vec2[], step: number): Vec2[] {
  const out: Vec2[] = [];
  for (let i = 0; i < loop.length; i++) {
    const a = loop[i], b = loop[(i + 1) % loop.length];
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let k = 0; k < n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  return out;
}

/**
 * Bend one laid-out text line (contours with the baseline at y = 0, centred at x = 0, cap height
 * `cap`) onto the band rIn..rIn+cap. Returns the bent contours and the scale used (< 1 when the
 * line had to shrink to fit `maxAngle`).
 */
export function bendLine(contours: Vec2[][], cap: number, rIn: number, where: 'top' | 'bottom', maxAngle: number): { loops: Vec2[][]; scale: number } {
  let x0 = Infinity, x1 = -Infinity;
  for (const c of contours) for (const p of c) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); }
  if (!contours.length) return { loops: [], scale: 1 };
  const xc = (x0 + x1) / 2;
  const rMid = rIn + cap / 2;
  const span = (x1 - x0) / rMid;
  const s = span > maxAngle ? maxAngle / span : 1;
  const pad = (cap * (1 - s)) / 2; // keep a shrunk line in the middle of the band
  const loops = contours.map((c) =>
    densify(c, 0.4).map(([x, y]): Vec2 => {
      const u = (x - xc) * s, v = y * s;
      const th = where === 'top' ? Math.PI / 2 - u / rMid : -Math.PI / 2 + u / rMid;
      const r = where === 'top' ? rIn + pad + v : rIn + cap - pad - v;
      return [r * Math.cos(th), r * Math.sin(th)];
    }),
  );
  return { loops, scale: s };
}

/** Outline of the medallion edge (CCW). */
export function edgeOutline(edge: MedalEdge, R: number): { loops: Vec2[][]; disc: number } {
  if (edge === 'sun') {
    // a disc with 16 rays, long and short in turn
    const Rd = R * 0.78;
    const n = 16;
    const loops: Vec2[][] = [circle(0, 0, Rd, 180)];
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU + Math.PI / 2;
      const tip = k % 2 ? R * 0.9 : R;
      const h = (Math.PI / n) * 0.78;
      const ri = Rd - 1;
      loops.push([[ri * Math.cos(a - h), ri * Math.sin(a - h)], [tip * Math.cos(a), tip * Math.sin(a)], [ri * Math.cos(a + h), ri * Math.sin(a + h)]]);
    }
    return { loops, disc: Rd };
  }
  if (edge === 'scallop') {
    const n = 24, amp = R * 0.05, N = 480;
    const loop: Vec2[] = [];
    for (let i = 0; i < N; i++) {
      const t = (i / N) * TAU;
      const r = R - amp * (1 - Math.abs(Math.cos((n * t) / 2)));
      loop.push([r * Math.cos(t), r * Math.sin(t)]);
    }
    return { loops: [loop], disc: R - amp };
  }
  return { loops: [circle(0, 0, R, 240)], disc: R };
}

export function circle(cx: number, cy: number, r: number, n = 64): Vec2[] {
  const out: Vec2[] = [];
  for (let i = 0; i < n; i++) out.push([cx + r * Math.cos((i / n) * TAU), cy + r * Math.sin((i / n) * TAU)]);
  return out;
}

/** Five-pointed star, point up, outer radius r (CCW). */
export function star(cx: number, cy: number, r: number, inner = 0.45): Vec2[] {
  const out: Vec2[] = [];
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r * inner : r;
    out.push([cx + q * Math.cos(a), cy + q * Math.sin(a)]);
  }
  return out;
}

/** Heart (the classic curve x = 16 sin³t, y = 13 cos t − 5 cos 2t − 2 cos 3t − cos 4t), fitted in a circle of radius r. */
export function heart(r: number): Vec2[] {
  const pts: Vec2[] = [];
  for (let i = 0; i < 160; i++) {
    const t = (i / 160) * TAU;
    pts.push([16 * Math.sin(t) ** 3, 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)]);
  }
  // centre it on its bounding box and scale so the farthest point is r
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  let m = 0;
  for (const [x, y] of pts) m = Math.max(m, Math.hypot(x - cx, y - cy));
  // the curve runs clockwise; reverse it to CCW
  return pts.map(([x, y]): Vec2 => [((x - cx) * r) / m, ((y - cy) * r) / m]).reverse();
}
