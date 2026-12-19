import { act, render, screen } from '@testing-library/react';
import { useJourneyStore } from '../model/journeyStore';
import { Loader } from './Loader';

describe('Loader', () => {
  beforeEach(() => {
    useJourneyStore.setState({ stage: 'download', progress: 0 });
  });

  it('muestra la etapa real y bloquea el scroll mientras carga', () => {
    render(<Loader />);
    expect(screen.getByRole('progressbar', { name: 'Cargando el portafolio' })).toBeInTheDocument();
    expect(screen.getByText('Descargando el cuarto…')).toBeInTheDocument();
    expect(document.documentElement.style.overflow).toBe('hidden');
  });

  it('avanza de etapa y libera el scroll al terminar', () => {
    render(<Loader />);
    act(() => {
      useJourneyStore.getState().setStage('build');
    });
    expect(screen.getByText('Armando los muebles…')).toBeInTheDocument();
    act(() => {
      useJourneyStore.getState().setStage('ready');
    });
    expect(screen.getByText('Prendiendo la lámpara')).toBeInTheDocument();
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('sin 3D no bloquea nada', () => {
    render(<Loader skip />);
    expect(document.documentElement.style.overflow).toBe('');
  });
});
