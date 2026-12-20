import { useEffect, useRef, type CSSProperties, type RefObject } from 'react';
import { profile } from '@/content';
import { useClock, useIsMobile } from '@/shared';
import { desktopApps, getApp, projectApps, type AppDefinition } from '../apps/registry';
import { selectActive, useWindowStore, type OsWindow } from '../model/windowStore';
import { WindowFrame } from './WindowFrame';
import s from './os.module.css';

interface Props {
  /** 0 = oculto, 1 = escritorio visible. Lo controla el scroll del cuarto. */
  readonly visibility: number;
  /** Volver al cuarto (scroll arriba en computador, animación en celular). */
  readonly onExit: () => void;
}

export const DuanOS = ({ visibility, onExit }: Props) => {
  const windows = useWindowStore((st) => st.windows);
  const open = useWindowStore((st) => st.open);
  const clock = useClock();
  const mobile = useIsMobile();
  const root = useRef<HTMLElement>(null);
  const active = visibility > 0.95;

  useEffect(() => {
    if (useWindowStore.getState().windows.length === 0 && !mobile) open('welcome');
  }, [mobile, open]);

  // React 18 no tipa `inert`: se asigna directo para sacar el escritorio oculto del foco
  useEffect(() => {
    if (root.current) root.current.inert = !active;
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const top = selectActive(useWindowStore.getState());
      if (top) useWindowStore.getState().close(top.appId);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [active]);

  const dock = mobile
    ? [...projectApps.slice(0, 3), getApp('terminal'), getApp('contact')]
    : [...projectApps.slice(0, 6), getApp('terminal'), getApp('contact')];

  return (
    <section
      ref={root}
      className={[s.os, active ? s.on : ''].join(' ')}
      style={{ opacity: visibility }}
      aria-label="Escritorio DuanOS"
      aria-hidden={!active}
    >
      <div className={s.menubar}>
        <b>DuanOS</b>
        <button type="button" onClick={onExit}>
          ← Volver al cuarto
        </button>
        <span className={s.clock}>
          {clock} · {profile.city.split(',')[0]}
        </span>
      </div>

      <ul className={s.icons} aria-label="Archivos y proyectos">
        {desktopApps.map((app) => (
          <li key={app.id}>
            <button
              type="button"
              className={s.icon}
              style={{ '--c': app.accent } as CSSProperties}
              onClick={() => {
                open(app.id);
              }}
            >
              <AppGlyph app={app} />
              {app.label}
            </button>
          </li>
        ))}
      </ul>

      {windows.map((w) => {
        const app = getApp(w.appId);
        return app ? <WindowSlot key={w.appId} win={w} app={app} root={root} /> : null;
      })}

      <nav className={s.dock} aria-label="Dock">
        {dock.map((app) =>
          app ? (
            <button
              key={app.id}
              type="button"
              aria-label={app.label}
              title={app.label}
              className={app.dark ? s.darkGlyph : undefined}
              style={{ '--c': app.accent } as CSSProperties}
              onClick={() => {
                open(app.id);
              }}
            >
              <AppGlyph app={app} bare />
            </button>
          ) : null,
        )}
      </nav>
    </section>
  );
};

const WindowSlot = ({ win, app, root }: { win: OsWindow; app: AppDefinition; root: RefObject<HTMLElement | null> }) => (
  <WindowFrame win={win} app={app} bounds={() => root.current?.getBoundingClientRect()} />
);

/** Logo real del proyecto o, para archivos y apps del sistema, su glifo. */
const AppGlyph = ({ app, bare = false }: { app: AppDefinition; bare?: boolean }) => {
  if (app.logo) {
    return (
      <i className={[s.glyph, s.logo].join(' ')} aria-hidden="true">
        <img src={app.logo} alt="" draggable={false} />
      </i>
    );
  }
  if (bare) return <>{app.glyph}</>;
  return (
    <i
      className={[s.glyph, app.kind === 'file' ? s.file : '', app.dark ? s.darkGlyph : ''].join(' ')}
      aria-hidden="true"
    >
      {app.glyph}
    </i>
  );
};
