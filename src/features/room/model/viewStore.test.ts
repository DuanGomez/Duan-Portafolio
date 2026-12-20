import { useViewStore } from './viewStore';

const st = () => useViewStore.getState();

describe('viewStore', () => {
  beforeEach(() => {
    useViewStore.setState({ mode: 'tour', phase: 'room', focus: null, gyro: false, interacted: false });
  });

  it('en modo recorrido entrar y salir mueven el scroll', () => {
    const spy = vi.spyOn(window, 'scrollTo');
    st().enter();
    st().exit();
    expect(spy).toHaveBeenCalledTimes(2);
    expect(st().phase).toBe('room');
  });

  it('en modo 360 entrar y salir son fases de animación', () => {
    st().setMode('look');
    st().enter();
    expect(st().phase).toBe('entering');
    st().setPhase('desktop');
    st().exit();
    expect(st().phase).toBe('leaving');
    st().enter();
    expect(st().phase).toBe('entering');
  });

  it('no sale del escritorio si ya está en el cuarto', () => {
    st().setMode('look');
    st().exit();
    expect(st().phase).toBe('room');
  });

  it('cambiar de modo reinicia la fase y el foco', () => {
    st().setMode('look');
    st().lookAt([1, 2, 3]);
    st().setMode('tour');
    expect(st()).toMatchObject({ mode: 'tour', phase: 'room', focus: null });
  });

  it('guarda giroscopio e interacción', () => {
    st().setGyro(true);
    st().markInteracted();
    st().markInteracted();
    expect(st()).toMatchObject({ gyro: true, interacted: true });
  });
});
