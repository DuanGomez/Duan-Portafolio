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

const GyroIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="8" y="4" width="8" height="16" rx="2" />
    <path d="M11 17h2" />
    <path d="M4.5 8.5a9 9 0 0 0 0 7" />
    <path d="M3 14l1.5 1.5L6 14" />
    <path d="M19.5 15.5a9 9 0 0 0 0-7" />
    <path d="M21 10l-1.5-1.5L18 10" />
  </svg>
);

const MonitorIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="22"
    height="22"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="4" width="18" height="12" rx="2" />
    <path d="M9 20h6M12 16v4" />
  </svg>
);

const Arrow = () => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const DragIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M8 9l-4 3 4 3M16 9l4 3-4 3M4 12h16" />
  </svg>
);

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

  useEffect(() => {
    if (!gyroNote) return;
    const id = window.setTimeout(() => {
      setGyroNote('');
    }, FLASH_MS);
    return () => {
      window.clearTimeout(id);
    };
  }, [gyroNote]);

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
    setGyroNote(ok ? 'Mueve el celular para mirar.' : 'Tu navegador no dejó usar el giroscopio. Arrastra con el dedo.');
  };

  return (
    <div className={s.hud}>
      {!interacted && !flash && (
        <section className={s.card} aria-live="polite">
          <p className={s.kicker}>Desarrollador full-stack · Medellín</p>
          <h1 className={s.title}>Hola, soy Duan.</h1>
          <p className={s.text}>Estás en mi cuarto. Mira alrededor y toca lo que te llame la atención.</p>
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
          <DragIcon /> Arrastra para mirar
        </div>
      )}
      {gyroNote && (
        <p className={s.note} role="status">
          {gyroNote}
        </p>
      )}
      <div className={s.dock}>
        {hasGyro && (
          <button
            type="button"
            className={s.round}
            aria-pressed={gyro}
            aria-label={gyro ? 'Dejar de mirar con el giroscopio' : 'Mirar moviendo el celular'}
            onClick={() => void toggleGyro()}
          >
            <GyroIcon />
          </button>
        )}
        <button
          type="button"
          className={s.cta}
          onClick={() => {
            useViewStore.getState().enter();
          }}
        >
          <span className={s.ctaIcon}>
            <MonitorIcon />
          </span>
          <span className={s.ctaText}>
            <b>Entrar al monitor</b>
            <small>Proyectos y contacto</small>
          </span>
          <Arrow />
        </button>
      </div>
    </div>
  );
};
