import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { averageFps, type Quality } from '../model/quality';
import { useJourneyStore } from '../model/journeyStore';
import { motion } from '../model/motion';

const WINDOW = 45;
const MIN_FPS = 40;

/**
 * Mide los cuadros mientras hay movimiento y, si el equipo no da, pide bajar la calidad.
 * También marca la carga como lista después de los primeros cuadros dibujados.
 */
export const Performance = ({ quality, onDecline }: { quality: Quality; onDecline: () => void }) => {
  const times = useRef<number[]>([]);
  const frames = useRef(0);
  const wasMoving = useRef(false);
  const setStage = useJourneyStore((s) => s.setStage);
  const setDpr = useThree((s) => s.setDpr);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    setDpr(Math.min(window.devicePixelRatio, quality.maxDpr));
    invalidate();
  }, [quality.maxDpr, setDpr, invalidate]);

  useFrame((_, dt) => {
    frames.current += 1;
    if (frames.current === 3) setStage('ready');
    if (frames.current < 10) {
      invalidate();
      return;
    }
    // solo cuadros seguidos de movimiento: el tiempo entre cuadros de ambiente no es lentitud
    const continuous = wasMoving.current && motion.active;
    wasMoving.current = motion.active;
    if (!continuous) return;
    times.current.push(dt);
    if (times.current.length < WINDOW) return;
    const fps = averageFps(times.current);
    times.current = [];
    if (fps < MIN_FPS && quality.tier !== 'low') onDecline();
  });

  return null;
};

/** Pide cuadros a un ritmo bajo para las animaciones de ambiente, nunca a 60 fps. */
export const AmbientTicker = ({ fps, enabled }: { fps: number; enabled: boolean }) => {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (!enabled) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') invalidate();
    }, 1000 / fps);
    return () => {
      window.clearInterval(id);
    };
  }, [fps, enabled, invalidate]);
  return null;
};
