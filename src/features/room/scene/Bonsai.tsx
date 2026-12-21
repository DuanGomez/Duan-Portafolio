import { forwardRef } from 'react';
import type { Group } from 'three';
import { Block } from './primitives';

type Vec3 = [number, number, number];

const BARK = '#6b4a3a';
const LEAF = ['#4f9a5a', '#3f8a4f', '#5fae66'] as const;

/** Tramos del tronco: [posición, rotación, largo, radio abajo, radio arriba]. */
const TRUNK: [Vec3, Vec3, number, number, number][] = [
  [[0.02, 0.13, 0], [0, 0, -0.35], 0.28, 0.055, 0.06],
  [[0.03, 0.36, 0.01], [0.1, 0, 0.45], 0.26, 0.042, 0.055],
  [[-0.06, 0.55, 0.02], [0, 0, -0.2], 0.2, 0.03, 0.042],
  [[0.12, 0.42, 0], [0, 0, -1.15], 0.24, 0.018, 0.03],
  [[-0.16, 0.38, -0.02], [0.2, 0, 1.2], 0.2, 0.016, 0.026],
];

/** Copas de hojas: [posición, escala, tono]. */
const PADS: [Vec3, Vec3, number][] = [
  [[-0.05, 0.7, 0.02], [0.2, 0.11, 0.18], 0],
  [[0.24, 0.5, 0.02], [0.18, 0.09, 0.16], 1],
  [[-0.28, 0.44, -0.04], [0.16, 0.08, 0.15], 2],
  [[0.08, 0.62, -0.1], [0.13, 0.08, 0.12], 2],
  [[-0.15, 0.6, 0.12], [0.12, 0.07, 0.11], 1],
];

/**
 * Bonsái en maceta baja, sobre una mesita. El grupo que se devuelve por ref es el
 * árbol, para que el clic lo haga girar como antes hacía la planta.
 */
export const Bonsai = forwardRef<Group, { position: Vec3 }>(({ position }, tree) => (
  <group position={position}>
    {/* mesita */}
    <Block size={[0.62, 0.05, 0.46]} position={[0, 0.5, 0]} color="#d9b38c" roughness={0.6} />
    {([-0.26, 0.26] as const).map((x) =>
      ([-0.18, 0.18] as const).map((z) => (
        <Block key={`${x}${z}`} size={[0.05, 0.48, 0.05]} position={[x, 0.24, z]} color={BARK} />
      )),
    )}

    {/* maceta y tierra */}
    <Block size={[0.5, 0.12, 0.34]} position={[0, 0.585, 0]} color="#2f5d7c" roughness={0.35} />
    <Block size={[0.46, 0.01, 0.3]} position={[0, 0.646, 0]} color="#2a1e18" roughness={1} shadow={false} />

    <group ref={tree} position={[0, 0.65, 0]}>
      {TRUNK.map(([p, r, len, r0, r1], i) => (
        <mesh key={i} position={p} rotation={r} castShadow>
          <cylinderGeometry args={[r0, r1, len, 8]} />
          <meshStandardMaterial color={BARK} roughness={0.85} />
        </mesh>
      ))}
      {PADS.map(([p, s, tone], i) => (
        <mesh key={i} position={p} scale={s} castShadow>
          <icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color={LEAF[tone] ?? LEAF[0]} roughness={0.8} flatShading />
        </mesh>
      ))}
    </group>
  </group>
));
Bonsai.displayName = 'Bonsai';
