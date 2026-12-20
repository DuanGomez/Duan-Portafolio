/**
 * Matemática del modo 360 (celular): orientación de la cámara por ángulos y lente ojo de pez.
 * Convención: yaw = rotación en Y (0 mira hacia -Z), pitch = arriba/abajo. Orden de Euler "YXZ".
 */
import { clamp } from '@/shared';

export type V3 = readonly [number, number, number];

export const PITCH_LIMIT = 1.25;
export const FOV_RANGE = { min: 62, max: 115 } as const;

export const clampPitch = (p: number): number => clamp(p, -PITCH_LIMIT, PITCH_LIMIT);

/** Ángulos para mirar desde `from` hacia `to`. */
export const anglesToFace = (from: V3, to: V3): { yaw: number; pitch: number } => {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const dz = to[2] - from[2];
  return { yaw: Math.atan2(-dx, -dz), pitch: clampPitch(Math.atan2(dy, Math.hypot(dx, dz))) };
};

/** Diferencia de ángulo por el camino más corto, en (-π, π]. */
export const shortestAngle = (from: number, to: number): number => {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d <= -Math.PI) d += Math.PI * 2;
  return d;
};

/**
 * Cuántos radianes gira la vista por cada píxel arrastrado: el contenido sigue al dedo,
 * igual que en un video 360.
 */
export const radiansPerPixel = (fovDeg: number, viewportHeight: number): number =>
  (fovDeg * Math.PI) / 180 / Math.max(1, viewportHeight);

/**
 * Lente ojo de pez (distorsión de barril). Para un punto de la pantalla en coordenadas
 * normalizadas (-1..1) devuelve el punto de la imagen 3D que se ve ahí. El shader y el
 * cálculo de toques usan esta misma función, así lo que tocas es lo que ves.
 */
export const barrel = (x: number, y: number, aspect: number, k: number): [number, number] => {
  if (k === 0) return [x, y];
  const norm = Math.hypot(aspect, 1);
  const qx = (x * aspect) / norm;
  const qy = y / norm;
  const f = (1 + k * (qx * qx + qy * qy)) / (1 + k);
  return [x * f, y * f];
};

/** Lectura del giroscopio (grados) a ángulos de cámara con el celular vertical. */
export const orientationToAngles = (alpha: number, beta: number): { yaw: number; pitch: number } => ({
  yaw: (alpha * Math.PI) / 180,
  pitch: clampPitch(((beta - 90) * Math.PI) / 180),
});
