import { DoubleSide } from 'three';
import { projects } from '@/content';
import { useRoomStore } from '../model/roomStore';
import { useViewStore } from '../model/viewStore';
import { LAMP_POSITION, SCREEN } from '../model/sceneLayout';
import { Block, Interactive } from './primitives';
import { drawKeyboard, drawScreen, useCanvasTexture } from './textures';

const logoUrls = projects.map((p) => p.logo);
const drawDesktop = drawScreen(projects);

/** Escritorio, monitor, teclado, taza, lámpara y silla. */
export const Workstation = () => {
  const screen = useCanvasTexture(drawDesktop, 1024, 576, { imageUrls: logoUrls });
  const keys = useCanvasTexture(drawKeyboard, 256, 96);
  const { toggleLamp, showFlash } = useRoomStore.getState();
  const lampOn = useRoomStore((s) => s.lampOn);
  const wood = '#d9b38c';
  const metal = '#1e1a30';

  return (
    <group>
      {/* mesa */}
      <Block size={[2.8, 0.07, 1.1]} position={[0.3, 0.76, -4.35]} color={wood} roughness={0.6} />
      {(
        [
          [-1, -3.9],
          [1.6, -3.9],
          [-1, -4.8],
          [1.6, -4.8],
        ] as const
      ).map(([x, z]) => (
        <Block
          key={`${x}${z}`}
          size={[0.06, 0.74, 0.06]}
          position={[x, 0.37, z]}
          color={metal}
          roughness={0.4}
          metalness={0.5}
        />
      ))}

      {/* monitor */}
      <Interactive
        tip="Entrar al monitor"
        onActivate={() => {
          useViewStore.getState().enter();
        }}
      >
        <Block size={[0.12, 0.3, 0.1]} position={[0.5, 0.95, -4.6]} color={metal} />
        <Block size={[0.5, 0.03, 0.3]} position={[0.5, 0.8, -4.6]} color={metal} />
        <Block size={[1.36, 0.8, 0.06]} position={[0.5, 1.4, -4.55]} color="#14121f" roughness={0.3} metalness={0.4} />
        <mesh position={[...SCREEN.center]}>
          <planeGeometry args={[SCREEN.width, SCREEN.height]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
      </Interactive>

      {/* teclado y mouse */}
      <Block size={[0.9, 0.03, 0.3]} position={[0.35, 0.8, -4.0]} color="#2a2640" />
      <mesh rotation-x={-Math.PI / 2} position={[0.35, 0.817, -4.0]}>
        <planeGeometry args={[0.86, 0.27]} />
        <meshStandardMaterial map={keys} />
      </mesh>
      <Block size={[0.1, 0.035, 0.16]} position={[1.05, 0.8, -4.0]} color="#eeeeee" />

      {/* taza */}
      <Interactive
        tip="Tinto"
        onActivate={() => {
          showFlash({ title: 'Tinto número 3 del día.', text: 'El código sale mejor así.' });
        }}
      >
        <mesh position={[-0.55, 0.87, -4.05]} castShadow>
          <cylinderGeometry args={[0.065, 0.055, 0.14, 24]} />
          <meshStandardMaterial color="#ffb45e" roughness={0.4} />
        </mesh>
        <mesh position={[-0.485, 0.87, -4.05]} rotation-z={-Math.PI / 2}>
          <torusGeometry args={[0.04, 0.012, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#ffb45e" />
        </mesh>
      </Interactive>

      {/* lámpara */}
      <Interactive tip={lampOn ? 'Lámpara · apagar' : 'Lámpara · prender'} onActivate={toggleLamp}>
        <mesh position={[-1.1, 0.8, -4.55]}>
          <cylinderGeometry args={[0.13, 0.15, 0.04, 24]} />
          <meshStandardMaterial color="#1b1830" roughness={0.3} metalness={0.6} />
        </mesh>
        <mesh position={[-1.2, 1.2, -4.38]} rotation-x={0.45}>
          <cylinderGeometry args={[0.018, 0.018, 0.9, 8]} />
          <meshStandardMaterial color="#1b1830" roughness={0.3} metalness={0.6} />
        </mesh>
        <mesh position={[-1.33, 1.68, -4.12]} rotation-x={-0.5} castShadow>
          <coneGeometry args={[0.17, 0.24, 28, 1, true]} />
          <meshStandardMaterial color="#e8467a" side={DoubleSide} roughness={0.5} />
        </mesh>
        <mesh position={[LAMP_POSITION[0], LAMP_POSITION[1], LAMP_POSITION[2] - 0.03]}>
          <sphereGeometry args={[0.06, 16, 12]} />
          <meshBasicMaterial color={lampOn ? '#fff0c8' : '#444444'} />
        </mesh>
      </Interactive>

      {/* silla */}
      <Block size={[0.6, 0.08, 0.6]} position={[-0.25, 0.5, -3.15]} color="#e8467a" roughness={0.9} />
      <Block size={[0.6, 0.7, 0.08]} position={[-0.25, 0.9, -2.85]} color="#e8467a" roughness={0.9} />
      <Block size={[0.05, 0.45, 0.05]} position={[-0.25, 0.25, -3.15]} color="#1b1830" roughness={0.5} />
      <mesh position={[-0.25, 0.04, -3.15]}>
        <cylinderGeometry args={[0.3, 0.3, 0.03, 5]} />
        <meshStandardMaterial color="#1b1830" roughness={0.5} />
      </mesh>
    </group>
  );
};
