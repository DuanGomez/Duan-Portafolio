import { DoubleSide } from 'three';
import { projects } from '@/content';
import { useRoomStore } from '../model/roomStore';
import { ROOM } from '../model/sceneLayout';
import { Poster } from './Poster';
import { Block, Interactive } from './primitives';

const WALL = '#4a3f78';
const TRIM = '#e9e0f5';
const midX = (ROOM.left + ROOM.right) / 2;
const midZ = (ROOM.back + ROOM.front) / 2;
const width = ROOM.right - ROOM.left;
const depth = ROOM.front - ROOM.back;

/**
 * Lo que solo existe en el modo 360: las paredes que faltan, el techo y el lado del
 * cuarto que no se ve desde la maqueta (cama, mesa de noche, clóset, puerta, más pósters).
 */
export const ClosedRoom = () => {
  const { showFlash } = useRoomStore.getState();
  const say = (title: string, text: string) => () => {
    showFlash({ title, text });
  };

  return (
    <group>
      {/* paredes y techo */}
      <Block
        size={[0.2, ROOM.height, depth]}
        position={[ROOM.right + 0.1, ROOM.height / 2, midZ]}
        color={WALL}
        roughness={0.95}
        shadow={false}
      />
      <Block
        size={[width, ROOM.height, 0.2]}
        position={[midX, ROOM.height / 2, ROOM.front + 0.1]}
        color={WALL}
        roughness={0.95}
        shadow={false}
      />
      <mesh position={[midX, ROOM.height, midZ]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#3a3164" roughness={1} side={DoubleSide} />
      </mesh>
      <Block size={[0.06, 0.12, depth]} position={[ROOM.right - 0.03, 0.06, midZ]} color={TRIM} shadow={false} />
      <Block size={[width, 0.12, 0.06]} position={[midX, 0.06, ROOM.front - 0.03]} color={TRIM} shadow={false} />

      {/* lámpara de techo */}
      <mesh position={[-0.6, ROOM.height - 0.04, -1.2]}>
        <cylinderGeometry args={[0.32, 0.32, 0.06, 32]} />
        <meshBasicMaterial color="#fff1d6" />
      </mesh>
      <pointLight position={[-0.6, ROOM.height - 0.4, -1.2]} intensity={6} distance={9} decay={1.4} color="#ffd9a8" />

      {/* cama */}
      <Interactive
        tip="Mi cama"
        onActivate={say('Aquí también se programa.', 'A veces la mejor idea llega a las 2 a. m.')}
      >
        <Block size={[1.5, 0.32, 2.2]} position={[ROOM.right - 0.78, 0.26, 0.35]} color="#d9b38c" roughness={0.6} />
        <Block size={[1.44, 0.2, 2.12]} position={[ROOM.right - 0.78, 0.52, 0.35]} color="#f4efe6" roughness={0.9} />
        <Block size={[1.46, 0.08, 1.4]} position={[ROOM.right - 0.78, 0.66, 0.75]} color="#5b3fa8" roughness={1} />
        <Block size={[0.6, 0.14, 0.38]} position={[ROOM.right - 1.1, 0.7, -0.5]} color="#ffffff" roughness={1} />
        <Block size={[0.6, 0.14, 0.38]} position={[ROOM.right - 0.42, 0.7, -0.5]} color="#ffb45e" roughness={1} />
        <Block size={[1.5, 0.9, 0.08]} position={[ROOM.right - 0.78, 0.6, -0.8]} color="#d9b38c" roughness={0.6} />
      </Interactive>

      {/* mesa de noche con lamparita */}
      <Block size={[0.5, 0.5, 0.45]} position={[ROOM.right - 0.3, 0.25, -1.3]} color="#1b1830" roughness={0.5} />
      <mesh position={[ROOM.right - 0.3, 0.66, -1.3]}>
        <sphereGeometry args={[0.13, 20, 14]} />
        <meshBasicMaterial color="#ffcf8a" />
      </mesh>
      <pointLight
        position={[ROOM.right - 0.35, 0.8, -1.2]}
        intensity={2.4}
        distance={3.5}
        decay={1.6}
        color="#ffb45e"
      />

      {/* pósters de más proyectos sobre la cama */}
      {([2, 4, 5] as const).map((pi, i) => (
        <Poster
          key={pi}
          project={projects[pi]}
          position={[ROOM.right - 0.01, 2.45, -0.5 + i * 0.95]}
          rotationY={-Math.PI / 2}
          scale={0.82}
        />
      ))}

      {/* clóset */}
      <Interactive tip="Clóset" onActivate={say('El clóset de Dcodea.', 'Aquí se guarda la merch para developers.')}>
        <Block size={[2.2, 2.5, 0.6]} position={[-3.3, 1.25, ROOM.front - 0.32]} color="#e9e0f5" roughness={0.7} />
        <Block size={[0.02, 2.4, 0.02]} position={[-3.3, 1.25, ROOM.front - 0.63]} color="#b7a9d6" shadow={false} />
        <Block size={[0.04, 0.3, 0.04]} position={[-3.42, 1.25, ROOM.front - 0.64]} color="#1b1830" shadow={false} />
        <Block size={[0.04, 0.3, 0.04]} position={[-3.18, 1.25, ROOM.front - 0.64]} color="#1b1830" shadow={false} />
      </Interactive>

      {/* puerta */}
      <Interactive tip="La puerta" onActivate={say('Por aquí se sale…', 'pero mejor quédate y entra al monitor.')}>
        <Block size={[1.0, 2.15, 0.06]} position={[1.6, 1.075, ROOM.front - 0.03]} color="#d9b38c" roughness={0.6} />
        <Block size={[1.14, 0.08, 0.08]} position={[1.6, 2.19, ROOM.front - 0.04]} color={TRIM} shadow={false} />
        <mesh position={[1.22, 1.05, ROOM.front - 0.09]}>
          <sphereGeometry args={[0.04, 12, 10]} />
          <meshStandardMaterial color="#ffb45e" metalness={0.6} roughness={0.3} />
        </mesh>
      </Interactive>

      {/* guitarra apoyada en la pared */}
      <group position={[-0.6, 0, ROOM.front - 0.35]} rotation={[0.18, 0.3, 0]}>
        <mesh position={[0, 0.36, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.1, 28]} />
          <meshStandardMaterial color="#e8467a" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.66, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.1, 28]} />
          <meshStandardMaterial color="#e8467a" roughness={0.5} />
        </mesh>
        <Block size={[0.06, 0.75, 0.04]} position={[0, 1.15, 0.03]} color="#1b1830" />
      </group>
    </group>
  );
};
