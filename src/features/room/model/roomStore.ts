import { create } from 'zustand';

export interface Flash {
  readonly title: string;
  readonly text: string;
}

interface RoomState {
  /** Texto del objeto bajo el puntero (solo con mouse). */
  readonly tip: string | null;
  /** Mensaje temporal al tocar un objeto. */
  readonly flash: Flash | null;
  readonly lampOn: boolean;
  readonly plantSpin: number;
  setTip: (tip: string | null) => void;
  showFlash: (flash: Flash) => void;
  clearFlash: () => void;
  toggleLamp: () => void;
  spinPlant: () => void;
}

export const useRoomStore = create<RoomState>()((set) => ({
  tip: null,
  flash: null,
  lampOn: true,
  plantSpin: 0,
  setTip: (tip) => {
    set({ tip });
  },
  showFlash: (flash) => {
    set({ flash });
  },
  clearFlash: () => {
    set({ flash: null });
  },
  toggleLamp: () => {
    set((s) => ({ lampOn: !s.lampOn }));
  },
  spinPlant: () => {
    set({ plantSpin: 1 });
  },
}));
