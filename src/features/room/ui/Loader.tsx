import { useEffect, useRef, useState } from 'react';
import { useJourneyStore, type LoadStage } from '../model/journeyStore';
import s from './loader.module.css';

/** Hasta dónde puede llegar la barra en cada etapa real de la carga. */
const CAP: Record<LoadStage, number> = { download: 0.62, build: 0.9, ready: 1 };
const LABEL: Record<LoadStage, string> = {
  download: 'Descargando el cuarto…',
  build: 'Armando los muebles…',
  ready: 'Prendiendo la lámpara',
};
/** Si algo se traba, nunca dejamos al visitante esperando más que esto. */
const GIVE_UP_MS = 15_000;

/**
 * Pantalla de carga con las etapas reales (descarga del 3D, armado de la escena,
 * primeros cuadros). Bloquea el scroll mientras tanto para no empezar el recorrido a ciegas.
 */
export const Loader = ({ skip = false }: { skip?: boolean }) => {
  const stage = useJourneyStore((st) => (skip ? 'ready' : st.stage));
  const [shown, setShown] = useState(0);
  const [gone, setGone] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const value = useRef(0);
  const done = stage === 'ready' || timedOut;

  // la barra avanza sola hacia el tope de la etapa actual, sin pasarlo
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const cap = done ? 1 : CAP[stage];
      const speed = done ? 6 : 1.4;
      value.current += (cap - value.current) * (1 - Math.exp(-speed * dt));
      if (cap - value.current < 0.002) value.current = cap;
      setShown(value.current);
      if (!(done && value.current === 1)) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
    };
  }, [stage, done]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setTimedOut(true);
    }, GIVE_UP_MS);
    return () => {
      window.clearTimeout(id);
    };
  }, []);

  useEffect(() => {
    if (!(done && shown === 1)) return;
    const id = window.setTimeout(() => {
      setGone(true);
    }, 450);
    return () => {
      window.clearTimeout(id);
    };
  }, [done, shown]);

  // sin scroll durante la carga, y siempre empezando desde la puerta del cuarto
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = done ? '' : 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [done]);

  if (gone) return null;
  const pct = Math.round(shown * 100);
  return (
    <div
      className={[s.loader, done && shown === 1 ? s.out : ''].join(' ')}
      role="progressbar"
      aria-label="Cargando el portafolio"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <div className={s.lamp} aria-hidden="true">
        <span className={s.shade} />
        <span className={s.glow} style={{ opacity: 0.25 + shown * 0.75 }} />
      </div>
      <p className={s.name}>Duan Gómez</p>
      <div className={s.track}>
        <div className={s.fill} style={{ transform: `scaleX(${shown})` }} />
      </div>
      <p className={s.label}>
        <span>{done ? LABEL.ready : LABEL[stage]}</span>
        <span className={s.pct}>{pct}%</span>
      </p>
    </div>
  );
};
