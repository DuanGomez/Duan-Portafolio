import { useState } from 'react';
import { DuanOS } from '@/features/os';
import { desktopVisibility, RoomExperience, useJourneyStore } from '@/features/room';
import { hasWebGL, useScrollProgress } from '@/shared';

/**
 * Composición de la app: el scroll mueve la cámara por el cuarto y, cuando la cámara
 * llega al monitor, funde al escritorio DuanOS. Sin 3D, el scroll manda directo.
 */
export const App = () => {
  const [webgl, setWebgl] = useState(hasWebGL);
  const scroll = useScrollProgress();
  const camera = useJourneyStore((s) => s.progress);
  const journey = webgl ? camera : scroll;
  const visibility = desktopVisibility(journey);
  // con el escritorio a pantalla completa y sin scroll pendiente, el 3D deja de dibujar
  const paused = visibility >= 1 && scroll >= 0.995;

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
      <DuanOS visibility={visibility} />
    </main>
  );
};
