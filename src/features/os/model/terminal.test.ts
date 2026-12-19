import { profile, projects } from '@/content';
import { findProject, runCommand } from './terminal';

const ctx = { profile, projects };
const text = (r: ReturnType<typeof runCommand>) => r.lines.map((l) => l.map((s) => s.text).join('')).join('\n');

describe('terminal', () => {
  it('ayuda lista todos los comandos', () => {
    expect(text(runCommand('ayuda', ctx))).toContain('abrir');
  });

  it('proyectos lista cada proyecto', () => {
    expect(runCommand('proyectos', ctx).lines).toHaveLength(projects.length);
  });

  it('abrir encuentra por prefijo, sin tildes ni mayúsculas', () => {
    const r = runCommand('  ABRIR  Labor ', ctx);
    expect(r.effects).toEqual([{ type: 'open', appId: 'project:masas' }]);
  });

  it('abrir sin coincidencia no produce efectos', () => {
    const r = runCommand('abrir zzz', ctx);
    expect(r.effects).toHaveLength(0);
    expect(text(r)).toContain('No encontré');
  });

  it('contacto muestra el correo y abre la ventana de contacto', () => {
    const r = runCommand('contacto', ctx);
    expect(text(r)).toContain(profile.email);
    expect(r.effects).toContainEqual({ type: 'open', appId: 'contact' });
  });

  it('limpiar emite el efecto clear', () => {
    expect(runCommand('limpiar', ctx).effects).toEqual([{ type: 'clear' }]);
  });

  it('comando vacío no hace nada y uno desconocido avisa', () => {
    expect(runCommand('   ', ctx).lines).toHaveLength(0);
    expect(text(runCommand('rm -rf /', ctx))).toContain('Comando no encontrado: rm');
  });

  it.each(['stack', 'quien', 'whoami', 'cafe', 'ls', 'help', 'open wms', 'clear'])('"%s" responde', (cmd) => {
    const r = runCommand(cmd, ctx);
    expect(r.lines.length + r.effects.length).toBeGreaterThan(0);
  });

  it('findProject con consulta vacía devuelve undefined', () => {
    expect(findProject('', projects)).toBeUndefined();
    expect(findProject('brackit', projects)?.name).toBe('Brackit');
  });
});
