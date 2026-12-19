import { CatmullRomCurve3, MathUtils, Vector3 } from 'three';
import { clamp, smoothstep } from '@/shared';
import { SCREEN } from './sceneLayout';

export type Layout = 'landscape' | 'portrait';
type V3 = readonly [number, number, number];

interface PathSpec {
  readonly positions: readonly V3[];
  readonly targets: readonly V3[];
  readonly fov: number;
}

/**
 * Recorrido de la cámara: de la esquina del cuarto hasta el monitor.
 * El último punto no está aquí: se calcula para que la pantalla llene justo la vista.
 */
export const PATHS: Record<Layout, PathSpec> = {
  landscape: {
    fov: 40,
    positions: [
      [5.6, 4.6, 5.8],
      [3.8, 2.9, 2.6],
      [1.6, 1.8, -1.6],
      [0.5, 1.42, -3.3],
    ],
    targets: [
      [-0.6, 1.2, -2.6],
      [-0.3, 1.3, -3.6],
      [0.4, 1.38, -4.4],
      [0.5, 1.4, -4.55],
      [0.5, 1.4, -4.6],
    ],
  },
  portrait: {
    fov: 62,
    positions: [
      [4.2, 3.3, 5.0],
      [2.8, 2.8, 2.2],
      [1.0, 1.9, -0.9],
      [0.5, 1.45, -2.3],
    ],
    targets: [
      [-0.7, 1.75, -3.0],
      [-0.1, 1.3, -3.8],
      [0.45, 1.38, -4.45],
      [0.5, 1.4, -4.55],
      [0.5, 1.4, -4.6],
    ],
  },
};

export const layoutFor = (width: number, height: number): Layout =>
  width / Math.max(1, height) < 0.8 ? 'portrait' : 'landscape';

/**
 * Distancia a la que la pantalla del monitor cubre toda la vista (sin bordes del cuarto),
 * para que el paso al escritorio HTML sea un fundido entre dos imágenes iguales.
 */
export const fitDistance = (aspect: number, fovDeg: number): number => {
  const t = Math.tan(MathUtils.degToRad(fovDeg) / 2);
  const byHeight = SCREEN.height / 2 / t;
  const byWidth = SCREEN.width / 2 / (t * Math.max(aspect, 0.01));
  return Math.min(byHeight, byWidth) * 0.97;
};

export interface CameraCurves {
  readonly pos: CatmullRomCurve3;
  readonly look: CatmullRomCurve3;
}

export const buildCurves = (layout: Layout, aspect: number): CameraCurves => {
  const spec = PATHS[layout];
  const end = new Vector3(SCREEN.center[0], SCREEN.center[1], SCREEN.center[2] + fitDistance(aspect, spec.fov));
  return {
    pos: new CatmullRomCurve3([...spec.positions.map((p) => new Vector3(...p)), end]),
    look: new CatmullRomCurve3(spec.targets.map((p) => new Vector3(...p))),
  };
};

/** La cámara llega al monitor al 92 % del scroll; el resto es el fundido al escritorio. */
export const TRAVEL_END = 0.92;

/** Posición y objetivo de la cámara para un progreso (0–1). Escribe en los vectores dados. */
export const sampleCamera = (curves: CameraCurves, progress: number, outPos: Vector3, outTarget: Vector3): void => {
  const s = smoothstep(clamp(progress / TRAVEL_END, 0, 1));
  curves.pos.getPoint(s, outPos);
  curves.look.getPoint(s, outTarget);
};
