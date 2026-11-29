// Scales of the scenes: pure functions from a data domain to a position in world units.

export type Scale = (value: number) => number;

/** A straight-line scale. */
export const linear =
  ([d0, d1]: [number, number], [r0, r1]: [number, number]): Scale =>
  (v) =>
    r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);

/** A logarithmic scale: 0.5 and 2 sit at the same distance from 1. */
export const log =
  ([d0, d1]: [number, number], [r0, r1]: [number, number]): Scale =>
  (v) =>
    r0 + ((Math.log(Math.max(v, d0)) - Math.log(d0)) / (Math.log(d1) - Math.log(d0))) * (r1 - r0);

/** Round tick values between two bounds. */
export function ticks([d0, d1]: [number, number], count = 5): number[] {
  const raw = (d1 - d0) / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? raw;
  const out: number[] = [];
  for (let v = Math.ceil(d0 / step) * step; v <= d1 + 1e-9; v += step) out.push(Number(v.toFixed(10)));
  return out;
}
