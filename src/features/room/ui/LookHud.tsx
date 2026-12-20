import { useEffect, useState } from 'react';
import { useRoomStore } from '../model/roomStore';
import { useViewStore } from '../model/viewStore';
import s from './hud.module.css';

const FLASH_MS = 4200;

type OrientationCtor = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<'granted' | 'denied'> };

/** iOS pide permiso para el giroscopio y solo desde un toque; Android no. */
const askGyroPermission = async (): Promise<boolean> => {
  const Ctor = (window as unknown as { DeviceOrientationEvent?: OrientationCtor }).DeviceOrientationEvent;
  if (!Ctor) return false;
  if (typeof Ctor.requestPermission !== 'function') return true;
  try {
    return (await Ctor.requestPermission()) === 'granted';
  } catch {
    return false;
  }
};

/**
 * Controles del modo 360 en celular: saludo, pista de arrastre, tarjeta del objeto tocado,
 * giroscopio y el botón para entrar al monitor.
 */
export const LookHud = () => {
  const phase = useViewStore((st) => st.phase);
  const interacted = useViewStore((st) => st.interacted);
  const gyro = useViewStore((st) => st.gyro);
  const flash = useRoomStore((st) => st.flash);
  const clearFlash = useRoomStore((st) => st.clearFlash);
  const [gyroNote, setGyroNote] = useState('');
  const hasGyro = typeof window !== 'undefined' && 'DeviceOrientationEvent' in window;

  useEffect(() => {
    if (!flash) return;
    const id = window.setTimeout(clearFlash, FLASH_MS);
    return () => {
      window.clearTimeout(id);
    };
  }, [flash, clearFlash]);

  if (phase !== 'room') return null;

  const toggleGyro = async () => {
    const st = useViewStore.getState();
    if (st.gyro) {
      st.setGyro(false);
      return;
    }
    const ok = await askGyroPermission();
    st.setGyro(ok);
    st.markInteracted();
    setGyroNote(ok ? '' : 'Tu navegador no dejó usar el giroscopio. Arrastra con el dedo.');
  };

  return (
    <div className={s.hud}>
      {!interacted && !flash && (
        <section className={s.card} aria-live="polite">
          <p className={s.kicker}>Desarrollador full-stack · Medellín</p>
          <h1 className={s.title}>Hola, soy Duan.</h1>
          <p className={s.text}>
            Estás en mi cuarto. Arrastra para mirar alrededor y toca lo que te llame la atención.
          </p>
        </section>
      )}
      {flash && (
        <section className={s.card} aria-live="polite" key={flash.title}>
          <h2 className={s.title}>{flash.title}</h2>
          <p className={s.text}>{flash.text}</p>
        </section>
      )}
      {!interacted && (
        <div className={s.drag} aria-hidden="true">
          <span>‹</span> Arrastra para mirar <span>›</span>
        </div>
      )}
      {gyroNote && <p className={s.note}>{gyroNote}</p>}
      <div className={s.actions}>
        {hasGyro && (
          <button type="button" className={s.ghost} aria-pressed={gyro} onClick={() => void toggleGyro()}>
            {gyro ? 'Giroscopio activo' : 'Mirar moviendo el celular'}
          </button>
        )}
        <button
          type="button"
          className={s.primary}
          onClick={() => {
            useViewStore.getState().enter();
          }}
        >
          Entrar al monitor
        </button>
      </div>
    </div>
  );
};
