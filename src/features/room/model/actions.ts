import type { Project } from '@/content';
import { projectAppId, useWindowStore } from '@/features/os';
import { useViewStore } from './viewStore';

/** Tiempo para que la cámara llegue al monitor antes de abrir la ventana. */
export const OPEN_DELAY_MS = 900;

/** Entra al escritorio y abre el proyecto cuando la cámara ya llegó. */
export const openProject = (p: Project): void => {
  useViewStore.getState().enter();
  window.setTimeout(() => {
    useWindowStore.getState().open(projectAppId(p.id as Parameters<typeof projectAppId>[0]));
  }, OPEN_DELAY_MS);
};
