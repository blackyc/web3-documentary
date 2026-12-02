export type Point = { x: number; y: number };

/** Cubic Bézier evaluated at t (0..1). */
export const cubicAt = (
  t: number,
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
): Point => {
  const mt = 1 - t;
  const a = mt * mt * mt;
  const b = 3 * mt * mt * t;
  const c = 3 * mt * t * t;
  const d = t * t * t;

  return {
    x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
    y: a * p0.y + b * p1.y + c * p2.y + d * p3.y,
  };
};

/** Default control points: a calm horizontal S-curve between two anchors. */
export const defaultControls = (from: Point, to: Point): [Point, Point] => {
  const dx = to.x - from.x;
  return [
    { x: from.x + dx * 0.42, y: from.y },
    { x: to.x - dx * 0.42, y: to.y },
  ];
};

export const pathFrom = (
  from: Point,
  to: Point,
  controls?: [Point, Point],
): string => {
  const [c1, c2] = controls ?? defaultControls(from, to);
  return `M ${from.x} ${from.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${to.x} ${to.y}`;
};

export const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export const easeOutExpo = (t: number): number =>
  t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
