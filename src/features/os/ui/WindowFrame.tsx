import { useRef, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { useIsMobile } from '@/shared';
import type { AppDefinition } from '../apps/registry';
import { useWindowStore, type OsWindow } from '../model/windowStore';
import s from './os.module.css';

interface Props {
  readonly win: OsWindow;
  readonly app: AppDefinition;
  readonly bounds: () => DOMRect | undefined;
}

/** Ventana arrastrable en escritorio; hoja a pantalla completa en celular. */
export const WindowFrame = ({ win, app, bounds }: Props) => {
  const { close, focus, move } = useWindowStore.getState();
  const mobile = useIsMobile();
  const ref = useRef<HTMLDivElement>(null);
  const titleId = `win-${app.id.replace(':', '-')}`;

  const startDrag = (e: ReactPointerEvent<HTMLElement>) => {
    focus(win.appId);
    if (mobile || (e.target as HTMLElement).closest('button')) return;
    const el = ref.current;
    const area = bounds();
    if (!el || !area) return;
    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    const offX = e.clientX - el.offsetLeft;
    const offY = e.clientY - el.offsetTop;
    const onMove = (ev: PointerEvent) => {
      const x = Math.min(area.width - 80, Math.max(80 - el.offsetWidth, ev.clientX - offX));
      const y = Math.min(area.height - 60, Math.max(40, ev.clientY - offY));
      move(win.appId, x - baseLeft(area.width), y - 70);
    };
    const onUp = () => {
      handle.removeEventListener('pointermove', onMove);
      handle.removeEventListener('pointerup', onUp);
    };
    handle.addEventListener('pointermove', onMove);
    handle.addEventListener('pointerup', onUp);
  };

  const area = bounds();
  const style = {
    '--c': app.accent,
    zIndex: win.z,
    left: area ? baseLeft(area.width) + win.x : win.x,
    top: 70 + win.y,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      role="dialog"
      aria-labelledby={titleId}
      className={[s.win, app.dark ? s.dark : ''].join(' ')}
      style={style}
      onPointerDown={() => {
        focus(win.appId);
      }}
    >
      <header className={s.bar} onPointerDown={startDrag}>
        <h2 id={titleId}>{app.title}</h2>
        <button
          type="button"
          className={s.close}
          aria-label={`Cerrar ${app.label}`}
          onClick={() => {
            close(win.appId);
          }}
        >
          ×
        </button>
      </header>
      <div className={s.body}>{app.render()}</div>
    </div>
  );
};

/** Punto de partida de la cascada: centrado en pantallas anchas, a la derecha de los íconos. */
const baseLeft = (width: number): number => Math.max(220, Math.min(width - 560, width / 2 - 300));
