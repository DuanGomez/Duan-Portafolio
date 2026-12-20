import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Euler, Matrix4, Quaternion, Vector3, type PerspectiveCamera } from 'three';
import { clamp, damp, smoothstep } from '@/shared';
import { fitDistance } from '../model/cameraPath';
import { useJourneyStore } from '../model/journeyStore';
import { motion } from '../model/motion';
import {
  anglesToFace,
  clampPitch,
  FOV_RANGE,
  orientationToAngles,
  radiansPerPixel,
  shortestAngle,
} from '../model/lookMath';
import { FIRST_LOOK, SCREEN, STANDING_POINT } from '../model/sceneLayout';
import { lens, useViewStore } from '../model/viewStore';

const LENS_K = 0.34;
const BASE_FOV = 100;
const ENTER_FOV = 62;
const ENTER_SECONDS = 1.5;

/**
 * Cámara del modo 360: estás parado en el cuarto y miras alrededor arrastrando el dedo
 * (con inercia), pellizcando para acercar o moviendo el celular (giroscopio).
 */
export const LookRig = ({ reduced }: { reduced: boolean }) => {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const setProgress = useJourneyStore((s) => s.setProgress);

  const start = useMemo(() => anglesToFace(STANDING_POINT, FIRST_LOOK), []);
  const look = useRef({ yaw: start.yaw, pitch: start.pitch, vy: 0, vp: 0, fov: BASE_FOV, fovGoal: BASE_FOV });
  const gyro = useRef<{ yaw0: number; pitch0: number; yaw: number; pitch: number } | null>(null);
  const travel = useRef(0);
  const tmp = useMemo(
    () => ({
      q0: new Quaternion(),
      q1: new Quaternion(),
      p0: new Vector3(...STANDING_POINT),
      p1: new Vector3(),
      e: new Euler(0, 0, 0, 'YXZ'),
      m: new Matrix4(),
      screen: new Vector3(...SCREEN.center),
    }),
    [],
  );

  // tocar y arrastrar para mirar, pellizcar para acercar
  useEffect(() => {
    const el = gl.domElement;
    const pts = new Map<number, { x: number; y: number }>();
    let pinch0 = 0;
    let fov0 = BASE_FOV;
    let last = { x: 0, y: 0, t: 0 };

    const down = (e: PointerEvent) => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const st = useViewStore.getState();
      st.lookAt(null);
      st.markInteracted();
      look.current.vy = look.current.vp = 0;
      last = { x: e.clientX, y: e.clientY, t: performance.now() };
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        if (a && b) pinch0 = Math.hypot(a.x - b.x, a.y - b.y);
        fov0 = look.current.fovGoal;
      }
      invalidate();
    };
    const move = (e: PointerEvent) => {
      const p = pts.get(e.pointerId);
      if (!p || useViewStore.getState().phase !== 'room') return;
      if (pts.size >= 2) {
        p.x = e.clientX;
        p.y = e.clientY;
        const [a, b] = [...pts.values()];
        if (a && b && pinch0 > 0) {
          look.current.fovGoal = clamp(
            fov0 * (pinch0 / Math.hypot(a.x - b.x, a.y - b.y)),
            FOV_RANGE.min,
            FOV_RANGE.max,
          );
        }
      } else {
        const k = radiansPerPixel(look.current.fov, size.height);
        const dx = e.clientX - p.x;
        const dy = e.clientY - p.y;
        look.current.yaw += dx * k;
        look.current.pitch = clampPitch(look.current.pitch + dy * k);
        const now = performance.now();
        const dt = Math.max(1, now - last.t) / 1000;
        look.current.vy = (dx * k) / dt;
        look.current.vp = (dy * k) / dt;
        last = { x: e.clientX, y: e.clientY, t: now };
        p.x = e.clientX;
        p.y = e.clientY;
      }
      invalidate();
    };
    const up = (e: PointerEvent) => {
      pts.delete(e.pointerId);
      if (performance.now() - last.t > 80) look.current.vy = look.current.vp = 0;
      if (reduced) look.current.vy = look.current.vp = 0;
      invalidate();
    };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [gl, size.height, invalidate, reduced]);

  // giroscopio (solo si el visitante lo activa)
  const gyroOn = useViewStore((s) => s.gyro);
  useEffect(() => {
    if (!gyroOn) {
      gyro.current = null;
      return;
    }
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.alpha === null || e.beta === null) return;
      const a = orientationToAngles(e.alpha, e.beta);
      gyro.current ??= { yaw0: a.yaw, pitch0: a.pitch, yaw: 0, pitch: 0 };
      gyro.current.yaw = shortestAngle(gyro.current.yaw0, a.yaw);
      gyro.current.pitch = a.pitch - gyro.current.pitch0;
      invalidate();
    };
    window.addEventListener('deviceorientation', onOrient);
    return () => {
      window.removeEventListener('deviceorientation', onOrient);
    };
  }, [gyroOn, invalidate]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const L = look.current;
    const { phase, focus, setPhase } = useViewStore.getState();
    let moving = false;

    // inercia del arrastre
    if (Math.abs(L.vy) + Math.abs(L.vp) > 0.002) {
      L.yaw += L.vy * dt;
      L.pitch = clampPitch(L.pitch + L.vp * dt);
      const decay = Math.pow(0.04, dt);
      L.vy *= decay;
      L.vp *= decay;
      moving = true;
    }

    // girar hacia el objeto tocado
    if (focus) {
      const goal = anglesToFace(STANDING_POINT, focus);
      const dy = shortestAngle(L.yaw, goal.yaw);
      const dp = goal.pitch - L.pitch;
      const r = reduced ? 1 : 1 - Math.pow(0.02, dt);
      L.yaw += dy * r;
      L.pitch += dp * r;
      if (Math.abs(dy) + Math.abs(dp) < 0.003) useViewStore.getState().lookAt(null);
      moving = true;
    }

    L.fov = damp(L.fov, L.fovGoal, 0.001, dt);
    if (Math.abs(L.fov - L.fovGoal) > 0.05) moving = true;

    // pose de mirar alrededor
    const g = gyro.current;
    tmp.e.set(clampPitch(L.pitch + (g?.pitch ?? 0)), L.yaw + (g?.yaw ?? 0), 0);
    tmp.q0.setFromEuler(tmp.e);

    // entrar o salir del monitor
    if (phase === 'entering' || phase === 'leaving') {
      const step = reduced ? 1 : dt / ENTER_SECONDS;
      travel.current = clamp(travel.current + (phase === 'entering' ? step : -step), 0, 1);
      if (travel.current === 1 && phase === 'entering') setPhase('desktop');
      if (travel.current === 0 && phase === 'leaving') setPhase('room');
      moving = true;
    }
    const t = smoothstep(travel.current);
    const aspect = size.width / Math.max(1, size.height);
    tmp.p1.set(SCREEN.center[0], SCREEN.center[1], SCREEN.center[2] + fitDistance(aspect, ENTER_FOV));
    camera.position.copy(tmp.p0).lerp(tmp.p1, t);
    if (t > 0) {
      tmp.m.lookAt(tmp.p1, tmp.screen, camera.up);
      tmp.q1.setFromRotationMatrix(tmp.m);
      camera.quaternion.copy(tmp.q0).slerp(tmp.q1, t);
    } else {
      camera.quaternion.copy(tmp.q0);
    }
    const fov = L.fov + (ENTER_FOV - L.fov) * t;
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    lens.k = LENS_K * (1 - t);
    setProgress(t);

    motion.active = moving;
    if (moving || g) invalidate();
  });

  // al salir del modo 360 la lente vuelve a cero
  useEffect(
    () => () => {
      lens.k = 0;
    },
    [],
  );

  return null;
};
