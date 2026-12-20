import { useEffect, useState } from 'react';
import { profile } from '@/content';
import { useCoarsePointer } from '@/shared';
import { activeCaption, type Caption } from '../model/captions';
import { useRoomStore } from '../model/roomStore';
import { useViewStore } from '../model/viewStore';
import s from './room.module.css';

const FLASH_MS = 3500;

/** Textos sobre el cuarto. Un mensaje al tocar un objeto reemplaza el texto un momento. */
export const Captions = ({ progress }: { progress: number }) => {
  const flash = useRoomStore((st) => st.flash);
  const clearFlash = useRoomStore((st) => st.clearFlash);

  useEffect(() => {
    if (!flash) return;
    const id = window.setTimeout(clearFlash, FLASH_MS);
    return () => {
      window.clearTimeout(id);
    };
  }, [flash, clearFlash]);

  const caption: Caption | undefined = flash
    ? { id: `flash-${flash.title}`, from: 0, to: 1, ...flash }
    : activeCaption(progress);
  if (!caption || progress > 0.88) return null;
  return (
    <div className={s.cap} key={caption.id} aria-live="polite">
      {caption.kicker && <p className={s.kicker}>{caption.kicker}</p>}
      {caption.id === 'hola' ? (
        <h1 className={s.title}>{caption.title}</h1>
      ) : (
        <h2 className={s.title}>{caption.title}</h2>
      )}
      <p className={s.text}>{caption.text}</p>
      {caption.cue && <span className={s.cue}>{caption.cue}</span>}
    </div>
  );
};

export const TopBar = ({ hidden, showEnter = true }: { hidden: boolean; showEnter?: boolean }) => (
  <div className={[s.top, hidden ? s.hidden : ''].join(' ')}>
    <b>{profile.name}</b>
    {showEnter && (
      <button
        type="button"
        onClick={() => {
          useViewStore.getState().enter();
        }}
        tabIndex={hidden ? -1 : 0}
      >
        Entrar al escritorio
      </button>
    )}
  </div>
);

/** Nombre del objeto bajo el mouse. En pantallas táctiles no aplica. */
export const Tooltip = () => {
  const tip = useRoomStore((st) => st.tip);
  const coarse = useCoarsePointer();
  const [pos, setPos] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('pointermove', onMove);
    return () => {
      window.removeEventListener('pointermove', onMove);
    };
  }, []);
  if (!tip || coarse) return null;
  return (
    <div className={s.tip} style={{ transform: `translate(${pos.x + 14}px, ${pos.y + 14}px)` }} role="tooltip">
      {tip}
    </div>
  );
};
