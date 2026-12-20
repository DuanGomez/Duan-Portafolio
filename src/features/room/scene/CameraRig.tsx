import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Vector3, type PerspectiveCamera } from 'three';
import { damp, readScrollProgress } from '@/shared';
import { buildCurves, layoutFor, PATHS, sampleCamera } from '../model/cameraPath';
import { useJourneyStore } from '../model/journeyStore';
import { motion } from '../model/motion';

/**
 * Mueve la cámara según el scroll. El loop es "a demanda": solo pide cuadros nuevos
 * mientras la cámara no ha alcanzado el scroll o el mouse se movió.
 */
export const CameraRig = ({ reduced }: { reduced: boolean }) => {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const layout = layoutFor(size.width, size.height);
  const curves = useMemo(
    () => buildCurves(layout, size.width / Math.max(1, size.height)),
    [layout, size.width, size.height],
  );
  const eased = useRef(readScrollProgress());
  const pointer = useRef({ x: 0, y: 0 });
  const shown = useRef({ x: 0, y: 0 });
  const pos = useMemo(() => new Vector3(), []);
  const target = useMemo(() => new Vector3(), []);
  const setProgress = useJourneyStore((s) => s.setProgress);

  useEffect(() => {
    camera.fov = PATHS[layout].fov;
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, layout, invalidate]);

  useEffect(() => {
    const wake = () => {
      invalidate();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.current = { x: e.clientX / window.innerWidth - 0.5, y: e.clientY / window.innerHeight - 0.5 };
      invalidate();
    };
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('scroll', wake);
      window.removeEventListener('pointermove', onMove);
    };
  }, [invalidate]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const goal = readScrollProgress();
    eased.current = reduced ? goal : damp(eased.current, goal, 0.002, dt);
    if (Math.abs(goal - eased.current) < 0.0005) eased.current = goal;
    shown.current.x = damp(shown.current.x, pointer.current.x, 0.01, dt);
    shown.current.y = damp(shown.current.y, pointer.current.y, 0.01, dt);

    sampleCamera(curves, eased.current, pos, target);
    const parallax = (1 - eased.current) * 0.35;
    camera.position.set(pos.x + shown.current.x * parallax, pos.y - shown.current.y * parallax * 0.5, pos.z);
    camera.lookAt(target);
    setProgress(eased.current);

    const settled =
      eased.current === goal &&
      Math.abs(shown.current.x - pointer.current.x) < 0.001 &&
      Math.abs(shown.current.y - pointer.current.y) < 0.001;
    motion.active = !settled;
    if (!settled) invalidate();
  });

  return null;
};
