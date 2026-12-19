import { create } from 'zustand';
import type { AppId } from './appIds';

export interface OsWindow {
  readonly appId: AppId;
  readonly z: number;
  readonly x: number;
  readonly y: number;
}

interface WindowState {
  readonly windows: readonly OsWindow[];
  readonly topZ: number;
  /** Cuántas ventanas se han abierto: define la posición en cascada de la siguiente. */
  readonly opened: number;
  open: (appId: AppId) => void;
  close: (appId: AppId) => void;
  focus: (appId: AppId) => void;
  move: (appId: AppId, x: number, y: number) => void;
  closeAll: () => void;
}

export const CASCADE_STEP = 36;
export const CASCADE_SIZE = 6;

const initial = { windows: [] as readonly OsWindow[], topZ: 10, opened: 0 };

export const useWindowStore = create<WindowState>()((set, get) => ({
  ...initial,
  open: (appId) => {
    const { windows, topZ, opened } = get();
    if (windows.some((w) => w.appId === appId)) {
      get().focus(appId);
      return;
    }
    const step = (opened % CASCADE_SIZE) * CASCADE_STEP;
    set({ windows: [...windows, { appId, z: topZ + 1, x: step, y: step }], topZ: topZ + 1, opened: opened + 1 });
  },
  close: (appId) => {
    set({ windows: get().windows.filter((w) => w.appId !== appId) });
  },
  focus: (appId) => {
    const { windows, topZ } = get();
    const target = windows.find((w) => w.appId === appId);
    if (!target || target.z === topZ) return;
    set({ windows: windows.map((w) => (w.appId === appId ? { ...w, z: topZ + 1 } : w)), topZ: topZ + 1 });
  },
  move: (appId, x, y) => {
    set({ windows: get().windows.map((w) => (w.appId === appId ? { ...w, x, y } : w)) });
  },
  closeAll: () => {
    set(initial);
  },
}));

/** Ventana activa (la de mayor z) o `undefined` si no hay ninguna. */
export const selectActive = (s: Pick<WindowState, 'windows'>): OsWindow | undefined =>
  s.windows.reduce<OsWindow | undefined>((top, w) => (!top || w.z > top.z ? w : top), undefined);
