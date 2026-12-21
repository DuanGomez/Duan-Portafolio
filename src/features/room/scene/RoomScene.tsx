import { Canvas, events as domEvents, type RootState } from '@react-three/fiber';
import { memo, useEffect, useState } from 'react';
import { NoToneMapping, PCFSoftShadowMap } from 'three';
import { useJourneyStore } from '../model/journeyStore';
import { barrel } from '../model/lookMath';
import { initialTier, lowerTier, TIERS } from '../model/quality';
import { lens, type ViewMode } from '../model/viewStore';
import { CameraRig } from './CameraRig';
import { ClosedRoom } from './ClosedRoom';
import { Decor } from './Decor';
import { Fisheye } from './Fisheye';
import { Lighting } from './Lighting';
import { LookRig } from './LookRig';
import { AmbientTicker, Performance } from './Performance';
import { Shell } from './Shell';
import { Corners } from './Corners';
import { Workstation } from './Workstation';

interface Props {
  readonly reduced: boolean;
  readonly mobile: boolean;
  readonly mode: ViewMode;
  /** Con el escritorio a pantalla completa el cuarto no se ve: se deja de dibujar. */
  readonly paused: boolean;
}

interface NavigatorHints {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

const deviceHints = (mobile: boolean) => {
  const nav = navigator as Navigator & NavigatorHints;
  return { mobile, cores: nav.hardwareConcurrency, memoryGb: nav.deviceMemory, saveData: nav.connection?.saveData };
};

/** Los toques pasan por la misma lente que la imagen: tocas lo que ves. */
const lensEvents = (store: Parameters<typeof domEvents>[0]) => ({
  ...domEvents(store),
  compute: (event: { offsetX: number; offsetY: number }, state: RootState) => {
    const x = (event.offsetX / state.size.width) * 2 - 1;
    const y = -(event.offsetY / state.size.height) * 2 + 1;
    const [sx, sy] = barrel(x, y, state.size.width / Math.max(1, state.size.height), lens.k);
    state.pointer.set(sx, sy);
    state.raycaster.setFromCamera(state.pointer, state.camera);
  },
});

/**
 * Lienzo 3D del cuarto. Dibuja a demanda (solo cuando algo cambia), con calidad según
 * el equipo, y la baja sola si faltan cuadros. En celular es un cuarto cerrado que se
 * mira en 360 a través de una lente ojo de pez.
 */
export const RoomScene = memo(({ reduced, mobile, mode, paused }: Props) => {
  const [tier, setTier] = useState(() => initialTier(deviceHints(mobile)));
  const base = TIERS[tier];
  // el modo 360 ya hace una pasada extra (la lente): sin sombras para ir fluido en celular
  const quality = mode === 'look' ? { ...base, shadows: false } : base;
  const setStage = useJourneyStore((s) => s.setStage);
  const look = mode === 'look';

  useEffect(() => {
    setStage('build');
  }, [setStage]);

  return (
    <Canvas
      frameloop={paused ? 'never' : 'demand'}
      shadows={quality.shadows ? { type: PCFSoftShadowMap } : false}
      dpr={[1, quality.maxDpr]}
      gl={{
        antialias: tier !== 'low' && !look,
        toneMapping: NoToneMapping,
        powerPreference: tier === 'high' ? 'high-performance' : 'default',
      }}
      camera={{ fov: 40, near: 0.05, far: 60, position: [5.6, 4.6, 5.8] }}
      style={{ position: 'fixed', inset: 0, touchAction: look ? 'none' : 'pan-y' }}
      events={lensEvents}
      aria-label={look ? 'Cuarto en 360: arrastra para mirar alrededor' : 'Cuarto en 3D con escritorio y monitor'}
      role="img"
    >
      <color attach="background" args={['#141127']} />
      <Performance
        quality={quality}
        onDecline={() => {
          setTier((t) => lowerTier(t));
        }}
      />
      <AmbientTicker fps={quality.ambientFps} enabled={!reduced && !paused} />
      {look ? (
        <>
          <LookRig reduced={reduced} />
          <Fisheye samples={tier === 'low' ? 0 : 4} />
          <ClosedRoom />
        </>
      ) : (
        <CameraRig reduced={reduced} />
      )}
      <Lighting quality={quality} />
      <Shell />
      <Corners />
      <Workstation />
      <Decor animate={!reduced} />
    </Canvas>
  );
});
RoomScene.displayName = 'RoomScene';
