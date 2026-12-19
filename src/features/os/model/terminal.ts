import type { Profile, Project } from '@/content';
import type { AppId, ProjectId } from './appIds';

export type Tone = 'plain' | 'accent' | 'warn';
export interface Segment {
  readonly text: string;
  readonly tone?: Tone;
}
export type Line = readonly Segment[];

export type Effect = { readonly type: 'open'; readonly appId: AppId } | { readonly type: 'clear' };

export interface CommandResult {
  readonly lines: readonly Line[];
  readonly effects: readonly Effect[];
}

export interface TerminalContext {
  readonly profile: Profile;
  readonly projects: readonly Project[];
}

const say = (...segments: (string | Segment)[]): Line => segments.map((s) => (typeof s === 'string' ? { text: s } : s));
const accent = (text: string): Segment => ({ text, tone: 'accent' });
const warn = (text: string): Segment => ({ text, tone: 'warn' });

export const HELP: readonly [string, string][] = [
  ['proyectos', 'lista mis proyectos'],
  ['abrir <nombre>', 'abre un proyecto (ej: abrir brackit)'],
  ['stack', 'tecnologías que uso'],
  ['quien', 'quién soy'],
  ['contacto', 'cómo escribirme'],
  ['cafe', 'un tinto'],
  ['limpiar', 'borra la pantalla'],
];

const normalize = (s: string): string =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

/** Busca un proyecto por id o por prefijo del nombre, sin importar tildes ni mayúsculas. */
export const findProject = (query: string, list: readonly Project[]): Project | undefined => {
  const q = normalize(query);
  if (!q) return undefined;
  return list.find((p) => p.id === q) ?? list.find((p) => normalize(p.name).startsWith(q));
};

/** Ejecuta un comando. Función pura: no toca el DOM; los efectos los aplica quien la llama. */
export const runCommand = (input: string, ctx: TerminalContext): CommandResult => {
  const [cmd = '', ...rest] = normalize(input).split(/\s+/);
  const arg = rest.join(' ');
  const { profile, projects } = ctx;

  switch (cmd) {
    case '':
      return { lines: [], effects: [] };
    case 'ayuda':
    case 'help':
      return { lines: HELP.map(([c, d]) => say(warn(c.padEnd(16)), d)), effects: [] };
    case 'proyectos':
    case 'ls':
      return { lines: projects.map((p) => say(accent(p.name.toLowerCase().padEnd(22)), p.kind)), effects: [] };
    case 'abrir':
    case 'open': {
      const p = findProject(arg, projects);
      if (!p) return { lines: [say('No encontré ese proyecto. Escribe ', warn('proyectos'), '.')], effects: [] };
      return {
        lines: [say(`Abriendo ${p.name}…`)],
        effects: [{ type: 'open', appId: `project:${p.id as ProjectId}` }],
      };
    }
    case 'stack':
      return { lines: [say(profile.skills.join(' · '))], effects: [] };
    case 'quien':
    case 'whoami':
      return { lines: [say(`${profile.name} — ${profile.role}`), say(profile.city)], effects: [] };
    case 'contacto':
      return {
        lines: [say(profile.email), say(profile.phone), say(profile.githubUrl)],
        effects: [{ type: 'open', appId: 'contact' }],
      };
    case 'cafe':
      return { lines: [say('Preparando tinto… ', warn('listo.'), ' El código sale mejor así.')], effects: [] };
    case 'limpiar':
    case 'clear':
      return { lines: [], effects: [{ type: 'clear' }] };
    default:
      return { lines: [say(`Comando no encontrado: ${cmd}. Escribe `, warn('ayuda'), '.')], effects: [] };
  }
};
