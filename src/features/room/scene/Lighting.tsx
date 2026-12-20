import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { PointLight } from 'three';
import type { Quality } from '../model/quality';
import { useRoomStore } from '../model/roomStore';
import { LAMP_POSITION } from '../model/sceneLayout';

export const Lighting = ({ quality }: { quality: Quality }) => {
  const lampOn = useRoomStore((s) => s.lampOn);
  const screen = useRef<PointLight>(null);
  const map = quality.shadowMap;

  useFrame(({ clock }) => {
    if (screen.current) screen.current.intensity = 3 + Math.sin(clock.elapsedTime * 3) * 0.3;
  });

  return (
    <>
      <hemisphereLight args={['#8a7cc8', '#2a1a20', 2.2]} />
      <directionalLight
        position={[-8, 6, 2]}
        intensity={1.7}
        color="#9db4ff"
        castShadow={quality.shadows}
        shadow-mapSize={[map, map]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
      />
      <pointLight
        position={LAMP_POSITION}
        intensity={lampOn ? 9 : 0}
        distance={9}
        decay={1.6}
        color="#ffa64a"
        castShadow={quality.tier === 'high'}
        shadow-mapSize={[map, map]}
        shadow-bias={-0.002}
      />
      <pointLight ref={screen} position={[0.5, 1.2, -3.7]} intensity={3} distance={4} decay={2} color="#7fc8ff" />
    </>
  );
};
