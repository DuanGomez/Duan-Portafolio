import { Canvas } from '@react-three/fiber';
import { memo, useEffect, useState } from 'react';
import { NoToneMapping, PCFSoftShadowMap } from 'three';
import { useJourneyStore } from '../model/journeyStore';
import { initialTier, lowerTier, TIERS } from '../model/quality';
import { CameraRig } from './CameraRig';
import { Decor } from './Decor';
import { Lighting } from './Lighting';
import { AmbientTicker, Performance } from './Performance';
import { Shell } from './Shell';
import { Workstation } from './Workstation';

interface Props {
  readonly reduced: boolean;
  readonly mobile: boolean;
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

/**
 * Lienzo 3D del cuarto. Dibuja a demanda (solo cuando algo cambia), con calidad según
 * el equipo, y la baja sola si faltan cuadros.
 */
export const RoomScene = memo(({ reduced, mobile, paused }: Props) => {
  const [tier, setTier] = useState(() => initialTier(deviceHints(mobile)));
  const quality = TIERS[tier];
  const setStage = useJourneyStore((s) => s.setStage);

  useEffect(() => {
    setStage('build');
  }, [setStage]);

  return (
    <Canvas
      frameloop={paused ? 'never' : 'demand'}
      shadows={quality.shadows ? { type: PCFSoftShadowMap } : false}
      dpr={[1, quality.maxDpr]}
      gl={{
        antialias: tier !== 'low',
        toneMapping: NoToneMapping,
        powerPreference: tier === 'high' ? 'high-performance' : 'default',
      }}
      camera={{ fov: 40, near: 0.05, far: 60, position: [5.6, 4.6, 5.8] }}
      style={{ position: 'fixed', inset: 0, touchAction: 'pan-y' }}
      aria-label="Cuarto en 3D con escritorio y monitor"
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
      <CameraRig reduced={reduced} />
      <Lighting quality={quality} />
      <Shell />
      <Workstation />
      <Decor animate={!reduced} />
    </Canvas>
  );
});
RoomScene.displayName = 'RoomScene';
