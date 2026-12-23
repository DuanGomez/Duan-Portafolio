import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useWindowStore } from '../model/windowStore';
import { DuanOS } from './DuanOS';

const exit = vi.fn();

describe('DuanOS', () => {
  beforeEach(() => {
    useWindowStore.getState().closeAll();
  });

  it('muestra los 15 proyectos con su logo real', () => {
    render(<DuanOS visibility={1} onExit={exit} />);
    const icons = within(screen.getByRole('list', { name: 'Archivos y proyectos' }));
    expect(icons.getByRole('button', { name: 'Brackit' }).querySelector('img')).toBeInTheDocument();
    expect(icons.getAllByRole('button')).toHaveLength(20);
  });

  it('abre la bienvenida al entrar y cierra ventanas con su botón', async () => {
    const user = userEvent.setup();
    render(<DuanOS visibility={1} onExit={exit} />);
    expect(screen.getByRole('dialog', { name: 'Bienvenida' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cerrar bienvenida.txt' }));
    expect(screen.queryByRole('dialog', { name: 'Bienvenida' })).not.toBeInTheDocument();
  });

  it('un ícono abre la ventana del proyecto con demo y código', async () => {
    const user = userEvent.setup();
    render(<DuanOS visibility={1} onExit={exit} />);
    await user.click(
      within(screen.getByRole('list', { name: 'Archivos y proyectos' })).getByRole('button', { name: 'WMS' }),
    );
    const win = screen.getByRole('dialog', { name: 'WMS — demo y código' });
    expect(within(win).getByRole('link', { name: 'Ver demo en vivo' })).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('Escape cierra la ventana activa', async () => {
    const user = userEvent.setup();
    render(<DuanOS visibility={1} onExit={exit} />);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('la terminal ejecuta comandos y abre proyectos', async () => {
    const user = userEvent.setup();
    render(<DuanOS visibility={1} onExit={exit} />);
    await user.click(
      within(screen.getByRole('navigation', { name: 'Dock' })).getByRole('button', { name: 'terminal' }),
    );
    const input = screen.getByRole('textbox', { name: 'Comando' });
    await user.type(input, 'abrir vexli{Enter}');
    expect(screen.getByRole('dialog', { name: 'Vexli — demo y código' })).toBeInTheDocument();
    await user.type(input, 'ayuda{Enter}');
    expect(screen.getByText(/lista mis proyectos/)).toBeInTheDocument();
    await user.type(input, '{ArrowUp}');
    expect(input).toHaveValue('ayuda');
    await user.type(input, '{ArrowDown}');
    expect(input).toHaveValue('');
    await user.type(input, 'limpiar{Enter}');
    expect(screen.queryByText(/lista mis proyectos/)).not.toBeInTheDocument();
  });

  it('contacto permite copiar el correo', async () => {
    const user = userEvent.setup();
    render(<DuanOS visibility={1} onExit={exit} />);
    await user.click(
      within(screen.getByRole('list', { name: 'Archivos y proyectos' })).getByRole('button', { name: 'Contacto' }),
    );
    await user.click(screen.getByRole('button', { name: 'Copiar correo' }));
    expect(await screen.findByText(/Correo copiado|Cópialo a mano/)).toBeInTheDocument();
  });

  it('abre sobre mí y experiencia', async () => {
    const user = userEvent.setup();
    render(<DuanOS visibility={1} onExit={exit} />);
    await user.click(screen.getByRole('button', { name: 'sobre-mi.md' }));
    await user.click(screen.getByRole('button', { name: 'experiencia.md' }));
    expect(screen.getByRole('dialog', { name: 'Experiencia y estudios' })).toHaveTextContent('WeSportech');
    expect(screen.getByRole('dialog', { name: 'Sobre mí' })).toHaveTextContent('Dcodea');
  });

  it('volver al cuarto llama a onExit', async () => {
    const user = userEvent.setup();
    render(<DuanOS visibility={1} onExit={exit} />);
    await user.click(screen.getByRole('button', { name: '← Volver al cuarto' }));
    expect(exit).toHaveBeenCalled();
  });

  it('oculto, el escritorio no es interactivo', () => {
    render(<DuanOS visibility={0} onExit={exit} />);
    expect(screen.getByLabelText('Escritorio DuanOS', { selector: 'section' })).toHaveAttribute('aria-hidden', 'true');
  });
});
