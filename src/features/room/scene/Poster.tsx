import type { Project } from '@/content';
import { openProject } from '../model/actions';
import { Block, Interactive } from './primitives';
import { drawPoster, useCanvasTexture } from './textures';

interface Props {
  readonly project: Project;
  readonly position: [number, number, number];
  readonly rotationY?: number;
  readonly scale?: number;
}

/** Póster de un proyecto con su logo real. Tocarlo abre su ventana en DuanOS. */
export const Poster = ({ project, position, rotationY = 0, scale = 1 }: Props) => {
  const tex = useCanvasTexture(drawPoster(project), 300, 420, { imageUrls: [project.logo] });
  return (
    <group position={position} rotation-y={rotationY} scale={scale}>
      <Interactive
        tip={`${project.name} · abrir`}
        onActivate={() => {
          openProject(project);
        }}
      >
        <mesh position={[0, 0, 0.012]}>
          <planeGeometry args={[0.75, 1.05]} />
          <meshStandardMaterial map={tex} roughness={0.6} />
        </mesh>
        <Block size={[0.8, 1.1, 0.02]} position={[0, 0, 0]} color="#1b1830" shadow={false} />
      </Interactive>
    </group>
  );
};
