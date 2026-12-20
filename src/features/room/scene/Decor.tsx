import { useFrame, useThree } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group, Mesh } from 'three';
import { projects, type Project } from '@/content';
import { projectAppId, useWindowStore } from '@/features/os';
import { scrollToEnd } from '@/shared';
import { useRoomStore } from '../model/roomStore';
import { Block, Interactive } from './primitives';
import { drawDcodea, drawNight, drawPoster, useCanvasTexture } from './textures';

const BOOKS = ['#e8467a', '#ffb45e', '#5b3fa8', '#2ec4b6', '#f4efe6', '#3a86ff', '#ff5c3a'];

/** Abre la ventana del proyecto cuando la cámara ya llegó al escritorio. */
const openProject = (p: Project) => {
  scrollToEnd();
  window.setTimeout(() => {
    useWindowStore.getState().open(projectAppId(p.id as Parameters<typeof projectAppId>[0]));
  }, 900);
};

const Poster = ({ project, position }: { project: Project; position: [number, number, number] }) => {
  const tex = useCanvasTexture(drawPoster(project), 300, 420, { imageUrls: [project.logo] });
  return (
    <Interactive
      tip={`${project.name} · abrir`}
      onActivate={() => {
        openProject(project);
      }}
    >
      <mesh position={position}>
        <planeGeometry args={[0.75, 1.05]} />
        <meshStandardMaterial map={tex} roughness={0.6} />
      </mesh>
      <Block
        size={[0.8, 1.1, 0.02]}
        position={[position[0], position[1], position[2] - 0.015]}
        color="#1b1830"
        shadow={false}
      />
    </Interactive>
  );
};

/** Planta, repisa con libros y cubo Dcodea, pósters de proyectos y ventana a la ciudad. */
export const Decor = ({ animate }: { animate: boolean }) => {
  const night = useCanvasTexture(drawNight, 640, 420);
  const dTex = useCanvasTexture(drawDcodea, 256, 256);
  const plant = useRef<Group>(null);
  const cube = useRef<Mesh>(null);
  const { showFlash, spinPlant } = useRoomStore.getState();
  const invalidate = useThree((s) => s.invalidate);

  useFrame(({ clock }, dt) => {
    if (!animate) return;
    if (useRoomStore.getState().plantSpin > 0) invalidate();
    const t = clock.elapsedTime;
    if (cube.current) {
      cube.current.rotation.y = 0.4 + Math.sin(t * 0.8) * 0.25;
      cube.current.position.y = 2.4 + Math.sin(t * 1.6) * 0.025;
    }
    const spin = useRoomStore.getState().plantSpin;
    if (plant.current && spin > 0) {
      plant.current.rotation.y += dt * 6 * spin;
      useRoomStore.setState({ plantSpin: Math.max(0, spin - dt * 0.6) });
      invalidate();
    }
  });

  const frame = '#e9e0f5';
  return (
    <group>
      {/* planta */}
      <Interactive tip="La planta" onActivate={spinPlant}>
        <mesh position={[-3.6, 0.19, -4.2]} castShadow>
          <cylinderGeometry args={[0.22, 0.17, 0.38, 24]} />
          <meshStandardMaterial color="#f4efe6" roughness={0.6} />
        </mesh>
        <group ref={plant} position={[-3.6, 0.38, -4.2]}>
          {Array.from({ length: 9 }, (_, i) => {
            const a = (i / 9) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * 0.08, 0.4, Math.sin(a) * 0.08]}
                rotation={[Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]}
                castShadow
              >
                <coneGeometry args={[0.09, 0.8 + (i % 3) * 0.2, 5]} />
                <meshStandardMaterial color="#3f9a5a" roughness={0.7} flatShading />
              </mesh>
            );
          })}
        </group>
      </Interactive>

      {/* repisa */}
      <Block size={[2.2, 0.05, 0.32]} position={[-3.2, 2.2, -4.82]} color="#d9b38c" roughness={0.6} />
      {Array.from({ length: 9 }, (_, i) => {
        const h = 0.3 + ((i * 37) % 11) / 50;
        return (
          <Block
            key={i}
            size={[0.07, h, 0.24]}
            position={[-4.1 + i * 0.085, 2.225 + h / 2, -4.82]}
            color={BOOKS[i % BOOKS.length] ?? '#fff'}
          />
        );
      })}
      <Interactive
        tip="Dcodea"
        onActivate={() => {
          showFlash({
            title: 'Dcodea, mi estudio.',
            text: 'Código y diseño: web, software a medida y merch para developers.',
          });
        }}
      >
        <mesh ref={cube} position={[-2.6, 2.38, -4.8]} rotation-y={0.4} castShadow>
          <boxGeometry args={[0.3, 0.3, 0.3]} />
          <meshStandardMaterial map={dTex} roughness={0.4} />
        </mesh>
      </Interactive>

      {/* pósters: los tres proyectos más fuertes */}
      <Poster project={projects[0]} position={[-2.7, 2.65, -4.99]} />
      <Poster project={projects[1]} position={[-1.6, 2.9, -4.99]} />
      <Poster project={projects[3]} position={[2.0, 2.6, -4.99]} />

      {/* ventana */}
      <Interactive
        tip="Medellín de noche"
        onActivate={() => {
          showFlash({
            title: 'Medellín de noche.',
            text: 'Desde esta ventana construyo todo lo que ves adentro del monitor.',
          });
        }}
      >
        <mesh rotation-y={Math.PI / 2} position={[-4.98, 2.0, -1.6]}>
          <planeGeometry args={[2.4, 1.6]} />
          <meshBasicMaterial map={night} toneMapped={false} />
        </mesh>
      </Interactive>
      <Block size={[0.08, 0.08, 2.55]} position={[-4.95, 2.82, -1.6]} color={frame} shadow={false} />
      <Block size={[0.08, 0.08, 2.55]} position={[-4.95, 1.18, -1.6]} color={frame} shadow={false} />
      <Block size={[0.08, 1.7, 0.08]} position={[-4.95, 2.0, -0.32]} color={frame} shadow={false} />
      <Block size={[0.08, 1.7, 0.08]} position={[-4.95, 2.0, -2.88]} color={frame} shadow={false} />
      <Block size={[0.06, 1.6, 0.05]} position={[-4.95, 2.0, -1.6]} color={frame} shadow={false} />
      <Block size={[0.3, 0.06, 2.6]} position={[-4.85, 1.15, -1.6]} color={frame} />
    </group>
  );
};
