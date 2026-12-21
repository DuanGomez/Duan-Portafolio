import { DoubleSide } from 'three';
import { Block } from './primitives';

const WOOD = '#d9b38c';
const DARK = '#1b1830';
const BOOKS = ['#e8467a', '#ffb45e', '#5b3fa8', '#2ec4b6', '#f4efe6', '#3a86ff'] as const;

/** Libros de una repisa del estante: alturas fijas para que no cambien en cada render. */
const shelfBooks = (row: number) =>
  Array.from({ length: 7 }, (_, i) => ({
    h: 0.2 + ((i * 7 + row * 5) % 6) / 40,
    color: BOOKS[(i + row * 2) % BOOKS.length] ?? '#fff',
  }));

/**
 * Llena las esquinas que se veían vacías: un estante alto junto al escritorio y,
 * bajo la ventana, un puff con una lámpara de pie. Todo cabe dentro del cuarto
 * cerrado del modo 360 (x < 3.2, z < 2.6).
 */
export const Corners = () => (
  <group>
    {/* estante junto al escritorio */}
    <group position={[2.75, 0, -4.72]}>
      <Block size={[0.04, 2.2, 0.4]} position={[-0.42, 1.1, 0]} color={WOOD} roughness={0.6} />
      <Block size={[0.04, 2.2, 0.4]} position={[0.42, 1.1, 0]} color={WOOD} roughness={0.6} />
      <Block size={[0.88, 2.2, 0.02]} position={[0, 1.1, -0.19]} color="#c9a07a" roughness={0.7} shadow={false} />
      {[0.04, 0.6, 1.15, 1.7, 2.18].map((y) => (
        <Block key={y} size={[0.84, 0.04, 0.38]} position={[0, y, 0]} color={WOOD} roughness={0.6} />
      ))}
      {[0.6, 1.15].map((y, row) => {
        let x = -0.36;
        return shelfBooks(row).map((b, i) => {
          const bx = x;
          x += 0.075;
          return (
            <Block
              key={`${y}${i}`}
              size={[0.065, b.h, 0.26]}
              position={[bx, y + 0.02 + b.h / 2, 0.02]}
              color={b.color}
            />
          );
        });
      })}
      {/* cajas y una planta colgante arriba */}
      <Block size={[0.34, 0.26, 0.3]} position={[-0.2, 0.19, 0.02]} color="#5b3fa8" roughness={0.9} />
      <Block size={[0.3, 0.22, 0.3]} position={[0.2, 0.17, 0.02]} color="#2ec4b6" roughness={0.9} />
      <mesh position={[0.18, 1.84, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.07, 0.16, 16]} />
        <meshStandardMaterial color="#f4efe6" roughness={0.6} />
      </mesh>
      {[-0.06, 0.05, 0.12].map((dz, i) => (
        <mesh key={i} position={[0.14 + i * 0.05, 1.74 - i * 0.07, dz + 0.1]} scale={[0.09, 0.14, 0.06]}>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#3f9a5a" roughness={0.8} flatShading />
        </mesh>
      ))}
      <Block size={[0.3, 0.2, 0.22]} position={[-0.22, 2.3, 0]} color="#ffb45e" roughness={0.8} />
    </group>

    {/* puff bajo la ventana */}
    <mesh position={[-4.1, 0.24, 0.55]} scale={[0.55, 0.32, 0.55]} castShadow receiveShadow>
      <sphereGeometry args={[1, 24, 16]} />
      <meshStandardMaterial color="#ffb45e" roughness={1} />
    </mesh>

    {/* lámpara de pie */}
    <group position={[-4.55, 0, 1.45]}>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.2, 0.22, 0.04, 24]} />
        <meshStandardMaterial color={DARK} roughness={0.5} />
      </mesh>
      <Block size={[0.035, 1.7, 0.035]} position={[0, 0.87, 0]} color={DARK} />
      <mesh position={[0, 1.82, 0]}>
        <cylinderGeometry args={[0.16, 0.24, 0.3, 24, 1, true]} />
        <meshBasicMaterial color="#ffcf8a" side={DoubleSide} />
      </mesh>
      <pointLight position={[0, 1.6, 0.1]} intensity={2.6} distance={4.5} decay={1.6} color="#ffb45e" />
    </group>
  </group>
);
