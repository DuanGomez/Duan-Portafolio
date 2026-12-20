import { useSyncExternalStore } from 'react';

export const useMediaQuery = (query: string): boolean =>
  useSyncExternalStore(
    (cb) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', cb);
      return () => {
        mql.removeEventListener('change', cb);
      };
    },
    () => window.matchMedia(query).matches,
    () => false,
  );

export const useIsMobile = (): boolean => useMediaQuery('(max-width: 700px)');
export const useReducedMotion = (): boolean => useMediaQuery('(prefers-reduced-motion: reduce)');
export const useCoarsePointer = (): boolean => useMediaQuery('(pointer: coarse)');
/** Celulares y tabletas: pantalla táctil sin mouse y hasta 1024 px de ancho. */
export const useTouchDevice = (): boolean => useMediaQuery('(pointer: coarse) and (max-width: 1024px)');
