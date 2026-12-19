import { create } from 'zustand';

export type LoadStage = 'download' | 'build' | 'ready';

interface JourneyState {
  /**
   * Progreso suavizado del recorrido (0–1). Lo escribe la cámara en cada cuadro, así el
   * escritorio aparece cuando la cámara de verdad llegó al monitor y no antes.
   */
  readonly progress: number;
  readonly stage: LoadStage;
  setProgress: (p: number) => void;
  setStage: (s: LoadStage) => void;
}

/** Cambios menores a esto no disparan renders de React. */
export const PROGRESS_EPSILON = 0.002;

export const useJourneyStore = create<JourneyState>()((set, get) => ({
  progress: 0,
  stage: 'download',
  setProgress: (p) => {
    const snapped = p > 0.999 ? 1 : p < 0.001 ? 0 : p;
    if (
      Math.abs(snapped - get().progress) >= PROGRESS_EPSILON ||
      (snapped !== get().progress && (snapped === 0 || snapped === 1))
    ) {
      set({ progress: snapped });
    }
  },
  setStage: (stage) => {
    const order: LoadStage[] = ['download', 'build', 'ready'];
    if (order.indexOf(stage) > order.indexOf(get().stage)) set({ stage });
  },
}));
