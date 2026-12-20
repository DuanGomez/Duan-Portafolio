import { Component, lazy, Suspense, useEffect, type ReactNode } from 'react';
import { useIsMobile, useReducedMotion, useTouchDevice } from '@/shared';
import { useViewStore } from '../model/viewStore';
import { Loader } from './Loader';
import { LookHud } from './LookHud';
import { Captions, TopBar, Tooltip } from './Overlay';
import s from './room.module.css';

const loadScene = () => import('../scene/RoomScene');
const RoomScene = lazy(() => loadScene().then((m) => ({ default: m.RoomScene })));

/** Si el 3D falla, el portafolio sigue funcionando con un fondo plano y el escritorio. */
class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch(error: unknown) {
    console.error('El cuarto 3D no pudo cargar', error);
    this.props.onError();
  }
  override render() {
    return this.state.failed ? <div className={s.fallback} /> : this.props.children;
  }
}

interface Props {
  /** Progreso del recorrido (0–1): el de la cámara si hay 3D, el del scroll si no. */
  readonly progress: number;
  readonly desktopOpen: boolean;
  readonly paused: boolean;
  readonly webgl: boolean;
  readonly onSceneError: () => void;
}

export const RoomExperience = ({ progress, desktopOpen, paused, webgl, onSceneError }: Props) => {
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const touch = useTouchDevice();
  // en celular y tableta: cuarto en 360. Sin 3D se queda el recorrido por scroll.
  const mode = touch && webgl ? 'look' : 'tour';
  const setMode = useViewStore((st) => st.setMode);
  useEffect(() => {
    setMode(mode);
  }, [mode, setMode]);

  return (
    <>
      {webgl ? (
        <SceneBoundary onError={onSceneError}>
          <Suspense fallback={null}>
            <RoomScene reduced={reduced} mobile={mobile || touch} mode={mode} paused={paused} />
          </Suspense>
        </SceneBoundary>
      ) : (
        <div className={s.fallback} />
      )}
      <Loader skip={!webgl} />
      {mode === 'tour' ? (
        <>
          <div className={s.scrim} />
          <div className={s.bar} style={{ transform: `scaleX(${progress})` }} />
          <TopBar hidden={desktopOpen} />
          <Captions progress={progress} />
          <Tooltip />
          <div className={s.track} aria-hidden="true" />
        </>
      ) : (
        <>
          <div className={s.scrimTop} />
          <TopBar hidden={progress > 0} showEnter={false} />
          <LookHud />
        </>
      )}
    </>
  );
};
