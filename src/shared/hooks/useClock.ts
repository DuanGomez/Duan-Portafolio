import { useEffect, useState } from 'react';

const format = (d: Date): string => d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });

/** Hora local formateada, refrescada cada 20 s. */
export const useClock = (): string => {
  const [now, setNow] = useState(() => format(new Date()));
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(format(new Date()));
    }, 20_000);
    return () => {
      window.clearInterval(id);
    };
  }, []);
  return now;
};
