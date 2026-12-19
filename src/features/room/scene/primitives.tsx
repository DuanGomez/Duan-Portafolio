import type { ThreeEvent } from '@react-three/fiber';
import type { ReactNode } from 'react';
import type { Texture } from 'three';
import { useRoomStore } from '../model/roomStore';

type V3 = [number, number, number];

interface BlockProps {
  readonly size: V3;
  readonly position: V3;
  readonly color: string;
  readonly roughness?: number;
  readonly metalness?: number;
  readonly map?: Texture;
  readonly shadow?: boolean;
}

/** Caja con material estándar: la pieza básica del cuarto. */
export const Block = ({ size, position, color, roughness = 0.8, metalness = 0, map, shadow = true }: BlockProps) => (
  <mesh position={position} castShadow={shadow} receiveShadow>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} {...(map ? { map } : {})} />
  </mesh>
);

interface InteractiveProps {
  readonly tip: string;
  readonly onActivate: () => void;
  readonly children: ReactNode;
}

/** Objeto tocable: muestra su nombre al pasar el mouse y ejecuta una acción al tocarlo. */
export const Interactive = ({ tip, onActivate, children }: InteractiveProps) => {
  const setTip = useRoomStore((s) => s.setTip);
  return (
    <group
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setTip(tip);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setTip(null);
        document.body.style.cursor = '';
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onActivate();
      }}
    >
      {children}
    </group>
  );
};
