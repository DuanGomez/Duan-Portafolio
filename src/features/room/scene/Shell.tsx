import { RepeatWrapping } from 'three';
import { Block } from './primitives';
import { drawWood, useCanvasTexture } from './textures';

// El cuarto mide 10 × 10, pero el piso y las paredes siguen más allá para que en
// ninguna pantalla se vea el fondo vacío por los lados o por encima de las paredes.
const FLOOR = 40;
const WALL_H = 9;
const WALL_LEN = 26;
const C = WALL_LEN / 2 - 5;

/** Piso, paredes, zócalos y tapete. */
export const Shell = () => {
  const wood = useCanvasTexture(drawWood, 512, 512, {
    setup: (t) => {
      t.wrapS = t.wrapT = RepeatWrapping;
      t.repeat.set(FLOOR / 5, FLOOR / 5);
    },
  });
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[FLOOR / 2 - 5, 0, FLOOR / 2 - 5]} receiveShadow>
        <planeGeometry args={[FLOOR, FLOOR]} />
        <meshStandardMaterial map={wood} roughness={0.7} />
      </mesh>
      <Block
        size={[WALL_LEN, WALL_H, 0.2]}
        position={[C, WALL_H / 2, -5.1]}
        color="#4a3f78"
        roughness={0.95}
        shadow={false}
      />
      <Block
        size={[0.2, WALL_H, WALL_LEN]}
        position={[-5.1, WALL_H / 2, C]}
        color="#4a3f78"
        roughness={0.95}
        shadow={false}
      />
      <Block size={[WALL_LEN, 0.12, 0.06]} position={[C, 0.06, -4.97]} color="#e9e0f5" shadow={false} />
      <Block size={[0.06, 0.12, WALL_LEN]} position={[-4.97, 0.06, C]} color="#e9e0f5" shadow={false} />
      <mesh rotation-x={-Math.PI / 2} position={[0.6, 0.012, -2.2]} receiveShadow>
        <circleGeometry args={[1.6, 48]} />
        <meshStandardMaterial color="#e8467a" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0.6, 0.014, -2.2]}>
        <ringGeometry args={[1.25, 1.38, 48]} />
        <meshStandardMaterial color="#ffb45e" roughness={1} />
      </mesh>
    </group>
  );
};
