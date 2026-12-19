import type { ReactNode } from 'react';
import { projects } from '@/content';
import { isProjectApp, projectIdOf, type AppId, type SystemAppId } from '../model/appIds';
import { ProjectApp } from './ProjectApp';
import { AboutApp, ContactApp, ExperienceApp, WelcomeApp } from './SystemApps';
import { TerminalApp } from './TerminalApp';

export interface AppDefinition {
  readonly id: AppId;
  /** Nombre en el escritorio. */
  readonly label: string;
  /** Título de la ventana. */
  readonly title: string;
  readonly glyph: string;
  /** Logo real del proyecto; si existe reemplaza al glifo. */
  readonly logo?: string;
  readonly accent: string;
  readonly kind: 'file' | 'app' | 'project';
  readonly dark?: boolean;
  readonly render: () => ReactNode;
}

const system: Record<SystemAppId, AppDefinition> = {
  welcome: {
    id: 'welcome',
    label: 'bienvenida.txt',
    title: 'Bienvenida',
    glyph: '≡',
    accent: '#e9e4f2',
    kind: 'file',
    render: () => <WelcomeApp />,
  },
  about: {
    id: 'about',
    label: 'sobre-mi.md',
    title: 'Sobre mí',
    glyph: '≡',
    accent: '#e9e4f2',
    kind: 'file',
    render: () => <AboutApp />,
  },
  experience: {
    id: 'experience',
    label: 'experiencia.md',
    title: 'Experiencia y estudios',
    glyph: '≡',
    accent: '#e9e4f2',
    kind: 'file',
    render: () => <ExperienceApp />,
  },
  terminal: {
    id: 'terminal',
    label: 'terminal',
    title: 'terminal — duan@medellin',
    glyph: '>_',
    accent: '#1b1830',
    kind: 'app',
    dark: true,
    render: () => <TerminalApp />,
  },
  contact: {
    id: 'contact',
    label: 'Contacto',
    title: 'Contacto',
    glyph: '@',
    accent: '#ffb45e',
    kind: 'app',
    render: () => <ContactApp />,
  },
};

export const projectApps: readonly AppDefinition[] = projects.map((p) => ({
  id: `project:${p.id}` as const,
  label: p.name,
  title: `${p.name} — demo y código`,
  glyph: p.name.charAt(0),
  logo: p.logo,
  accent: p.color,
  kind: 'project' as const,
  render: () => <ProjectApp project={p} />,
}));

export const systemApps: readonly AppDefinition[] = Object.values(system);
export const desktopApps: readonly AppDefinition[] = [...systemApps, ...projectApps];

export const getApp = (id: AppId): AppDefinition | undefined => {
  if (!isProjectApp(id)) return system[id];
  const pid = projectIdOf(id);
  return projectApps.find((a) => a.id === `project:${pid}`);
};
