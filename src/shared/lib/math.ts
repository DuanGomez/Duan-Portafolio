export const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));

/** Interpolación de Hermite entre 0 y 1. */
export const smoothstep = (t: number): number => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};

/** Mapea `v` del rango [a, b] a [0, 1], recortado. */
export const progressBetween = (v: number, a: number, b: number): number =>
  b === a ? 0 : clamp((v - a) / (b - a), 0, 1);

/** Suavizado exponencial independiente del frame rate. `rate` = fracción que queda tras 1 s. */
export const damp = (current: number, target: number, rate: number, dt: number): number =>
  current + (target - current) * (1 - Math.pow(rate, dt));
