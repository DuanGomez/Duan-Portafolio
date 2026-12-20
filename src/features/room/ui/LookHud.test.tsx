import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRoomStore } from '../model/roomStore';
import { useViewStore } from '../model/viewStore';
import { LookHud } from './LookHud';

describe('LookHud', () => {
  beforeEach(() => {
    useViewStore.setState({ mode: 'look', phase: 'room', interacted: false, gyro: false, focus: null });
    useRoomStore.getState().clearFlash();
  });

  it('saluda y explica cómo mirar', () => {
    render(<LookHud />);
    expect(screen.getByRole('heading', { level: 1, name: 'Hola, soy Duan.' })).toBeInTheDocument();
    expect(screen.getAllByText(/Arrastra para mirar/).length).toBeGreaterThan(0);
  });

  it('al tocar un objeto muestra su tarjeta', () => {
    render(<LookHud />);
    act(() => {
      useViewStore.getState().markInteracted();
      useRoomStore.getState().showFlash({ title: 'Mi cama', text: 'x' });
    });
    expect(screen.getByRole('heading', { name: 'Mi cama' })).toBeInTheDocument();
    expect(screen.queryAllByText(/Arrastra para mirar/)).toHaveLength(0);
  });

  it('el botón entra al monitor', async () => {
    const user = userEvent.setup();
    render(<LookHud />);
    await user.click(screen.getByRole('button', { name: /Entrar al monitor/ }));
    expect(useViewStore.getState().phase).toBe('entering');
  });

  it('se oculta fuera del cuarto', () => {
    useViewStore.setState({ phase: 'desktop' });
    const { container } = render(<LookHud />);
    expect(container).toBeEmptyDOMElement();
  });

  it('el giroscopio se activa si el navegador lo permite', async () => {
    Object.defineProperty(window, 'DeviceOrientationEvent', {
      configurable: true,
      value: function DeviceOrientationEvent() {
        return undefined;
      },
    });
    const user = userEvent.setup();
    render(<LookHud />);
    await user.click(screen.getByRole('button', { name: 'Mirar moviendo el celular' }));
    expect(useViewStore.getState().gyro).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Dejar de mirar con el giroscopio' }));
    expect(useViewStore.getState().gyro).toBe(false);
  });
});
