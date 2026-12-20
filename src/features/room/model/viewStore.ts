import { create } from 'zustand';
import { scrollToEnd, scrollToTop } from '@/shared';
import type { V3 } from './lookMath';

/**
 * - `tour`: computador. El scroll lleva la cámara por un recorrido fijo hasta el monitor.
 * - `look`: celular. Estás parado dentro del cuarto y miras alrededor como en un video 360.
 */
export type ViewMode = 'tour' | 'look';
/** En modo `look` el paso al escritorio es una animación, no un scroll. */
export type Phase = 'room' | 'entering' | 'desktop' | 'leaving';

interface ViewState {
  readonly mode: ViewMode;
  readonly phase: Phase;
  /** Punto del cuarto hacia el que la cámara debe girar (al tocar un objeto). */
  readonly focus: V3 | null;
  readonly gyro: boolean;
  /** El visitante ya movió la vista: se ocultan las pistas. */
  readonly interacted: boolean;
  setMode: (mode: ViewMode) => void;
  /** Entra al escritorio por el monitor. */
  enter: () => void;
  /** Vuelve al cuarto. */
  exit: () => void;
  setPhase: (phase: Phase) => void;
  lookAt: (point: V3 | null) => void;
  setGyro: (on: boolean) => void;
  markInteracted: () => void;
}

export const useViewStore = create<ViewState>()((set, get) => ({
  mode: 'tour',
  phase: 'room',
  focus: null,
  gyro: false,
  interacted: false,
  setMode: (mode) => {
    if (mode !== get().mode) set({ mode, phase: 'room', focus: null });
  },
  enter: () => {
    if (get().mode === 'tour') scrollToEnd();
    else if (get().phase === 'room' || get().phase === 'leaving') set({ phase: 'entering', focus: null });
  },
  exit: () => {
    if (get().mode === 'tour') scrollToTop();
    else if (get().phase === 'desktop' || get().phase === 'entering') set({ phase: 'leaving' });
  },
  setPhase: (phase) => {
    set({ phase });
  },
  lookAt: (focus) => {
    set({ focus });
  },
  setGyro: (gyro) => {
    set({ gyro });
  },
  markInteracted: () => {
    if (!get().interacted) set({ interacted: true });
  },
}));

/**
 * Fuerza actual de la lente ojo de pez. Es un valor mutable (no estado de React) porque
 * lo leen el shader y el cálculo de toques en cada cuadro.
 */
export const lens = { k: 0 };
