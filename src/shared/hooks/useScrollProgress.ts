import { useSyncExternalStore } from 'react';
import { readScrollProgress } from '@/shared/lib/scroll';

const subscribe = (cb: () => void): (() => void) => {
  window.addEventListener('scroll', cb, { passive: true });
  window.addEventListener('resize', cb);
  return () => {
    window.removeEventListener('scroll', cb);
    window.removeEventListener('resize', cb);
  };
};

/** Progreso de scroll reactivo (0–1). Para el loop 3D usa `readScrollProgress` y evita renders. */
export const useScrollProgress = (): number => useSyncExternalStore(subscribe, readScrollProgress, () => 0);
