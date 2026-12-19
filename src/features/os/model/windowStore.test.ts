import { selectActive, useWindowStore } from './windowStore';

const store = () => useWindowStore.getState();

describe('windowStore', () => {
  beforeEach(() => {
    store().closeAll();
  });

  it('abre una ventana por app y no la duplica', () => {
    store().open('welcome');
    store().open('welcome');
    expect(store().windows).toHaveLength(1);
  });

  it('abrir una app ya abierta la trae al frente', () => {
    store().open('welcome');
    store().open('terminal');
    store().open('welcome');
    expect(selectActive(store())?.appId).toBe('welcome');
  });

  it('coloca las ventanas en cascada', () => {
    store().open('welcome');
    store().open('about');
    const [a, b] = store().windows;
    expect(b?.x).toBeGreaterThan(a?.x ?? 0);
  });

  it('cierra y mueve ventanas', () => {
    store().open('about');
    store().move('about', 120, 80);
    expect(store().windows[0]).toMatchObject({ x: 120, y: 80 });
    store().close('about');
    expect(store().windows).toHaveLength(0);
  });

  it('focus sobre una ventana inexistente no cambia nada', () => {
    store().open('about');
    const before = store().topZ;
    store().focus('contact');
    expect(store().topZ).toBe(before);
  });

  it('selectActive sin ventanas devuelve undefined', () => {
    expect(selectActive(store())).toBeUndefined();
  });
});
