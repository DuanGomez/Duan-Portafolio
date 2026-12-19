import { activeCaption, CAPTIONS, desktopVisibility } from './captions';

describe('captions', () => {
  it('muestra el saludo al inicio', () => {
    expect(activeCaption(0)?.id).toBe('hola');
  });
  it('no muestra nada entre rangos', () => {
    expect(activeCaption(0.2)).toBeUndefined();
  });
  it('los rangos no se cruzan', () => {
    for (let i = 1; i < CAPTIONS.length; i++) expect(CAPTIONS[i]!.from).toBeGreaterThan(CAPTIONS[i - 1]!.to);
  });
  it('el escritorio aparece al final', () => {
    expect(desktopVisibility(0.5)).toBe(0);
    expect(desktopVisibility(0.9)).toBe(0);
    expect(desktopVisibility(0.96)).toBeCloseTo(0.5);
    expect(desktopVisibility(1)).toBe(1);
  });
});
