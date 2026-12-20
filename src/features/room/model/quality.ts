/** Ajustes gráficos según el equipo. Se eligen al inicio y bajan solos si faltan cuadros. */
export interface Quality {
  readonly tier: 'low' | 'medium' | 'high';
  readonly maxDpr: number;
  readonly shadows: boolean;
  readonly shadowMap: number;
  /** Cuadros por segundo de las animaciones de ambiente (cubo, luz del monitor). */
  readonly ambientFps: number;
}

export const TIERS: Record<Quality['tier'], Quality> = {
  low: { tier: 'low', maxDpr: 1.25, shadows: false, shadowMap: 512, ambientFps: 20 },
  medium: { tier: 'medium', maxDpr: 2, shadows: true, shadowMap: 1024, ambientFps: 30 },
  high: { tier: 'high', maxDpr: 2, shadows: true, shadowMap: 1024, ambientFps: 30 },
};

interface DeviceHints {
  readonly mobile: boolean;
  readonly cores?: number | undefined;
  readonly memoryGb?: number | undefined;
  readonly saveData?: boolean | undefined;
}

/** Calidad inicial por pistas del equipo: núcleos, memoria y ahorro de datos. */
export const initialTier = ({ mobile, cores = 4, memoryGb = 4, saveData = false }: DeviceHints): Quality['tier'] => {
  if (saveData || cores <= 2 || memoryGb <= 2) return 'low';
  if (mobile || cores <= 4 || memoryGb <= 4) return 'medium';
  return 'high';
};

export const lowerTier = (t: Quality['tier']): Quality['tier'] => (t === 'high' ? 'medium' : 'low');

/** Promedio de FPS de una ventana de tiempos de cuadro (segundos), ignorando pausas largas. */
export const averageFps = (frameTimes: readonly number[]): number => {
  const valid = frameTimes.filter((t) => t > 0 && t < 0.25);
  if (valid.length === 0) return 60;
  return valid.length / valid.reduce((a, b) => a + b, 0);
};
