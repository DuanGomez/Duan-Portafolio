import { RepeatWrapping } from 'three';
import { Block } from './primitives';
import { drawWood, useCanvasTexture } from './textures';

/** Piso, paredes, zócalos y tapete. */
export const Shell = () => {
  const wood = useCanvasTexture(drawWood, 512, 512, {
    setup: (t) => {
      t.wrapS = t.wrapT = RepeatWrapping;
      t.repeat.set(2, 2);
    },
  });
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial map={wood} roughness={0.7} />
      </mesh>
      <Block size={[10, 4.2, 0.2]} position={[0, 2.1, -5.1]} color="#4a3f78" roughness={0.95} shadow={false} />
      <Block size={[0.2, 4.2, 10]} position={[-5.1, 2.1, 0]} color="#4a3f78" roughness={0.95} shadow={false} />
      <Block size={[10, 0.12, 0.06]} position={[0, 0.06, -4.97]} color="#e9e0f5" shadow={false} />
      <Block size={[0.06, 0.12, 10]} position={[-4.97, 0.06, 0]} color="#e9e0f5" shadow={false} />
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
