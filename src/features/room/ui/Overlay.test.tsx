import { act, render, screen } from '@testing-library/react';
import { useRoomStore } from '../model/roomStore';
import { Captions, TopBar } from './Overlay';

describe('Captions', () => {
  afterEach(() => {
    useRoomStore.getState().clearFlash();
  });

  it('muestra el saludo como h1 al inicio', () => {
    render(<Captions progress={0} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Hola, soy Duan.' })).toBeInTheDocument();
  });

  it('un mensaje al tocar un objeto reemplaza el texto', () => {
    render(<Captions progress={0.3} />);
    act(() => {
      useRoomStore.getState().showFlash({ title: 'Dcodea, mi estudio.', text: 'x' });
    });
    expect(screen.getByRole('heading', { name: 'Dcodea, mi estudio.' })).toBeInTheDocument();
  });

  it('desaparece cuando aparece el escritorio', () => {
    const { container } = render(<Captions progress={0.95} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('TopBar', () => {
  it('saca el botón del orden de tabulación cuando está oculta', () => {
    render(<TopBar hidden />);
    expect(screen.getByRole('button', { name: 'Entrar al escritorio' })).toHaveAttribute('tabindex', '-1');
  });
});
