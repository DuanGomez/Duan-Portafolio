import { useState } from 'react';
import { DuanOS } from '@/features/os';
import { desktopVisibility, RoomExperience, useJourneyStore, useViewStore } from '@/features/room';
import { hasWebGL, useScrollProgress } from '@/shared';

/**
 * Composición de la app. En computador el scroll mueve la cámara por el cuarto; en
 * celular estás dentro del cuarto (360). En ambos, cuando la cámara llega al monitor,
 * se funde con el escritorio DuanOS. Sin 3D, el scroll manda directo.
 */
export const App = () => {
  const [webgl, setWebgl] = useState(hasWebGL);
  const scroll = useScrollProgress();
  const camera = useJourneyStore((s) => s.progress);
  const mode = useViewStore((s) => s.mode);
  const phase = useViewStore((s) => s.phase);
  const journey = webgl ? camera : scroll;
  const visibility = desktopVisibility(journey);
  // con el escritorio a pantalla completa y sin movimiento pendiente, el 3D deja de dibujar
  const settled = mode === 'look' ? phase === 'desktop' : scroll >= 0.995;
  const paused = visibility >= 1 && settled;

  return (
    <main>
      <RoomExperience
        progress={journey}
        desktopOpen={visibility > 0.95}
        paused={paused}
        webgl={webgl}
        onSceneError={() => {
          setWebgl(false);
        }}
      />
      <DuanOS
        visibility={visibility}
        onExit={() => {
          useViewStore.getState().exit();
        }}
      />
    </main>
  );
};
