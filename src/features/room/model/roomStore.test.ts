import { useRoomStore } from './roomStore';

describe('roomStore', () => {
  it('prende y apaga la lámpara', () => {
    const on = useRoomStore.getState().lampOn;
    useRoomStore.getState().toggleLamp();
    expect(useRoomStore.getState().lampOn).toBe(!on);
  });
  it('muestra y limpia mensajes', () => {
    useRoomStore.getState().showFlash({ title: 'a', text: 'b' });
    expect(useRoomStore.getState().flash?.title).toBe('a');
    useRoomStore.getState().clearFlash();
    expect(useRoomStore.getState().flash).toBeNull();
  });
  it('guarda el tooltip y hace girar el bonsái', () => {
    useRoomStore.getState().setTip('Lámpara');
    useRoomStore.getState().spinPlant();
    expect(useRoomStore.getState()).toMatchObject({ tip: 'Lámpara', plantSpin: 1 });
  });
});
